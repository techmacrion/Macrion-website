"""
Macrion Flask Application Server
Serves the frontend folder and the REST API.
"""

import os
from flask import Flask, request, send_from_directory
from .database import init_db
from .routes.api import api_bp

FRONTEND_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.abspath(__file__))), "frontend")
LONG_CACHE = (".png", ".webp", ".otf", ".min.js")


def create_app():
    """Application factory."""
    # static_folder is off so that the routes below are the only way to a file.
    app = Flask(__name__, static_folder=None)

    init_db()
    app.register_blueprint(api_bp)

    @app.after_request
    def set_cache_headers(response):
        if request.path.startswith("/api/"):
            response.headers["Cache-Control"] = "no-store"
        elif response.status_code == 200 and request.path.endswith(LONG_CACHE):
            response.headers["Cache-Control"] = "public, max-age=86400"
        # Everything else keeps Flask's "no-cache" plus ETag: always fresh, cheap to recheck.
        return response

    @app.route("/")
    def index():
        return send_from_directory(FRONTEND_DIR, "index.html")

    @app.route("/order")
    def order_page():
        return send_from_directory(FRONTEND_DIR, "order.html")

    @app.route("/admin")
    def admin_page():
        # Only an empty shell: the orders come from the API, which checks the password.
        return send_from_directory(FRONTEND_DIR, "admin.html")

    # Only files inside frontend/ are public. Never serve the project root: it
    # holds .env.local, the source code and the local database.
    @app.route("/<path:path>")
    def frontend_file(path):
        return send_from_directory(FRONTEND_DIR, path)

    return app
