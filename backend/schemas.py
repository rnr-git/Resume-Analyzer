from pydantic import BaseModel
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
    links: Optional[Dict[str, Optional[str]]] = {}
    skills: List[str] = []
    sections: Optional[Dict[str, str]] = {}
    experience: str = ""
    education: str = ""
    projects: List[str] = []
    certifications: Optional[str] = ""

# ATS Score Schemas
class ScoreBreakdown(BaseModel):
    skills_match: float
    experience_relevance: float
    section_completeness: float
    contact_links: float
    formatting_readability: float

class ATSResult(BaseModel):
    ats_score: float
    score_breakdown: ScoreBreakdown
    matched_keywords: List[str] = []
    missing_keywords: List[str] = []

# Keyword & Skill Gap Schemas
class KeywordSuggestions(BaseModel):
    job_role: str
    required_skills: List[str]
    resume_contains: List[str]
    missing_skills: List[str]

class LearningResource(BaseModel):
    platform: str
    title: str
    url: str
    type: str
    cost: str

class SkillImprovementItem(BaseModel):
    skill: str
    priority: str
    frequency: int = 1
    why_it_matters: str
    estimated_time: str
    resources: List[LearningResource] = []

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
    skills_to_improve: List[SkillImprovementItem] = []
    resume_tips: List[str] = []
    learning_roadmap: List[RoadmapWeek] = []
    recommended_ides: Optional[List[RecommendedIDE]] = []
    project_ideas: Optional[List[ProjectIdea]] = []

# AI Feedback Schemas
class AIFeedbackItem(BaseModel):
    category: str
    original: str
    suggestion: str
    impact: str

# Job Recommendation Schemas
class JobRecommendation(BaseModel):
    job_title: str
    domain: Optional[str] = None
    experience_level: Optional[str] = None
    match_percentage: float
    semantic_score: Optional[float] = 0.0
    skill_score: Optional[float] = 0.0
    required_skills: List[str] = []
    must_have_skills: List[str] = []
    nice_to_have_skills: List[str] = []
    matched_skills: List[str] = []
    missing_skills: List[str] = []
    match_reason: Optional[str] = ""
    description: Optional[str] = None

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
    score_breakdown: Dict[str, Any]
