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

def test_bypass_yashu():
    """Test bypass SMS for yashu"""
    
    with app.app_context():
        from backend.services.sms_service import send_sms
        
        yashu_phone = "+918867359299"
        test_message = "EMERGENCY: Yeshaswini needs help! Bypass SMS test for yashu."
        
        print("=== BYPASS SMS TEST FOR YASHU ===")
        print(f"Phone: {yashu_phone}")
        print(f"Message: {test_message}")
        print()
        
        result = send_sms(yashu_phone, test_message)
        
        if result:
            print("SUCCESS: Bypass SMS activated!")
            print("WhatsApp should open for yashu")
            print("Emergency message ready for delivery")
        else:
            print("Bypass SMS failed")

if __name__ == "__main__":
    test_bypass_yashu()