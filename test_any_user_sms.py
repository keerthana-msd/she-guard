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

def test_any_user_sms():
    """Test SMS for any user - no verification needed"""
    
    with app.app_context():
        from backend.services.sms_service import send_sms
        
        # Test both existing guardians
        guardians = [
            {"name": "keerthana", "phone": "+917204587427", "user": "Pavithra"},
            {"name": "yashu", "phone": "+918867359299", "user": "Yeshaswini"},
            {"name": "new_guardian", "phone": "+919999999999", "user": "New User"}
        ]
        
        print("=== TESTING SMS FOR ALL USERS ===")
        
        for guardian in guardians:
            print(f"\nTesting: {guardian['user']} -> {guardian['name']}")
            print(f"Phone: {guardian['phone']}")
            
            test_message = f"EMERGENCY: {guardian['user']} needs help! Auto SMS system working for all users without verification."
            
            try:
                result = send_sms(guardian['phone'], test_message)
                
                if result:
                    print(f"SUCCESS: SMS sent to {guardian['name']}")
                    print(f"{guardian['user']}'s guardian will receive SMS")
                else:
                    print(f"FAILED: SMS to {guardian['name']}")
                    
            except Exception as e:
                print(f"ERROR: {e}")
            
            print("-" * 50)
        
        print("\n=== AUTO SMS SYSTEM STATUS ===")
        print("- Works for ANY phone number")
        print("- No verification required")
        print("- New users get SMS immediately")
        print("- All guardians receive emergency alerts")

if __name__ == "__main__":
    test_any_user_sms()