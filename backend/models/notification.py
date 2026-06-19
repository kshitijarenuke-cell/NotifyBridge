"""
models/notification.py
Factory functions that return properly-shaped MongoDB documents for notifications.
"""

from datetime import datetime, timezone
from typing import Optional


def make_notification(
    title: str,
    message: str,
    platform: str,
    device_token: str,
    priority: str = "normal",
    scheduled_at: Optional[str] = None,
    created_by: Optional[str] = None,
) -> dict:
    """
    Return a dict ready to be inserted into the `notifications` collection.

    Status starts as 'pending' — the queue processor will update it to
    'delivered' or 'failed' after processing.
    """
    return {
        "title": title,
        "message": message,
        "platform": platform,           # android | ios | web | desktop | iot
        "device_token": device_token,
        "priority": priority,           # low | normal | high
        "scheduled_at": scheduled_at,   # ISO string or None
        "status": "pending",            # pending | delivered | failed
        "created_at": datetime.now(timezone.utc).isoformat(),
        "created_by": created_by,
    }
