from datetime import date, datetime
from typing import Optional

from pydantic import BaseModel, EmailStr, ConfigDict

from app.models import ApplicationStatus, JobType


# ---------- Auth / User ----------

class UserCreate(BaseModel):
    email: EmailStr
    full_name: str
    password: str


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserOut(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    email: EmailStr
    full_name: str
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserOut


# ---------- Application ----------

class ApplicationBase(BaseModel):
    company: str
    role: str
    job_url: Optional[str] = None
    location: Optional[str] = None
    job_type: JobType = JobType.FULL_TIME
    status: ApplicationStatus = ApplicationStatus.WISHLIST
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    applied_date: Optional[date] = None
    follow_up_date: Optional[date] = None
    deadline: Optional[date] = None
    resume_version: Optional[str] = None
    notes: Optional[str] = None


class ApplicationCreate(ApplicationBase):
    pass


class ApplicationUpdate(BaseModel):
    company: Optional[str] = None
    role: Optional[str] = None
    job_url: Optional[str] = None
    location: Optional[str] = None
    job_type: Optional[JobType] = None
    status: Optional[ApplicationStatus] = None
    salary_min: Optional[float] = None
    salary_max: Optional[float] = None
    applied_date: Optional[date] = None
    follow_up_date: Optional[date] = None
    deadline: Optional[date] = None
    resume_version: Optional[str] = None
    notes: Optional[str] = None


class ApplicationOut(ApplicationBase):
    model_config = ConfigDict(from_attributes=True)

    id: int
    owner_id: int
    created_at: datetime
    updated_at: datetime


class StatusCount(BaseModel):
    status: ApplicationStatus
    count: int


class AnalyticsSummary(BaseModel):
    total_applications: int
    by_status: list[StatusCount]
    response_rate: float  # % of applied-or-later apps that got past "applied"
    upcoming_follow_ups: list[ApplicationOut]
    upcoming_deadlines: list[ApplicationOut]
    applications_per_week: list[dict]
