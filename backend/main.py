from fastapi import FastAPI
from sqlalchemy import text

from auth import router as auth_router
from challenges import router as challenges_router
from database import engine
from models import Base
from questions import router as questions_router
from results import router as results_router
from submissions import router as submissions_router
from viva import router as viva_router

Base.metadata.create_all(engine)

app = FastAPI()
app.include_router(auth_router)
app.include_router(questions_router)
app.include_router(submissions_router)
app.include_router(challenges_router)
app.include_router(results_router)
app.include_router(viva_router)


@app.get("/")
def home():
    return {"message": "CodeBack backend is running"}


@app.get("/db-check")
def db_check():
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1")).scalar()
    return {"database": "connected", "result": result}