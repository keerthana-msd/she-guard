#!/usr/bin/env python3
"""
She-Guard User Tracker
Automatically tracks all user registrations and updates
"""

import json
import os
from datetime import datetime
from backend import create_app
from backend.models.user_model import User
from backend.models.contact_model import Contact

class UserTracker:
    def __init__(self):
        self.users_file = "users_data.json"
        self.app = create_app()
    
    def get_all_users(self):
        """Get all users from database with their details"""
        with self.app.app_context():
            users = User.query.all()
            user_data = []
            
            for user in users:
                # Get user's contacts
                contacts = Contact.query.filter_by(user_id=user.id).all()
                
                user_info = {
                    "id": user.id,
                    "username": user.username,
                    "email": user.email,
                    "phone": getattr(user, 'phone', ''),
                    "address": getattr(user, 'address', ''),
                    "created_at": user.created_at.isoformat() if hasattr(user, 'created_at') else datetime.utcnow().isoformat(),
                    "status": "active",  # You can add logic to determine actual status
                    "avatar_url": getattr(user, 'avatar_url', f"https://api.dicebear.com/7.x/initials/svg?seed={user.username}"),
                    "emergency_contacts": [
                        {
                            "name": contact.name,
                            "phone": contact.phone,
                            "email": getattr(contact, 'email', ''),
                            "relationship": getattr(contact, 'relationship', 'Guardian')
                        }
                        for contact in contacts
                    ],
                    "emergency_count": 0,  # You can add logic to count actual emergencies
                    "last_updated": datetime.utcnow().isoformat()
                }
                user_data.append(user_info)
            
            return user_data
    
    def save_users_to_file(self):
        """Save all user data to JSON file"""
        try:
            users = self.get_all_users()
            
            # Create backup of existing file
            if os.path.exists(self.users_file):
                backup_file = f"{self.users_file}.backup"
                os.rename(self.users_file, backup_file)
            
            # Save new data
            with open(self.users_file, 'w', encoding='utf-8') as f:
                json.dump({
                    "total_users": len(users),
                    "last_updated": datetime.utcnow().isoformat(),
                    "users": users
                }, f, indent=2, ensure_ascii=False)
            
            print(f"User data saved to {self.users_file}")
            print(f"Total users tracked: {len(users)}")
            
            return True
            
        except Exception as e:
            print(f"Error saving user data: {e}")
            return False
    
    def load_users_from_file(self):
        """Load user data from JSON file"""
        try:
            if not os.path.exists(self.users_file):
                print(f"File {self.users_file} not found. Creating new one...")
                self.save_users_to_file()
                return None
            
            with open(self.users_file, 'r', encoding='utf-8') as f:
                data = json.load(f)
            
            print(f"Loaded {data['total_users']} users from {self.users_file}")
            print(f"Last updated: {data['last_updated']}")
            
            return data
            
        except Exception as e:
            print(f"Error loading user data: {e}")
            return None
    
    def display_users(self):
        """Display all users in a formatted way"""
        data = self.load_users_from_file()
        if not data:
            return
        
        print("\n" + "="*80)
        print("SHE-GUARD USER REGISTRY")
        print("="*80)
        print(f"Total Users: {data['total_users']}")
        print(f"Last Updated: {data['last_updated']}")
        print("-"*80)
        
        for i, user in enumerate(data['users'], 1):
            print(f"\nUSER #{i}")
            print(f"   ID: {user['id']}")
            print(f"   Name: {user['username']}")
            print(f"   Email: {user['email']}")
            print(f"   Phone: {user['phone'] or 'Not provided'}")
            print(f"   Address: {user['address'] or 'Not provided'}")
            print(f"   Joined: {datetime.fromisoformat(user['created_at']).strftime('%Y-%m-%d %H:%M:%S')}")
            print(f"   Status: {user['status']}")
            print(f"   Emergency Contacts: {len(user['emergency_contacts'])}")
            
            if user['emergency_contacts']:
                for contact in user['emergency_contacts']:
                    print(f"     - {contact['name']} ({contact['phone']}) - {contact['relationship']}")
        
        print("\n" + "="*80)
    
    def get_user_stats(self):
        """Get user statistics"""
        data = self.load_users_from_file()
        if not data:
            return None
        
        stats = {
            "total_users": data['total_users'],
            "active_users": len([u for u in data['users'] if u['status'] == 'active']),
            "users_with_contacts": len([u for u in data['users'] if u['emergency_contacts']]),
            "total_emergency_contacts": sum(len(u['emergency_contacts']) for u in data['users']),
            "recent_registrations": len([
                u for u in data['users'] 
                if (datetime.utcnow() - datetime.fromisoformat(u['created_at'])).days <= 7
            ])
        }
        
        return stats

def main():
    """Main function to run the user tracker"""
    tracker = UserTracker()
    
    print("She-Guard User Tracker")
    print("="*50)
    
    while True:
        print("\nOptions:")
        print("1. Update user data from database")
        print("2. Display all users")
        print("3. Show user statistics")
        print("4. Auto-refresh (updates every 30 seconds)")
        print("5. Exit")
        
        choice = input("\nEnter your choice (1-5): ").strip()
        
        if choice == '1':
            print("\n🔄 Updating user data from database...")
            tracker.save_users_to_file()
        
        elif choice == '2':
            tracker.display_users()
        
        elif choice == '3':
            stats = tracker.get_user_stats()
            if stats:
                print("\nUSER STATISTICS")
                print("-"*30)
                print(f"Total Users: {stats['total_users']}")
                print(f"Active Users: {stats['active_users']}")
                print(f"Users with Emergency Contacts: {stats['users_with_contacts']}")
                print(f"Total Emergency Contacts: {stats['total_emergency_contacts']}")
                print(f"Recent Registrations (7 days): {stats['recent_registrations']}")
        
        elif choice == '4':
            print("\nAuto-refresh mode (Press Ctrl+C to stop)")
            try:
                import time
                while True:
                    tracker.save_users_to_file()
                    print(f"Next update in 30 seconds...")
                    time.sleep(30)
            except KeyboardInterrupt:
                print("\nAuto-refresh stopped")
        
        elif choice == '5':
            print("\nGoodbye!")
            break
        
        else:
            print("\nInvalid choice. Please try again.")

if __name__ == "__main__":
    main()