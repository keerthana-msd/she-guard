from flask import Blueprint, request, jsonify
from backend.utils.token_auth import token_required
from datetime import datetime

fakecall_bp = Blueprint("fakecall", __name__)

fake_calls = []

@fakecall_bp.route("/start", methods=["POST"])
@token_required
def start_fake_call(current_user):
    data = request.get_json()
    caller_name = data.get("caller_name", "Mom")
    delay = data.get("delay", 10)
    
    call = {
        "id": len(fake_calls) + 1,
        "user_id": current_user.id,
        "caller_name": caller_name,
        "delay": delay,
        "status": "scheduled",
        "created_at": datetime.utcnow().isoformat()
    }
    fake_calls.append(call)
    return jsonify(call)

@fakecall_bp.route("/presets", methods=["GET"])
@token_required
def get_presets(current_user):
    return jsonify([
        {"name": "Mom", "number": "+91 98765 43210"},
        {"name": "Dad", "number": "+91 98765 43211"},
        {"name": "Boss", "number": "+91 98765 43212"},
        {"name": "Doctor", "number": "+91 98765 43213"}
    ])

@fakecall_bp.route("/trigger", methods=["POST"])
@token_required
def trigger_fake_call(current_user):
    return jsonify({"message": "Fake call triggered"})
