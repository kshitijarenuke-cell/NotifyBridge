"""
services/queue_processor.py
Background FIFO queue that simulates notification delivery with retry logic.

Design:
  - A single Python queue.Queue instance is shared across the app.
  - A daemon thread pulls items off the queue one at a time (FIFO).
  - For each notification it simulates delivery (random success/fail).
  - On failure it retries up to MAX_RETRY_ATTEMPTS times.
  - After each attempt a delivery_log document is written to MongoDB.
  - The notification document is updated to 'delivered' or 'failed'.
  - A thread-safe in-memory list `queue_snapshot` mirrors what's in the queue
    so the /queue endpoint can return the current state without draining it.
"""

import random
import threading
import time
import queue
from datetime import datetime, timezone
from typing import List, Dict, Any, Optional

from bson import ObjectId


# ─── Shared state ────────────────────────────────────────────────────────────

# The actual FIFO queue (holds notification dicts enriched with a queue_id)
notification_queue: queue.Queue = queue.Queue()

# Thread-safe snapshot visible to the /queue endpoint
_snapshot_lock = threading.Lock()
_queue_snapshot: List[Dict[str, Any]] = []    # [{queue_id, notification_id, title, status, position}]

# Global references set by init_queue_processor()
_db = None
_config = None


# ─── Public helpers ───────────────────────────────────────────────────────────

def enqueue_notification(notification_doc: dict, notification_id: str) -> None:
    """
    Add a notification to the processing queue.
    Called by the /notifications/send route after inserting into MongoDB.
    """
    item: Dict[str, Any] = {
        "notification_id": notification_id,
        "title": notification_doc.get("title", ""),
        "platform": notification_doc.get("platform", ""),
        "status": "waiting",          # waiting → processing → delivered/failed
    }
    with _snapshot_lock:
        item["position"] = len(_queue_snapshot) + 1
        _queue_snapshot.append(item)

    notification_queue.put(item)


def get_queue_snapshot() -> List[Dict[str, Any]]:
    """Return a copy of the current queue snapshot (thread-safe)."""
    with _snapshot_lock:
        # Re-number positions in case items have been processed
        result = []
        for i, item in enumerate(_queue_snapshot):
            result.append({**item, "position": i + 1})
        return result


# ─── Queue processor thread ───────────────────────────────────────────────────

def _update_snapshot_status(notification_id: str, status: str) -> None:
    """Update the status of an item in the snapshot (thread-safe)."""
    with _snapshot_lock:
        for item in _queue_snapshot:
            if item["notification_id"] == notification_id:
                item["status"] = status
                break


def _remove_from_snapshot(notification_id: str) -> None:
    """Remove a completed item from the snapshot (thread-safe)."""
    with _snapshot_lock:
        global _queue_snapshot
        _queue_snapshot = [
            i for i in _queue_snapshot if i["notification_id"] != notification_id
        ]


def _simulate_delivery() -> bool:
    """Simulate a delivery attempt. Returns True on success."""
    success_rate = _config.DELIVERY_SUCCESS_RATE if _config else 0.75
    return random.random() < success_rate


def _process_item(item: Dict[str, Any]) -> None:
    """
    Process a single notification with retry logic.
    Writes delivery_log entries and updates the notification status in MongoDB.
    """
    notification_id = item["notification_id"]
    max_retries = _config.MAX_RETRY_ATTEMPTS if _config else 3
    interval    = _config.QUEUE_PROCESS_INTERVAL if _config else 2

    _update_snapshot_status(notification_id, "processing")

    delivered = False
    for attempt in range(1, max_retries + 1):
        time.sleep(interval)   # Simulate network latency
        success = _simulate_delivery()

        log = {
            "notification_id": notification_id,
            "attempt": attempt,
            "delivery_status": "success" if success else "failed",
            "error_message": None if success else "Simulated delivery failure on attempt %d" % attempt,
            "timestamp": datetime.now(timezone.utc).isoformat(),
        }

        if _db is not None:
            _db.delivery_logs.insert_one(log)

        if success:
            delivered = True
            break

    # Final status update in MongoDB
    final_status = "delivered" if delivered else "failed"
    if _db is not None:
        _db.notifications.update_one(
            {"_id": ObjectId(notification_id)},
            {"$set": {"status": final_status}},
        )

    _update_snapshot_status(notification_id, final_status)
    # Keep it visible briefly so the UI shows the result, then remove
    time.sleep(3)
    _remove_from_snapshot(notification_id)


def _worker() -> None:
    """Background daemon thread — continuously processes the queue."""
    while True:
        try:
            item = notification_queue.get(block=True, timeout=1)
            _process_item(item)
            notification_queue.task_done()
        except queue.Empty:
            continue
        except Exception as e:
            print("[QueueProcessor] Error processing item: %s" % e)


# ─── Initialiser (called from app.py) ─────────────────────────────────────────

def init_queue_processor(db, config) -> None:
    """
    Initialise the processor with the shared MongoDB database handle and config.
    Starts the background worker thread (daemon=True so it dies with the process).
    """
    global _db, _config
    _db = db
    _config = config

    thread = threading.Thread(target=_worker, daemon=True, name="QueueProcessor")
    thread.start()
    print("[QueueProcessor] Background worker started.")
