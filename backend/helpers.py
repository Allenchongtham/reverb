"""
Small helpers shared by every group of routes (tasks.py, subtasks.py, brain.py).
"""

from flask import jsonify


def error(message, status=400):
    """Small helper so every error response has the same shape."""
    return jsonify({"error": message}), status
