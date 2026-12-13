import os
from datetime import datetime, timedelta, timezone

import jwt
from fastapi import APIRouter, Depends, HTTPException
from fastapi.security import  HTTPAuthorizationCredentials, HTTPBearer
from pwdlib import PasswordHash
from pydantic import BaseModel, EmailStr, Field
from sqlalchemy import select
from sqlalchemy.exc import IntegrityError
from sqlalchemy.orm import Session

from database import engine
from models import User

router = APIRouter()
password_hasher = PasswordHash.recommended()
SECRET_KEY = os.environ["SECRET_KEY"]


class RegisterData(BaseModel):
    name: str = Field(min_length=1, max_length=100)
    email: EmailStr
    password: str = Field(min_length=8, max_length=128)


class LoginData(BaseModel):
    email: EmailStr
    password: str = Field(max_length=128)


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


@router.post("/login")
def login(data: LoginData):
    with Session(engine) as session:
        user = session.scalar(select(User).where(User.email == data.email.lower()))

        if not user or not password_hasher.verify(data.password, user.password_hash):
            raise HTTPException(status_code=401, detail="Wrong email or password")

        expires = datetime.now(timezone.utc) + timedelta(hours=1)
        token = jwt.encode(
            {"sub": str(user.id), "exp": expires}, SECRET_KEY, algorithm="HS256"
        )

        return {"access_token": token, "token_type": "bearer", "role": user.role}

bearer = HTTPBearer()


def get_current_user(credentials: HTTPAuthorizationCredentials = Depends(bearer)):
    try:
        payload = jwt.decode(
            credentials.credentials, SECRET_KEY, algorithms=["HS256"]
        )
    except jwt.InvalidTokenError:
        raise HTTPException(status_code=401, detail="Invalid or expired token")

    with Session(engine) as session:
        user = session.get(User, int(payload["sub"]))

    if not user:
        raise HTTPException(status_code=401, detail="User not found")

    return user


def require_role(*roles):
    def check_role(user: User = Depends(get_current_user)):
        if user.role not in roles:
            raise HTTPException(status_code=403, detail="You are not allowed to do this")
        return user

    return check_role


@router.get("/me")
def me(user: User = Depends(get_current_user)):
    return {"id": user.id, "name": user.name, "email": user.email, "role": user.role}


@router.get("/teacher/check")
def teacher_check(user: User = Depends(require_role("teacher", "admin"))):
    return {"message": f"Hello {user.name}, you have teacher access"}