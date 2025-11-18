#!/usr/bin/env python3

import os
from dotenv import load_dotenv

load_dotenv()

def add_guardian_to_twilio():
    """Add guardian number to Twilio verified numbers"""
    
    # Guardian number from database
    guardian_phone = "7204587427"
    guardian_name = "keerthana"
    
    # Format for Twilio
    formatted_phone = "+91" + guardian_phone
    
    print("=== Adding Guardian to Twilio ===")
    print(f"Guardian: {guardian_name}")
    print(f"Phone: {formatted_phone}")
    
    try:
        from twilio.rest import Client
        
        account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        
        client = Client(account_sid, auth_token)
        
        # Try to create validation request
        try:
            validation = client.validation_requests.create(
                phone_number=formatted_phone,
                friendly_name=f"Guardian {guardian_name}"
            )
            
            print(f"SUCCESS: Verification SMS sent to {formatted_phone}")
            print(f"Guardian {guardian_name} should receive SMS with verification code")
            print(f"Ask them to check their phone and provide the code")
            
        except Exception as e:
            if "already exists" in str(e).lower():
                print(f"Number {formatted_phone} is already verified!")
            else:
                print(f"Verification request failed: {e}")
                print("\nManual verification:")
                print("1. Go to: https://console.twilio.com/us1/develop/phone-numbers/manage/verified")
                print("2. Click 'Add a new number'")
                print(f"3. Enter: {formatted_phone}")
                print("4. Choose 'SMS' verification")
                print("5. Guardian will receive SMS code")
        
        # Test SMS sending
        print(f"\n=== Testing SMS to Guardian ===")
        
        try:
            from_number = os.getenv('TWILIO_PHONE_NUMBER')
            
            test_message = f"Hello {guardian_name}! This is a test from She-Guard safety app. SMS is now working!"
            
            sms = client.messages.create(
                body=test_message,
                from_=from_number,
                to=formatted_phone
            )
            
            print(f"SUCCESS: Test SMS sent to {guardian_name}!")
            print(f"Message SID: {sms.sid}")
            print(f"Guardian should receive the SMS now")
            
        except Exception as e:
            print(f"Test SMS failed: {e}")
            if "unverified" in str(e).lower():
                print(f"Guardian number {formatted_phone} needs verification first")
                print("Complete verification process above, then SMS will work")
        
    except Exception as e:
        print(f"Twilio error: {e}")

if __name__ == "__main__":
    add_guardian_to_twilio()