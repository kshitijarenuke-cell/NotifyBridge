"""
routes/notifications.py
Routes for sending notifications and retrieving history.
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required, get_jwt_identity
from bson import ObjectId
from datetime import datetime, timezone

from models.notification import make_notification
from services.queue_processor import enqueue_notification

notifications_bp = Blueprint("notifications", __name__)
_db = None


def init_notifications(db):
    global _db
    _db = db


def _serialize(doc: dict) -> dict:
    """Convert MongoDB document to JSON-serializable dict."""
    doc["_id"] = str(doc["_id"])
    return doc


# ─── POST /notifications/send ─────────────────────────────────────────────────

@notifications_bp.route("/notifications/send", methods=["POST"])
@jwt_required()
def send_notification():
    """
    Create and enqueue a new notification.
    Body: { title, message, platform, device_token, priority?, scheduled_at? }
    """
    data = request.get_json(silent=True) or {}
    title        = data.get("title", "").strip()
    message      = data.get("message", "").strip()
    platform     = data.get("platform", "").strip()
    device_token = data.get("device_token", "").strip()
    priority     = data.get("priority", "normal").strip()
    scheduled_at = data.get("scheduled_at")

    if not title or not message or not platform or not device_token:
        return jsonify({"error": "title, message, platform, and device_token are required"}), 400

    current_user = get_jwt_identity()
    doc = make_notification(
        title=title,
        message=message,
        platform=platform,
        device_token=device_token,
        priority=priority,
        scheduled_at=scheduled_at,
        created_by=current_user,
    )

    result   = _db.notifications.insert_one(doc)
    notif_id = str(result.inserted_id)

    # Push to background processing queue
    enqueue_notification(doc, notif_id)

    return jsonify({
        "message": "Notification queued successfully",
        "notification_id": notif_id,
    }), 201


# ─── GET /notifications ───────────────────────────────────────────────────────

@notifications_bp.route("/notifications", methods=["GET"])
@jwt_required()
def get_notifications():
    """Return all notifications (most recent first), with optional limit."""
    limit = int(request.args.get("limit", 50))
    docs = list(
        _db.notifications.find()
        .sort("created_at", -1)
        .limit(limit)
    )
    return jsonify([_serialize(d) for d in docs]), 200


# ─── GET /notifications/history ───────────────────────────────────────────────

@notifications_bp.route("/notifications/history", methods=["GET"])
@jwt_required()
def notification_history():
    """
    Return notifications with optional filtering.
    Query params: status (pending|delivered|failed), platform, search (title substring)
    """
    query: dict = {}

    status   = request.args.get("status")
    platform = request.args.get("platform")
    search   = request.args.get("search")

    if status and status != "all":
        query["status"] = status
    if platform and platform != "all":
        query["platform"] = platform
    if search:
        query["title"] = {"$regex": search, "$options": "i"}

    docs = list(
        _db.notifications.find(query)
        .sort("created_at", -1)
        .limit(200)
    )
    return jsonify([_serialize(d) for d in docs]), 200
