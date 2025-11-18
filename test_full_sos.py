#!/usr/bin/env python3
"""Test complete SOS system"""

from backend import create_app
from backend.models.user_model import User
from backend.models.contact_model import Contact
from backend.services.email_service import send_email
from backend.services.sms_service import send_sms

def test_full_sos():
    app = create_app()
    
    with app.app_context():
        # Get pavithra user
        user = User.query.filter_by(email="pavithras7777@gmail.com").first()
        if not user:
            print("User pavithra not found")
            return
            
        # Get contacts
        contacts = Contact.query.filter_by(user_id=user.id).all()
        print(f"Found {len(contacts)} contacts for {user.username}")
        
        for contact in contacts:
            print(f"\nSending SOS to {contact.name} ({contact.email})")
            
            # Send email
            if contact.email:
                subject = f"URGENT: {user.username} needs immediate help!"
                message = f"""EMERGENCY SOS ALERT

{user.username} needs IMMEDIATE HELP!
Time: Now
Location: Bangalore, India (GPS: 12.9786, 77.364)
Map: https://maps.google.com/maps?q=12.9786,77.364

Please respond IMMEDIATELY or call emergency services!

- She Guard Safety System"""
                
                result = send_email(contact.email, subject, message, "https://maps.google.com/maps?q=12.9786,77.364")
                print(f"Email result: {result}")
            
            # Send SMS
            if contact.phone:
                sms_msg = f"EMERGENCY: {user.username} needs help! Location: GPS 12.9786,77.364 Map: https://maps.google.com/maps?q=12.9786,77.364 RESPOND NOW!"
                result = send_sms(contact.phone, sms_msg)
                print(f"SMS result: {result}")

if __name__ == "__main__":
    test_full_sos()