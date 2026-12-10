"""
Shared setup for all the tests.

pytest finds this file automatically. Anything defined here with
@pytest.fixture can be used by a test just by naming it as a parameter,
e.g.  def test_something(client): ...

A "fixture" is a piece of setup that pytest runs for you before each test
(and cleans up after), so every test starts from the same known state.
"""

import pytest

from app import create_app
from models import db


@pytest.fixture
def client():
    """
    A fake browser for the API. client.get("/api/tasks") calls the route
    directly, without starting a real server.

    Every test gets a brand-new app with its own empty database.
    "sqlite://" (with nothing after it) means "an in-memory SQLite database",
    so your real backend/instance/todo.db is never opened.
    """
    app = create_app(
        {
            "SQLALCHEMY_DATABASE_URI": "sqlite://",
            "TESTING": True,  # show real errors instead of a generic 500 page
        }
    )
    # The app context lets tests use the database directly (see test_repeating.py)
    with app.app_context():
        yield app.test_client()  # the test runs here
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
