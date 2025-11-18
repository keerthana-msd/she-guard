#!/usr/bin/env python3
from backend import create_app
from backend.models.user_model import User

app = create_app()

with app.app_context():
    users = User.query.all()
    print(f"Total users in database: {len(users)}")
    print("\nUser details:")
    for user in users:
        print(f"ID: {user.id} | Username: {user.username} | Email: {user.email} | Created: {user.created_at}")