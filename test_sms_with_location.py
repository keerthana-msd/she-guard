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

def test_sms_with_location():
    """Test SMS with live location to guardian"""
    
    with app.app_context():
        from backend.services.message_service import generate_sms_message
        from backend.services.sms_service import send_sms
        
        # Guardian details
        guardian_phone = "+917204587427"
        guardian_name = "keerthana"
        
        # Sample location data (Bangalore coordinates)
        latitude = 12.9716
        longitude = 77.5946
        location_text = "Bangalore, Karnataka, India"
        
        # Generate SMS with live location
        sms_message = generate_sms_message(
            user_name="Pavithra",
            app_name="She-Guard",
            timestamp="now",
            location_text=location_text,
            latitude=latitude,
            longitude=longitude,
            phone_number="+917204587427",
            extra_note="Emergency SOS triggered"
        )
        
        print("=== SMS with Live Location Test ===")
        print(f"Guardian: {guardian_name}")
        print(f"Phone: {guardian_phone}")
        print(f"Location: {location_text}")
        print(f"Coordinates: {latitude}, {longitude}")
        print()
        print("SMS Message:")
        print(sms_message)
        print()
        
        # Send SMS with location
        try:
            result = send_sms(guardian_phone, sms_message)
            
            if result:
                print("SUCCESS: SMS with live location sent!")
                print("Guardian can click the location link to see exact position")
            else:
                print("SMS failed")
                
        except Exception as e:
            print(f"SMS error: {e}")
        
        print()
        print("=== Live Location Features ===")
        print("- GPS coordinates included")
        print("- Google Maps link for exact location")
        print("- Guardian can navigate directly")
        print("- Real-time location sharing")

if __name__ == "__main__":
    test_sms_with_location()