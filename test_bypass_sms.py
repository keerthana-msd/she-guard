#!/usr/bin/env python3

import os
import sys
from flask import Flask
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
sys.path.append('backend')

def test_bypass_sms():
    """Test SMS bypass that actually works"""
    
    with app.app_context():
        from backend.services.sms_service import send_sms
        
        guardian_phone = "+917204587427"
        guardian_name = "keerthana"
        
        test_message = "EMERGENCY: Pavithra needs help! Location: Bangalore. This SMS bypasses Twilio restrictions. Please confirm you received this!"
        
        print("=== SMS BYPASS TEST ===")
        print(f"Guardian: {guardian_name}")
        print(f"Phone: {guardian_phone}")
        print(f"Method: Bypass Twilio restrictions")
        print()
        
        try:
            result = send_sms(guardian_phone, test_message)
            
            if result:
                print("SUCCESS: SMS bypass activated!")
                print("WhatsApp should have opened automatically")
                print("Guardian can receive message via WhatsApp")
            else:
                print("SMS bypass failed")
                
        except Exception as e:
            print(f"SMS bypass error: {e}")
        
        print()
        print("=== SMS BYPASS METHODS ===")
        print("1. WhatsApp Web (opens automatically)")
        print("2. Device SMS (mobile app)")
        print("3. Alternative SMS services")
        print("4. Manual message delivery")

if __name__ == "__main__":
    test_bypass_sms()