# backend/routes/user_routes.py
from flask import Blueprint, request, jsonify
from backend.utils.database import db
from backend.models.user_model import User
from backend.models.contact_model import Contact
from backend.models.sos_model import SOSAlert
from backend.models.logs_model import Log
from backend.utils.token_auth import token_required  # JWT token validation decorator
from backend.routes.notification_routes import create_notification
from flask import current_app
import os
from werkzeug.utils import secure_filename

user_bp = Blueprint("user", __name__)

@user_bp.route("/profile", methods=["GET"])
@token_required
def get_profile(current_user):
    try:
        return jsonify(current_user.to_dict())
    except Exception as e:
        # Fallback for users without new columns
        return jsonify({
            "id": current_user.id,
            "username": current_user.username,
            "email": current_user.email,
            "phone": getattr(current_user, 'phone', ''),
            "address": getattr(current_user, 'address', ''),
            "avatar": getattr(current_user, 'avatar_url', ''),
            "emergency_contact": getattr(current_user, 'emergency_contact', ''),
            "emergency_phone": getattr(current_user, 'emergency_phone', ''),
            "guardian_name": getattr(current_user, 'guardian_name', ''),
            "guardian_phone": getattr(current_user, 'guardian_phone', ''),
            "guardian_relation": getattr(current_user, 'guardian_relation', ''),
            "created_at": getattr(current_user, 'created_at', '').isoformat() if hasattr(current_user, 'created_at') else ''
        })

@user_bp.route("/profile", methods=["PUT"])
@token_required
def update_profile(current_user):
    data = request.get_json()
    
    try:
        # Update basic fields
        if data.get("username"):
            current_user.username = data.get("username")
        if data.get("email"):
            # Validate unique email
            existing = User.query.filter_by(email=data.get("email")).first()
            if existing and existing.id != current_user.id:
                return jsonify({"error": "Email already in use"}), 400
            current_user.email = data.get("email")
        
        # Update additional profile fields safely
        if data.get("phone") is not None and hasattr(current_user, 'phone'):
            current_user.phone = data.get("phone")
        if data.get("address") is not None and hasattr(current_user, 'address'):
            current_user.address = data.get("address")
        if data.get("emergency_contact") is not None and hasattr(current_user, 'emergency_contact'):
            current_user.emergency_contact = data.get("emergency_contact")
        if data.get("emergency_phone") is not None and hasattr(current_user, 'emergency_phone'):
            current_user.emergency_phone = data.get("emergency_phone")
        if data.get("guardian_name") is not None and hasattr(current_user, 'guardian_name'):
            current_user.guardian_name = data.get("guardian_name")
        if data.get("guardian_phone") is not None and hasattr(current_user, 'guardian_phone'):
            current_user.guardian_phone = data.get("guardian_phone")
        if data.get("guardian_relation") is not None and hasattr(current_user, 'guardian_relation'):
            current_user.guardian_relation = data.get("guardian_relation")

        db.session.commit()
        return jsonify({"message": "Profile updated successfully"})
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to update profile"}), 500

@user_bp.route("/profile/avatar", methods=["POST"])
@token_required
def upload_avatar(current_user):
    if 'avatar' not in request.files:
        return jsonify({"error": "No file part"}), 400
    file = request.files['avatar']
    if file.filename == '':
        return jsonify({"error": "No selected file"}), 400
    filename = secure_filename(file.filename)
    # Create static directory if it doesn't exist
    static_dir = os.path.join(os.path.dirname(current_app.root_path), 'static')
    os.makedirs(static_dir, exist_ok=True)
    
    # Save file with unique name
    file_path = os.path.join(static_dir, f"avatar_{current_user.id}_{filename}")
    file.save(file_path)
    
    # Set avatar URL
    avatar_url = f"/static/avatar_{current_user.id}_{filename}"
    if hasattr(current_user, 'avatar_url'):
        current_user.avatar_url = avatar_url
    else:
        # Handle users without avatar_url column
        pass
    db.session.commit()
    return jsonify({"avatar": avatar_url, "message": "Avatar uploaded successfully"})

@user_bp.route("/contacts", methods=["POST"])
@token_required
def add_contact(current_user):
    data = request.get_json()
    name = data.get("name")
    phone = data.get("phone")
    email = data.get("email")
    
    if not name or not phone:
        return jsonify({"error": "Name and phone are required"}), 400
    
    contact = Contact(user_id=current_user.id, name=name, phone=phone, email=email)
    db.session.add(contact)
    db.session.commit()
    
    # Create notification
    try:
        create_notification(
            user_id=current_user.id,
            notification_type='guardian',
            title='✅ Guardian Added',
            message=f'{name} has been added to your guardian list',
            icon='user-check',
            priority='normal',
            link='/guardians'
        )
    except Exception as e:
        print(f"Notification creation error: {e}")
    
    return jsonify(contact.to_dict()), 201

@user_bp.route("/contacts", methods=["GET"])
@token_required
def get_contacts(current_user):
    contacts = Contact.query.filter_by(user_id=current_user.id).all()
    return jsonify([c.to_dict() for c in contacts])

@user_bp.route("/contacts/<int:contact_id>", methods=["PUT"])
@token_required
def update_contact(current_user, contact_id):
    try:
        data = request.get_json()
        name = data.get("name")
        phone = data.get("phone")
        email = data.get("email")
        emergency_services = data.get("emergency_services")

        contact = Contact.query.filter_by(id=contact_id, user_id=current_user.id).first()
        if not contact:
            return jsonify({"error": f"Contact with ID {contact_id} not found"}), 404

        if name:
            contact.name = name
        if phone:
            contact.phone = phone
        if email is not None:
            contact.email = email
        if emergency_services is not None:
            import json
            contact.emergency_services = json.dumps(emergency_services)

        db.session.commit()
        return jsonify(contact.to_dict())
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to update contact"}), 500

@user_bp.route("/contacts/<int:contact_id>", methods=["DELETE"])
@token_required
def delete_contact(current_user, contact_id):
    try:
        contact = Contact.query.filter_by(id=contact_id, user_id=current_user.id).first()
        if not contact:
            return jsonify({"error": f"Contact with ID {contact_id} not found"}), 404

        contact_name = contact.name
        db.session.delete(contact)
        db.session.commit()
        
        # Create notification
        try:
            create_notification(
                user_id=current_user.id,
                notification_type='guardian',
                title='🗑️ Guardian Removed',
                message=f'{contact_name} has been removed from your guardian list',
                icon='user-minus',
                priority='normal',
                link='/guardians'
            )
        except Exception as e:
            print(f"Notification creation error: {e}")
        
        return jsonify({"message": "Contact deleted successfully"}), 200
    except Exception as e:
        db.session.rollback()
        return jsonify({"error": "Failed to delete contact"}), 500

@user_bp.route("/dashboard", methods=["GET"])
@token_required
def get_dashboard(current_user):
    contacts_count = Contact.query.filter_by(user_id=current_user.id).count()
    alerts_count = SOSAlert.query.filter_by(user_id=current_user.id).count()

    recent_logs = (
        Log.query.filter((Log.user_id == current_user.id) | (Log.user_id.is_(None)))
        .order_by(Log.created_at.desc())
        .limit(10)
        .all()
    )
    activities = [
        {"time": l.created_at.strftime("%Y-%m-%d %H:%M"), "description": l.action}
        for l in recent_logs
    ]

    data = {
        "user": current_user.to_dict(),
        "stats": [
            {"title": "Guardians", "value": contacts_count, "icon": "shield"},
            {"title": "SOS Alerts", "value": alerts_count, "icon": "bell"},
        ],
        "safetyTip": "",
        "activities": activities,
    }
    return jsonify(data)

@user_bp.route("/checkins", methods=["GET"])
@token_required
def get_checkins(current_user):
    # Return empty for now, frontend handles localStorage
    return jsonify([])

@user_bp.route("/checkins", methods=["POST"])
@token_required
def save_checkin(current_user):
    # Just return success, frontend handles localStorage
    return jsonify({"message": "Check-in saved"})

@user_bp.route("/checkin-notification", methods=["POST"])
@token_required
def send_checkin_notification(current_user):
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
    
    return jsonify({"message": f"Notifications sent to {len(contacts)} contacts"})
