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

def verify_yashu_number():
    """Verify yashu's number for SMS"""
    
    with app.app_context():
        from backend.services.sms_service import send_sms
        
        # Yashu's details
        yashu_phone = "+918867359299"
        yashu_name = "yashu"
        
        test_message = "EMERGENCY TEST: Yeshaswini needs help! This is a test SMS to verify yashu can receive emergency alerts."
        
        print("=== VERIFYING YASHU'S SMS ===")
        print(f"Guardian: {yashu_name}")
        print(f"Phone: {yashu_phone}")
        print(f"User: Yeshaswini")
        print()
        
        try:
            result = send_sms(yashu_phone, test_message)
            
            if result:
                print("SUCCESS: SMS sent to yashu!")
                print("Yashu should receive the SMS now")
            else:
                print("SMS FAILED to yashu")
                print("Number needs verification in Twilio")
                
        except Exception as e:
            print(f"SMS error: {e}")
        
        print()
        print("=== YASHU SMS STATUS ===")
        print("If SMS failed:")
        print("1. Go to: https://console.twilio.com/us1/develop/phone-numbers/manage/verified")
        print("2. Add number: +918867359299")
        print("3. Verify with SMS code")
        print("4. SMS will work for Yeshaswini's SOS")

if __name__ == "__main__":
    verify_yashu_number()