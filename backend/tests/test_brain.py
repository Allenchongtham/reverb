"""
Tests for Brain notes: the one-line "What did you learn?" notes.
"""

# ---------- Creating notes ----------


# Saving a note answers 201 and sends back the note.
def test_create_note_returns_201(client, make_task):
    task = make_task("Decorators", panel="learning", topic="Python")

    response = client.post("/api/brain", json={"task_id": task["id"], "note": "Decorators wrap functions"})

    assert response.status_code == 201
    note = response.get_json()
    assert note["note"] == "Decorators wrap functions"
    assert note["task_id"] == task["id"]
    assert note["created_at"].endswith("Z")


# The note's topic is copied from its task.
def test_note_topic_is_copied_from_task(client, make_task):
    task = make_task("Rebase", panel="learning", topic="Git")

    note = client.post("/api/brain", json={"task_id": task["id"], "note": "Rebase rewrites history"}).get_json()

    assert note["topic"] == "Git"


# A task without a topic (or no task at all) puts the note under "General".
def test_note_without_topic_goes_under_general(client, make_task):
    task = make_task("Read a chapter", panel="learning")  # no topic

    from_task = client.post("/api/brain", json={"task_id": task["id"], "note": "Chapter 1"}).get_json()
    no_task = client.post("/api/brain", json={"note": "Something random"}).get_json()

    assert from_task["topic"] == "General"
    assert no_task["topic"] == "General"


# A note needs some text, of at most 300 characters.
def test_create_note_rejects_empty_or_too_long_note(client):
    empty = client.post("/api/brain", json={"note": "   "})
    too_long = client.post("/api/brain", json={"note": "x" * 301})
    just_right = client.post("/api/brain", json={"note": "x" * 300})

    assert empty.status_code == 400
    assert too_long.status_code == 400
    assert "error" in too_long.get_json()
    assert just_right.status_code == 201


# A note can't point at a task that doesn't exist.
def test_create_note_for_missing_task_returns_404(client):
    response = client.post("/api/brain", json={"task_id": 999, "note": "Hello"})
    assert response.status_code == 404


# ---------- Listing notes ----------


# Notes come back grouped by topic. The topic with the newest note comes first,
# and notes inside a topic are newest first.
def test_notes_are_grouped_by_topic(client, make_task):
    python = make_task("Decorators", panel="learning", topic="Python")
    git = make_task("Rebase", panel="learning", topic="Git")
    client.post("/api/brain", json={"task_id": python["id"], "note": "Python 1"})
    client.post("/api/brain", json={"task_id": git["id"], "note": "Git 1"})
    client.post("/api/brain", json={"task_id": python["id"], "note": "Python 2"})

    groups = client.get("/api/brain").get_json()

    assert [group["topic"] for group in groups] == ["Python", "Git"]
    assert [note["note"] for note in groups[0]["notes"]] == ["Python 2", "Python 1"]
    assert [note["note"] for note in groups[1]["notes"]] == ["Git 1"]


# ---------- Deleting notes ----------


# Deleting a note answers 204 and it disappears from the list.
def test_delete_note_returns_204(client):
    note = client.post("/api/brain", json={"note": "Temporary"}).get_json()

    response = client.delete(f"/api/brain/{note['id']}")

    assert response.status_code == 204
    assert client.get("/api/brain").get_json() == []


# Deleting a note that doesn't exist answers 404.
def test_delete_missing_note_returns_404(client):
    response = client.delete("/api/brain/999")
    assert response.status_code == 404
    assert "error" in response.get_json()


# ---------- Notes outlive their task ----------


# Deleting a task KEEPS its Brain notes (what you learned is still worth keeping).
# The note just loses its link to the task (task_id becomes null) but keeps its topic.
def test_deleting_task_keeps_its_notes(client, make_task):
    task = make_task("Decorators", panel="learning", topic="Python")
    client.post("/api/brain", json={"task_id": task["id"], "note": "Decorators wrap functions"})

    client.delete(f"/api/tasks/{task['id']}")

    groups = client.get("/api/brain").get_json()
    assert len(groups) == 1
    note = groups[0]["notes"][0]
    assert note["note"] == "Decorators wrap functions"
    assert note["topic"] == "Python"
    assert note["task_id"] is None
