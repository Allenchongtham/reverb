"""
Flask JSON API for the to-do app.

Run it with:   python app.py
It listens on http://localhost:5000 and every route lives under /api.
"""

from flask import Flask, jsonify, request
from flask_cors import CORS

from models import BrainNote, Task, db, utc_now

VALID_PANELS = ("daily", "learning")

app = Flask(__name__)

# SQLite stores the whole database in a single file. Flask-SQLAlchemy puts a
# relative path like this inside the "instance/" folder (which is git-ignored).
app.config["SQLALCHEMY_DATABASE_URI"] = "sqlite:///todo.db"

# CORS lets the React dev server (a different port) call this API from the browser.
CORS(app)

db.init_app(app)

# Create the tables if they don't exist yet. Safe to run every startup.
with app.app_context():
    db.create_all()


def error(message, status=400):
    """Small helper so every error response has the same shape."""
    return jsonify({"error": message}), status


# ---------- Tasks ----------


@app.get("/api/tasks")
def list_tasks():
    """List tasks. Optional ?panel=daily or ?panel=learning to filter."""
    panel = request.args.get("panel")
    query = Task.query
    if panel:
        if panel not in VALID_PANELS:
            return error("panel must be 'daily' or 'learning'")
        query = query.filter_by(panel=panel)
    tasks = query.order_by(Task.created_at.desc()).all()
    return jsonify([task.to_dict() for task in tasks])


@app.post("/api/tasks")
def create_task():
    """Create a task from JSON like {"title": "...", "panel": "daily"}."""
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    panel = data.get("panel")

    if not title:
        return error("title is required")
    if panel not in VALID_PANELS:
        return error("panel must be 'daily' or 'learning'")

    # Topic only makes sense for learning tasks; ignore it for daily ones.
    topic = (data.get("topic") or "").strip() or None
    if panel == "daily":
        topic = None

    task = Task(title=title, panel=panel, topic=topic)
    db.session.add(task)
    db.session.commit()
    return jsonify(task.to_dict()), 201  # 201 = "Created"


@app.patch("/api/tasks/<int:task_id>")
def update_task(task_id):
    """Update any of: title, topic, done. Only the fields you send are changed."""
    task = db.session.get(Task, task_id)
    if task is None:
        return error("task not found", 404)

    data = request.get_json(silent=True) or {}

    if "title" in data:
        title = (data["title"] or "").strip()
        if not title:
            return error("title cannot be empty")
        task.title = title

    if "topic" in data and task.panel == "learning":
        task.topic = (data["topic"] or "").strip() or None

    if "done" in data:
        task.done = bool(data["done"])
        # Remember when it was finished (used later for "today's progress").
        task.completed_at = utc_now() if task.done else None

    db.session.commit()
    return jsonify(task.to_dict())


@app.delete("/api/tasks/<int:task_id>")
def delete_task(task_id):
    """Delete a task."""
    task = db.session.get(Task, task_id)
    if task is None:
        return error("task not found", 404)
    # Keep this task's Brain notes, just unlink them from the deleted task
    BrainNote.query.filter_by(task_id=task_id).update({"task_id": None})
    db.session.delete(task)
    db.session.commit()
    return "", 204  # 204 = "No Content" (success, nothing to send back)


# ---------- Brain notes ----------


@app.get("/api/brain")
def list_brain_notes():
    """
    All notes grouped by topic, newest first, as a list like:
    [{"topic": "Python", "notes": [{...}, {...}]}, {"topic": "Git", "notes": [...]}]
    The topic with the most recent note comes first.
    """
    notes = BrainNote.query.order_by(BrainNote.created_at.desc(), BrainNote.id.desc()).all()

    groups = {}  # topic -> list of notes. Python dicts keep insertion order,
    for note in notes:  # so topics end up ordered by their newest note.
        groups.setdefault(note.topic, []).append(note.to_dict())

    return jsonify([{"topic": topic, "notes": items} for topic, items in groups.items()])


@app.post("/api/brain")
def create_brain_note():
    """Save a note from JSON like {"task_id": 3, "note": "Decorators wrap functions"}."""
    data = request.get_json(silent=True) or {}
    text = (data.get("note") or "").strip()
    if not text:
        return error("note is required")
    if len(text) > 300:
        return error("note must be 300 characters or less")

    # The topic comes from the task; tasks without a topic go under "General"
    task_id = data.get("task_id")
    task = db.session.get(Task, task_id) if task_id is not None else None
    if task_id is not None and task is None:
        return error("task not found", 404)
    topic = (task.topic if task else None) or "General"

    note = BrainNote(task_id=task_id, topic=topic, note=text)
    db.session.add(note)
    db.session.commit()
    return jsonify(note.to_dict()), 201


@app.delete("/api/brain/<int:note_id>")
def delete_brain_note(note_id):
    """Delete one Brain note."""
    note = db.session.get(BrainNote, note_id)
    if note is None:
        return error("note not found", 404)
    db.session.delete(note)
    db.session.commit()
    return "", 204


if __name__ == "__main__":
    # debug=True auto-reloads the server when you save a file.
    app.run(debug=True, port=5000)
