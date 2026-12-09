import logging
import os
import sys

import pytest
from fastapi.testclient import TestClient

BACKEND_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
if BACKEND_DIR not in sys.path:
    sys.path.insert(0, BACKEND_DIR)

from main import app
from jobs_data import get_analyzed_jobs
from nlp_engine import (
    analyze_keywords_and_gaps,
    calculate_ats_score,
    get_learning_resources_for_skill,
    recommend_jobs,
)
from parser import extract_skills, parse_resume, validate_is_resume

logging.basicConfig(level=logging.DEBUG)

client = TestClient(app)

WEB_DEV_RESUME = """
Priya Sharma
priya.sharma@devmail.com | +91 9876543210 | https://linkedin.com/in/priyasharma | https://github.com/priyasharma

SUMMARY
Full Stack Web Developer with 3 years of experience building React, TypeScript, and Node.js applications.

SKILLS
JS, TS, ReactJS, Next.js, NodeJS, Express, HTML5, CSS3, Tailwind CSS, PostgreSQL, MongoDB, Docker, Git, REST API

EXPERIENCE
Senior Frontend & Full Stack Developer - CloudCart (2023 - Present)
- Engineered a React and TypeScript storefront serving 120k+ monthly users, improving checkout speed by 38%.
- Built scalable REST APIs using Node.js, Express, and PostgreSQL, reducing API latency by 42%.
- Containerized microservices with Docker and automated CI/CD deployments via GitHub Actions.

PROJECTS
Realtime Collaboration Board
- Developed a multi-user whiteboard with React, Node.js, and Redis pub/sub.

EDUCATION
B.Tech in Computer Science - NIT Trichy (2022) | CGPA: 8.7/10

CERTIFICATIONS
AWS Certified Cloud Practitioner
"""

DATA_SCIENTIST_RESUME = """
Rohan Verma
rohan.verma@aimail.com | +91 9123456789 | https://linkedin.com/in/rohanverma | https://github.com/rohanverma

SUMMARY
Data Scientist specializing in Machine Learning, NLP, and predictive modeling using Python and PyTorch.

SKILLS
Python, SQL, ML, Deep Learning, NLP, Pandas, NumPy, scikit-learn, PyTorch, TensorFlow, Hugging Face, Matplotlib, Git

EXPERIENCE
Data Scientist - FinSight Analytics (2023 - Present)
- Built fraud detection Machine Learning models using scikit-learn and PyTorch, achieving 94.5% precision.
- Engineered SQL and Pandas ETL pipelines processing 2M+ daily transactions, cutting runtime by 50%.
- Deployed NLP sentiment classifiers with Hugging Face Transformers.

PROJECTS
RAG Document Assistant
- Created an LLM and LangChain Q&A system over financial PDFs.

EDUCATION
M.Tech in Artificial Intelligence - IIIT Hyderabad (2023) | CGPA: 9.1/10
"""

FRESHER_RESUME = """
NAVEEN RAGUL R
9445773338 | naveenragul181@gmail.com

SUMMARY
B.E. Computer Science and Engineering student with a CGPA of 7.4/10, interested in AI, machine learning, natural language processing, and software development.

SKILL SUMMARY
Programming Languages: Python, Java, C
AI / Machine Learning: Machine Learning, NLP
Libraries: Pandas, NumPy, OpenCV, MediaPipe
Web Technologies: HTML, CSS, JavaScript
Frameworks / Tools: Streamlit, Flask, SQLite, Git, Speech Recognition, Text-to-Speech (TTS), Pyttsx3

PROJECTS
AI Resume Analyzer & Job Matcher
- Developed a system to analyze resumes and extract candidate details using Python, Machine Learning, NLP, Streamlit, Pandas.
JARVIS Personal AI Assistant
- Developed a personal AI assistant for voice-based tasks using Speech Recognition and Pyttsx3.
Gesture-Based AR Drawing
- Implemented hand tracking with OpenCV, MediaPipe, and NumPy.
Distributed URL Shortener
- Built a URL shortener web app with Flask, HTML, CSS, JavaScript, SQLite, and Git.

EDUCATION
B.E. Computer Science and Engineering - Government College of Engineering, Erode, Anna University (Expected 2028)
CGPA: 7.4/10
"""


def test_word_boundary_skill_extraction():
    # "Java" must NOT match "JavaScript", "C" must NOT match "CSS" or "CI/CD"
    skills_js_only = extract_skills("Proficient in JavaScript, CSS, and CI/CD pipelines.")
    assert "JavaScript" in skills_js_only
    assert "CSS" in skills_js_only
    assert "CI/CD" in skills_js_only
    assert "Java" not in skills_js_only
    assert "C" not in skills_js_only

    # Alias normalization
    skills_aliases = extract_skills("Experience with JS, nodejs, reactjs, ML, postgres, k8s.")
    for expected in ["JavaScript", "Node.js", "React", "Machine Learning", "PostgreSQL", "Kubernetes"]:
        assert expected in skills_aliases


def test_section_parsing_no_mixing():
    parsed = parse_resume(FRESHER_RESUME)
    sections = parsed["sections"]
    assert "Python" in sections["skills"]
    assert "AI Resume Analyzer" in sections["projects"]
    assert "Anna University" in sections["education"]
    # Sections should not bleed into each other
    assert "Anna University" not in sections["projects"]
    assert "AI Resume Analyzer" not in sections["education"]


def test_job_catalog_has_20_plus_varied_jobs():
    jobs = get_analyzed_jobs()
    assert len(jobs) >= 20
    domains = {j["domain"] for j in jobs}
    assert {"software", "data_ai", "cloud_devops", "healthcare", "civil"}.issubset(domains)


def test_ats_scores_differ_and_are_sensible():
    p_web = parse_resume(WEB_DEV_RESUME)
    p_ds = parse_resume(DATA_SCIENTIST_RESUME)
    p_fresher = parse_resume(FRESHER_RESUME)

    ats_web_for_fs = calculate_ats_score(p_web, WEB_DEV_RESUME, "Full Stack Developer")
    ats_ds_for_fs = calculate_ats_score(p_ds, DATA_SCIENTIST_RESUME, "Full Stack Developer")
    ats_fresher_for_fs = calculate_ats_score(p_fresher, FRESHER_RESUME, "Full Stack Developer")

    # Web dev should score noticeably higher than DS or fresher for Full Stack Developer
    assert ats_web_for_fs["ats_score"] > ats_ds_for_fs["ats_score"]
    assert ats_web_for_fs["ats_score"] > ats_fresher_for_fs["ats_score"]
    # Different resumes must produce distinct scores
    assert len({ats_web_for_fs["ats_score"], ats_ds_for_fs["ats_score"], ats_fresher_for_fs["ats_score"]}) == 3


def test_job_matching_ranking_and_domain_filtering():
    p_web = parse_resume(WEB_DEV_RESUME)
    web_matches = recommend_jobs(p_web["skills"], p_web, WEB_DEV_RESUME)
    assert len(web_matches) > 0
    top_web_titles = [j["job_title"] for j in web_matches[:3]]
    assert any(t in top_web_titles for t in ["Full Stack Developer", "Frontend Developer"])
    # Unrelated domains must be filtered out
    all_web_titles = {j["job_title"] for j in web_matches}
    assert "Registered Nurse" not in all_web_titles
    assert "Structural Engineer" not in all_web_titles

    p_ds = parse_resume(DATA_SCIENTIST_RESUME)
    ds_matches = recommend_jobs(p_ds["skills"], p_ds, DATA_SCIENTIST_RESUME)
    assert len(ds_matches) > 0
    top_ds_titles = [j["job_title"] for j in ds_matches[:3]]
    assert any(t in top_ds_titles for t in ["Data Scientist", "Machine Learning Engineer", "AI / NLP Engineer"])
    assert "Registered Nurse" not in {j["job_title"] for j in ds_matches}

    p_fresher = parse_resume(FRESHER_RESUME)
    fresher_matches = recommend_jobs(p_fresher["skills"], p_fresher, FRESHER_RESUME)
    assert len(fresher_matches) > 0
    assert "Registered Nurse" not in {j["job_title"] for j in fresher_matches}


def test_every_missing_skill_has_learning_resources():
    p_fresher = parse_resume(FRESHER_RESUME)
    matches = recommend_jobs(p_fresher["skills"], p_fresher, FRESHER_RESUME)
    gap = analyze_keywords_and_gaps(p_fresher["skills"], "Full Stack Developer", matches, p_fresher, FRESHER_RESUME)
    skills_to_improve = gap["skill_gap"]["skills_to_improve"]
    assert len(skills_to_improve) > 0
    for item in skills_to_improve:
        resources = item["resources"]
        assert len(resources) >= 1, f"Missing learning resources for {item['skill']}"
        assert all(r["url"].startswith("https://") for r in resources)
    # Also test fallback for an unknown niche skill
    fallback = get_learning_resources_for_skill("ZigLang")
    assert len(fallback) >= 2 and any(r["cost"] == "free" for r in fallback)


def test_error_handling_api_endpoints():
    # Empty file
    resp_empty = client.post("/api/upload", files={"file": ("empty.txt", b"", "text/plain")}, data={"target_role": "Full Stack Developer"})
    assert resp_empty.status_code == 400

    # Unsupported format
    resp_bad_ext = client.post("/api/upload", files={"file": ("malware.exe", b"MZ...", "application/octet-stream")}, data={"target_role": "Full Stack Developer"})
    assert resp_bad_ext.status_code == 400

    # Non-resume text
    ok, msg = validate_is_resume("Hello world, this is a grocery list: apples, bananas, milk.")
    assert ok is False
    assert "not recognized as a resume" in msg.lower()

    # Valid upload via API
    resp_ok = client.post(
        "/api/upload",
        files={"file": ("fresher.txt", FRESHER_RESUME.encode("utf-8"), "text/plain")},
        data={"target_role": "Full Stack Developer"},
    )
    assert resp_ok.status_code == 200
    data = resp_ok.json()
    assert data["ats_result"]["ats_score"] > 0
    assert len(data["job_recommendations"]) > 0
    assert len(data["skill_gap"]["skills_to_improve"]) > 0
