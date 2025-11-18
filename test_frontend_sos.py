"""
Test SOS call exactly as frontend would make it
This simulates what happens when you click SOS button on website
"""
import requests
import json

# Backend URL
BASE_URL = "http://localhost:5000/api"

def login_user(email, password):
    """Login and get token"""
    print(f"\n🔐 Logging in as {email}...")
    
    response = requests.post(
        f"{BASE_URL}/auth/login",
        json={"email": email, "password": password}
    )
    
    if response.status_code == 200:
        data = response.json()
        token = data.get('token')
        print(f"✅ Login successful! Token: {token[:20]}...")
        return token
    else:
        print(f"❌ Login failed: {response.status_code}")
        print(response.json())
        return None

def send_sos(token):
    """Send SOS request with token (exactly like frontend does)"""
    print(f"\n🚨 Sending SOS request...")
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    sos_data = {
        "location": {
            "lat": 12.9716,
            "lng": 77.5946
        },
        "details": "Emergency SOS activated from frontend test",
        "timestamp": "2025-10-27 10:30:00"
    }
    
    print(f"📤 Request data: {json.dumps(sos_data, indent=2)}")
    print(f"📤 Headers: Authorization = Bearer {token[:20]}...")
    
    response = requests.post(
        f"{BASE_URL}/sos/send",
        headers=headers,
        json=sos_data
    )
    
    print(f"\n📥 Response Status: {response.status_code}")
    print(f"📥 Response Data:")
    print(json.dumps(response.json(), indent=2))
    
    return response

def test_all_users():
    """Test SOS for all users"""
    users = [
        {"email": "pavithras7777@gmail.com", "password": "password123", "name": "pavithra"},
        {"email": "yeshaswini234@gmail.com", "password": "password123", "name": "yeshaswini"},
    ]
    
    for user_creds in users:
        print("\n" + "="*80)
        print(f"👤 TESTING USER: {user_creds['name']} ({user_creds['email']})")
        print("="*80)
        
        # Login
        token = login_user(user_creds['email'], user_creds['password'])
        
        if not token:
            print(f"⚠️ Skipping {user_creds['name']} - login failed")
            continue
        
        # Send SOS
        response = send_sos(token)
        
        if response.status_code == 201:
            data = response.json()
            print(f"\n✅ SOS SENT SUCCESSFULLY!")
            print(f"   SMS sent: {data.get('sms_sent', 0)}")
            print(f"   Emails sent: {data.get('email_sent', 0)}")
            print(f"   WhatsApp sent: {data.get('whatsapp_sent', 0)}")
            print(f"   Total: {data.get('notifications_sent', 0)}")
        else:
            print(f"\n❌ SOS FAILED")
            print(f"   Error: {response.json().get('error', 'Unknown error')}")

if __name__ == "__main__":
    print("\n" + "="*80)
    print("🧪 TESTING FRONTEND SOS FLOW")
    print("="*80)
    print("This test simulates exactly what happens when you click SOS on the website")
    print("="*80)
    
    test_all_users()
    
    print("\n" + "="*80)
    print("✅ TEST COMPLETE")
    print("="*80)
    print("\n💡 If you see '0 notifications sent' above, check backend logs")
    print("   Backend should be running on http://localhost:5000")
    print("\n")
