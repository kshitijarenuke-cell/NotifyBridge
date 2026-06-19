"""
routes/auth.py
Authentication routes: /register and /login
"""

from flask import Blueprint, request, jsonify
from flask_jwt_extended import create_access_token
import bcrypt
from datetime import datetime, timezone

auth_bp = Blueprint("auth", __name__)
_db = None


def init_auth(db):
    """Inject the shared MongoDB database handle."""
    global _db
    _db = db


# ─── POST /register ────────────────────────────────────────────────────────────

@auth_bp.route("/register", methods=["POST"])
def register():
    """
    Register a new user.
    Body: { name, email, password }
    Returns: { message } on success or { error } on failure.
    """
    data = request.get_json(silent=True) or {}
    name     = data.get("name", "").strip()
    email    = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not name or not email or not password:
        return jsonify({"error": "name, email, and password are required"}), 400

    # Check for existing user
    if _db.users.find_one({"email": email}):
        return jsonify({"error": "A user with this email already exists"}), 409

    # Hash password with bcrypt
    hashed = bcrypt.hashpw(password.encode("utf-8"), bcrypt.gensalt())

    _db.users.insert_one({
        "name": name,
        "email": email,
        "password": hashed.decode("utf-8"),
        "created_at": datetime.now(timezone.utc).isoformat(),
    })

    return jsonify({"message": "User registered successfully"}), 201


# ─── POST /login ───────────────────────────────────────────────────────────────

@auth_bp.route("/login", methods=["POST"])
def login():
    """
    Authenticate a user and return a JWT access token.
    Body: { email, password }
    Returns: { access_token, user: { name, email } }
    """
    data = request.get_json(silent=True) or {}
    email    = data.get("email", "").strip().lower()
    password = data.get("password", "")

    if not email or not password:
        return jsonify({"error": "email and password are required"}), 400

    user = _db.users.find_one({"email": email})
    if not user:
        return jsonify({"error": "Invalid email or password"}), 401

    # Verify password
    if not bcrypt.checkpw(password.encode("utf-8"), user["password"].encode("utf-8")):
        return jsonify({"error": "Invalid email or password"}), 401

    # Create JWT (identity = email string)
    access_token = create_access_token(identity=email)

    return jsonify({
        "access_token": access_token,
        "user": {
            "name":  user["name"],
            "email": user["email"],
        },
    }), 200
