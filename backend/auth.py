from fastapi import APIRouter, HTTPException
from pwdlib import PasswordHash
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import engine
from models import User

router = APIRouter()
password_hasher = PasswordHash.recommended()


class RegisterData(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


@router.post("/register", status_code=201)
def register(data: RegisterData):
    user = User(
        name=data.name,
        email=data.email.lower(),
        password_hash=password_hasher.hash(data.password),
    )

    with Session(engine) as session:
        session.add(user)
        try:
            session.commit()
        except IntegrityError:
            raise HTTPException(status_code=409, detail="Email already registered")

        return {"id": user.id, "name": user.name, "email": user.email, "role": user.role}