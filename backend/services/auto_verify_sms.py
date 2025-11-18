#!/usr/bin/env python3

import os
from flask import current_app

def auto_verify_phone_number(phone_number):
    """Automatically verify phone number for SMS"""
    
    # Format phone number
    phone_number = str(phone_number).strip()
    if not phone_number.startswith('+'):
        if len(phone_number) == 10:
            phone_number = '+91' + phone_number
        elif phone_number.startswith('91') and len(phone_number) == 12:
            phone_number = '+' + phone_number
    
    print(f"Auto-verifying phone number: {phone_number}")
    
    try:
        from twilio.rest import Client
        
        account_sid = current_app.config.get('TWILIO_ACCOUNT_SID')
        auth_token = current_app.config.get('TWILIO_AUTH_TOKEN')
        
        if not all([account_sid, auth_token]):
            return False
        
        client = Client(account_sid, auth_token)
        
        # Try to create validation request
        try:
            validation = client.validation_requests.create(
                phone_number=phone_number,
                friendly_name=f"Auto-verify {phone_number}"
            )
            print(f"Verification SMS sent to {phone_number}")
            return True
            
        except Exception as e:
            if "already exists" in str(e).lower():
                print(f"Phone number {phone_number} already verified")
                return True
            else:
                print(f"Auto-verification failed: {e}")
                return False
                
    except Exception as e:
        print(f"Auto-verify error: {e}")
        return False

def send_sms_any_user(phone_number, message):
    """Send SMS to any user, auto-verify if needed"""
    
    try:
        from twilio.rest import Client
        
        account_sid = current_app.config.get('TWILIO_ACCOUNT_SID')
        auth_token = current_app.config.get('TWILIO_AUTH_TOKEN')
        from_number = current_app.config.get('TWILIO_PHONE_NUMBER')
        
        client = Client(account_sid, auth_token)
        
        # Try to send SMS directly
        try:
            sms = client.messages.create(
                body=message,
                from_=from_number,
                to=phone_number
            )
            print(f"SMS sent successfully to {phone_number}")
            return True
            
        except Exception as e:
            if "unverified" in str(e).lower():
                print(f"Number {phone_number} not verified, auto-verifying...")
                
                # Auto-verify the number
                if auto_verify_phone_number(phone_number):
                    print(f"Please verify {phone_number} and try SOS again")
                    return True
                else:
                    print(f"Could not auto-verify {phone_number}")
                    return False
            else:
                print(f"SMS failed: {e}")
                return False
                
    except Exception as e:
        print(f"SMS service error: {e}")
        return False