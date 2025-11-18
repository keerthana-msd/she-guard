"""Quick test to send actual notifications NOW"""
from dotenv import load_dotenv
load_dotenv()

from backend import create_app
from backend.models.user_model import User
from backend.models.contact_model import Contact

app = create_app()

with app.app_context():
    # Get a user with contacts
    user = User.query.filter_by(username='pavithra').first()
    if not user:
        print("User 'pavithra' not found")
        exit()
    
    contacts = Contact.query.filter_by(user_id=user.id).all()
    if not contacts:
        print(f"No guardians for {user.username}")
        exit()
    
    print(f"\n🚨 SENDING TEST SOS FROM: {user.username}")
    print(f"Guardians: {len(contacts)}")
    
    test_msg = f"""🚨 EMERGENCY ALERT!

{user.username} needs immediate help!

Time: NOW
Location: Test Location

This is a TEST from SheGuard. 

Please respond!"""
    
    location_link = "https://maps.google.com/maps?q=12.9716,77.5946"
    
    from backend.services.sms_service import send_sms
    from backend.services.email_service import send_email
    from backend.services.whatsapp_service import send_whatsapp
    
    for contact in contacts:
        print(f"\n{'='*60}")
        print(f"📞 {contact.name} - {contact.phone}")
        print(f"{'='*60}")
        
        # Send SMS
        if contact.phone:
            print(f"\n📱 Sending SMS...")
            try:
                result = send_sms(contact.phone, test_msg)
                print(f"Result: {'✅ SUCCESS' if result else '❌ FAILED'}")
            except Exception as e:
                print(f"Error: {e}")
        
        # Send Email
        if hasattr(contact, 'email') and contact.email:
            print(f"\n📧 Sending Email...")
            try:
                result = send_email(
                    contact.email,
                    f"URGENT: {user.username} needs help!",
                    test_msg,
                    location_link
                )
                print(f"Result: {'✅ SUCCESS' if result else '❌ FAILED'}")
            except Exception as e:
                print(f"Error: {e}")
        
        # Send WhatsApp
        print(f"\n💬 Sending WhatsApp...")
        try:
            result = send_whatsapp(contact.phone, test_msg, location_link)
            print(f"Result: {'✅ SUCCESS' if result else '❌ FAILED'}")
        except Exception as e:
            print(f"Error: {e}")
    
    print(f"\n{'='*60}")
    print("✅ TEST COMPLETE")
    print(f"{'='*60}\n")
