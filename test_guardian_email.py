#!/usr/bin/env python3
"""
Test sending email to guardians directly
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from backend import create_app
from backend.models.contact_model import Contact
from backend.models.user_model import User
from backend.services.email_service import send_email

def test_guardian_email():
    app = create_app()
    
    with app.app_context():
        # Get first user with contacts
        user = User.query.first()
        if not user:
            print("No users found")
            return
            
        contacts = Contact.query.filter_by(user_id=user.id).all()
        if not contacts:
            print("No contacts found")
            return
            
        print(f"Found {len(contacts)} contacts for user {user.username}")
        
        for contact in contacts:
            if contact.email:
                print(f"Sending test email to {contact.name} ({contact.email})")
                
                subject = "SheGuard Test - Check-in Notification"
                message = f"TEST: {user.username} checked in safely at test time. This is a test message from SheGuard."
                
                result = send_email(contact.email, subject, message)
                print(f"Email to {contact.name}: {'SUCCESS' if result else 'FAILED'}")
            else:
                print(f"No email for {contact.name}")

if __name__ == "__main__":
    test_guardian_email()