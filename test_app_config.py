#!/usr/bin/env python3
"""Test if Flask app loads credentials correctly"""

from backend import create_app

def test_app_config():
    app = create_app()
    
    with app.app_context():
        print("=== APP CONFIGURATION ===")
        print(f"EMAIL_USER: {app.config.get('EMAIL_USER')}")
        print(f"EMAIL_PASSWORD: {'*' * len(app.config.get('EMAIL_PASSWORD', '')) if app.config.get('EMAIL_PASSWORD') else 'None'}")
        print(f"TWILIO_ACCOUNT_SID: {app.config.get('TWILIO_ACCOUNT_SID')}")
        print(f"SMTP_SERVER: {app.config.get('SMTP_SERVER')}")
        print(f"SMTP_PORT: {app.config.get('SMTP_PORT')}")
        
        # Test email service detection
        email_user = app.config.get('EMAIL_USER')
        email_password = app.config.get('EMAIL_PASSWORD')
        email_configured = all([email_user, email_password]) and email_user not in ['your_email@gmail.com', 'your_gmail@gmail.com', '']
        
        print(f"\nEmail Service Status: {'CONFIGURED' if email_configured else 'NOT CONFIGURED'}")
        
        # Test SMS service detection  
        twilio_sid = app.config.get('TWILIO_ACCOUNT_SID')
        twilio_token = app.config.get('TWILIO_AUTH_TOKEN')
        sms_configured = all([twilio_sid, twilio_token]) and twilio_sid not in ['your_twilio_account_sid_here', '']
        
        print(f"SMS Service Status: {'CONFIGURED' if sms_configured else 'NOT CONFIGURED'}")

if __name__ == "__main__":
    test_app_config()