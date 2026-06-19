"""
routes/analytics.py
Aggregates delivery stats from MongoDB and returns them via GET /analytics.
"""

from flask import Blueprint, jsonify
from flask_jwt_extended import jwt_required

analytics_bp = Blueprint("analytics", __name__)
_db = None


def init_analytics(db):
    global _db
    _db = db


@analytics_bp.route("/analytics", methods=["GET"])
@jwt_required()
def get_analytics():
    """
    Compute analytics on-the-fly from the notifications collection.
    Returns overall counts plus a platform breakdown.
    """
    pipeline_overall = [
        {
            "$group": {
                "_id": "$status",
                "count": {"$sum": 1},
            }
        }
    ]

    pipeline_platform = [
        {
            "$group": {
                "_id": "$platform",
                "total": {"$sum": 1},
                "delivered": {
                    "$sum": {"$cond": [{"$eq": ["$status", "delivered"]}, 1, 0]}
                },
                "failed": {
                    "$sum": {"$cond": [{"$eq": ["$status", "failed"]}, 1, 0]}
                },
                "pending": {
                    "$sum": {"$cond": [{"$eq": ["$status", "pending"]}, 1, 0]}
                },
            }
        }
    ]

    status_counts = {doc["_id"]: doc["count"] for doc in _db.notifications.aggregate(pipeline_overall)}
    platform_stats = list(_db.notifications.aggregate(pipeline_platform))

    total     = sum(status_counts.values())
    delivered = status_counts.get("delivered", 0)
    failed    = status_counts.get("failed", 0)
    pending   = status_counts.get("pending", 0)
    success_rate = round((delivered / total * 100), 1) if total > 0 else 0

    return jsonify({
        "total_sent":    total,
        "delivered":     delivered,
        "failed":        failed,
        "pending":       pending,
        "success_rate":  success_rate,
        "platform_breakdown": platform_stats,
        "recent_logs":   _get_recent_logs(),
    }), 200


def _get_recent_logs():
    """Return the 10 most recent delivery log entries."""
    logs = list(
        _db.delivery_logs.find()
        .sort("timestamp", -1)
        .limit(10)
    )
    for log in logs:
        log["_id"] = str(log["_id"])
    return logs
