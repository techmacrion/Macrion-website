#!/usr/bin/env python3
"""
Macrion Platform Launcher
Usage: python3 run_server.py
"""

import sys
import os

# Ensure project root is in python path
sys.path.insert(0, os.path.abspath(os.path.dirname(__file__)))

from backend.app import create_app

if __name__ == "__main__":
    app = create_app()
    port = int(os.environ.get("PORT", 5001))
    print("=" * 60)
    print("  🎧 MACRION ONE — SOUND ARCHITECTURE SERVER")
    print("=" * 60)
    print(f"  Local URL:      http://localhost:{port}")
    print(f"  Health Check:   http://localhost:{port}/api/health")
    print(f"  Product API:    http://localhost:{port}/api/product")
    print(f"  Pre-orders API: http://localhost:{port}/api/preorders")
    print("=" * 60)
    app.run(host="0.0.0.0", port=port, debug=True)
