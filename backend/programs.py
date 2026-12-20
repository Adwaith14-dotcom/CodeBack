from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel, Field
from sqlalchemy import func, select
from sqlalchemy.orm import Session

from auth import get_current_user
from database import engine
from models import SavedProgram, User

router = APIRouter()

MAX_PROGRAMS_PER_USER = 50


class ProgramData(BaseModel):
    title: str = Field(min_length=1, max_length=100)
    code: str = Field(min_length=1, max_length=20000)


@router.get("/programs")
def list_programs(user: User = Depends(get_current_user)):
    with Session(engine) as session:
        programs = session.scalars(
            select(SavedProgram)
            .where(SavedProgram.user_id == user.id)
            .order_by(SavedProgram.id.desc())
        ).all()
        return [{"id": p.id, "title": p.title, "code": p.code} for p in programs]


@router.post("/programs", status_code=201)
def save_program(data: ProgramData, user: User = Depends(get_current_user)):
    with Session(engine) as session:
        count = session.scalar(
            select(func.count()).select_from(SavedProgram).where(SavedProgram.user_id == user.id)
        )
        if count >= MAX_PROGRAMS_PER_USER:
            raise HTTPException(status_code=409, detail="You have reached the limit of saved programs")

        program = SavedProgram(user_id=user.id, title=data.title, code=data.code)
        session.add(program)
        session.commit()
        return {"id": program.id, "title": program.title}


@router.delete("/programs/{program_id}")
def delete_program(program_id: int, user: User = Depends(get_current_user)):
    with Session(engine) as session:
        program = session.get(SavedProgram, program_id)
        if not program or program.user_id != user.id:
            raise HTTPException(status_code=404, detail="Program not found")

        session.delete(program)
        session.commit()
        return {"deleted": program_id}