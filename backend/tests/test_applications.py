from datetime import date, timedelta


def _create_app(client, **overrides):
    payload = {
        "company": "Zoho",
        "role": "Backend Engineer Intern",
        "status": "applied",
        "job_type": "internship",
        "location": "Chennai",
        "applied_date": str(date.today()),
    }
    payload.update(overrides)
    return client.post("/api/applications", json=payload)


def test_create_and_list_application(auth_client):
    resp = _create_app(auth_client)
    assert resp.status_code == 201
    assert resp.json()["company"] == "Zoho"

    listing = auth_client.get("/api/applications")
    assert listing.status_code == 200
    assert len(listing.json()) == 1


def test_application_isolated_per_user(client):
    # User A creates an application
    client.post("/api/auth/register", json={"email": "a@example.com", "full_name": "A", "password": "password123"})
    token_a = client.post("/api/auth/login", data={"username": "a@example.com", "password": "password123"}).json()["access_token"]
    client.headers.update({"Authorization": f"Bearer {token_a}"})
    _create_app(client)

    # User B should see nothing
    client.post("/api/auth/register", json={"email": "b@example.com", "full_name": "B", "password": "password123"})
    token_b = client.post("/api/auth/login", data={"username": "b@example.com", "password": "password123"}).json()["access_token"]
    client.headers.update({"Authorization": f"Bearer {token_b}"})

    listing = client.get("/api/applications")
    assert listing.json() == []


def test_update_application_status(auth_client):
    created = _create_app(auth_client).json()
    resp = auth_client.patch(f"/api/applications/{created['id']}", json={"status": "interview"})
    assert resp.status_code == 200
    assert resp.json()["status"] == "interview"


def test_delete_application(auth_client):
    created = _create_app(auth_client).json()
    resp = auth_client.delete(f"/api/applications/{created['id']}")
    assert resp.status_code == 204
    listing = auth_client.get("/api/applications")
    assert listing.json() == []


def test_filter_by_status(auth_client):
    _create_app(auth_client, company="Zoho", status="applied")
    _create_app(auth_client, company="Freshworks", status="interview")

    resp = auth_client.get("/api/applications", params={"status": "interview"})
    assert len(resp.json()) == 1
    assert resp.json()[0]["company"] == "Freshworks"


def test_search_by_company(auth_client):
    _create_app(auth_client, company="Zoho Corp")
    _create_app(auth_client, company="TCS")

    resp = auth_client.get("/api/applications", params={"search": "zoho"})
    assert len(resp.json()) == 1


def test_csv_export(auth_client):
    _create_app(auth_client)
    resp = auth_client.get("/api/applications/export.csv")
    assert resp.status_code == 200
    assert "Zoho" in resp.text


def test_analytics_summary(auth_client):
    _create_app(auth_client, company="Zoho", status="applied")
    _create_app(auth_client, company="Freshworks", status="interview")
    _create_app(
        auth_client,
        company="TCS",
        status="wishlist",
        follow_up_date=str(date.today() + timedelta(days=3)),
    )

    resp = auth_client.get("/api/analytics/summary")
    assert resp.status_code == 200
    body = resp.json()
    assert body["total_applications"] == 3
    assert body["response_rate"] == 50.0  # 1 of 2 applied-or-later progressed past "applied"
    assert len(body["upcoming_follow_ups"]) == 1
