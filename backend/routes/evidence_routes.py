from flask import Blueprint, request, jsonify, current_app
from backend.utils.database import db
from backend.utils.token_auth import token_required
from werkzeug.utils import secure_filename
import os
from datetime import datetime

evidence_bp = Blueprint("evidence", __name__)

# Mock evidence storage
evidence_files = []

@evidence_bp.route("/upload", methods=["POST"])
@token_required
def upload_evidence(current_user):
    try:
        print(f"\n=== EVIDENCE UPLOAD ===")
        print(f"User: {current_user.username}")
        
        if 'file' not in request.files:
            return jsonify({"error": "No file provided"}), 400
        
        file = request.files['file']
        if file.filename == '':
            return jsonify({"error": "No file selected"}), 400
        
        # Get additional data
        evidence_type = request.form.get('type', 'unknown')
        timestamp = request.form.get('timestamp', datetime.utcnow().isoformat())
        duration = request.form.get('duration', '0')
        
        print(f"Type: {evidence_type}")
        print(f"File: {file.filename}")
        print(f"Size: {file.content_length or 'unknown'} bytes")
        
        filename = secure_filename(file.filename)
        upload_dir = os.path.join(current_app.root_path, '..', 'static', 'evidence')
        os.makedirs(upload_dir, exist_ok=True)
        
        # Create unique filename
        timestamp_str = datetime.utcnow().strftime('%Y%m%d_%H%M%S')
        unique_filename = f"{current_user.id}_{timestamp_str}_{filename}"
        filepath = os.path.join(upload_dir, unique_filename)
        
        # Save file
        file.save(filepath)
        file_size = os.path.getsize(filepath)
        
        evidence = {
            "id": len(evidence_files) + 1,
            "filename": filename,
            "unique_filename": unique_filename,
            "filepath": filepath,
            "file_type": file.content_type,
            "evidence_type": evidence_type,
            "duration": int(duration) if duration.isdigit() else 0,
            "user_id": current_user.id,
            "uploaded_at": datetime.utcnow().isoformat(),
            "recorded_at": timestamp,
            "size": file_size
        }
        
        evidence_files.append(evidence)
        
        print(f"Evidence saved: {unique_filename}")
        print(f"File size: {file_size} bytes")
        
        return jsonify({
            "message": "Evidence uploaded successfully",
            "evidence": evidence
        }), 201
        
    except Exception as e:
        print(f"Upload error: {e}")
        return jsonify({"error": f"Upload failed: {str(e)}"}), 500

@evidence_bp.route("/list", methods=["GET"])
@token_required
def list_evidence(current_user):
    user_evidence = [e for e in evidence_files if e["user_id"] == current_user.id]
    
    # Format for frontend
    formatted_evidence = []
    for evidence in user_evidence:
        formatted_evidence.append({
            "id": evidence["id"],
            "type": evidence.get("evidence_type", "unknown"),
            "filename": evidence["filename"],
            "timestamp": evidence["uploaded_at"],
            "duration": evidence.get("duration", 0),
            "size": evidence["size"],
            "file_type": evidence["file_type"]
        })
    
    return jsonify({"recordings": formatted_evidence})

@evidence_bp.route("/record", methods=["POST"])
@token_required
def start_recording(current_user):
    data = request.get_json()
    recording = {
        "id": len(evidence_files) + 1,
        "type": data.get("type", "audio"),
        "status": "recording",
        "user_id": current_user.id,
        "started_at": datetime.utcnow().isoformat()
    }
    return jsonify(recording), 201