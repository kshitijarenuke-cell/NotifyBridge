"""
app.py — NotifyBridge Flask application entry point.

Startup sequence:
  1. Load config
  2. Connect to MongoDB
  3. Initialise JWT
  4. Register all route blueprints
  5. Start background queue processor thread
  6. Run Flask dev server
"""

from flask import Flask
from flask_cors import CORS
from flask_jwt_extended import JWTManager
from pymongo import MongoClient
from datetime import timedelta

from config import Config

# Route blueprints
from routes.auth import auth_bp, init_auth
from routes.notifications import notifications_bp, init_notifications
from routes.queue import queue_bp
from routes.analytics import analytics_bp, init_analytics
from routes.devices import devices_bp, init_devices
from routes.templates import templates_bp, init_templates

# Background queue processor
from services.queue_processor import init_queue_processor


def create_app() -> Flask:
    app = Flask(__name__)

    # ── Config ─────────────────────────────────────────────────────────────────
    app.config["JWT_SECRET_KEY"]            = Config.JWT_SECRET_KEY
    app.config["JWT_ACCESS_TOKEN_EXPIRES"]  = timedelta(seconds=Config.JWT_ACCESS_TOKEN_EXPIRES)

    # ── Extensions ─────────────────────────────────────────────────────────────
    CORS(app, resources={r"/*": {"origins": "*"}})   # Allow all origins (dev mode)
    JWTManager(app)

    # ── MongoDB ────────────────────────────────────────────────────────────────
    client = MongoClient(Config.MONGO_URI)
    db     = client[Config.DB_NAME]
    print(f"[App] Connected to MongoDB database: {Config.DB_NAME}")

    # ── Inject DB into each module ─────────────────────────────────────────────
    init_auth(db)
    init_notifications(db)
    init_analytics(db)
    init_devices(db)
    init_templates(db)   # also seeds default templates

    # ── Register blueprints ────────────────────────────────────────────────────
    app.register_blueprint(auth_bp)
    app.register_blueprint(notifications_bp)
    app.register_blueprint(queue_bp)
    app.register_blueprint(analytics_bp)
    app.register_blueprint(devices_bp)
    app.register_blueprint(templates_bp)

    # ── Background queue processor ─────────────────────────────────────────────
    init_queue_processor(db, Config)

    # ── Health check ───────────────────────────────────────────────────────────
    @app.route("/health")
    def health():
        return {"status": "ok", "app": "NotifyBridge"}, 200

    return app


if __name__ == "__main__":
    app = create_app()
    print("[App] NotifyBridge backend running on http://localhost:5001")
    app.run(host="0.0.0.0", port=5001, debug=Config.DEBUG)
