#!/usr/bin/env python3
"""
Auto User Sync - Automatically updates user data file
Run this script to keep user data synchronized
"""

import time
import json
from datetime import datetime
from user_tracker import UserTracker

def auto_sync():
    """Continuously sync user data"""
    tracker = UserTracker()
    
    print("Auto User Sync Started")
    print("Monitoring user registrations...")
    print("Press Ctrl+C to stop")
    print("-" * 50)
    
    last_count = 0
    
    try:
        while True:
            # Update user data
            tracker.save_users_to_file()
            
            # Check for new users
            data = tracker.load_users_from_file()
            if data:
                current_count = data['total_users']
                
                if current_count > last_count:
                    new_users = current_count - last_count
                    print(f"NEW: {new_users} new user(s) registered!")
                    
                    # Show latest users
                    latest_users = sorted(data['users'], 
                                        key=lambda x: x['created_at'], 
                                        reverse=True)[:new_users]
                    
                    for user in latest_users:
                        print(f"   USER: {user['username']} ({user['email']})")
                
                last_count = current_count
                print(f"Total users: {current_count} | Last check: {datetime.now().strftime('%H:%M:%S')}")
            
            # Wait 10 seconds before next check
            time.sleep(10)
            
    except KeyboardInterrupt:
        print("\nAuto sync stopped")
        print("Final user data saved to users_data.json")

if __name__ == "__main__":
    auto_sync()