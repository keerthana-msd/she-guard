""" 
Test real SOS notifications - SMS, Email, WhatsApp
This will actually send messages to guardians
"""
import sys
import os

# Load environment FIRST
from dotenv import load_dotenv
load_dotenv()

# Add backend to path
sys.path.insert(0, os.path.join(os.path.dirname(__file__), 'backend'))

from flask import Flask
from backend.models.user_model import User
from backend.models.contact_model import Contact
from backend.services.sms_service import send_sms
from backend.services.email_service import send_email
from backend.services.whatsapp_service import send_whatsapp, is_whatsapp_enabled
from backend.utils.database import db
from backend.config import Config

# Create Flask app
app = Flask(__name__)
app.config.from_object(Config)

# Initialize database
db.init_app(app)

def test_notifications():
    """Test sending real notifications to guardians"""
    with app.app_context():
        print("\n" + "="*80)
        print("🚨 TESTING REAL SOS NOTIFICATIONS")
        print("="*80)
        
        # Get all users with contacts
        users = User.query.all()
        
        if not users:
            print("\n❌ No users found in database!")
            return
        
        print(f"\n📋 Found {len(users)} users")
        
        for user in users:
            contacts = Contact.query.filter_by(user_id=user.id).all()
            
            if not contacts:
                print(f"\n⚠️ User {user.username} has no guardians - skipping")
                continue
            
            print(f"\n{'='*80}")
            print(f"👤 USER: {user.username} ({user.email})")
            print(f"{'='*80}")
            print(f"Guardians: {len(contacts)}")
            
            # Test message
            test_message = f"""🚨 EMERGENCY ALERT!

{user.username} needs immediate help!

Time: Just now
Location: Test Location (123 Main St)

This is a TEST notification from SheGuard.

Please respond immediately!"""

            test_location = "https://maps.google.com/maps?q=12.9716,77.5946"
            
            # Test each guardian
            for contact in contacts:
                print(f"\n{'-'*80}")
                print(f"📞 Testing notifications for: {contact.name}")
                print(f"{'-'*80}")
                
                success_count = 0
                total_count = 0
                
                # Test SMS
                if contact.phone:
                    print(f"\n📱 Testing SMS to {contact.phone}...")
                    total_count += 1
                    try:
                        sms_result = send_sms(contact.phone, test_message)
                        if sms_result:
                            print(f"   ✅ SMS sent successfully!")
                            success_count += 1
                        else:
                            print(f"   ❌ SMS failed")
                    except Exception as e:
                        print(f"   ❌ SMS error: {e}")
                
                # Test Email
                if hasattr(contact, 'email') and contact.email:
                    print(f"\n📧 Testing Email to {contact.email}...")
                    total_count += 1
                    try:
                        email_result = send_email(
                            contact.email,
                            f"URGENT: {user.username} needs help!",
                            test_message,
                            test_location
                        )
                        if email_result:
                            print(f"   ✅ Email sent successfully!")
                            success_count += 1
                        else:
                            print(f"   ❌ Email failed")
                    except Exception as e:
                        print(f"   ❌ Email error: {e}")
                
                # Test WhatsApp
                if contact.phone and is_whatsapp_enabled():
                    print(f"\n💬 Testing WhatsApp to {contact.phone}...")
                    total_count += 1
                    try:
                        whatsapp_result = send_whatsapp(
                            contact.phone,
                            test_message,
                            test_location
                        )
                        if whatsapp_result:
                            print(f"   ✅ WhatsApp sent successfully!")
                            success_count += 1
                        else:
                            print(f"   ❌ WhatsApp failed")
                    except Exception as e:
                        print(f"   ❌ WhatsApp error: {e}")
                
                print(f"\n📊 Results for {contact.name}:")
                print(f"   Total channels: {total_count}")
                print(f"   Successful: {success_count}")
                print(f"   Failed: {total_count - success_count}")
        
        print("\n" + "="*80)
        print("✅ TESTING COMPLETE")
        print("="*80)
        
        # Show configuration status
        print("\n📋 SERVICE CONFIGURATION STATUS:")
        print(f"   Twilio SMS: {'✅ Configured' if app.config.get('TWILIO_ACCOUNT_SID') else '❌ Not configured'}")
        print(f"   Email (SMTP): {'✅ Configured' if app.config.get('EMAIL_USER') else '❌ Not configured'}")
        print(f"   WhatsApp (Meta): {'✅ Configured' if app.config.get('META_WHATSAPP_PHONE_ID') else '❌ Not configured'}")
        print(f"   WhatsApp (Twilio): {'✅ Configured' if app.config.get('TWILIO_ACCOUNT_SID') else '❌ Not configured'}")
        
        print("\n💡 TIPS:")
        print("   - If SMS failed: Check Twilio account balance and verified numbers")
        print("   - If Email failed: Verify EMAIL_USER and EMAIL_PASSWORD in .env")
        print("   - If WhatsApp failed: Check META_WHATSAPP_PHONE_ID and TOKEN in .env")
        print("   - For Twilio trial: All numbers must be verified in console")
        print("\n")

if __name__ == "__main__":
    test_notifications()
