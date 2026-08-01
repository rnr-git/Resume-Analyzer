from pydantic import BaseModel, EmailStr
from typing import List, Dict, Any, Optional
import datetime

# Auth Schemas
class UserCreate(BaseModel):
    email: str
    password: str
    full_name: Optional[str] = None

class UserLogin(BaseModel):
    email: str
    password: str

class UserResponse(BaseModel):
    id: int
    email: str
    full_name: Optional[str]
    created_at: datetime.datetime

    class Config:
        from_attributes = True

class Token(BaseModel):
    access_token: str
    token_type: str
    user: Optional[UserResponse] = None

# Resume Parsing Schemas
class ParsedResume(BaseModel):
    name: str
    email: Optional[str] = None
    phone: Optional[str] = None
    skills: List[str] = []
    experience: str = ""
    education: str = ""
    projects: List[str] = []

# ATS Score Schemas
class ScoreBreakdown(BaseModel):
    skills_match: float
    experience: float
    projects: float
    keywords: float
    formatting: float

class ATSResult(BaseModel):
    ats_score: float
    score_breakdown: ScoreBreakdown

# Keyword & Skill Gap Schemas
class KeywordSuggestions(BaseModel):
    job_role: str
    required_skills: List[str]
    resume_contains: List[str]
    missing_skills: List[str]

class RoadmapWeek(BaseModel):
    week: int
    topic: str
    description: str
    practice_project: Optional[str] = None
    checklists: Optional[List[str]] = []

class RecommendedIDE(BaseModel):
    name: str
    category: str
    description: str
    tool: str

class ProjectIdea(BaseModel):
    title: str
    difficulty: str
    focus: str
    description: str

class SkillGapAnalysis(BaseModel):
    current_skills: List[str]
    target_job: str
    missing_skills: List[str]
    learning_roadmap: List[RoadmapWeek]
    recommended_ides: Optional[List[RecommendedIDE]] = []
    project_ideas: Optional[List[ProjectIdea]] = []

# AI Feedback Schemas
class AIFeedbackItem(BaseModel):
    category: str
    original: str
    suggestion: str
    impact: str

# Job Recommendation Schemas
class HiringCompany(BaseModel):
    name: str
    industry: str
    hiring_focus: str
    needed_skills: List[str]

class JobRecommendation(BaseModel):
    job_title: str
    match_percentage: float
    required_skills: List[str]
    matched_skills: List[str]
    description: Optional[str] = None
    certifications: Optional[List[str]] = []
    hiring_companies: Optional[List[HiringCompany]] = []

# Full Analysis Response
class FullAnalysisResponse(BaseModel):
    resume_id: int
    filename: str
    raw_text: Optional[str] = None
    parsed_resume: ParsedResume
    ats_result: ATSResult
    keyword_suggestions: KeywordSuggestions
    skill_gap: SkillGapAnalysis
    ai_feedback: List[AIFeedbackItem]
    job_recommendations: List[JobRecommendation]
    created_at: str

class HistoryItem(BaseModel):
    id: int
    filename: str
    ats_score: float
    created_at: str
    score_breakdown: ScoreBreakdown
