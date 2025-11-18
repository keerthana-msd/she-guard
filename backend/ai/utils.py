# backend/ai/utils.py

import os
import json

def load_json(filepath):
    """
    Load a JSON file from disk.
    """
    if not os.path.exists(filepath):
        raise FileNotFoundError(f"File not found: {filepath}")
    with open(filepath, 'r', encoding='utf-8') as f:
        return json.load(f)

def save_json(data, filepath):
    """
    Save data as JSON to disk.
    """
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, ensure_ascii=False, indent=4)

def normalize_text(text):
    """
    Additional text normalization you might need.
    """
    return text.strip().lower()

# Add more helpers as needed for your AI pipeline here.
