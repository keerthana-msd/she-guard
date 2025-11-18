import re
import json
from datetime import datetime
import requests

class ThreatDetector:
    def __init__(self):
        # Critical danger patterns
        self.danger_patterns = [
            r'\b(help|emergency|danger|attack|threat|scared|afraid|following|stalking)\b',
            r'\b(im\.{3,}|i\.{3,}|\.{3,}help|\.{3,}scared)\b',  # Interrupted messages
            r'[0-9]{3,}[!@#$%^&*()]{2,}',  # Numbers with symbols (panic typing)
            r'[A-Z]{5,}',  # All caps (panic)
            r'\b(cant|can\'t|wont|won\'t)\s+(talk|speak|call)\b',  # Can't talk situations
            r'\b(someone|man|person)\s+(following|behind|watching|chasing)\b',
            r'\b(trapped|stuck|locked|hiding)\b',
            r'\b(violence|hurt|harm|abuse|hit|punch)\b'
        ]
        
        # Distress keywords with severity levels
        self.distress_keywords = {
            'critical': ['help', 'emergency', 'attack', 'violence', 'hurt', 'harm', 'danger', 'threat'],
            'high': ['scared', 'afraid', 'following', 'stalking', 'trapped', 'hiding', 'panic'],
            'medium': ['worried', 'nervous', 'unsafe', 'uncomfortable', 'suspicious'],
            'low': ['concerned', 'anxious', 'uneasy']
        }
        
        # Interrupted message patterns (indicating distress)
        self.interrupted_patterns = [
            r'\b\w+\.\.\.$',  # Word ending with dots
            r'^\w{1,3}$',     # Very short messages
            r'\b(im|i)\s*$',  # Incomplete "I'm"
            r'\w+[!@#$%^&*()]+$'  # Word with symbols
        ]

    def analyze_threat_level(self, text, voice_data=None):
        """Analyze text and voice for threat indicators"""
        if not text:
            return self._safe_state()
            
        text_lower = text.lower().strip()
        
        # Check for critical patterns
        threat_score = 0
        detected_patterns = []
        
        # Pattern matching
        for pattern in self.danger_patterns:
            if re.search(pattern, text_lower):
                threat_score += 0.3
                detected_patterns.append(pattern)
        
        # Keyword analysis
        for severity, keywords in self.distress_keywords.items():
            for keyword in keywords:
                if keyword in text_lower:
                    if severity == 'critical':
                        threat_score += 0.4
                    elif severity == 'high':
                        threat_score += 0.3
                    elif severity == 'medium':
                        threat_score += 0.2
                    else:
                        threat_score += 0.1
        
        # Interrupted message detection
        for pattern in self.interrupted_patterns:
            if re.search(pattern, text):
                threat_score += 0.25
                detected_patterns.append('interrupted_message')
        
        # Unusual typing patterns
        if self._detect_panic_typing(text):
            threat_score += 0.2
            detected_patterns.append('panic_typing')
        
        # Voice analysis (if available)
        if voice_data:
            voice_threat = self._analyze_voice_sentiment(voice_data)
            threat_score += voice_threat
        
        # Determine threat level
        if threat_score >= 0.7:
            threat_level = 'critical'
        elif threat_score >= 0.5:
            threat_level = 'high'
        elif threat_score >= 0.3:
            threat_level = 'medium'
        else:
            threat_level = 'low'
        
        # Determine required actions
        actions = self._determine_actions(threat_level, detected_patterns, text_lower)
        
        return {
            'timestamp': datetime.now().isoformat(),
            'threat_level': threat_level,
            'threat_score': min(threat_score, 1.0),
            'detected_patterns': detected_patterns,
            'required_actions': actions,
            'original_text': text,
            'analysis_confidence': self._calculate_confidence(threat_score, detected_patterns)
        }

    def _detect_panic_typing(self, text):
        """Detect panic typing patterns"""
        # Multiple punctuation
        if re.search(r'[!@#$%^&*()]{3,}', text):
            return True
        
        # Repeated characters
        if re.search(r'(.)\1{3,}', text):
            return True
        
        # Mixed case in unusual patterns
        if re.search(r'[a-z][A-Z][a-z][A-Z]', text):
            return True
        
        # Numbers mixed with letters randomly
        if re.search(r'[0-9][a-zA-Z][0-9]', text):
            return True
        
        return False

    def _analyze_voice_sentiment(self, voice_data):
        """Analyze voice for stress indicators (simulated AI analysis)"""
        # Simulate voice analysis based on text patterns
        # In real implementation, this would use voice processing
        threat_indicators = 0
        
        if voice_data.get('speaking_rate', 'normal') == 'fast':
            threat_indicators += 0.2
        
        if voice_data.get('volume', 'normal') == 'whisper':
            threat_indicators += 0.3
        
        if voice_data.get('tone', 'normal') in ['shaky', 'panicked']:
            threat_indicators += 0.4
        
        return min(threat_indicators, 0.5)

    def _determine_actions(self, threat_level, patterns, text):
        """Determine what actions should be taken"""
        actions = []
        
        if threat_level == 'critical':
            actions.extend([
                'trigger_sos',
                'send_live_location',
                'start_recording',
                'notify_guardians_immediately',
                'prepare_emergency_call'
            ])
        elif threat_level == 'high':
            actions.extend([
                'send_live_location',
                'notify_guardians_discreetly',
                'start_recording',
                'offer_sos'
            ])
        elif threat_level == 'medium':
            actions.extend([
                'check_safety_status',
                'offer_location_sharing',
                'suggest_safety_measures'
            ])
        
        # Specific pattern-based actions
        if 'interrupted_message' in patterns:
            actions.append('immediate_location_ping')
        
        if any('following' in text or 'stalking' in text for text in [text]):
            actions.extend(['send_live_location', 'start_recording'])
        
        if 'cant talk' in text or 'can\'t talk' in text:
            actions.extend(['silent_mode_sos', 'text_based_assistance'])
        
        return list(set(actions))  # Remove duplicates

    def _calculate_confidence(self, score, patterns):
        """Calculate confidence in threat detection"""
        base_confidence = min(score * 0.8, 0.8)
        pattern_bonus = len(patterns) * 0.05
        return min(base_confidence + pattern_bonus, 0.95)

    def _safe_state(self):
        """Return safe state analysis"""
        return {
            'timestamp': datetime.now().isoformat(),
            'threat_level': 'low',
            'threat_score': 0.0,
            'detected_patterns': [],
            'required_actions': [],
            'original_text': '',
            'analysis_confidence': 0.9
        }

    def get_emergency_response(self, analysis_result):
        """Generate appropriate emergency response"""
        threat_level = analysis_result['threat_level']
        actions = analysis_result['required_actions']
        
        responses = {
            'critical': "🚨 EMERGENCY DETECTED - I'm immediately alerting your guardians and sharing your live location. Stay calm, help is coming.",
            'high': "⚠️ I sense you might be in danger. I'm sharing your location with guardians and starting safety protocols.",
            'medium': "I'm concerned about your safety. Would you like me to share your location or contact someone?",
            'low': "I'm here if you need help. Stay safe and don't hesitate to reach out."
        }
        
        return responses.get(threat_level, responses['low'])