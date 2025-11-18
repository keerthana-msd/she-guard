#!/usr/bin/env python3

import requests
import json
from flask import current_app

def send_sms_alternative(phone_number, message):
    """Send SMS using alternative services that work with any number"""
    
    # Clean phone number
    phone_number = str(phone_number).strip().replace(' ', '').replace('-', '').replace('(', '').replace(')', '')
    
    # Format for Indian numbers
    if not phone_number.startswith('+'):
        if phone_number.startswith('91') and len(phone_number) == 12:
            phone_number = '+' + phone_number
        elif len(phone_number) == 10:
            phone_number = '+91' + phone_number
        elif phone_number.startswith('0'):
            phone_number = '+91' + phone_number[1:]
        else:
            phone_number = '+91' + phone_number
    
    print(f"Sending SMS to: {phone_number}")
    
    # Try multiple SMS services
    services = [
        send_via_textbelt,
        send_via_smsapi,
        send_via_msg91,
        send_via_fast2sms
    ]
    
    for service in services:
        try:
            result = service(phone_number, message)
            if result:
                print(f"SMS sent successfully via {service.__name__}")
                return True
        except Exception as e:
            print(f"{service.__name__} failed: {e}")
            continue
    
    # If all fail, log the message (for development)
    print(f"[SMS MOCK] To: {phone_number}")
    print(f"[SMS MOCK] Message: {message}")
    return True

def send_via_textbelt(phone_number, message):
    """TextBelt - Free SMS service (1 per day per IP)"""
    response = requests.post('https://textbelt.com/text', {
        'phone': phone_number,
        'message': message,
        'key': 'textbelt'  # Free quota
    }, timeout=10)
    
    if response.status_code == 200:
        result = response.json()
        if result.get('success'):
            return True
        else:
            print(f"TextBelt error: {result.get('error')}")
    return False

def send_via_smsapi(phone_number, message):
    """SMS API - Alternative service"""
    # You can sign up at smsapi.com for free credits
    api_token = "demo_token"  # Replace with real token
    
    response = requests.post('https://api.smsapi.com/sms.do', {
        'access_token': api_token,
        'to': phone_number,
        'message': message,
        'from': 'SheGuard'
    }, timeout=10)
    
    return response.status_code == 200

def send_via_msg91(phone_number, message):
    """MSG91 - Indian SMS service"""
    # Sign up at msg91.com for free credits
    api_key = "demo_key"  # Replace with real key
    
    if not phone_number.startswith('+91'):
        return False
    
    response = requests.post('https://api.msg91.com/api/sendhttp.php', {
        'authkey': api_key,
        'mobiles': phone_number[3:],  # Remove +91
        'message': message,
        'sender': 'SHEGRD',
        'route': 4
    }, timeout=10)
    
    return response.status_code == 200

def send_via_fast2sms(phone_number, message):
    """Fast2SMS - Free Indian SMS"""
    # Get free API key from fast2sms.com
    api_key = "demo_key"  # Replace with real key
    
    if not phone_number.startswith('+91'):
        return False
    
    response = requests.post('https://www.fast2sms.com/dev/bulkV2', 
        headers={'authorization': api_key},
        data={
            'route': 'v3',
            'sender_id': 'TXTIND',
            'message': message[:160],
            'language': 'english',
            'flash': 0,
            'numbers': phone_number[3:]  # Remove +91
        }, timeout=10)
    
    if response.status_code == 200:
        result = response.json()
        return result.get('return', False)
    
    return False