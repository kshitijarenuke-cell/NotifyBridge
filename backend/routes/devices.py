"""
routes/devices.py
Device token management: add, list, and delete device tokens.
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from bson import ObjectId
from datetime import datetime, timezone

devices_bp = Blueprint("devices", __name__)
_db = None


def init_devices(db):
    global _db
    _db = db


def _serialize(doc):
    doc["_id"] = str(doc["_id"])
    return doc


# ─── POST /device-token ────────────────────────────────────────────────────────

@devices_bp.route("/device-token", methods=["POST"])
@jwt_required()
def add_device_token():
    """
    Register a new device token.
    Body: { user_id, device_token, platform }
    """
    data         = request.get_json(silent=True) or {}
    user_id      = data.get("user_id", "").strip()
    device_token = data.get("device_token", "").strip()
    platform     = data.get("platform", "").strip()

    if not user_id or not device_token or not platform:
        return jsonify({"error": "user_id, device_token, and platform are required"}), 400

    doc = {
        "user_id":      user_id,
        "device_token": device_token,
        "platform":     platform,
        "created_at":   datetime.now(timezone.utc).isoformat(),
    }
    result = _db.device_tokens.insert_one(doc)

    return jsonify({"message": "Device token registered", "id": str(result.inserted_id)}), 201


# ─── GET /device-token ─────────────────────────────────────────────────────────

@devices_bp.route("/device-token", methods=["GET"])
@jwt_required()
def get_device_tokens():
    """Return all registered device tokens."""
    docs = list(_db.device_tokens.find().sort("created_at", -1))
    return jsonify([_serialize(d) for d in docs]), 200


# ─── DELETE /device-token/<id> ─────────────────────────────────────────────────

@devices_bp.route("/device-token/<token_id>", methods=["DELETE"])
@jwt_required()
def delete_device_token(token_id):
    """Delete a device token by its MongoDB _id."""
    try:
        result = _db.device_tokens.delete_one({"_id": ObjectId(token_id)})
    except Exception:
        return jsonify({"error": "Invalid token ID"}), 400

    if result.deleted_count == 0:
        return jsonify({"error": "Device token not found"}), 404

    return jsonify({"message": "Device token deleted"}), 200
