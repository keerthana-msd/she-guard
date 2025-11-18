#!/usr/bin/env python3
"""
Direct email test to verify email service works
"""

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
import os
from dotenv import load_dotenv

load_dotenv()

def test_direct_email():
    email_user = os.getenv('EMAIL_USER')
    email_password = os.getenv('EMAIL_PASSWORD')
    
    print(f"Email User: {email_user}")
    print(f"Password configured: {'Yes' if email_password else 'No'}")
    
    if not email_user or not email_password:
        print("Email credentials not configured")
        return False
    
    try:
        # Create message
        msg = MIMEMultipart()
        msg['From'] = email_user
        msg['To'] = email_user  # Send to self for testing
        msg['Subject'] = "SheGuard Test Email"
        
        body = """
TEST EMAIL FROM SHEGUARD

This is a test email to verify the email service is working.
If you receive this, the email configuration is correct.

Time: Now
Location: Test Location
        """
        
        msg.attach(MIMEText(body, 'plain'))
        
        # Send email
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(email_user, email_password)
        server.send_message(msg)
        server.quit()
        
        print("Email sent successfully!")
        return True
        
    except Exception as e:
        print(f"Email failed: {e}")
        return False

if __name__ == "__main__":
    test_direct_email()