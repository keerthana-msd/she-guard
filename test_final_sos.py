#!/usr/bin/env python3
"""Final SOS test with real location"""

from backend import create_app
from backend.models.user_model import User
from backend.models.contact_model import Contact
from backend.services.email_service import send_email
from backend.services.sms_service import send_sms
from backend.services.geo_service import get_location_from_coordinates

def test_final_sos():
    app = create_app()
    
    with app.app_context():
        # Test with Bangalore coordinates (common location)
        lat, lng = 12.9716, 77.5946
        
        print("=== TESTING COMPLETE SOS SYSTEM ===")
        print(f"Location: {lat}, {lng}")
        
        # Get readable location
        location_text = get_location_from_coordinates(lat, lng)
        print(f"Readable location: {location_text}")
        
        # Create location link
        location_link = f"https://maps.google.com/maps?q={lat},{lng}"
        print(f"Maps link: {location_link}")
        
        # Test email with real location
        subject = "URGENT: pavithra needs immediate help!"
        message = f"""EMERGENCY SOS ALERT

pavithra needs IMMEDIATE HELP!
Time: Now
Location: {location_text}
Map: {location_link}

Please respond IMMEDIATELY or call emergency services!

- She Guard Safety System"""
        
        print(f"\n=== SENDING TEST EMAIL ===")
        email_result = send_email("keerthanasp79@gmail.com", subject, message, location_link)
        print(f"Email result: {email_result}")
        
        # Test SMS with real location
        sms_message = f"EMERGENCY: pavithra needs help! Location: {location_text[:50]}... Map: {location_link} RESPOND NOW!"
        
        print(f"\n=== SENDING TEST SMS ===")
        sms_result = send_sms("+917204587427", sms_message)
        print(f"SMS result: {sms_result}")
        
        print(f"\n=== TEST COMPLETE ===")
        print("Check keerthanasp79@gmail.com for email")
        print("Check +917204587427 for SMS")

if __name__ == "__main__":
    test_final_sos()