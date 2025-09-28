import os
import uvicorn
from fastapi import FastAPI
from dotenv import load_dotenv
from tortoise.contrib.fastapi import register_tortoise
from api import auth

# Load environment variables from .env file
load_dotenv()

app = FastAPI()

# Get DATABASE_URL from environment variables 
DATABASE_URL = os.getenv("DATABASE_URL")
if not DATABASE_URL:
    raise RuntimeError("DATABASE_URL is not set in the environment variables")

# Register Tortoise ORM
register_tortoise(
    app,
    db_url=DATABASE_URL,
    modules={"models": ["models.user_model"]},
    generate_schemas=True,  # Auto-create database tables on startup
    add_exception_handlers=True,
)

# Include the authentication router
app.include_router(auth.router, prefix="/api/auth", tags=["auth"])

@app.get("/")
def read_root():
    return {"message": "Welcome to the WeChat Access Backend"}

if __name__ == "__main__":
    # Use reload=True for development, auto-restarts server on code changes
    uvicorn.run("main:app", host="127.0.0.1", port=8080, reload=True)