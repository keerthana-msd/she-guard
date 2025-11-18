#!/usr/bin/env python3
"""
Test SOS email sending directly
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from backend import create_app
from backend.models.contact_model import Contact
from backend.models.user_model import User
from backend.services.email_service import send_email
from backend.services.message_service import generate_sos_message

def test_sos_email():
    app = create_app()
    
    with app.app_context():
        user = User.query.first()
        if not user:
            print("No users found")
            return
            
        contacts = Contact.query.filter_by(user_id=user.id).all()
        if not contacts:
            print("No contacts found")
            return
            
        print(f"Testing SOS email for {user.username}")
        
        # Generate SOS message
        email_message = generate_sos_message(
            user_name=user.username,
            app_name="SheGuard",
            timestamp="now",
            location_text="Test Location",
            latitude=12.9716,
            longitude=77.5946,
            phone_number="1234567890",
            extra_note="This is a test SOS alert"
        )
        
        location_link = "https://maps.google.com/maps?q=12.9716,77.5946"
        
        for contact in contacts:
            if contact.email:
                print(f"Sending SOS email to {contact.name} ({contact.email})")
                
                subject = f"URGENT: {user.username} needs immediate help!"
                
                result = send_email(contact.email, subject, email_message, location_link)
                print(f"SOS Email to {contact.name}: {'SUCCESS' if result else 'FAILED'}")
                
                if result:
                    print("Email sent successfully - guardian should receive it now")
                else:
                    print("Email failed - check configuration")

if __name__ == "__main__":
    test_sos_email()