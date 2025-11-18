#!/usr/bin/env python3
"""Test if frontend can connect to backend"""

import requests

def test_connection():
    try:
        # Test basic connection
        response = requests.get("http://localhost:5000/")
        print(f"Backend connection: {response.status_code}")
        
        # Test CORS
        response = requests.options("http://localhost:5000/api/sos/send", 
                                  headers={"Origin": "http://localhost:3000"})
        print(f"CORS preflight: {response.status_code}")
        
        # Test auth endpoint
        response = requests.post("http://localhost:5000/api/auth/login", 
                               json={"email": "test", "password": "test"})
        print(f"Auth endpoint: {response.status_code}")
        
    except Exception as e:
        print(f"Connection failed: {e}")

if __name__ == "__main__":
    test_connection()