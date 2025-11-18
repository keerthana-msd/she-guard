# 🔍 SOS Diagnosis Guide

## What To Do RIGHT NOW

###Step 1: Check Backend is Running
The backend is currently running on: **http://localhost:5000**

Check the terminal window where you started `python run.py` - it should show Flask running.

### Step 2: Test From Frontend Website

1. **Open your browser** to your frontend (usually http://localhost:3000)
2. **Login** with your credentials
3. **Go to SOS page**
4. **Click the SOS button**
5. **Wait 5 seconds** for countdown

### Step 3: Check What's Happening

While the SOS is sending, watch **BOTH** of these:

#### A) Browser Console (F12 → Console tab)
You should see logs like:
```
✅ POST /sos/send - 201 OK
Response data: {sms_sent: 1, email_sent: 1, whatsapp_sent: 0, ...}
```

####B) Backend Terminal
You should see detailed logs like:
```
=== SOS ENDPOINT CALLED ===
User: pavithra (ID: 8)
...
============================================================
📱 SENDING SMS TO: +917204587427
============================================================
[TWILIO] Attempting to send SMS...
✅ SMS SENT SUCCESSFULLY via Twilio
...
```

### Step 4: What You're Looking For

**If you see "0 notifications sent"**, check the backend logs for:

❌ **"No emergency contacts found"** 
   → You need to add guardians in the app

❌ **"TWILIO] Not configured"**
   → .env file not loaded properly

❌ **"Email credentials not configured"**
   → EMAIL_USER or EMAIL_PASSWORD missing

❌ **All services returning False**
   → Check .env file exists and has correct values

## Quick Test (Without Login)

Run this command to test services directly:
```bash
cd d:\she-guard
python test_send_now.py
```

This bypasses login and tests SMS/Email/WhatsApp directly.

## Expected Results

When working correctly:
- ✅ SMS: 1 (sent via Twilio)
- ✅ Email: 1 (sent via Gmail)
- ⚠️ WhatsApp: 0 (needs guardian number approval in Meta dashboard)

Total: **2 notifications** (which is correct!)

## If Still Getting 0 Notifications

The backend logs will show EXACTLY why. Look for these patterns:

### Pattern 1: No Services Configured
```
[TWILIO] Not configured - credentials missing
Email credentials not configured
```
**Fix**: Restart backend after ensuring .env file is in place

### Pattern 2: Services Configured But Failing
```
[TWILIO] Attempting to send SMS...
❌ Twilio SMS failed: [error message]
```
**Fix**: Check the specific error (account balance, verification, etc.)

### Pattern 3: No Guardians
```
No emergency contacts found. Please add contacts first.
```
**Fix**: Add guardians through the app first

## Debug Commands

```bash
# Check if .env is loaded
python -c "import os; from dotenv import load_dotenv; load_dotenv(); print('Twilio SID:', os.getenv('TWILIO_ACCOUNT_SID')[:10] if os.getenv('TWILIO_ACCOUNT_SID') else 'NOT SET')"

# Check guardians exist
python check_contacts.py

# Test SMS/Email directly
python test_send_now.py
```

## Next Steps

1. Try SOS from website NOW
2. Copy the backend terminal output
3. Copy the browser console output  
4. Share both outputs so I can see exactly what's failing

The fix is already in place - we just need to see what's happening when YOU test it!
