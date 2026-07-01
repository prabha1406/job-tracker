from collections import defaultdict
from datetime import date, timedelta

from fastapi import APIRouter, Depends
from sqlalchemy import func
from sqlalchemy.orm import Session

from app import models, schemas
from app.database import get_db
from app.deps import get_current_user

router = APIRouter(prefix="/api/analytics", tags=["analytics"])


@router.get("/summary", response_model=schemas.AnalyticsSummary)
def summary(
    db: Session = Depends(get_db),
    current_user: models.User = Depends(get_current_user),
):
    base_query = db.query(models.Application).filter(models.Application.owner_id == current_user.id)
    all_apps = base_query.all()

    total = len(all_apps)

    counts = defaultdict(int)
    for a in all_apps:
        counts[a.status] += 1
    by_status = [schemas.StatusCount(status=s, count=c) for s, c in counts.items()]

    # Response rate: of everything that's at least "applied", how many progressed past applied.
    applied_or_later = [
        a for a in all_apps if a.status != models.ApplicationStatus.WISHLIST
    ]
    progressed = [
        a for a in applied_or_later
        if a.status not in (models.ApplicationStatus.APPLIED, models.ApplicationStatus.WITHDRAWN)
    ]
    response_rate = round((len(progressed) / len(applied_or_later)) * 100, 1) if applied_or_later else 0.0

    today = date.today()
    horizon = today + timedelta(days=14)

    upcoming_follow_ups = sorted(
        [a for a in all_apps if a.follow_up_date and today <= a.follow_up_date <= horizon],
        key=lambda a: a.follow_up_date,
    )[:10]

    upcoming_deadlines = sorted(
        [a for a in all_apps if a.deadline and today <= a.deadline <= horizon],
        key=lambda a: a.deadline,
    )[:10]

    # Applications submitted per ISO week for the last 8 weeks (for a trend chart).
    weekly = defaultdict(int)
    for a in all_apps:
        if a.applied_date:
            iso_year, iso_week, _ = a.applied_date.isocalendar()
            weekly[f"{iso_year}-W{iso_week:02d}"] += 1
    applications_per_week = [
        {"week": k, "count": v} for k, v in sorted(weekly.items())[-8:]
    ]

    return schemas.AnalyticsSummary(
        total_applications=total,
        by_status=by_status,
        response_rate=response_rate,
        upcoming_follow_ups=upcoming_follow_ups,
        upcoming_deadlines=upcoming_deadlines,
        applications_per_week=applications_per_week,
    )
