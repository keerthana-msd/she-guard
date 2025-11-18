from datetime import datetime
from werkzeug.security import generate_password_hash, check_password_hash
from backend.utils.database import db


class User(db.Model):
    """User model for authentication and profile management."""

    __tablename__ = "users"

    id: int = db.Column(db.Integer, primary_key=True)
    username: str = db.Column(db.String(80), unique=True, nullable=False)
    email: str = db.Column(db.String(120), unique=True, nullable=False)
    password_hash: str = db.Column(db.String(128), nullable=False)
    phone: str = db.Column(db.String(20), nullable=True)
    address: str = db.Column(db.Text, nullable=True)
    emergency_contact: str = db.Column(db.String(100), nullable=True)
    emergency_phone: str = db.Column(db.String(20), nullable=True)
    guardian_name: str = db.Column(db.String(100), nullable=True)
    guardian_phone: str = db.Column(db.String(20), nullable=True)
    guardian_relation: str = db.Column(db.String(50), nullable=True)
    created_at: datetime = db.Column(db.DateTime, default=datetime.utcnow)
    avatar_url: str = db.Column(db.String(255), nullable=True)
    settings: str = db.Column(db.Text, nullable=True)  # JSON string for user settings
    checkin_data: str = db.Column(db.Text, nullable=True)  # JSON string for checkin data
    disguise_settings: str = db.Column(db.Text, nullable=True)  # JSON string for disguise settings

    # Relationships
    contacts = db.relationship("Contact", backref="user", lazy=True)
    sos_alerts = db.relationship("SOSAlert", backref="user", lazy=True)
    checkins = db.relationship("CheckIn", backref="user", lazy=True)
    safe_zones = db.relationship("SafeZone", backref="user", lazy=True)
    danger_zones = db.relationship("DangerZone", backref="user", lazy=True)

    # -----------------------------
    # Utility Methods
    # -----------------------------
    def set_password(self, password: str) -> None:
        """Hashes and sets the user's password."""
        self.password_hash = generate_password_hash(password)

    def check_password(self, password: str) -> bool:
        """Verifies a given password against the stored hash."""
        return check_password_hash(self.password_hash, password)

    def to_dict(self) -> dict:
        """Serialize the user object into a dictionary."""
        return {
            "id": self.id,
            "username": self.username,
            "email": self.email,
            "phone": self.phone,
            "address": self.address,
            "avatar": self.avatar_url,
            "emergency_contact": self.emergency_contact,
            "emergency_phone": self.emergency_phone,
            "guardian_name": self.guardian_name,
            "guardian_phone": self.guardian_phone,
            "guardian_relation": self.guardian_relation,
            "created_at": self.created_at.isoformat(),
        }
