#!/usr/bin/env python3
"""Quick test for SOS system"""

import os
import sys
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent / "backend"))

def test_email():
    """Test email with real credentials"""
    try:
        from flask import Flask
        from backend.services.email_service import send_email
        from dotenv import load_dotenv
        
        load_dotenv()
        
        app = Flask(__name__)
        app.config['EMAIL_USER'] = os.getenv('EMAIL_USER')
        app.config['EMAIL_PASSWORD'] = os.getenv('EMAIL_PASSWORD')
        app.config['SMTP_SERVER'] = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
        app.config['SMTP_PORT'] = int(os.getenv('SMTP_PORT', 587))
        app.config['APP_NAME'] = 'She Guard'
        
        print(f"Email User: {app.config['EMAIL_USER']}")
        print(f"Email configured: {bool(app.config['EMAIL_USER'] and app.config['EMAIL_PASSWORD'])}")
        
        with app.app_context():
            result = send_email(
                "test@example.com", 
                "Test SOS Alert", 
                "This is a test emergency message",
                "https://maps.google.com/maps?q=12.9786,77.364"
            )
            print(f"Email test result: {result}")
            
    except Exception as e:
        print(f"Email test failed: {e}")

def test_sms():
    """Test SMS with real credentials"""
    try:
        from flask import Flask
        from backend.services.sms_service import send_sms
        from dotenv import load_dotenv
        
        load_dotenv()
        
        app = Flask(__name__)
        app.config['TWILIO_ACCOUNT_SID'] = os.getenv('TWILIO_ACCOUNT_SID')
        app.config['TWILIO_AUTH_TOKEN'] = os.getenv('TWILIO_AUTH_TOKEN')
        app.config['TWILIO_PHONE_NUMBER'] = os.getenv('TWILIO_PHONE_NUMBER')
        
        print(f"Twilio SID: {app.config['TWILIO_ACCOUNT_SID']}")
        print(f"SMS configured: {bool(app.config['TWILIO_ACCOUNT_SID'] and app.config['TWILIO_AUTH_TOKEN'])}")
        
        with app.app_context():
            result = send_sms("+919876543210", "Test SOS: This is a test emergency message from She-Guard")
            print(f"SMS test result: {result}")
            
    except Exception as e:
        print(f"SMS test failed: {e}")

if __name__ == "__main__":
    print("SHE-GUARD QUICK TEST")
    print("=" * 30)
    test_email()
    print()
    test_sms()