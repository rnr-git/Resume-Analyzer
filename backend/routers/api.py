import datetime
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Optional

from ..database import get_db
from ..models import ResumeUpload, AnalysisResult
from ..schemas import FullAnalysisResponse, HistoryItem
from ..parser import extract_text_from_pdf, extract_text_from_docx, parse_resume, validate_is_resume
from ..nlp_engine import calculate_ats_score, analyze_keywords_and_gaps, recommend_jobs, AI_FEEDBACK_BANK, generate_ai_feedback

router = APIRouter(prefix="/api", tags=["Analysis"])

@router.post("/upload", response_model=FullAnalysisResponse)
async def upload_resume(
    file: UploadFile = File(...),
    target_role: str = Form("Full Stack Developer"),
    db: Session = Depends(get_db)
):
    filename = file.filename or "resume.pdf"
    content = await file.read()
    
    if filename.lower().endswith(".pdf"):
        raw_text = extract_text_from_pdf(content)
    elif filename.lower().endswith(".docx"):
        raw_text = extract_text_from_docx(content)
    elif filename.lower().endswith((".png", ".jpg", ".jpeg", ".webp")):
        raise HTTPException(status_code=400, detail="Image format resumes (.png/.jpg) require text extraction OCR which is currently unavailable on the server. Please upload your resume as a PDF or DOCX file.")
    else:
        raw_text = content.decode("utf-8", errors="ignore")
        
    is_valid, validation_msg = validate_is_resume(raw_text)
    if not is_valid:
        raise HTTPException(status_code=400, detail=validation_msg)
        
    parsed = parse_resume(raw_text)
    ats_result = calculate_ats_score(parsed, raw_text)
    gap_result = analyze_keywords_and_gaps(parsed["skills"], target_role)
    job_recs = recommend_jobs(parsed["skills"])
    ai_feedback = generate_ai_feedback(parsed, raw_text, target_role)
    
    # Save to database
    db_resume = ResumeUpload(
        filename=filename,
        file_type=filename.split(".")[-1] if "." in filename else "pdf",
        raw_text=raw_text,
        parsed_json=parsed
    )
    db.add(db_resume)
    db.commit()
    db.refresh(db_resume)
    
    db_analysis = AnalysisResult(
        resume_id=db_resume.id,
        ats_score=ats_result["ats_score"],
        score_breakdown=ats_result["score_breakdown"],
        missing_skills=gap_result["skill_gap"]["missing_skills"],
        job_recommendations=job_recs
    )
    db.add(db_analysis)
    db.commit()
    
    return FullAnalysisResponse(
        resume_id=db_resume.id,
        filename=filename,
        raw_text=raw_text,
        parsed_resume=parsed,
        ats_result=ats_result,
        keyword_suggestions=gap_result["keyword_suggestions"],
        skill_gap=gap_result["skill_gap"],
        ai_feedback=ai_feedback,
        job_recommendations=job_recs,
        created_at=db_resume.created_at.strftime("%Y-%m-%d %H:%M")
    )

@router.get("/history", response_model=List[HistoryItem])
def get_history(db: Session = Depends(get_db)):
    results = db.query(AnalysisResult).order_by(AnalysisResult.created_at.desc()).limit(15).all()
    history = []
    for res in results:
        resume = res.resume
        history.append(HistoryItem(
            id=res.id,
            filename=resume.filename if resume else "resume.pdf",
            ats_score=res.ats_score,
            created_at=res.created_at.strftime("%b %d, %Y"),
            score_breakdown=res.score_breakdown
        ))
    return history

@router.get("/sample", response_model=FullAnalysisResponse)
def get_sample_analysis():
    raw_text = """John Doe
john.doe@example.com | +1 555-019-2834
Skills: Python, SQL, React, JavaScript, HTML, CSS, Git
Experience: Worked on website and database queries for 2 years. Responsible for bug fixes.
Education: B.Tech in Computer Science"""
    
    parsed = parse_resume(raw_text)
    ats_result = calculate_ats_score(parsed, raw_text)
    gap_result = analyze_keywords_and_gaps(parsed["skills"], "Full Stack Developer")
    job_recs = recommend_jobs(parsed["skills"])
    ai_feedback = generate_ai_feedback(parsed, raw_text, "Full Stack Developer")
    
    return FullAnalysisResponse(
        resume_id=999,
        filename="John_Doe_Resume.pdf",
        raw_text=raw_text,
        parsed_resume=parsed,
        ats_result=ats_result,
        keyword_suggestions=gap_result["keyword_suggestions"],
        skill_gap=gap_result["skill_gap"],
        ai_feedback=ai_feedback,
        job_recommendations=job_recs,
        created_at=datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M")
    )
