import logging
from flask import request, g
import time

def register_logging(app):
    @app.before_request
    def log_request_info():
        g.start_time = time.time()
        app.logger.info(f"➡️  {request.method} {request.path}")
    
    @app.after_request
    def log_response_info(response):
        if hasattr(g, 'start_time'):
            duration = time.time() - g.start_time
            status_emoji = "✅" if response.status_code < 400 else "❌"
            print(f"{status_emoji} {response.status_code} {request.method} {request.path} ({duration*1000:.0f}ms)")
        return response
