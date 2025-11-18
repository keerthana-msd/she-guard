import smtplib
from email.mime.text import MIMEText
from email.mime.multipart import MIMEMultipart
from flask import current_app
import requests
import json

def send_email(to_email, subject, message, location_link=None):
    """Send email alert with location link using SMTP or fallback services"""
    try:
        # Validate email format
        if '@' not in to_email or '.' not in to_email:
            print(f"Invalid email format: {to_email}")
            return False
        
        print(f"\n{'='*60}")
        print(f"📧 SENDING EMAIL TO: {to_email}")
        print(f"{'='*60}")
            
        smtp_server = current_app.config.get('SMTP_SERVER', 'smtp.gmail.com')
        smtp_port = int(current_app.config.get('SMTP_PORT', 587))
        email_user = current_app.config.get('EMAIL_USER')
        email_password = current_app.config.get('EMAIL_PASSWORD')
        
        # Try SMTP
        if email_user and email_password:
            try:
                result = send_smtp_email(to_email, subject, message, location_link, 
                                     smtp_server, smtp_port, email_user, email_password)
                if result:
                    print(f"✅ EMAIL SENT SUCCESSFULLY to {to_email}")
                    print(f"{'='*60}\n")
                    return True
                else:
                    print(f"❌ SMTP email failed")
            except Exception as e:
                print(f"❌ SMTP failed: {e}")
        else:
            print(f"⚠️ Email credentials not configured")
        
        print(f"{'='*60}\n")
        return False
            
    except Exception as e:
        print(f"❌ Email sending failed: {e}")
        print(f"{'='*60}\n")
        return False

def send_smtp_email(to_email, subject, message, location_link, smtp_server, smtp_port, email_user, email_password):
    """Send email via SMTP"""
    try:
        print(f"[SMTP] Connecting to {smtp_server}:{smtp_port}...")
        
        msg = MIMEMultipart('alternative')
        msg['From'] = email_user
        msg['To'] = to_email
        msg['Subject'] = subject
        
        app_name = current_app.config.get('APP_NAME', 'She Guard')
        
        # Plain text version
        text_body = f"""
🚨 EMERGENCY ALERT - {app_name}

{message}

{'📍 Location: ' + location_link if location_link else ''}

This is an automated emergency alert. Please respond immediately.
        """
        
        # HTML version
        html_body = f"""
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="utf-8">
            <title>Emergency Alert</title>
        </head>
        <body style="font-family: Arial, sans-serif; margin: 0; padding: 20px; background-color: #f5f5f5;">
            <div style="max-width: 600px; margin: 0 auto; background-color: white; border-radius: 10px; overflow: hidden; box-shadow: 0 4px 6px rgba(0,0,0,0.1);">
                <div style="background: linear-gradient(135deg, #dc2626, #ef4444); color: white; padding: 20px; text-align: center;">
                    <h1 style="margin: 0; font-size: 24px;">🚨 EMERGENCY ALERT</h1>
                    <p style="margin: 5px 0 0 0; opacity: 0.9;">{app_name}</p>
                </div>
                <div style="padding: 30px;">
                    <div style="background-color: #fef2f2; border-left: 4px solid #dc2626; padding: 15px; margin-bottom: 20px;">
                        <p style="margin: 0; color: #991b1b; font-weight: bold;">IMMEDIATE ATTENTION REQUIRED</p>
                    </div>
                    <p style="font-size: 16px; line-height: 1.6; color: #374151; margin-bottom: 20px;">{message}</p>
                    {f'<div style="background-color: #f0f9ff; border: 1px solid #0ea5e9; border-radius: 8px; padding: 15px; margin: 20px 0;"><p style="margin: 0; color: #0c4a6e;"><strong>📍 Live Location:</strong> <a href="{location_link}" target="_blank" style="color: #0ea5e9; text-decoration: none; font-weight: bold;">Click to view exact location</a></p></div>' if location_link else ''}
                    <div style="background-color: #f9fafb; border-radius: 8px; padding: 15px; margin-top: 20px;">
                        <p style="margin: 0; font-size: 14px; color: #6b7280;">This is an automated emergency alert. Please respond immediately or contact emergency services if needed.</p>
                    </div>
                </div>
                <div style="background-color: #f9fafb; padding: 15px; text-align: center; border-top: 1px solid #e5e7eb;">
                    <p style="margin: 0; font-size: 12px; color: #9ca3af;">Powered by {app_name} Safety System</p>
                </div>
            </div>
        </body>
        </html>
        """
        
        msg.attach(MIMEText(text_body, 'plain'))
        msg.attach(MIMEText(html_body, 'html'))
        
        print(f"[SMTP] Authenticating as {email_user}...")
        server = smtplib.SMTP(smtp_server, smtp_port)
        server.starttls()
        server.login(email_user, email_password)
        
        print(f"[SMTP] Sending email...")
        server.send_message(msg)
        server.quit()
        
        print(f"[SMTP] Email sent successfully to {to_email}")
        return True
        
    except smtplib.SMTPAuthenticationError as e:
        print(f"❌ SMTP Authentication Failed: {e}")
        print(f"   💡 Check your EMAIL_USER and EMAIL_PASSWORD in .env")
        print(f"   💡 For Gmail, use an App Password (16 characters)")
        return False
    except smtplib.SMTPException as e:
        print(f"❌ SMTP Error: {e}")
        return False
    except Exception as e:
        print(f"❌ Email send error: {e}")
        return False

def send_email_fallback(to_email, subject, message, location_link):
    """Fallback - should not be used if SMTP is properly configured"""
    print(f"⚠️ Email fallback called - SMTP should be configured instead")
    print(f"   Configure EMAIL_USER and EMAIL_PASSWORD in .env file")
    return False