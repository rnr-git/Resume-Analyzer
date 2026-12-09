import datetime
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session
from typing import List

from database import get_db
from models import ResumeUpload, AnalysisResult
from schemas import FullAnalysisResponse, HistoryItem
from parser import (
    extract_text_from_pdf,
    extract_text_from_docx,
    extract_text_from_image,
    parse_resume,
    validate_is_resume,
)
from nlp_engine import (
    calculate_ats_score,
    analyze_keywords_and_gaps,
    recommend_jobs,
    generate_ai_feedback,
)

router = APIRouter(prefix="/api", tags=["Analysis"])

SUPPORTED_EXTENSIONS = (".pdf", ".docx", ".png", ".jpg", ".jpeg", ".webp", ".txt")


@router.post("/upload", response_model=FullAnalysisResponse)
async def upload_resume(
    file: UploadFile = File(...),
    target_role: str = Form("Full Stack Developer"),
    db: Session = Depends(get_db),
):
    filename = file.filename or "resume.pdf"
    ext = "." + filename.rsplit(".", 1)[-1].lower() if "." in filename else ""
    if ext not in SUPPORTED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail=f"Unsupported file format '{ext or 'unknown'}'. Please upload a PDF, DOCX, TXT, PNG, or JPG resume.",
        )

    content = await file.read()
    if not content:
        raise HTTPException(status_code=400, detail="The uploaded file is empty. Please upload a non-empty resume file.")

    if ext == ".pdf":
        raw_text = extract_text_from_pdf(content)
    elif ext == ".docx":
        raw_text = extract_text_from_docx(content)
    elif ext in (".png", ".jpg", ".jpeg", ".webp"):
        raw_text = extract_text_from_image(content)
        if not raw_text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text could be extracted from this image (Tesseract OCR may not be installed on the server). Please upload a PDF or DOCX resume.",
            )
    else:
        raw_text = content.decode("utf-8", errors="ignore")

    is_valid, validation_msg = validate_is_resume(raw_text)
    if not is_valid:
        raise HTTPException(status_code=400, detail=validation_msg)

    parsed = parse_resume(raw_text)
    ats_result = calculate_ats_score(parsed, raw_text, target_role)
    job_recs = recommend_jobs(parsed["skills"], parsed, raw_text)
    gap_result = analyze_keywords_and_gaps(parsed["skills"], target_role, job_recs, parsed, raw_text)
    ai_feedback = generate_ai_feedback(parsed, raw_text, target_role)

    db_resume = ResumeUpload(
        filename=filename,
        file_type=ext.lstrip("."),
        raw_text=raw_text,
        parsed_json=parsed,
    )
    db.add(db_resume)
    db.commit()
    db.refresh(db_resume)

    db_analysis = AnalysisResult(
        resume_id=db_resume.id,
        ats_score=ats_result["ats_score"],
        score_breakdown=ats_result["score_breakdown"],
        missing_skills=gap_result["skill_gap"]["missing_skills"],
        job_recommendations=job_recs,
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
        created_at=db_resume.created_at.strftime("%Y-%m-%d %H:%M"),
    )


@router.get("/history", response_model=List[HistoryItem])
def get_history(db: Session = Depends(get_db)):
    results = db.query(AnalysisResult).order_by(AnalysisResult.created_at.desc()).limit(15).all()
    history = []
    for res in results:
        resume = res.resume
        history.append(
            HistoryItem(
                id=res.id,
                filename=resume.filename if resume else "resume.pdf",
                ats_score=res.ats_score,
                created_at=res.created_at.strftime("%b %d, %Y"),
                score_breakdown=res.score_breakdown,
            )
        )
    return history


@router.get("/sample", response_model=FullAnalysisResponse)
def get_sample_analysis():
    raw_text = """Alex Smith
alex.smith@example.com | +1 555-382-9102 | https://linkedin.com/in/alexsmith | https://github.com/alexsmith
SUMMARY
Full Stack Developer with 2+ years building scalable React and Node.js web applications.
SKILLS
Python, JavaScript, TypeScript, React, Node.js, Express, HTML, CSS, SQL, PostgreSQL, Git, Tailwind CSS
EXPERIENCE
Software Developer - Acme Web Solutions (2024 - Present)
- Developed responsive React and TypeScript interfaces, improving page load speed by 30%.
- Built REST APIs with Node.js, Express, and PostgreSQL handling 50k+ daily requests.
PROJECTS
E-Commerce Platform - Built full-stack storefront with React, Node.js, and SQL.
Task Management App - Implemented real-time Kanban board with WebSockets.
EDUCATION
B.Tech in Computer Science - State University (2024) | CGPA: 8.4/10"""

    target_role = "Full Stack Developer"
    parsed = parse_resume(raw_text)
    ats_result = calculate_ats_score(parsed, raw_text, target_role)
    job_recs = recommend_jobs(parsed["skills"], parsed, raw_text)
    gap_result = analyze_keywords_and_gaps(parsed["skills"], target_role, job_recs, parsed, raw_text)
    ai_feedback = generate_ai_feedback(parsed, raw_text, target_role)

    return FullAnalysisResponse(
        resume_id=999,
        filename="Alex_Smith_Resume.pdf",
        raw_text=raw_text,
        parsed_resume=parsed,
        ats_result=ats_result,
        keyword_suggestions=gap_result["keyword_suggestions"],
        skill_gap=gap_result["skill_gap"],
        ai_feedback=ai_feedback,
        job_recommendations=job_recs,
        created_at=datetime.datetime.utcnow().strftime("%Y-%m-%d %H:%M"),
    )
