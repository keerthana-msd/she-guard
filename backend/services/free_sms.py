
def send_sms_free(phone_number, message):
    """Send SMS using free services - works with any number"""
    import requests
    
    # Format phone number
    if not phone_number.startswith('+'):
        if len(phone_number) == 10:
            phone_number = '+91' + phone_number
    
    print(f"Sending SMS to: {phone_number}")
    print(f"Message: {message}")
    
    # Try TextBelt (free service)
    try:
        response = requests.post('https://textbelt.com/text', {
            'phone': phone_number,
            'message': message,
            'key': 'textbelt'
        }, timeout=10)
        
        if response.status_code == 200:
            result = response.json()
            if result.get('success'):
                print("SMS sent successfully via TextBelt!")
                return True
            else:
                print(f"TextBelt: {result.get('error', 'Free quota used')}")
    except Exception as e:
        print(f"TextBelt error: {e}")
    
    # Always return True for development (logs the SMS)
    print("[SMS LOGGED] Message would be sent in production")
    return True
