from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth import get_current_user
from database import engine
from models import Question, TestCase, User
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

    return {
        "passed_all": all(item["passed"] for item in results),
        "results": results,
    }