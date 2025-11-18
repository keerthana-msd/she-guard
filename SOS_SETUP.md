# 🚨 She-Guard SOS System Setup Guide

This guide will help you set up a fully functional SOS messaging system that sends SMS and email alerts to emergency contacts.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
pip install -r requirements.txt
```

### 2. Run Setup Script
```bash
python setup_services.py
```

### 3. Start the Application
```bash
python run.py
```

## 📱 SMS Service Setup (Twilio)

### Option 1: Free Testing (Recommended for Development)
- The system will work without Twilio credentials
- SMS messages will be printed to console (mock mode)
- Perfect for testing the SOS flow

### Option 2: Real SMS (Production)
1. **Sign up for Twilio**: https://console.twilio.com/
   - Get $15 free credit for new accounts
   - Enough for ~500 SMS messages

2. **Get your credentials**:
   - Account SID
   - Auth Token  
   - Phone Number (purchase one for ~$1/month)

3. **Update .env file**:
```env
TWILIO_ACCOUNT_SID=your_actual_account_sid
TWILIO_AUTH_TOKEN=your_actual_auth_token
TWILIO_PHONE_NUMBER=+1234567890
```

## 📧 Email Service Setup

### Option 1: Free Testing (Recommended for Development)
- The system will work without email credentials
- Email content will be printed to console (mock mode)
- Perfect for testing the SOS flow

### Option 2: Real Email (Production)
1. **Use Gmail with App Password**:
   - Enable 2-Factor Authentication
   - Generate App Password: https://myaccount.google.com/apppasswords
   - Use the 16-character password (not your regular password)

2. **Update .env file**:
```env
EMAIL_USER=your_email@gmail.com
EMAIL_PASSWORD=your_16_char_app_password
```

### Option 3: Other Email Providers
```env
# For Outlook/Hotmail
SMTP_SERVER=smtp-mail.outlook.com
SMTP_PORT=587
EMAIL_USER=your_email@outlook.com
EMAIL_PASSWORD=your_password

# For Yahoo
SMTP_SERVER=smtp.mail.yahoo.com
SMTP_PORT=587
EMAIL_USER=your_email@yahoo.com
EMAIL_PASSWORD=your_app_password
```

## 🧪 Testing the SOS System

### 1. Add Emergency Contacts
1. Register/Login to the app
2. Go to **Profile** → **Add Contacts**
3. Add contacts with:
   - Name
   - Phone number (with country code: +91xxxxxxxxxx)
   - Email address

### 2. Test SOS Alert
1. Go to **SOS Page**
2. Click the red **SOS** button
3. Wait for 5-second countdown
4. Check console output for message delivery status

### 3. Verify Message Delivery
**Console Output Example:**
```
🚨 SOS ALERT TRIGGERED by john_doe
Location: New York, NY (GPS: 40.7128, -74.0060)
Contacts to notify: 2
SMS enabled: True, Email enabled: True

Notifying Mom (+919876543210)...
  ✅ SMS sent to Mom
  ✅ Email sent to Mom

Notifying Dad (+919876543211)...
  ✅ SMS sent to Dad
  ✅ Email sent to Dad

📊 SOS Summary:
  SMS sent: 2/2
  Emails sent: 2/2
  Total successful: 4
```

## 📋 SOS Message Format

### SMS Message (Optimized for 160 chars)
```
🚨 EMERGENCY: John Doe needs help!
Time: 14:30
Location: GPS: 40.7128,-74.0060
Map: https://maps.google.com/maps?q=40.7128,-74.0060
RESPOND NOW!
```

### Email Message (Detailed HTML)
- **Subject**: 🚨 URGENT: John Doe needs immediate help!
- **Body**: Formatted HTML with:
  - Emergency alert header
  - User details and timestamp
  - Clickable location link
  - Contact information
  - Professional styling

## 🔧 Troubleshooting

### SMS Not Working?
1. **Check Twilio credentials** in `.env`
2. **Verify phone number format**: +91xxxxxxxxxx
3. **Check Twilio console** for error messages
4. **Fallback**: System uses TextBelt for testing (1 free SMS/day)

### Email Not Working?
1. **Check Gmail App Password** (not regular password)
2. **Enable 2FA** on Gmail account first
3. **Verify SMTP settings** for other providers
4. **Check spam folder** for test emails

### No Contacts Found Error?
1. **Add contacts** in Profile section
2. **Include both phone and email** for best coverage
3. **Use proper phone format**: +countrycode + number

### Location Not Detected?
1. **Allow location access** in browser
2. **Use HTTPS** for location services
3. **Manual location** will be used if GPS fails

## 🛡️ Security Best Practices

### Environment Variables
- Never commit `.env` file to version control
- Use different credentials for development/production
- Rotate API keys regularly

### Phone Numbers
- Validate phone numbers before saving
- Support international formats
- Store with country codes

### Email Security
- Use App Passwords, not regular passwords
- Enable 2FA on email accounts
- Consider using dedicated email for alerts

## 🚀 Production Deployment

### 1. Environment Setup
```bash
# Production .env
SECRET_KEY=your_strong_secret_key_here
APP_NAME=She Guard

# Real Twilio credentials
TWILIO_ACCOUNT_SID=ACxxxxxxxxxxxxx
TWILIO_AUTH_TOKEN=your_auth_token
TWILIO_PHONE_NUMBER=+1234567890

# Real email credentials
EMAIL_USER=alerts@yourcompany.com
EMAIL_PASSWORD=your_app_password
```

### 2. Database Migration
```bash
# Ensure database is set up
python -c "from backend.utils.database import db; db.create_all()"
```

### 3. Test Production Setup
```bash
python setup_services.py
# Follow prompts to test real services
```

## 📞 Emergency Services Integration

The system includes built-in emergency service numbers:
- **Police**: 100
- **Fire Brigade**: 101  
- **Ambulance**: 108
- **Women Helpline**: 1091
- **Child Helpline**: 1098

These appear in the SOS page for quick dialing.

## 🔄 System Flow

1. **User triggers SOS** → 5-second countdown
2. **Location detected** → GPS coordinates + address
3. **Contacts loaded** → All user's emergency contacts
4. **Messages generated** → SMS (short) + Email (detailed)
5. **Parallel dispatch** → SMS + Email sent simultaneously
6. **Results logged** → Success/failure tracking
7. **User feedback** → Confirmation of delivery status

## 📈 Monitoring & Logs

### Application Logs
- SOS alerts are logged to database
- Console output shows real-time status
- Success/failure rates tracked

### Service Monitoring
- Twilio dashboard for SMS delivery
- Email server logs for delivery status
- Application metrics for response times

---

## 🆘 Need Help?

1. **Run the setup script**: `python setup_services.py`
2. **Check console output** for detailed error messages
3. **Verify credentials** in `.env` file
4. **Test with mock mode** first (no credentials needed)

**The SOS system works immediately with mock services - no external setup required for testing!**