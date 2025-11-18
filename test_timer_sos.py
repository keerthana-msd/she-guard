#!/usr/bin/env python3
"""
Test timer SOS functionality
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import requests
import json
import time

def test_timer_sos():
    base_url = "http://localhost:5000"
    
    # Login
    login_data = {"email": "test@sheguard.com", "password": "test123"}
    
    try:
        login_response = requests.post(f"{base_url}/api/auth/login", json=login_data)
        if login_response.status_code != 200:
            print(f"Login failed: {login_response.text}")
            return
            
        token = login_response.json().get("token")
        headers = {"Authorization": f"Bearer {token}"}
        
        print("Testing timer SOS functionality...")
        
        # Simulate timer expiry by calling SOS endpoint directly
        sos_data = {
            "location": {"lat": 12.9716, "lng": 77.5946},
            "details": "AUTO-SOS ALERT: User missed check-in after 1 minutes. Please contact immediately!",
            "timestamp": "2024-01-01T12:00:00Z",
            "type": "auto_checkin_missed"
        }
        
        print("Sending auto-SOS alert...")
        sos_response = requests.post(f"{base_url}/api/sos/send", json=sos_data, headers=headers)
        
        if sos_response.status_code == 201:
            result = sos_response.json()
            print("AUTO-SOS SUCCESS!")
            print(f"Message: {result.get('message')}")
            print(f"Emails sent: {result.get('email_sent', 0)}")
            print(f"SMS sent: {result.get('sms_sent', 0)}")
            print("Guardian should receive email now!")
            
            # Check dispatch details
            dispatch_details = result.get('dispatch_details', [])
            for detail in dispatch_details:
                if detail['type'] == 'email':
                    print(f"Email to {detail['name']}: {'SUCCESS' if detail['success'] else 'FAILED'}")
        else:
            print(f"AUTO-SOS failed: {sos_response.status_code} - {sos_response.text}")
            
    except Exception as e:
        print(f"Test failed: {e}")

if __name__ == "__main__":
    test_timer_sos()