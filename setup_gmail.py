#!/usr/bin/env python3
"""
Quick Gmail Setup for She-Guard SOS
"""

import os
from pathlib import Path

def setup_gmail():
    print("SHE-GUARD GMAIL SETUP")
    print("=" * 40)
    print()
    print("To send real emails, you need:")
    print("1. Gmail account with 2-Factor Authentication enabled")
    print("2. App Password (NOT your regular password)")
    print()
    print("Get App Password:")
    print("   1. Go to: https://myaccount.google.com/apppasswords")
    print("   2. Select 'Mail' and generate password")
    print("   3. Copy the 16-character password")
    print()
    
    email = input("Enter your Gmail address: ").strip()
    if not email or '@gmail.com' not in email:
        print("Please enter a valid Gmail address")
        return False
    
    password = input("Enter your Gmail App Password (16 chars): ").strip()
    if not password or len(password) != 16:
        print("App password should be 16 characters")
        return False
    
    # Update .env file
    env_path = Path(".env")
    if not env_path.exists():
        print(".env file not found!")
        return False
    
    with open(env_path, 'r') as f:
        content = f.read()
    
    # Replace email settings
    content = content.replace('EMAIL_USER=', f'EMAIL_USER={email}')
    content = content.replace('EMAIL_PASSWORD=', f'EMAIL_PASSWORD={password}')
    
    with open(env_path, 'w') as f:
        f.write(content)
    
    print("Gmail configured successfully!")
    print()
    print("Testing email...")
    
    # Test email
    try:
        import smtplib
        from email.mime.text import MIMEText
        
        msg = MIMEText("Test email from She-Guard SOS system!")
        msg['Subject'] = "She-Guard Test"
        msg['From'] = email
        msg['To'] = email
        
        server = smtplib.SMTP('smtp.gmail.com', 587)
        server.starttls()
        server.login(email, password)
        server.send_message(msg)
        server.quit()
        
        print("Test email sent successfully!")
        print(f"Check your inbox: {email}")
        
    except Exception as e:
        print(f"Email test failed: {e}")
        print("Make sure you're using App Password, not regular password")
        return False
    
    print()
    print("Now restart your app and test SOS - emails will be sent for real!")
    return True

if __name__ == "__main__":
    setup_gmail()