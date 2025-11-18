#!/usr/bin/env python3
from backend import create_app
from backend.models.admin_model import Admin

app = create_app()

with app.app_context():
    admins = Admin.query.all()
    print("Existing admin users:")
    for admin in admins:
        print(f"ID: {admin.id}")
        print(f"Username: {admin.username}")
        print(f"Email: {admin.email}")
        print(f"Created: {admin.created_at}")
        print("-" * 30)
    
    if not admins:
        print("No admin users found in database")