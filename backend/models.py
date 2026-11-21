"""
Database models.

A "model" is a Python class that maps to a database table.
Each class attribute that is a `db.Column` becomes a column in that table.
SQLAlchemy handles turning Python objects into SQL rows (and back) for us.
"""

from datetime import datetime, timezone

from flask_sqlalchemy import SQLAlchemy

# The db object is created here without an app, then connected to the
# Flask app later in app.py with db.init_app(app). This avoids circular imports.
db = SQLAlchemy()


def utc_now():
    """Current time in UTC. Used as the default for timestamp columns."""
    return datetime.now(timezone.utc)


class Task(db.Model):
    """One to-do item. It belongs to either the 'daily' or 'learning' panel."""

    id = db.Column(db.Integer, primary_key=True)
    title = db.Column(db.String(200), nullable=False)
    panel = db.Column(db.String(20), nullable=False)  # "daily" or "learning"
    topic = db.Column(db.String(50), nullable=True)  # only used by learning tasks
    done = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utc_now)
    completed_at = db.Column(db.DateTime, nullable=True)  # set when done becomes True
    # Days the task repeats on, as weekday numbers in a string: "0,2,4" = Mon, Wed, Fri
    # (0 = Monday ... 6 = Sunday). Empty/None = a normal one-time task.
    repeat_days = db.Column(db.String(20), nullable=True)
    # The day the task is planned for (optional). Only a date, no time.
    due_date = db.Column(db.Date, nullable=True)

    # The task's checklist steps. A "relationship" isn't a column: it lets us
    # write task.subtasks to get them as a list (in the order they were added).
    # cascade="all, delete-orphan" = deleting a task deletes its subtasks too.
    subtasks = db.relationship("Subtask", order_by="Subtask.id", cascade="all, delete-orphan", backref="task")

    def to_dict(self):
        """Turn the task into a plain dict so Flask can send it as JSON."""
        return {
            "id": self.id,
            "title": self.title,
            "panel": self.panel,
            "topic": self.topic,
            "done": self.done,
            "created_at": to_iso(self.created_at),
            "completed_at": to_iso(self.completed_at),
            "repeat_days": self.repeat_list(),
            "due_date": self.due_date.isoformat() if self.due_date else None,  # "2026-11-24"
            "subtasks": [subtask.to_dict() for subtask in self.subtasks],
        }

    def repeat_list(self):
        """repeat_days as a list of numbers: "0,2,4" -> [0, 2, 4]. [] if it doesn't repeat."""
        if not self.repeat_days:
            return []
        return [int(day) for day in self.repeat_days.split(",")]


class Subtask(db.Model):
    """One small step inside a bigger task, e.g. "Write introduction"."""

    id = db.Column(db.Integer, primary_key=True)
    task_id = db.Column(db.Integer, db.ForeignKey("task.id"), nullable=False)
    title = db.Column(db.String(200), nullable=False)
    done = db.Column(db.Boolean, nullable=False, default=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utc_now)

    def to_dict(self):
        return {"id": self.id, "title": self.title, "done": self.done}


class BrainNote(db.Model):
    """A one-line "what did you learn?" note, saved after studying a learning task."""

    id = db.Column(db.Integer, primary_key=True)
    # Which task the note came from. A "foreign key" points at a row in another
    # table (here: task.id). Nullable, so the note survives if the task is deleted.
    task_id = db.Column(db.Integer, db.ForeignKey("task.id"), nullable=True)
    topic = db.Column(db.String(50), nullable=False)  # copied from the task, "General" if none
    note = db.Column(db.String(300), nullable=False)
    created_at = db.Column(db.DateTime, nullable=False, default=utc_now)

    def to_dict(self):
        return {
            "id": self.id,
            "task_id": self.task_id,
            "topic": self.topic,
            "note": self.note,
            "created_at": to_iso(self.created_at),
        }


def to_iso(dt):
    """
    Format a datetime as an ISO string ending in "Z", e.g. "2026-11-21T10:30:00Z".

    SQLite forgets the timezone when it stores a datetime. We always save UTC,
    so we add the "Z" (meaning UTC) back. The browser can then convert it to local time.
    """
    if dt is None:
        return None
    return dt.replace(tzinfo=None).isoformat() + "Z"
