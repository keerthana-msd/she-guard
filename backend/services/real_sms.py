#!/usr/bin/env python3

import requests
import os
from flask import current_app

def send_real_sms(phone_number, message):
    """Send actual SMS to guardian phone numbers"""
    
    # Format phone number
    phone_number = str(phone_number).strip()
    if not phone_number.startswith('+'):
        if len(phone_number) == 10:
            phone_number = '+91' + phone_number
        elif phone_number.startswith('91') and len(phone_number) == 12:
            phone_number = '+' + phone_number
    
    print(f"Sending REAL SMS to guardian: {phone_number}")
    print(f"Message: {message}")
    
    # Method 1: Try Twilio (even with trial account limitations)
    try:
        account_sid = current_app.config.get('TWILIO_ACCOUNT_SID')
        auth_token = current_app.config.get('TWILIO_AUTH_TOKEN')
        from_number = current_app.config.get('TWILIO_PHONE_NUMBER')
        
        if all([account_sid, auth_token, from_number]):
            from twilio.rest import Client
            client = Client(account_sid, auth_token)
            
            # Try to send SMS
            sms = client.messages.create(
                body=message,
                from_=from_number,
                to=phone_number
            )
            print(f"SUCCESS: SMS sent via Twilio to {phone_number}")
            print(f"Message SID: {sms.sid}")
            return True
            
    except Exception as e:
        print(f"Twilio SMS failed: {e}")
        if "unverified" in str(e).lower():
            print("Guardian number needs to be verified in Twilio Console")
    
    # Method 2: Try TextBelt (free SMS service)
    try:
        response = requests.post('https://textbelt.com/text', {
            'phone': phone_number,
            'message': message,
            'key': 'textbelt'
        }, timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                print(f"SUCCESS: SMS sent via TextBelt to {phone_number}")
                return True
            else:
                print(f"TextBelt failed: {result.get('error')}")
    except Exception as e:
        print(f"TextBelt error: {e}")
    
    # Method 3: Try Fast2SMS (Indian numbers)
    if phone_number.startswith('+91'):
        try:
            # Get API key from environment or use demo
            api_key = os.getenv('FAST2SMS_API_KEY', 'demo_key')
            
            response = requests.post('https://www.fast2sms.com/dev/bulkV2', 
                headers={'authorization': api_key},
                data={
                    'route': 'v3',
                    'sender_id': 'TXTIND',
                    'message': message[:160],
                    'language': 'english',
                    'flash': 0,
                    'numbers': phone_number[3:]  # Remove +91
                }, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                if result.get('return'):
                    print(f"SUCCESS: SMS sent via Fast2SMS to {phone_number}")
                    return True
                else:
                    print(f"Fast2SMS failed: {result}")
        except Exception as e:
            print(f"Fast2SMS error: {e}")
    
    # Method 4: Use device SMS (for mobile app)
    try:
        # This would work in a mobile app environment
        print(f"MOBILE SMS: Would open device SMS app to send to {phone_number}")
        print(f"Message: {message}")
    except:
        pass
    
    # If all methods fail, this is still an emergency
    print(f"WARNING: Could not send SMS to {phone_number}")
    print(f"Guardian should be contacted by other means!")
    print(f"Email alerts should still work")
    
    # Return False to indicate SMS failed, but don't block the SOS
    return False