from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth import get_current_user, require_role
from database import engine
from models import Question, TestCase, User

router = APIRouter()


class TestCaseData(BaseModel):
    input_data: str = Field(max_length=10000)
    expected_output: str = Field(min_length=1, max_length=10000)


class QuestionData(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    description: str = Field(min_length=1, max_length=5000)
    test_cases: list[TestCaseData] = Field(min_length=1, max_length=20)


@router.post("/questions", status_code=201)
def create_question(
    data: QuestionData,
    user: User = Depends(require_role("teacher", "admin")),
):
    with Session(engine) as session:
        question = Question(
            title=data.title,
            description=data.description,
            created_by=user.id,
        )
        session.add(question)
        session.flush()

        for case in data.test_cases:
            session.add(
                TestCase(
                    question_id=question.id,
                    input_data=case.input_data,
                    expected_output=case.expected_output,
                )
            )

        session.commit()
        return {"id": question.id, "title": question.title}


@router.get("/questions")
def list_questions(user: User = Depends(get_current_user)):
    with Session(engine) as session:
        questions = session.scalars(select(Question).order_by(Question.id)).all()
        return [
            {"id": q.id, "title": q.title, "description": q.description}
            for q in questions
        ]