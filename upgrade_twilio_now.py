#!/usr/bin/env python3

import webbrowser
import os
from dotenv import load_dotenv

load_dotenv()

def upgrade_twilio_now():
    """Upgrade Twilio account to send SMS to any number"""
    
    print("=== Upgrading Twilio Account ===")
    print("Opening Twilio Console to add credits...")
    
    # Open Twilio billing page
    webbrowser.open('https://console.twilio.com/billing')
    
    print("\nSTEPS TO UPGRADE:")
    print("1. Add $20+ to your Twilio account")
    print("2. Account upgrades from Trial to Paid automatically")
    print("3. SMS will work to ANY phone number")
    print("4. All users will receive SMS immediately")
    
    print(f"\nYour Twilio Account:")
    print(f"Account SID: {os.getenv('TWILIO_ACCOUNT_SID')}")
    print(f"Current Status: Trial (limited to verified numbers)")
    print(f"After Upgrade: Paid (works with any number)")

if __name__ == "__main__":
    upgrade_twilio_now()