# job_tracker

A full-stack app for tracking job applications from wishlist to offer: a FastAPI +
PostgreSQL backend, a React (Vite) frontend, JWT auth, a drag-and-drop pipeline
board, analytics, CSV export, Docker, and CI.

Built to be useful for day-to-day job hunting **and** to be a solid, demoable
portfolio project — see [Using this for your resume](#using-this-for-your-resume)
at the bottom.

## Features

- **Auth** — register/login with JWT, passwords hashed with bcrypt.
- **Pipeline board** — drag applications between stages (Wishlist → Applied →
  Interview → Offer → Accepted / Rejected / Withdrawn).
- **Application list** — search, filter by status, sort by any column, full CRUD.
- **Dashboard** — pipeline funnel visualization, response-rate stat, weekly
  applications-submitted chart, upcoming follow-ups and deadlines.
- **CSV export** — download all your applications as a spreadsheet.
- **Dockerized** — `docker compose up` runs Postgres + API + frontend together.
- **Tested** — 13 backend tests (auth, CRUD, per-user data isolation, analytics).
- **CI** — GitHub Actions runs backend tests and the frontend build on every push.

## Tech stack

| Layer    | Tech                                                                                            |
| -------- | ----------------------------------------------------------------------------------------------- |
| Backend  | Python, FastAPI, SQLAlchemy, Pydantic v2, JWT (python-jose), bcrypt (passlib), pytest           |
| Database | PostgreSQL in Docker (SQLite automatically for local/dev runs)                                  |
| Frontend | React 18, Vite, Tailwind CSS v4, React Router, Recharts, @hello-pangea/dnd, Axios, lucide-react |
| Infra    | Docker, docker-compose, Nginx (serves the built frontend + proxies `/api`), GitHub Actions      |

## Project structure

```
job-tracker/
├── backend/
│   ├── app/
│   │   ├── main.py          # FastAPI app, CORS, router wiring
│   │   ├── models.py        # SQLAlchemy models (User, Application)
│   │   ├── schemas.py       # Pydantic request/response schemas
│   │   ├── security.py      # password hashing + JWT helpers
│   │   ├── deps.py          # get_current_user dependency
│   │   ├── config.py        # env-driven settings
│   │   ├── database.py      # engine/session setup
│   │   └── routers/
│   │       ├── auth.py          # /api/auth/*
│   │       ├── applications.py  # /api/applications/* (CRUD, search, CSV)
│   │       └── analytics.py     # /api/analytics/summary
│   ├── tests/                # pytest suite (13 tests)
│   ├── requirements.txt
│   └── Dockerfile
├── frontend/
│   ├── src/
│   │   ├── api/              # axios client + endpoint wrappers
│   │   ├── context/AuthContext.jsx
│   │   ├── components/       # Layout, PipelineBar, ApplicationForm, etc.
│   │   ├── pages/            # Login, Register, Dashboard, Board, Applications
│   │   └── utils/formatters.js
│   ├── nginx.conf
│   └── Dockerfile
├── docker-compose.yml
└── .github/workflows/ci.yml
```

## Running it locally (without Docker)

**Backend** (Python 3.11+):

```bash
cd backend
python3 -m venv venv
source venv/bin/activate        # on Windows: venv\Scripts\activate
pip install -r requirements.txt
cp .env.example .env            # defaults to a local SQLite file, works out of the box
uvicorn app.main:app --reload --port 8000
```

The API is now at `http://localhost:8000`, with interactive docs at
`http://localhost:8000/docs`.

**Frontend** (Node 18+), in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. The Vite dev server proxies `/api` requests to
`http://localhost:8000`, so both servers need to be running.

**Run the backend tests:**

```bash
cd backend
source venv/bin/activate
pytest -v
```

## Running it with Docker

```bash
docker compose up --build
```

This starts Postgres, the FastAPI backend (`localhost:8000`), and the frontend
served by Nginx (`localhost:3000`). Set a real `SECRET_KEY` env var before
deploying anywhere public:

```bash
SECRET_KEY=$(openssl rand -hex 32) docker compose up --build
```

## Environment variables (backend)

| Variable                      | Default                                       | Purpose                                           |
| ----------------------------- | --------------------------------------------- | ------------------------------------------------- |
| `DATABASE_URL`                | `sqlite:///./job_tracker.db`                  | DB connection string (Postgres in Docker)         |
| `SECRET_KEY`                  | dev placeholder                               | Signs JWTs — **must** be overridden in production |
| `ACCESS_TOKEN_EXPIRE_MINUTES` | `60`                                          | JWT session length                                |
| `CORS_ORIGINS`                | `http://localhost:5173,http://localhost:3000` | Allowed frontend origins                          |

## API overview

| Method | Path                           | Description                                                                     |
| ------ | ------------------------------ | ------------------------------------------------------------------------------- |
| POST   | `/api/auth/register`           | Create an account, returns a JWT                                                |
| POST   | `/api/auth/login`              | Log in (OAuth2 form: `username`, `password`)                                    |
| GET    | `/api/auth/me`                 | Current user                                                                    |
| GET    | `/api/applications`            | List applications — supports `status`, `job_type`, `search`, `sort_by`, `order` |
| POST   | `/api/applications`            | Create an application                                                           |
| PATCH  | `/api/applications/{id}`       | Partially update an application                                                 |
| DELETE | `/api/applications/{id}`       | Delete an application                                                           |
| GET    | `/api/applications/export.csv` | Download all your applications as CSV                                           |
| GET    | `/api/analytics/summary`       | Pipeline counts, response rate, trend, upcoming dates                           |

Full interactive docs (request/response schemas, try-it-out) are auto-generated
by FastAPI at `/docs`.

## Design notes

The dashboard's "pipeline run" bar is intentionally styled after a CI/CD
pipeline visualization — applying to jobs _is_ a pipeline (wishlist → applied
→ interview → offer), and the metaphor doubles as a nod to the Docker/CI
tooling used to build and ship this project. Colors and type tokens live in
`frontend/src/index.css` as CSS variables, so the whole look can be re-themed
in one place.

## Possible next steps

- Alembic migrations instead of `create_all` for schema changes over time
- Email or browser notifications for upcoming follow-ups/deadlines
- Resume/JD file uploads attached to each application
- Multi-resume-version tracking with per-version response rates
- Deploy: backend to Render/Railway, frontend to Vercel/Netlify, Postgres managed

## Using this for your resume

A few honest, specific bullet points this project supports if you build and
deploy it yourself:

- _Built a full-stack job-application tracker (FastAPI, React, PostgreSQL)
  with JWT auth, a drag-and-drop Kanban pipeline, and analytics dashboard._
- _Wrote a 13-test pytest suite covering auth, CRUD, and per-user data
  isolation; wired into a GitHub Actions CI pipeline._
- _Containerized the app with Docker and docker-compose for one-command
  local setup across Postgres, API, and frontend services._

Swap in real numbers (test count, response time, etc.) once you've run it
yourself — interviewers usually probe these, so know the project well enough
to defend every claim.
