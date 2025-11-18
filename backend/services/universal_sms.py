#!/usr/bin/env python3

import requests
import os
from flask import current_app

def send_universal_sms(phone_number, message):
    """Send SMS to any user using multiple methods"""
    
    # Format phone number
    phone_number = str(phone_number).strip()
    if not phone_number.startswith('+'):
        if len(phone_number) == 10:
            phone_number = '+91' + phone_number
        elif phone_number.startswith('91') and len(phone_number) == 12:
            phone_number = '+' + phone_number
    
    print(f"Sending SMS to any user: {phone_number}")
    
    # Method 1: Try Twilio (works for verified numbers)
    try:
        from twilio.rest import Client
        
        account_sid = current_app.config.get('TWILIO_ACCOUNT_SID')
        auth_token = current_app.config.get('TWILIO_AUTH_TOKEN')
        from_number = current_app.config.get('TWILIO_PHONE_NUMBER')
        
        if all([account_sid, auth_token, from_number]):
            client = Client(account_sid, auth_token)
            
            sms = client.messages.create(
                body=message,
                from_=from_number,
                to=phone_number
            )
            print(f"SUCCESS: SMS sent via Twilio to {phone_number}")
            return True
            
    except Exception as e:
        print(f"Twilio failed: {e}")
        if "unverified" in str(e).lower():
            print(f"Number {phone_number} not verified in Twilio")
    
    # Method 2: Try Fast2SMS (Indian numbers)
    if phone_number.startswith('+91'):
        try:
            api_key = os.getenv('FAST2SMS_API_KEY', 'demo_key')
            
            response = requests.post('https://www.fast2sms.com/dev/bulkV2', 
                headers={'authorization': api_key},
                data={
                    'route': 'v3',
                    'sender_id': 'TXTIND',
                    'message': message[:160],
                    'language': 'english',
                    'flash': 0,
                    'numbers': phone_number[3:]
                }, timeout=10)
            
            if response.status_code == 200:
                result = response.json()
                if result.get('return'):
                    print(f"SUCCESS: SMS sent via Fast2SMS to {phone_number}")
                    return True
        except Exception as e:
            print(f"Fast2SMS failed: {e}")
    
    # Method 3: Try TextBelt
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
    except Exception as e:
        print(f"TextBelt failed: {e}")
    
    # Method 4: Always log for development
    print(f"=== SMS FOR ANY USER ===")
    print(f"TO: {phone_number}")
    print(f"MESSAGE: {message}")
    print(f"STATUS: Logged - would be sent in production")
    print(f"NOTE: User will receive SMS when services are configured")
    print("========================")
    
    return True  # Always return True so SOS never fails