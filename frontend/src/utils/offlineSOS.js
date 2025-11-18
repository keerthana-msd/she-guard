// Offline SOS Utility
class OfflineSOS {
  constructor() {
    this.isOnline = navigator.onLine;
    this.pendingAlerts = this.loadPendingAlerts();
    this.setupEventListeners();
  }

  setupEventListeners() {
    window.addEventListener('online', () => {
      this.isOnline = true;
      this.syncPendingAlerts();
    });

    window.addEventListener('offline', () => {
      this.isOnline = false;
    });
  }

  // Store SOS alert locally when offline
  storeOfflineAlert(alertData) {
    const alert = {
      id: Date.now(),
      ...alertData,
      timestamp: new Date().toISOString(),
      status: 'pending',
      attempts: 0
    };

    this.pendingAlerts.push(alert);
    this.savePendingAlerts();
    return alert;
  }

  // Send SMS using device's SMS capability - DISABLED
  sendOfflineSMS(phoneNumber, message) {
    console.log('SMS app opening disabled - use backend API instead');
    return false;
  }

  // Send email using device's email client - DISABLED
  sendOfflineEmail(email, subject, body) {
    console.log('Email app opening disabled - use backend API instead');
    return false;
  }

  // Make emergency call
  makeEmergencyCall(phoneNumber) {
    try {
      window.open(`tel:${phoneNumber}`, '_self');
      return true;
    } catch (error) {
      console.error('Failed to make call:', error);
      return false;
    }
  }

  // Trigger offline SOS - DISABLED: Use backend API instead
  async triggerOfflineSOS(userData) {
    console.log('Offline SOS disabled - redirecting to backend API');
    return { mode: 'disabled' };
  }

  // Show emergency services for quick calling
  showEmergencyServices() {
    const services = [
      { name: 'Police', number: '100' },
      { name: 'Ambulance', number: '108' },
      { name: 'Fire Brigade', number: '101' },
      { name: 'Women Helpline', number: '1091' }
    ];

    // Create emergency services popup
    const popup = document.createElement('div');
    popup.style.cssText = `
      position: fixed;
      top: 50%;
      left: 50%;
      transform: translate(-50%, -50%);
      background: white;
      padding: 20px;
      border-radius: 10px;
      box-shadow: 0 4px 20px rgba(0,0,0,0.3);
      z-index: 10000;
      max-width: 300px;
      width: 90%;
    `;

    popup.innerHTML = `
      <h3 style="margin: 0 0 15px 0; color: #dc2626; font-size: 18px;">Emergency Services</h3>
      ${services.map(service => `
        <button onclick="window.open('tel:${service.number}', '_self')" 
                style="display: block; width: 100%; padding: 10px; margin: 5px 0; 
                       background: #dc2626; color: white; border: none; border-radius: 5px; 
                       font-size: 16px; cursor: pointer;">
          📞 ${service.name} (${service.number})
        </button>
      `).join('')}
      <button onclick="this.parentElement.remove()" 
              style="display: block; width: 100%; padding: 8px; margin: 10px 0 0 0; 
                     background: #6b7280; color: white; border: none; border-radius: 5px; 
                     font-size: 14px; cursor: pointer;">
        Close
      </button>
    `;

    document.body.appendChild(popup);

    // Auto-remove after 30 seconds
    setTimeout(() => {
      if (popup.parentElement) {
        popup.remove();
      }
    }, 30000);
  }

  // Sync pending alerts when back online
  async syncPendingAlerts() {
    if (!this.isOnline || this.pendingAlerts.length === 0) return;

    console.log(`Syncing ${this.pendingAlerts.length} pending alerts...`);

    for (const alert of this.pendingAlerts) {
      try {
        // Try to send to backend
        const response = await fetch('/api/sos/send', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('token')}`
          },
          body: JSON.stringify({
            location: alert.location,
            details: `Offline SOS alert from ${alert.timestamp}`,
            timestamp: alert.timestamp,
            offline_sync: true
          })
        });

        if (response.ok) {
          alert.status = 'synced';
          alert.syncedAt = new Date().toISOString();
        }
      } catch (error) {
        console.error('Failed to sync alert:', error);
        alert.attempts += 1;
      }
    }

    // Remove synced alerts
    this.pendingAlerts = this.pendingAlerts.filter(alert => alert.status !== 'synced');
    this.savePendingAlerts();
  }

  // Local storage helpers
  loadPendingAlerts() {
    try {
      const stored = localStorage.getItem('she_guard_pending_alerts');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  savePendingAlerts() {
    try {
      localStorage.setItem('she_guard_pending_alerts', JSON.stringify(this.pendingAlerts));
    } catch (error) {
      console.error('Failed to save pending alerts:', error);
    }
  }

  // Get offline contacts from localStorage
  getOfflineContacts() {
    try {
      const stored = localStorage.getItem('she_guard_contacts');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  // Save contacts for offline use
  saveContactsForOffline(contacts) {
    try {
      localStorage.setItem('she_guard_contacts', JSON.stringify(contacts));
    } catch (error) {
      console.error('Failed to save contacts for offline use:', error);
    }
  }

  // Save user info for offline use
  saveUserForOffline(userInfo) {
    try {
      localStorage.setItem('she_guard_user', JSON.stringify(userInfo));
    } catch (error) {
      console.error('Failed to save user info for offline use:', error);
    }
  }

  // Get user info for offline use
  getOfflineUserInfo() {
    try {
      // Try to get from localStorage first
      const stored = localStorage.getItem('she_guard_user');
      if (stored) {
        return JSON.parse(stored);
      }
      
      // Try to get from token
      const token = localStorage.getItem('token');
      if (token) {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return {
          name: payload.name || payload.username || 'Emergency User',
          email: payload.email,
          id: payload.user_id
        };
      }
      
      // Last resort - get from any available user data
      const username = localStorage.getItem('username');
      const email = localStorage.getItem('email');
      
      return {
        name: username || 'Emergency User',
        email: email
      };
    } catch {
      return {
        name: 'Emergency User'
      };
    }
  }
}

// Create global instance
const offlineSOS = new OfflineSOS();

export default offlineSOS;