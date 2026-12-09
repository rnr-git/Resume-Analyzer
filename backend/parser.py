import io
import json
import logging
import os
import re
from typing import Any, Dict, List, Optional, Tuple

import docx

try:
    import pdfplumber
except ImportError:
    pdfplumber = None

try:
    from pypdf import PdfReader
except ImportError:
    PdfReader = None

from PIL import Image

try:
    import fitz  # PyMuPDF
except ImportError:
    fitz = None

try:
    import pytesseract
except ImportError:
    pytesseract = None

logger = logging.getLogger("resume_analyzer.parser")
if not logger.handlers:
    handler = logging.StreamHandler()
    handler.setFormatter(logging.Formatter("%(asctime)s [%(levelname)s] %(name)s: %(message)s"))
    logger.addHandler(handler)
logger.setLevel(logging.DEBUG)

BASE_DIR = os.path.dirname(os.path.abspath(__file__))
SKILLS_JSON_PATH = os.path.join(BASE_DIR, "skills.json")


def load_skills_dictionary() -> Tuple[Dict[str, Dict[str, List[str]]], Dict[str, str], Dict[str, str]]:
    """
    Load skills.json and return:
    - categorized_skills: {category: {canonical_name: [aliases]}}
    - alias_to_canonical: {lowercase_alias: canonical_name}
    - skill_to_category: {canonical_name: category}
    """
    with open(SKILLS_JSON_PATH, "r", encoding="utf-8") as f:
        data = json.load(f)

    alias_to_canonical: Dict[str, str] = {}
    skill_to_category: Dict[str, str] = {}

    for category, skills_map in data.items():
        for canonical, aliases in skills_map.items():
            skill_to_category[canonical] = category
            alias_to_canonical[canonical.lower()] = canonical
            for alias in aliases:
                alias_to_canonical[alias.lower()] = canonical

    return data, alias_to_canonical, skill_to_category


CATEGORIZED_SKILLS, ALIAS_TO_CANONICAL, SKILL_TO_CATEGORY = load_skills_dictionary()


def _build_skill_patterns() -> List[Tuple[str, re.Pattern]]:
    """
    Compile word-boundary-safe patterns for every alias, sorted longest-first
    so multi-word or longer tokens (e.g. JavaScript, Spring Boot, C++) are matched cleanly.
    """
    patterns: List[Tuple[str, re.Pattern]] = []
    # Sort aliases by length descending
    sorted_aliases = sorted(ALIAS_TO_CANONICAL.keys(), key=len, reverse=True)
    for alias in sorted_aliases:
        canonical = ALIAS_TO_CANONICAL[alias]
        # Special handling for very short / symbol-heavy skills
        escaped = re.escape(alias)
        # Use non-alphanumeric boundaries so "Java" never matches "JavaScript",
        # "C" never matches "CSS"/"CI/CD", "R" never matches "React", "Go" never matches "Google".
        pattern = re.compile(r"(?<![A-Za-z0-9_+#.])" + escaped + r"(?![A-Za-z0-9_+#])", re.IGNORECASE)
        patterns.append((canonical, pattern))
    return patterns


SKILL_PATTERNS = _build_skill_patterns()


def clean_extracted_text(text: str) -> str:
    """
    Clean raw extracted text:
    - Remove junk/control characters and normalize unicode bullets
    - Fix hyphenated line-breaks and broken lines
    - Preserve section breaks and clean bullet structure
    """
    if not text:
        return ""

    # Remove null bytes and non-printable control chars (except \n and \t)
    text = re.sub(r"[\x00-\x08\x0b\x0c\x0e-\x1f\x7f-\x9f]", " ", text)
    # Normalize unicode dashes/spaces
    text = text.replace("\u00a0", " ").replace("\u200b", "").replace("\ufeff", "")
    text = text.replace("\u2013", "-").replace("\u2014", "-").replace("\u2212", "-")
    # Fix hyphenated words split across lines (e.g. "develop-\nment" -> "development")
    text = re.sub(r"([A-Za-z])-\s*\n\s*([A-Za-z])", r"\1\2", text)
    # Normalize bullet symbols at start of lines or inline
    bullet_chars = r"[•·▪‣◦●■□◆◇➢➣➤►]"
    text = re.sub(rf"^\s*{bullet_chars}\s*", "- ", text, flags=re.MULTILINE)
    text = re.sub(rf"\s*{bullet_chars}\s*", " - ", text)

    lines = []
    for raw_line in text.splitlines():
        cleaned = re.sub(r"[ \t]+", " ", raw_line).strip()
        if cleaned:
            lines.append(cleaned)

    # Rejoin broken lines inside paragraphs where a line ends mid-sentence (lowercase/comma)
    # and the next line isn't a bullet or section heading
    merged_lines: List[str] = []
    for line in lines:
        if (
            merged_lines
            and not line.startswith("-")
            and not re.match(r"^[A-Z][A-Z\s/&]{2,}$", line)
            and re.search(r"[,a-z]$", merged_lines[-1])
            and re.match(r"^[a-z(]", line)
            and len(merged_lines[-1]) < 110
        ):
            merged_lines[-1] = merged_lines[-1] + " " + line
        else:
            merged_lines.append(line)

    result = "\n".join(merged_lines)
    return result.strip()


def _extract_pdf_pymupdf_reading_order(file_bytes: bytes) -> str:
    """
    Extract text from PDF using PyMuPDF block coordinates,
    handling single-column and two-column layouts in natural reading order.
    """
    if fitz is None:
        return ""

    pages_text: List[str] = []
    with fitz.open(stream=file_bytes, filetype="pdf") as doc:
        for page in doc:
            page_width = page.rect.width
            blocks = page.get_text("blocks")
            # Filter text blocks (type == 0)
            text_blocks = [b for b in blocks if len(b) >= 5 and b[6] == 0 and str(b[4]).strip()]
            if not text_blocks:
                continue

            # Detect 2-column layout: if significant blocks exist purely on left half and right half
            mid_x = page_width * 0.48
            left_blocks = [b for b in text_blocks if b[2] <= page_width * 0.54]
            right_blocks = [b for b in text_blocks if b[0] >= page_width * 0.46]
            full_width_blocks = [b for b in text_blocks if b[0] < page_width * 0.35 and b[2] > page_width * 0.65]

            is_two_col = len(left_blocks) >= 3 and len(right_blocks) >= 3 and len(full_width_blocks) <= 3

            if is_two_col:
                # Top full-width header blocks first, then left column top-down, then right column top-down
                header_y = max((b[3] for b in full_width_blocks if b[1] < page.rect.height * 0.25), default=0)
                top_blocks = sorted([b for b in text_blocks if b[1] < header_y], key=lambda b: (round(b[1], 1), b[0]))
                rem_left = sorted([b for b in left_blocks if b[1] >= header_y], key=lambda b: (round(b[1], 1), b[0]))
                rem_right = sorted([b for b in right_blocks if b[1] >= header_y and b not in rem_left], key=lambda b: (round(b[1], 1), b[0]))
                ordered = top_blocks + rem_left + rem_right
            else:
                ordered = sorted(text_blocks, key=lambda b: (round(b[1] / 6) * 6, b[0]))

            page_str = "\n".join(str(b[4]).strip() for b in ordered)
            pages_text.append(page_str)

    return "\n\n".join(pages_text)


def _extract_ocr_from_pdf(file_bytes: bytes) -> str:
    """Render PDF pages with PyMuPDF and run pytesseract OCR for scanned PDFs."""
    if fitz is None or pytesseract is None:
        return ""

    ocr_pages: List[str] = []
    try:
        with fitz.open(stream=file_bytes, filetype="pdf") as doc:
            for page in doc:
                pix = page.get_pixmap(dpi=220)
                img = Image.open(io.BytesIO(pix.tobytes("png")))
                page_text = pytesseract.image_to_string(img)
                if page_text and page_text.strip():
                    ocr_pages.append(page_text)
    except Exception as e:
        logger.warning("PDF OCR failed (tesseract may not be installed on PATH): %s", e)
    return "\n".join(ocr_pages)


def extract_text_from_image(file_bytes: bytes) -> str:
    """Run pytesseract OCR on an uploaded image resume."""
    if pytesseract is None:
        return ""
    try:
        img = Image.open(io.BytesIO(file_bytes))
        raw = pytesseract.image_to_string(img)
        cleaned = clean_extracted_text(raw)
        logger.debug("RAW EXTRACTED TEXT (IMAGE OCR):\n%s", cleaned)
        return cleaned
    except Exception as e:
        logger.warning("Image OCR failed: %s", e)
        return ""


def extract_text_from_pdf(file_bytes: bytes) -> str:
    """
    Extract text from PDF:
    1. PyMuPDF reading-order extraction
    2. Fallback to pdfplumber
    3. Fallback to pytesseract OCR for scanned/empty PDFs
    """
    raw_text = ""
    try:
        raw_text = _extract_pdf_pymupdf_reading_order(file_bytes)
    except Exception as e:
        logger.warning("PyMuPDF extraction failed, falling back to pdfplumber: %s", e)

    if len(raw_text.strip()) < 40 and pdfplumber is not None:
        try:
            with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
                pages = [p.extract_text() or "" for p in pdf.pages]
                fallback_text = "\n".join(pages)
                if len(fallback_text.strip()) > len(raw_text.strip()):
                    raw_text = fallback_text
        except Exception as e:
            logger.warning("pdfplumber extraction failed: %s", e)

    if len(raw_text.strip()) < 40 and PdfReader is not None:
        try:
            reader = PdfReader(io.BytesIO(file_bytes))
            pages = [p.extract_text() or "" for p in reader.pages]
            fallback_text = "\n".join(pages)
            if len(fallback_text.strip()) > len(raw_text.strip()):
                raw_text = fallback_text
        except Exception as e:
            logger.warning("pypdf extraction failed: %s", e)

    if len(raw_text.strip()) < 40:
        ocr_text = _extract_ocr_from_pdf(file_bytes)
        if len(ocr_text.strip()) > len(raw_text.strip()):
            raw_text = ocr_text

    cleaned = clean_extracted_text(raw_text)
    logger.debug("RAW EXTRACTED TEXT (PDF, %d chars):\n%s", len(cleaned), cleaned)
    return cleaned


def extract_text_from_docx(file_bytes: bytes) -> str:
    """Extract text from DOCX paragraphs and tables, then clean."""
    parts: List[str] = []
    try:
        doc = docx.Document(io.BytesIO(file_bytes))
        for para in doc.paragraphs:
            if para.text and para.text.strip():
                parts.append(para.text.strip())
        for table in doc.tables:
            for row in table.rows:
                row_cells = [c.text.strip() for c in row.cells if c.text and c.text.strip()]
                if row_cells:
                    parts.append(" | ".join(dict.fromkeys(row_cells)))
    except Exception as e:
        logger.warning("Error extracting DOCX: %s", e)

    cleaned = clean_extracted_text("\n".join(parts))
    logger.debug("RAW EXTRACTED TEXT (DOCX, %d chars):\n%s", len(cleaned), cleaned)
    return cleaned


def extract_email(text: str) -> Optional[str]:
    match = re.search(r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,7}\b", text)
    return match.group(0) if match else None


def extract_phone(text: str) -> Optional[str]:
    phone_pattern = r"(?:(?:\+|00)\d{1,3}[\s.-]?)?(?:\(?\d{1,5}\)?[\s.-]?){1,5}\d{2,5}"
    lines = text.split("\n")
    keywords = ["phone", "mob", "tel", "cell", "contact", "ph:", "m:", "t:", "+91", "+1"]
    priority_lines = [line for idx, line in enumerate(lines) if idx < 25 or any(kw in line.lower() for kw in keywords)]

    for line in priority_lines + lines:
        for match in re.finditer(phone_pattern, line):
            candidate = match.group(0).strip()
            digits = re.sub(r"\D", "", candidate)
            if 10 <= len(digits) <= 15:
                if re.match(r"^(19|20)\d{2}[\s.-]+(19|20)\d{2}", candidate):
                    continue
                return candidate
    return None


def extract_links(text: str) -> Dict[str, Optional[str]]:
    linkedin = re.search(r"(?:https?://)?(?:www\.)?linkedin\.com/in/[A-Za-z0-9_-]+/?", text, re.IGNORECASE)
    github = re.search(r"(?:https?://)?(?:www\.)?github\.com/[A-Za-z0-9_-]+/?", text, re.IGNORECASE)
    portfolio = None
    for m in re.finditer(r"https?://[^\s|]+", text, re.IGNORECASE):
        url = m.group(0).rstrip(".,;)")
        if "linkedin.com" not in url.lower() and "github.com" not in url.lower():
            portfolio = url
            break
    return {
        "linkedin": linkedin.group(0) if linkedin else None,
        "github": github.group(0) if github else None,
        "portfolio": portfolio,
    }


def extract_name(text: str, email: Optional[str] = None) -> str:
    lines = [line.strip() for line in text.split("\n") if line.strip()]
    if not lines:
        return "Candidate"

    ignore_words = {"resume", "curriculum vitae", "cv", "bio-data", "biodata", "profile", "contact", "page", "personal information"}
    for line in lines[:10]:
        clean_line = re.sub(r"^(candidate\s+)?name\s*[:\-]\s*", "", line, flags=re.IGNORECASE).strip()
        if clean_line.lower() in ignore_words:
            continue
        if email and email.lower() in clean_line.lower():
            continue
        if any(tok in clean_line.lower() for tok in ["@", "http", "www.", "linkedin", "github"]):
            continue
        if re.search(r"\d{3,}", clean_line):
            continue
        words = clean_line.split()
        if 1 <= len(words) <= 4 and len(clean_line) < 40 and not any(ch in clean_line for ch in ["|", "•", ":", "@", "/", "\\", "[", "]"]):
            return clean_line

    return lines[0][:30]


def extract_skills(text: str) -> List[str]:
    """
    Extract and normalize skills from the entire text using word-boundary regexes
    built from skills.json. Deduplicates and returns sorted canonical names.
    """
    if not text:
        return []
    found = set()
    for canonical, pattern in SKILL_PATTERNS:
        if pattern.search(text):
            found.add(canonical)
    return sorted(found)


SECTION_ALIASES: Dict[str, List[str]] = {
    "summary": ["summary", "professional summary", "career summary", "profile", "objective", "career objective", "about me"],
    "skills": ["skills", "skill summary", "technical skills", "core competencies", "technologies", "tech stack", "key skills"],
    "experience": ["experience", "work experience", "professional experience", "employment", "employment history", "work history", "internships"],
    "projects": ["projects", "key projects", "academic projects", "personal projects", "selected projects"],
    "education": ["education", "academic background", "academic qualifications", "qualifications"],
    "certifications": ["certifications", "certificates", "licenses & certifications", "courses & certifications", "achievements & certifications"],
}

# Other headings that should terminate the current section cleanly without mixing
STOP_ONLY_HEADERS = ["core strengths", "strengths", "achievements", "awards", "publications", "languages", "interests", "hobbies", "references", "declaration"]


def _detect_section_heading(line: str) -> Optional[str]:
    """Return canonical section name if the line is a standalone section heading, else None."""
    stripped = line.strip().rstrip(":").strip()
    if not stripped or len(stripped.split()) > 6 or len(stripped) > 55:
        return None
    # Reject lines that look like sentences or contain contact symbols
    if any(ch in stripped for ch in ["@", "|", "•", "."]) and len(stripped.split()) > 3:
        return None

    lower = re.sub(r"[^a-z0-9\s&/-]", "", stripped.lower()).strip()
    for canonical, aliases in SECTION_ALIASES.items():
        if lower in aliases:
            return canonical
    if lower in STOP_ONLY_HEADERS:
        return "__other__"
    return None


def parse_sections(raw_text: str) -> Dict[str, str]:
    """
    Split resume into clean, non-overlapping sections:
    summary, skills, experience, projects, education, certifications.
    """
    sections: Dict[str, List[str]] = {
        "summary": [],
        "skills": [],
        "experience": [],
        "projects": [],
        "education": [],
        "certifications": [],
    }
    current_section: Optional[str] = None

    for line in raw_text.splitlines():
        heading = _detect_section_heading(line)
        if heading is not None:
            current_section = None if heading == "__other__" else heading
            continue
        if current_section is not None:
            sections[current_section].append(line)

    return {k: "\n".join(v).strip() for k, v in sections.items()}


def parse_resume(raw_text: str) -> Dict[str, Any]:
    email = extract_email(raw_text)
    phone = extract_phone(raw_text)
    links = extract_links(raw_text)
    name = extract_name(raw_text, email)
    sections = parse_sections(raw_text)

    # Extract skills from the WHOLE resume (summary, skills, projects, experience, etc.)
    skills = extract_skills(raw_text)

    exp_text = sections["experience"]
    edu_text = sections["education"]
    proj_text = sections["projects"]
    projects = [p.lstrip("- •*").strip() for p in proj_text.splitlines() if len(p.strip()) > 8][:10]

    parsed = {
        "name": name,
        "email": email or "Not Specified",
        "phone": phone or "Not Specified",
        "links": links,
        "skills": skills,
        "sections": sections,
        "experience": exp_text if exp_text else "No work experience section identified in resume.",
        "education": edu_text if edu_text else "No education details identified in resume.",
        "projects": projects,
        "certifications": sections["certifications"],
    }
    logger.debug("PARSED SECTIONS: %s", {k: bool(v) for k, v in sections.items()})
    logger.debug("EXTRACTED SKILLS (%d): %s", len(skills), skills)
    return parsed


def validate_is_resume(text: str) -> Tuple[bool, str]:
    if not text or len(text.strip()) < 40:
        return False, "No readable text found in this document (it may be empty or a scanned image without OCR). Please upload a valid PDF or DOCX resume."

    text_lower = text.lower()
    resume_indicators = [
        "experience", "education", "skills", "projects", "employment",
        "work history", "summary", "objective", "profile", "qualifications",
        "curriculum vitae", "resume", "university", "college", "school",
        "bachelor", "master", "phd", "degree", "diploma", "certifications",
        "achievements", "technologies", "technical", "languages", "developer",
        "engineer", "manager", "intern", "cgpa", "gpa", "b.e", "b.tech",
    ]

    found_indicators = sum(1 for ind in resume_indicators if re.search(r"\b" + re.escape(ind) + r"\b", text_lower))
    has_email = bool(extract_email(text))
    has_phone = bool(extract_phone(text))

    if found_indicators < 2:
        return False, "This file is not recognized as a resume. We could not detect standard resume sections or terminology (such as Experience, Education, or Skills)."

    if found_indicators == 2 and not (has_email or has_phone):
        return False, "This document lacks contact information and structured resume sections. Please upload a valid, complete resume."

    return True, "Valid resume"
