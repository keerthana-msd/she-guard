#!/usr/bin/env python3
"""Test location services"""

from backend.services.geo_service import get_location_from_coordinates

def test_locations():
    # Test different locations
    locations = [
        (12.9716, 77.5946, "Bangalore, India"),
        (40.7128, -74.0060, "New York, USA"),
        (51.5074, -0.1278, "London, UK"),
        (28.6139, 77.2090, "Delhi, India")
    ]
    
    for lat, lng, expected in locations:
        print(f"\nTesting: {expected}")
        print(f"Coordinates: {lat}, {lng}")
        result = get_location_from_coordinates(lat, lng)
        print(f"Result: {result}")
        print("-" * 50)

if __name__ == "__main__":
    test_locations()