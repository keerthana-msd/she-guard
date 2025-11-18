/**
 * Voice Command Manager for SOS Activation
 * Supports multiple emergency trigger phrases
 */

class VoiceCommandManager {
  constructor() {
    this.isListening = false;
    this.recognition = null;
    this.onSOSCallback = null;
    
    // Emergency trigger phrases
    this.triggerPhrases = [
      'help now',
      'help me',
      'emergency',
      'sos',
      'call help',
      'i need help',
      'danger',
      'alert',
      'save me'
    ];
    
    this.initSpeechRecognition();
  }

  /**
   * Initialize Web Speech API
   */
  initSpeechRecognition() {
    if (!('webkitSpeechRecognition' in window) && !('SpeechRecognition' in window)) {
      console.warn('⚠️ Speech recognition not supported in this browser');
      return false;
    }

    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    this.recognition = new SpeechRecognition();
    
    // Configuration
    this.recognition.continuous = true;
    this.recognition.interimResults = false;
    this.recognition.lang = 'en-US';
    this.recognition.maxAlternatives = 3;

    // Event listeners
    this.recognition.onresult = (event) => this.handleResult(event);
    this.recognition.onerror = (event) => this.handleError(event);
    this.recognition.onend = () => this.handleEnd();
    
    console.log('✅ Voice recognition initialized');
    return true;
  }

  /**
   * Start listening for voice commands
   */
  start(callback) {
    if (!this.recognition) {
      console.error('Speech recognition not available');
      return false;
    }

    this.onSOSCallback = callback;
    
    try {
      this.recognition.start();
      this.isListening = true;
      console.log('🎤 Voice recognition started. Say "help now" to trigger SOS');
      return true;
    } catch (error) {
      console.error('Failed to start voice recognition:', error);
      return false;
    }
  }

  /**
   * Stop listening
   */
  stop() {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
      console.log('🔇 Voice recognition stopped');
    }
  }

  /**
   * Handle speech recognition result
   */
  handleResult(event) {
    const results = event.results;
    const latestResult = results[results.length - 1];
    
    if (!latestResult.isFinal) {
      return; // Wait for final result
    }

    // Check all alternatives
    for (let i = 0; i < latestResult.length; i++) {
      const transcript = latestResult[i].transcript.toLowerCase().trim();
      console.log(`🎤 Heard: "${transcript}" (confidence: ${latestResult[i].confidence.toFixed(2)})`);
      
      // Check if any trigger phrase is detected
      const triggered = this.triggerPhrases.some(phrase => 
        transcript.includes(phrase)
      );

      if (triggered) {
        console.log('🚨 VOICE COMMAND DETECTED! Triggering SOS...');
        this.triggerSOS(transcript);
        break;
      }
    }
  }

  /**
   * Trigger SOS from voice command
   */
  triggerSOS(transcript) {
    if (this.onSOSCallback) {
      this.onSOSCallback({
        trigger: 'voice',
        command: transcript,
        timestamp: new Date().toISOString()
      });
    }
    
    // Visual feedback
    this.showVoiceConfirmation(transcript);
    
    // Speak confirmation (optional - disable for silent mode)
    this.speakConfirmation();
  }

  /**
   * Show visual confirmation
   */
  showVoiceConfirmation(command) {
    // Create temporary notification
    const notification = document.createElement('div');
    notification.style.cssText = `
      position: fixed;
      top: 20px;
      right: 20px;
      background: #ff4444;
      color: white;
      padding: 15px 25px;
      border-radius: 8px;
      box-shadow: 0 4px 12px rgba(0,0,0,0.3);
      z-index: 10000;
      font-weight: bold;
      animation: slideIn 0.3s ease-out;
    `;
    notification.textContent = `🎤 Voice SOS Activated: "${command}"`;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
      notification.style.animation = 'slideOut 0.3s ease-out';
      setTimeout(() => notification.remove(), 300);
    }, 3000);
  }

  /**
   * Speak confirmation (can be disabled for silent mode)
   */
  speakConfirmation(silent = false) {
    if (silent || !('speechSynthesis' in window)) {
      return;
    }

    const utterance = new SpeechSynthesisUtterance('Emergency alert activated');
    utterance.rate = 1.2;
    utterance.pitch = 1.0;
    utterance.volume = 0.8;
    window.speechSynthesis.speak(utterance);
  }

  /**
   * Handle recognition errors
   */
  handleError(event) {
    console.error('Speech recognition error:', event.error);
    
    // Auto-restart on certain errors
    if (event.error === 'no-speech' || event.error === 'audio-capture') {
      console.log('🔄 Restarting voice recognition...');
      setTimeout(() => {
        if (this.isListening) {
          this.recognition.start();
        }
      }, 1000);
    }
  }

  /**
   * Handle recognition end
   */
  handleEnd() {
    // Auto-restart if still supposed to be listening
    if (this.isListening) {
      console.log('🔄 Restarting voice recognition...');
      setTimeout(() => {
        try {
          this.recognition.start();
        } catch (error) {
          console.error('Failed to restart:', error);
          this.isListening = false;
        }
      }, 500);
    }
  }

  /**
   * Add custom trigger phrase
   */
  addTriggerPhrase(phrase) {
    const normalized = phrase.toLowerCase().trim();
    if (!this.triggerPhrases.includes(normalized)) {
      this.triggerPhrases.push(normalized);
      console.log(`✅ Added trigger phrase: "${phrase}"`);
    }
  }

  /**
   * Remove trigger phrase
   */
  removeTriggerPhrase(phrase) {
    const normalized = phrase.toLowerCase().trim();
    this.triggerPhrases = this.triggerPhrases.filter(p => p !== normalized);
  }

  /**
   * Get current status
   */
  getStatus() {
    return {
      available: !!this.recognition,
      listening: this.isListening,
      triggers: this.triggerPhrases.length
    };
  }
}

// Export singleton instance
export const voiceCommands = new VoiceCommandManager();

// Request microphone permission on load (optional)
export async function requestMicPermission() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    stream.getTracks().forEach(track => track.stop()); // Stop immediately
    return true;
  } catch (error) {
    console.warn('Microphone permission denied:', error);
    return false;
  }
}
