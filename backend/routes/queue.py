"""
routes/queue.py
Exposes the current in-memory queue snapshot via GET /queue.
"""

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required

from services.queue_processor import get_queue_snapshot

queue_bp = Blueprint("queue", __name__)


@queue_bp.route("/queue", methods=["GET"])
@jwt_required()
def get_queue():
    """
    Return the current state of the processing queue.
    Response: [{ position, notification_id, title, platform, status }]
    """
    snapshot = get_queue_snapshot()
    return jsonify(snapshot), 200
