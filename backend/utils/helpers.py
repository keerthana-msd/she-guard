from flask import request

def get_auth_token():
    """
    Extract and return the JWT token from the Authorization header.
    """
    auth_header = request.headers.get('Authorization')
    if auth_header and auth_header.startswith('Bearer '):
        return auth_header[7:]
    return None
