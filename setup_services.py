#!/usr/bin/env python3
"""
She-Guard SOS Services Setup Script
This script helps you configure SMS and Email services for the SOS system.
"""

import os
import sys
from pathlib import Path

def print_header():
    print("=" * 60)
    print("🛡️  SHE-GUARD SOS SERVICES SETUP")
    print("=" * 60)
    print()

def print_section(title):
    print(f"\n📋 {title}")
    print("-" * 40)

def update_env_file():
    """Update .env file with user-provided credentials"""
    env_path = Path(".env")
    
    print_section("CURRENT CONFIGURATION")
    
    if env_path.exists():
        with open(env_path, 'r') as f:
            content = f.read()
            print(content)
    else:
        print("❌ .env file not found!")
        return False
    
    print_section("SMS SERVICE SETUP (Twilio)")
    print("📱 To enable SMS alerts, you need a Twilio account:")
    print("   1. Sign up at: https://console.twilio.com/")
    print("   2. Get your Account SID, Auth Token, and Phone Number")
    print("   3. Twilio offers $15 free credit for new accounts")
    print()
    
    setup_sms = input("Do you want to configure SMS now? (y/n): ").lower().strip()
    
    if setup_sms == 'y':
        account_sid = input("Enter Twilio Account SID: ").strip()
        auth_token = input("Enter Twilio Auth Token: ").strip()
        phone_number = input("Enter Twilio Phone Number (with +): ").strip()
        
        if account_sid and auth_token and phone_number:
            # Update .env file
            with open(env_path, 'r') as f:
                content = f.read()
            
            content = content.replace('TWILIO_ACCOUNT_SID=your_twilio_account_sid_here', f'TWILIO_ACCOUNT_SID={account_sid}')
            content = content.replace('TWILIO_AUTH_TOKEN=your_twilio_auth_token_here', f'TWILIO_AUTH_TOKEN={auth_token}')
            content = content.replace('TWILIO_PHONE_NUMBER=+1234567890', f'TWILIO_PHONE_NUMBER={phone_number}')
            
            with open(env_path, 'w') as f:
                f.write(content)
            
            print("✅ SMS configuration updated!")
        else:
            print("⚠️  Skipping SMS setup - missing credentials")
    
    print_section("EMAIL SERVICE SETUP (Gmail)")
    print("📧 To enable email alerts, you need a Gmail account with App Password:")
    print("   1. Enable 2-Factor Authentication on your Gmail")
    print("   2. Generate App Password: https://myaccount.google.com/apppasswords")
    print("   3. Use the 16-character app password (not your regular password)")
    print()
    
    setup_email = input("Do you want to configure Email now? (y/n): ").lower().strip()
    
    if setup_email == 'y':
        email_user = input("Enter Gmail address: ").strip()
        email_password = input("Enter Gmail App Password: ").strip()
        
        if email_user and email_password:
            # Update .env file
            with open(env_path, 'r') as f:
                content = f.read()
            
            content = content.replace('EMAIL_USER=your_email@gmail.com', f'EMAIL_USER={email_user}')
            content = content.replace('EMAIL_PASSWORD=your_app_password_here', f'EMAIL_PASSWORD={email_password}')
            
            with open(env_path, 'w') as f:
                f.write(content)
            
            print("✅ Email configuration updated!")
        else:
            print("⚠️  Skipping Email setup - missing credentials")
    
    return True

def test_services():
    """Test the configured services"""
    print_section("TESTING SERVICES")
    
    try:
        # Import after potential .env updates
        from backend.services.sms_service import send_sms
        from backend.services.email_service import send_email
        from flask import Flask
        
        # Create minimal Flask app for testing
        app = Flask(__name__)
        
        # Load environment variables
        from dotenv import load_dotenv
        load_dotenv()
        
        app.config['TWILIO_ACCOUNT_SID'] = os.getenv('TWILIO_ACCOUNT_SID')
        app.config['TWILIO_AUTH_TOKEN'] = os.getenv('TWILIO_AUTH_TOKEN')
        app.config['TWILIO_PHONE_NUMBER'] = os.getenv('TWILIO_PHONE_NUMBER')
        app.config['EMAIL_USER'] = os.getenv('EMAIL_USER')
        app.config['EMAIL_PASSWORD'] = os.getenv('EMAIL_PASSWORD')
        app.config['APP_NAME'] = 'She Guard'
        
        with app.app_context():
            print("🧪 Testing SMS service...")
            test_phone = input("Enter a phone number to test SMS (or press Enter to skip): ").strip()
            if test_phone:
                result = send_sms(test_phone, "🧪 Test message from She-Guard SOS system. If you receive this, SMS is working!")
                if result:
                    print("✅ SMS test successful!")
                else:
                    print("❌ SMS test failed")
            
            print("\n🧪 Testing Email service...")
            test_email = input("Enter an email to test (or press Enter to skip): ").strip()
            if test_email:
                result = send_email(test_email, "🧪 She-Guard Test", "This is a test email from She-Guard SOS system. If you receive this, email is working!")
                if result:
                    print("✅ Email test successful!")
                else:
                    print("❌ Email test failed")
    
    except Exception as e:
        print(f"❌ Testing failed: {e}")

def show_next_steps():
    """Show what to do next"""
    print_section("NEXT STEPS")
    print("1. 🚀 Start the application:")
    print("   python run.py")
    print()
    print("2. 👥 Add emergency contacts:")
    print("   - Go to Profile → Add Contacts")
    print("   - Add phone numbers and email addresses")
    print()
    print("3. 🧪 Test SOS functionality:")
    print("   - Go to SOS page")
    print("   - Press the SOS button")
    print("   - Check if messages are sent")
    print()
    print("4. 📱 For production use:")
    print("   - Add real Twilio credentials")
    print("   - Use a proper SMTP server")
    print("   - Test with real phone numbers")
    print()
    print("🛡️  Your She-Guard SOS system is ready!")

def main():
    print_header()
    
    # Check if we're in the right directory
    if not Path("run.py").exists():
        print("❌ Please run this script from the she-guard root directory")
        sys.exit(1)
    
    try:
        # Update configuration
        if update_env_file():
            print("\n" + "=" * 60)
            
            # Test services
            test_choice = input("\nDo you want to test the services now? (y/n): ").lower().strip()
            if test_choice == 'y':
                test_services()
            
            # Show next steps
            show_next_steps()
        
    except KeyboardInterrupt:
        print("\n\n⚠️  Setup cancelled by user")
    except Exception as e:
        print(f"\n❌ Setup failed: {e}")

if __name__ == "__main__":
    main()