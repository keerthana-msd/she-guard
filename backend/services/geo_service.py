import requests

def get_location_from_coordinates(latitude: float, longitude: float) -> str:
    """
    Convert latitude and longitude to a human-readable address using free geocoding service.
    """
    try:
        # Use OpenStreetMap Nominatim (free geocoding service)
        url = f"https://nominatim.openstreetmap.org/reverse?format=json&lat={latitude}&lon={longitude}&zoom=18&addressdetails=1"
        
        headers = {
            'User-Agent': 'SheGuard-SOS-System/1.0'
        }
        
        response = requests.get(url, headers=headers, timeout=5)
        
        if response.status_code == 200:
            data = response.json()
            
            if 'display_name' in data:
                # Extract meaningful address parts
                address = data.get('address', {})
                
                # Build readable address
                parts = []
                
                # Add house number and road
                if address.get('house_number') and address.get('road'):
                    parts.append(f"{address['house_number']} {address['road']}")
                elif address.get('road'):
                    parts.append(address['road'])
                
                # Add area/suburb
                if address.get('suburb'):
                    parts.append(address['suburb'])
                elif address.get('neighbourhood'):
                    parts.append(address['neighbourhood'])
                
                # Add city
                if address.get('city'):
                    parts.append(address['city'])
                elif address.get('town'):
                    parts.append(address['town'])
                elif address.get('village'):
                    parts.append(address['village'])
                
                # Add state and country
                if address.get('state'):
                    parts.append(address['state'])
                if address.get('country'):
                    parts.append(address['country'])
                
                if parts:
                    readable_address = ', '.join(parts)
                    return f"{readable_address} (GPS: {latitude:.6f}, {longitude:.6f})"
                else:
                    return data['display_name'][:100] + f" (GPS: {latitude:.6f}, {longitude:.6f})"
            
        # Fallback to coordinates if geocoding fails
        return f"GPS: {latitude:.6f}, {longitude:.6f}"
        
    except Exception as e:
        print(f"Geocoding failed: {e}")
        return f"GPS: {latitude:.6f}, {longitude:.6f}"
