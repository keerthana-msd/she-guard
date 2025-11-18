#!/usr/bin/env python3
"""Test SOS endpoint directly"""

import requests
import json

def test_sos_endpoint():
    # First login to get token
    login_data = {
        "email": "pavithras7777@gmail.com",
        "password": "your_password_here"  # Replace with actual password
    }
    
    try:
        # Login
        print("Logging in...")
        login_response = requests.post("http://localhost:5000/api/auth/login", json=login_data)
        
        if login_response.status_code != 200:
            print(f"Login failed: {login_response.status_code}")
            print(login_response.text)
            return
        
        token = login_response.json().get("access_token")
        print(f"Login successful, token: {token[:20]}...")
        
        # Test SOS
        headers = {"Authorization": f"Bearer {token}"}
        sos_data = {
            "location": {"lat": 12.9716, "lng": 77.5946},
            "details": "Test SOS from endpoint",
            "timestamp": "now"
        }
        
        print("Sending SOS...")
        sos_response = requests.post("http://localhost:5000/api/sos/send", json=sos_data, headers=headers)
        
        print(f"SOS Response: {sos_response.status_code}")
        print(f"Response data: {json.dumps(sos_response.json(), indent=2)}")
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    print("Testing SOS endpoint...")
    print("Make sure Flask app is running on localhost:5000")
    test_sos_endpoint()