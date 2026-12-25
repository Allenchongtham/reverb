"""
Flask JSON API for the to-do app.

Run it with:   python app.py        (add FLASK_DEBUG=1 for debug mode)
It listens on http://localhost:5000 and every route lives under /api.

The routes themselves live in tasks.py, subtasks.py and brain.py.
This file only builds the app and connects everything.
"""

import os

from flask import Flask
from sqlalchemy import inspect, text

import brain
import subtasks
import tasks
from helpers import BadInput, error
from models import db


def create_app(config=None):
    """
    Build and return the Flask app. This is the "app factory" pattern:
    importing this file creates nothing (no app, no database tables).
    The app is only made when create_app() is called.

    `config` (optional): settings that replace the defaults. The tests use
    create_app({"SQLALCHEMY_DATABASE_URI": "sqlite://"}) to get a fresh app with
    a temporary in-memory database, so your real todo.db is never touched.
    """
    app = Flask(__name__)

    # SQLite stores the whole database in a single file. Flask-SQLAlchemy puts a
    # relative path like this inside the "instance/" folder (which is git-ignored).
    app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"

    # Only answer requests addressed to this computer by name ("localhost" or
    # "127.0.0.1"; the port doesn't matter). Anything else gets a 400.
    # Why: a trick called "DNS rebinding" lets a bad website point its own name
    # at your computer and then talk to this API from your browser. Its requests
    # still carry its own name, so this check turns them away.
    app.config["TRUSTED_HOSTS"] = ["localhost", "127.0.0.1"]

    if config:
        app.config.update(config)  # overrides, e.g. a test database

    db.init_app(app)

    # Plug in each group of routes (see the Blueprint in each file)
    app.register_blueprint(tasks.bp)
    app.register_blueprint(subtasks.bp)
    app.register_blueprint(brain.bp)

    # When a route raises BadInput (see helpers.py), answer 400 with its message
    app.register_error_handler(BadInput, lambda problem: error(str(problem)))

    # Create the tables if they don't exist yet, then add any new columns.
    # Safe to run every startup.
    with app.app_context():
        db.create_all()
        add_missing_columns()

    return app


def add_missing_columns():
    """
    db.create_all() creates missing *tables*, but it never changes a table that
    already exists. So when we add a new column to a model, an older todo.db
    won't have it yet. This adds any such columns (empty) so old data keeps working.
    """
    new_columns = {"task": {"repeat_days": "VARCHAR(20)", "due_date": "DATE"}}
    inspector = inspect(db.engine)
    for table, columns in new_columns.items():
        existing = {column["name"] for column in inspector.get_columns(table)}
        for name, sql_type in columns.items():
            if name not in existing:
                db.session.execute(text(f"ALTER TABLE {table} ADD COLUMN {name} {sql_type}"))
    db.session.commit()


if __name__ == "__main__":
    # Debug mode auto-reloads the server when you save a file and shows detailed
    # error pages. Those pages let anyone who can open them run Python code, so
    # debug is OFF unless you turn it on yourself:  FLASK_DEBUG=1 python app.py
    debug = os.environ.get("FLASK_DEBUG") == "1"
    create_app().run(debug=debug, port=5000)
