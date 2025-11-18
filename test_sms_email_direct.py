#!/usr/bin/env python3
"""
Direct test for SMS and Email services
This bypasses the app to test if services are configured correctly
"""
import os
from dotenv import load_dotenv

load_dotenv()

print("\n" + "="*70)
print("SMS & EMAIL DIRECT TEST")
print("="*70)

# Check environment variables
print("\n📋 Checking Configuration:")
print(f"   TWILIO_ACCOUNT_SID: {'✅ SET' if os.getenv('TWILIO_ACCOUNT_SID') else '❌ NOT SET'}")
print(f"   TWILIO_AUTH_TOKEN: {'✅ SET' if os.getenv('TWILIO_AUTH_TOKEN') else '❌ NOT SET'}")
print(f"   TWILIO_PHONE_NUMBER: {os.getenv('TWILIO_PHONE_NUMBER') or '❌ NOT SET'}")
print(f"   EMAIL_USER: {os.getenv('EMAIL_USER') or '❌ NOT SET'}")
print(f"   EMAIL_PASSWORD: {'✅ SET' if os.getenv('EMAIL_PASSWORD') else '❌ NOT SET'}")

# Test SMS
print("\n" + "="*70)
print("1. TESTING SMS SERVICE")
print("="*70)

test_phone = input("\nEnter guardian's phone number (with +91): ").strip()
if not test_phone:
    test_phone = "+919876543210"  # Default test number

print(f"\nAttempting to send test SMS to: {test_phone}")

# Test Twilio
try:
    from twilio.rest import Client
    
    account_sid = os.getenv('TWILIO_ACCOUNT_SID')
    auth_token = os.getenv('TWILIO_AUTH_TOKEN')
    from_number = os.getenv('TWILIO_PHONE_NUMBER')
    
    if all([account_sid, auth_token, from_number]):
        print("\n📱 Testing Twilio...")
        client = Client(account_sid, auth_token)
        
        message = client.messages.create(
            body="🚨 TEST: SheGuard Auto-SOS Test - If you receive this, SMS is working!",
            from_=from_number,
            to=test_phone
        )
        
        print(f"✅ TWILIO SMS SENT!")
        print(f"   Message SID: {message.sid}")
        print(f"   Status: {message.status}")
        print(f"   To: {test_phone}")
    else:
        print("❌ Twilio not configured - missing credentials")
        
except Exception as e:
    print(f"❌ Twilio SMS FAILED: {e}")
    print("\nPossible issues:")
    print("  1. Invalid Twilio credentials")
    print("  2. Phone number not verified in trial account")
    print("  3. Insufficient Twilio credit")
    print("  4. Network connection issue")

# Test Email
print("\n" + "="*70)
print("2. TESTING EMAIL SERVICE")
print("="*70)

test_email = input("\nEnter guardian's email: ").strip()
if not test_email:
    test_email = "guardian@example.com"

print(f"\nAttempting to send test email to: {test_email}")

try:
    import smtplib
    from email.mime.text import MIMEText
    from email.mime.multipart import MIMEMultipart
    
    email_user = os.getenv('EMAIL_USER')
    email_password = os.getenv('EMAIL_PASSWORD')
    
    if email_user and email_password:
        print("\n📧 Testing Gmail SMTP...")
        
        msg = MIMEMultipart()
        msg['From'] = email_user
        msg['To'] = test_email
        msg['Subject'] = "🚨 TEST: SheGuard Auto-SOS Email Test"
        
        body = """
        This is a test email from SheGuard Auto-SOS system.
        
        If you receive this, EMAIL notifications are working correctly!
        
        Test Details:
        - From: SheGuard Safety System
        - Purpose: Verify email delivery
        - Status: Testing Auto-SOS functionality
        
        You can ignore this email - it's just a test.
        """
        
        msg.attach(MIMEText(body, 'plain'))
        
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(email_user, email_password)
        server.send_message(msg)
        server.quit()
        
        print(f"✅ EMAIL SENT!")
        print(f"   From: {email_user}")
        print(f"   To: {test_email}")
        print(f"   Subject: TEST: SheGuard Auto-SOS Email Test")
    else:
        print("❌ Email not configured - missing credentials")
        
except Exception as e:
    print(f"❌ EMAIL FAILED: {e}")
    print("\nPossible issues:")
    print("  1. Invalid email/password")
    print("  2. Gmail App Password not set (use App Password, not regular password)")
    print("  3. Less secure apps blocked in Gmail")
    print("  4. Network connection issue")

# Summary
print("\n" + "="*70)
print("TEST SUMMARY")
print("="*70)

print("\n💡 Next Steps:")
print("\n1. If SMS failed:")
print("   - Verify phone number is added to Twilio (for trial accounts)")
print("   - Check Twilio dashboard for errors")
print("   - Ensure phone number has +91 prefix")

print("\n2. If Email failed:")
print("   - Generate Gmail App Password:")
print("     a. Go to myaccount.google.com")
print("     b. Security → 2-Step Verification")
print("     c. App passwords → Generate")
print("   - Use the 16-character app password in .env")

print("\n3. Check .env file:")
print("   - Make sure variables are set correctly")
print("   - No extra spaces or quotes")
print("   - Restart backend after changing .env")

print("\n" + "="*70)
print("\n🚀 After fixing, restart backend and try Auto-SOS again!")
print("="*70 + "\n")
