from fastapi import APIRouter, Depends
from pydantic import BaseModel, Field

from auth import get_current_user
from models import User
from runner import run_python

router = APIRouter()


class PlaygroundData(BaseModel):
    code: str = Field(min_length=1, max_length=20000)
    input_data: str = Field(default="", max_length=10000)


@router.post("/playground/run")
def playground_run(data: PlaygroundData, user: User = Depends(get_current_user)):
    return run_python(data.code, data.input_data)