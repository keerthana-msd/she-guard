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

def test_actual_sms():
    """Test SMS that actually reaches users"""
    
    with app.app_context():
        from backend.services.sms_service import send_sms
        
        # Test phone number - replace with real user number
        test_phone = "+917204587427"  # Guardian number
        test_message = "EMERGENCY: This is a real SMS test from She-Guard. Please confirm you received this message!"
        
        print("=== Testing Actual SMS Delivery ===")
        print(f"Phone: {test_phone}")
        print(f"Message: {test_message}")
        print()
        
        try:
            result = send_sms(test_phone, test_message)
            
            if result:
                print("SMS delivery attempted!")
                print("Check if user received the message")
                print("WhatsApp link should have opened")
            else:
                print("SMS delivery failed")
                
        except Exception as e:
            print(f"SMS error: {e}")
        
        print()
        print("=== SMS Delivery Methods ===")
        print("1. TextLocal API (Indian SMS)")
        print("2. WhatsApp Web (opens automatically)")
        print("3. Device SMS (mobile app)")
        print("4. Manual verification needed")

if __name__ == "__main__":
    test_actual_sms()