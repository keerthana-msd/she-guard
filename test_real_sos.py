#!/usr/bin/env python3
"""Test real SOS sending with actual app context"""

from backend import create_app
from backend.models.user_model import User
from backend.models.contact_model import Contact
from backend.utils.database import db

def test_real_sos():
    app = create_app()
    
    with app.app_context():
        # Create test user and contact
        test_user = User.query.filter_by(email="test@example.com").first()
        if not test_user:
            test_user = User(username="TestUser", email="test@example.com")
            test_user.set_password("password")
            db.session.add(test_user)
            db.session.commit()
            print("Created test user")
        
        # Add test contact
        test_contact = Contact.query.filter_by(user_id=test_user.id).first()
        if not test_contact:
            test_contact = Contact(
                user_id=test_user.id,
                name="Test Guardian",
                phone="+919876543210",
                email="guardian@example.com"
            )
            db.session.add(test_contact)
            db.session.commit()
            print("Created test contact")
        
        # Test SOS sending
        from backend.services.email_service import send_email
        from backend.services.sms_service import send_sms
        
        print("\n=== TESTING EMAIL SERVICE ===")
        email_result = send_email(
            "guardian@example.com",
            "URGENT: TestUser needs immediate help!",
            "Emergency SOS Alert - TestUser needs help at location: Test Location",
            "https://maps.google.com/maps?q=12.9786,77.364"
        )
        print(f"Email result: {email_result}")
        
        print("\n=== TESTING SMS SERVICE ===")
        sms_result = send_sms(
            "+919876543210",
            "EMERGENCY: TestUser needs help! Location: Test Location"
        )
        print(f"SMS result: {sms_result}")

if __name__ == "__main__":
    test_real_sos()