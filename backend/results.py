from datetime import datetime, timezone

from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth import require_role
from database import engine
from models import Challenge, Question, Submission, User

router = APIRouter()

GRACE_SECONDS = 5


def challenge_summary(challenge):
    if challenge is None:
        return {"challenge": "none", "challenge_seconds": None, "challenge_id": None}

    status = challenge.status
    if status == "open":
        elapsed = (datetime.now(timezone.utc) - challenge.started_at).total_seconds()
        if elapsed > challenge.time_limit_seconds + GRACE_SECONDS:
            status = "timed out"

    seconds = None
    if challenge.finished_at is not None:
        seconds = round((challenge.finished_at - challenge.started_at).total_seconds())

    return {"challenge": status, "challenge_seconds": seconds, "challenge_id": challenge.id}


@router.get("/teacher/results")
def teacher_results(user: User = Depends(require_role("teacher", "admin"))):
    with Session(engine) as session:
        students = {
            u.id: u
            for u in session.scalars(select(User).where(User.role == "student")).all()
        }
        questions = {q.id: q for q in session.scalars(select(Question)).all()}
        submissions = session.scalars(select(Submission).order_by(Submission.id)).all()
        challenges = session.scalars(select(Challenge)).all()

    challenge_by_pair = {(c.user_id, c.question_id): c for c in challenges}

    rows = {}
    for submission in submissions:
        if submission.user_id not in students:
            continue

        pair = (submission.user_id, submission.question_id)
        row = rows.setdefault(pair, {"attempts": 0, "passed": False})
        row["attempts"] += 1
        if submission.passed_all:
            row["passed"] = True

    output = []
    for (user_id, question_id), row in rows.items():
        summary = challenge_summary(challenge_by_pair.get((user_id, question_id)))
        output.append(
            {
                "student": students[user_id].name,
                "email": students[user_id].email,
                "question": questions[question_id].title,
                "attempts": row["attempts"],
                "passed": row["passed"],
                **summary,
            }
        )

    return output