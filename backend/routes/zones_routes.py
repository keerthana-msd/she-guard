from flask import Blueprint, request, jsonify
from backend.utils.database import db
from backend.utils.token_auth import token_required
from datetime import datetime

zones_bp = Blueprint("zones", __name__)

# Mock data storage - in production, use proper models
safe_zones = []
danger_zones = []

@zones_bp.route("/safe", methods=["GET"])
@token_required
def get_safe_zones(current_user):
    return jsonify(safe_zones)

@zones_bp.route("/safe", methods=["POST"])
@token_required
def add_safe_zone(current_user):
    data = request.get_json()
    zone = {
        "id": len(safe_zones) + 1,
        "name": data.get("name"),
        "latitude": data.get("latitude"),
        "longitude": data.get("longitude"),
        "radius": data.get("radius", 100),
        "user_id": current_user.id,
        "created_at": datetime.utcnow().isoformat()
    }
    safe_zones.append(zone)
    return jsonify(zone), 201

@zones_bp.route("/danger", methods=["GET"])
@token_required
def get_danger_zones(current_user):
    # Return formatted danger zones for frontend
    formatted_zones = []
    for zone in danger_zones:
        formatted_zones.append({
            "id": zone["id"],
            "place": zone.get("address", f"Location {zone['id']}"),
            "type": zone.get("type", "other"),
            "description": zone["description"],
            "severity": zone["severity"],
            "ago": get_time_ago(zone["created_at"]),
            "reports_count": zone.get("reports_count", 1)
        })
    
    return jsonify({"zones": formatted_zones})

@zones_bp.route("/danger", methods=["POST"])
@token_required
def report_danger_zone(current_user):
    data = request.get_json()
    
    print(f"\n=== DANGER ZONE REPORT ===")
    print(f"User: {current_user.username}")
    print(f"Type: {data.get('type')}")
    print(f"Address: {data.get('address')}")
    print(f"Description: {data.get('description')}")
    print(f"Location: {data.get('location')}")
    
    location = data.get("location", {})
    
    zone = {
        "id": len(danger_zones) + 1,
        "type": data.get("type", "other"),
        "address": data.get("address", ""),
        "latitude": location.get("lat", 0),
        "longitude": location.get("lng", 0),
        "description": data.get("description", ""),
        "severity": determine_severity(data.get("type")),
        "user_id": current_user.id,
        "created_at": datetime.utcnow().isoformat(),
        "reports_count": 1
    }
    
    danger_zones.append(zone)
    
    print(f"Zone added with ID: {zone['id']}")
    
    return jsonify({
        "message": "Danger zone reported successfully",
        "zone": zone
    }), 201

def determine_severity(incident_type):
    """Determine severity based on incident type"""
    high_severity = ['assault', 'theft', 'stalking']
    medium_severity = ['harassment', 'suspicious']
    
    if incident_type in high_severity:
        return 'high'
    elif incident_type in medium_severity:
        return 'medium'
    else:
        return 'low'

def get_time_ago(created_at):
    """Calculate time ago from timestamp"""
    try:
        created = datetime.fromisoformat(created_at.replace('Z', '+00:00'))
        now = datetime.utcnow()
        diff = now - created
        
        if diff.days > 0:
            return f"{diff.days} day{'s' if diff.days > 1 else ''} ago"
        elif diff.seconds > 3600:
            hours = diff.seconds // 3600
            return f"{hours} hour{'s' if hours > 1 else ''} ago"
        elif diff.seconds > 60:
            minutes = diff.seconds // 60
            return f"{minutes} minute{'s' if minutes > 1 else ''} ago"
        else:
            return "Just now"
    except:
        return "Recently"

@zones_bp.route("/heatmap", methods=["GET"])
@token_required
def get_heatmap_data(current_user):
    return jsonify({
        "danger_zones": danger_zones,
        "hotspots": [
            {"lat": 40.7128, "lng": -74.0060, "intensity": 0.8},
            {"lat": 40.7589, "lng": -73.9851, "intensity": 0.6}
        ]
    })