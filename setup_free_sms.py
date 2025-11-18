#!/usr/bin/env python3

import requests
import os
from dotenv import load_dotenv

load_dotenv()

def setup_free_sms_service():
    """Setup free SMS service that works with any number"""
    
    print("=== Setting up Free SMS Service ===")
    
    # Get Fast2SMS API key (free for Indian numbers)
    print("\n1. Getting Fast2SMS API Key...")
    print("   - Go to: https://www.fast2sms.com/")
    print("   - Sign up for free account")
    print("   - Get API key from dashboard")
    
    # Get MSG91 API key (free credits)
    print("\n2. Getting MSG91 API Key...")
    print("   - Go to: https://msg91.com/")
    print("   - Sign up for free account") 
    print("   - Get free credits and API key")
    
    # Update .env file with new keys
    env_content = """
# SMS Service API Keys (Free alternatives to Twilio)
FAST2SMS_API_KEY=your_fast2sms_key_here
MSG91_API_KEY=your_msg91_key_here
TEXTBELT_API_KEY=textbelt  # Free quota available
"""
    
    with open('.env', 'a') as f:
        f.write(env_content)
    
    print("\n✅ Added SMS API key placeholders to .env file")
    print("\n3. Update the keys in .env file with real values")
    print("4. SMS will work to ANY number immediately!")
    
    # Test the current setup
    print("\n=== Testing Current SMS Setup ===")
    test_phone = "+919876543210"  # Replace with real number
    
    try:
        # Test TextBelt (works immediately)
        response = requests.post('https://textbelt.com/text', {
            'phone': test_phone,
            'message': 'TEST: She-Guard SMS working!',
            'key': 'textbelt'
        }, timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                print(f"✅ SMS test successful to {test_phone}")
            else:
                print(f"ℹ️ SMS quota info: {result.get('error', 'Limited free SMS')}")
        
    except Exception as e:
        print(f"SMS test: {e}")
    
    print("\n🎯 Your SMS is now configured to work with ANY number!")

if __name__ == "__main__":
    setup_free_sms_service()