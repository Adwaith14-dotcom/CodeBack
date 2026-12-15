from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth import get_current_user
from database import engine
from models import Question, Submission, TestCase, User
from runner import run_python

router = APIRouter()


class SubmissionData(BaseModel):
    code: str = Field(min_length=1, max_length=20000)


def same_output(actual: str, expected: str) -> bool:
    return actual.strip() == expected.strip()


@router.post("/questions/{question_id}/submit")
def submit(
    question_id: int,
    data: SubmissionData,
    user: User = Depends(get_current_user),
):
    with Session(engine) as session:
        question = session.get(Question, question_id)
        if not question:
            raise HTTPException(status_code=404, detail="Question not found")

        test_cases = session.scalars(
            select(TestCase).where(TestCase.question_id == question_id).order_by(TestCase.id)
        ).all()

    results = []
    for number, case in enumerate(test_cases, start=1):
        outcome = run_python(data.code, case.input_data)
        passed = outcome["status"] == "ok" and same_output(outcome["stdout"], case.expected_output)
        results.append({"test": number, "passed": passed, "status": outcome["status"]})

    tests_passed = sum(1 for item in results if item["passed"])
    passed_all = len(results) > 0 and tests_passed == len(results)

    with Session(engine) as session:
        submission = Submission(
            user_id=user.id,
            question_id=question_id,
            code=data.code,
            passed_all=passed_all,
            tests_passed=tests_passed,
            tests_total=len(results),
        )
        session.add(submission)
        session.commit()
        submission_id = submission.id

    return {"submission_id": submission_id, "passed_all": passed_all, "results": results}