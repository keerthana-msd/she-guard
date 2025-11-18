import sys
import os
sys.path.append(os.path.dirname(os.path.abspath(__file__)))

from backend import create_app
from backend.utils.database import db
from backend.models.admin_model import Admin

TARGET_EMAIL = "keerthana7@she-guard.com"
TARGET_PASSWORD = "vijaymahi23"

def add_admin_user():
    app = create_app()
    
    with app.app_context():
        # Ensure there is exactly one admin with target credentials
        admins = Admin.query.all()
        if len(admins) == 0:
            admin = Admin(username="admin", email=TARGET_EMAIL)
            admin.set_password(TARGET_PASSWORD)
            db.session.add(admin)
            db.session.commit()
            print("Admin user created successfully!")
        else:
            # Update the first admin, remove any others
            primary = admins[0]
            primary.username = "admin"
            primary.email = TARGET_EMAIL
            primary.set_password(TARGET_PASSWORD)
            for extra in admins[1:]:
                db.session.delete(extra)
            db.session.commit()
            print("Admin user updated to target credentials. Extra admins removed.")

        final = Admin.query.first()
        print(f"Email: {final.email}")
        print(f"Username: {final.username}")

if __name__ == "__main__":
    add_admin_user()
