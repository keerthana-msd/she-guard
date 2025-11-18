from flask import request, jsonify
from collections import defaultdict
import time

RATE_LIMIT = 100  # max requests per window
PER_SECONDS = 60  # time window in seconds

clients = defaultdict(list)

def rate_limit_middleware(app):
    @app.before_request
    def limit_remote_addr():
        ip = request.remote_addr
        now = time.time()
        window_start = now - PER_SECONDS
        
        requests = [t for t in clients[ip] if t > window_start]
        clients[ip] = requests
        
        if len(requests) >= RATE_LIMIT:
            return jsonify({"error": "Too many requests. Please slow down."}), 429
        
        clients[ip].append(now)
