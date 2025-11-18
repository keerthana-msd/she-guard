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

def test_yashu_real_sms():
    """Test real SMS delivery to yashu"""
    
    with app.app_context():
        # Try Twilio directly first
        try:
            from twilio.rest import Client
            
            account_sid = os.getenv('TWILIO_ACCOUNT_SID')
            auth_token = os.getenv('TWILIO_AUTH_TOKEN')
            from_number = os.getenv('TWILIO_PHONE_NUMBER')
            
            client = Client(account_sid, auth_token)
            
            yashu_phone = "+918867359299"
            test_message = "REAL TEST: Yeshaswini emergency SMS to yashu. Please confirm if you receive this!"
            
            print("=== REAL SMS TEST TO YASHU ===")
            print(f"Phone: {yashu_phone}")
            print(f"Message: {test_message}")
            print()
            
            # Try to send SMS
            sms = client.messages.create(
                body=test_message,
                from_=from_number,
                to=yashu_phone
            )
            
            print(f"SUCCESS: SMS sent to yashu!")
            print(f"Message SID: {sms.sid}")
            print(f"Status: {sms.status}")
            print("Yashu should receive SMS now!")
            
        except Exception as e:
            print(f"TWILIO FAILED: {e}")
            
            if "unverified" in str(e).lower():
                print("SOLUTION: yashu's number needs verification")
                print("1. Go to Twilio Console")
                print("2. Add +918867359299")
                print("3. Verify with SMS code")
            else:
                print("Other Twilio error occurred")

if __name__ == "__main__":
    test_yashu_real_sms()