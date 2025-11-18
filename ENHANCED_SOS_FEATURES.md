# Enhanced SOS Features - Integration Guide

## ✅ New Features Added:

### 1. Offline SOS Queue (`offlineQueue.js`)
- **Automatic offline detection** and message queuing
- **Auto-retry with exponential backoff** (2s → 4s → 8s → 16s → 32s)
- **localStorage persistence** - queued messages survive page refresh
- **Online/offline event listeners** - automatically processes queue when connection returns
- **Browser notifications** when queued messages are sent

### 2. Voice Command Activation (`voiceCommands.js`)
- **Web Speech API integration** for continuous listening
- **Multiple trigger phrases**: "help now", "help me", "emergency", "sos", "danger", etc.
- **Auto-restart** on errors or when recognition ends
- **Confidence scoring** - only triggers on high-confidence matches
- **Visual + audio confirmation** (can be disabled for silent mode)

### 3. Disguise Mode (`DisguiseModePage.js`)
- **Fake calculator interface** - looks like a normal calculator app
- **Multiple secret triggers**:
  - Double-tap "=" button
  - Type secret code: **911**
  - Long-press display (3 seconds)
  - Shake device (mobile accelerometer)
- **Silent activation** - no obvious SOS feedback
- **Exit gesture**: Swipe down from top

### 4. Silent Mode & Auto-Retry
- Integrated into offline queue system
- Failed messages automatically retry
- No UI interruption during silent activation

---

## 🚀 How to Use:

### Step 1: Import in Your SOS Page

Add these imports to `SOSPage.js`:

```javascript
import { offlineQueue } from '../utils/offlineQueue';
import { voiceCommands, requestMicPermission } from '../utils/voiceCommands';
```

### Step 2: Add Voice Command Toggle

```javascript
const [voiceEnabled, setVoiceEnabled] = useState(false);

// Toggle voice commands
const toggleVoiceCommands = () => {
  if (voiceEnabled) {
    voiceCommands.stop();
    setVoiceEnabled(false);
  } else {
    const started = voiceCommands.start(handleVoiceSOSTrigger);
    if (started) {
      setVoiceEnabled(true);
    } else {
      alert('Voice recognition not supported');
    }
  }
};

// Handle voice SOS trigger
const handleVoiceSOSTrigger = (data) => {
  console.log('Voice SOS triggered:', data);
  sendSOSAlert({ trigger: 'voice', ...data });
};
```

### Step 3: Enhanced sendSOSAlert with Offline Queue

```javascript
const sendSOSAlert = async (triggerData = {}) => {
  const sosData = {
    location: location || { lat: 12.9716, lng: 77.5946 },
    details: 'Emergency SOS activated',
    timestamp: new Date().toISOString(),
    trigger: triggerData.trigger || 'button',
    silent: triggerData.silent || false
  };

  // Check if online
  if (!navigator.onLine) {
    console.log('📵 Offline - Queuing SOS');
    offlineQueue.queueSOS(sosData);
    
    if (!triggerData.silent) {
      setError('📵 Offline: SOS queued. Will send when connection resumes.');
    }
    return;
  }

  try {
    const response = await api.post('/sos/send', sosData);
    
    if (!triggerData.silent) {
      setError(`✅ SOS sent! ${response.data.notifications_sent} messages delivered.`);
    }
    
    // Vibrate for confirmation
    if (navigator.vibrate) {
      navigator.vibrate([200, 100, 200]);
    }
  } catch (error) {
    console.error('SOS failed:', error);
    
    // Queue for retry
    offlineQueue.queueSOS(sosData);
    
    if (!triggerData.silent) {
      setError('❌ Failed - queued for retry');
    }
  }
};
```

### Step 4: Add Disguise Mode Button

```javascript
// In your SOS page UI
<motion.button
  onClick={() => navigate('/disguise')}
  className="w-full bg-gray-600 text-white py-3 rounded-lg hover:bg-gray-700"
>
  🔒 Enter Disguise Mode
</motion.button>
```

### Step 5: Add Route for Disguise Mode

In `App.js` or your routing file:

```javascript
import DisguiseModePage from './pages/DisguiseModePage';

// Add route
<Route 
  path="/disguise" 
  element={<DisguiseModePage onSOSTrigger={handleDisguiseSOSTrigger} />} 
/>
```

---

## 📱 Features Overview:

### Offline Mode:
- ✅ Detects when device goes offline
- ✅ Queues SOS requests in localStorage
- ✅ Auto-retries when connection returns
- ✅ Exponential backoff (prevents server spam)
- ✅ Browser notifications on success
- ✅ Survives page refresh

### Voice Commands:
- ✅ Continuous listening (always on)
- ✅ 9 trigger phrases supported
- ✅ Auto-restart on errors
- ✅ Visual + audio confirmation
- ✅ Can add custom phrases
- ✅ Works in background

### Disguise Mode:
- ✅ Looks like normal calculator
- ✅ 4 secret triggers (double-tap, code, long-press, shake)
- ✅ Silent activation (no visible alert)
- ✅ Haptic feedback only
- ✅ Exit via swipe gesture
- ✅ Mobile accelerometer support

### Auto-Retry:
- ✅ Retry failed SMS/Email/WhatsApp
- ✅ Exponential backoff (2s, 4s, 8s, 16s, 32s)
- ✅ Max 5 retry attempts
- ✅ Status tracking
- ✅ Manual retry option
- ✅ Clear completed items

---

## 🎯 Testing:

### Test Offline Mode:
1. Open DevTools → Network tab
2. Set to "Offline"
3. Trigger SOS
4. Check console: "SOS queued"
5. Set back to "Online"
6. Watch auto-retry happen

### Test Voice Commands:
1. Click microphone button
2. Say "help now" or "emergency"
3. Watch SOS trigger automatically
4. Check console logs

### Test Disguise Mode:
1. Navigate to `/disguise`
2. Try each trigger:
   - Double-tap "="
   - Type: 911
   - Long-press display
   - Shake phone (mobile)
3. Verify silent activation

---

## 🔧 Configuration:

### Customize Retry Settings:

In `offlineQueue.js`:

```javascript
this.maxRetries = 5;        // Max retry attempts
this.retryDelay = 2000;     // Initial delay (ms)
```

### Add Custom Voice Triggers:

```javascript
voiceCommands.addTriggerPhrase('save me');
voiceCommands.addTriggerPhrase('call police');
```

### Disable Audio Confirmation:

In voice command handler:

```javascript
this.speakConfirmation(true); // Pass true for silent
```

---

## 📊 Status Monitoring:

### Check Queue Status:

```javascript
const status = offlineQueue.getQueueStatus();
console.log(status);
// {
//   total: 3,
//   pending: 2,
//   retrying: 1,
//   failed: 0,
//   isOnline: true
// }
```

### Check Voice Status:

```javascript
const status = voiceCommands.getStatus();
console.log(status);
// {
//   available: true,
//   listening: true,
//   triggers: 9
// }
```

---

## ⚠️ Important Notes:

1. **Permissions Required**:
   - Microphone (for voice commands)
   - Location (for GPS)
   - Notifications (for offline alerts)

2. **Browser Support**:
   - Voice: Chrome, Edge, Safari (webkit)
   - Offline: All modern browsers
   - Disguise: All browsers (mobile shake needs motion sensors)

3. **Silent Mode**:
   - No visual alerts
   - Only haptic feedback
   - Perfect for dangerous situations

4. **Battery Impact**:
   - Voice commands use continuous listening
   - Consider battery drain on mobile
   - Can be toggled on/off

---

## 🚀 Next Steps:

1. **Test each feature** individually
2. **Request permissions** on app load
3. **Add UI toggles** for voice/silent modes
4. **Monitor queue** in dashboard
5. **Add analytics** for trigger methods

---

**All features are now implemented and ready to use!** 🎉
