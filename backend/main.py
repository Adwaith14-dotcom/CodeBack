from fastapi import FastAPI
from sqlalchemy import text

from admin import router as admin_router
from auth import router as auth_router
from challenges import router as challenges_router
from daily import router as daily_router
from database import engine
from models import Base
from playground import router as playground_router
from programs import router as programs_router
from progress import router as progress_router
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
app.include_router(playground_router)
app.include_router(programs_router)
app.include_router(daily_router)
app.include_router(progress_router)
app.include_router(admin_router)


@app.get("/")
def home():
    return {"message": "CodeBack backend is running"}


@app.get("/db-check")
def db_check():
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1")).scalar()
    return {"database": "connected", "result": result}