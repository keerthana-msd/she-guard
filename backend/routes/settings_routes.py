from flask import Blueprint, request, jsonify
from backend.utils.database import db
from backend.utils.token_auth import token_required
import json

settings_bp = Blueprint("settings", __name__)

@settings_bp.route("/get", methods=["GET"])
@token_required
def get_settings(current_user):
    settings = json.loads(current_user.settings or '{}')
    default_settings = {
        "notifications": {"push": True, "email": True, "sms": False},
        "privacy": {"location_sharing": True, "profile_visibility": "guardians"},
        "security": {"two_factor": False, "biometric": True},
        "app": {"dark_mode": False, "language": "en"}
    }
    return jsonify({**default_settings, **settings})

@settings_bp.route("/update", methods=["POST"])
@token_required
def update_settings(current_user):
    data = request.get_json()
    current_user.settings = json.dumps(data)
    db.session.commit()
    return jsonify({"message": "Settings updated"})

@settings_bp.route("/disguise", methods=["GET"])
@token_required
def get_disguise_settings(current_user):
    disguise_data = json.loads(current_user.disguise_settings or '{}')
    return jsonify(disguise_data)

@settings_bp.route("/disguise", methods=["POST"])
@token_required
def update_disguise_settings(current_user):
    data = request.get_json()
    current_user.disguise_settings = json.dumps(data)
    db.session.commit()
    return jsonify({"message": "Disguise settings updated"})