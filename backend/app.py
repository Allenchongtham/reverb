"""
Flask JSON API for the to-do app.

Run it with:   python app.py
It listens on http://localhost:5000 and every route lives under /api.
"""

import os
from datetime import date, timedelta, timezone

from flask import Flask, jsonify, request
from sqlalchemy import inspect, text

from models import BrainNote, Subtask, Task, db, utc_now

VALID_PANELS = ("daily", "learning")

app = Flask(__name__)

# SQLite stores the whole database in a single file. Flask-SQLAlchemy puts a
# relative path like this inside the "instance/" folder (which is git-ignored).
# The tests set REVERB_DATABASE_URI to a temporary in-memory database instead,
# so they never touch your real todo.db. Normally it isn't set and todo.db is used.
app.config["SQLALCHEMY_DATABASE_URI"] = os.environ.get("REVERB_DATABASE_URI", "sqlite:///todo.db")

db.init_app(app)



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


# Create the tables if they don't exist yet, then add any new columns. Safe to run every startup.
with app.app_context():
    db.create_all()
    add_missing_columns()


def error(message, status=400):
    """Small helper so every error response has the same shape."""
    return jsonify({"error": message}), status


# ---------- Recurring tasks ----------


def parse_repeat_days(value):
    """
    Check the repeat_days sent by the browser: a list of weekday numbers 0-6
    (0 = Monday). Returns the string to store, like "0,2,4", or None for
    "doesn't repeat". Raises ValueError if the list is invalid.
    """
    if not value:  # None or [] = no repeat
        return None
    if not isinstance(value, list) or not all(isinstance(day, int) and 0 <= day <= 6 for day in value):
        raise ValueError("repeat_days must be a list of numbers from 0 (Mon) to 6 (Sun)")
    return ",".join(str(day) for day in sorted(set(value)))


def parse_due_date(value):
    """
    Check the due_date sent by the browser: a "YYYY-MM-DD" string, or
    None/"" for "no date". Returns a date object (or None).
    Raises ValueError if it isn't a real date.
    """
    if not value:
        return None
    try:
        return date.fromisoformat(value)
    except (TypeError, ValueError):
        raise ValueError("due_date must be a date like 2026-11-24") from None


def local_date(dt):
    """The calendar date (in this computer's timezone) of a UTC datetime from the database."""
    return dt.replace(tzinfo=timezone.utc).astimezone().date()


def bring_back_recurring_tasks():
    """
    A finished repeating task stays done until its next repeat day comes
    around; then it becomes unfinished again. Example: "Exercise" on Mon/Wed/Fri,
    finished on Monday -> still done on Tuesday -> back on the list on Wednesday.
    """
    today = date.today()
    finished = Task.query.filter(Task.done.is_(True), Task.repeat_days.isnot(None)).all()
    for task in finished:
        days = task.repeat_list()
        finished_on = local_date(task.completed_at) if task.completed_at else today - timedelta(days=7)
        # Was there a repeat day after it was finished, up to and including today?
        # (Checking at most 7 days covers every weekday once.)
        day = finished_on + timedelta(days=1)
        while day <= today and day <= finished_on + timedelta(days=7):
            if day.weekday() in days:
                task.done = False
                task.completed_at = None
                for subtask in task.subtasks:  # its checklist starts fresh too
                    subtask.done = False
                break
            day += timedelta(days=1)
    db.session.commit()


# ---------- Tasks ----------


@app.get("/api/tasks")
def list_tasks():
    """List tasks. Optional ?panel=daily or ?panel=learning to filter."""
    bring_back_recurring_tasks()  # repeating tasks that are due again become unfinished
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
    if len(title) > 200:  # same limit as the database column, String(200)
        return error("title must be 200 characters or less")
    if panel not in VALID_PANELS:
        return error("panel must be 'daily' or 'learning'")

    # Topic only makes sense for learning tasks; ignore it for daily ones.
    topic = (data.get("topic") or "").strip() or None
    if panel == "daily":
        topic = None

    try:
        repeat_days = parse_repeat_days(data.get("repeat_days"))
        due_date = parse_due_date(data.get("due_date"))
    except ValueError as exc:
        return error(str(exc))

    task = Task(title=title, panel=panel, topic=topic, repeat_days=repeat_days, due_date=due_date)
    db.session.add(task)
    db.session.commit()
    return jsonify(task.to_dict()), 201  # 201 = "Created"


@app.patch("/api/tasks/<int:task_id>")
def update_task(task_id):
    """Update any of: title, topic, done, repeat_days, due_date. Only the fields you send are changed."""
    task = db.session.get(Task, task_id)
    if task is None:
        return error("task not found", 404)

    data = request.get_json(silent=True) or {}

    if "title" in data:
        title = (data["title"] or "").strip()
        if not title:
            return error("title cannot be empty")
        if len(title) > 200:
            return error("title must be 200 characters or less")
        task.title = title

    if "topic" in data and task.panel == "learning":
        task.topic = (data["topic"] or "").strip() or None

    if "repeat_days" in data:
        try:
            task.repeat_days = parse_repeat_days(data["repeat_days"])
        except ValueError as exc:
            return error(str(exc))

    if "due_date" in data:
        try:
            task.due_date = parse_due_date(data["due_date"])
        except ValueError as exc:
            return error(str(exc))

    if "done" in data:
        task.done = bool(data["done"])
        # Remember when it was finished (used later for "today's progress").
        task.completed_at = utc_now() if task.done else None
        # A snoozed repeating task was only moved for that one time:
        # once it's done, drop the date so it follows its repeat days again.
        if task.done and task.repeat_days:
            task.due_date = None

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
    db.session.delete(task)  # its subtasks are deleted with it (see "cascade" in models.py)
    db.session.commit()
    return "", 204  # 204 = "No Content" (success, nothing to send back)


# ---------- Subtasks (checklist steps inside a task) ----------
# Each route sends back the whole parent task (with all its subtasks), so the
# frontend can simply swap the updated task into its list.


@app.post("/api/tasks/<int:task_id>/subtasks")
def create_subtask(task_id):
    """Add a step to a task, from JSON like {"title": "Write introduction"}."""
    task = db.session.get(Task, task_id)
    if task is None:
        return error("task not found", 404)
    data = request.get_json(silent=True) or {}
    title = (data.get("title") or "").strip()
    if not title:
        return error("title is required")
    if len(title) > 200:
        return error("title must be 200 characters or less")

    db.session.add(Subtask(task_id=task.id, title=title))
    db.session.commit()
    return jsonify(task.to_dict()), 201


@app.patch("/api/subtasks/<int:subtask_id>")
def update_subtask(subtask_id):
    """Rename a step and/or tick it off: {"title": "..."} and/or {"done": true}."""
    subtask = db.session.get(Subtask, subtask_id)
    if subtask is None:
        return error("subtask not found", 404)
    data = request.get_json(silent=True) or {}

    if "title" in data:
        title = (data["title"] or "").strip()
        if not title:
            return error("title cannot be empty")
        subtask.title = title[:200]
    if "done" in data:
        subtask.done = bool(data["done"])

    db.session.commit()
    return jsonify(subtask.task.to_dict())


@app.delete("/api/subtasks/<int:subtask_id>")
def delete_subtask(subtask_id):
    """Remove a step. Returns the parent task (not 204), so the list can update."""
    subtask = db.session.get(Subtask, subtask_id)
    if subtask is None:
        return error("subtask not found", 404)
    task = subtask.task
    db.session.delete(subtask)
    db.session.commit()
    return jsonify(task.to_dict())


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
    # Debug mode auto-reloads the server when you save a file and shows detailed
    # error pages. Those pages let anyone who can open them run Python code, so
    # debug is OFF unless you turn it on yourself:  FLASK_DEBUG=1 python app.py
    debug = os.environ.get("FLASK_DEBUG") == "1"
    app.run(debug=debug, port=5000)
