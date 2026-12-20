from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth import get_current_user
from database import engine
from models import Question, Submission, User

router = APIRouter()


@router.get("/daily")
def daily(user: User = Depends(get_current_user)):
    today = datetime.now(timezone.utc).date()

    with Session(engine) as session:
        questions = session.scalars(select(Question).order_by(Question.id)).all()
        if not questions:
            raise HTTPException(status_code=404, detail="No questions yet")

        question = questions[today.toordinal() % len(questions)]

        passed_times = session.scalars(
            select(Submission.created_at).where(
                Submission.user_id == user.id,
                Submission.passed_all.is_(True),
            )
        ).all()

        question_data = {
            "id": question.id,
            "title": question.title,
            "description": question.description,
        }

    days_practised = {moment.astimezone(timezone.utc).date() for moment in passed_times}
    practised_today = today in days_practised

    day = today if practised_today else today - timedelta(days=1)
    streak = 0
    while day in days_practised:
        streak += 1
        day -= timedelta(days=1)

    return {
        "question": question_data,
        "streak": streak,
        "practised_today": practised_today,
    }