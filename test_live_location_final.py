#!/usr/bin/env python3

import os
import sys
from flask import Flask
from dotenv import load_dotenv

load_dotenv()

app = Flask(__name__)
app.config['TWILIO_ACCOUNT_SID'] = os.getenv('TWILIO_ACCOUNT_SID')
app.config['TWILIO_AUTH_TOKEN'] = os.getenv('TWILIO_AUTH_TOKEN')
app.config['TWILIO_PHONE_NUMBER'] = os.getenv('TWILIO_PHONE_NUMBER')

sys.path.append('backend')

def test_live_location_final():
    """Final test of live location SMS"""
    
    with app.app_context():
        from backend.services.message_service import generate_sms_message
        from backend.services.sms_service import send_sms
        
        # Guardian details
        guardian_phone = "+917204587427"
        guardian_name = "keerthana"
        
        # Simulate real live location (current position)
        live_lat = 12.9352  # Electronic City, Bangalore
        live_lng = 77.6245
        live_address = "Electronic City Phase 1, Bangalore, Karnataka"
        
        print("=== Live Location SMS Test ===")
        print(f"Guardian: {guardian_name}")
        print(f"Phone: {guardian_phone}")
        print(f"Live GPS: {live_lat}, {live_lng}")
        print(f"Address: {live_address}")
        print()
        
        # Generate SMS with live location
        sms_message = generate_sms_message(
            user_name="Pavithra",
            app_name="She-Guard",
            timestamp="now",
            location_text=live_address,
            latitude=live_lat,
            longitude=live_lng,
            phone_number=guardian_phone,
            extra_note="Live location SOS"
        )\n        
        print("SMS Message to Guardian:")
        print(sms_message)
        print()
        
        # Send SMS with live location
        try:
            result = send_sms(guardian_phone, sms_message)
            
            if result:
                print("SUCCESS: Live location SMS sent!")
                print("Guardian can click the link to see your exact position")
                print("The location link will open in Google Maps")
            else:
                print("SMS failed")
                
        except Exception as e:
            print(f"SMS error: {e}")
        
        print()
        print("=== Live Location Features ===")
        print("- Real GPS coordinates from device")
        print("- Google Maps link for navigation")
        print("- Address + precise coordinates")
        print("- Guardian gets exact location instantly")

if __name__ == "__main__":
    test_live_location_final()