#!/usr/bin/env python3
"""Working SOS test - sends real messages"""

from backend import create_app
from backend.models.user_model import User
from backend.models.contact_model import Contact
from backend.services.email_service import send_email
from backend.services.sms_service import send_sms
from backend.services.geo_service import get_location_from_coordinates

def working_sos_test():
    app = create_app()
    
    with app.app_context():
        print("=== SHE-GUARD SOS TEST ===")
        
        # Get pavithra user
        user = User.query.filter_by(email="pavithras7777@gmail.com").first()
        if not user:
            print("User pavithra not found!")
            return
        
        # Get all contacts
        contacts = Contact.query.filter_by(user_id=user.id).all()
        print(f"User: {user.username}")
        print(f"Total guardians: {len(contacts)}")
        
        if not contacts:
            print("No guardians found! Add contacts first.")
            return
        
        # Current location (Bangalore)
        lat, lng = 12.9716, 77.5946
        location_text = get_location_from_coordinates(lat, lng)
        location_link = f"https://maps.google.com/maps?q={lat},{lng}"
        
        print(f"Location: {location_text}")
        print(f"Emergency at: {location_link}")
        print()
        
        # Send SOS to ALL guardians
        total_sent = 0
        for i, contact in enumerate(contacts, 1):
            print(f"[{i}/{len(contacts)}] Alerting {contact.name}...")
            
            # Send Email
            if contact.email:
                subject = f"🚨 URGENT: {user.username} needs immediate help!"
                message = f"""🚨 EMERGENCY SOS ALERT 🚨

{user.username} needs IMMEDIATE HELP!
Time: NOW
Location: {location_text}
Map: {location_link}

Please respond IMMEDIATELY or call emergency services!

- She Guard Safety System"""
                
                email_result = send_email(contact.email, subject, message, location_link)
                if email_result:
                    print(f"  ✅ Email sent to {contact.email}")
                    total_sent += 1
                else:
                    print(f"  ❌ Email failed to {contact.email}")
            
            # Send SMS
            if contact.phone:
                sms_msg = f"🚨 EMERGENCY: {user.username} needs help! Location: {location_text[:50]}... Map: {location_link} RESPOND NOW!"
                sms_result = send_sms(contact.phone, sms_msg)
                if sms_result:
                    print(f"  ✅ SMS sent to {contact.phone}")
                    total_sent += 1
                else:
                    print(f"  ❌ SMS failed to {contact.phone}")
            
            print()
        
        print(f"🚨 SOS COMPLETE: {total_sent} messages sent to {len(contacts)} guardians!")
        print("Check guardian phones and emails for emergency alerts.")

if __name__ == "__main__":
    working_sos_test()