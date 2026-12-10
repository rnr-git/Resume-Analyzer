import json
import logging
import math
import os
import re
from collections import Counter
from typing import Any, Dict, List, Optional, Tuple
from urllib.parse import quote_plus

try:
    import numpy as np
except ImportError:
    np = None

try:
    from sklearn.feature_extraction.text import TfidfVectorizer
    from sklearn.metrics.pairwise import cosine_similarity
except ImportError:
    TfidfVectorizer = None
    cosine_similarity = None

from jobs_data import get_analyzed_jobs
from parser import SKILL_TO_CATEGORY

logger = logging.getLogger("resume_analyzer.nlp")
if not logger.handlers:
    handler = logging.StreamHandler()
    handler.setFormatter(logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s"))
    logger.addHandler(handler)
logger.setLevel(logging.DEBUG)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
RESOURCES_JSON_PATH = os.path.join(BASE_DIR, "learning_resources.json")

with open(RESOURCES_JSON_PATH, "r", encoding="utf-8") as _f:
    LEARNING_RESOURCES: Dict[str, List[Dict[str, str]]] = json.load(_f)

# Lazy-loaded SentenceTransformer & cached job embeddings
_EMBED_MODEL = None
_EMBED_MODEL_LOAD_TRIED = False
_JOB_EMBEDDINGS_CACHE: Dict[str, Any] = {}


def _get_embed_model():
    global _EMBED_MODEL, _EMBED_MODEL_LOAD_TRIED
    if _EMBED_MODEL_LOAD_TRIED:
        return _EMBED_MODEL
    _EMBED_MODEL_LOAD_TRIED = True
    try:
        from sentence_transformers import SentenceTransformer
        _EMBED_MODEL = SentenceTransformer("all-MiniLM-L6-v2")
        logger.info("Loaded sentence-transformers model: all-MiniLM-L6-v2")
    except Exception as e:
        logger.warning("Could not load sentence-transformers (using TF-IDF fallback): %s", e)
        _EMBED_MODEL = None
    return _EMBED_MODEL


def _chunk_text(text: str, max_words: int = 160, overlap: int = 30) -> List[str]:
    """Split long text into overlapping word chunks so nothing is truncated by transformer max length."""
    words = text.split()
    if not words:
        return [""]
    if len(words) <= max_words:
        return [text]
    chunks: List[str] = []
    step = max(1, max_words - overlap)
    for i in range(0, len(words), step):
        chunk = " ".join(words[i : i + max_words])
        chunks.append(chunk)
        if i + max_words >= len(words):
            break
    return chunks


def _pure_python_cosine_sim(text_a: str, text_b: str) -> float:
    """Lightweight pure-Python TF-weighted cosine similarity for serverless environments."""
    tokens_a = re.findall(r"[a-z0-9+#.]{2,}", text_a.lower())
    tokens_b = re.findall(r"[a-z0-9+#.]{2,}", text_b.lower())
    if not tokens_a or not tokens_b:
        return 0.0
    counts_a = Counter(tokens_a)
    counts_b = Counter(tokens_b)
    common = set(counts_a.keys()) & set(counts_b.keys())
    dot = sum(counts_a[t] * counts_b[t] for t in common)
    norm_a = math.sqrt(sum(v * v for v in counts_a.values()))
    norm_b = math.sqrt(sum(v * v for v in counts_b.values()))
    if norm_a == 0 or norm_b == 0:
        return 0.0
    return max(0.0, min(1.0, dot / (norm_a * norm_b)))


def _compute_semantic_similarity(resume_chunks: List[str], job_text: str, job_key: str) -> float:
    """
    Compute semantic similarity in [0.0, 1.0] between resume chunks and a job description.
    Caches job embeddings when sentence-transformers is available; falls back to TF-IDF / pure Python cosine similarity.
    """
    model = _get_embed_model()
    if model is not None and np is not None:
        if job_key not in _JOB_EMBEDDINGS_CACHE:
            _JOB_EMBEDDINGS_CACHE[job_key] = model.encode(job_text, normalize_embeddings=True)
        job_emb = _JOB_EMBEDDINGS_CACHE[job_key]
        chunk_embs = model.encode(resume_chunks, normalize_embeddings=True)
        sims = [float(np.dot(c_emb, job_emb)) for c_emb in chunk_embs]
        # Blend max chunk similarity (70%) and mean chunk similarity (30%) for robust long-doc scoring
        sims_sorted = sorted(sims, reverse=True)
        top_sim = sims_sorted[0]
        avg_sim = float(np.mean(sims_sorted[:3]))
        raw_sim = 0.7 * top_sim + 0.3 * avg_sim
        return max(0.0, min(1.0, raw_sim))

    combined_resume = " ".join(resume_chunks)
    if TfidfVectorizer is not None and cosine_similarity is not None:
        vec = TfidfVectorizer(stop_words="english")
        try:
            mat = vec.fit_transform([combined_resume, job_text])
            sim = float(cosine_similarity(mat[0:1], mat[1:2])[0][0])
            return max(0.0, min(1.0, sim))
        except Exception:
            pass

    return _pure_python_cosine_sim(combined_resume, job_text)


def _weighted_skill_overlap(user_skills: List[str], must_have: List[str], nice_to_have: List[str]) -> Tuple[float, List[str], List[str]]:
    """
    Compute weighted skill overlap in [0.0, 1.0] where must-have skills have weight 2.0
    and nice-to-have skills have weight 1.0.
    Returns (overlap_ratio, matched_skills, missing_skills_sorted_by_importance).
    """
    user_set = {s.lower() for s in user_skills}
    total_weight = 0.0
    matched_weight = 0.0
    matched: List[str] = []
    missing_must: List[str] = []
    missing_nice: List[str] = []

    for s in must_have:
        total_weight += 2.0
        if s.lower() in user_set:
            matched_weight += 2.0
            matched.append(s)
        else:
            missing_must.append(s)

    for s in nice_to_have:
        total_weight += 1.0
        if s.lower() in user_set:
            matched_weight += 1.0
            matched.append(s)
        else:
            missing_nice.append(s)

    if total_weight == 0:
        return 0.0, [], []

    ratio = matched_weight / total_weight
    return ratio, matched, missing_must + missing_nice


def _find_target_job(target_role: str) -> Dict[str, Any]:
    jobs = get_analyzed_jobs()
    role_l = (target_role or "Full Stack Developer").strip().lower()
    for j in jobs:
        if j["job_title"].lower() == role_l:
            return j
    for j in jobs:
        if role_l in j["job_title"].lower() or j["job_title"].lower() in role_l:
            return j
    # Default fallback to Full Stack Developer if custom role string
    return jobs[0]


def calculate_ats_score(parsed: Dict[str, Any], raw_text: str, target_role: str = "Full Stack Developer") -> Dict[str, Any]:
    """
    Accurate, explainable 100-point ATS score:
    - Skills match (must-have weighted 2x vs nice-to-have 1x): 40 pts
    - Experience & projects relevance to the job: 20 pts
    - Section completeness: 15 pts
    - Contact info and links (email, phone, LinkedIn, GitHub): 10 pts
    - Formatting and readability (length, bullets, action verbs, measurable results): 15 pts
    """
    user_skills = parsed.get("skills", [])
    sections = parsed.get("sections", {})
    links = parsed.get("links", {})
    target_job = _find_target_job(target_role)

    # 1. Skills match (max 40)
    overlap_ratio, matched_kw, missing_kw = _weighted_skill_overlap(
        user_skills, target_job["must_have_skills"], target_job["nice_to_have_skills"]
    )
    skills_score = round(overlap_ratio * 40.0, 1)

    # 2. Experience & projects relevance to the job (max 20)
    exp_proj_text = " ".join([
        sections.get("experience", ""),
        sections.get("projects", ""),
        sections.get("summary", ""),
    ]).strip()
    if not exp_proj_text:
        exp_proj_text = parsed.get("experience", "") + " " + " ".join(parsed.get("projects", []))

    if len(exp_proj_text.strip()) < 25:
        relevance_score = 2.0
    else:
        chunks = _chunk_text(exp_proj_text)
        job_text = f"{target_job['job_title']} {target_job['description']}"
        sim = _compute_semantic_similarity(chunks, job_text, f"ats::{target_job['job_title']}")
        if _get_embed_model() is not None:
            scaled_sim = max(0.0, min(1.0, (sim - 0.12) / 0.60))
        else:
            scaled_sim = max(0.0, min(1.0, sim / 0.40))
        depth_bonus = min(4.0, len(parsed.get("projects", [])) * 1.0 + (2.0 if len(sections.get("experience", "")) > 80 else 0.0))
        relevance_score = round(min(20.0, scaled_sim * 16.0 + depth_bonus), 1)

    # 3. Section completeness (max 15)
    core_sections = ["skills", "experience", "projects", "education"]
    optional_sections = ["summary", "certifications"]
    core_present = sum(1 for s in core_sections if len(sections.get(s, "").strip()) > 10)
    opt_present = sum(1 for s in optional_sections if len(sections.get(s, "").strip()) > 10)
    section_score = round(min(15.0, core_present * 3.0 + opt_present * 1.5), 1)

    # 4. Contact info & links (max 10)
    contact_score = 0.0
    if parsed.get("email") and parsed.get("email") != "Not Specified":
        contact_score += 3.5
    if parsed.get("phone") and parsed.get("phone") != "Not Specified":
        contact_score += 2.5
    if links.get("linkedin"):
        contact_score += 2.0
    if links.get("github") or links.get("portfolio"):
        contact_score += 2.0
    contact_score = round(min(10.0, contact_score), 1)

    # 5. Formatting & readability (max 15)
    word_count = len(raw_text.split())
    bullet_count = sum(1 for line in raw_text.splitlines() if line.strip().startswith("-"))
    action_verbs = [
        "developed", "implemented", "designed", "built", "optimized", "managed",
        "created", "led", "reduced", "improved", "achieved", "architected",
        "engineered", "deployed", "automated", "integrated", "analyzed", "launched",
    ]
    found_verbs = sum(1 for v in action_verbs if re.search(r"\b" + v + r"\b", raw_text.lower()))
    metrics_matches = re.findall(r"\b\d+(?:\.\d+)?%|\$\d+|\b\d+\+\s*(?:users|requests|projects|clients|ms|x)\b|\bcgpa\s*:\s*\d", raw_text.lower())

    length_pts = 4.0 if 180 <= word_count <= 950 else (2.5 if word_count >= 90 else 1.0)
    bullet_pts = min(4.0, bullet_count * 0.6)
    verb_pts = min(4.0, found_verbs * 0.8)
    metric_pts = min(3.0, len(metrics_matches) * 1.0)
    formatting_score = round(min(15.0, length_pts + bullet_pts + verb_pts + metric_pts), 1)

    total_score = round(min(100.0, skills_score + relevance_score + section_score + contact_score + formatting_score), 1)

    logger.debug(
        "ATS SCORE (%s): total=%.1f [skills=%.1f/40, rel=%.1f/20, sec=%.1f/15, contact=%.1f/10, fmt=%.1f/15]",
        target_role, total_score, skills_score, relevance_score, section_score, contact_score, formatting_score,
    )

    return {
        "ats_score": total_score,
        "score_breakdown": {
            "skills_match": skills_score,
            "experience_relevance": relevance_score,
            "section_completeness": section_score,
            "contact_links": contact_score,
            "formatting_readability": formatting_score,
        },
        "matched_keywords": matched_kw,
        "missing_keywords": missing_kw,
    }


def get_learning_resources_for_skill(skill: str) -> List[Dict[str, str]]:
    """Return 2-3 verified resources for a skill, or stable platform search URLs if not in JSON."""
    if skill in LEARNING_RESOURCES:
        return LEARNING_RESOURCES[skill][:3]
    for k, v in LEARNING_RESOURCES.items():
        if k.lower() == skill.lower():
            return v[:3]

    q = quote_plus(skill)
    return [
        {
            "platform": "YouTube",
            "title": f"{skill} Full Course & Tutorials",
            "url": f"https://www.youtube.com/results?search_query={q}+full+course",
            "type": "video",
            "cost": "free",
        },
        {
            "platform": "Coursera",
            "title": f"{skill} Courses & Specializations",
            "url": f"https://www.coursera.org/search?query={q}",
            "type": "course",
            "cost": "paid",
        },
        {
            "platform": "Udemy",
            "title": f"{skill} Practical Courses",
            "url": f"https://www.udemy.com/courses/search/?q={q}",
            "type": "course",
            "cost": "paid",
        },
    ]


def _estimate_learning_time(skill: str) -> str:
    cat = SKILL_TO_CATEGORY.get(skill, "tools")
    if cat in ("languages", "ai_ml"):
        return "3-5 weeks (core syntax + 1 mini project)"
    if cat in ("frameworks", "cloud", "devops"):
        return "2-4 weeks (docs + hands-on deployment)"
    if cat in ("databases",):
        return "1-3 weeks (schema design & queries)"
    return "1-2 weeks (guided practice)"


def _why_skill_matters(skill: str, job_title: str = "") -> str:
    cat = SKILL_TO_CATEGORY.get(skill, "tools")
    role_ctx = f" for {job_title}" if job_title else ""
    reasons = {
        "languages": f"Core programming language required{role_ctx} to implement production features and pass technical coding screens.",
        "frameworks": f"Standard application framework{role_ctx} used to ship maintainable APIs and UI components rapidly.",
        "databases": f"Essential data persistence skill{role_ctx} for designing reliable schemas and optimizing query latency.",
        "cloud": f"Key cloud platform competency{role_ctx} for deploying, scaling, and securing modern workloads.",
        "devops": f"Critical delivery & reliability skill{role_ctx} for containerization, CI/CD automation, and production uptime.",
        "ai_ml": f"High-impact AI/data skill{role_ctx} for model training, feature engineering, and intelligent automation.",
        "tools": f"Industry-standard engineering tool{role_ctx} expected in daily collaborative workflows and testing.",
        "soft_skills": f"Essential collaboration competency{role_ctx} evaluated in behavioral and system-design interviews.",
    }
    return reasons.get(cat, f"Frequently requested competency{role_ctx} in recruiter job descriptions.")


def recommend_jobs(user_skills: List[str], parsed: Optional[Dict[str, Any]] = None, raw_text: str = "") -> List[Dict[str, Any]]:
    """
    Semantic + Weighted Skill Overlap job matcher:
    - Uses sentence-transformers (all-MiniLM-L6-v2) with chunking and cached job embeddings
    - Final match % = 60% semantic similarity + 40% weighted skill overlap
    - Filters out irrelevant domains and low-confidence matches
    """
    jobs = get_analyzed_jobs()
    sections = (parsed or {}).get("sections", {})
    resume_for_embed = "\n".join(filter(None, [
        "Skills: " + ", ".join(user_skills),
        sections.get("summary", ""),
        sections.get("experience", ""),
        sections.get("projects", ""),
    ])).strip() or raw_text or ", ".join(user_skills)

    resume_chunks = _chunk_text(resume_for_embed)
    recommendations: List[Dict[str, Any]] = []

    for job in jobs:
        job_text = f"{job['job_title']} ({job['domain']}). {job['description']}"
        sem_sim = _compute_semantic_similarity(resume_chunks, job_text, f"job::{job['job_title']}")
        skill_ratio, matched_skills, missing_skills = _weighted_skill_overlap(
            user_skills, job["must_have_skills"], job["nice_to_have_skills"]
        )

        # Normalize semantic similarity: MiniLM [0.15, 0.78] vs lightweight TF/TF-IDF [0.05, 0.45]
        if _get_embed_model() is not None:
            sem_norm = max(0.0, min(1.0, (sem_sim - 0.15) / 0.63))
            final_pct = round((0.60 * sem_norm + 0.40 * skill_ratio) * 100.0, 1)
        else:
            sem_norm = max(0.0, min(1.0, sem_sim / 0.42))
            final_pct = round((0.40 * sem_norm + 0.60 * skill_ratio) * 100.0, 1)

        # Domain & relevance filtering:
        # Reject unrelated domains with zero skill overlap or below minimum threshold (32%)
        if skill_ratio == 0.0 and sem_norm < 0.45:
            continue
        if job["domain"] in ("healthcare", "civil", "mechanical") and skill_ratio < 0.25:
            continue
        if final_pct < 32.0:
            continue

        top_matched = ", ".join(matched_skills[:4]) if matched_skills else "general background"
        missing_preview = ", ".join(missing_skills[:3])
        reason = f"Strong alignment via {top_matched} ({round(sem_norm * 100)}% semantic fit, {round(skill_ratio * 100)}% weighted skill match)."
        if missing_preview:
            reason += f" Key gaps: {missing_preview}."

        recommendations.append({
            "job_title": job["job_title"],
            "domain": job["domain"],
            "experience_level": job["experience_level"],
            "match_percentage": final_pct,
            "semantic_score": round(sem_norm * 100.0, 1),
            "skill_score": round(skill_ratio * 100.0, 1),
            "required_skills": job["all_skills"],
            "must_have_skills": job["must_have_skills"],
            "nice_to_have_skills": job["nice_to_have_skills"],
            "matched_skills": matched_skills,
            "missing_skills": missing_skills,
            "match_reason": reason,
            "description": job["description"],
        })

    recommendations.sort(key=lambda x: x["match_percentage"], reverse=True)
    logger.debug("JOB MATCHES (%d passed threshold): %s", len(recommendations), [(r["job_title"], r["match_percentage"]) for r in recommendations[:5]])
    return recommendations


def generate_resume_tips(parsed: Dict[str, Any], raw_text: str, missing_keywords: List[str]) -> List[str]:
    tips: List[str] = []
    sections = parsed.get("sections", {})
    links = parsed.get("links", {})

    missing_secs = [s.title() for s in ["summary", "skills", "experience", "projects", "education", "certifications"] if not sections.get(s)]
    if missing_secs:
        tips.append(f"Add dedicated {', '.join(missing_secs)} section(s) so ATS parsers can categorize your background cleanly.")

    if not links.get("linkedin") or not links.get("github"):
        missing_l = [l for l, k in [("LinkedIn", "linkedin"), ("GitHub", "github")] if not links.get(k)]
        tips.append(f"Include clickable {' and '.join(missing_l)} profile URLs in your header.")

    metrics_matches = re.findall(r"\b\d+(?:\.\d+)?%|\$\d+|\b\d+\+\b", raw_text)
    if len(metrics_matches) < 2:
        tips.append("Add measurable results to your project and experience bullets (e.g. 'reduced latency by 35%', 'handled 10k+ requests/day').")

    weak_phrases = ["worked on", "responsible for", "helped with", "assisted in"]
    if any(wp in raw_text.lower() for wp in weak_phrases):
        tips.append("Replace passive phrases like 'Worked on' or 'Responsible for' with strong action verbs (Architected, Engineered, Optimized).")

    if missing_keywords:
        tips.append(f"Incorporate missing role keywords naturally into your projects or skills: {', '.join(missing_keywords[:5])}.")

    if not tips:
        tips.append("Great structure! Keep tailoring your top summary and project bullets to each specific job description.")
    return tips


def analyze_keywords_and_gaps(
    user_skills: List[str],
    target_role: str = "Full Stack Developer",
    matched_jobs: Optional[List[Dict[str, Any]]] = None,
    parsed: Optional[Dict[str, Any]] = None,
    raw_text: str = "",
) -> Dict[str, Any]:
    target_job = _find_target_job(target_role)
    _, matched, missing = _weighted_skill_overlap(
        user_skills, target_job["must_have_skills"], target_job["nice_to_have_skills"]
    )

    # Aggregate frequency of missing skills across all matched jobs
    freq_counter: Counter = Counter()
    must_set_global = set(target_job["must_have_skills"])
    for job in (matched_jobs or []):
        for ms in job.get("missing_skills", []):
            freq_counter[ms] += 1
        for mh in job.get("must_have_skills", []):
            must_set_global.add(mh)

    # Ensure target role missing skills are always included
    for ms in missing:
        if ms not in freq_counter:
            freq_counter[ms] = 1

    skills_to_improve: List[Dict[str, Any]] = []
    seen = set()
    # Order: target role missing skills first, then top frequent skills across matched jobs
    ordered_skills = list(missing) + [s for s, _ in freq_counter.most_common() if s not in missing]

    for skill in ordered_skills:
        if skill in seen:
            continue
        seen.add(skill)
        is_must = skill in target_job["must_have_skills"]
        freq = freq_counter.get(skill, 1)
        priority = "High" if (is_must or freq >= 3) else ("Medium" if freq == 2 or skill in target_job["nice_to_have_skills"] else "Low")
        skills_to_improve.append({
            "skill": skill,
            "priority": priority,
            "frequency": freq,
            "why_it_matters": _why_skill_matters(skill, target_role),
            "estimated_time": _estimate_learning_time(skill),
            "resources": get_learning_resources_for_skill(skill),
        })

    resume_tips = generate_resume_tips(parsed or {"sections": {}, "links": {}}, raw_text, missing)

    # Build 5-week roadmap using top missing skills
    roadmap_skills = [s["skill"] for s in skills_to_improve[:5]] or ["System Design", "Docker", "CI/CD", "Cloud", "Testing"]
    roadmap = []
    for idx, sk in enumerate(roadmap_skills[:5]):
        roadmap.append({
            "week": idx + 1,
            "topic": f"Master {sk}",
            "description": f"Focus on {sk} fundamentals, real-world patterns, and building a portfolio-ready module for {target_role}.",
            "practice_project": f"Build and deploy a mini project demonstrating {sk} in production.",
            "checklists": [
                f"Complete core {sk} documentation or guided course",
                f"Build a hands-on feature using {sk}",
                f"Add {sk} project metrics to your resume",
            ],
        })

    logger.debug("SKILL GAPS (%s): missing=%s, top_to_learn=%s", target_role, missing, [s["skill"] for s in skills_to_improve[:5]])

    return {
        "keyword_suggestions": {
            "job_role": target_job["job_title"],
            "required_skills": target_job["all_skills"],
            "resume_contains": matched,
            "missing_skills": missing,
        },
        "skill_gap": {
            "current_skills": user_skills,
            "target_job": target_job["job_title"],
            "missing_skills": missing,
            "skills_to_improve": skills_to_improve[:12],
            "resume_tips": resume_tips,
            "learning_roadmap": roadmap,
            "recommended_ides": [],
            "project_ideas": [],
        },
    }


def generate_ai_feedback(parsed: Dict[str, Any], raw_text: str, target_role: str = "Full Stack Developer") -> List[Dict[str, Any]]:
    candidate_lines: List[str] = []
    for proj in parsed.get("projects", []):
        clean_proj = proj.strip("- •*").strip()
        if len(clean_proj.split()) >= 4 and clean_proj not in candidate_lines:
            candidate_lines.append(clean_proj)

    for line in parsed.get("experience", "").split("\n"):
        clean = line.strip("- •*").strip()
        if len(clean.split()) >= 5 and clean not in candidate_lines:
            candidate_lines.append(clean)

    categories = [
        ("Impact & Quantification", "High", "Architected and delivered ", ", improving workflow efficiency by 35%."),
        ("Performance Optimization", "High", "Optimized ", ", reducing average latency by 40% across core services."),
        ("Technical Precision", "Medium", f"Engineered scalable {target_role} module: ", ", achieving 99.9% reliability."),
        ("Code Quality & Delivery", "Medium", "Spearheaded ", ", accelerating release velocity by 25%."),
    ]
    defaults = [
        ("Worked on web application.", "Developed a responsive full-stack web application, improving page load speed by 30%."),
        ("Responsible for database queries.", "Optimized SQL database queries and indexing, cutting response latency by 45%."),
        ("Built ML model.", "Trained and deployed a predictive Machine Learning model achieving 92% accuracy."),
        ("Fixed bugs in code.", "Resolved 40+ production issues and added automated tests, ensuring 99.9% uptime."),
    ]

    feedback_items: List[Dict[str, Any]] = []
    for i in range(4):
        cat_name, impact, prefix, suffix = categories[i]
        if i < len(candidate_lines):
            orig = candidate_lines[i]
            cleaned_orig = re.sub(r"^(worked on|responsible for|helped|assisted in|developed|built)\s+", "", orig, flags=re.IGNORECASE).strip()
            sugg = f"{prefix}{cleaned_orig}{suffix}"
        else:
            orig, sugg = defaults[i]
        feedback_items.append({
            "category": cat_name,
            "original": orig if len(orig) <= 75 else orig[:72] + "...",
            "suggestion": sugg,
            "impact": impact,
        })
    return feedback_items
