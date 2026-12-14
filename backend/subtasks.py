"""
Subtask routes (checklist steps inside a task): /api/tasks/<id>/subtasks and /api/subtasks/<id>.

Each route sends back the whole parent task (with all its subtasks), so the
frontend can simply swap the updated task into its list.
"""

from flask import Blueprint, jsonify

from helpers import error, read_body, read_done, read_text
from models import Subtask, Task, db

# See tasks.py for what a Blueprint is. Every route below gets the "/api" prefix.
bp = Blueprint("subtasks", __name__, url_prefix="/api")


@bp.post("/tasks/<int:task_id>/subtasks")
def create_subtask(task_id):
    """Add a step to a task, from JSON like {"title": "Write introduction"}."""
    task = db.session.get(Task, task_id)
    if task is None:
        return error("task not found", 404)
    data = read_body()
    title = read_text(data, "title")
    if not title:
        return error("title is required")
    if len(title) > 200:
        return error("title must be 200 characters or less")

    db.session.add(Subtask(task_id=task.id, title=title))
    db.session.commit()
    return jsonify(task.to_dict()), 201


@bp.patch("/subtasks/<int:subtask_id>")
def update_subtask(subtask_id):
    """Rename a step and/or tick it off: {"title": "..."} and/or {"done": true}."""
    subtask = db.session.get(Subtask, subtask_id)
    if subtask is None:
        return error("subtask not found", 404)
    data = read_body()

    if "title" in data:
        title = read_text(data, "title")
        if not title:
            return error("title cannot be empty")
        if len(title) > 200:
            return error("title must be 200 characters or less")
        subtask.title = title
    if "done" in data:
        subtask.done = read_done(data)

    db.session.commit()
    return jsonify(subtask.task.to_dict())


@bp.delete("/subtasks/<int:subtask_id>")
def delete_subtask(subtask_id):
    """Remove a step. Returns the parent task (not 204), so the list can update."""
    subtask = db.session.get(Subtask, subtask_id)
    if subtask is None:
        return error("subtask not found", 404)
    task = subtask.task
    db.session.delete(subtask)
    db.session.commit()
    return jsonify(task.to_dict())
