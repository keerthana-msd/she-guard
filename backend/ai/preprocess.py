# backend/ai/preprocess.py

import re

def preprocess_text(text):
    """Convert to lowercase, remove punctuation, and extra whitespace."""
    if not text or not isinstance(text, str):
        return ""
    text = text.lower()
    text = re.sub(r'[^\w\s]', ' ', text)
    text = re.sub(r'\s+', ' ', text).strip()
    return text
