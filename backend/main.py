from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from .database import init_db
from .routers import api

app = FastAPI(
    title="AI Resume Analyzer & Job Matcher API",
    description="Backend API for AI-powered resume parsing, ATS scoring, skill gap analysis, and job matching.",
    version="1.0.0"
)

# Enable CORS for frontend dev server and production deployments
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("startup")
def on_startup():
    init_db()

app.include_router(api.router)

@app.get("/")
def read_root():
    return {"message": "Welcome to the AI Resume Analyzer API. Access /docs for Swagger documentation."}
