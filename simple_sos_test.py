#!/usr/bin/env python3
"""Simple SOS test without JWT"""

from backend import create_app
from backend.models.user_model import User
from backend.models.contact_model import Contact
from backend.services.email_service import send_email
from backend.services.sms_service import send_sms
from backend.services.geo_service import get_location_from_coordinates

def simple_sos_test():
    app = create_app()
    
    with app.app_context():
        # Get pavithra user
        user = User.query.filter_by(email="pavithras7777@gmail.com").first()
        if not user:
            print("User not found")
            return
        
        # Get contacts
        contacts = Contact.query.filter_by(user_id=user.id).all()
        print(f"User: {user.username}")
        print(f"Contacts: {len(contacts)}")
        
        if not contacts:
            print("No contacts found!")
            return
        
        # Test location
        lat, lng = 12.9716, 77.5946
        location_text = get_location_from_coordinates(lat, lng)
        location_link = f"https://maps.google.com/maps?q={lat},{lng}"
        
        print(f"Location: {location_text}")
        print(f"Map: {location_link}")
        
        # Send to all contacts
        for contact in contacts:
            print(f"\n--- Sending to {contact.name} ---")
            
            # Email
            if contact.email:
                subject = f"URGENT: {user.username} needs immediate help!"
                message = f"""EMERGENCY SOS ALERT

{user.username} needs IMMEDIATE HELP!
Time: Now
Location: {location_text}
Map: {location_link}

Please respond IMMEDIATELY!

- She Guard Safety System"""
                
                email_result = send_email(contact.email, subject, message, location_link)
                print(f"Email to {contact.email}: {email_result}")
            
            # SMS
            if contact.phone:
                sms_msg = f"EMERGENCY: {user.username} needs help! Location: {location_text[:50]}... Map: {location_link} RESPOND NOW!"
                sms_result = send_sms(contact.phone, sms_msg)
                print(f"SMS to {contact.phone}: {sms_result}")

if __name__ == "__main__":
    simple_sos_test()