from backend.ai.inference import predict_text_category

def analyze_message_service(text):
    category = predict_text_category(text)  # Use the imported function name
    return {"category": category}
