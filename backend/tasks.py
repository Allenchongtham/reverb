"""
Task routes: /api/tasks and /api/tasks/<id>.

Also holds the rules for repeating tasks and due dates, since only these
routes use them.
"""

from datetime import date, timedelta, timezone

from flask import Blueprint, jsonify, request

from helpers import error, read_body, read_done, read_text
from models import BrainNote, Task, db, utc_now

# A "Blueprint" is a group of routes that can be plugged into an app later.
# create_app() in app.py registers it; url_prefix="/api" is added to every
# route below, so "/tasks" here is "/api/tasks" in the browser.
bp = Blueprint("tasks", __name__, url_prefix="/api")

VALID_PANELS = ("daily", "learning")


# ---------- Recurring tasks and due dates ----------


def parse_repeat_days(value):
    """
    Check the repeat_days sent by the browser: a list of weekday numbers 0-6
    (0 = Monday). Returns the string to store, like "0,2,4", or None for
    "doesn't repeat". Raises ValueError if the list is invalid.
    """
    if not value:  # None or [] = no repeat
        return None
    # type(day) is int, not isinstance(day, int): Python counts True and False as
    # ints too, so isinstance would let them through and store the text "True".
    if not isinstance(value, list) or not all(type(day) is int and 0 <= day <= 6 for day in value):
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


# ---------- Routes ----------


@bp.get("/tasks")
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


@bp.post("/tasks")
def create_task():
    """Create a task from JSON like {"title": "...", "panel": "daily"}."""
    data = read_body()
    title = read_text(data, "title")
    panel = data.get("panel")

    if not title:
        return error("title is required")
    if len(title) > 200:  # same limit as the database column, String(200)
        return error("title must be 200 characters or less")
    if panel not in VALID_PANELS:
        return error("panel must be 'daily' or 'learning'")

    # Topic only makes sense for learning tasks; ignore it for daily ones.
    topic = read_text(data, "topic") or None
    if panel == "daily":
        topic = None
    if topic and len(topic) > 50:  # same limit as the database column, String(50)
        return error("topic must be 50 characters or less")

    try:
        repeat_days = parse_repeat_days(data.get("repeat_days"))
        due_date = parse_due_date(data.get("due_date"))
    except ValueError as exc:
        return error(str(exc))

    task = Task(title=title, panel=panel, topic=topic, repeat_days=repeat_days, due_date=due_date)
    db.session.add(task)
    db.session.commit()
    return jsonify(task.to_dict()), 201  # 201 = "Created"


@bp.patch("/tasks/<int:task_id>")
def update_task(task_id):
    """Update any of: title, topic, done, repeat_days, due_date. Only the fields you send are changed."""
    task = db.session.get(Task, task_id)
    if task is None:
        return error("task not found", 404)

    data = read_body()

    if "title" in data:
        title = read_text(data, "title")
        if not title:
            return error("title cannot be empty")
        if len(title) > 200:
            return error("title must be 200 characters or less")
        task.title = title

    if "topic" in data and task.panel == "learning":
        topic = read_text(data, "topic") or None
        if topic and len(topic) > 50:
            return error("topic must be 50 characters or less")
        task.topic = topic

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
        task.done = read_done(data)
        # Remember when it was finished (used later for "today's progress").
        task.completed_at = utc_now() if task.done else None
        # A snoozed repeating task was only moved for that one time:
        # once it's done, drop the date so it follows its repeat days again.
        if task.done and task.repeat_days:
            task.due_date = None

    db.session.commit()
    return jsonify(task.to_dict())


@bp.delete("/tasks/<int:task_id>")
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
