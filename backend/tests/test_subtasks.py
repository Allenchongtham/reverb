"""
Tests for subtasks (checklist steps inside a task).

Every subtask route sends back the whole parent task, so the frontend can
swap it straight into its list. These tests check that each time.
"""

# ---------- Adding ----------


# Adding a step answers 201 and returns the PARENT task, now containing the step.
def test_add_subtask_returns_parent_task(client, make_task):
    task = make_task("Write essay")

    response = client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": "Research topic"})

    assert response.status_code == 201
    parent = response.get_json()
    assert parent["id"] == task["id"]
    assert [step["title"] for step in parent["subtasks"]] == ["Research topic"]
    assert parent["subtasks"][0]["done"] is False


# Steps stay in the order they were added.
def test_subtasks_keep_their_order(client, make_task):
    task = make_task("Write essay")
    for title in ["Research", "Outline", "Draft"]:
        client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": title})

    parent = client.get("/api/tasks").get_json()[0]

    assert [step["title"] for step in parent["subtasks"]] == ["Research", "Outline", "Draft"]


# A step needs a title, of at most 200 characters.
def test_add_subtask_rejects_empty_or_too_long_title(client, make_task):
    task = make_task()

    empty = client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": "  "})
    too_long = client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": "x" * 201})

    assert empty.status_code == 400
    assert too_long.status_code == 400
    assert "error" in too_long.get_json()


# Adding a step to a task that doesn't exist answers 404.
def test_add_subtask_to_missing_task_returns_404(client):
    response = client.post("/api/tasks/999/subtasks", json={"title": "Research"})
    assert response.status_code == 404


# ---------- Ticking and renaming ----------


# Ticking a step returns the parent task with that step marked done.
def test_tick_subtask_returns_parent_task(client, make_task):
    task = make_task("Write essay")
    parent = client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": "Research"}).get_json()
    step_id = parent["subtasks"][0]["id"]

    response = client.patch(f"/api/subtasks/{step_id}", json={"done": True})

    assert response.status_code == 200
    parent = response.get_json()
    assert parent["id"] == task["id"]
    assert parent["subtasks"][0]["done"] is True


# A step can be renamed; an empty name is refused.
def test_rename_subtask(client, make_task):
    task = make_task()
    parent = client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": "Reserch"}).get_json()
    step_id = parent["subtasks"][0]["id"]

    renamed = client.patch(f"/api/subtasks/{step_id}", json={"title": "Research"})
    empty = client.patch(f"/api/subtasks/{step_id}", json={"title": ""})

    assert renamed.get_json()["subtasks"][0]["title"] == "Research"
    assert empty.status_code == 400


# A new name over 200 characters is refused, and the step keeps its old name.
# (It used to be cut to 200 characters without telling anyone.)
def test_rename_subtask_rejects_title_over_200_chars(client, make_task):
    task = make_task()
    parent = client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": "Step"}).get_json()
    step_url = f"/api/subtasks/{parent['subtasks'][0]['id']}"

    too_long = client.patch(step_url, json={"title": "a" * 201})
    just_fits = client.patch(step_url, json={"title": "a" * 200})

    assert too_long.status_code == 400
    assert just_fits.status_code == 200
    assert just_fits.get_json()["subtasks"][0]["title"] == "a" * 200


# Updating a step that doesn't exist answers 404.
def test_update_missing_subtask_returns_404(client):
    assert client.patch("/api/subtasks/999", json={"done": True}).status_code == 404


# ---------- Deleting ----------


# Deleting a step returns the parent task (not 204) without that step.
def test_delete_subtask_returns_parent_task(client, make_task):
    task = make_task("Write essay")
    client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": "Research"})
    parent = client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": "Draft"}).get_json()
    first_id = parent["subtasks"][0]["id"]

    response = client.delete(f"/api/subtasks/{first_id}")

    assert response.status_code == 200
    parent = response.get_json()
    assert parent["id"] == task["id"]
    assert [step["title"] for step in parent["subtasks"]] == ["Draft"]


# Deleting a step that doesn't exist answers 404.
def test_delete_missing_subtask_returns_404(client):
    assert client.delete("/api/subtasks/999").status_code == 404


# ---------- Deleting the parent task ----------


# Deleting a task deletes its steps too ("cascade" in models.py),
# so a step's own URL stops working afterwards.
def test_deleting_task_deletes_its_subtasks(client, make_task):
    task = make_task("Write essay")
    parent = client.post(f"/api/tasks/{task['id']}/subtasks", json={"title": "Research"}).get_json()
    step_id = parent["subtasks"][0]["id"]

    client.delete(f"/api/tasks/{task['id']}")

    assert client.patch(f"/api/subtasks/{step_id}", json={"done": True}).status_code == 404
