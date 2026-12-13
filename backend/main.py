from fastapi import FastAPI
from sqlalchemy import text

from database import engine
from models import Base

Base.metadata.create_all(engine)

app = FastAPI()


@app.get("/")
def home():
    return {"message": "CodeBack backend is running"}


@app.get("/db-check")
def db_check():
    with engine.connect() as connection:
        result = connection.execute(text("SELECT 1")).scalar()
    return {"database": "connected", "result": result}