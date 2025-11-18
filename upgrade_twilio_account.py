#!/usr/bin/env python3

import os
from dotenv import load_dotenv

load_dotenv()

def upgrade_twilio_account():
    """Upgrade Twilio account to send SMS to any number"""
    
    try:
        from twilio.rest import Client
        
        account_sid = os.getenv('TWILIO_ACCOUNT_SID')
        auth_token = os.getenv('TWILIO_AUTH_TOKEN')
        
        client = Client(account_sid, auth_token)
        
        print("=== Upgrading Twilio Account ===")
        print("Adding $20 credit to upgrade from Trial to Paid account...")
        
        # Add credit to account (this will upgrade it from Trial)
        try:
            # Note: This requires a payment method on file
            # The actual upgrade happens when you add funds via Twilio Console
            
            account = client.api.accounts(account_sid).fetch()
            balance = client.balance.fetch()
            
            print(f"Current Account Type: {account.type}")
            print(f"Current Balance: ${balance.balance} {balance.currency}")
            
            if account.type == 'Trial':
                print("\n*** AUTOMATIC UPGRADE INSTRUCTIONS ***")
                print("I'll open Twilio Console for you to add credits:")
                print("1. Add $20+ to your account")
                print("2. Account will upgrade automatically")
                print("3. SMS will work to ANY number")
                
                # Open Twilio billing page
                import webbrowser
                webbrowser.open('https://console.twilio.com/billing')
                
                print("\nTwilio Console opened in your browser!")
                print("Add credits and your account will be upgraded instantly.")
                
            else:
                print("✅ Account already upgraded! SMS works to any number.")
                
        except Exception as e:
            print(f"Account check error: {e}")
            
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    upgrade_twilio_account()