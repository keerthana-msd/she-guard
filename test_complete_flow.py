#!/usr/bin/env python3
"""Test complete SOS flow"""

import requests
import json

def test_complete_flow():
    base_url = "http://localhost:5000/api"
    
    print("=== TESTING COMPLETE SOS FLOW ===")
    
    # Step 1: Login
    print("1. Testing login...")
    login_response = requests.post(f"{base_url}/auth/login", json={
        "email": "pavithras7777@gmail.com",
        "password": "your_password"  # Replace with actual password
    })
    
    if login_response.status_code != 200:
        print(f"❌ Login failed: {login_response.status_code}")
        print(login_response.text)
        return
    
    token = login_response.json().get("access_token") or login_response.json().get("token")
    print(f"✅ Login successful, token: {token[:20]}...")
    
    # Step 2: Test SOS endpoint
    print("2. Testing SOS endpoint...")
    headers = {"Authorization": f"Bearer {token}"}
    sos_data = {
        "location": {"lat": 12.9716, "lng": 77.5946},
        "details": "Test SOS from complete flow",
        "timestamp": "now"
    }
    
    sos_response = requests.post(f"{base_url}/sos/send", json=sos_data, headers=headers)
    
    print(f"SOS Response Status: {sos_response.status_code}")
    if sos_response.status_code == 201:
        result = sos_response.json()
        print(f"✅ SOS Success: {result.get('notifications_sent', 0)} messages sent")
        print(f"Message: {result.get('message', 'No message')}")
    else:
        print(f"❌ SOS Failed: {sos_response.text}")

if __name__ == "__main__":
    print("Make sure Flask app is running on localhost:5000")
    test_complete_flow()