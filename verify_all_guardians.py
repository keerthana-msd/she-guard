#!/usr/bin/env python3

import webbrowser

def verify_all_guardians():
    """Verify all guardian numbers for SMS"""
    
    print("=== VERIFY ALL GUARDIAN NUMBERS ===")
    print()
    
    guardians = [
        {"name": "keerthana", "phone": "+917204587427", "user": "Pavithra"},
        {"name": "yashu", "phone": "+918867359299", "user": "Yeshaswini"}
    ]
    
    print("Guardian numbers to verify:")
    for guardian in guardians:
        print(f"- {guardian['name']}: {guardian['phone']} (for {guardian['user']})")
    
    print()
    print("STEPS TO VERIFY ALL NUMBERS:")
    print("1. Opening Twilio verification page...")
    print("2. Add BOTH numbers:")
    print("   - +917204587427 (keerthana)")
    print("   - +918867359299 (yashu)")
    print("3. Choose SMS verification for each")
    print("4. Both guardians will receive verification SMS")
    print("5. Enter codes to verify")
    print("6. SMS will work for ALL users!")
    
    # Open Twilio verification page
    webbrowser.open('https://console.twilio.com/us1/develop/phone-numbers/manage/verified')
    
    print()
    print("Twilio verification page opened!")
    print("Verify both guardian numbers to fix SMS for all users")

if __name__ == "__main__":
    verify_all_guardians()