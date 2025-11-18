#!/usr/bin/env python3
"""Test chat API"""

import requests

def test_chat():
    base_url = "http://localhost:5000/api"
    
    # Login first
    login_response = requests.post(f"{base_url}/auth/login", json={
        "email": "pavithras7777@gmail.com",
        "password": "your_password"  # Replace with actual password
    })
    
    if login_response.status_code != 200:
        print(f"Login failed: {login_response.status_code}")
        return
    
    token = login_response.json().get("access_token") or login_response.json().get("token")
    headers = {"Authorization": f"Bearer {token}"}
    
    # Test chat questions
    questions = [
        "help",
        "I need emergency help",
        "safety tips",
        "how to use SOS",
        "what is disguise mode",
        "I feel scared"
    ]
    
    print("=== TESTING CHAT BOT ===")
    for question in questions:
        print(f"\nQ: {question}")
        
        response = requests.post(f"{base_url}/chat/ask", 
                               json={"question": question}, 
                               headers=headers)
        
        if response.status_code == 200:
            answer = response.json().get("answer", "No answer")
            print(f"A: {answer}")
        else:
            print(f"Error: {response.status_code} - {response.text}")

if __name__ == "__main__":
    test_chat()