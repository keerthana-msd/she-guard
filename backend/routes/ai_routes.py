# backend/routes/ai_routes.py

from flask import Blueprint, request, jsonify
from backend.services.ai_service import analyze_message_service
from backend.utils.validators import validate_message_text

ai_bp = Blueprint('ai', __name__)

@ai_bp.route('/analyze/sos', methods=['POST'])
def analyze_sos_route():
    data = request.get_json()
    text = data.get("message") or data.get("text")
    if not validate_message_text(text):
        return jsonify({"error": "SOS message text is required and must be a string."}), 400
    result = analyze_message_service(text)
    return jsonify(result)
