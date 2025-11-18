from flask import Blueprint, request, jsonify
from backend.utils.database import db
from backend.models.notification_model import Notification
from backend.utils.token_auth import token_required
from datetime import datetime
import json

notification_bp = Blueprint("notification", __name__)

@notification_bp.route("/notifications", methods=["GET"])
@token_required
def get_notifications(current_user):
    """Get all notifications for the current user"""
    try:
        # Get query parameters
        unread_only = request.args.get('unread_only', 'false').lower() == 'true'
        limit = request.args.get('limit', 20, type=int)
        
        # Build query
        query = Notification.query.filter_by(user_id=current_user.id)
        
        if unread_only:
            query = query.filter_by(is_read=False)
        
        # Get notifications ordered by most recent
        notifications = query.order_by(Notification.created_at.desc()).limit(limit).all()
        
        # Get unread count
        unread_count = Notification.query.filter_by(
            user_id=current_user.id, 
            is_read=False
        ).count()
        
        return jsonify({
            "notifications": [n.to_dict() for n in notifications],
            "unread_count": unread_count,
            "total_count": len(notifications)
        })
    except Exception as e:
        print(f"Error fetching notifications: {e}")
        return jsonify({"error": str(e)}), 500

@notification_bp.route("/notifications/<int:notification_id>/read", methods=["POST"])
@token_required
def mark_notification_read(current_user, notification_id):
    """Mark a specific notification as read"""
    try:
        notification = Notification.query.filter_by(
            id=notification_id,
            user_id=current_user.id
        ).first()
        
        if not notification:
            return jsonify({"error": "Notification not found"}), 404
        
        notification.is_read = True
        notification.read_at = datetime.utcnow()
        db.session.commit()
        
        # Get updated unread count
        unread_count = Notification.query.filter_by(
            user_id=current_user.id,
            is_read=False
        ).count()
        
        return jsonify({
            "message": "Notification marked as read",
            "notification": notification.to_dict(),
            "unread_count": unread_count
        })
    except Exception as e:
        print(f"Error marking notification as read: {e}")
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@notification_bp.route("/notifications/read-all", methods=["POST"])
@token_required
def mark_all_read(current_user):
    """Mark all notifications as read for the current user"""
    try:
        notifications = Notification.query.filter_by(
            user_id=current_user.id,
            is_read=False
        ).all()
        
        for notification in notifications:
            notification.is_read = True
            notification.read_at = datetime.utcnow()
        
        db.session.commit()
        
        return jsonify({
            "message": f"Marked {len(notifications)} notifications as read",
            "count": len(notifications)
        })
    except Exception as e:
        print(f"Error marking all as read: {e}")
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@notification_bp.route("/notifications/<int:notification_id>", methods=["DELETE"])
@token_required
def delete_notification(current_user, notification_id):
    """Delete a specific notification"""
    try:
        notification = Notification.query.filter_by(
            id=notification_id,
            user_id=current_user.id
        ).first()
        
        if not notification:
            return jsonify({"error": "Notification not found"}), 404
        
        db.session.delete(notification)
        db.session.commit()
        
        return jsonify({"message": "Notification deleted"})
    except Exception as e:
        print(f"Error deleting notification: {e}")
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

@notification_bp.route("/notifications/clear-all", methods=["DELETE"])
@token_required
def clear_all_notifications(current_user):
    """Delete all notifications for the current user"""
    try:
        count = Notification.query.filter_by(user_id=current_user.id).delete()
        db.session.commit()
        
        return jsonify({
            "message": f"Cleared {count} notifications",
            "count": count
        })
    except Exception as e:
        print(f"Error clearing notifications: {e}")
        db.session.rollback()
        return jsonify({"error": str(e)}), 500

# Helper function to create notifications (to be used by other services)
def create_notification(user_id, notification_type, title, message, icon='bell', priority='normal', link=None, extra_data=None):
    """
    Create a new notification for a user
    
    Args:
        user_id: ID of the user to notify
        notification_type: Type of notification (sos, guardian, system, check-in, danger-zone)
        title: Notification title
        message: Notification message
        icon: Icon name (alert-triangle, user-check, shield, clock, map-pin, bell)
        priority: Priority level (high, normal, low)
        link: Optional link to related page
        extra_data: Optional JSON string with additional data
    """
    try:
        notification = Notification(
            user_id=user_id,
            type=notification_type,
            title=title,
            message=message,
            icon=icon,
            priority=priority,
            link=link,
            extra_data=json.dumps(extra_data) if extra_data else None
        )
        db.session.add(notification)
        db.session.commit()
        return notification
    except Exception as e:
        print(f"Error creating notification: {e}")
        db.session.rollback()
        return None
