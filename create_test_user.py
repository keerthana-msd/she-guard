#!/usr/bin/env python3
"""
Create test user for SOS testing
"""

import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from backend import create_app
from backend.models.user_model import User
from backend.models.contact_model import Contact
from backend.utils.database import db
from werkzeug.security import generate_password_hash

def create_test_user():
    app = create_app()
    
    with app.app_context():
        # Check if test user exists
        test_user = User.query.filter_by(email='test@sheguard.com').first()
        
        if not test_user:
            # Create test user
            test_user = User(
                username='testuser',
                email='test@sheguard.com',
                password_hash=generate_password_hash('test123')
            )
            db.session.add(test_user)
            db.session.commit()
            print("Test user created")
        else:
            print("Test user already exists")
        
        # Check if contact exists
        contact = Contact.query.filter_by(user_id=test_user.id).first()
        
        if not contact:
            # Create test contact
            contact = Contact(
                user_id=test_user.id,
                name='Test Guardian',
                phone='1234567890',
                email='keerthanasp79@gmail.com'
            )
            db.session.add(contact)
            db.session.commit()
            print("Test contact created")
        else:
            print("Test contact already exists")
        
        print(f"Test user ID: {test_user.id}")
        print(f"Test user email: {test_user.email}")
        print(f"Test contact: {contact.name} ({contact.email})")

if __name__ == "__main__":
    create_test_user()