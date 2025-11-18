"""
Quick SOS Debug Script
Run this to test if SOS is working correctly
"""
import sys
sys.path.insert(0, 'D:\\she-guard')

from backend import create_app
from backend.utils.database import db
from backend.models.user_model import User
from backend.models.contact_model import Contact

app = create_app()

with app.app_context():
    print("\n" + "="*60)
    print("SOS SYSTEM DEBUG")
    print("="*60)
    
    # Check users
    users = User.query.all()
    print(f"\n👥 Total Users: {len(users)}")
    for user in users:
        print(f"   - {user.username} ({user.email})")
    
    if not users:
        print("\n⚠️ NO USERS FOUND!")
        print("Please register a user first")
        exit()
    
    # Check first user's guardians
    test_user = users[0]
    print(f"\n🔍 Checking guardians for: {test_user.username}")
    
    guardians = Contact.query.filter_by(user_id=test_user.id).all()
    print(f"📞 Total Guardians: {len(guardians)}")
    
    if not guardians:
        print("\n❌ NO GUARDIANS FOUND!")
        print("Please add guardians before testing SOS")
        print("\nHow to add guardians:")
        print("1. Go to http://localhost:3000")
        print("2. Login")
        print("3. Click 'Guardians' in menu")
        print("4. Click 'Add Guardian'")
        print("5. Fill in: Name, Phone, Email")
        print("6. Click 'Save'")
        exit()
    
    print("\n" + "-"*60)
    for i, guardian in enumerate(guardians, 1):
        print(f"\nGuardian {i}:")
        print(f"  Name: {guardian.name}")
        print(f"  Phone: {guardian.phone}")
        print(f"  Email: {guardian.email}")
    print("-"*60)
    
    # Check service configuration
    print("\n📡 SERVICE CONFIGURATION:")
    print("-"*60)
    
    # Check SMS
    twilio_sid = app.config.get('TWILIO_ACCOUNT_SID')
    twilio_auth = app.config.get('TWILIO_AUTH_TOKEN')
    twilio_phone = app.config.get('TWILIO_PHONE_NUMBER')
    sms_configured = all([twilio_sid, twilio_auth, twilio_phone])
    
    print(f"📱 SMS (Twilio): {'✅ CONFIGURED' if sms_configured else '❌ NOT CONFIGURED'}")
    if sms_configured:
        print(f"   Account SID: {twilio_sid[:10]}...")
        print(f"   Phone: {twilio_phone}")
    
    # Check Email
    email_user = app.config.get('EMAIL_USER')
    email_pass = app.config.get('EMAIL_PASSWORD')
    email_configured = all([email_user, email_pass])
    
    print(f"\n📧 Email (Gmail): {'✅ CONFIGURED' if email_configured else '❌ NOT CONFIGURED'}")
    if email_configured:
        print(f"   Email: {email_user}")
        print(f"   Password: {'*' * len(email_pass)}")
    
    # Check WhatsApp
    meta_phone_id = app.config.get('META_WHATSAPP_PHONE_ID')
    meta_token = app.config.get('META_WHATSAPP_TOKEN')
    whatsapp_configured = all([meta_phone_id, meta_token])
    
    print(f"\n💬 WhatsApp (Meta): {'✅ CONFIGURED' if whatsapp_configured else '❌ NOT CONFIGURED'}")
    if whatsapp_configured:
        print(f"   Phone ID: {meta_phone_id}")
        print(f"   Token: {meta_token[:20]}...")
    
    print("-"*60)
    
    # Test SOS sending
    print("\n🧪 TESTING SOS SEND...")
    print("-"*60)
    
    if not sms_configured and not email_configured and not whatsapp_configured:
        print("\n❌ NO SERVICES CONFIGURED!")
        print("\nPlease configure at least one service in .env file:")
        print("\n# For SMS:")
        print("TWILIO_ACCOUNT_SID=ACxxxxx")
        print("TWILIO_AUTH_TOKEN=xxxxx")
        print("TWILIO_PHONE_NUMBER=+1xxxxx")
        print("\n# For Email:")
        print("EMAIL_USER=your@gmail.com")
        print("EMAIL_PASSWORD=your_app_password")
        print("\n# For WhatsApp:")
        print("META_WHATSAPP_PHONE_ID=xxxxx")
        print("META_WHATSAPP_TOKEN=EAAxxxxx")
        exit()
    
    # Simulate SOS send
    print("\nSimulating SOS send to all guardians...")
    print("(Check backend console when you click SOS in app)")
    
    for guardian in guardians:
        print(f"\nWould send to {guardian.name}:")
        if guardian.phone and sms_configured:
            print(f"  ✅ SMS to {guardian.phone}")
        elif guardian.phone:
            print(f"  ⚠️ SMS to {guardian.phone} (NOT CONFIGURED)")
        
        if guardian.email and email_configured:
            print(f"  ✅ Email to {guardian.email}")
        elif guardian.email:
            print(f"  ⚠️ Email to {guardian.email} (NOT CONFIGURED)")
        
        if guardian.phone and whatsapp_configured:
            print(f"  ✅ WhatsApp to {guardian.phone}")
        elif guardian.phone:
            print(f"  ⚠️ WhatsApp to {guardian.phone} (NOT CONFIGURED)")
    
    print("\n" + "="*60)
    print("\n💡 NEXT STEPS:")
    print("-"*60)
    print("1. Make sure backend is running: python run.py")
    print("2. Make sure frontend is running: cd frontend && npm start")
    print("3. Open app: http://localhost:3000")
    print("4. Login with your account")
    print("5. Go to SOS page")
    print("6. Click SOS button")
    print("7. Check backend console for detailed logs")
    print("8. Check browser console (F12) for errors")
    print("="*60 + "\n")
