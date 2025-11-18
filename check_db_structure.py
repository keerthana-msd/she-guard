#!/usr/bin/env python3

import sqlite3

def check_db_structure():
    conn = sqlite3.connect('instance/shedb.sqlite3')
    cursor = conn.cursor()
    
    # Get all table names
    cursor.execute("SELECT name FROM sqlite_master WHERE type='table';")
    tables = cursor.fetchall()
    
    print("Tables in database:")
    for table in tables:
        print(f"- {table[0]}")
    
    conn.close()

if __name__ == "__main__":
    check_db_structure()