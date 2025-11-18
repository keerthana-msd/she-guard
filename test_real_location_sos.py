#!/usr/bin/env python3

import requests
import json

def test_real_location_sos():
    """Test SOS with real GPS coordinates"""
    
    base_url = "http://localhost:5000"
    
    # Login first
    login_data = {
        "email": "pavithras7777@gmail.com",
        "password": "vijaymahi23"
    }
    
    try:
        # Login
        login_response = requests.post(f"{base_url}/auth/login", json=login_data)
        if login_response.status_code != 200:
            print(f"Login failed: {login_response.text}")
            return
        
        token = login_response.json().get('token')
        headers = {'Authorization': f'Bearer {token}'}
        
        print("=== Testing SOS with Real Location ===")
        
        # Test with different real locations
        test_locations = [
            {
                "name": "Current Location (Bangalore Tech Park)",
                "lat": 12.9352,
                "lng": 77.6245,
                "address": "Electronic City, Bangalore"
            },
            {
                "name": "Emergency Location (Koramangala)",
                "lat": 12.9279,
                "lng": 77.6271,
                "address": "Koramangala, Bangalore"
            }
        ]
        
        for location in test_locations:
            print(f"\nTesting: {location['name']}")
            print(f"GPS: {location['lat']}, {location['lng']}")
            print(f"Address: {location['address']}")
            
            # SOS data with real coordinates
            sos_data = {
                "location": {
                    "lat": location['lat'],
                    "lng": location['lng']
                },
                "details": f"Emergency at {location['name']}",
                "timestamp": "2024-01-15 14:30:00"
            }
            
            # Send SOS
            sos_response = requests.post(f"{base_url}/sos/send", json=sos_data, headers=headers)
            
            if sos_response.status_code in [200, 201]:
                result = sos_response.json()
                print(f"SUCCESS: SOS sent!")
                print(f"Location link: {result.get('location_link')}")
                print(f"SMS sent: {result.get('sms_sent', 0)}")
                print(f"Guardian should receive SMS with this exact location")
            else:
                print(f"SOS failed: {sos_response.text}")
            
            print("-" * 50)
        
    except Exception as e:
        print(f"Test error: {e}")

if __name__ == "__main__":
    print("Make sure Flask app is running: python run.py")
    print("This will send real GPS coordinates to guardian")
    print()
    test_real_location_sos()