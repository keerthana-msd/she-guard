#!/usr/bin/env python3
"""
Simple User Viewer - View all registered users
"""

import json
import os
from datetime import datetime

def view_users():
    """Display all users from the JSON file"""
    
    if not os.path.exists('users_data.json'):
        print("No user data file found. Run user_tracker.py first.")
        return
    
    try:
        with open('users_data.json', 'r', encoding='utf-8') as f:
            data = json.load(f)
        
        print("=" * 80)
        print("SHE-GUARD USER REGISTRY")
        print("=" * 80)
        print(f"Total Users: {data['total_users']}")
        print(f"Last Updated: {data['last_updated']}")
        print("-" * 80)
        
        for i, user in enumerate(data['users'], 1):
            print(f"\n{i:2d}. {user['username']}")
            print(f"    Email: {user['email']}")
            print(f"    Phone: {user['phone'] or 'Not provided'}")
            print(f"    Address: {user['address'] or 'Not provided'}")
            print(f"    Joined: {datetime.fromisoformat(user['created_at']).strftime('%Y-%m-%d %H:%M')}")
            print(f"    Status: {user['status']}")
            print(f"    Emergency Contacts: {len(user['emergency_contacts'])}")
            
            if user['emergency_contacts']:
                for contact in user['emergency_contacts']:
                    print(f"      - {contact['name']} ({contact['phone']})")
        
        print("\n" + "=" * 80)
        
    except Exception as e:
        print(f"Error reading user data: {e}")

if __name__ == "__main__":
    view_users()