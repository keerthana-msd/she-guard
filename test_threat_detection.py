#!/usr/bin/env python3

from backend import create_app
from backend.services.threat_detector import ThreatDetector
from backend.services.emergency_actions import EmergencyActions
import asyncio

def test_threat_detection():
    """Test threat detection with sample messages"""
    
    app = create_app()
    
    with app.app_context():
        detector = ThreatDetector()
        
        # Test messages that should trigger alerts
        test_messages = [
            "help someone following me",
            "im...",
            "scared cant talk",
            "emergency help!!!",
            "someone behind me",
            "help123!!!"
        ]
        
        print("🔍 Testing Threat Detection System")
        print("=" * 50)
        
        for message in test_messages:
            print(f"\n📝 Testing: '{message}'")
            analysis = detector.analyze_threat_level(message)
            
            print(f"   Threat Level: {analysis['threat_level']}")
            print(f"   Threat Score: {analysis['threat_score']:.2f}")
            print(f"   Actions: {analysis['required_actions']}")
            print(f"   Confidence: {analysis['analysis_confidence']:.2f}")
            
            if analysis['threat_level'] in ['high', 'critical']:
                print(f"   🚨 ALERT: {detector.get_emergency_response(analysis)}")

if __name__ == "__main__":
    test_threat_detection()