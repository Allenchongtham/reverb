"""
Small helpers shared by every group of routes (tasks.py, subtasks.py, brain.py).
"""

from flask import jsonify, request


def error(message, status=400):
    """Small helper so every error response has the same shape."""
    return jsonify({"error": message}), status


# ---------- Reading what the browser sent ----------


class BadInput(Exception):
    """
    Raised when a request contains the wrong kind of data. create_app() in app.py
    turns it into a 400 answer, so the routes don't each need a try/except.
    """


def read_body():
    """The JSON the browser sent, as a dict. {} if there was none."""
    data = request.get_json(silent=True)
    if data is None:
        return {}
    if not isinstance(data, dict):
        raise BadInput("the request body must be a JSON object")
    return data


def read_text(data, field):
    """A text field without the spaces around it. "" if it's missing or null."""
    value = data.get(field)
    if value is None:
        return ""
    if not isinstance(value, str):
        raise BadInput(f"{field} must be text")
    return value.strip()


def read_done(data):
    """The "done" field, which must be true or false."""
    if not isinstance(data["done"], bool):
        raise BadInput("done must be true or false")
    return data["done"]
