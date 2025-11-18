#!/usr/bin/env python3

import os
import sqlite3
from dotenv import load_dotenv

load_dotenv()

def verify_guardian_numbers():
    """Get guardian numbers and verify them in Twilio"""
    
    try:
        # Get guardian numbers from database
        conn = sqlite3.connect('instance/shedb.sqlite3')
        cursor = conn.cursor()
        
        cursor.execute("""
            SELECT c.name, c.phone, u.username 
            FROM contacts c 
            JOIN users u ON c.user_id = u.id
        """)
        
        guardians = cursor.fetchall()
        conn.close()
        
        if not guardians:
            print("No guardian contacts found in database")
            return
        
        print("=== Guardian Phone Numbers ===")
        for name, phone, user in guardians:
            print(f"Guardian: {name}")
            print(f"Phone: {phone}")
            print(f"User: {user}")
            print()
        
        # Check Twilio verification
        try:
            from twilio.rest import Client
            
            account_sid = os.getenv('TWILIO_ACCOUNT_SID')
            auth_token = os.getenv('TWILIO_AUTH_TOKEN')
            
            client = Client(account_sid, auth_token)
            
            print("=== Twilio Verification Status ===")
            
            # Check which numbers are verified
            verified_numbers = []
            try:
                validations = client.validation_requests.list(limit=50)
                verified_numbers = [v.phone_number for v in validations]
            except:
                pass
            
            for name, phone, user in guardians:
                if phone in verified_numbers:
                    print(f"✓ {phone} ({name}) - VERIFIED")
                else:
                    print(f"✗ {phone} ({name}) - NOT VERIFIED")
                    print(f"  Verify at: https://console.twilio.com/us1/develop/phone-numbers/manage/verified")
            
            print(f"\n=== Quick Fix ===")
            print("To send SMS to guardians immediately:")
            print("1. Go to: https://console.twilio.com/us1/develop/phone-numbers/manage/verified")
            print("2. Click 'Add a new number'")
            print("3. Add each guardian's phone number:")
            
            for name, phone, user in guardians:
                print(f"   - {phone} ({name})")
            
            print("4. Verify with SMS code")
            print("5. SMS will work immediately!")
            
        except Exception as e:
            print(f"Twilio check failed: {e}")
        
    except Exception as e:
        print(f"Database error: {e}")

if __name__ == "__main__":
    verify_guardian_numbers()