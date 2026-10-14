"""
Macrion Flask Application Server
Serves modular frontend assets and provides REST API.
"""

import os
from flask import Flask, send_from_directory, render_template, jsonify
from .database import init_db
from .routes.api import api_bp

# Paths
BASE_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
FRONTEND_DIR = os.path.join(BASE_DIR, "frontend")
TEMPLATES_DIR = os.path.join(os.path.dirname(__file__), "templates")


def create_app():
    """Application factory."""
    app = Flask(
        __name__,
        static_folder=FRONTEND_DIR,
        template_folder=TEMPLATES_DIR
    )

    # Initialize Database
    init_db()

    # Register Blueprints
    app.register_blueprint(api_bp)

    # Simple CORS support and disable cache for local development
    @app.after_request
    def add_dev_headers(response):
        response.headers["Access-Control-Allow-Origin"] = "*"
        response.headers["Access-Control-Allow-Headers"] = "Content-Type,Authorization"
        response.headers["Access-Control-Allow-Methods"] = "GET,PUT,POST,DELETE,OPTIONS"
        response.headers["Cache-Control"] = "no-store, no-cache, must-revalidate, max-age=0"
        response.headers["Pragma"] = "no-cache"
        response.headers["Expires"] = "0"
        return response

    # Serve Frontend Single Page Application
    @app.route("/")
    def index():
        return send_from_directory(FRONTEND_DIR, "index.html")

    # Serve static assets from frontend
    @app.route("/<path:path>")
    def static_proxy(path):
        file_path = os.path.join(FRONTEND_DIR, path)
        if os.path.exists(file_path) and os.path.isfile(file_path):
            return send_from_directory(FRONTEND_DIR, path)

        if path.startswith("frontend/"):
            stripped = path[len("frontend/"):]
            sub_path = os.path.join(FRONTEND_DIR, stripped)
            if os.path.exists(sub_path) and os.path.isfile(sub_path):
                return send_from_directory(FRONTEND_DIR, stripped)

        base_path = os.path.join(BASE_DIR, path)
        if os.path.exists(base_path) and os.path.isfile(base_path):
            return send_from_directory(BASE_DIR, path)

        return send_from_directory(FRONTEND_DIR, "index.html")

    return app


if __name__ == "__main__":
    app = create_app()
    port = int(os.environ.get("PORT", 5001))
    print(f"\n🚀 Macrion Audio Server running at http://localhost:{port}")
    print(f"📦 API endpoints available at http://localhost:{port}/api")
    print(f"🎨 Serving frontend from {FRONTEND_DIR}\n")
    app.run(host="0.0.0.0", port=port, debug=True)
