#!/usr/bin/env python3
"""Test SMS only"""

from backend import create_app
from backend.models.user_model import User
from backend.models.contact_model import Contact
from backend.services.sms_service import send_sms

def test_sms_only():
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
        
        for contact in contacts:
            print(f"\nTesting SMS to {contact.name} ({contact.phone})")
            
            # Test SMS
            if contact.phone:
                message = f"TEST: Emergency alert from {user.username}! Location: Bangalore. This is a test message."
                result = send_sms(contact.phone, message)
                print(f"SMS result: {result}")
                
                if result and result != True:
                    print(f"SMS SID: {result}")
                elif result == True:
                    print("SMS sent (mock mode)")
                else:
                    print("SMS failed")

if __name__ == "__main__":
    test_sms_only()