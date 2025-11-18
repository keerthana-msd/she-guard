import re

def validate_email(email):
    """Validate email address format."""
    email_regex = r'^[\w\.-]+@[\w\.-]+\.\w+$'
    return re.match(email_regex, email) is not None

def validate_password(password, min_length=8):
    """
    Validate password strength: 
    At least min_length, one uppercase, one lowercase, one digit, and one special char.
    """
    if len(password) < min_length:
        return False
    if not re.search(r'[A-Z]', password):
        return False
    if not re.search(r'[a-z]', password):
        return False
    if not re.search(r'\d', password):
        return False
    if not re.search(r'[\W_]', password):  # Special character
        return False
    return True

def validate_phone(phone):
    """Basic international phone number validation (can be customized)."""
    phone_regex = r'^\+?\d{10,15}$'
    return re.match(phone_regex, phone) is not None

def validate_username(username, min_length=3, max_length=20):
    """Alphanumeric usernames, length constraints."""
    if not username:
        return False
    if not (min_length <= len(username) <= max_length):
        return False
    return re.match(r'^[a-zA-Z0-9_]+$', username) is not None

# backend/utils/validators.py

def validate_message_text(text):
    return text is not None and isinstance(text, str) and len(text.strip()) > 0
