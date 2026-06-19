"""
routes/templates.py
Notification template management: create, list, update, delete.
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import jwt_required
from bson import ObjectId
from datetime import datetime, timezone

templates_bp = Blueprint("templates", __name__)
_db = None

# Default templates seeded on first request if collection is empty
DEFAULT_TEMPLATES = [
    {
        "template_name": "Welcome",
        "title": "Welcome to NotifyBridge! 🎉",
        "message_body": "We're excited to have you on board. Explore your dashboard and start sending notifications today!",
    },
    {
        "template_name": "Order Delivered",
        "title": "Your Order Has Been Delivered 📦",
        "message_body": "Great news! Your order has been successfully delivered. Thank you for shopping with us.",
    },
    {
        "template_name": "Payment Successful",
        "title": "Payment Received ✅",
        "message_body": "Your payment was processed successfully. A receipt has been sent to your registered email.",
    },
    {
        "template_name": "Promotional Offer",
        "title": "Exclusive Offer Just for You 🎁",
        "message_body": "Don't miss out! Use code NOTIFY25 for 25% off your next purchase. Offer valid for 48 hours.",
    },
]


def init_templates(db):
    global _db
    _db = db
    # Seed defaults if collection is empty
    if _db.templates.count_documents({}) == 0:
        now = datetime.now(timezone.utc).isoformat()
        for t in DEFAULT_TEMPLATES:
            _db.templates.insert_one({**t, "created_at": now})


def _serialize(doc):
    doc["_id"] = str(doc["_id"])
    return doc


# ─── POST /template ───────────────────────────────────────────────────────────

@templates_bp.route("/template", methods=["POST"])
@jwt_required()
def create_template():
    data         = request.get_json(silent=True) or {}
    name         = data.get("template_name", "").strip()
    title        = data.get("title", "").strip()
    message_body = data.get("message_body", "").strip()

    if not name or not title or not message_body:
        return jsonify({"error": "template_name, title, and message_body are required"}), 400

    doc = {
        "template_name": name,
        "title":         title,
        "message_body":  message_body,
        "created_at":    datetime.now(timezone.utc).isoformat(),
    }
    result = _db.templates.insert_one(doc)
    return jsonify({"message": "Template created", "id": str(result.inserted_id)}), 201


# ─── GET /template ────────────────────────────────────────────────────────────

@templates_bp.route("/template", methods=["GET"])
@jwt_required()
def get_templates():
    docs = list(_db.templates.find().sort("created_at", -1))
    return jsonify([_serialize(d) for d in docs]), 200


# ─── PUT /template/<id> ───────────────────────────────────────────────────────

@templates_bp.route("/template/<tmpl_id>", methods=["PUT"])
@jwt_required()
def update_template(tmpl_id):
    data = request.get_json(silent=True) or {}
    updates = {}
    for field in ("template_name", "title", "message_body"):
        if field in data:
            updates[field] = data[field].strip()

    if not updates:
        return jsonify({"error": "No fields to update"}), 400

    try:
        result = _db.templates.update_one({"_id": ObjectId(tmpl_id)}, {"$set": updates})
    except Exception:
        return jsonify({"error": "Invalid template ID"}), 400

    if result.matched_count == 0:
        return jsonify({"error": "Template not found"}), 404

    return jsonify({"message": "Template updated"}), 200


# ─── DELETE /template/<id> ────────────────────────────────────────────────────

@templates_bp.route("/template/<tmpl_id>", methods=["DELETE"])
@jwt_required()
def delete_template(tmpl_id):
    try:
        result = _db.templates.delete_one({"_id": ObjectId(tmpl_id)})
    except Exception:
        return jsonify({"error": "Invalid template ID"}), 400

    if result.deleted_count == 0:
        return jsonify({"error": "Template not found"}), 404

    return jsonify({"message": "Template deleted"}), 200
