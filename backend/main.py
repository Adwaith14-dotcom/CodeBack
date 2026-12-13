from fastapi import FastAPI

app = FastAPI()


@app.get("/")
def home():
    return {"message": "CodeBack backend is running"}