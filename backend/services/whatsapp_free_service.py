"""
Free WhatsApp messaging service (No Twilio required)
Uses alternative methods to send WhatsApp messages
"""
import requests
import json
from flask import current_app

# ============================================================================
# METHOD 1: WhatsApp Business Cloud API (META/Facebook) - FREE
# ============================================================================

def send_whatsapp_meta(phone_number, message, location_link=None):
    """
    Send WhatsApp using Meta's Cloud API (FREE)
    
    Setup:
    1. Go to https://developers.facebook.com/
    2. Create app → Business → WhatsApp
    3. Get Phone Number ID and Access Token
    
    Required .env variables:
    - META_WHATSAPP_PHONE_ID=your_phone_number_id
    - META_WHATSAPP_TOKEN=your_access_token
    
    Args:
        phone_number: Guardian's WhatsApp number (e.g., 919876543210)
        message: Emergency message text
        location_link: Google Maps link
    
    Returns:
        bool: True if sent successfully
    """
    try:
        phone_id = current_app.config.get('META_WHATSAPP_PHONE_ID')
        access_token = current_app.config.get('META_WHATSAPP_TOKEN')
        
        if not all([phone_id, access_token]):
            print("⚠️ Meta WhatsApp not configured")
            return False
        
        # Format phone number (remove + sign)
        phone_number = str(phone_number).strip().replace('+', '')
        if not phone_number.startswith('91') and len(phone_number) == 10:
            phone_number = '91' + phone_number
        
        print(f"📱 Sending WhatsApp via Meta to: +{phone_number}")
        
        # Build message body
        whatsapp_body = f"🚨 *EMERGENCY ALERT - SheGuard*\n\n{message}"
        if location_link:
            whatsapp_body += f"\n\n📍 *Location:* {location_link}"
        whatsapp_body += "\n\n⚠️ Please respond immediately!"
        
        # Meta WhatsApp API endpoint
        url = f"https://graph.facebook.com/v18.0/{phone_id}/messages"
        
        headers = {
            "Authorization": f"Bearer {access_token}",
            "Content-Type": "application/json"
        }
        
        payload = {
            "messaging_product": "whatsapp",
            "to": phone_number,
            "type": "text",
            "text": {
                "body": whatsapp_body
            }
        }
        
        response = requests.post(url, headers=headers, json=payload, timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            print(f"✅ WhatsApp sent via Meta!")
            print(f"   Message ID: {result.get('messages', [{}])[0].get('id')}")
            print(f"   To: +{phone_number}")
            return True
        else:
            error_data = response.json() if response.headers.get('content-type') == 'application/json' else {}
            error_code = error_data.get('error', {}).get('code')
            error_msg = error_data.get('error', {}).get('message', 'Unknown error')
            
            print(f"❌ Meta WhatsApp failed: {response.status_code}")
            print(f"   Error Code: {error_code}")
            print(f"   Error Message: {error_msg}")
            
            # Specific error handling
            if error_code == 131030:
                print(f"\n   ⚠️ SOLUTION: Add +{phone_number} to Meta Dashboard allowed list")
                print(f"   📝 Steps:")
                print(f"      1. Go to: https://developers.facebook.com/apps")
                print(f"      2. Select your app → WhatsApp → API Setup")
                print(f"      3. Click 'Manage phone number list'")
                print(f"      4. Add number: {phone_number} (without + sign)")
                print(f"      5. Guardian will receive verification code")
                print(f"      6. After verification, WhatsApp will work!\n")
            elif error_code == 131031:
                print(f"   ⚠️ This number is not on WhatsApp")
            elif 'access token' in error_msg.lower():
                print(f"   ⚠️ Check your META_WHATSAPP_TOKEN in .env file")
            
            return False
            
    except Exception as e:
        print(f"❌ Meta WhatsApp error: {e}")
        return False


# ============================================================================
# METHOD 2: CallMeBot API (FREE, No Registration)
# ============================================================================

def send_whatsapp_callmebot(phone_number, message):
    """
    Send WhatsApp using CallMeBot (FREE, Simple)
    
    Setup:
    1. Guardian sends "I allow callmebot to send me messages" to +34 644 34 71 49
    2. They receive an API key
    3. Save that API key for each guardian
    
    Limitations:
    - Each guardian needs their own API key
    - Guardian must register first
    - Message length limited
    
    Args:
        phone_number: Guardian's phone (with country code)
        message: Message text
    
    Returns:
        bool: True if sent
    """
    try:
        # This requires guardian-specific API keys
        # For demo, we'll show the concept
        
        # You'd store API keys per guardian in database
        api_key = current_app.config.get(f'CALLMEBOT_KEY_{phone_number}')
        
        if not api_key:
            print("⚠️ CallMeBot: Guardian hasn't registered yet")
            return False
        
        # Format phone number
        phone = str(phone_number).strip().replace('+', '')
        
        url = "https://api.callmebot.com/whatsapp.php"
        params = {
            'phone': phone,
            'text': message[:1000],  # Max 1000 chars
            'apikey': api_key
        }
        
        response = requests.get(url, params=params, timeout=10)
        
        if response.status_code == 200:
            print(f"✅ WhatsApp sent via CallMeBot to +{phone}")
            return True
        else:
            print(f"❌ CallMeBot failed: {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ CallMeBot error: {e}")
        return False


# ============================================================================
# METHOD 3: WA.ME Link (No API, Just Opens WhatsApp)
# ============================================================================

def generate_whatsapp_link(phone_number, message):
    """
    Generate wa.me link that opens WhatsApp with pre-filled message
    
    This doesn't send automatically but opens WhatsApp for user to send.
    Good for manual SOS button - click opens WhatsApp with emergency message.
    
    Args:
        phone_number: Guardian's phone
        message: Pre-filled message
    
    Returns:
        str: wa.me link
    """
    # Format phone number
    phone = str(phone_number).strip().replace('+', '').replace(' ', '')
    if not phone.startswith('91') and len(phone) == 10:
        phone = '91' + phone
    
    # URL encode message
    import urllib.parse
    encoded_msg = urllib.parse.quote(message)
    
    link = f"https://wa.me/{phone}?text={encoded_msg}"
    
    return link


# ============================================================================
# METHOD 4: Using WhatsApp Web Automation (Advanced)
# ============================================================================

def send_whatsapp_selenium(phone_number, message):
    """
    Send WhatsApp using browser automation (Selenium/Playwright)
    
    Requires:
    - selenium or playwright library
    - WhatsApp Web logged in
    - Browser running in background
    
    NOT RECOMMENDED for production (too complex, unreliable)
    Better for personal use only
    
    This is just a placeholder - implementation would be complex
    """
    print("⚠️ Selenium method not implemented (too complex for production)")
    return False


# ============================================================================
# METHOD 5: WAHA (WhatsApp HTTP API) - Self-hosted
# ============================================================================

def send_whatsapp_waha(phone_number, message, location_link=None):
    """
    Send WhatsApp using WAHA (WhatsApp HTTP API)
    
    Setup:
    1. Install Docker
    2. Run: docker run -it -p 3000:3000 devlikeapro/waha
    3. Scan QR code with WhatsApp
    4. Use HTTP API
    
    FREE but requires:
    - Your own server/computer running Docker
    - WhatsApp account dedicated to bot
    
    .env variables:
    - WAHA_URL=http://localhost:3000
    - WAHA_SESSION=default
    
    Args:
        phone_number: Guardian's phone
        message: Message text
        location_link: Map link
    
    Returns:
        bool: True if sent
    """
    try:
        waha_url = current_app.config.get('WAHA_URL', 'http://localhost:3000')
        session = current_app.config.get('WAHA_SESSION', 'default')
        
        # Format phone number for WhatsApp (with @c.us suffix)
        phone = str(phone_number).strip().replace('+', '')
        if not phone.startswith('91') and len(phone) == 10:
            phone = '91' + phone
        
        chat_id = f"{phone}@c.us"
        
        print(f"📱 Sending WhatsApp via WAHA to: {chat_id}")
        
        # Build message
        whatsapp_body = f"🚨 *EMERGENCY ALERT*\n\n{message}"
        if location_link:
            whatsapp_body += f"\n\n📍 Location: {location_link}"
        
        url = f"{waha_url}/api/sendText"
        
        payload = {
            "session": session,
            "chatId": chat_id,
            "text": whatsapp_body
        }
        
        response = requests.post(url, json=payload, timeout=10)
        
        if response.status_code == 200 or response.status_code == 201:
            print(f"✅ WhatsApp sent via WAHA!")
            return True
        else:
            print(f"❌ WAHA failed: {response.status_code} - {response.text}")
            return False
            
    except Exception as e:
        print(f"❌ WAHA error: {e}")
        return False


# ============================================================================
# UNIFIED SENDER - Tries multiple methods
# ============================================================================

def send_whatsapp_free(phone_number, message, location_link=None):
    """
    Try to send WhatsApp using available free methods
    
    Order of attempts:
    1. Meta Cloud API (best for production)
    2. WAHA (self-hosted)
    3. CallMeBot (simple but limited)
    
    Args:
        phone_number: Guardian's phone
        message: Emergency message
        location_link: Map link
    
    Returns:
        dict: {success: bool, method: str, error: str}
    """
    print(f"\n📱 Attempting to send WhatsApp to {phone_number}...")
    
    # Try Method 1: Meta Cloud API
    if current_app.config.get('META_WHATSAPP_PHONE_ID'):
        print("Trying Meta Cloud API...")
        if send_whatsapp_meta(phone_number, message, location_link):
            return {"success": True, "method": "Meta Cloud API", "error": None}
    
    # Try Method 2: WAHA
    if current_app.config.get('WAHA_URL'):
        print("Trying WAHA...")
        if send_whatsapp_waha(phone_number, message, location_link):
            return {"success": True, "method": "WAHA", "error": None}
    
    # Try Method 3: CallMeBot
    if current_app.config.get(f'CALLMEBOT_KEY_{phone_number}'):
        print("Trying CallMeBot...")
        if send_whatsapp_callmebot(phone_number, message):
            return {"success": True, "method": "CallMeBot", "error": None}
    
    # All methods failed or not configured
    error_msg = "No WhatsApp method configured. See WHATSAPP_FREE_SETUP.md"
    print(f"❌ {error_msg}")
    
    return {"success": False, "method": None, "error": error_msg}


def is_whatsapp_free_enabled():
    """
    Check if any free WhatsApp method is configured
    
    Returns:
        bool: True if at least one method is available
    """
    methods = [
        current_app.config.get('META_WHATSAPP_PHONE_ID'),  # Meta
        current_app.config.get('WAHA_URL'),  # WAHA
    ]
    
    return any(methods)


def get_whatsapp_setup_instructions():
    """
    Get setup instructions for free WhatsApp methods
    
    Returns:
        str: Instructions text
    """
    return """
📱 FREE WhatsApp Setup Options:

METHOD 1: Meta Cloud API (RECOMMENDED)
- FREE forever for up to 1000 conversations/month
- Professional and reliable
- Setup: 15 minutes
- See: WHATSAPP_FREE_SETUP.md → Meta Cloud API

METHOD 2: WAHA (Self-hosted)
- 100% FREE, unlimited messages
- Requires Docker + server/computer
- Setup: 10 minutes
- See: WHATSAPP_FREE_SETUP.md → WAHA

METHOD 3: CallMeBot
- FREE, very simple
- Each guardian must register first
- Limited message length
- See: WHATSAPP_FREE_SETUP.md → CallMeBot

Choose the method that works best for you!
Complete setup guide: WHATSAPP_FREE_SETUP.md
"""
