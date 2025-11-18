from backend.utils.database import db
from datetime import datetime

class SOSAlert(db.Model):
    __tablename__ = "sos_alerts"
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    location = db.Column(db.String(255), nullable=True)
    status = db.Column(db.String(50), default="active")  # active, resolved, etc.
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        return {
            "id": self.id,
            "user_id": self.user_id,
            "location": self.location,
            "status": self.status,
            "created_at": self.created_at.isoformat()
        }
