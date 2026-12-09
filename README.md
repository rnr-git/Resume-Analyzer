# AI Resume Analyzer & Job Matcher

An end-to-end AI-powered **Resume Analyzer & Job Matcher** that parses PDF, DOCX, and scanned resumes, calculates an explainable **100-point ATS score**, ranks relevant roles using **semantic embeddings (`all-MiniLM-L6-v2`) + weighted skill overlap**, and recommends **prioritized learning resources** for every missing skill.

---

## Features

- **Multi-Format Resume Extraction (`backend/parser.py`)**
  - PDF extraction via **PyMuPDF** with column-aware reading order, **pdfplumber** fallback, and **pytesseract** OCR fallback for scanned PDFs/images.
  - DOCX extraction including tables via **python-docx**.
  - Clean section parsing (`Summary`, `Skills`, `Experience`, `Projects`, `Education`, `Certifications`) and word-boundary skill normalization using `backend/skills.json`.
- **Explainable 100-Point ATS Score (`backend/nlp_engine.py`)**
  - **Skills Match (40 pts):** Weighted 2× for must-have skills and 1× for nice-to-have skills.
  - **Experience & Project Relevance (20 pts):** Semantic similarity against target job responsibilities.
  - **Section Completeness (15 pts):** Verifies core and supporting resume sections.
  - **Contact Info & Links (10 pts):** Email, phone, LinkedIn, and GitHub/portfolio detection.
  - **Formatting & Readability (15 pts):** Word count, bullet usage, action verbs, and measurable metrics.
- **Semantic Job Matching (`backend/jobs_data.py`, `backend/nlp_engine.py`)**
  - Uses `sentence-transformers` (`all-MiniLM-L6-v2`) with overlapping text chunking and cached job embeddings.
  - Scores roles using `60%` semantic similarity + `40%` weighted skill overlap, filters out unrelated domains, and explains every match.
  - Interactive **Job Detail Modal** showing role scope, salary ranges, hiring company tiers, and interview rounds.
- **Skill Gap Analysis & Learning Resources (`backend/learning_resources.json`)**
  - Ranks missing skills by importance (`High` / `Medium` / `Low`) and frequency across matched jobs.
  - Provides 2–3 curated learning links per skill (official docs, freeCodeCamp, MDN, Kaggle Learn, Roadmap.sh, Coursera, Udemy, YouTube) with `free`/`paid` tags.
- **Tips & Bullet Point Optimizer**
  - Before/After bullet transformations, one-click **Copy All**, and an interactive **ATS Power Action Verbs** bank.
- **Dark Soft Neumorphic UI**
  - Built with React, Vite, Tailwind CSS, Framer Motion, and Lucide icons.

---

## Tech Stack

- **Backend:** FastAPI, Uvicorn, SQLAlchemy, Pydantic, PyMuPDF (`fitz`), pdfplumber, python-docx, pytesseract, sentence-transformers (`all-MiniLM-L6-v2`), scikit-learn, NumPy
- **Frontend:** React 19, Vite 8, Tailwind CSS, Framer Motion, Axios, Lucide React

---

## Project Structure

```text
resume analyzer & job matcher/
├── backend/
│   ├── main.py                  # FastAPI entry point & CORS config
│   ├── database.py              # SQLite / SQLAlchemy setup
│   ├── models.py                # ORM models (ResumeUpload, AnalysisResult)
│   ├── schemas.py               # Pydantic response schemas
│   ├── parser.py                # PDF/DOCX/OCR extraction, sections & skill normalization
│   ├── nlp_engine.py            # 100-pt ATS scoring, semantic matcher & skill gaps
│   ├── jobs_data.py             # 24+ varied job descriptions & JD analyzer
│   ├── skills.json              # Categorized skill dictionary & aliases
│   ├── learning_resources.json  # Curated learning platforms & URLs
│   ├── requirements.txt         # Python dependencies
│   ├── routers/
│   │   └── api.py               # /api/upload, /api/sample, /api/history
│   └── tests/
│       └── test_pipeline.py     # End-to-end pytest suite
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js           # Vite dev server & /api proxy
    ├── tailwind.config.js
    └── src/
        ├── App.jsx
        ├── index.css            # Dark Soft Neumorphic CSS variables
        ├── utils/jobDetails.js  # Role scope, salary & hiring company enrichment
        └── components/
            ├── Navbar.jsx
            ├── ResumeUploader.jsx
            ├── ATSDashboard.jsx
            ├── ScoreGauge.jsx
            ├── JobRecommendations.jsx
            ├── JobCard.jsx
            ├── SkillGapAnalysis.jsx
            ├── SkillGapCard.jsx
            ├── AIFeedback.jsx
            └── ui/              # Button, Card, Chip, Input, ProgressBar, Tabs, Alert
```

---

## Getting Started

### 1. Backend Setup

```powershell
cd backend
python -m venv venv
.\venv\Scripts\python.exe -m pip install -r requirements.txt
.\venv\Scripts\python.exe -m uvicorn main:app --host 0.0.0.0 --port 8000 --reload
```

- API base URL: `http://127.0.0.1:8000`
- Swagger UI docs: `http://127.0.0.1:8000/docs`

### 2. Frontend Setup

In a second terminal:

```powershell
cd frontend
npm install
npm run dev -- --host
```

- Local URL: `http://localhost:5173/`
- Vite proxies `/api/*` requests to `http://127.0.0.1:8000`, so you can also open the **Network** URL printed by Vite on your mobile phone over the same Wi-Fi.

---

## Running Tests

Run the backend end-to-end pipeline test suite:

```powershell
.\backend\venv\Scripts\python.exe -m pytest backend\tests\test_pipeline.py -v -s
```

Build the frontend for production:

```powershell
cd frontend
npm run build
```

---

## API Endpoints

| Method | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/upload` | Upload a resume (`file`) and `target_role` for full ATS, job match, and gap analysis |
| `GET` | `/api/sample` | Returns a full analysis using a built-in sample resume |
| `GET` | `/api/history` | Lists recent saved resume analyses |
