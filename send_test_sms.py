#!/usr/bin/env python3
"""Send test SMS to verify Twilio works"""

from twilio.rest import Client

def send_test_sms():
    # Your Twilio credentials
    account_sid = "ACd8b60dc984ae3350ff440b0068a1f676"
    auth_token = "bc2ee12ea5b9b8cf185c42f7847fb525"
    from_number = "+15138225328"
    
    # Target number
    to_number = "+917204587427"
    
    try:
        client = Client(account_sid, auth_token)
        
        message = client.messages.create(
            body="🚨 TEST: This is a test SMS from She-Guard SOS system. If you receive this, SMS is working!",
            from_=from_number,
            to=to_number
        )
        
        print(f"SMS sent successfully!")
        print(f"Message SID: {message.sid}")
        print(f"Status: {message.status}")
        
    except Exception as e:
        print(f"SMS failed: {e}")
        
        if "unverified" in str(e).lower():
            print(f"\nSOLUTION:")
            print(f"1. Go to: https://console.twilio.com/us1/develop/phone-numbers/manage/verified")
            print(f"2. Click 'Add a new number'")
            print(f"3. Enter: {to_number}")
            print(f"4. Verify via SMS")
        elif "balance" in str(e).lower():
            print(f"\nTwilio account balance is low. Add credits or upgrade account.")

if __name__ == "__main__":
    send_test_sms()