# WhatsApp Integration for SOS Alerts

## Overview

WhatsApp messaging has been added to the SOS alert system. When an SOS is triggered (either manual or auto-checkin), guardians will now receive alerts via:
1. 📱 SMS
2. 📧 Email  
3. 💬 WhatsApp

## How It Works

### When SOS Triggers:

```
User clicks SOS or Check-in timer expires
         ↓
Backend sends to all guardians:
    →  SMS with location coordinates
    →  Email with map link
    → WhatsApp with location link (NEW!)
         ↓
Guardians receive 3 notifications
```

### WhatsApp Message Format:

```
🚨 *EMERGENCY ALERT - SheGuard*

URGENT: [Username] needs immediate help!
Auto check-in missed after 20 minutes.
Please contact immediately!

📍 *Live Location:*
https://maps.google.com/maps?q=12.9716,77.5946

🗺️ Tap the link to see exact location on Google Maps.

⚠️ This is an automated emergency alert. Please respond immediately or contact emergency services.

_Powered by SheGuard Safety System_
```

## Setup Instructions

### Option 1: WhatsApp Sandbox (For Testing)

**FREE** - Good for development and testing

1. **Access Twilio Console:**
   - Go to: https://console.twilio.com
   - Login with your Twilio account

2. **Navigate to WhatsApp Sandbox:**
   - Click **Messaging** (left menu)
   - Click **Try it out** → **Send a WhatsApp message**

3. **Join Sandbox:**
   - You'll see a sandbox number like: **+1 415 523 8886**
   - You'll see a code like: **join yellow-tiger**
   
4. **Have Guardians Join:**
   - Each guardian must:
     1. Save **+1 415 523 8886** in their contacts
     2. Send WhatsApp message: **join yellow-tiger** (your code)
     3. They'll receive confirmation message

5. **Test It:**
   - Trigger SOS
   - Guardian should receive WhatsApp message!

**Limitations:**
- Every guardian must join sandbox
- Messages show "sent via Twilio Sandbox"
- Can't customize sender name

### Option 2: WhatsApp Business API (For Production)

**PAID** - Professional solution for production

1. **Apply for WhatsApp Business API:**
   - Go to Twilio Console
   - Navigate to **WhatsApp** → **Senders**
   - Click **Request Access**

2. **Requirements:**
   - Facebook Business Manager account
   - Business verification documents
   - Approval process (can take days/weeks)

3. **Benefits:**
   - Your own WhatsApp Business number
   - Custom sender name
   - No sandbox join required
   - Professional appearance
   - Higher message limits

4. **Cost:**
   - Setup fee + per-message cost
   - Check Twilio pricing for your region

## Configuration

### .env File Setup

Add to your `.env` file:

```bash
# Twilio WhatsApp Configuration
TWILIO_WHATSAPP_NUMBER=whatsapp:+14155238886  # Sandbox number
# OR for production:
# TWILIO_WHATSAPP_NUMBER=whatsapp:+919876543210  # Your WhatsApp Business number
```

**Note:** The format MUST include `whatsapp:` prefix!

### Restart Backend

After updating `.env`:
```bash
# Stop backend (Ctrl+C)
python run.py
```

## Testing WhatsApp Integration

### Test 1: Check Configuration

```bash
python -c "from dotenv import load_dotenv; import os; load_dotenv(); print('WhatsApp Number:', os.getenv('TWILIO_WHATSAPP_NUMBER') or 'NOT SET')"
```

### Test 2: Send Test WhatsApp

Create a test script or use the SOS test button in the app:

1. Go to SOS page
2. Click "Test SOS (Direct)" button
3. Check if guardian receives WhatsApp message

### Test 3: Auto-SOS Timer Test

1. Go to Check-in page
2. Set timer to 1 minute
3. Don't check in
4. After timer expires, guardian should receive:
   - SMS
   - Email
   - WhatsApp

## Backend Logs

When WhatsApp sends successfully:

```
Notifying Mom (+919876543210)...
  Sending EMERGENCY SMS to Mom...
  ✅ EMERGENCY SMS sent to Mom
  Sending EMERGENCY EMAIL to Mom...
  ✅ EMERGENCY EMAIL sent to Mom
  Sending EMERGENCY WhatsApp to Mom...
  📱 Sending WhatsApp to: +919876543210
  ✅ WhatsApp sent successfully!
     Message SID: SMxxxxxxxxxxxxxxxxxx
     Status: queued
     To: whatsapp:+919876543210
  ✅ EMERGENCY WhatsApp sent to Mom

SOS Summary:
  SMS sent: 3/3
  Emails sent: 3/3
  WhatsApp sent: 3/3
  Total successful: 9
```

## Frontend Alert

After SOS triggers, user sees:

```
🚨 AUTO-SOS TRIGGERED!

Check-in missed after 20 minutes.

📧 Emails sent: 3
📱 SMS sent: 3
💬 WhatsApp sent: 3
✅ Total notifications: 9 to 3 guardians
```

## Common Issues & Solutions

### Issue 1: "not a valid WhatsApp number"

**Problem:** Guardian's number not registered on WhatsApp

**Solution:**
- Ensure guardian has WhatsApp installed
- Verify phone number is correct
- For sandbox: Guardian must join sandbox first

### Issue 2: "sandbox" error

**Problem:** Guardian hasn't joined WhatsApp Sandbox

**Solution:**
1. Guardian sends "join <code>" to +1 415 523 8886
2. They receive confirmation
3. Try sending WhatsApp again

### Issue 3: "unverified" error (Trial Account)

**Problem:** Using Twilio trial account

**Solution:**
- Verify guardian's phone number in Twilio console
- OR upgrade to paid account

### Issue 4: WhatsApp not sending

**Check:**
```bash
python -c "from backend.services.whatsapp_service import is_whatsapp_enabled; from flask import Flask; app = Flask(__name__); app.config['TWILIO_ACCOUNT_SID'] = 'your_sid'; app.config['TWILIO_AUTH_TOKEN'] = 'your_token'; print('WhatsApp enabled:', is_whatsapp_enabled())"
```

**Common causes:**
1. Twilio credentials not set
2. Guardian not joined sandbox
3. Wrong WhatsApp number format

## Features

### ✅ What Works:

- ✅ Send WhatsApp messages to guardians
- ✅ Include location map link
- ✅ Rich formatting (bold, italic)
- ✅ Emoji support
- ✅ Auto-retry on failure
- ✅ Status tracking

### 📋 Planned Features:

- Send location as live location pin
- Send map screenshot image
- Two-way communication (guardian can respond)
- WhatsApp template messages
- Read receipts
- Delivery status tracking

## File Changes

### New Files:
1. `backend/services/whatsapp_service.py` - WhatsApp messaging service

### Modified Files:
1. `backend/routes/sos_routes.py` - Added WhatsApp sending to SOS endpoint
2. `frontend/src/pages/CheckInPage.js` - Show WhatsApp count in alert

## API Response

SOS endpoint now returns:

```json
{
  "message": "SOS alert sent! 9 notifications delivered to 3 contacts.",
  "sms_sent": 3,
  "email_sent": 3,
  "whatsapp_sent": 3,
  "notifications_sent": 9,
  "contacts_total": 3,
  "services_configured": {
    "sms": true,
    "email": true,
    "whatsapp": true
  },
  "dispatch_details": [
    {
      "type": "sms",
      "recipient": "+919876543210",
      "name": "Mom",
      "success": true
    },
    {
      "type": "email",
      "recipient": "mom@example.com",
      "name": "Mom",
      "success": true
    },
    {
      "type": "whatsapp",
      "recipient": "+919876543210",
      "name": "Mom",
      "success": true
    }
  ]
}
```

## Sandbox Setup Guide (For Guardians)

Send this to your guardians:

```
📱 How to Receive WhatsApp Alerts:

1. Save this number: +1 415 523 8886
2. Open WhatsApp
3. Send message to +1 415 523 8886:
   join yellow-tiger
   (Replace 'yellow-tiger' with the code I give you)
4. You'll get confirmation message
5. Done! You'll now receive emergency alerts

This is FREE and takes 1 minute!
```

## Production Checklist

Before going live:

- [ ] Apply for WhatsApp Business API
- [ ] Get approval from Facebook/Meta
- [ ] Get WhatsApp Business number
- [ ] Update TWILIO_WHATSAPP_NUMBER in .env
- [ ] Test with real guardians
- [ ] Monitor delivery rates
- [ ] Set up fallback to SMS if WhatsApp fails

## Cost Estimate

### Sandbox (Testing):
- **Cost:** FREE
- **Limit:** Unlimited messages to joined users
- **Best for:** Development, testing

### WhatsApp Business API:
- **Setup:** One-time approval
- **Per message:** ~$0.005 - $0.01 USD
- **100 SOS alerts:** ~$0.50 - $1.00 USD
- **Best for:** Production

### Comparison with SMS:
- SMS: ~$0.05 per message
- WhatsApp: ~$0.005 per message
- **WhatsApp is 10x cheaper!**

## Troubleshooting Commands

```bash
# Check if WhatsApp is enabled
python test_sms_email_direct.py

# View backend logs for WhatsApp
# Look for:
# ✅ WhatsApp sent successfully
# ❌ WhatsApp send failed

# Check Twilio logs
# Go to: console.twilio.com → Monitor → Logs → Messaging
```

## Summary

✅ **WhatsApp messaging integrated!**

📱 **Guardians now receive 3 notifications:**
1. SMS - Instant text message
2. Email - With map link
3. WhatsApp - Rich formatted message

🎯 **Next Steps:**
1. Setup WhatsApp Sandbox in Twilio
2. Have guardians join sandbox
3. Test SOS - they'll get WhatsApp!
4. For production: Apply for WhatsApp Business API

💡 **Benefits:**
- FREE for testing (sandbox)
- 10x cheaper than SMS in production
- Better engagement (people check WhatsApp more)
- Rich formatting support
- Location sharing

---

**WhatsApp integration is ready to use! 🚀**
