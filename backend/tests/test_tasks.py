"""
Tests for the main task routes: /api/tasks and /api/tasks/<id>.

Each test is a plain function whose name starts with "test_".
Inside, "assert <something true>" checks the result: if it's false, the test fails.
"""

import pytest

# ---------- Creating tasks ----------


# Creating a task should answer 201 ("Created") and send back the new task with every field.
def test_create_task_returns_201_and_all_fields(client):
    response = client.post("/api/tasks", json={"title": "Buy milk", "panel": "daily"})

    assert response.status_code == 201
    task = response.get_json()
    assert task["id"] is not None
    assert task["title"] == "Buy milk"
    assert task["panel"] == "daily"
    assert task["topic"] is None
    assert task["done"] is False
    assert task["created_at"].endswith("Z")  # UTC timestamps end in "Z"
    assert task["completed_at"] is None
    assert task["repeat_days"] == []
    assert task["due_date"] is None
    assert task["subtasks"] == []


# Extra spaces around a title are trimmed, so "  Buy milk  " is saved as "Buy milk".
def test_create_task_trims_the_title(make_task):
    task = make_task("   Buy milk   ")
    assert task["title"] == "Buy milk"


# Learning tasks keep their topic; daily tasks ignore it (topics are a Learning feature).
def test_topic_is_kept_for_learning_but_ignored_for_daily(make_task):
    learning = make_task("Decorators", panel="learning", topic="Python")
    daily = make_task("Dishes", panel="daily", topic="Python")

    assert learning["topic"] == "Python"
    assert daily["topic"] is None


# ---------- Listing and filtering ----------


# The list contains every task, newest first.
def test_list_tasks_returns_all_newest_first(client, make_task):
    make_task("First")
    make_task("Second")

    titles = [task["title"] for task in client.get("/api/tasks").get_json()]

    assert titles == ["Second", "First"]


# ?panel=daily or ?panel=learning only returns tasks from that list.
def test_list_tasks_can_filter_by_panel(client, make_task):
    make_task("Dishes", panel="daily")
    make_task("Decorators", panel="learning")

    daily = client.get("/api/tasks?panel=daily").get_json()
    learning = client.get("/api/tasks?panel=learning").get_json()

    assert [task["title"] for task in daily] == ["Dishes"]
    assert [task["title"] for task in learning] == ["Decorators"]


# A panel name that doesn't exist is an error, not an empty list.
def test_list_tasks_rejects_unknown_panel(client):
    response = client.get("/api/tasks?panel=weekly")
    assert response.status_code == 400
    assert "error" in response.get_json()


# ---------- Updating tasks ----------


# Sending a new title renames the task.
def test_rename_task(client, make_task):
    task = make_task("Buy milk")

    response = client.patch(f"/api/tasks/{task['id']}", json={"title": "Buy oat milk"})

    assert response.status_code == 200
    assert response.get_json()["title"] == "Buy oat milk"


# Ticking a task marks it done and records when (completed_at is used for "today's progress").
def test_tick_task_sets_completed_at(client, make_task):
    task = make_task()

    updated = client.patch(f"/api/tasks/{task['id']}", json={"done": True}).get_json()

    assert updated["done"] is True
    assert updated["completed_at"] is not None


# Un-ticking puts the task back and forgets when it was finished.
def test_untick_task_clears_completed_at(client, make_task):
    task = make_task()
    client.patch(f"/api/tasks/{task['id']}", json={"done": True})

    updated = client.patch(f"/api/tasks/{task['id']}", json={"done": False}).get_json()

    assert updated["done"] is False
    assert updated["completed_at"] is None


# Updating a task that doesn't exist answers 404 ("Not Found").
def test_update_missing_task_returns_404(client):
    response = client.patch("/api/tasks/999", json={"title": "Nope"})
    assert response.status_code == 404
    assert "error" in response.get_json()


# ---------- Deleting tasks ----------


# Deleting answers 204 ("No Content") and the task is gone from the list.
def test_delete_task_returns_204_and_removes_it(client, make_task):
    task = make_task()

    response = client.delete(f"/api/tasks/{task['id']}")

    assert response.status_code == 204
    assert client.get("/api/tasks").get_json() == []


# Deleting a task that doesn't exist answers 404.
def test_delete_missing_task_returns_404(client):
    assert client.delete("/api/tasks/999").status_code == 404


# ---------- Validation (bad input is refused with 400 and {"error": ...}) ----------


# A task needs a title. Blank or spaces-only titles are refused.
@pytest.mark.parametrize("title", ["", "   ", None])
def test_create_task_rejects_empty_title(client, title):
    # @pytest.mark.parametrize runs this same test once for each value in the list.
    response = client.post("/api/tasks", json={"title": title, "panel": "daily"})
    assert response.status_code == 400
    assert "error" in response.get_json()


# Renaming a task to an empty title is refused too.
def test_rename_task_rejects_empty_title(client, make_task):
    task = make_task()
    response = client.patch(f"/api/tasks/{task['id']}", json={"title": "  "})
    assert response.status_code == 400
    assert "error" in response.get_json()


# The README says titles are at most 200 characters (the database column is String(200)).
def test_create_task_rejects_title_over_200_chars(client):
    response = client.post("/api/tasks", json={"title": "x" * 201, "panel": "daily"})
    assert response.status_code == 400
    assert "error" in response.get_json()


# The same 200-character limit applies when renaming.
def test_rename_task_rejects_title_over_200_chars(client, make_task):
    task = make_task()
    response = client.patch(f"/api/tasks/{task['id']}", json={"title": "x" * 201})
    assert response.status_code == 400
    assert "error" in response.get_json()


# Exactly 200 characters is still allowed (the limit is "200 or less").
def test_create_task_accepts_title_of_exactly_200_chars(make_task):
    task = make_task("x" * 200)
    assert len(task["title"]) == 200


# Topics are at most 50 characters (the database column is String(50)),
# both when creating and when updating. Exactly 50 is still allowed.
def test_topic_over_50_chars_is_refused(client, make_task):
    body = {"title": "Read a chapter", "panel": "learning", "topic": "a" * 51}
    created = client.post("/api/tasks", json=body)
    task = make_task(panel="learning", topic="a" * 50)
    updated = client.patch(f"/api/tasks/{task['id']}", json={"topic": "a" * 51})

    assert created.status_code == 400
    assert updated.status_code == 400
    assert updated.get_json() == {"error": "topic must be 50 characters or less"}
    assert task["topic"] == "a" * 50


# Only "daily" and "learning" are real lists.
@pytest.mark.parametrize("panel", ["weekly", "", None])
def test_create_task_rejects_invalid_panel(client, panel):
    response = client.post("/api/tasks", json={"title": "Buy milk", "panel": panel})
    assert response.status_code == 400
    assert "error" in response.get_json()


# ---------- due_date ----------


# A real "YYYY-MM-DD" date is saved and sent back the same way.
def test_due_date_accepts_valid_date(make_task):
    task = make_task(due_date="2026-12-24")
    assert task["due_date"] == "2026-12-24"


# Sending null removes the date (used by "Remove date" in the snooze picker).
def test_due_date_null_clears_it(client, make_task):
    task = make_task(due_date="2026-12-24")

    updated = client.patch(f"/api/tasks/{task['id']}", json={"due_date": None}).get_json()

    assert updated["due_date"] is None


# Wrong formats and impossible dates are refused, both when creating and when updating.
@pytest.mark.parametrize("bad_date", ["24/12/2026", "tomorrow", "2026-02-30", 20261224])
def test_due_date_rejects_bad_formats(client, make_task, bad_date):
    created = client.post("/api/tasks", json={"title": "Buy milk", "panel": "daily", "due_date": bad_date})
    task = make_task()
    updated = client.patch(f"/api/tasks/{task['id']}", json={"due_date": bad_date})

    assert created.status_code == 400
    assert updated.status_code == 400
    assert "error" in updated.get_json()


# ---------- repeat_days ----------


# A list of weekday numbers (0 = Monday ... 6 = Sunday) is saved, sorted and without repeats.
def test_repeat_days_accepts_valid_list(make_task):
    task = make_task(repeat_days=[4, 0, 2, 2])
    assert task["repeat_days"] == [0, 2, 4]


# null or an empty list both mean "doesn't repeat".
@pytest.mark.parametrize("clear_value", [None, []])
def test_repeat_days_null_or_empty_clears_it(client, make_task, clear_value):
    task = make_task(repeat_days=[0, 1, 2, 3, 4])

    updated = client.patch(f"/api/tasks/{task['id']}", json={"repeat_days": clear_value}).get_json()

    assert updated["repeat_days"] == []


# Numbers outside 0-6, text, true/false, or a non-list are refused, both when creating and when updating.
@pytest.mark.parametrize("bad_days", [[7], [-1], ["mon"], [True], [False], "0,2,4", 3])
def test_repeat_days_rejects_bad_values(client, make_task, bad_days):
    created = client.post("/api/tasks", json={"title": "Buy milk", "panel": "daily", "repeat_days": bad_days})
    task = make_task()
    updated = client.patch(f"/api/tasks/{task['id']}", json={"repeat_days": bad_days})

    assert created.status_code == 400
    assert updated.status_code == 400
    assert "error" in updated.get_json()
