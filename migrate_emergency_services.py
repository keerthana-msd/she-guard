#!/usr/bin/env python3
"""
Migration script to add emergency_services column to contacts table
"""

import sqlite3
import json
import os

def migrate_database():
    db_path = os.path.join('instance', 'shedb.sqlite3')
    
    if not os.path.exists(db_path):
        print("Database not found. Will be created with updated schema.")
        return
    
    conn = sqlite3.connect(db_path)
    cursor = conn.cursor()
    
    try:
        # Check if emergency_services column exists
        cursor.execute("PRAGMA table_info(contacts)")
        columns = [column[1] for column in cursor.fetchall()]
        
        if 'emergency_services' not in columns:
            print("Adding emergency_services column to contacts table...")
            
            # Add the column with default value
            default_services = json.dumps({
                "police": True,
                "fire": True, 
                "ambulance": True,
                "women": True,
                "child": True,
                "tourist": True
            })
            
            cursor.execute(f"""
                ALTER TABLE contacts 
                ADD COLUMN emergency_services TEXT DEFAULT '{default_services}'
            """)
            
            # Update existing records with default values
            cursor.execute(f"""
                UPDATE contacts 
                SET emergency_services = '{default_services}' 
                WHERE emergency_services IS NULL
            """)
            
            conn.commit()
            print("Successfully added emergency_services column")
        else:
            print("emergency_services column already exists")
            
    except Exception as e:
        print(f"Migration failed: {e}")
        conn.rollback()
    finally:
        conn.close()

if __name__ == "__main__":
    migrate_database()