import os
import sys

sys.path.insert(0, os.path.abspath(os.path.join(os.path.dirname(__file__), "..")))

# Force an isolated, file-based SQLite DB for tests BEFORE app modules are imported,
# so test runs never touch a developer's real job_tracker.db.
os.environ["DATABASE_URL"] = "sqlite:///./test_job_tracker.db"
os.environ["SECRET_KEY"] = "test-secret"

import pytest
from fastapi.testclient import TestClient

from app.main import app
from app.database import Base, engine


@pytest.fixture(autouse=True)
def _clean_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def client():
    return TestClient(app)


@pytest.fixture
def auth_client(client):
    """A TestClient with a registered user already logged in (Authorization header set)."""
    client.post(
        "/api/auth/register",
        json={"email": "prabha@example.com", "full_name": "Prabha", "password": "supersecret123"},
    )
    resp = client.post(
        "/api/auth/login",
        data={"username": "prabha@example.com", "password": "supersecret123"},
    )
    token = resp.json()["access_token"]
    client.headers.update({"Authorization": f"Bearer {token}"})
    return client
