#!/usr/bin/env python3
"""
Test script to verify Check-in and SOS endpoints are working properly
"""
import requests
import json

BASE_URL = "http://localhost:5000/api"

def test_checkin_endpoints():
    """Test all check-in related endpoints"""
    print("\n" + "="*60)
    print("TESTING CHECK-IN ENDPOINTS")
    print("="*60)
    
    # You need a valid token - get from login first
    print("\n⚠️  Note: You need to login first to get a token")
    print("Run this after logging in through the frontend")
    print("Or use test_complete_flow.py to get a token")
    
    token = input("\nEnter your auth token (or press Enter to skip): ").strip()
    if not token:
        print("❌ Skipping - no token provided")
        return
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    # Test 1: Set Check-in
    print("\n1️⃣  Testing POST /api/checkin/set")
    try:
        data = {
            "duration": 20,
            "message": "Test check-in from script"
        }
        response = requests.post(f"{BASE_URL}/checkin/set", json=data, headers=headers)
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.json()}")
        if response.status_code == 200:
            print("   ✅ Check-in set successfully")
        else:
            print(f"   ❌ Failed: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 2: Get Check-in Status
    print("\n2️⃣  Testing GET /api/checkin/status")
    try:
        response = requests.get(f"{BASE_URL}/checkin/status", headers=headers)
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.json()}")
        if response.status_code == 200:
            print("   ✅ Status retrieved successfully")
        else:
            print(f"   ❌ Failed: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 3: Confirm Check-in
    print("\n3️⃣  Testing POST /api/checkin/confirm")
    try:
        response = requests.post(f"{BASE_URL}/checkin/confirm", headers=headers)
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.json()}")
        if response.status_code == 200:
            print("   ✅ Check-in confirmed successfully")
        else:
            print(f"   ❌ Failed: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 4: Send Check-in Notification
    print("\n4️⃣  Testing POST /api/checkin/notification")
    try:
        data = {
            "message": "User checked in safely via test script",
            "location": {"lat": 12.9716, "lng": 77.5946}
        }
        response = requests.post(f"{BASE_URL}/checkin/notification", json=data, headers=headers)
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.json()}")
        if response.status_code == 200:
            print("   ✅ Notification sent successfully")
        else:
            print(f"   ❌ Failed: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")

def test_sos_endpoints():
    """Test all SOS related endpoints"""
    print("\n" + "="*60)
    print("TESTING SOS ENDPOINTS")
    print("="*60)
    
    token = input("\nEnter your auth token (or press Enter to skip): ").strip()
    if not token:
        print("❌ Skipping - no token provided")
        return
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    # Test 1: Test SOS endpoint
    print("\n1️⃣  Testing GET/POST /api/sos/test")
    try:
        response = requests.get(f"{BASE_URL}/sos/test")
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.json()}")
        if response.status_code == 200:
            print("   ✅ Test endpoint working")
        else:
            print(f"   ❌ Failed: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 2: Get Emergency Services
    print("\n2️⃣  Testing GET /api/sos/services")
    try:
        response = requests.get(f"{BASE_URL}/sos/services", headers=headers)
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.json()}")
        if response.status_code == 200:
            print("   ✅ Services retrieved successfully")
        else:
            print(f"   ❌ Failed: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 3: Send SOS Alert (WARNING: This will actually send alerts!)
    print("\n3️⃣  Testing POST /api/sos/send")
    print("   ⚠️  WARNING: This will send REAL SOS alerts to your contacts!")
    confirm = input("   Do you want to continue? (yes/no): ").strip().lower()
    
    if confirm == 'yes':
        try:
            data = {
                "location": {"lat": 12.9716, "lng": 77.5946},
                "details": "TEST SOS from script - Please ignore",
                "timestamp": "2025-10-26T12:00:00Z"
            }
            response = requests.post(f"{BASE_URL}/sos/send", json=data, headers=headers)
            print(f"   Status: {response.status_code}")
            print(f"   Response: {response.json()}")
            if response.status_code in [200, 201]:
                print("   ✅ SOS sent successfully")
            else:
                print(f"   ❌ Failed: {response.status_code}")
        except Exception as e:
            print(f"   ❌ Error: {e}")
    else:
        print("   ⏭️  Skipped SOS send test")

def test_user_endpoints():
    """Test user-related endpoints that check-in uses"""
    print("\n" + "="*60)
    print("TESTING USER ENDPOINTS (for check-in)")
    print("="*60)
    
    token = input("\nEnter your auth token (or press Enter to skip): ").strip()
    if not token:
        print("❌ Skipping - no token provided")
        return
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    # Test 1: Get Contacts
    print("\n1️⃣  Testing GET /api/user/contacts")
    try:
        response = requests.get(f"{BASE_URL}/user/contacts", headers=headers)
        print(f"   Status: {response.status_code}")
        data = response.json()
        print(f"   Contacts found: {len(data) if isinstance(data, list) else 0}")
        if response.status_code == 200:
            print("   ✅ Contacts retrieved successfully")
            if isinstance(data, list):
                for contact in data[:3]:  # Show first 3
                    print(f"      - {contact.get('name')}: {contact.get('phone')}")
        else:
            print(f"   ❌ Failed: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 2: Get Check-ins History
    print("\n2️⃣  Testing GET /api/user/checkins")
    try:
        response = requests.get(f"{BASE_URL}/user/checkins", headers=headers)
        print(f"   Status: {response.status_code}")
        data = response.json()
        print(f"   Check-ins found: {len(data) if isinstance(data, list) else 0}")
        if response.status_code == 200:
            print("   ✅ Check-ins retrieved successfully")
        else:
            print(f"   ❌ Failed: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 3: Post Check-in (create new)
    print("\n3️⃣  Testing POST /api/user/checkins")
    try:
        data = {
            "time": "2025-10-26T12:00:00Z",
            "status": "completed",
            "duration": "20 min",
            "location": {"lat": 12.9716, "lng": 77.5946}
        }
        response = requests.post(f"{BASE_URL}/user/checkins", json=data, headers=headers)
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.json()}")
        if response.status_code in [200, 201]:
            print("   ✅ Check-in created successfully")
        else:
            print(f"   ❌ Failed: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
    
    # Test 4: Send Check-in Notification
    print("\n4️⃣  Testing POST /api/user/checkin-notification")
    try:
        data = {
            "message": "User checked in safely - test from script",
            "location": {"lat": 12.9716, "lng": 77.5946}
        }
        response = requests.post(f"{BASE_URL}/user/checkin-notification", json=data, headers=headers)
        print(f"   Status: {response.status_code}")
        print(f"   Response: {response.json()}")
        if response.status_code == 200:
            print("   ✅ Notification sent successfully")
        else:
            print(f"   ❌ Failed: {response.status_code}")
    except Exception as e:
        print(f"   ❌ Error: {e}")

if __name__ == "__main__":
    print("\n🧪 CHECK-IN & SOS ENDPOINT TESTER")
    print("="*60)
    print("This script tests all check-in and SOS endpoints")
    print("Make sure the backend server is running on localhost:5000")
    print("="*60)
    
    while True:
        print("\nSelect test to run:")
        print("1. Test Check-in Endpoints (/api/checkin/*)")
        print("2. Test SOS Endpoints (/api/sos/*)")
        print("3. Test User Endpoints (/api/user/checkins, /api/user/contacts)")
        print("4. Test All")
        print("5. Exit")
        
        choice = input("\nEnter choice (1-5): ").strip()
        
        if choice == "1":
            test_checkin_endpoints()
        elif choice == "2":
            test_sos_endpoints()
        elif choice == "3":
            test_user_endpoints()
        elif choice == "4":
            test_user_endpoints()
            test_checkin_endpoints()
            test_sos_endpoints()
        elif choice == "5":
            print("\n👋 Goodbye!")
            break
        else:
            print("❌ Invalid choice. Please try again.")
    
    print("\n" + "="*60)
    print("Testing complete!")
    print("="*60 + "\n")
