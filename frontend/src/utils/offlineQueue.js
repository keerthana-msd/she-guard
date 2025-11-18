/**
 * Offline SOS Queue Manager
 * Stores SOS requests when offline and auto-retries when connection resumes
 */

class OfflineQueueManager {
  constructor() {
    this.queueKey = 'sos_offline_queue';
    this.maxRetries = 5;
    this.retryDelay = 2000; // Start with 2 seconds
    this.isProcessing = false;
    
    // Listen for online/offline events
    window.addEventListener('online', () => this.onOnline());
    window.addEventListener('offline', () => this.onOffline());
    
    // Start processing queue if online
    if (navigator.onLine) {
      this.processQueue();
    }
  }

  /**
   * Check if device is online
   */
  isOnline() {
    return navigator.onLine;
  }

  /**
   * Add SOS request to offline queue
   */
  queueSOS(sosData) {
    const queue = this.getQueue();
    const queueItem = {
      id: Date.now(),
      data: sosData,
      timestamp: new Date().toISOString(),
      retries: 0,
      status: 'pending',
      error: null
    };
    
    queue.push(queueItem);
    this.saveQueue(queue);
    
    console.log('📝 SOS queued for offline sending:', queueItem);
    return queueItem.id;
  }

  /**
   * Get current queue
   */
  getQueue() {
    try {
      const queue = localStorage.getItem(this.queueKey);
      return queue ? JSON.parse(queue) : [];
    } catch (error) {
      console.error('Error reading queue:', error);
      return [];
    }
  }

  /**
   * Save queue to localStorage
   */
  saveQueue(queue) {
    try {
      localStorage.setItem(this.queueKey, JSON.stringify(queue));
    } catch (error) {
      console.error('Error saving queue:', error);
    }
  }

  /**
   * Process offline queue
   */
  async processQueue() {
    if (this.isProcessing || !this.isOnline()) {
      return;
    }

    this.isProcessing = true;
    const queue = this.getQueue();
    
    console.log(`📤 Processing offline queue: ${queue.length} items`);

    for (let i = 0; i < queue.length; i++) {
      const item = queue[i];
      
      if (item.status === 'sent') {
        continue; // Skip already sent items
      }

      if (item.retries >= this.maxRetries) {
        console.error(`❌ Max retries reached for SOS ${item.id}`);
        item.status = 'failed';
        continue;
      }

      try {
        console.log(`🔄 Retrying SOS ${item.id} (attempt ${item.retries + 1}/${this.maxRetries})`);
        
        // Send SOS request
        const response = await this.sendSOS(item.data);
        
        if (response.success) {
          console.log(`✅ SOS ${item.id} sent successfully`);
          item.status = 'sent';
          item.sentAt = new Date().toISOString();
          
          // Show success notification
          this.showNotification('✅ Offline SOS Sent', 'Your queued emergency alert was sent successfully');
        } else {
          throw new Error(response.error || 'Send failed');
        }
      } catch (error) {
        console.error(`❌ Failed to send SOS ${item.id}:`, error);
        item.retries += 1;
        item.error = error.message;
        item.lastRetry = new Date().toISOString();

        // Exponential backoff
        if (item.retries < this.maxRetries) {
          const delay = this.retryDelay * Math.pow(2, item.retries);
          console.log(`⏰ Will retry in ${delay/1000} seconds`);
          await this.sleep(delay);
        }
      }
    }

    // Remove sent items, keep failed for manual review
    const updatedQueue = queue.filter(item => item.status !== 'sent');
    this.saveQueue(updatedQueue);
    
    this.isProcessing = false;
    console.log(`✅ Queue processing complete. ${updatedQueue.length} items remaining`);
  }

  /**
   * Send SOS request to backend
   */
  async sendSOS(sosData) {
    try {
      const token = localStorage.getItem('token');
      
      const response = await fetch('http://localhost:5000/api/sos/send', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(sosData)
      });

      if (response.ok) {
        const data = await response.json();
        return { success: true, data };
      } else {
        const error = await response.json();
        return { success: false, error: error.message || 'Failed to send' };
      }
    } catch (error) {
      return { success: false, error: error.message };
    }
  }

  /**
   * Handle online event
   */
  onOnline() {
    console.log('🌐 Connection restored! Processing offline queue...');
    this.showNotification('🌐 Online', 'Connection restored. Sending queued alerts...');
    this.processQueue();
  }

  /**
   * Handle offline event
   */
  onOffline() {
    console.log('📵 Connection lost. SOS requests will be queued.');
    this.showNotification('📵 Offline', 'No connection. Emergency alerts will be queued and sent when online.');
  }

  /**
   * Show browser notification
   */
  showNotification(title, message) {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification(title, {
        body: message,
        icon: '/logo192.png',
        badge: '/logo192.png'
      });
    }
  }

  /**
   * Sleep utility
   */
  sleep(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  /**
   * Get queue status for UI
   */
  getQueueStatus() {
    const queue = this.getQueue();
    return {
      total: queue.length,
      pending: queue.filter(i => i.status === 'pending').length,
      retrying: queue.filter(i => i.status === 'pending' && i.retries > 0).length,
      failed: queue.filter(i => i.status === 'failed').length,
      isOnline: this.isOnline()
    };
  }

  /**
   * Clear completed items from queue
   */
  clearCompleted() {
    const queue = this.getQueue();
    const cleaned = queue.filter(item => item.status !== 'sent');
    this.saveQueue(cleaned);
    return queue.length - cleaned.length; // Return count of removed items
  }

  /**
   * Retry failed items
   */
  retryFailed() {
    const queue = this.getQueue();
    queue.forEach(item => {
      if (item.status === 'failed') {
        item.status = 'pending';
        item.retries = 0;
        item.error = null;
      }
    });
    this.saveQueue(queue);
    this.processQueue();
  }
}

// Export singleton instance
export const offlineQueue = new OfflineQueueManager();

// Request notification permission on load
if ('Notification' in window && Notification.permission === 'default') {
  Notification.requestPermission();
}
