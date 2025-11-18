#!/usr/bin/env python3

import requests
import json

def test_emergency_system():
    """Test complete emergency system - SMS + Email"""
    
    base_url = "http://localhost:5000"
    
    # Login
    login_data = {
        "email": "pavithras7777@gmail.com",
        "password": "vijaymahi23"
    }
    
    try:
        print("=== EMERGENCY SYSTEM TEST ===")
        
        # Login
        login_response = requests.post(f"{base_url}/auth/login", json=login_data)
        if login_response.status_code != 200:
            print(f"Login failed: {login_response.text}")
            return
        
        token = login_response.json().get('token')
        headers = {'Authorization': f'Bearer {token}'}
        
        # Check contacts
        contacts_response = requests.get(f"{base_url}/user/contacts", headers=headers)
        if contacts_response.status_code == 200:
            contacts = contacts_response.json().get('contacts', [])
            print(f"Emergency contacts: {len(contacts)}")
            for contact in contacts:
                print(f"  - {contact.get('name')}: {contact.get('phone')}")
        
        # Trigger emergency SOS
        sos_data = {
            "location": {
                "lat": 12.9352,
                "lng": 77.6245
            },
            "details": "REAL EMERGENCY - Need immediate help!",
            "timestamp": "2024-01-15 14:30:00"
        }
        
        print(f"\nTRIGGERING EMERGENCY SOS...")
        sos_response = requests.post(f"{base_url}/sos/send", json=sos_data, headers=headers)
        
        if sos_response.status_code in [200, 201]:
            result = sos_response.json()
            print(f"EMERGENCY ALERTS SENT!")
            print(f"Emails sent: {result.get('email_sent', 0)}")
            print(f"SMS sent: {result.get('sms_sent', 0)}")
            print(f"Location: https://maps.google.com/maps?q=12.9352,77.6245")
            print(f"Total notifications: {result.get('notifications_sent', 0)}")
            
            print(f"\nDispatch Details:")
            for detail in result.get('dispatch_details', []):
                status = "SUCCESS" if detail.get('success') else "FAILED"
                print(f"  {status} {detail.get('type').upper()} to {detail.get('name')}")
        else:
            print(f"Emergency SOS failed: {sos_response.text}")
        
    except Exception as e:
        print(f"Emergency system error: {e}")

if __name__ == "__main__":
    print("Testing REAL emergency system...")
    print("This will send ACTUAL SMS and EMAIL to guardians!")
    print("Make sure Flask app is running: python run.py")
    print()
    test_emergency_system()