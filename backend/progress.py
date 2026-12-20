from fastapi import APIRouter, Depends
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth import get_current_user
from database import engine
from models import Challenge, Submission, User
from results import challenge_summary

router = APIRouter()

COMPARISONS = {">", "<", ">=", "<=", "==", "!="}
ARITHMETIC = {"+", "-"}
LOGIC = {"and", "or"}


def skill_name(old):
    if old in COMPARISONS:
        return "Comparisons"
    if old in ARITHMETIC:
        return "Arithmetic"
    if old in LOGIC:
        return "Logic (and / or)"
    if old.isdigit():
        return "Numbers and boundaries"
    return "Other"


def level_for(rate):
    if rate >= 0.7:
        return "Good"
    if rate >= 0.4:
        return "Average"
    return "Needs improvement"


@router.get("/progress")
def progress(user: User = Depends(get_current_user)):
    with Session(engine) as session:
        challenges = session.scalars(
            select(Challenge).where(Challenge.user_id == user.id)
        ).all()
        submissions = session.scalars(
            select(Submission).where(Submission.user_id == user.id)
        ).all()

    skills = {}
    for challenge in challenges:
        state = challenge_summary(challenge)["challenge"]
        if state == "open":
            continue

        entry = skills.setdefault(skill_name(challenge.bug_old), {"attempted": 0, "fixed": 0})
        entry["attempted"] += 1
        if state == "solved":
            entry["fixed"] += 1

    skill_list = [
        {
            "skill": name,
            "attempted": entry["attempted"],
            "fixed": entry["fixed"],
            "level": level_for(entry["fixed"] / entry["attempted"]),
        }
        for name, entry in sorted(skills.items())
    ]

    return {
        "questions_passed": len({s.question_id for s in submissions if s.passed_all}),
        "submissions": len(submissions),
        "skills": skill_list,
    }