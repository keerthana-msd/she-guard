from flask import Blueprint, request, jsonify, current_app
from backend.utils.database import db
from backend.models.sos_model import SOSAlert
from backend.models.contact_model import Contact
from backend.models.logs_model import Log
from backend.services.sms_service import send_sms
from backend.services.notification_service import send_push_notification
from backend.services.email_service import send_email
from backend.services.whatsapp_service import send_whatsapp, is_whatsapp_enabled
from backend.services.geo_service import get_location_from_coordinates
from backend.services.message_service import generate_sos_message, generate_sms_message
from backend.utils.token_auth import token_required
from backend.routes.notification_routes import create_notification

sos_bp = Blueprint("sos", __name__)

@sos_bp.route("/send", methods=["POST"])
@token_required
def send_sos(current_user):
    try:
        print(f"\n=== SOS ENDPOINT CALLED ===")
        print(f"User: {current_user.username} (ID: {current_user.id})")
        print(f"Request data: {request.get_json()}")
        
        data = request.get_json() or {}
        raw_location = data.get("location")
        details = data.get("details") or ""
        timestamp = data.get("timestamp") or data.get("time") or "now"

        # Process location data
        location_text = None
        location_link = None
        lat, lng = None, None
        location_text_from_coords = None
        
        if isinstance(raw_location, dict):
            lat = raw_location.get("lat")
            lng = raw_location.get("lng")
            if lat is not None and lng is not None:
                location_text_from_coords = get_location_from_coordinates(float(lat), float(lng))
                location_text = location_text_from_coords
                location_link = f"https://maps.google.com/maps?q={lat},{lng}"
        elif isinstance(raw_location, str):
            location_text = raw_location

        # Persist SOS alert
        alert = SOSAlert(user_id=current_user.id, location=location_text)
        db.session.add(alert)
        db.session.commit()

        # Determine provider configuration
        sms_enabled = all([
            current_app.config.get('TWILIO_ACCOUNT_SID'),
            current_app.config.get('TWILIO_AUTH_TOKEN'),
            current_app.config.get('TWILIO_PHONE_NUMBER'),
        ])
        email_enabled = all([
            current_app.config.get('EMAIL_USER'),
            current_app.config.get('EMAIL_PASSWORD'),
        ])
        whatsapp_enabled = is_whatsapp_enabled()

        app_name = current_app.config.get('APP_NAME', 'SheGuard')
        # Generate optimized messages
        sms_message = generate_sms_message(
            user_name=current_user.username,
            app_name=app_name,
            timestamp=timestamp,
            location_text=location_text,
            latitude=float(lat) if lat is not None else None,
            longitude=float(lng) if lng is not None else None,
            phone_number=getattr(current_user, 'phone', None),
            extra_note=details or None,
        )
        
        # Generate detailed email message
        email_message = generate_sos_message(
            user_name=current_user.username,
            app_name=app_name,
            timestamp=timestamp,
            location_text=location_text,
            latitude=float(lat) if lat is not None else None,
            longitude=float(lng) if lng is not None else None,
            phone_number=getattr(current_user, 'phone', None),
            extra_note=details or None,
        )

        # Load guardians/emergency contacts
        contacts = Contact.query.filter_by(user_id=current_user.id).all()
        dispatch_results = []
        
        if not contacts:
            return jsonify({
                "error": "No emergency contacts found. Please add contacts first.",
                "message": "SOS alert created but no contacts to notify",
                "alert": alert.to_dict(),
                "contacts_notified": 0
            }), 400

        print(f"\nSOS ALERT TRIGGERED by {current_user.username}")
        print(f"Location: {location_text or 'Unknown'}")
        print(f"GPS Coordinates: {lat}, {lng}")
        print(f"Location Link: {location_link}")
        print(f"Contacts to notify: {len(contacts)}")
        print(f"SMS enabled: {sms_enabled}, Email enabled: {email_enabled}, WhatsApp enabled: {whatsapp_enabled}")
        print(f"SMS Message Preview: {sms_message[:100]}...\n")

        # Send alerts to all contacts
        for contact in contacts:
            print(f"\n{'='*60}")
            print(f"Notifying {contact.name} ({contact.phone})...")
            print(f"{'='*60}")
            
            # Send SMS with live location
            if contact.phone:
                try:
                    print(f"\n[SMS] Attempting to send to {contact.phone}...")
                    sms_ok = send_sms(contact.phone, sms_message)
                    print(f"[SMS] Result: {'SUCCESS' if sms_ok else 'FAILED'}")
                    
                    dispatch_results.append({
                        "type": "sms",
                        "recipient": contact.phone,
                        "name": contact.name,
                        "success": bool(sms_ok),
                        "configured": sms_enabled
                    })
                    
                    if sms_ok:
                        print(f"✅ EMERGENCY SMS SENT to {contact.name}")
                    else:
                        print(f"❌ EMERGENCY SMS FAILED to {contact.name}")
                        
                except Exception as e:
                    print(f"❌ SMS error for {contact.name}: {e}")
                    dispatch_results.append({
                        "type": "sms",
                        "recipient": contact.phone,
                        "name": contact.name,
                        "success": False,
                        "error": str(e),
                        "configured": sms_enabled
                    })

            # Send Email with location link
            if getattr(contact, 'email', None):
                try:
                    subject = f"URGENT: {current_user.username} needs immediate help!"
                    print(f"\n[EMAIL] Attempting to send to {contact.email}...")
                    email_ok = send_email(contact.email, subject, email_message, location_link)
                    print(f"[EMAIL] Result: {'SUCCESS' if email_ok else 'FAILED'}")
                    
                    dispatch_results.append({
                        "type": "email",
                        "recipient": contact.email,
                        "name": contact.name,
                        "success": bool(email_ok),
                        "configured": email_enabled
                    })
                    
                    if email_ok:
                        print(f"✅ EMERGENCY EMAIL SENT to {contact.name}")
                    else:
                        print(f"❌ EMERGENCY EMAIL FAILED to {contact.name}")
                        
                except Exception as e:
                    print(f"❌ Email error for {contact.name}: {e}")
                    dispatch_results.append({
                        "type": "email",
                        "recipient": contact.email,
                        "name": contact.name,
                        "success": False,
                        "error": str(e),
                        "configured": email_enabled
                    })

            # Send WhatsApp message with location
            if contact.phone and whatsapp_enabled:
                try:
                    print(f"\n[WHATSAPP] Attempting to send to {contact.phone}...")
                    whatsapp_ok = send_whatsapp(contact.phone, email_message, location_link)
                    print(f"[WHATSAPP] Result: {'SUCCESS' if whatsapp_ok else 'FAILED'}")
                    
                    dispatch_results.append({
                        "type": "whatsapp",
                        "recipient": contact.phone,
                        "name": contact.name,
                        "success": bool(whatsapp_ok),
                        "configured": whatsapp_enabled
                    })
                    
                    if whatsapp_ok:
                        print(f"✅ EMERGENCY WHATSAPP SENT to {contact.name}")
                    else:
                        print(f"❌ EMERGENCY WHATSAPP FAILED to {contact.name}")
                        
                except Exception as e:
                    print(f"❌ WhatsApp error for {contact.name}: {e}")
                    dispatch_results.append({
                        "type": "whatsapp",
                        "recipient": contact.phone,
                        "name": contact.name,
                        "success": False,
                        "error": str(e),
                        "configured": whatsapp_enabled
                    })

        # Send to emergency services based on user preferences
        emergency_services = {
            "police": {"name": "Police", "phone": "100"},
            "fire": {"name": "Fire Brigade", "phone": "101"},
            "ambulance": {"name": "Ambulance", "phone": "108"},
            "women": {"name": "Women Helpline", "phone": "1091"},
            "child": {"name": "Child Helpline", "phone": "1098"},
            "tourist": {"name": "Tourist Helpline", "phone": "1363"}
        }
        
        # Check if any contact has emergency services enabled
        for contact in contacts:
            import json
            try:
                services_prefs = json.loads(contact.emergency_services or '{}')
                for service_key, service_info in emergency_services.items():
                    if services_prefs.get(service_key, False):
                        try:
                            print(f"  Sending EMERGENCY SMS to {service_info['name']} ({service_info['phone']})...")
                            service_sms_ok = send_sms(service_info['phone'], sms_message)
                            dispatch_results.append({
                                "type": "emergency_service",
                                "recipient": service_info['phone'],
                                "name": service_info['name'],
                                "success": bool(service_sms_ok),
                                "configured": sms_enabled
                            })
                            if service_sms_ok:
                                print(f"  EMERGENCY SMS sent to {service_info['name']}")
                        except Exception as e:
                            print(f"  Emergency service SMS error for {service_info['name']}: {e}")
                            dispatch_results.append({
                                "type": "emergency_service",
                                "recipient": service_info['phone'],
                                "name": service_info['name'],
                                "success": False,
                                "error": str(e),
                                "configured": sms_enabled
                            })
            except Exception as e:
                print(f"Error processing emergency services for {contact.name}: {e}")
                continue
            break  # Only process emergency services once per SOS

        # Count successful dispatches
        successful_sms = sum(1 for r in dispatch_results if r['type'] == 'sms' and r['success'])
        successful_email = sum(1 for r in dispatch_results if r['type'] == 'email' and r['success'])
        successful_whatsapp = sum(1 for r in dispatch_results if r['type'] == 'whatsapp' and r['success'])
        total_successful = successful_sms + successful_email + successful_whatsapp
        
        print(f"\nSOS Summary:")
        print(f"  SMS sent: {successful_sms}/{len([c for c in contacts if c.phone])}")
        print(f"  Emails sent: {successful_email}/{len([c for c in contacts if getattr(c, 'email', None)])}")
        print(f"  WhatsApp sent: {successful_whatsapp}/{len([c for c in contacts if c.phone and whatsapp_enabled])}")
        print(f"  Total successful: {total_successful}\n")

        # Log summary
        try:
            db.session.add(Log(
                user_id=current_user.id,
                action=f"SOS Alert: {total_successful} notifications sent to {len(contacts)} contacts (SMS: {successful_sms}, Email: {successful_email}, WhatsApp: {successful_whatsapp})"
            ))
            db.session.commit()
        except Exception as e:
            print(f"Logging error: {e}")
            db.session.rollback()

        # Send push notification
        try:
            send_push_notification(current_user.id, "SOS alert sent to all guardians!")
        except Exception:
            pass

        # Create notification for user
        try:
            notification_message = f"Emergency alert delivered to {total_successful} out of {len(contacts)} guardians"
            if location_text:
                notification_message += f" from {location_text}"
            
            create_notification(
                user_id=current_user.id,
                notification_type='sos',
                title='🚨 SOS Alert Sent Successfully',
                message=notification_message,
                icon='alert-triangle',
                priority='high',
                link='/sos'
            )
        except Exception as e:
            print(f"Notification creation error: {e}")

        return jsonify({
            "message": f"SOS alert sent! {total_successful} notifications delivered to {len(contacts)} contacts.",
            "alert": alert.to_dict(),
            "location_link": location_link,
            "contacts_total": len(contacts),
            "notifications_sent": total_successful,
            "sms_sent": successful_sms,
            "email_sent": successful_email,
            "whatsapp_sent": successful_whatsapp,
            "dispatch_details": dispatch_results,
            "services_configured": {
                "sms": sms_enabled,
                "email": email_enabled,
                "whatsapp": whatsapp_enabled
            }
        }), 201
        
    except Exception as e:
        print(f"SOS ERROR: {e}")
        return jsonify({"error": f"SOS failed: {str(e)}"}), 500

@sos_bp.route("/test", methods=["GET", "POST"])
def test_sos():
    """Test endpoint to verify SOS route is working"""
    return jsonify({"message": "SOS route is working", "method": request.method})

@sos_bp.route("/services", methods=["GET"])
@token_required
def services(current_user):
    return jsonify({"services": [
        {"name": "Police", "phone": "100"},
        {"name": "Fire Brigade", "phone": "101"},
        {"name": "Ambulance", "phone": "108"},
        {"name": "Women Helpline", "phone": "1091"},
        {"name": "Child Helpline", "phone": "1098"},
        {"name": "Tourist Helpline", "phone": "1363"}
    ]})