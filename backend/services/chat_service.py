PREDEFINED_RESPONSES = {
    "how to stay safe": "Stay aware of your surroundings and report any suspicious activity.",
    "what should i do in emergency": "Press the SOS button or say 'Help me' to quickly alert your trusted contacts.",
    # Add more responses here
}

def get_chatbot_response(question: str) -> str:
    question_lower = question.lower()
    for key in PREDEFINED_RESPONSES:
        if key in question_lower:
            return PREDEFINED_RESPONSES[key]
    return "Sorry, I don't have an answer for that. Stay safe!"
