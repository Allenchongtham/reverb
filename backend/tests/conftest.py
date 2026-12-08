"""
Shared setup for all the tests.

pytest finds this file automatically. Anything defined here with
@pytest.fixture can be used by a test just by naming it as a parameter,
e.g.  def test_something(client): ...

A "fixture" is a piece of setup that pytest runs for you before each test
(and cleans up after), so every test starts from the same known state.
"""

import os

# Point the app at a temporary database that lives only in memory.
# This MUST happen before "import app", because app.py reads it on import.
# "sqlite://" (with nothing after it) means "an in-memory SQLite database",
# so your real backend/instance/todo.db is never opened.
os.environ["REVERB_DATABASE_URI"] = "sqlite://"

import pytest  # noqa: E402  (imported after setting the variable on purpose)

from app import app as flask_app  # noqa: E402
from models import db  # noqa: E402


@pytest.fixture
def client():
    """
    A fake browser for the API. client.get("/api/tasks") calls the route
    directly, without starting a real server.

    Every test gets a brand-new, empty database: the tables are created
    before the test and dropped after it, so tests can't affect each other.
    """
    flask_app.config["TESTING"] = True  # show real errors instead of a generic 500 page
    with flask_app.app_context():
        db.create_all()
        yield flask_app.test_client()  # the test runs here
        db.session.remove()
        db.drop_all()


# ---------- Small helpers, so the tests stay short ----------


@pytest.fixture
def make_task(client):
    """
    Returns a function that creates a task through the API and returns it as a dict.
    Usage:  task = make_task("Read a chapter", panel="learning", topic="Python")
    """

    def _make_task(title="Buy milk", panel="daily", **extra):
        response = client.post("/api/tasks", json={"title": title, "panel": panel, **extra})
        assert response.status_code == 201, response.get_json()
        return response.get_json()

    return _make_task
