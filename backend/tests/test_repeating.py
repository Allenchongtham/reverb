"""
Tests for repeating tasks.

The rule: a finished repeating task stays done until its next repeat day
arrives. Then, the next time the list is loaded (GET /api/tasks), it comes
back unticked, with its checklist steps reset.

To test "days later" without waiting, we change completed_at directly in the
database, as if the task had been ticked off on an earlier day.
"""

from datetime import date, timedelta

from models import Task, db, utc_now


def finish_task_days_ago(task_id, days):
    """Pretend the task was ticked off `days` days ago."""
    task = db.session.get(Task, task_id)
    task.done = True
    task.completed_at = utc_now() - timedelta(days=days)
    db.session.commit()


def today_weekday():
    """Today's weekday number (0 = Monday ... 6 = Sunday)."""
    return date.today().weekday()


# Finished yesterday, and today is a repeat day -> it's back on the list, unticked.
def test_repeating_task_comes_back_on_its_next_repeat_day(client, make_task):
    task = make_task("Exercise", repeat_days=[today_weekday()])
    finish_task_days_ago(task["id"], days=1)

    task = client.get("/api/tasks").get_json()[0]

    assert task["done"] is False
    assert task["completed_at"] is None


# When it comes back, its checklist steps are unticked too.
def test_repeating_task_resets_its_subtasks(client, make_task):
    task = make_task("Exercise", repeat_days=[today_weekday()])
    parent = client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": "Stretch"}).get_json()
    client.patch(f"/api/subtasks/{parent['subtasks'][0]['id']}", json={"done": True})
    finish_task_days_ago(task["id"], days=1)

    task = client.get("/api/tasks").get_json()[0]

    assert task["subtasks"][0]["done"] is False


# Finished today -> it stays done (its next repeat day hasn't come yet).
def test_repeating_task_finished_today_stays_done(client, make_task):
    task = make_task("Exercise", repeat_days=[today_weekday()])
    client.patch(f"/api/tasks/{task['id']}", json={"done": True})

    task = client.get("/api/tasks").get_json()[0]

    assert task["done"] is True


# Finished yesterday, but it only repeats on a day that hasn't come yet -> still done.
def test_repeating_task_stays_done_until_its_day(client, make_task):
    tomorrow = (today_weekday() + 1) % 7  # "% 7" wraps Sunday (6) back round to Monday (0)
    task = make_task("Exercise", repeat_days=[tomorrow])
    finish_task_days_ago(task["id"], days=1)

    task = client.get("/api/tasks").get_json()[0]

    assert task["done"] is True


# A normal (non-repeating) task never comes back by itself.
def test_normal_task_stays_done(client, make_task):
    task = make_task("Buy milk")
    finish_task_days_ago(task["id"], days=3)

    task = client.get("/api/tasks").get_json()[0]

    assert task["done"] is True


# A snoozed repeating task was only moved for that one time: ticking it off
# clears its due_date, so it goes back to its normal repeat days.
def test_ticking_snoozed_repeating_task_clears_due_date(client, make_task):
    task = make_task("Exercise", repeat_days=[0, 2, 4], due_date="2026-12-24")

    updated = client.patch(f"/api/tasks/{task['id']}", json={"done": True}).get_json()

    assert updated["due_date"] is None


# A snoozed NON-repeating task keeps its date when ticked (only repeating ones drop it).
def test_ticking_snoozed_normal_task_keeps_due_date(client, make_task):
    task = make_task("Buy milk", due_date="2026-12-24")

    updated = client.patch(f"/api/tasks/{task['id']}", json={"done": True}).get_json()

    assert updated["due_date"] == "2026-12-24"
