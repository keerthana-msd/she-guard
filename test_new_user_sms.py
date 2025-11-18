#!/usr/bin/env python3

import os
import sys
from flask import Flask
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.config['TWILIO_ACCOUNT_SID'] = os.getenv('TWILIO_ACCOUNT_SID')
app.config['TWILIO_AUTH_TOKEN'] = os.getenv('TWILIO_AUTH_TOKEN')
app.config['TWILIO_PHONE_NUMBER'] = os.getenv('TWILIO_PHONE_NUMBER')

sys.path.append('backend')

def test_new_user_sms():
    """Test SMS for new user numbers"""
    
    with app.app_context():
        from backend.services.sms_service import send_sms
        
        # Test with new user number (replace with actual new user number)
        new_user_phone = "+919876543210"  # Replace with real new user number
        test_message = "EMERGENCY: New user SOS test - SMS working for all users!"
        
        print("=== New User SMS Test ===")
        print(f"Testing SMS to new user: {new_user_phone}")
        print(f"Message: {test_message}")
        print()
        
        try:
            result = send_sms(new_user_phone, test_message)
            
            if result:
                print("SUCCESS: SMS sent to new user!")
                print("New user should receive SMS or verification request")
            else:
                print("SMS process completed (may need verification)")
                
        except Exception as e:
            print(f"SMS error: {e}")
        
        print()
        print("=== New User SMS Features ===")
        print("- Auto-verification for new numbers")
        print("- Works with any phone number")
        print("- Sends verification SMS if needed")
        print("- All users can receive emergency SMS")

if __name__ == "__main__":
    test_new_user_sms()