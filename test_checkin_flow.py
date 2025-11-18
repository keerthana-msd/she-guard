#!/usr/bin/env python3
"""
Test complete check-in flow with email notifications
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from backend import create_app
from backend.models.contact_model import Contact
from backend.models.user_model import User
from backend.services.sms_service import send_sms
from backend.services.email_service import send_email

def test_checkin_notifications():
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
            
        print(f"Testing check-in notifications for {user.username}")
        print(f"Found {len(contacts)} contacts")
        
        message = f"{user.username} checked in safely at test time"
        
        for contact in contacts:
            print(f"Notifying {contact.name}...")
            
            # Send SMS
            if contact.phone:
                try:
                    sms_result = send_sms(contact.phone, message)
                    print(f"  SMS to {contact.phone}: {'SUCCESS' if sms_result else 'FAILED'}")
                except Exception as e:
                    print(f"  SMS error: {e}")
            
            # Send Email
            if contact.email:
                try:
                    email_result = send_email(contact.email, "Check-in Notification", message)
                    print(f"  Email to {contact.email}: {'SUCCESS' if email_result else 'FAILED'}")
                except Exception as e:
                    print(f"  Email error: {e}")
        
        print("Check-in notification test completed")

if __name__ == "__main__":
    test_checkin_notifications()