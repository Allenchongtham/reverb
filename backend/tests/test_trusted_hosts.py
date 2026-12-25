"""
The API only answers requests addressed to "localhost" or "127.0.0.1"
(see TRUSTED_HOSTS in app.py). This protects against "DNS rebinding", where a
bad website points its own name at your computer.

The Host header is the name the browser used to reach the server.
"""

import pytest


@pytest.mark.parametrize("host", ["localhost", "localhost:5000", "localhost:5173", "127.0.0.1:5000"])
def test_local_names_are_allowed(client, host):
    # localhost:5173 is what arrives through the Vite proxy
    assert client.get("/api/tasks", headers={"Host": host}).status_code == 200


@pytest.mark.parametrize("host", ["evil.example", "evil.example:5000", "localhost.evil.example"])
def test_other_names_are_refused(client, host):
    assert client.get("/api/tasks", headers={"Host": host}).status_code == 400


def test_refused_requests_change_nothing(client):
    response = client.post(
        "/api/tasks", json={"title": "Sneaky", "panel": "daily"}, headers={"Host": "evil.example"}
    )
    assert response.status_code == 400
    assert client.get("/api/tasks").get_json() == []
