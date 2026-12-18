from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from auth import require_role
from database import engine
from models import Challenge, Question, Submission, User
from results import challenge_summary

router = APIRouter()

COMPARISONS = {">", "<", ">=", "<=", "==", "!="}
ARITHMETIC = {"+", "-"}
LOGIC = {"and", "or"}


def bug_questions(old, new, line_text):
    line = line_text.strip()

    if old in COMPARISONS:
        return [
            f"This line in your solution was changed from '{old}' to '{new}': {line}. What does the comparison decide in your program?",
            "Which input would give a different answer with the changed comparison, and why?",
        ]

    if old in ARITHMETIC:
        return [
            f"A '{old}' was changed to '{new}' in this line: {line}. What was that calculation meant to do?",
            "Can you give an input where the changed version gives a wrong result?",
        ]

    if old in LOGIC:
        return [
            f"The condition '{old}' was changed to '{new}' in this line: {line}. When is the original condition true?",
            "Give an example where 'and' and 'or' behave differently here.",
        ]

    if old.isdigit():
        return [
            f"The number {old} was changed to {new} in this line: {line}. Why is {old} the right value there?",
            "What kind of mistake is this called, and how would you catch it with a test?",
        ]

    return [f"A small change was made to this line: {line}. What does the line do?"]


def challenge_questions(summary):
    state = summary["challenge"]

    if state == "solved":
        return [
            f"You fixed the bug in about {summary['challenge_seconds']} seconds. How did you find where it was?",
        ]

    return [
        "The bug was not fixed in time. Walk me through how you would find it now.",
    ]


@router.get("/teacher/viva/{challenge_id}")
def viva_questions(
    challenge_id: int,
    user: User = Depends(require_role("teacher", "admin")),
):
    with Session(engine) as session:
        challenge = session.get(Challenge, challenge_id)
        if not challenge:
            raise HTTPException(status_code=404, detail="Challenge not found")

        submission = session.get(Submission, challenge.submission_id)
        question = session.get(Question, challenge.question_id)
        student = session.get(User, challenge.user_id)

        original_lines = submission.code.splitlines()
        line_index = challenge.bug_line - 1
        line_text = original_lines[line_index] if 0 <= line_index < len(original_lines) else ""

        summary = challenge_summary(challenge)

        questions = []
        questions += bug_questions(challenge.bug_old, challenge.bug_new, line_text)
        questions += challenge_questions(summary)
        questions += [
            "What does your program do for the smallest possible input?",
            "How would you change it to handle an unusual input, such as an empty one or a negative number?",
            "What is the time complexity of your solution?",
        ]

        return {
            "student": student.name,
            "question": question.title,
            "challenge": summary["challenge"],
            "questions": questions,
        }