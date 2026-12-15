from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth import get_current_user
from bugmaker import make_bug
from database import engine
from models import Challenge, Submission, TestCase, User

router = APIRouter()


@router.post("/submissions/{submission_id}/challenge", status_code=201)
def start_challenge(submission_id: int, user: User = Depends(get_current_user)):
    with Session(engine) as session:
        submission = session.get(Submission, submission_id)
        if not submission or submission.user_id != user.id:
            raise HTTPException(status_code=404, detail="Submission not found")

        if not submission.passed_all:
            raise HTTPException(status_code=400, detail="Only a passing submission can start a challenge")

        existing = session.scalar(
            select(Challenge).where(Challenge.submission_id == submission_id)
        )
        if existing:
            raise HTTPException(status_code=409, detail="A challenge already exists for this submission")

        cases = session.scalars(
            select(TestCase).where(TestCase.question_id == submission.question_id).order_by(TestCase.id)
        ).all()
        test_cases = [(case.input_data, case.expected_output) for case in cases]
        code = submission.code
        question_id = submission.question_id

    bug = make_bug(code, test_cases)
    if bug is None:
        raise HTTPException(status_code=422, detail="Could not plant a reliable bug in this solution")

    with Session(engine) as session:
        challenge = Challenge(
            user_id=user.id,
            question_id=question_id,
            submission_id=submission_id,
            broken_code=bug["code"],
            bug_line=bug["mutation"]["line"],
            bug_old=bug["mutation"]["old"],
            bug_new=bug["mutation"]["new"],
        )
        session.add(challenge)
        session.commit()

        return {
            "id": challenge.id,
            "broken_code": challenge.broken_code,
            "time_limit_seconds": challenge.time_limit_seconds,
            "started_at": challenge.started_at.isoformat(),
        }