"""
Brain note routes: /api/brain and /api/brain/<id>.
"""

from flask import Blueprint, jsonify

from helpers import error, read_body, read_text
from models import BrainNote, Task, db

# See tasks.py for what a Blueprint is. Every route below gets the "/api" prefix.
bp = Blueprint("brain", __name__, url_prefix="/api")


@bp.get("/brain")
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


@bp.post("/brain")
def create_brain_note():
    """Save a note from JSON like {"task_id": 3, "note": "Decorators wrap functions"}."""
    data = read_body()
    text = read_text(data, "note")
    if not text:
        return error("note is required")
    if len(text) > 300:
        return error("note must be 300 characters or less")

    # The topic comes from the task; tasks without a topic go under "General"
    task_id = data.get("task_id")
    if task_id is not None and type(task_id) is not int:
        return error("task_id must be a whole number")
    task = db.session.get(Task, task_id) if task_id is not None else None
    if task_id is not None and task is None:
        return error("task not found", 404)
    topic = (task.topic if task else None) or "General"

    note = BrainNote(task_id=task_id, topic=topic, note=text)
    db.session.add(note)
    db.session.commit()
    return jsonify(note.to_dict()), 201


@bp.delete("/brain/<int:note_id>")
def delete_brain_note(note_id):
    """Delete one Brain note."""
    note = db.session.get(BrainNote, note_id)
    if note is None:
        return error("note not found", 404)
    db.session.delete(note)
    db.session.commit()
    return "", 204
