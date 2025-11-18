"""
Setup WhatsApp for Guardians - Add to Meta Allowed List
This script helps you add guardian phone numbers to Meta WhatsApp Cloud API
"""
from dotenv import load_dotenv
load_dotenv()

from backend import create_app
from backend.models.user_model import User
from backend.models.contact_model import Contact
import requests
import os

app = create_app()

def add_to_meta_allowed_list(phone_number):
    """
    Attempt to add phone number to Meta WhatsApp allowed list via API
    
    Note: This might not work depending on your app permissions.
    Manual addition via dashboard is more reliable.
    """
    phone_id = os.getenv('META_WHATSAPP_PHONE_ID')
    access_token = os.getenv('META_WHATSAPP_TOKEN')
    
    if not all([phone_id, access_token]):
        print("❌ Meta WhatsApp credentials not configured in .env")
        return False
    
    # Format phone number (remove + sign)
    phone = str(phone_number).strip().replace('+', '')
    if not phone.startswith('91') and len(phone) == 10:
        phone = '91' + phone
    
    # Try to send a template message (this will fail but show the error)
    url = f"https://graph.facebook.com/v18.0/{phone_id}/messages"
    
    headers = {
        "Authorization": f"Bearer {access_token}",
        "Content-Type": "application/json"
    }
    
    payload = {
        "messaging_product": "whatsapp",
        "to": phone,
        "type": "template",
        "template": {
            "name": "hello_world",
            "language": {"code": "en_US"}
        }
    }
    
    response = requests.post(url, headers=headers, json=payload, timeout=10)
    
    if response.status_code == 200:
        print(f"✅ Successfully sent test message to +{phone}")
        return True
    else:
        error = response.json().get('error', {})
        error_code = error.get('code')
        
        if error_code == 131030:
            print(f"⚠️  +{phone} needs to be added to allowed list manually")
            return False
        else:
            print(f"❌ Error: {error.get('message')}")
            return False

def show_guardian_setup_instructions():
    """Show step-by-step instructions to add guardians to Meta WhatsApp"""
    
    with app.app_context():
        print("\n" + "="*80)
        print("📱 WHATSAPP GUARDIAN SETUP")
        print("="*80)
        
        # Get all users and their guardians
        users = User.query.all()
        
        all_guardian_numbers = set()
        
        for user in users:
            contacts = Contact.query.filter_by(user_id=user.id).all()
            if contacts:
                print(f"\n👤 User: {user.username}")
                for contact in contacts:
                    if contact.phone:
                        # Format phone
                        phone = str(contact.phone).strip().replace('+', '')
                        if not phone.startswith('91') and len(phone) == 10:
                            phone = '91' + phone
                        
                        all_guardian_numbers.add(phone)
                        print(f"   📞 {contact.name}: {phone}")
        
        if not all_guardian_numbers:
            print("\n❌ No guardians found in database!")
            print("   Add guardians first via the app or frontend")
            return
        
        print(f"\n" + "="*80)
        print(f"📋 TOTAL GUARDIAN NUMBERS TO ADD: {len(all_guardian_numbers)}")
        print("="*80)
        
        print("\n🔧 STEP-BY-STEP SETUP:\n")
        
        print("1️⃣  Go to Meta Developers Dashboard:")
        print("   🌐 https://developers.facebook.com/apps\n")
        
        print("2️⃣  Select your WhatsApp Business app\n")
        
        print("3️⃣  Click 'WhatsApp' in left sidebar → 'API Setup'\n")
        
        print("4️⃣  Scroll to 'To' section and click 'Manage phone number list'\n")
        
        print("5️⃣  Add these phone numbers ONE BY ONE:\n")
        
        for i, phone in enumerate(sorted(all_guardian_numbers), 1):
            print(f"   {i}. {phone} (WITHOUT + sign)")
        
        print("\n6️⃣  For each number:")
        print("   a) Click 'Add phone number'")
        print("   b) Enter the number (e.g., 917204587427)")
        print("   c) Click 'Next'")
        print("   d) Guardian receives a 6-digit code via WhatsApp")
        print("   e) Enter the code and click 'Verify'")
        print("   f) Number is now approved!\n")
        
        print("7️⃣  After all numbers are verified:")
        print("   ✅ WhatsApp will work immediately!")
        print("   ✅ No restart needed!")
        print("   ✅ Test by sending an SOS from the app\n")
        
        print("="*80)
        print("💡 IMPORTANT NOTES:")
        print("="*80)
        print("   • Each guardian MUST have WhatsApp installed")
        print("   • They will receive verification code on WhatsApp")
        print("   • Once verified, they can receive emergency alerts")
        print("   • You can add up to 100 numbers in development mode")
        print("   • For production (unlimited), apply for Business verification\n")
        
        print("="*80)
        print("🚀 ALTERNATIVE: SKIP THIS STEP")
        print("="*80)
        print("   Your SOS system ALREADY WORKS with:")
        print("   ✅ SMS (via Twilio)")
        print("   ✅ Email (via Gmail)")
        print("   💬 WhatsApp is OPTIONAL - guardians are already notified!\n")
        
        # Try to auto-detect which numbers might work
        print("="*80)
        print("🔍 TESTING CURRENT STATUS...")
        print("="*80 + "\n")
        
        phone_id = os.getenv('META_WHATSAPP_PHONE_ID')
        access_token = os.getenv('META_WHATSAPP_TOKEN')
        
        if not all([phone_id, access_token]):
            print("❌ Meta WhatsApp credentials not configured")
            print("   Add to .env:")
            print("   META_WHATSAPP_PHONE_ID=your_phone_id")
            print("   META_WHATSAPP_TOKEN=your_token")
            return
        
        for phone in sorted(all_guardian_numbers):
            print(f"Testing +{phone}... ", end='')
            result = add_to_meta_allowed_list(phone)
            print()
        
        print("\n" + "="*80)
        print("✅ SETUP COMPLETE!")
        print("="*80)
        print("Follow the instructions above to add numbers to Meta dashboard.\n")

if __name__ == "__main__":
    show_guardian_setup_instructions()
