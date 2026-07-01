from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.config import settings
from app.database import Base, engine
from app.routers import auth, applications, analytics

# In a production setup you'd manage schema changes with Alembic migrations;
# create_all is convenient for getting this project running immediately.
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.app_name,
    description="API for tracking job applications: pipeline status, follow-ups, deadlines, and analytics.",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origin_list,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(applications.router)
app.include_router(analytics.router)


@app.get("/api/health", tags=["health"])
def health_check():
    return {"status": "ok"}
