#!/usr/bin/env python3

import webbrowser

def verify_guardian_manual():
    """Manually verify guardian number in Twilio"""
    
    guardian_phone = "+917204587427"  # keerthana's number
    
    print("=== Manual Guardian Verification ===")
    print(f"Guardian Phone: {guardian_phone}")
    print()
    print("STEPS:")
    print("1. Opening Twilio verification page...")
    print("2. Add this number: +917204587427")
    print("3. Choose SMS verification")
    print("4. Guardian will receive SMS code")
    print("5. Enter the code to verify")
    print("6. SMS will work immediately!")
    
    # Open Twilio verification page
    webbrowser.open('https://console.twilio.com/us1/develop/phone-numbers/manage/verified')
    
    print("\nTwilio verification page opened!")
    print("Add +917204587427 and verify with SMS")

if __name__ == "__main__":
    verify_guardian_manual()