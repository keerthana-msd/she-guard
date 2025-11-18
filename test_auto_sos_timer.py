#!/usr/bin/env python3
"""
Test script to verify Auto-SOS triggers when check-in timer expires
"""
import time
import requests
import json
from datetime import datetime

BASE_URL = "http://localhost:5000/api"

def test_auto_sos_timer():
    """
    Test the complete Auto-SOS flow:
    1. User starts timer
    2. Timer expires without check-in
    3. Auto-SOS triggers and sends alerts to guardians
    """
    print("\n" + "="*70)
    print("AUTO-SOS TIMER TEST")
    print("="*70)
    print("\nThis test simulates a user starting a check-in timer,")
    print("then letting it expire to trigger automatic SOS alerts.")
    print("="*70)
    
    # Get auth token
    token = input("\nEnter your auth token: ").strip()
    if not token:
        print("❌ No token provided. Exiting.")
        return
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    # Step 1: Check if user has contacts
    print("\n📋 Step 1: Checking emergency contacts...")
    try:
        response = requests.get(f"{BASE_URL}/user/contacts", headers=headers)
        contacts = response.json()
        print(f"   ✅ Found {len(contacts)} emergency contacts")
        if len(contacts) == 0:
            print("   ⚠️  WARNING: No contacts found! Add contacts first.")
            return
        for i, contact in enumerate(contacts[:3], 1):
            print(f"      {i}. {contact.get('name')} - {contact.get('phone')} / {contact.get('email', 'No email')}")
    except Exception as e:
        print(f"   ❌ Error: {e}")
        return
    
    # Step 2: Set timer duration
    print("\n⏰ Step 2: Setting up check-in timer...")
    duration_minutes = input("   Enter timer duration in minutes (recommended: 1 for quick test): ").strip()
    try:
        duration_minutes = int(duration_minutes)
        if duration_minutes < 1:
            duration_minutes = 1
    except:
        duration_minutes = 1
    
    print(f"   Timer set for {duration_minutes} minute(s)")
    print(f"   Timer will expire at: {datetime.now().replace(second=0, microsecond=0)}")
    
    # Step 3: Start the timer (simulated - in real app this happens in frontend)
    print("\n▶️  Step 3: Starting timer...")
    print(f"   In the web app:")
    print(f"   1. Go to Check-in page")
    print(f"   2. Set duration to {duration_minutes} minute(s)")
    print(f"   3. Enable Auto-SOS toggle")
    print(f"   4. Click 'Start Timer'")
    print(f"   5. DO NOT click 'Check In Now'")
    print(f"   6. Wait {duration_minutes} minute(s)")
    
    # Step 4: Wait for user confirmation
    print(f"\n⏳ Step 4: Waiting for timer to expire...")
    confirm = input(f"\n   Press ENTER after the timer expires (after {duration_minutes} min): ")
    
    # Step 5: Verify SOS was sent
    print("\n🔍 Step 5: Checking if Auto-SOS was triggered...")
    print("   Open your browser console to see:")
    print("   - '⏰ Timer expired! Triggering Auto-SOS...'")
    print("   - '🚨 AUTO-SOS TRIGGERED - Check-in missed!'")
    print("   - '✅ Auto-SOS sent via API: ...'")
    
    # Step 6: Manual verification
    print("\n✅ Step 6: Verification Checklist")
    print("\nDid you see the following?")
    
    checks = [
        "Timer counted down to 00:00",
        "Red alert box appeared: 'AUTO-SOS TRIGGERED!'",
        "Alert popup showed: 'Check-in missed after X minutes'",
        "Alert showed number of SMS sent",
        "Alert showed number of emails sent",
        "Browser console showed successful API call",
        "Guardians received SMS/Email alerts"
    ]
    
    for i, check in enumerate(checks, 1):
        response = input(f"\n   [{i}/7] {check} (y/n): ").strip().lower()
        if response == 'y':
            print(f"        ✅ Confirmed")
        else:
            print(f"        ❌ Not working - needs investigation")
    
    # Step 7: Check backend logs
    print("\n📊 Step 7: Backend Verification")
    print("\nCheck your backend console for these logs:")
    print("""
    Expected logs:
    ➡️  POST /api/sos/send
    === SOS ENDPOINT CALLED ===
    User: <username> (ID: <id>)
    Request data: {'location': {...}, 'details': 'AUTO-SOS ALERT: User missed check-in...'}
    
    SOS ALERT TRIGGERED by <username>
    Location: <location>
    Contacts to notify: <number>
    
    Notifying <Contact 1>...
      Sending EMERGENCY SMS to <Contact 1>...
      EMERGENCY SMS sent to <Contact 1>
      Sending EMERGENCY EMAIL to <Contact 1>...
      EMERGENCY EMAIL sent to <Contact 1>
    
    SOS Summary:
      SMS sent: X/X
      Emails sent: X/X
      Total successful: X
    
    ✅ 201 POST /api/sos/send (XXXms)
    """)
    
    backend_ok = input("\n   Did you see similar logs in backend? (y/n): ").strip().lower()
    if backend_ok == 'y':
        print("   ✅ Backend logging confirmed")
    else:
        print("   ❌ Backend logs missing - check server console")
    
    # Summary
    print("\n" + "="*70)
    print("TEST SUMMARY")
    print("="*70)
    print("\n✅ If all checks passed:")
    print("   - Auto-SOS timer is working correctly")
    print("   - SOS alerts are being sent to guardians")
    print("   - Both SMS and Email notifications are functioning")
    
    print("\n❌ If any checks failed:")
    print("   - Check browser console for JavaScript errors")
    print("   - Check backend console for Python errors")
    print("   - Verify contacts have valid phone/email")
    print("   - Verify TWILIO and EMAIL credentials in .env")
    
    print("\n💡 Tips:")
    print("   - Use 1-minute timer for quick testing")
    print("   - Check Network tab for failed API calls")
    print("   - Test with 'Test SOS' button first to verify setup")
    
    print("\n" + "="*70 + "\n")

def quick_sos_test():
    """Quick test to verify SOS endpoint is working"""
    print("\n" + "="*70)
    print("QUICK SOS ENDPOINT TEST")
    print("="*70)
    
    token = input("\nEnter your auth token: ").strip()
    if not token:
        print("❌ No token provided. Exiting.")
        return
    
    headers = {
        "Authorization": f"Bearer {token}",
        "Content-Type": "application/json"
    }
    
    print("\n🚨 Sending test SOS alert...")
    print("⚠️  This will send REAL alerts to your guardians!")
    confirm = input("Continue? (yes/no): ").strip().lower()
    
    if confirm != 'yes':
        print("❌ Test cancelled")
        return
    
    try:
        data = {
            "location": {"lat": 12.9716, "lng": 77.5946},
            "details": "TEST - Auto-SOS Timer Test (Please ignore)",
            "timestamp": datetime.now().isoformat(),
            "type": "test"
        }
        
        print("\n📤 Sending SOS request...")
        response = requests.post(f"{BASE_URL}/sos/send", json=data, headers=headers)
        
        print(f"\n📥 Response Status: {response.status_code}")
        result = response.json()
        
        if response.status_code in [200, 201]:
            print("\n✅ SOS SENT SUCCESSFULLY!")
            print(f"\n📊 Results:")
            print(f"   Total Contacts: {result.get('contacts_total', 0)}")
            print(f"   SMS Sent: {result.get('sms_sent', 0)}")
            print(f"   Emails Sent: {result.get('email_sent', 0)}")
            print(f"   Total Notifications: {result.get('notifications_sent', 0)}")
            print(f"\n   Message: {result.get('message', 'No message')}")
            
            if result.get('dispatch_details'):
                print("\n📋 Dispatch Details:")
                for detail in result['dispatch_details']:
                    status = "✅" if detail.get('success') else "❌"
                    print(f"   {status} {detail.get('type')} to {detail.get('name')} ({detail.get('recipient')})")
        else:
            print(f"\n❌ SOS FAILED!")
            print(f"   Error: {result.get('error', 'Unknown error')}")
            
    except Exception as e:
        print(f"\n❌ Error: {e}")

if __name__ == "__main__":
    print("\n🧪 AUTO-SOS TIMER TESTER")
    print("="*70)
    print("Choose test mode:")
    print("1. Full Auto-SOS Timer Test (with manual verification)")
    print("2. Quick SOS Endpoint Test (immediate alert)")
    print("3. Exit")
    
    choice = input("\nEnter choice (1-3): ").strip()
    
    if choice == "1":
        test_auto_sos_timer()
    elif choice == "2":
        quick_sos_test()
    elif choice == "3":
        print("\n👋 Goodbye!")
    else:
        print("\n❌ Invalid choice")
