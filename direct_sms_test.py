#!/usr/bin/env python3

import requests
import os
from dotenv import load_dotenv

load_dotenv()

def test_direct_sms():
    """Test SMS directly without any framework"""
    
    # Test phone number - replace with real guardian number
    phone = "+919876543210"  # Change this to real number
    message = "EMERGENCY: She-Guard test SMS - please confirm you received this!"
    
    print("=== Direct SMS Test ===")
    print(f"Phone: {phone}")
    print(f"Message: {message}")
    
    # Method 1: Try Twilio directly
    print("\n1. Testing Twilio...")
    try:
        from twilio.rest import Client
        
        account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        from_number = os.getenv('TWILIO_PHONE_NUMBER')
        
        client = Client(account_sid, auth_token)
        
        sms = client.messages.create(
            body=message,
            from_=from_number,
            to=phone
        )
        
        print(f"✓ Twilio SMS sent! SID: {sms.sid}")
        return True
        
    except Exception as e:
        print(f"✗ Twilio failed: {e}")
    
    # Method 2: Try TextBelt
    print("\n2. Testing TextBelt...")
    try:
        response = requests.post('https://textbelt.com/text', {
            'phone': phone,
            'message': message,
            'key': 'textbelt'
        }, timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                print(f"✓ TextBelt SMS sent! ID: {result.get('textId')}")
                return True
            else:
                print(f"✗ TextBelt failed: {result.get('error')}")
        
    except Exception as e:
        print(f"✗ TextBelt error: {e}")
    
    # Method 3: Try SMS API
    print("\n3. Testing SMS API...")
    try:
        response = requests.post('https://api.smsapi.com/sms.do', {
            'access_token': 'demo_token',
            'to': phone,
            'message': message,
            'from': 'SheGuard'
        }, timeout=10)
        
        if response.status_code == 200:
            print("✓ SMS API responded successfully")
            return True
        else:
            print(f"✗ SMS API failed: {response.status_code}")
            
    except Exception as e:
        print(f"✗ SMS API error: {e}")
    
    print("\n=== All SMS services failed ===")
    print("This is normal for free services with limitations")
    print("SMS will be logged in your app for development")
    return False

if __name__ == "__main__":
    print("Testing direct SMS sending...")
    print("Replace +919876543210 with real guardian number")
    print()
    
    success = test_direct_sms()
    
    print("\n=== Results ===")
    if success:
        print("SMS sent successfully!")
    else:
        print("SMS services have limitations")
        print("Your app will log SMS messages for development")
        print("Upgrade Twilio account for real SMS delivery")