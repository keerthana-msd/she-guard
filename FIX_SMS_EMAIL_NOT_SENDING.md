# Fix: SMS & Email Not Sending to Guardians

## Problem

After the Auto-SOS timer fix, the timer expires correctly and calls the SOS endpoint, but **guardians are not receiving SMS or emails**.

## Quick Diagnosis

Run this test to check if services are configured:

```bash
python test_sms_email_direct.py
```

This will test SMS and Email directly and tell you exactly what's wrong.

## Common Issues & Solutions

### Issue 1: Twilio Trial Account Limitations

**Problem**: Twilio TRIAL accounts can only send SMS to **verified phone numbers**.

**Solution**:
1. Go to Twilio Console: https://console.twilio.com
2. Navigate to: Phone Numbers → Verified Caller IDs
3. Click "+" to add guardian's phone number
4. Twilio will call/SMS the number with a verification code
5. Enter the code to verify
6. Repeat for all guardian phone numbers

**Alternative**: Upgrade to Twilio paid account ($20 credit = ~1000 SMS)

### Issue 2: Gmail App Password Not Set

**Problem**: Using regular Gmail password won't work - you need an App Password.

**Solution**:
1. Go to: https://myaccount.google.com
2. Click **Security** (left sidebar)
3. Enable **2-Step Verification** (if not already)
4. Scroll to **App passwords**
5. Click **Generate** app password
6. Select **Mail** and **Other (Custom name)** → "SheGuard"
7. Copy the 16-character password (e.g., `abcd efgh ijkl mnop`)
8. Update `.env` file:
   ```
   EMAIL_PASSWORD=abcdefghijklmnop
   ```
   (Remove spaces when entering)
9. Restart backend

### Issue 3: Phone Number Format

**Problem**: Phone numbers must be in international format.

**Solution**: Ensure all guardian phone numbers have +91 prefix:
- ❌ Wrong: `9876543210`
- ✅ Correct: `+919876543210`

### Issue 4: No Guardians Added

**Problem**: No emergency contacts in database.

**Solution**:
1. Login to app
2. Go to **Profile** page
3. Add emergency contacts
4. Include both **phone** and **email**
5. Save contacts
6. Try Auto-SOS again

## Step-by-Step Fix Guide

### Step 1: Verify .env Configuration

Check your `.env` file in the root directory:

```bash
# Twilio Configuration
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=xxxxxxxxxxxxxxxxxxxxxxxxxxxxxxxx
TWILIO_PHONE_NUMBER=+15138225328

# Email Configuration  
EMAIL_USER=sheguard23@gmail.com
EMAIL_PASSWORD=abcdefghijklmnop  # 16-character app password
SMTP_SERVER=smtp.gmail.com
SMTP_PORT=587
```

**Important**:
- No spaces around `=`
- No quotes around values
- App password is 16 characters (no spaces)

### Step 2: Verify Guardians in Database

Run this to check guardians:

```bash
python check_contacts.py
```

Expected output:
```
User: yashu
  Contact 1: Mom - +919876543210 / mom@example.com
  Contact 2: Dad - +919876543211 / dad@example.com
```

If no contacts, add them via the app's Profile page.

### Step 3: Test Services Directly

```bash
python test_sms_email_direct.py
```

Follow prompts to test SMS and Email independently.

**If SMS fails**:
- Verify phone number in Twilio console
- Check Twilio dashboard for error logs
- Ensure sufficient credit

**If Email fails**:
- Generate new Gmail App Password
- Update `.env` with new password
- Restart backend

### Step 4: Check Backend Logs

When Auto-SOS triggers, check backend console for:

#### Success (both work):
```
=== SOS ENDPOINT CALLED ===
Notifying Mom (+919876543210)...
  Sending EMERGENCY SMS to Mom...
  ✅ SMS sent successfully via Twilio to +919876543210
  Sending EMERGENCY EMAIL to Mom...
  Email sent via SMTP to mom@example.com
  ✅ EMERGENCY EMAIL sent to Mom

SOS Summary:
  SMS sent: 3/3
  Emails sent: 3/3
  Total successful: 6
```

#### Failure (services not working):
```
=== SOS ENDPOINT CALLED ===
Notifying Mom (+919876543210)...
  Sending EMERGENCY SMS to Mom...
  Twilio failed: [Unable to create record: The number +919876543210 is unverified]
  Fast2SMS error: ...
  MSG91 error: ...
  TextBelt error: ...
  === SMS DELIVERY LOG ===
  STATUS: Logged - SMS service not configured
  
SOS Summary:
  SMS sent: 0/3  ❌
  Emails sent: 0/3  ❌
  Total successful: 0
```

### Step 5: Fix Based on Logs

**If you see "unverified number"**:
→ Verify phone numbers in Twilio console

**If you see "SMTP authentication failed"**:
→ Generate new Gmail App Password

**If you see "SMS service not configured"**:
→ Check Twilio credentials in `.env`

## Testing After Fix

### Test 1: Quick SOS Test

```bash
python test_auto_sos_timer.py
```

Choose option 2 → Quick SOS Endpoint Test

This sends immediate SOS without waiting for timer.

### Test 2: Auto-SOS Timer Test

1. Go to Check-in page
2. Set timer to **1 minute**
3. Enable **Auto-SOS**
4. Click **Start Timer**
5. **DO NOT** click "Check In Now"
6. Wait 1 minute
7. Check if guardians receive:
   - 📱 SMS with location
   - 📧 Email with map link

### Test 3: Check Guardian Devices

Ask guardians to:
1. Check SMS inbox
2. Check email inbox (and spam folder)
3. Confirm they received alerts

## Twilio Trial Account Setup

If using Twilio trial account:

1. **Verify all guardian numbers**:
   ```
   Twilio Console → Phone Numbers → Verified Caller IDs → Add
   ```

2. **Add credit** (optional but recommended):
   ```
   Billing → Add Funds → $20 minimum
   ```

3. **Check usage**:
   ```
   Monitor → Logs → SMS Logs
   ```

## Gmail App Password Setup

Detailed steps:

1. Go to https://myaccount.google.com
2. Click **Security** (left menu)
3. Under "Signing in to Google":
   - Enable **2-Step Verification** (if not already)
   - Click **2-Step Verification** → **App passwords**
4. At the bottom, click **App passwords**
5. Select:
   - App: **Mail**
   - Device: **Other (Custom name)**
   - Name it: **SheGuard**
6. Click **Generate**
7. Copy the 16-character password (e.g., `kmol hxsj bcis fzfn`)
8. Update `.env`:
   ```
   EMAIL_PASSWORD=kmolhxsjbcisfzfn
   ```
   (Remove spaces)
9. Restart backend:
   ```bash
   # Stop backend (Ctrl+C)
   python run.py
   ```

## Alternative SMS Services (if Twilio doesn't work)

### Option 1: Fast2SMS (Indian Numbers)

1. Get API key: https://www.fast2sms.com/
2. Add to `.env`:
   ```
   FAST2SMS_API_KEY=your_api_key_here
   ```

### Option 2: MSG91 (Indian Numbers)

1. Get API key: https://msg91.com/
2. Add to `.env`:
   ```
   MSG91_API_KEY=your_api_key_here
   ```

### Option 3: TextBelt (Testing Only)

Free but limited to 1 SMS per day per IP. Good for testing only.

## Verification Checklist

Before testing Auto-SOS:

- [ ] `.env` file has correct Twilio credentials
- [ ] `.env` file has Gmail App Password (16 chars, no spaces)
- [ ] All guardian phone numbers verified in Twilio (for trial)
- [ ] Guardians added in app with +91 phone format
- [ ] Guardians have email addresses
- [ ] Backend restarted after `.env` changes
- [ ] Test script (`test_sms_email_direct.py`) passes

After Auto-SOS triggers:

- [ ] Backend logs show "SMS sent successfully"
- [ ] Backend logs show "Email sent via SMTP"
- [ ] Guardians received SMS on their phones
- [ ] Guardians received email (check spam too)
- [ ] Email contains location map link
- [ ] SMS contains location coordinates

## Quick Fix Commands

```bash
# 1. Test services directly
python test_sms_email_direct.py

# 2. Check what guardians are in database
python check_contacts.py

# 3. Check .env variables
python -c "from dotenv import load_dotenv; import os; load_dotenv(); print('EMAIL:', os.getenv('EMAIL_USER')); print('TWILIO:', os.getenv('TWILIO_PHONE_NUMBER'))"

# 4. Test Auto-SOS endpoint
python test_auto_sos_timer.py

# 5. Restart backend
# Ctrl+C to stop, then:
python run.py
```

## Still Not Working?

### Debug Mode

Enable detailed logging in backend:

1. Open `backend/services/sms_service.py`
2. Check for detailed error messages in console
3. Open `backend/services/email_service.py`
4. Check SMTP errors

### Check Backend Console

Look for these specific errors:

**SMS Errors**:
```
❌ Unable to create record: The number +919876543210 is unverified
→ Fix: Verify number in Twilio

❌ Authentication Error: Invalid credentials
→ Fix: Check TWILIO_ACCOUNT_SID and TWILIO_AUTH_TOKEN

❌ Insufficient credit
→ Fix: Add funds to Twilio account
```

**Email Errors**:
```
❌ SMTPAuthenticationError: Username and Password not accepted
→ Fix: Use Gmail App Password, not regular password

❌ SMTPServerDisconnected: Connection unexpectedly closed
→ Fix: Check SMTP_SERVER=smtp.gmail.com and SMTP_PORT=587

❌ Invalid email address
→ Fix: Check guardian email format
```

## Summary

The Auto-SOS timer **IS working** and calling the SOS endpoint correctly. The issue is that **SMS/Email services are not configured or not sending**. 

**Most likely cause**: 
1. Twilio trial account → unverified phone numbers
2. Gmail → using password instead of App Password

**Fix**:
1. Verify all guardian numbers in Twilio console
2. Generate Gmail App Password
3. Update `.env` file
4. Restart backend
5. Test with `test_sms_email_direct.py`

Once services are configured correctly, guardians WILL receive alerts! 📱📧
