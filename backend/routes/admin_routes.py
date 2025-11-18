from flask import Blueprint, request, jsonify
from backend.utils.database import db
from backend.models.user_model import User
from backend.models.sos_model import SOSAlert
from backend.models.contact_model import Contact
from backend.utils.token_auth import token_required
from datetime import datetime
import json

admin_bp = Blueprint("admin", __name__)

# Real data storage
alerts_broadcast = []
feedback_tickets = []
emergency_services = [
    {"id": 1, "name": "Police", "phone": "100"},
    {"id": 2, "name": "Fire Brigade", "phone": "101"},
    {"id": 3, "name": "Ambulance", "phone": "108"},
    {"id": 4, "name": "Women Helpline", "phone": "1091"},
    {"id": 5, "name": "Child Helpline", "phone": "1098"},
    {"id": 6, "name": "Tourist Helpline", "phone": "1363"}
]

@admin_bp.route("/users", methods=["GET"])
@token_required
def get_users(current_user):
    users = User.query.all()
    user_data = []
    for u in users:
        contacts = Contact.query.filter_by(user_id=u.id).all()
        alerts = SOSAlert.query.filter_by(user_id=u.id).count()
        user_data.append({
            "id": u.id,
            "name": u.username,
            "email": u.email,
            "phone": getattr(u, 'phone', ''),
            "address": getattr(u, 'address', ''),
            "status": "active",
            "emergencyCount": alerts,
            "guardians": [{
                "name": c.name,
                "phone": c.phone,
                "email": getattr(c, 'email', '')
            } for c in contacts],
            "created_at": u.created_at.isoformat() if hasattr(u, 'created_at') else datetime.utcnow().isoformat(),
            "avatar": getattr(u, 'avatar_url', f"https://api.dicebear.com/7.x/initials/svg?seed={u.username}")
        })
    return jsonify(user_data)

@admin_bp.route("/analytics", methods=["GET"])
@token_required
def get_analytics(current_user):
    total_users = User.query.count()
    total_alerts = SOSAlert.query.count()
    return jsonify({
        "total_users": total_users,
        "total_alerts": total_alerts,
        "active_users": total_users,
        "monthly_growth": 12
    })

@admin_bp.route("/alerts", methods=["POST"])
@token_required
def broadcast_alert(current_user):
    data = request.get_json()
    alert = {
        "id": len(alerts_broadcast) + 1,
        "message": data.get("text"),
        "created_at": datetime.utcnow().isoformat(),
        "admin_id": current_user.id
    }
    alerts_broadcast.append(alert)
    return jsonify(alert), 201

@admin_bp.route("/alerts", methods=["GET"])
@token_required
def get_alerts(current_user):
    return jsonify(alerts_broadcast)

@admin_bp.route("/feedback", methods=["GET"])
@token_required
def get_feedback(current_user):
    return jsonify(feedback_tickets)

@admin_bp.route("/services", methods=["GET"])
@token_required
def get_emergency_services(current_user):
    return jsonify(emergency_services)

@admin_bp.route("/services", methods=["PUT"])
@token_required
def update_emergency_services(current_user):
    data = request.get_json()
    global emergency_services
    emergency_services = data.get("services", emergency_services)
    return jsonify({"message": "Services updated"})

@admin_bp.route("/incidents", methods=["GET"])
@token_required
def get_incidents(current_user):
    alerts = SOSAlert.query.order_by(SOSAlert.created_at.desc()).all()
    incidents = []
    for a in alerts:
        user = User.query.get(a.user_id)
        incidents.append({
            "id": a.id,
            "user": user.username if user else "Unknown",
            "user_id": a.user_id,
            "location": a.location or "Unknown",
            "status": "pending",
            "time": a.created_at.isoformat(),
            "created_at": a.created_at.isoformat()
        })
    return jsonify(incidents)

@admin_bp.route("/checkins", methods=["GET"])
@token_required
def get_checkins(current_user):
    """Get all user check-ins for admin monitoring"""
    users = User.query.all()
    checkins = []
    
    for user in users:
        try:
            # Get user's check-in data if exists
            checkin_data = json.loads(getattr(user, 'checkin_data', '{}') or '{}')
            
            if checkin_data and checkin_data.get('active'):
                checkins.append({
                    "id": user.id,
                    "user_id": user.id,
                    "user_name": user.username,
                    "scheduled_time": checkin_data.get('scheduled_time'),
                    "message": checkin_data.get('message', 'Check-in reminder'),
                    "status": "active",
                    "timestamp": checkin_data.get('scheduled_time'),
                    "duration": "60 minutes",  # Default
                    "sosTriggered": False
                })
            else:
                # Show recent completed check-ins
                checkins.append({
                    "id": user.id,
                    "user_id": user.id,
                    "user_name": user.username,
                    "status": "completed",
                    "timestamp": datetime.utcnow().isoformat(),
                    "duration": "60 minutes",
                    "sosTriggered": False
                })
        except Exception as e:
            print(f"Error processing checkin for user {user.id}: {e}")
            continue
    
    return jsonify(checkins)
