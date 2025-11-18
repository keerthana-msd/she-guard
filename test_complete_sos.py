#!/usr/bin/env python3
"""
Test complete SOS flow to verify emails are sent
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

import requests
import json

def test_sos_api():
    # Test SOS API endpoint directly
    base_url = "http://localhost:5000"
    
    # First login to get token
    login_data = {
        "username": "pavithra",
        "password": "123"
    }
    
    try:
        login_response = requests.post(f"{base_url}/api/auth/login", json=login_data)
        if login_response.status_code != 200:
            print(f"Login failed: {login_response.text}")
            return
            
        token = login_response.json().get("token")
        if not token:
            print("No token received")
            return
            
        print("Login successful, testing SOS...")
        
        # Send SOS request
        headers = {"Authorization": f"Bearer {token}"}
        sos_data = {
            "location": {"lat": 12.9716, "lng": 77.5946},
            "details": "Test SOS from API",
            "timestamp": "2024-01-01T12:00:00Z"
        }
        
        sos_response = requests.post(f"{base_url}/api/sos/send", json=sos_data, headers=headers)
        
        if sos_response.status_code == 201:
            result = sos_response.json()
            print("SOS SUCCESS!")
            print(f"Message: {result.get('message')}")
            print(f"Emails sent: {result.get('email_sent', 0)}")
            print(f"SMS sent: {result.get('sms_sent', 0)}")
            print("Guardian should receive email now!")
        else:
            print(f"SOS failed: {sos_response.status_code} - {sos_response.text}")
            
    except Exception as e:
        print(f"Test failed: {e}")

if __name__ == "__main__":
    test_sos_api()