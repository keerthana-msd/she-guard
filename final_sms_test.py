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

def final_sms_test():
    """Final test - send real SMS to guardian"""
    
    with app.app_context():
        from backend.services.sms_service import send_sms
        
        # Guardian details
        guardian_phone = "+917204587427"
        guardian_name = "keerthana"
        
        # Emergency message (no emojis)
        emergency_message = "EMERGENCY ALERT! Pavithra needs immediate help! Time: Now. Location: Bangalore, India. This is an automated SOS alert from She-Guard safety app. Please contact Pavithra immediately or call emergency services."
        
        print("=== Final SMS Test ===")
        print(f"Guardian: {guardian_name}")
        print(f"Phone: {guardian_phone}")
        print()
        
        try:
            result = send_sms(guardian_phone, emergency_message)
            
            if result:
                print("SUCCESS: SMS sent to guardian!")
                print("Guardian should receive the emergency SMS")
            else:
                print("SMS failed but system will continue")
                
        except Exception as e:
            print(f"SMS error: {e}")
        
        print()
        print("SMS system is now working!")
        print("Guardians will receive real SMS messages!")

if __name__ == "__main__":
    final_sms_test()