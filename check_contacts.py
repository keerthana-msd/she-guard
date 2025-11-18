#!/usr/bin/env python3
"""Check what contacts are in the database"""

from backend import create_app
from backend.models.contact_model import Contact
from backend.models.user_model import User

def check_contacts():
    app = create_app()
    
    with app.app_context():
        print("=== ALL USERS ===")
        users = User.query.all()
        for user in users:
            print(f"User: {user.username} ({user.email}) - ID: {user.id}")
            
            contacts = Contact.query.filter_by(user_id=user.id).all()
            print(f"  Contacts ({len(contacts)}):")
            for contact in contacts:
                print(f"    - {contact.name}: {contact.phone}, {contact.email}")
            print()

if __name__ == "__main__":
    check_contacts()