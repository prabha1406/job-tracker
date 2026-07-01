import csv
import io
from datetime import date
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, Query
from fastapi.responses import StreamingResponse
from sqlalchemy import or_
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.deps import get_current_user

router = APIRouter(prefix="/api/applications", tags=["applications"])


def _get_owned_application(db: Session, app_id: int, user: models.User) -> models.Application:
    application = (
        db.query(models.Application)
        .filter(models.Application.id == app_id, models.Application.owner_id == user.id)
        .first()
    )
    if not application:
        raise HTTPException(status_code=404, detail="Application not found")
    return application


@router.get("", response_model=list[schemas.ApplicationOut])
def list_applications(
    status: Optional[models.ApplicationStatus] = None,
    job_type: Optional[models.JobType] = None,
    search: Optional[str] = Query(None, description="Search company, role, or location"),
    sort_by: str = Query("updated_at", pattern="^(updated_at|created_at|applied_date|deadline|company|role)$"),
    order: str = Query("desc", pattern="^(asc|desc)$"),
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    query = db.query(models.Application).filter(models.Application.owner_id == current_user.id)

    if status:
        query = query.filter(models.Application.status == status)
    if job_type:
        query = query.filter(models.Application.job_type == job_type)
    if search:
        like = f"%{search}%"
        query = query.filter(
            or_(
                models.Application.company.ilike(like),
                models.Application.role.ilike(like),
                models.Application.location.ilike(like),
            )
        )

    sort_column = getattr(models.Application, sort_by)
    query = query.order_by(sort_column.desc() if order == "desc" else sort_column.asc())

    return query.all()


@router.post("", response_model=schemas.ApplicationOut, status_code=201)
def create_application(
    payload: schemas.ApplicationCreate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    application = models.Application(**payload.model_dump(), owner_id=current_user.id)
    db.add(application)
    db.commit()
    db.refresh(application)
    return application


@router.get("/export.csv")
def export_csv(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    rows = (
        db.query(models.Application)
        .filter(models.Application.owner_id == current_user.id)
        .order_by(models.Application.updated_at.desc())
        .all()
    )

    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(
        ["Company", "Role", "Status", "Job Type", "Location", "Applied Date",
         "Follow Up Date", "Deadline", "Salary Min", "Salary Max", "Job URL", "Notes"]
    )
    for r in rows:
        writer.writerow(
            [r.company, r.role, r.status.value, r.job_type.value, r.location or "",
             r.applied_date or "", r.follow_up_date or "", r.deadline or "",
             r.salary_min or "", r.salary_max or "", r.job_url or "", (r.notes or "").replace("\n", " ")]
        )

    buffer.seek(0)
    return StreamingResponse(
        iter([buffer.getvalue()]),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=job_applications.csv"},
    )


@router.get("/{app_id}", response_model=schemas.ApplicationOut)
def get_application(
    app_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    return _get_owned_application(db, app_id, current_user)


@router.patch("/{app_id}", response_model=schemas.ApplicationOut)
def update_application(
    app_id: int,
    payload: schemas.ApplicationUpdate,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    application = _get_owned_application(db, app_id, current_user)
    for field, value in payload.model_dump(exclude_unset=True).items():
        setattr(application, field, value)
    db.commit()
    db.refresh(application)
    return application


@router.delete("/{app_id}", status_code=204)
def delete_application(
    app_id: int,
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    application = _get_owned_application(db, app_id, current_user)
    db.delete(application)
    db.commit()
    return None
