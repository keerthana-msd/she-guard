import os
from flask import Flask
from backend.utils.database import db

# Import ALL your models here so SQLAlchemy registers them before table creation
from backend.models.user_model import User
from backend.models.contact_model import Contact
from backend.models.sos_model import SOSAlert
from backend.models.logs_model import Log
from backend.models.admin_model import Admin
from backend.models.checkin_model import CheckIn
from backend.models.zone_model import SafeZone, DangerZone

# Middleware imports
from backend.middleware.error_handler import register_error_handlers
from backend.middleware.logging_middleware import register_logging
from backend.middleware.cors_middleware import register_cors
from backend.middleware.rate_limiting import rate_limit_middleware

# Blueprint imports
from backend.routes.auth_routes import auth_bp
from backend.routes.user_routes import user_bp
from backend.routes.sos_routes import sos_bp
from backend.routes.voice_routes import voice_bp
from backend.routes.chat_routes import chat_bp
from backend.routes.fakecall_routes import fakecall_bp
from backend.routes.guardian_routes import guardian_bp
from backend.routes.admin_routes import admin_bp
from backend.routes.ai_routes import ai_bp
from backend.routes.checkin_routes import checkin_bp
from backend.routes.zones_routes import zones_bp
from backend.routes.evidence_routes import evidence_bp
from backend.routes.settings_routes import settings_bp
from backend.routes.legal_support_routes import legal_support_bp

def create_app():
    app = Flask(__name__)
    # Load environment variables early so Config picks them up
    try:
        from dotenv import load_dotenv
        # Force reload of .env file
        env_path = os.path.join(os.path.dirname(os.path.dirname(__file__)), '.env')
        load_dotenv(env_path, override=True)
        print(f"[OK] Loaded .env from: {env_path}")
        print(f"   TWILIO_ACCOUNT_SID: {os.getenv('TWILIO_ACCOUNT_SID')[:10] if os.getenv('TWILIO_ACCOUNT_SID') else 'NOT SET'}...")
        print(f"   EMAIL_USER: {os.getenv('EMAIL_USER') or 'NOT SET'}")
        print(f"   META_WHATSAPP_PHONE_ID: {os.getenv('META_WHATSAPP_PHONE_ID') or 'NOT SET'}")
    except Exception as e:
        print(f"[WARNING] Error loading .env: {e}")
        print("   Continuing without .env - make sure environment variables are set!")
    app.config.from_object("backend.config.Config")
    # For SQLite debugging, you could add:
    # app.config["SQLALCHEMY_ECHO"] = True

    # Initialize database
    db.init_app(app)
    
    # Create all tables
    with app.app_context():
        db.create_all()

    # Lightweight migration: ensure all columns exist (SQLite)
    with app.app_context():
        try:
            from sqlalchemy import inspect, text
            inspector = inspect(db.engine)
            
            # Check contacts table
            if inspector.has_table('contacts'):
                cols = [c['name'] for c in inspector.get_columns('contacts')]
                if 'email' not in cols:
                    db.session.execute(text('ALTER TABLE contacts ADD COLUMN email VARCHAR(120)'))
                    db.session.commit()
            
            # Check users table
            if inspector.has_table('users'):
                user_cols = [c['name'] for c in inspector.get_columns('users')]
                if 'avatar_url' not in user_cols:
                    db.session.execute(text('ALTER TABLE users ADD COLUMN avatar_url VARCHAR(255)'))
                if 'settings' not in user_cols:
                    db.session.execute(text('ALTER TABLE users ADD COLUMN settings TEXT'))
                if 'checkin_data' not in user_cols:
                    db.session.execute(text('ALTER TABLE users ADD COLUMN checkin_data TEXT'))
                if 'disguise_settings' not in user_cols:
                    db.session.execute(text('ALTER TABLE users ADD COLUMN disguise_settings TEXT'))
                db.session.commit()
        except Exception:
            # Safe to ignore if table doesn't exist yet; will be created by SQLAlchemy on first use
            pass

    # Register middleware
    register_error_handlers(app)
    register_logging(app)
    register_cors(app)
    rate_limit_middleware(app)

    # Register blueprints with URL prefixes
    app.register_blueprint(auth_bp, url_prefix="/api/auth")
    app.register_blueprint(user_bp, url_prefix="/api/user")
    app.register_blueprint(sos_bp, url_prefix="/api/sos")
    app.register_blueprint(voice_bp, url_prefix="/api/voice")
    app.register_blueprint(chat_bp, url_prefix="/api/chat")
    app.register_blueprint(fakecall_bp, url_prefix="/api/fakecall")
    app.register_blueprint(guardian_bp, url_prefix="/api/guardian")
    app.register_blueprint(admin_bp, url_prefix="/api/admin")
    app.register_blueprint(ai_bp, url_prefix="/api/ai")
    app.register_blueprint(checkin_bp, url_prefix="/api/checkin")
    app.register_blueprint(zones_bp, url_prefix="/api/zones")
    app.register_blueprint(evidence_bp, url_prefix="/api/evidence")
    app.register_blueprint(settings_bp, url_prefix="/api/settings")
    app.register_blueprint(legal_support_bp, url_prefix="/api")
    
    # Notification system
    from backend.routes.notification_routes import notification_bp
    app.register_blueprint(notification_bp, url_prefix="/api")

    @app.route('/')
    def home():
        return {"message": "SHE-Guard backend is running!"}

    @app.cli.command("create-admin")
    def create_admin():
        """Create an admin user"""
        from backend.models.admin_model import Admin
        
        # Check if admin already exists
        existing_admin = Admin.query.filter_by(email="keerthanasp@she-guard.com").first()
        if existing_admin:
            print("Admin user already exists!")
            return
        
        # Create new admin user
        admin = Admin(
            username="admin",
            email="keerthanasp@she-guard.com"
        )
        admin.set_password("vijaymahi23")
        
        # Add to database
        db.session.add(admin)
        db.session.commit()
        
        print("Admin user created successfully!")
        print(f"Email: {admin.email}")
        print(f"Username: {admin.username}")

    @app.cli.command("seed-demo")
    def seed_demo():
        """Seed a demo user and a guardian contact for quick SOS testing."""
        from backend.models.user_model import User
        from backend.models.contact_model import Contact

        # Create or fetch demo user
        user = User.query.filter_by(email="demo@example.com").first()
        if not user:
            user = User(username="Sarah", email="demo@example.com")
            user.set_password("password123")
            user.phone = "+1234567890"
            db.session.add(user)
            db.session.commit()
            print("Created demo user: demo@example.com / password123")
        else:
            print("Demo user already exists")

        # Add guardian contact
        contact = Contact.query.filter_by(user_id=user.id, phone="+19998887777").first()
        if not contact:
            contact = Contact(user_id=user.id, name="Guardian One", phone="+19998887777", email="guardian@example.com")
            db.session.add(contact)
            db.session.commit()
            print("Added guardian contact: +19998887777, guardian@example.com")
        else:
            print("Guardian contact already exists")

    @app.cli.command("demo-sos")
    def demo_sos():
        """Simulate sending an SOS for the demo user to all guardians."""
        from flask import current_app
        from backend.models.user_model import User
        from backend.routes.sos_routes import send_sos
        from flask import json

        with app.test_request_context(
            "/api/sos/send",
            method="POST",
            json={
                "location": {"lat": 40.7128, "lng": -74.0060},
                "timestamp": "2025-09-22 15:45",
                "details": "Demo SOS trigger"
            },
            headers={"Authorization": "Bearer DEMO"},
        ):
            # Bypass token_required by setting current_user manually via a proxy
            from types import SimpleNamespace
            demo = User.query.filter_by(email="demo@example.com").first()
            if not demo:
                print("Run: flask seed-demo")
                return
            # Monkey-patch token_required: call view directly with demo user
            resp = send_sos.__wrapped__(demo)  # token_required decorates; __wrapped__ calls underlying function
            status = resp[1]
            print(f"demo_sos status: {status}")

    # Print registered routes only once (not on reloader restart)
    if not os.environ.get('WERKZEUG_RUN_MAIN'):
        print("Registered Routes:")
        for rule in app.url_map.iter_rules():
            methods = ",".join(sorted(rule.methods - {"HEAD", "OPTIONS"}))
            print(f"{methods:10} {rule}")

    return app
