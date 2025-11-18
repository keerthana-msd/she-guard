#!/usr/bin/env python3

import os
import sys
from flask import Flask
from dotenv import load_dotenv

# Load environment
load_dotenv()

# Create Flask app
app = Flask(__name__)
app.config['TWILIO_ACCOUNT_SID'] = os.getenv('TWILIO_ACCOUNT_SID')
app.config['TWILIO_AUTH_TOKEN'] = os.getenv('TWILIO_AUTH_TOKEN')
app.config['TWILIO_PHONE_NUMBER'] = os.getenv('TWILIO_PHONE_NUMBER')

# Add backend to path
sys.path.append('backend')

def test_sms_with_app_context():
    """Test SMS within Flask app context"""
    
    with app.app_context():
        from backend.services.sms_service import send_sms
        
        # Test phone number - replace with actual guardian number
        test_phone = "+919876543210"  # Replace with real number
        test_message = "EMERGENCY TEST: She-Guard SMS service working!"
        
        print("=== SMS Test Results ===")
        print(f"Testing SMS to: {test_phone}")
        print(f"Message: {test_message}")
        print()
        
        try:
            result = send_sms(test_phone, test_message)
            
            if result:
                print("SUCCESS: SMS sent successfully!")
                print("The guardian should receive the SMS message.")
            else:
                print("INFO: SMS logged (mock mode)")
                print("Check console output above for delivery details.")
                
        except Exception as e:
            print(f"ERROR: {e}")
        
        print()
        print("=== Next Steps ===")
        print("1. Replace +919876543210 with real guardian number")
        print("2. Run SOS test from the web app")
        print("3. Check guardian's phone for SMS")
        print("4. Upgrade Twilio account for unlimited SMS")

if __name__ == "__main__":
    test_sms_with_app_context()