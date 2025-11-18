#!/usr/bin/env python3

import os
from dotenv import load_dotenv

load_dotenv()

def upgrade_twilio_account():
    """Check and upgrade Twilio account to send to any number"""
    
    try:
        from twilio.rest import Client
        
        account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        
        client = Client(account_sid, auth_token)
        account = client.api.accounts(account_sid).fetch()
        
        print("=== Current Twilio Account Status ===")
        print(f"Account Type: {account.type}")
        print(f"Status: {account.status}")
        
        # Check balance
        balance = client.balance.fetch()
        print(f"Balance: ${balance.balance} {balance.currency}")
        
        if account.type == 'Trial':
            print("\n*** TRIAL ACCOUNT LIMITATION ***")
            print("Trial accounts can only send SMS to verified numbers!")
            print("\nTo send SMS to ANY number:")
            print("1. Go to: https://console.twilio.com/billing")
            print("2. Add $20+ to your account")
            print("3. Your account will be upgraded automatically")
            print("4. Then you can send SMS to any phone number")
            
            # Show verified numbers
            try:
                verified_numbers = client.validation_requests.list(limit=20)
                if verified_numbers:
                    print(f"\nCurrently verified numbers:")
                    for num in verified_numbers:
                        print(f"  - {num.phone_number}")
                else:
                    print("\nNo verified numbers found")
            except:
                pass
                
        else:
            print("\n✅ Account is upgraded! Can send SMS to any number.")
            
        return account.type != 'Trial'
        
    except Exception as e:
        print(f"Error checking account: {e}")
        return False

if __name__ == "__main__":
    upgrade_twilio_account()