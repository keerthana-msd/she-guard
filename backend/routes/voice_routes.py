from flask import Blueprint, request, jsonify
from backend.utils.token_auth import token_required
from datetime import datetime

voice_bp = Blueprint("voice", __name__)

voice_commands = []

@voice_bp.route("/process", methods=["POST"])
@token_required
def process_voice_command(current_user):
    data = request.get_json() or {}
    command_text = data.get("command", "")
    
    action = "unknown"
    if "help" in command_text.lower() or "sos" in command_text.lower():
        action = "sos"
    elif "call" in command_text.lower():
        action = "fake_call"
    
    result = {
        "id": len(voice_commands) + 1,
        "command": command_text,
        "action": action,
        "confidence": 0.85,
        "user_id": current_user.id,
        "processed_at": datetime.utcnow().isoformat()
    }
    voice_commands.append(result)
    return jsonify(result)

@voice_bp.route("/commands", methods=["GET"])
@token_required
def get_voice_commands(current_user):
    return jsonify([
        {"phrase": "Help me", "action": "sos"},
        {"phrase": "Call mom", "action": "fake_call"},
        {"phrase": "Emergency", "action": "sos"}
    ])

@voice_bp.route("/trigger", methods=["POST"])
@token_required
def voice_trigger(current_user):
    return jsonify({"message": "Voice trigger received"})
