from typing import Optional
from datetime import datetime

def generate_sos_message(
    *,
    user_name: str,
    app_name: str,
    timestamp: str,
    location_text: Optional[str],
    latitude: Optional[float],
    longitude: Optional[float],
    phone_number: Optional[str],
    extra_note: Optional[str] = None,
) -> str:
    """
    Build an urgent, clear SOS alert message suitable for SMS and email.
    """
    # Format timestamp better
    if timestamp == "now" or not timestamp:
        timestamp = datetime.now().strftime("%Y-%m-%d %H:%M:%S")
    
    # Location formatting
    if location_text and latitude and longitude:
        location_info = f"{location_text} (GPS: {latitude:.6f}, {longitude:.6f})"
        maps_link = f"https://maps.google.com/maps?q={latitude},{longitude}"
    elif latitude and longitude:
        location_info = f"GPS Coordinates: {latitude:.6f}, {longitude:.6f}"
        maps_link = f"https://maps.google.com/maps?q={latitude},{longitude}"
    elif location_text:
        location_info = location_text
        maps_link = None
    else:
        location_info = "Location unavailable"
        maps_link = None
    
    # Build urgent message
    message_parts = [
        f"EMERGENCY SOS ALERT",
        f"{user_name} needs IMMEDIATE HELP!",
        f"Time: {timestamp}",
        f"Location: {location_info}"
    ]
    
    if maps_link:
        message_parts.append(f"Map: {maps_link}")
    
    if phone_number:
        message_parts.append(f"Contact: {phone_number}")
    
    if extra_note:
        message_parts.append(f"Details: {extra_note}")
    
    message_parts.extend([
        "Please respond IMMEDIATELY or call emergency services!",
        f"- Sent by {app_name} Safety System"
    ])
    
    return "\n".join(message_parts)

def generate_sms_message(
    *,
    user_name: str,
    app_name: str,
    timestamp: str,
    location_text: Optional[str],
    latitude: Optional[float],
    longitude: Optional[float],
    phone_number: Optional[str],
    extra_note: Optional[str] = None,
) -> str:
    """
    Generate SMS with live location link for guardians
    """
    if timestamp == "now" or not timestamp:
        timestamp = datetime.now().strftime("%H:%M")
    
    # Create live location message
    if latitude and longitude:
        maps_link = f"https://maps.google.com/maps?q={latitude},{longitude}"
        location_info = f"{location_text or 'Current Location'}"
        
        # SMS with live location
        sms_message = f"EMERGENCY: {user_name} needs help!\nTime: {timestamp}\nLocation: {location_info}\nLIVE LOCATION: {maps_link}\nRESPOND NOW!"
    else:
        # Fallback without coordinates
        sms_message = f"EMERGENCY: {user_name} needs help!\nTime: {timestamp}\nLocation: {location_text or 'Unknown'}\nRESPOND NOW!"
    
    return sms_message
