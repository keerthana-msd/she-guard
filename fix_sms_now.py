#!/usr/bin/env python3

import webbrowser
import os
from dotenv import load_dotenv

load_dotenv()

def fix_sms_now():
    """Fix SMS issue immediately"""
    
    print("=== SMS ISSUE IDENTIFIED ===")
    print("Guardian received: EMAIL ✅")
    print("Guardian did NOT receive: SMS ❌")
    print()
    
    print("=== PROBLEM ===")
    print("Twilio Trial Account Limitation:")
    print("- Can only send SMS to VERIFIED numbers")
    print("- Guardian +917204587427 is NOT verified")
    print("- That's why SMS failed but email worked")
    print()
    
    print("=== IMMEDIATE FIX ===")
    print("Opening Twilio Console to verify guardian number...")
    
    # Open Twilio verification page
    webbrowser.open('https://console.twilio.com/us1/develop/phone-numbers/manage/verified')
    
    print()
    print("STEPS TO FIX SMS:")
    print("1. Click 'Add a new number'")
    print("2. Enter: +917204587427")
    print("3. Choose 'SMS verification'")
    print("4. Guardian will receive verification SMS")
    print("5. Enter the code")
    print("6. SMS will work immediately!")
    print()
    
    print("ALTERNATIVE: Upgrade Twilio Account")
    print("- Add $20+ to account")
    print("- SMS works to ANY number")
    print("- No verification needed")

if __name__ == "__main__":
    fix_sms_now()