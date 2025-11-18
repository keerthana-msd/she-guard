from flask import Blueprint, jsonify
from backend.models.sos_model import SOSAlert
from backend.utils.token_auth import token_required

guardian_bp = Blueprint("guardian", __name__)

@guardian_bp.route("/alerts", methods=["GET"])
@token_required
def get_alerts(current_user):
    # Return all recent SOS alerts for guardian
    alerts = SOSAlert.query.order_by(SOSAlert.created_at.desc()).all()
    return jsonify([a.to_dict() for a in alerts])
