from datetime import datetime, timezone

from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth import get_current_user
from bugmaker import make_bug
from database import engine
from models import Challenge, Submission, TestCase, User
from runner import run_python
from submissions import same_output

router = APIRouter()

GRACE_SECONDS = 5


class FixData(BaseModel):
    code: str = Field(min_length=1, max_length=20000)


@router.post("/submissions/{submission_id}/challenge", status_code=201)
def start_challenge(submission_id: int, user: User = Depends(get_current_user)):
    with Session(engine) as session:
        submission = session.get(Submission, submission_id)
        if not submission or submission.user_id != user.id:
            raise HTTPException(status_code=404, detail="Submission not found")

        if not submission.passed_all:
            raise HTTPException(status_code=400, detail="Only a passing submission can start a challenge")
        existing = session.scalar(
            select(Challenge).where(
                Challenge.user_id == user.id,
                Challenge.question_id == submission.question_id,
            )
        )
        if existing:
            raise HTTPException(status_code=409, detail="You already had a debug challenge for this question")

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


@router.post("/challenges/{challenge_id}/fix")
def submit_fix(
    challenge_id: int,
    data: FixData,
    user: User = Depends(get_current_user),
):
    now = datetime.now(timezone.utc)

    with Session(engine) as session:
        challenge = session.get(Challenge, challenge_id)
        if not challenge or challenge.user_id != user.id:
            raise HTTPException(status_code=404, detail="Challenge not found")

        if challenge.status != "open":
            raise HTTPException(status_code=409, detail="This challenge is already finished")

        seconds_used = (now - challenge.started_at).total_seconds()

        if seconds_used > challenge.time_limit_seconds + GRACE_SECONDS:
            challenge.status = "failed"
            challenge.finished_at = now
            session.commit()
            return {"status": "failed", "reason": "time_up", "seconds_used": round(seconds_used)}

        cases = session.scalars(
            select(TestCase).where(TestCase.question_id == challenge.question_id).order_by(TestCase.id)
        ).all()
        test_cases = [(case.input_data, case.expected_output) for case in cases]

    results = []
    for number, (input_data, expected_output) in enumerate(test_cases, start=1):
        outcome = run_python(data.code, input_data)
        passed = outcome["status"] == "ok" and same_output(outcome["stdout"], expected_output)
        results.append({"test": number, "passed": passed})

    passed_all = len(results) > 0 and all(item["passed"] for item in results)

    if passed_all:
        with Session(engine) as session:
            challenge = session.get(Challenge, challenge_id)
            if challenge.status == "open":
                challenge.status = "solved"
                challenge.finished_at = datetime.now(timezone.utc)
                session.commit()

    return {
        "status": "solved" if passed_all else "open",
        "passed_all": passed_all,
        "results": results,
        "seconds_used": round(seconds_used),
    }

class ProbeData(BaseModel):
    input_data: str = Field(max_length=10000)


@router.post("/challenges/{challenge_id}/probe")
def probe(
    challenge_id: int,
    data: ProbeData,
    user: User = Depends(get_current_user),
):
    with Session(engine) as session:
        challenge = session.get(Challenge, challenge_id)
        if not challenge or challenge.user_id != user.id:
            raise HTTPException(status_code=404, detail="Challenge not found")

        if challenge.status != "solved":
            raise HTTPException(status_code=409, detail="Fix the bug first")

        submission = session.get(Submission, challenge.submission_id)
        original_code = submission.code
        broken_code = challenge.broken_code

    original = run_python(original_code, data.input_data)
    broken = run_python(broken_code, data.input_data)

    if original["status"] != "ok":
        return {
            "exposes_bug": False,
            "message": "That input makes the correct program fail too. Try a normal input.",
        }

    exposes = broken["status"] != "ok" or not same_output(broken["stdout"], original["stdout"])

    return {
        "exposes_bug": exposes,
        "correct_output": original["stdout"].strip(),
        "buggy_output": broken["stdout"].strip(),
    }