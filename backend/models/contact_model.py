from backend.utils.database import db
from datetime import datetime

class Contact(db.Model):
    __tablename__ = "contacts"
    
    id = db.Column(db.Integer, primary_key=True)
    user_id = db.Column(db.Integer, db.ForeignKey('users.id'), nullable=False)
    name = db.Column(db.String(80), nullable=False)
    phone = db.Column(db.String(20), nullable=False)
    email = db.Column(db.String(120), nullable=True)
    emergency_services = db.Column(db.Text, nullable=True, default='{"police":true,"fire":true,"ambulance":true,"women":true,"child":true,"tourist":true}')
    created_at = db.Column(db.DateTime, default=datetime.utcnow)
    
    def to_dict(self):
        import json
        services = {}
        try:
            services = json.loads(self.emergency_services or '{"police":true,"fire":true,"ambulance":true,"women":true,"child":true,"tourist":true}')
        except:
            services = {"police":True,"fire":True,"ambulance":True,"women":True,"child":True,"tourist":True}
        
        return {
            "id": self.id,
            "user_id": self.user_id,
            "name": self.name,
            "phone": self.phone,
            "email": self.email,
            "emergency_services": services,
            "created_at": self.created_at.isoformat()
        }
