class BackgroundTimer {
  constructor() {
    this.timers = new Map();
    this.callbacks = new Map();
    this.intervals = new Map();
  }

  startTimer(id, duration, callback) {
    // Clear existing timer if any
    this.stopTimer(id);
    
    const endTime = Date.now() + (duration * 1000);
    this.timers.set(id, { endTime, duration, startTime: Date.now() });
    this.callbacks.set(id, callback);
    
    // Start interval to check timer
    const interval = setInterval(() => {
      const remaining = this.getRemainingTime(id);
      if (remaining <= 0) {
        this.stopTimer(id);
        callback();
      }
    }, 1000);
    
    this.intervals.set(id, interval);
    
    // Store in localStorage for persistence
    localStorage.setItem(`timer_${id}`, JSON.stringify({
      endTime,
      duration,
      startTime: Date.now()
    }));
  }

  stopTimer(id) {
    if (this.intervals.has(id)) {
      clearInterval(this.intervals.get(id));
      this.intervals.delete(id);
    }
    this.timers.delete(id);
    this.callbacks.delete(id);
    localStorage.removeItem(`timer_${id}`);
  }

  getRemainingTime(id) {
    const timer = this.timers.get(id);
    if (!timer) return 0;
    
    const remaining = Math.max(0, timer.endTime - Date.now());
    return Math.floor(remaining / 1000);
  }

  isActive(id) {
    return this.timers.has(id) && this.getRemainingTime(id) > 0;
  }

  restoreFromStorage() {
    // Restore timers from localStorage on page load
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('timer_')) {
        const id = key.replace('timer_', '');
        try {
          const timerData = JSON.parse(localStorage.getItem(key));
          const remaining = Math.max(0, timerData.endTime - Date.now());
          
          if (remaining > 0) {
            this.timers.set(id, timerData);
            // Timer will be restarted when callback is registered
          } else {
            localStorage.removeItem(key);
          }
        } catch (e) {
          localStorage.removeItem(key);
        }
      }
    }
  }

  registerCallback(id, callback) {
    this.callbacks.set(id, callback);
    
    // If timer exists and is active, start interval
    if (this.timers.has(id) && this.getRemainingTime(id) > 0) {
      const interval = setInterval(() => {
        const remaining = this.getRemainingTime(id);
        if (remaining <= 0) {
          this.stopTimer(id);
          callback();
        }
      }, 1000);
      
      this.intervals.set(id, interval);
    }
  }
}

export default new BackgroundTimer();