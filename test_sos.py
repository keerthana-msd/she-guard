#!/usr/bin/env python3
"""
She-Guard SOS System Test Script
This script tests the SOS messaging functionality without requiring a full app setup.
"""

import os
import sys
from pathlib import Path

# Add backend to path
sys.path.insert(0, str(Path(__file__).parent / "backend"))

def test_message_generation():
    """Test SOS message generation"""
    print("🧪 Testing message generation...")
    
    try:
        from backend.services.message_service import generate_sos_message, generate_sms_message
        
        # Test data
        test_data = {
            'user_name': 'John Doe',
            'app_name': 'She Guard',
            'timestamp': 'now',
            'location_text': 'Times Square, New York, NY',
            'latitude': 40.7589,
            'longitude': -73.9851,
            'phone_number': '+919876543210',
            'extra_note': 'Feeling unsafe, need immediate help'
        }
        
        # Generate messages
        email_msg = generate_sos_message(**test_data)
        sms_msg = generate_sms_message(**test_data)
        
        print("✅ Message generation successful!")
        print("\n📧 EMAIL MESSAGE:")
        print("-" * 50)
        print(email_msg)
        
        print("\n📱 SMS MESSAGE:")
        print("-" * 50)
        print(sms_msg)
        
        return True
        
    except Exception as e:
        print(f"❌ Message generation failed: {e}")
        return False

def test_sms_service():
    """Test SMS service (mock mode)"""
    print("\n🧪 Testing SMS service...")
    
    try:
        from flask import Flask
        from backend.services.sms_service import send_sms
        from dotenv import load_dotenv
        
        # Load environment
        load_dotenv()
        
        # Create Flask app context
        app = Flask(__name__)
        app.config['TWILIO_ACCOUNT_SID'] = os.getenv('TWILIO_ACCOUNT_SID')
        app.config['TWILIO_AUTH_TOKEN'] = os.getenv('TWILIO_AUTH_TOKEN')
        app.config['TWILIO_PHONE_NUMBER'] = os.getenv('TWILIO_PHONE_NUMBER')
        
        with app.app_context():
            # Test SMS
            test_phone = "+919876543210"
            test_message = "🧪 Test SOS Alert: This is a test message from She-Guard SOS system."
            
            result = send_sms(test_phone, test_message)
            
            if result:
                print("✅ SMS service working!")
                return True
            else:
                print("❌ SMS service failed")
                return False
                
    except Exception as e:
        print(f"❌ SMS service test failed: {e}")
        return False

def test_email_service():
    """Test email service (mock mode)"""
    print("\n🧪 Testing email service...")
    
    try:
        from flask import Flask
        from backend.services.email_service import send_email
        from dotenv import load_dotenv
        
        # Load environment
        load_dotenv()
        
        # Create Flask app context
        app = Flask(__name__)
        app.config['EMAIL_USER'] = os.getenv('EMAIL_USER')
        app.config['EMAIL_PASSWORD'] = os.getenv('EMAIL_PASSWORD')
        app.config['SMTP_SERVER'] = os.getenv('SMTP_SERVER', 'smtp.gmail.com')
        app.config['SMTP_PORT'] = int(os.getenv('SMTP_PORT', 587))
        app.config['APP_NAME'] = 'She Guard'
        
        with app.app_context():
            # Test email
            test_email = "test@example.com"
            test_subject = "🧪 She-Guard SOS Test"
            test_message = "This is a test emergency alert from She-Guard SOS system."
            test_location = "https://maps.google.com/maps?q=40.7589,-73.9851"
            
            result = send_email(test_email, test_subject, test_message, test_location)
            
            if result:
                print("✅ Email service working!")
                return True
            else:
                print("❌ Email service failed")
                return False
                
    except Exception as e:
        print(f"❌ Email service test failed: {e}")
        return False

def test_database_models():
    """Test database models"""
    print("\n🧪 Testing database models...")
    
    try:
        from backend.models.contact_model import Contact
        from backend.models.sos_model import SOSAlert
        from backend.models.user_model import User
        
        # Test model creation (without database)
        contact = Contact(
            user_id=1,
            name="Test Contact",
            phone="+919876543210",
            email="test@example.com"
        )
        
        alert = SOSAlert(
            user_id=1,
            location="Test Location"
        )
        
        print("✅ Database models working!")
        print(f"   Contact: {contact.name} - {contact.phone}")
        print(f"   Alert: {alert.location}")
        
        return True
        
    except Exception as e:
        print(f"❌ Database models test failed: {e}")
        return False

def show_configuration_status():
    """Show current configuration status"""
    print("\n📋 CONFIGURATION STATUS")
    print("=" * 50)
    
    from dotenv import load_dotenv
    load_dotenv()
    
    # Check SMS configuration
    twilio_sid = os.getenv('TWILIO_ACCOUNT_SID')
    twilio_token = os.getenv('TWILIO_AUTH_TOKEN')
    twilio_phone = os.getenv('TWILIO_PHONE_NUMBER')
    
    sms_configured = all([twilio_sid, twilio_token, twilio_phone]) and twilio_sid != 'your_twilio_account_sid_here'
    
    print(f"📱 SMS Service: {'✅ CONFIGURED' if sms_configured else '⚠️  MOCK MODE (not configured)'}")
    if sms_configured:
        print(f"   Account SID: {twilio_sid[:8]}...")
        print(f"   Phone: {twilio_phone}")
    
    # Check email configuration
    email_user = os.getenv('EMAIL_USER')
    email_password = os.getenv('EMAIL_PASSWORD')
    
    email_configured = all([email_user, email_password]) and email_user != 'your_email@gmail.com'
    
    print(f"📧 Email Service: {'✅ CONFIGURED' if email_configured else '⚠️  MOCK MODE (not configured)'}")
    if email_configured:
        print(f"   Email: {email_user}")
        print(f"   SMTP: {os.getenv('SMTP_SERVER', 'smtp.gmail.com')}")
    
    print(f"\n🛡️  App Name: {os.getenv('APP_NAME', 'She Guard')}")
    
    if not sms_configured and not email_configured:
        print("\n💡 TIP: Run 'python setup_services.py' to configure real services")
        print("   Or continue testing with mock mode (messages will be printed to console)")

def main():
    print("🛡️  SHE-GUARD SOS SYSTEM TEST")
    print("=" * 60)
    
    # Check if we're in the right directory
    if not Path("run.py").exists():
        print("❌ Please run this script from the she-guard root directory")
        sys.exit(1)
    
    # Show configuration
    show_configuration_status()
    
    # Run tests
    tests = [
        ("Message Generation", test_message_generation),
        ("SMS Service", test_sms_service),
        ("Email Service", test_email_service),
        ("Database Models", test_database_models),
    ]
    
    results = []
    
    for test_name, test_func in tests:
        try:
            result = test_func()
            results.append((test_name, result))
        except Exception as e:
            print(f"❌ {test_name} test crashed: {e}")
            results.append((test_name, False))
    
    # Summary
    print("\n" + "=" * 60)
    print("📊 TEST SUMMARY")
    print("=" * 60)
    
    passed = sum(1 for _, result in results if result)
    total = len(results)
    
    for test_name, result in results:
        status = "✅ PASS" if result else "❌ FAIL"
        print(f"{test_name:20} {status}")
    
    print(f"\nOverall: {passed}/{total} tests passed")
    
    if passed == total:
        print("\n🎉 All tests passed! Your SOS system is ready to use.")
        print("\nNext steps:")
        print("1. Start the app: python run.py")
        print("2. Register/login and add emergency contacts")
        print("3. Test the SOS button on the SOS page")
    else:
        print(f"\n⚠️  {total - passed} tests failed. Check the errors above.")
        print("The system will still work in mock mode for testing.")

if __name__ == "__main__":
    main()