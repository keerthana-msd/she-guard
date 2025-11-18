#!/usr/bin/env python3

import sqlite3
import os

def cleanup_users():
    """Remove all users except Pavithra's account"""
    
    db_path = 'instance/shedb.sqlite3'
    
    if not os.path.exists(db_path):
        print("Database not found!")
        return
    
    try:
        conn = sqlite3.connect(db_path)
        cursor = conn.cursor()
        
        # Find Pavithra's user ID
        cursor.execute("SELECT id, username, email FROM users WHERE username LIKE '%pavithra%' OR email LIKE '%pavithra%'")
        pavithra_users = cursor.fetchall()
        
        if not pavithra_users:
            print("No Pavithra user found!")
            return
        
        print("Found Pavithra users:")
        for user in pavithra_users:
            print(f"ID: {user[0]}, Username: {user[1]}, Email: {user[2]}")
        
        # Keep the first Pavithra user found
        pavithra_id = pavithra_users[0][0]
        
        # Delete all other users and their related data
        cursor.execute("DELETE FROM contacts WHERE user_id != ?", (pavithra_id,))
        cursor.execute("DELETE FROM sos_alerts WHERE user_id != ?", (pavithra_id,))
        cursor.execute("DELETE FROM logs WHERE user_id != ?", (pavithra_id,))
        cursor.execute("DELETE FROM checkins WHERE user_id != ?", (pavithra_id,))
        cursor.execute("DELETE FROM users WHERE id != ?", (pavithra_id,))
        
        conn.commit()
        
        # Verify cleanup
        cursor.execute("SELECT COUNT(*) FROM users")
        user_count = cursor.fetchone()[0]
        
        cursor.execute("SELECT username, email FROM users")
        remaining_user = cursor.fetchone()
        
        print(f"\nCleanup completed!")
        print(f"Remaining users: {user_count}")
        print(f"User: {remaining_user[0]} ({remaining_user[1]})")
        
        conn.close()
        
    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    cleanup_users()