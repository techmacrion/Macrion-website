#!/usr/bin/env python3
"""
Macrion Platform Launcher
Usage: python run_server.py

Environment:
  PORT         Port to listen on (default 5001)
  HOST         Address to listen on (default 127.0.0.1, this computer only).
               Use 0.0.0.0 to open the site from your phone on the same Wi-Fi.
  FLASK_DEBUG  Set to 1 for auto-reload and the debugger. Never use it with HOST=0.0.0.0.
  ADMIN_TOKEN  Password for the admin page, at least 12 characters.
"""

import os
import sys

# Ensure project root is in python path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from backend.app import create_app

if __name__ == "__main__":
    app = create_app()
    port = int(os.environ.get("PORT", 5001))
    host = os.environ.get("HOST", "127.0.0.1")
    print(f"Macrion running at http://localhost:{port}  (order: /order, admin: /admin)")
    app.run(host=host, port=port, debug=os.environ.get("FLASK_DEBUG") == "1")
