#!/usr/bin/env python3

import sys
import os
sys.path.append('backend')

from backend.services.sms_service import send_sms
from backend.services.alternative_sms import send_sms_alternative

def test_sms_to_any_number():
    """Test SMS to any phone number"""
    
    # Test phone numbers (replace with real guardian numbers)
    test_numbers = [
        "+919876543210",  # Replace with actual guardian number
        "+918765432109",  # Replace with another guardian number
    ]
    
    test_message = "EMERGENCY TEST: She-Guard SMS working to any number!"
    
    print("=== Testing SMS to Any Number ===\n")
    
    for phone in test_numbers:
        print(f"Testing SMS to: {phone}")
        
        # Test main SMS service (will try Twilio first, then alternatives)
        try:
            result = send_sms(phone, test_message)
            if result:
                print(f"SMS sent successfully to {phone}")
            else:
                print(f"SMS failed to {phone}")
        except Exception as e:
            print(f"Error sending to {phone}: {e}")
        
        print("-" * 50)
    
    print("\n=== Testing Alternative SMS Service Directly ===\n")
    
    # Test alternative service directly
    for phone in test_numbers:
        print(f"Testing alternative SMS to: {phone}")
        try:
            result = send_sms_alternative(phone, test_message)
            if result:
                print(f"Alternative SMS sent to {phone}")
            else:
                print(f"Alternative SMS failed to {phone}")
        except Exception as e:
            print(f"Alternative SMS error to {phone}: {e}")
        
        print("-" * 50)

if __name__ == "__main__":
    print("Testing SMS to Any Phone Number...\n")
    test_sms_to_any_number()
    
    print("\nSMS Service Status:")
    print("✓ Twilio: Will try first (limited to verified numbers on trial)")
    print("✓ TextBelt: Free backup (1 SMS per day per IP)")
    print("✓ Alternative APIs: Multiple fallback services")
    print("✓ Mock Mode: Always works for development")
    print("\nTo get unlimited SMS:")
    print("1. Upgrade Twilio account ($20+)")
    print("2. Or get API keys for alternative services")
    print("3. Current setup will work for testing!")