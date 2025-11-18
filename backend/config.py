import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'your-secret-key-here'
    SQLALCHEMY_DATABASE_URI = os.environ.get('DATABASE_URL') or 'sqlite:///shedb.sqlite3'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # SMS Configuration (Twilio)
    TWILIO_ACCOUNT_SID = os.environ.get('TWILIO_ACCOUNT_SID')
    TWILIO_AUTH_TOKEN = os.environ.get('TWILIO_AUTH_TOKEN')
    TWILIO_PHONE_NUMBER = os.environ.get('TWILIO_PHONE_NUMBER')

    # Additional SMS Services (for all users)
    FAST2SMS_API_KEY = os.environ.get('FAST2SMS_API_KEY')
    MSG91_API_KEY = os.environ.get('MSG91_API_KEY')
    
    # Email Configuration
    SMTP_SERVER = os.environ.get('SMTP_SERVER') or 'smtp.gmail.com'
    SMTP_PORT = int(os.environ.get('SMTP_PORT') or 587)
    EMAIL_USER = os.environ.get('EMAIL_USER')
    EMAIL_PASSWORD = os.environ.get('EMAIL_PASSWORD')
    
    # WhatsApp Configuration (FREE - Meta Cloud API)
    META_WHATSAPP_PHONE_ID = os.environ.get('META_WHATSAPP_PHONE_ID')
    META_WHATSAPP_TOKEN = os.environ.get('META_WHATSAPP_TOKEN')
    WAHA_URL = os.environ.get('WAHA_URL')  # Self-hosted WhatsApp HTTP API
    WAHA_SESSION = os.environ.get('WAHA_SESSION', 'default')
    
    # Application
    APP_NAME = os.environ.get('APP_NAME') or 'SheGuard'
    
    # Other configurations
    UPLOAD_FOLDER = 'static/uploads'
    MAX_CONTENT_LENGTH = 16 * 1024 * 1024  # 16MB max file size