"""
Tests for requests that send the wrong kind of data, like a number as a title.

The app itself never does this, but the API should still answer with a clear
400 error ("that's your mistake") and not crash with a 500 ("that's my mistake").
"""

import pytest


# Each line: a field, and a value of the wrong type for it.
@pytest.mark.parametrize(
    "field, bad_value",
    [("title", 5), ("title", ["Buy milk"]), ("topic", 5), ("topic", {"name": "Git"})],
)
def test_task_text_fields_must_be_text(client, make_task, field, bad_value):
    body = {"title": "Read a chapter", "panel": "learning", field: bad_value}
    created = client.post("/api/tasks", json=body)
    task = make_task(panel="learning")
    updated = client.patch(f"/api/tasks/{task['id']}", json={field: bad_value})

    assert created.status_code == 400
    assert updated.status_code == 400
    assert updated.get_json() == {"error": f"{field} must be text"}


# The text "false" used to count as true, so it ticked the task off by mistake.
@pytest.mark.parametrize("bad_done", ["false", 1, None])
def test_done_must_be_true_or_false(client, make_task, bad_done):
    task = make_task()
    parent = client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": "Step"}).get_json()

    task_answer = client.patch(f"/api/tasks/{task['id']}", json={"done": bad_done})
    step_answer = client.patch(f"/api/subtasks/{parent['subtasks'][0]['id']}", json={"done": bad_done})

    assert task_answer.status_code == 400
    assert step_answer.status_code == 400
    assert client.get("/api/tasks").get_json()[0]["done"] is False


def test_subtask_title_must_be_text(client, make_task):
    task = make_task()
    parent = client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": "Step"}).get_json()

    added = client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": 5})
    renamed = client.patch(f"/api/subtasks/{parent['subtasks'][0]['id']}", json={"title": 5})

    assert added.status_code == 400
    assert renamed.status_code == 400


# A note must be text, and task_id must be a whole number.
@pytest.mark.parametrize("body", [{"note": 5}, {"note": "Hi", "task_id": "one"}, {"note": "Hi", "task_id": [1]}])
def test_note_fields_must_have_the_right_type(client, body):
    response = client.post("/api/brain", json=body)

    assert response.status_code == 400
    assert "error" in response.get_json()


# The request body must be an object like {"title": "..."}, not a list or plain text.
@pytest.mark.parametrize("body", [[1, 2], "Buy milk", 5])
def test_body_must_be_an_object(client, body):
    response = client.post("/api/tasks", json=body)

    assert response.status_code == 400
    assert "error" in response.get_json()
