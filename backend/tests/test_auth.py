def test_register_creates_user_and_returns_token(client):
    resp = client.post(
        "/api/auth/register",
        json={"email": "new@example.com", "full_name": "New User", "password": "password123"},
    )
    assert resp.status_code == 201
    body = resp.json()
    assert "access_token" in body
    assert body["user"]["email"] == "new@example.com"


def test_register_duplicate_email_rejected(client):
    client.post(
        "/api/auth/register",
        json={"email": "dup@example.com", "full_name": "Dup", "password": "password123"},
    )
    resp = client.post(
        "/api/auth/register",
        json={"email": "dup@example.com", "full_name": "Dup2", "password": "password123"},
    )
    assert resp.status_code == 400


def test_login_with_wrong_password_fails(client):
    client.post(
        "/api/auth/register",
        json={"email": "user@example.com", "full_name": "User", "password": "correctpass"},
    )
    resp = client.post(
        "/api/auth/login",
        data={"username": "user@example.com", "password": "wrongpass"},
    )
    assert resp.status_code == 401


def test_me_requires_auth(client):
    resp = client.get("/api/auth/me")
    assert resp.status_code == 401


def test_me_returns_current_user(auth_client):
    resp = auth_client.get("/api/auth/me")
    assert resp.status_code == 200
    assert resp.json()["email"] == "prabha@example.com"
