#!/usr/bin/env python3
"""Test Gmail directly"""

import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart

def test_gmail_direct():
    # Your credentials
    email_user = "sheguard23@gmail.com"
    email_password = "kmolhxsjbcisfzfn"  # Remove spaces
    
    try:
        # Create message
        msg = MIMEMultipart()
        msg['From'] = email_user
        msg['To'] = "keerthanasp79@gmail.com"
        msg['Subject'] = "SHE-GUARD TEST - Emergency Alert"
        
        body = """
EMERGENCY ALERT - She Guard

This is a test emergency message from She-Guard SOS system.

User: pavithra needs IMMEDIATE HELP!
Time: Now
Location: Test Location (GPS: 12.9786, 77.364)
Map: https://maps.google.com/maps?q=12.9786,77.364

Please respond immediately!

- She Guard Safety System
        """
        
        msg.attach(MIMEText(body, 'plain'))
        
        # Send email
        print("Connecting to Gmail SMTP...")
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        print("Logging in...")
        server.login(email_user, email_password)
        print("Sending email...")
        server.send_message(msg)
        server.quit()
        
        print("SUCCESS: Email sent to keerthanasp79@gmail.com")
        print("Check inbox and spam folder")
        
    except Exception as e:
        print(f"FAILED: {e}")

if __name__ == "__main__":
    test_gmail_direct()