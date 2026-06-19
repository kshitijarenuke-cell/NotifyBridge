"""
config.py — Central configuration for NotifyBridge backend.
All environment-dependent values can be overridden via a .env file.
"""

import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    # MongoDB
    MONGO_URI = os.getenv("MONGO_URI", "mongodb://localhost:27017/")
    DB_NAME   = os.getenv("DB_NAME", "notifybridge")

    # JWT
    JWT_SECRET_KEY    = os.getenv("JWT_SECRET_KEY", "notifybridge-super-secret-key-2024")
    JWT_ACCESS_TOKEN_EXPIRES = 86400   # 24 hours in seconds

    # Queue processor
    QUEUE_PROCESS_INTERVAL = float(os.getenv("QUEUE_PROCESS_INTERVAL", "2"))  # seconds per item
    MAX_RETRY_ATTEMPTS     = int(os.getenv("MAX_RETRY_ATTEMPTS", "3"))
    DELIVERY_SUCCESS_RATE  = float(os.getenv("DELIVERY_SUCCESS_RATE", "0.75"))  # 75% success

    # Flask
    DEBUG = os.getenv("FLASK_DEBUG", "true").lower() == "true"
