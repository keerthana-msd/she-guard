#!/usr/bin/env python3

import os
from dotenv import load_dotenv

# Load environment variables
load_dotenv()

def test_twilio_sms():
    """Test Twilio SMS service directly"""
    
    account_sid = os.getenv('TWILIO_ACCOUNT_SID')
    auth_token = os.getenv('TWILIO_AUTH_TOKEN')
    from_number = os.getenv('TWILIO_PHONE_NUMBER')
    
    print("=== Twilio SMS Debug Test ===")
    print(f"Account SID: {account_sid}")
    print(f"Auth Token: {auth_token[:10]}..." if auth_token else "None")
    print(f"From Number: {from_number}")
    
    if not all([account_sid, auth_token, from_number]):
        print("❌ Missing Twilio credentials!")
        return False
    
    try:
        from twilio.rest import Client
        client = Client(account_sid, auth_token)
        
        # Test phone number (replace with guardian's number)
        test_phone = "+919876543210"  # Replace with actual guardian number
        test_message = "EMERGENCY TEST: She-Guard SMS service is working!"
        
        print(f"\nSending test SMS to: {test_phone}")
        print(f"Message: {test_message}")
        
        message = client.messages.create(
            body=test_message,
            from_=from_number,
            to=test_phone
        )
        
        print(f"SMS sent successfully!")
        print(f"Message SID: {message.sid}")
        print(f"Status: {message.status}")
        return True
        
    except Exception as e:
        print(f"SMS failed: {e}")
        
        # Check common issues
        if "not a valid phone number" in str(e):
            print("Fix: Check phone number format (+919876543210)")
        elif "not a verified phone number" in str(e):
            print("Fix: Add phone number to Twilio verified numbers")
        elif "insufficient funds" in str(e):
            print("Fix: Add credits to Twilio account")
        elif "authentication" in str(e).lower():
            print("Fix: Check Twilio credentials")
        
        return False

def check_twilio_account():
    """Check Twilio account status"""
    try:
        from twilio.rest import Client
        
        account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        
        client = Client(account_sid, auth_token)
        account = client.api.accounts(account_sid).fetch()
        
        print(f"\n=== Twilio Account Info ===")
        print(f"Account Status: {account.status}")
        print(f"Account Type: {account.type}")
        
        # Check balance
        balance = client.balance.fetch()
        print(f"Balance: {balance.balance} {balance.currency}")
        
        return True
        
    except Exception as e:
        print(f"Account check failed: {e}")
        return False

if __name__ == "__main__":
    print("Debugging SMS Issues...\n")
    
    # Check account first
    check_twilio_account()
    
    # Test SMS
    test_twilio_sms()
    
    print("\nCommon SMS Issues:")
    print("1. Trial account - only verified numbers work")
    print("2. Insufficient balance")
    print("3. Wrong phone number format")
    print("4. Invalid credentials")
    print("5. Geographic restrictions")