from flask import Blueprint, request, jsonify
from backend.utils.database import db
from backend.models.user_model import User
from backend.utils.token_auth import token_required
from backend.routes.notification_routes import create_notification
from datetime import datetime, timedelta
import json

checkin_bp = Blueprint("checkin", __name__)

@checkin_bp.route("/set", methods=["POST"])
@token_required
def set_checkin(current_user):
    data = request.get_json()
    duration = data.get("duration", 60)  # minutes
    message = data.get("message", "Auto check-in reminder")
    
    checkin_time = datetime.utcnow() + timedelta(minutes=duration)
    
    # Store in user's metadata or create a separate CheckIn model
    current_user.checkin_data = json.dumps({
        "scheduled_time": checkin_time.isoformat(),
        "message": message,
        "active": True
    })
    db.session.commit()
    
    # Create notification
    try:
        create_notification(
            user_id=current_user.id,
            notification_type='check-in',
            title='⏰ Check-in Scheduled',
            message=f'Safety check-in set for {duration} minutes from now',
            icon='clock',
            priority='normal',
            link='/checkin'
        )
    except Exception as e:
        print(f"Notification creation error: {e}")
    
    return jsonify({"message": "Check-in scheduled", "scheduled_time": checkin_time.isoformat()})

@checkin_bp.route("/confirm", methods=["POST"])
@token_required
def confirm_checkin(current_user):
    current_user.checkin_data = json.dumps({"active": False})
    db.session.commit()
    
    # Create notification
    try:
        create_notification(
            user_id=current_user.id,
            notification_type='check-in',
            title='✅ Check-in Confirmed',
            message='You have successfully confirmed your safety check-in',
            icon='check-circle',
            priority='normal',
            link='/checkin'
        )
    except Exception as e:
        print(f"Notification creation error: {e}")
    
    return jsonify({"message": "Check-in confirmed"})

@checkin_bp.route("/status", methods=["GET"])
@token_required
def get_checkin_status(current_user):
    checkin_data = json.loads(current_user.checkin_data or '{"active": false}')
    return jsonify(checkin_data)

@checkin_bp.route("/notification", methods=["POST"])
@token_required
def send_checkin_notification(current_user):
    from backend.models.contact_model import Contact
    from backend.services.sms_service import send_sms
    from backend.services.email_service import send_email
    
    data = request.get_json()
    message = data.get("message", f"{current_user.username} checked in safely")
    location = data.get("location")
    
    contacts = Contact.query.filter_by(user_id=current_user.id).all()
    
    for contact in contacts:
        if contact.phone:
            send_sms(contact.phone, message)
        if contact.email:
            send_email(contact.email, "Check-in Notification", message)
    
    # Create notification
    try:
        create_notification(
            user_id=current_user.id,
            notification_type='check-in',
            title='📢 Check-in Sent to Guardians',
            message=f'Safety status shared with {len(contacts)} guardian{"s" if len(contacts) != 1 else ""}',
            icon='user-check',
            priority='normal',
            link='/guardians'
        )
    except Exception as e:
        print(f"Notification creation error: {e}")
    
    return jsonify({"message": f"Notifications sent to {len(contacts)} contacts"})