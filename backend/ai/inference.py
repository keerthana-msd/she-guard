# backend/ai/inference.py

from backend.ai.model import model_instance
from backend.ai.preprocess import preprocess_text

def predict_text_category(text):
    """Preprocess then use model to predict the category."""
    clean_text = preprocess_text(text)
    return model_instance.predict(clean_text)
