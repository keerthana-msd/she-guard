# SOS System Troubleshooting & Testing Guide

## ✅ What Was Fixed:

### 1. **Removed broken offline SOS dependency**
   - Replaced `offlineSOS` (doesn't exist) with new `offlineQueue` system
   - Now uses proper offline queue manager with auto-retry

### 2. **Enhanced SOS Alert function**
   - Properly handles online/offline states
   - Shows detailed message counts (SMS, Email, WhatsApp)
   - Auto-queues failed messages for retry
   - Better error messages

### 3. **Added Voice Command Support**
   - Toggle button to enable/disable voice commands
   - Say "help now", "emergency", or "sos" to trigger alert
   - Visual indicator when voice is active

### 4. **Added Disguise Mode**
   - Button to enter fake calculator mode
   - Secret triggers: double-tap "=", type 911, long-press, shake

### 5. **Better Logging**
   - Console shows detailed SOS process
   - Backend logs all notification attempts
   - Clear success/failure messages

---

## 🧪 How to Test SOS Functionality:

### Step 1: Restart Backend & Frontend

```bash
# Terminal 1 - Backend
cd d:\she-guard
python run.py

# Terminal 2 - Frontend
cd d:\she-guard\frontend
npm start
```

### Step 2: Login/Register

1. Open browser: http://localhost:3000
2. **Register** a new account if you haven't:
   - Username: test
   - Email: test@example.com
   - Password: password123
3. Or **Login** with existing account

### Step 3: Add Guardians

1. Go to **Guardians** page
2. Add at least one contact:
   - Name: Guardian 1
   - Phone: +1234567890 (use real number for SMS)
   - Email: guardian@example.com (use real email)
3. Click **Save**

### Step 4: Test SOS

1. Go to **SOS** page
2. Check console (F12) for logs
3. Click the big red **SOS button**
4. Wait 3 seconds countdown
5. **Check backend console** for:

```
=== SOS ENDPOINT CALLED ===
User: test (ID: 1)
Location: Bangalore, India
Contacts to notify: 1
SMS enabled: True, Email enabled: True, WhatsApp enabled: True

Notifying Guardian 1 (+1234567890)...
  Sending EMERGENCY SMS to Guardian 1...
  ✅ EMERGENCY SMS sent to Guardian 1
  Sending EMERGENCY EMAIL to Guardian 1...
  ✅ EMERGENCY EMAIL sent to Guardian 1
  Sending EMERGENCY WhatsApp to Guardian 1...
  ✅ EMERGENCY WhatsApp sent to Guardian 1

SOS Summary:
  SMS sent: 1/1
  Emails sent: 1/1
  WhatsApp sent: 1/1 (Meta Cloud API) ✅
  Total successful: 3
```

6. **Check frontend** for success message:

```
✅ SOS Sent Successfully!

📧 Emails: 1
📱 SMS: 1
💬 WhatsApp: 1

✅ Total: 3 notifications sent!
```

---

## 🔍 Common Issues & Fixes:

### Issue 1: "No emergency contacts found"

**Problem:** You haven't added any guardians

**Fix:**
1. Go to **Guardians** page
2. Click **"Add Guardian"**
3. Fill in name, phone, and email
4. Click **Save**
5. Retry SOS

---

### Issue 2: SMS/Email/WhatsApp not sending

**Problem:** Services not configured in `.env`

**Fix:** Check `d:\she-guard\.env` has:

```env
# SMS
TWILIO_ACCOUNT_SID=ACxxxxx
TWILIO_AUTH_TOKEN=xxxxxxx
TWILIO_PHONE_NUMBER=+15138225328

# Email
EMAIL_USER=sheguard23@gmail.com
EMAIL_PASSWORD=kmolhxsjbcisfzfn

# WhatsApp
META_WHATSAPP_PHONE_ID=895117453676400
META_WHATSAPP_TOKEN=EAAJgMZBrXBpMBPw8BthvcBx3L3b4U8f0LYZCCPZCTN6UZCeMpoZBsFxivhFnZCLzalhJKZBlObRFpjA8QKkVgTXUVWs1evfpkZBPrZAc9wOR7XL8RZAQkZBJVUNL8zGEHd1IIfAnytKO3fYdvQTW0qXhVejratZBmBWyHjR4nCVQFKw6ZAu4XXjf5seyZBdJybmZC57sZBMMi2S9SUc1FNKH9kWDPZBWgIJd7KaKOwWm3ZAzPAxbXrnssAQD3nZAOFwLZCNnOSHZAwlndLOj4lY1RTlexlNN58Vp8QOn53AZDZD
```

Then restart backend:
```bash
python run.py
```

---

### Issue 3: "Login not working"

**Problem:** No user account exists

**Fix:**
1. Click **"Register"** instead of Login
2. Create account with:
   - Username: yourname
   - Email: your@email.com
   - Password: (your password)
3. Now login with those credentials

---

### Issue 4: WhatsApp not sending

**Problem:** Guardian phone number not added to Meta test list

**Fix:**
1. Go to: https://developers.facebook.com/
2. Open your WhatsApp app
3. Click **"API Setup"** → **"Send and receive messages"**
4. Under **"To"** section, click **"Manage phone number list"**
5. Add your guardian's phone in international format:
   - Example: `+919876543210` (India)
   - Example: `+12025551234` (USA)
6. Click **"Done"**
7. Retry SOS

---

### Issue 5: "Failed to send SOS" error

**Problem:** Backend not running or network error

**Fix:**
1. Check backend terminal is running
2. Should see: `* Running on http://127.0.0.1:5000`
3. If not, restart: `python run.py`
4. Check browser console (F12) for error details
5. Check backend console for error logs

---

## 🎤 Test Voice Commands:

1. Go to SOS page
2. Click **"Enable Voice Commands"** button
3. Button turns green: "Voice Active"
4. Say one of these phrases:
   - "help now"
   - "help me"
   - "emergency"
   - "sos"
   - "danger"
5. Watch SOS trigger automatically!

**Note:** Requires microphone permission. Works best in Chrome/Edge.

---

## 🔒 Test Disguise Mode:

1. Go to SOS page
2. Click **"🔒 Enter Disguise Mode"**
3. Fake calculator appears
4. Try these secret triggers:
   - **Double-tap** the "=" button twice quickly
   - **Type**: 911 on calculator
   - **Long-press** the display for 3 seconds
   - **Shake** your phone (mobile only)
5. Watch silent SOS trigger!
6. **Exit:** Swipe down from top of screen

---

## 📵 Test Offline Mode:

1. Open DevTools (F12)
2. Go to **Network** tab
3. Change to **"Offline"** (dropdown)
4. Click SOS button
5. Check console: "📵 Offline - Queuing SOS"
6. Change back to **"Online"**
7. Watch automatic retry happen!
8. Queue processes and sends messages

---

## 📊 Check Logs:

### Frontend Console (F12):

```
🚨 SOS TRIGGERED
🌐 Sending SOS online...
✅ SOS Response: {sms_sent: 1, email_sent: 1, whatsapp_sent: 1}
```

### Backend Console:

```
=== SOS ENDPOINT CALLED ===
User: test (ID: 1)
Contacts to notify: 1
SMS enabled: True
  ✅ EMERGENCY SMS sent
  ✅ EMERGENCY EMAIL sent
  ✅ EMERGENCY WhatsApp sent
Total successful: 3
```

---

## ✅ Expected Behavior:

When SOS button is clicked:

1. **3-second countdown** starts
2. **Location** is gathered (GPS or default)
3. **Backend** receives SOS request
4. **For each guardian:**
   - Sends SMS with location
   - Sends Email with map link
   - Sends WhatsApp with location
5. **Frontend shows:**
   - Success message with counts
   - Vibration feedback (mobile)
6. **Guardians receive:**
   - SMS: "EMERGENCY! test needs help at..."
   - Email: Detailed message with map link
   - WhatsApp: Message with location link

---

## 🚀 Quick Test Checklist:

- [ ] Backend running (`python run.py`)
- [ ] Frontend running (`npm start`)
- [ ] Logged in successfully
- [ ] At least 1 guardian added
- [ ] Guardian has phone + email
- [ ] Credentials in `.env` file
- [ ] Backend restarted after `.env` change
- [ ] SOS button shows countdown
- [ ] Backend console shows sending logs
- [ ] Frontend shows success message
- [ ] Guardian receives messages

---

## 💡 Pro Tips:

1. **Always check both consoles** (frontend F12 + backend terminal)
2. **Real phone numbers required** for SMS/WhatsApp testing
3. **Meta test mode** allows max 5 numbers
4. **Voice commands** need microphone permission
5. **Offline queue** survives page refresh
6. **Disguise mode** perfect for stealth activation

---

## 🆘 Still Having Issues?

1. **Clear browser cache**: Ctrl+Shift+Delete
2. **Clear localStorage**: F12 → Application → Local Storage → Clear
3. **Restart both servers**
4. **Check .env file** has all credentials
5. **Check guardian phone format**: Must include country code (+1, +91, etc.)
6. **Check Meta WhatsApp dashboard**: Numbers must be in test list

---

**Everything should work now! 🎉**

If SOS still doesn't send messages, check the backend console for specific error messages and share them for further debugging.
