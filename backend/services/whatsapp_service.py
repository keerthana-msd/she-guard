"""
WhatsApp messaging service for emergency alerts
Supports both Twilio and FREE alternatives (Meta Cloud API, WAHA, CallMeBot)
"""
from flask import current_app
import requests

# Import free WhatsApp methods
try:
    from backend.services.whatsapp_free_service import send_whatsapp_free, is_whatsapp_free_enabled
except ImportError:
    # Fallback if free service not available
    def send_whatsapp_free(*args, **kwargs):
        return {"success": False, "method": None, "error": "Free service not available"}
    def is_whatsapp_free_enabled():
        return False

def send_whatsapp(phone_number, message, location_link=None):
    """
    Send WhatsApp message using Twilio OR FREE alternatives
    
    Priority order (UPDATED for flexibility):
    1. Twilio WhatsApp (works with any number in sandbox - RECOMMENDED for dev)
    2. FREE methods (Meta Cloud API - requires number approval)
    
    Args:
        phone_number: Guardian's phone number (e.g., +919876543210)
        message: Emergency message text
        location_link: Google Maps link to user's location
    
    Returns:
        bool: True if message sent successfully, False otherwise
    """
    print(f"\n{'='*60}")
    print(f"📱 SENDING WHATSAPP TO: {phone_number}")
    print(f"{'='*60}")
    
    # PRIORITY 1: Try Twilio WhatsApp first (more flexible - any sandbox number works)
    account_sid = current_app.config.get('TWILIO_ACCOUNT_SID')
    auth_token = current_app.config.get('TWILIO_AUTH_TOKEN')
    
    if all([account_sid, auth_token]):
        print("📱 Attempting Twilio WhatsApp (flexible - works with sandbox numbers)...")
        twilio_result = send_whatsapp_twilio(phone_number, message, location_link)
        if twilio_result:
            print(f"✅ WHATSAPP SENT via Twilio")
            print(f"{'='*60}\n")
            return True
        else:
            print(f"⚠️ Twilio WhatsApp failed, trying free methods...")
    
    # PRIORITY 2: Try FREE methods (requires pre-approved numbers)
    if is_whatsapp_free_enabled():
        print("📱 Attempting FREE WhatsApp methods...")
        result = send_whatsapp_free(phone_number, message, location_link)
        if result['success']:
            print(f"✅ WHATSAPP SENT via {result['method']} (FREE)")
            print(f"{'='*60}\n")
            return True
        else:
            print(f"❌ Free methods failed: {result['error']}")
    else:
        print("⚠️ No free WhatsApp methods configured")
    
    print(f"❌ All WhatsApp methods failed")
    print(f"{'='*60}\n")
    return False


def send_whatsapp_twilio(phone_number, message, location_link=None):
    """
    Send WhatsApp message using Twilio WhatsApp API
    
    Args:
        phone_number: Guardian's phone number (e.g., +919876543210)
        message: Emergency message text
        location_link: Google Maps link to user's location
    
    Returns:
        bool: True if message sent successfully, False otherwise
    """
    try:
        # Format phone number
        phone_number = str(phone_number).strip()
        if not phone_number.startswith('+'):
            if len(phone_number) == 10:
                phone_number = '+91' + phone_number
        
        print(f"📱 Sending WhatsApp to: {phone_number}")
        
        # Get Twilio credentials
        from twilio.rest import Client
        account_sid = current_app.config.get('TWILIO_ACCOUNT_SID')
        auth_token = current_app.config.get('TWILIO_AUTH_TOKEN')
        
        # Twilio WhatsApp number format: whatsapp:+14155238886 (Twilio Sandbox)
        # For production: Use your own WhatsApp Business number
        whatsapp_from = current_app.config.get('TWILIO_WHATSAPP_NUMBER', 'whatsapp:+14155238886')
        
        if not all([account_sid, auth_token]):
            print("⚠️ Twilio credentials not configured for WhatsApp")
            return False
        
        # Create WhatsApp message
        client = Client(account_sid, auth_token)
        
        # Build message with location
        whatsapp_body = f"""🚨 *EMERGENCY ALERT - SheGuard*

{message}"""
        
        if location_link:
            whatsapp_body += f"""

📍 *Live Location:*
{location_link}

🗺️ Tap the link to see exact location on Google Maps.
"""
        
        whatsapp_body += """

⚠️ This is an automated emergency alert. Please respond immediately or contact emergency services.

_Powered by SheGuard Safety System_"""
        
        # Send WhatsApp message
        whatsapp_message = client.messages.create(
            from_=whatsapp_from,
            body=whatsapp_body,
            to=f'whatsapp:{phone_number}'
        )
        
        print(f"✅ WhatsApp sent successfully!")
        print(f"   Message SID: {whatsapp_message.sid}")
        print(f"   Status: {whatsapp_message.status}")
        print(f"   To: whatsapp:{phone_number}")
        
        return True
        
    except Exception as e:
        error_msg = str(e)
        print(f"❌ WhatsApp send failed: {error_msg}")
        
        # Check for specific errors
        if "not a valid WhatsApp number" in error_msg:
            print("   → Guardian's number is not registered on WhatsApp")
        elif "sandbox" in error_msg.lower():
            print("   → WhatsApp Sandbox: Guardian must join sandbox first")
            print("   → Send 'join <sandbox-keyword>' to whatsapp:+14155238886")
        elif "unverified" in error_msg.lower():
            print("   → For Twilio trial: Verify number or upgrade account")
        else:
            print(f"   → Error details: {error_msg}")
        
        return False

def send_whatsapp_with_media(phone_number, message, media_url=None, location_link=None):
    """
    Send WhatsApp message with optional media (image/map screenshot)
    
    Args:
        phone_number: Guardian's phone number
        message: Emergency message text
        media_url: URL to image/media to send
        location_link: Google Maps link
    
    Returns:
        bool: True if sent successfully
    """
    try:
        phone_number = str(phone_number).strip()
        if not phone_number.startswith('+'):
            if len(phone_number) == 10:
                phone_number = '+91' + phone_number
        
        from twilio.rest import Client
        account_sid = current_app.config.get('TWILIO_ACCOUNT_SID')
        auth_token = current_app.config.get('TWILIO_AUTH_TOKEN')
        whatsapp_from = current_app.config.get('TWILIO_WHATSAPP_NUMBER', 'whatsapp:+14155238886')
        
        if not all([account_sid, auth_token]):
            return False
        
        client = Client(account_sid, auth_token)
        
        # Build message
        whatsapp_body = f"""🚨 *EMERGENCY ALERT*

{message}"""
        
        if location_link:
            whatsapp_body += f"""

📍 Location: {location_link}"""
        
        # Send with media if provided
        params = {
            'from_': whatsapp_from,
            'body': whatsapp_body,
            'to': f'whatsapp:{phone_number}'
        }
        
        if media_url:
            params['media_url'] = [media_url]
        
        whatsapp_message = client.messages.create(**params)
        
        print(f"✅ WhatsApp with media sent to {phone_number}")
        return True
        
    except Exception as e:
        print(f"❌ WhatsApp with media failed: {e}")
        return False

def check_whatsapp_status(message_sid):
    """
    Check delivery status of a WhatsApp message
    
    Args:
        message_sid: Twilio message SID
    
    Returns:
        str: Message status (queued, sent, delivered, read, failed)
    """
    try:
        from twilio.rest import Client
        account_sid = current_app.config.get('TWILIO_ACCOUNT_SID')
        auth_token = current_app.config.get('TWILIO_AUTH_TOKEN')
        
        if not all([account_sid, auth_token]):
            return 'unknown'
        
        client = Client(account_sid, auth_token)
        message = client.messages(message_sid).fetch()
        
        return message.status
        
    except Exception as e:
        print(f"Error checking WhatsApp status: {e}")
        return 'error'

def is_whatsapp_enabled():
    """
    Check if WhatsApp messaging is properly configured
    (Either FREE methods or Twilio)
    
    Returns:
        bool: True if WhatsApp can be used
    """
    # Prioritize Twilio for flexibility (works with any number in sandbox)
    account_sid = current_app.config.get('TWILIO_ACCOUNT_SID')
    auth_token = current_app.config.get('TWILIO_AUTH_TOKEN')
    
    if all([account_sid, auth_token]):
        print("✅ WhatsApp enabled via Twilio (flexible - works with any sandbox number)")
        return True
    
    # Check if FREE methods available (requires pre-approval)
    if is_whatsapp_free_enabled():
        print("✅ WhatsApp enabled via Meta Cloud API (requires number approval)")
        return True
    
    print("❌ WhatsApp not configured")
    return False

def get_whatsapp_sandbox_instructions():
    """
    Get instructions for WhatsApp setup
    
    Returns:
        str: Instructions text
    """
    return """
📱 WhatsApp Setup Options:

=== FREE METHODS (NO TWILIO) ===

1. Meta Cloud API (RECOMMENDED)
   - FREE up to 1000 messages/month
   - Most reliable
   - See: WHATSAPP_FREE_SETUP.md

2. WAHA (Self-hosted)
   - 100% FREE, unlimited
   - Needs Docker
   - See: WHATSAPP_FREE_SETUP.md

3. CallMeBot
   - FREE, simple
   - Guardians must register
   - See: WHATSAPP_FREE_SETUP.md

=== TWILIO SANDBOX (Alternative) ===

1. Save this number in your phone: +1 415 523 8886
2. Send a WhatsApp message to that number with text:
   "join <your-sandbox-keyword>"
   
   (Find your sandbox keyword in Twilio Console → Messaging → Try it out → WhatsApp)

3. You'll receive a confirmation message
4. Now you can receive SOS alerts via WhatsApp!

For Production:
- Apply for WhatsApp Business API access
- Get your own WhatsApp Business number
- No sandbox limitations

Complete guide: WHATSAPP_FREE_SETUP.md
"""
