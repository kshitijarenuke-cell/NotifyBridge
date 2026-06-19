"""
models/delivery_log.py
Factory function for delivery attempt log documents stored in `delivery_logs`.
"""

from datetime import datetime, timezone
from typing import Optional


def make_delivery_log(
    notification_id: str,
    attempt: int,
    delivery_status: str,  # "success" | "failed"
    error_message: Optional[str] = None,
) -> dict:
    """
    Each row represents a single delivery attempt.
    Multiple rows can exist for one notification if retries occurred.
    """
    return {
        "notification_id": notification_id,
        "attempt": attempt,                   # 1, 2, or 3
        "delivery_status": delivery_status,   # success | failed
        "error_message": error_message,
        "timestamp": datetime.now(timezone.utc).isoformat(),
    }
