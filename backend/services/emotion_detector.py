import re
import json
from datetime import datetime

class EmotionDetector:
    def __init__(self):
        # Emotional keywords with weights
        self.emotion_keywords = {
            'fear': {
                'keywords': ['scared', 'afraid', 'terrified', 'panic', 'frightened', 'worried', 'anxious', 'nervous', 'threatened', 'unsafe'],
                'weight': 0.8
            },
            'stress': {
                'keywords': ['stressed', 'overwhelmed', 'pressure', 'tense', 'exhausted', 'tired', 'burden', 'struggling', 'difficult'],
                'weight': 0.7
            },
            'urgency': {
                'keywords': ['help', 'emergency', 'urgent', 'now', 'immediately', 'quick', 'fast', 'asap', 'hurry', 'please'],
                'weight': 0.9
            },
            'danger': {
                'keywords': ['danger', 'threat', 'attack', 'violence', 'hurt', 'harm', 'abuse', 'stalking', 'following', 'suspicious'],
                'weight': 1.0
            },
            'sadness': {
                'keywords': ['sad', 'depressed', 'crying', 'upset', 'heartbroken', 'lonely', 'hopeless', 'miserable'],
                'weight': 0.6
            },
            'anger': {
                'keywords': ['angry', 'furious', 'mad', 'rage', 'frustrated', 'annoyed', 'irritated', 'pissed'],
                'weight': 0.7
            }
        }
        
        # Safety indicators
        self.safety_indicators = {
            'unsafe': ['unsafe', 'not safe', 'danger', 'threatened', 'followed', 'stalked', 'harassed', 'attacked'],
            'safe': ['safe', 'okay', 'fine', 'good', 'secure', 'protected', 'calm', 'peaceful']
        }
        
        # Urgency patterns
        self.urgency_patterns = [
            r'\b(help|emergency|urgent|now|immediately)\b',
            r'[!]{2,}',  # Multiple exclamation marks
            r'[A-Z]{3,}',  # All caps words
            r'\b(please|pls)\s+(help|urgent)\b'
        ]

    def analyze_text(self, text):
        """Analyze text for emotional and safety states"""
        if not text:
            return self._default_state()
            
        text_lower = text.lower()
        
        # Calculate emotion scores
        emotion_scores = {}
        for emotion, data in self.emotion_keywords.items():
            score = 0
            for keyword in data['keywords']:
                if keyword in text_lower:
                    score += data['weight']
            emotion_scores[emotion] = min(score, 1.0)  # Cap at 1.0
        
        # Detect safety state
        safety_state = self._detect_safety_state(text_lower)
        
        # Detect urgency level
        urgency_level = self._detect_urgency(text)
        
        # Calculate overall risk level
        risk_level = self._calculate_risk_level(emotion_scores, safety_state, urgency_level)
        
        # Generate response recommendation
        response_type = self._get_response_type(emotion_scores, safety_state, urgency_level, risk_level)
        
        return {
            'timestamp': datetime.now().isoformat(),
            'emotions': emotion_scores,
            'safety_state': safety_state,
            'urgency_level': urgency_level,
            'risk_level': risk_level,
            'response_type': response_type,
            'dominant_emotion': max(emotion_scores.items(), key=lambda x: x[1])[0] if any(emotion_scores.values()) else 'neutral'
        }

    def _detect_safety_state(self, text):
        """Detect if user feels safe or unsafe"""
        unsafe_count = sum(1 for indicator in self.safety_indicators['unsafe'] if indicator in text)
        safe_count = sum(1 for indicator in self.safety_indicators['safe'] if indicator in text)
        
        if unsafe_count > safe_count:
            return 'unsafe'
        elif safe_count > unsafe_count:
            return 'safe'
        else:
            return 'neutral'

    def _detect_urgency(self, text):
        """Detect urgency level in text"""
        urgency_score = 0
        
        for pattern in self.urgency_patterns:
            matches = len(re.findall(pattern, text, re.IGNORECASE))
            urgency_score += matches * 0.3
        
        if urgency_score >= 0.8:
            return 'high'
        elif urgency_score >= 0.4:
            return 'medium'
        else:
            return 'low'

    def _calculate_risk_level(self, emotions, safety_state, urgency_level):
        """Calculate overall risk level"""
        risk_score = 0
        
        # Emotion contribution
        high_risk_emotions = ['fear', 'danger', 'urgency']
        for emotion in high_risk_emotions:
            risk_score += emotions.get(emotion, 0) * 0.4
        
        # Safety state contribution
        if safety_state == 'unsafe':
            risk_score += 0.5
        elif safety_state == 'safe':
            risk_score -= 0.2
        
        # Urgency contribution
        urgency_weights = {'high': 0.4, 'medium': 0.2, 'low': 0.0}
        risk_score += urgency_weights.get(urgency_level, 0)
        
        # Normalize to 0-1 range
        risk_score = max(0, min(1, risk_score))
        
        if risk_score >= 0.7:
            return 'critical'
        elif risk_score >= 0.5:
            return 'high'
        elif risk_score >= 0.3:
            return 'medium'
        else:
            return 'low'

    def _get_response_type(self, emotions, safety_state, urgency_level, risk_level):
        """Determine appropriate response type"""
        if risk_level == 'critical' or safety_state == 'unsafe':
            return 'emergency_support'
        elif emotions.get('fear', 0) > 0.6 or emotions.get('danger', 0) > 0.5:
            return 'safety_guidance'
        elif emotions.get('stress', 0) > 0.6 or emotions.get('sadness', 0) > 0.6:
            return 'emotional_support'
        elif urgency_level == 'high':
            return 'urgent_assistance'
        else:
            return 'general_support'

    def _default_state(self):
        """Return default emotional state"""
        return {
            'timestamp': datetime.now().isoformat(),
            'emotions': {emotion: 0.0 for emotion in self.emotion_keywords.keys()},
            'safety_state': 'neutral',
            'urgency_level': 'low',
            'risk_level': 'low',
            'response_type': 'general_support',
            'dominant_emotion': 'neutral'
        }

    def get_contextual_response(self, analysis_result):
        """Generate contextual response based on analysis"""
        response_type = analysis_result['response_type']
        dominant_emotion = analysis_result['dominant_emotion']
        
        responses = {
            'emergency_support': [
                "I sense you might be in danger. Would you like me to trigger an SOS alert?",
                "Your safety is my priority. Should I contact your guardians immediately?",
                "I'm detecting an emergency situation. Let me help you get assistance right away."
            ],
            'safety_guidance': [
                "I can sense you're feeling unsafe. Here are some immediate safety steps you can take...",
                "Your safety matters. Would you like me to share your location with trusted contacts?",
                "I'm here to help keep you safe. Let's work through this together."
            ],
            'emotional_support': [
                "I can tell you're going through a difficult time. I'm here to support you.",
                "It's okay to feel this way. Would you like some coping strategies or someone to talk to?",
                "You're not alone. Let me help you feel better and safer."
            ],
            'urgent_assistance': [
                "I understand this is urgent. How can I help you right now?",
                "I'm ready to assist you immediately. What do you need?",
                "Let me help you quickly. What's the most important thing right now?"
            ],
            'general_support': [
                "I'm here to help. What's on your mind?",
                "How can I assist you today?",
                "I'm listening. What would you like to talk about?"
            ]
        }
        
        import random
        return random.choice(responses.get(response_type, responses['general_support']))