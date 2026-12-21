from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from sqlalchemy import select
from sqlalchemy.orm import Session

from auth import require_role
from database import engine
from models import User

router = APIRouter()

ROLES = {"student", "teacher", "admin"}


class RoleData(BaseModel):
    role: str


@router.get("/admin/users")
def list_users(admin: User = Depends(require_role("admin"))):
    with Session(engine) as session:
        users = session.scalars(select(User).order_by(User.id)).all()
        return [
            {"id": u.id, "name": u.name, "email": u.email, "role": u.role}
            for u in users
        ]


@router.patch("/admin/users/{user_id}/role")
def change_role(
    user_id: int,
    data: RoleData,
    admin: User = Depends(require_role("admin")),
):
    if data.role not in ROLES:
        raise HTTPException(status_code=400, detail="Role must be student, teacher or admin")

    if user_id == admin.id:
        raise HTTPException(status_code=400, detail="You cannot change your own role")

    with Session(engine) as session:
        target = session.get(User, user_id)
        if not target:
            raise HTTPException(status_code=404, detail="User not found")

        target.role = data.role
        session.commit()

        return {"id": target.id, "email": target.email, "role": target.role}