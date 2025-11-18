import requests
import json
from datetime import datetime, time
import re
from flask import current_app

class SafetyPathAdvisor:
    def __init__(self):
        # Safety data based on common patterns and crime statistics
        self.danger_zones = {
            'bangalore': {
                'high_risk': ['8th main road', 'shivaji nagar', 'kr market', 'chickpet', 'commercial street late night'],
                'medium_risk': ['brigade road after 10pm', 'mg road late night', 'forum mall area'],
                'safe_zones': ['koramangala', 'indiranagar', 'whitefield', 'electronic city', 'jayanagar']
            },
            'mumbai': {
                'high_risk': ['dharavi', 'kurla east', 'govandi', 'mankhurd'],
                'medium_risk': ['andheri east late night', 'borivali east', 'malad east'],
                'safe_zones': ['bandra', 'juhu', 'powai', 'hiranandani', 'lower parel']
            },
            'delhi': {
                'high_risk': ['gb road', 'paharganj late night', 'old delhi narrow lanes', 'yamuna pushta'],
                'medium_risk': ['karol bagh evening', 'lajpat nagar', 'sarojini nagar'],
                'safe_zones': ['cp', 'khan market', 'gk', 'vasant kunj', 'gurgaon sector 29']
            }
        }
        
        # Time-based safety rules
        self.time_safety_rules = {
            'night': {'start': 22, 'end': 6, 'risk_multiplier': 2.0},
            'late_evening': {'start': 20, 'end': 22, 'risk_multiplier': 1.5},
            'early_morning': {'start': 6, 'end': 8, 'risk_multiplier': 1.2}
        }
        
        # Transportation safety scores
        self.transport_safety = {
            'auto': {'day': 0.7, 'night': 0.4},
            'taxi': {'day': 0.8, 'night': 0.6},
            'uber': {'day': 0.9, 'night': 0.8},
            'ola': {'day': 0.9, 'night': 0.8},
            'bus': {'day': 0.6, 'night': 0.3},
            'metro': {'day': 0.9, 'night': 0.7},
            'walking': {'day': 0.5, 'night': 0.2}
        }

    def analyze_route_safety(self, from_location, to_location, travel_time=None, transport_mode='walking'):
        """Analyze route safety and provide recommendations"""
        try:
            # Parse locations
            from_loc = self._parse_location(from_location)
            to_loc = self._parse_location(to_location)
            
            # Determine travel time
            if not travel_time:
                travel_time = datetime.now().strftime('%H:%M')
            
            # Get route analysis
            route_analysis = self._analyze_route_segments(from_loc, to_loc, travel_time, transport_mode)
            
            # Generate recommendations
            recommendations = self._generate_safety_recommendations(route_analysis, travel_time, transport_mode)
            
            return {
                'from': from_loc,
                'to': to_loc,
                'travel_time': travel_time,
                'transport_mode': transport_mode,
                'safety_score': route_analysis['overall_safety'],
                'risk_level': route_analysis['risk_level'],
                'recommendations': recommendations,
                'alternative_routes': route_analysis.get('alternatives', []),
                'safety_tips': self._get_contextual_safety_tips(route_analysis, travel_time)
            }
            
        except Exception as e:
            return self._fallback_analysis(from_location, to_location, travel_time)

    def _parse_location(self, location):
        """Parse and normalize location names"""
        location = location.lower().strip()
        
        # Common location mappings
        location_mappings = {
            'koramangala': 'koramangala, bangalore',
            'majestic': 'kempegowda bus station, bangalore',
            'mg road': 'mg road, bangalore',
            'brigade road': 'brigade road, bangalore',
            'indiranagar': 'indiranagar, bangalore',
            'whitefield': 'whitefield, bangalore',
            'electronic city': 'electronic city, bangalore',
            'bandra': 'bandra, mumbai',
            'andheri': 'andheri, mumbai',
            'cp': 'connaught place, delhi',
            'gk': 'greater kailash, delhi'
        }
        
        return location_mappings.get(location, location)

    def _analyze_route_segments(self, from_loc, to_loc, travel_time, transport_mode):
        """Analyze route segments for safety"""
        # Determine city context
        city = self._detect_city(from_loc, to_loc)
        
        # Get danger zones for the city
        city_data = self.danger_zones.get(city, self.danger_zones['bangalore'])
        
        # Calculate base safety score
        safety_score = 0.7  # Base score
        
        # Check if locations are in danger zones
        from_risk = self._assess_location_risk(from_loc, city_data)
        to_risk = self._assess_location_risk(to_loc, city_data)
        
        # Time-based risk adjustment
        time_risk = self._assess_time_risk(travel_time)
        
        # Transport mode safety
        transport_safety = self._get_transport_safety(transport_mode, travel_time)
        
        # Calculate overall safety
        overall_safety = (safety_score - from_risk - to_risk - time_risk) * transport_safety
        overall_safety = max(0.1, min(1.0, overall_safety))
        
        # Determine risk level
        if overall_safety >= 0.7:
            risk_level = 'low'
        elif overall_safety >= 0.4:
            risk_level = 'medium'
        else:
            risk_level = 'high'
        
        return {
            'overall_safety': overall_safety,
            'risk_level': risk_level,
            'from_risk': from_risk,
            'to_risk': to_risk,
            'time_risk': time_risk,
            'transport_safety': transport_safety,
            'city': city
        }

    def _detect_city(self, from_loc, to_loc):
        """Detect city from location names"""
        locations = f"{from_loc} {to_loc}".lower()
        
        if any(area in locations for area in ['koramangala', 'majestic', 'mg road', 'brigade', 'indiranagar', 'whitefield', 'bangalore']):
            return 'bangalore'
        elif any(area in locations for area in ['bandra', 'andheri', 'mumbai', 'borivali', 'malad']):
            return 'mumbai'
        elif any(area in locations for area in ['cp', 'connaught', 'delhi', 'gurgaon', 'noida']):
            return 'delhi'
        else:
            return 'bangalore'  # Default

    def _assess_location_risk(self, location, city_data):
        """Assess risk level of a specific location"""
        location = location.lower()
        
        for high_risk in city_data['high_risk']:
            if high_risk in location:
                return 0.4
        
        for medium_risk in city_data['medium_risk']:
            if medium_risk in location:
                return 0.2
        
        for safe_zone in city_data['safe_zones']:
            if safe_zone in location:
                return -0.1  # Bonus for safe zones
        
        return 0.1  # Default risk

    def _assess_time_risk(self, travel_time):
        """Assess risk based on travel time"""
        try:
            hour = int(travel_time.split(':')[0])
            
            if 22 <= hour or hour <= 6:  # Night time
                return 0.3
            elif 20 <= hour < 22:  # Late evening
                return 0.2
            elif 6 <= hour < 8:  # Early morning
                return 0.1
            else:
                return 0.0  # Day time
                
        except:
            return 0.1

    def _get_transport_safety(self, transport_mode, travel_time):
        """Get safety multiplier for transport mode"""
        try:
            hour = int(travel_time.split(':')[0])
            is_night = 22 <= hour or hour <= 6
            
            mode_safety = self.transport_safety.get(transport_mode.lower(), self.transport_safety['walking'])
            return mode_safety['night'] if is_night else mode_safety['day']
            
        except:
            return 0.7

    def _generate_safety_recommendations(self, analysis, travel_time, transport_mode):
        """Generate contextual safety recommendations"""
        recommendations = []
        
        if analysis['risk_level'] == 'high':
            recommendations.append("⚠️ High risk route detected. Consider postponing travel or using alternative transport.")
            
        if analysis['time_risk'] > 0.2:
            recommendations.append("🌙 Traveling at night increases risk. Consider:")
            recommendations.append("• Use ride-sharing apps (Uber/Ola) instead of walking")
            recommendations.append("• Share live location with guardians")
            recommendations.append("• Avoid poorly lit areas")
            
        if transport_mode.lower() == 'walking' and analysis['time_risk'] > 0.1:
            recommendations.append("🚶‍♀️ Walking safety tips:")
            recommendations.append("• Stay on main roads with good lighting")
            recommendations.append("• Keep phone charged and accessible")
            recommendations.append("• Walk confidently and stay alert")
            
        if analysis['overall_safety'] < 0.5:
            recommendations.append("🛡️ Enhanced safety measures recommended:")
            recommendations.append("• Inform someone about your travel plans")
            recommendations.append("• Keep emergency contacts ready")
            recommendations.append("• Consider traveling with a companion")
            
        return recommendations

    def _get_contextual_safety_tips(self, analysis, travel_time):
        """Get contextual safety tips"""
        tips = []
        
        try:
            hour = int(travel_time.split(':')[0])
            
            if 22 <= hour or hour <= 6:
                tips.extend([
                    "Share live location with trusted contacts",
                    "Use well-lit main roads only",
                    "Keep emergency numbers ready",
                    "Avoid isolated areas and shortcuts"
                ])
            else:
                tips.extend([
                    "Stay aware of surroundings",
                    "Trust your instincts",
                    "Keep valuables secure",
                    "Use reliable transportation"
                ])
                
        except:
            tips = ["Stay alert and trust your instincts", "Keep emergency contacts ready"]
            
        return tips

    def _fallback_analysis(self, from_location, to_location, travel_time):
        """Fallback analysis when parsing fails"""
        return {
            'from': from_location,
            'to': to_location,
            'travel_time': travel_time or 'now',
            'safety_score': 0.6,
            'risk_level': 'medium',
            'recommendations': [
                "Unable to analyze specific route safety",
                "General safety recommendations:",
                "• Use well-lit main roads",
                "• Share location with trusted contacts",
                "• Stay alert and trust instincts"
            ],
            'safety_tips': [
                "Keep emergency contacts ready",
                "Use reliable transportation",
                "Avoid isolated areas"
            ]
        }

    def get_route_advice(self, user_message):
        """Parse user message and provide route advice"""
        # Extract locations and time from user message
        locations = self._extract_locations_from_message(user_message)
        travel_time = self._extract_time_from_message(user_message)
        transport_mode = self._extract_transport_mode(user_message)
        
        if len(locations) >= 2:
            return self.analyze_route_safety(locations[0], locations[1], travel_time, transport_mode)
        else:
            return {
                'error': 'Please specify both starting point and destination',
                'example': 'Try: "I\'m going from Koramangala to Majestic at 9pm"'
            }

    def _extract_locations_from_message(self, message):
        """Extract location names from user message"""
        # Common patterns for location extraction
        patterns = [
            r'from\s+([^to]+)\s+to\s+([^\s]+)',
            r'going\s+([^to]+)\s+to\s+([^\s]+)',
            r'travel\s+([^to]+)\s+to\s+([^\s]+)'
        ]
        
        for pattern in patterns:
            match = re.search(pattern, message.lower())
            if match:
                return [match.group(1).strip(), match.group(2).strip()]
        
        # Fallback: look for common location names
        common_locations = ['koramangala', 'majestic', 'mg road', 'brigade road', 'indiranagar', 'whitefield']
        found_locations = [loc for loc in common_locations if loc in message.lower()]
        
        return found_locations[:2] if len(found_locations) >= 2 else []

    def _extract_time_from_message(self, message):
        """Extract time from user message"""
        time_patterns = [
            r'(\d{1,2}):(\d{2})\s*(am|pm)?',
            r'(\d{1,2})\s*(am|pm)',
            r'at\s+(\d{1,2})',
            r'(\d{1,2})\s*o\'?clock'
        ]
        
        for pattern in time_patterns:
            match = re.search(pattern, message.lower())
            if match:
                return match.group(0)
        
        # Check for relative times
        if 'tonight' in message.lower() or 'evening' in message.lower():
            return '20:00'
        elif 'morning' in message.lower():
            return '08:00'
        elif 'afternoon' in message.lower():
            return '14:00'
        
        return None

    def _extract_transport_mode(self, message):
        """Extract transportation mode from message"""
        message = message.lower()
        
        if any(word in message for word in ['walk', 'walking', 'foot']):
            return 'walking'
        elif any(word in message for word in ['uber', 'ola', 'cab', 'taxi']):
            return 'uber'
        elif any(word in message for word in ['auto', 'rickshaw']):
            return 'auto'
        elif any(word in message for word in ['bus', 'bmtc']):
            return 'bus'
        elif any(word in message for word in ['metro', 'namma metro']):
            return 'metro'
        
        return 'walking'  # Default