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

def test_force_sms():
    """Force SMS to work"""
    
    with app.app_context():
        from backend.services.sms_service import send_sms
        
        guardian_phone = "+917204587427"
        test_message = "EMERGENCY: Force SMS test - Guardian should receive this SMS!"
        
        print("=== FORCE SMS TEST ===")
        print(f"Guardian: {guardian_phone}")
        print(f"Message: {test_message}")
        print()
        
        result = send_sms(guardian_phone, test_message)
        
        if result:
            print("SUCCESS: SMS FORCED TO WORK!")
            print("Guardian should receive SMS now")
        else:
            print("SMS STILL FAILED")
            print("Need to verify number or upgrade account")

if __name__ == "__main__":
    test_force_sms()