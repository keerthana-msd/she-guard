# backend/ai/model.py

THREAT_KEYWORDS = ['help', 'emergency', 'danger', 'urgent', 'sos', 'attack', 'assault']

class SHEGuardAIModel:
    def __init__(self):
        # In a real model, you might load ML weights here.
        pass

    def predict(self, processed_text):
        # If any threat keyword appears, flag as threat
        for keyword in THREAT_KEYWORDS:
            if keyword in processed_text:
                return 'threat'
        return 'safe'

model_instance = SHEGuardAIModel()
