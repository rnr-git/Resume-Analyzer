import re
import io
import pdfplumber
import PyPDF2
import docx
from typing import List, Dict, Any, Optional

COMMON_SKILLS = [
    # Languages
    "Python", "Java", "C++", "C#", "C", "JavaScript", "TypeScript", "Go", "Golang", "Rust", "Ruby", "PHP", "Swift", "Kotlin", "Dart", "R", "Scala", "Perl", "Shell", "Bash", "PowerShell", "SQL", "HTML", "CSS",
    # Frontend
    "React", "Angular", "Vue.js", "Next.js", "Nuxt.js", "Svelte", "Redux", "Tailwind CSS", "Bootstrap", "Material-UI", "jQuery", "HTML5", "CSS3", "SASS", "LESS",
    # Backend & Frameworks
    "Node.js", "Express", "Express.js", "Django", "Flask", "FastAPI", "Spring", "Spring Boot", "ASP.NET", ".NET", "Laravel", "Ruby on Rails", "NestJS", "GraphQL", "REST API", "RESTful APIs", "Microservices", "gRPC",
    # Databases
    "PostgreSQL", "MySQL", "MongoDB", "SQLite", "Redis", "Oracle", "MariaDB", "Cassandra", "DynamoDB", "Elasticsearch", "Firebase", "Supabase", "Neo4j", "Cosmos DB",
    # Cloud & DevOps
    "AWS", "Amazon Web Services", "Azure", "GCP", "Google Cloud Platform", "Docker", "Kubernetes", "Git", "GitHub", "GitLab", "Bitbucket", "CI/CD", "Jenkins", "GitHub Actions", "Terraform", "Ansible", "Linux", "Unix", "Nginx", "Apache", "Prometheus", "Grafana",
    # AI / ML / Data
    "Machine Learning", "Deep Learning", "Artificial Intelligence", "NLP", "Natural Language Processing", "TensorFlow", "PyTorch", "scikit-learn", "Keras", "Pandas", "NumPy", "SciPy", "Matplotlib", "Seaborn", "Data Analysis", "Data Science", "Computer Vision", "LLM", "Generative AI", "Hugging Face", "OpenAI", "LangChain", "Spark", "Apache Spark", "Hadoop", "Kafka", "Airflow", "Snowflake", "BigQuery", "Tableau", "Power BI", "Excel",
    # Concepts & Methodologies
    "Agile", "Scrum", "Kanban", "Jira", "System Design", "Object-Oriented Programming", "OOP", "Data Structures", "Algorithms", "TDD", "Unit Testing", "Jest", "PyTest", "Mocha", "Cypress", "Selenium", "Postman", "Figma"
]

def extract_text_from_pdf(file_bytes: bytes) -> str:
    text = ""
    try:
        with pdfplumber.open(io.BytesIO(file_bytes)) as pdf:
            for page in pdf.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"
    except Exception:
        pass
        
    if not text.strip():
        try:
            reader = PyPDF2.PdfReader(io.BytesIO(file_bytes))
            for page in reader.pages:
                extracted = page.extract_text()
                if extracted:
                    text += extracted + "\n"
        except Exception as e:
            print(f"Error extracting PDF: {e}")
            
    return text

def extract_text_from_docx(file_bytes: bytes) -> str:
    text = ""
    try:
        doc = docx.Document(io.BytesIO(file_bytes))
        for para in doc.paragraphs:
            if para.text:
                text += para.text + "\n"
    except Exception as e:
        print(f"Error extracting DOCX: {e}")
    return text

def extract_email(text: str) -> Optional[str]:
    email_regex = r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b'
    match = re.search(email_regex, text)
    return match.group(0) if match else None

def extract_phone(text: str) -> Optional[str]:
    # Matches international (+91, +1, etc), 10-digit spaced (98765 43210), hyphenated, or dotted formats
    phone_pattern = r'(?:(?:\+|00)\d{1,3}[\s.-]?)?(?:\(?\d{1,5}\)?[\s.-]?){1,5}\d{2,5}'
    
    lines = text.split('\n')
    keywords = ['phone', 'mob', 'tel', 'cell', 'contact', 'ph:', 'm:', 't:', '+91', '+1']
    
    # Check top 25 lines or lines containing contact keywords first
    priority_lines = [line for idx, line in enumerate(lines) if idx < 25 or any(kw in line.lower() for kw in keywords)]
    
    for line in priority_lines + lines:
        for match in re.finditer(phone_pattern, line):
            candidate = match.group(0).strip()
            digits = re.sub(r'\D', '', candidate)
            # A valid phone number typically has between 10 and 15 digits
            if 10 <= len(digits) <= 15:
                # Exclude date ranges or years like 2018 - 2022
                if re.match(r'^(19|20)\d{2}[\s.-]+(19|20)\d{2}', candidate):
                    continue
                # Exclude PIN codes or random IDs if not formatted like a phone
                return candidate
    return None

def extract_name(text: str, email: Optional[str] = None) -> str:
    lines = [line.strip() for line in text.split("\n") if line.strip()]
    if not lines:
        return "Candidate"
        
    ignore_words = ["resume", "curriculum vitae", "cv", "bio-data", "biodata", "profile", "contact", "page", "personal information"]
    
    for line in lines[:10]:
        clean_line = line.strip()
        clean_line = re.sub(r'^(candidate\s+)?name\s*[:\-]\s*', '', clean_line, flags=re.IGNORECASE).strip()
        
        if clean_line.lower() in ignore_words or any(clean_line.lower() == w for w in ignore_words):
            continue
            
        if email and email.lower() in clean_line.lower():
            continue
        if "@" in clean_line or "http" in clean_line.lower() or "www." in clean_line.lower() or "linkedin" in clean_line.lower():
            continue
        if re.search(r'\d{3,}', clean_line):
            continue
            
        words = clean_line.split()
        if 1 <= len(words) <= 4 and len(clean_line) < 40 and not any(char in clean_line for char in ['|', '•', ':', '@', '/', '\\', '[', ']']):
            return clean_line
            
    return lines[0][:30] if lines else "Candidate"

def extract_skills(text: str) -> List[str]:
    found_skills = set()
    text_lower = text.lower()
    
    for skill in COMMON_SKILLS:
        # Use boundary check that supports special characters like C++, C#, .NET, Vue.js
        pattern = r'(?:^|\s|,|\/|\(|\[|\|\•|;)' + re.escape(skill.lower()) + r'(?=$|\s|,|\.|\/|\)|\]|\|\•|;)'
        if re.search(pattern, text_lower):
            found_skills.add(skill)
            
    return sorted(list(found_skills))

def extract_section(text: str, keywords: List[str]) -> str:
    lines = text.split("\n")
    section_lines = []
    capture = False
    
    all_headers = ["experience", "employment", "work history", "education", "academic", "qualifications", "projects", "skills", "summary", "objective", "certifications", "languages", "achievements"]
    stop_keywords = [h for h in all_headers if not any(kw in h or h in kw for kw in keywords)]

    for line in lines:
        line_clean = line.strip().lower()
        if not line_clean:
            if capture:
                section_lines.append(line)
            continue
            
        words = line_clean.split()
        # Header trigger: short line containing any keyword
        if len(words) <= 7 and any(re.search(r'\b' + re.escape(kw) + r'\b', line_clean) for kw in keywords):
            capture = True
            continue
            
        # Stop trigger: short line containing another section header keyword
        if capture and len(words) <= 7 and any(re.search(r'\b' + re.escape(sh) + r'\b', line_clean) for sh in stop_keywords):
            break
            
        if capture:
            section_lines.append(line)
            
    return "\n".join(section_lines).strip()

def parse_resume(raw_text: str) -> Dict[str, Any]:
    email = extract_email(raw_text)
    phone = extract_phone(raw_text)
    name = extract_name(raw_text, email)
    skills = extract_skills(raw_text)
    
    exp_text = extract_section(raw_text, ["experience", "employment", "work history"])
    if not exp_text:
        exp_lines = [l for l in raw_text.split("\n") if any(yr in l for yr in ["2018", "2019", "2020", "2021", "2022", "2023", "2024", "2025", "Present", "years", "Developer", "Engineer", "Manager", "Intern"])]
        exp_text = "\n".join(exp_lines[:6]) if exp_lines else "No work experience section identified in resume."

    edu_text = extract_section(raw_text, ["education", "academic", "qualifications", "degree"])
    if not edu_text:
        edu_lines = [l for l in raw_text.split("\n") if any(deg in l.lower() for deg in ["b.tech", "b.e", "m.tech", "bachelor", "master", "phd", "degree", "university", "college", "school", "b.sc", "m.sc", "diploma"])]
        edu_text = "\n".join(edu_lines[:4]) if edu_lines else "No education details identified in resume."

    proj_text = extract_section(raw_text, ["projects", "key projects", "academic projects"])
    projects = [p.strip("- •*").strip() for p in proj_text.split("\n") if len(p.strip()) > 10][:5]
    if not projects:
        projects = []

    return {
        "name": name,
        "email": email or "Not Specified",
        "phone": phone or "Not Specified",
        "skills": skills if skills else ["No specific tech skills detected"],
        "experience": exp_text[:400] if exp_text else "No work experience detected.",
        "education": edu_text[:300] if edu_text else "No education detected.",
        "projects": projects
    }

def validate_is_resume(text: str) -> tuple[bool, str]:
    if not text or len(text.strip()) < 40:
        return False, "This file does not appear to be a resume (the document is empty or unreadable). Please upload a valid PDF or DOCX resume."
        
    text_lower = text.lower()
    
    resume_indicators = [
        "experience", "education", "skills", "projects", "employment",
        "work history", "summary", "objective", "profile", "qualifications",
        "curriculum vitae", "resume", "university", "college", "school",
        "bachelor", "master", "phd", "degree", "diploma", "certifications",
        "achievements", "technologies", "technical", "languages", "developer", "engineer", "manager", "intern"
    ]
    
    found_indicators = sum(1 for ind in resume_indicators if re.search(r'\b' + ind + r'\b', text_lower))
    
    has_email = bool(re.search(r'[\w\.-]+@[\w\.-]+\.\w+', text))
    has_phone = bool(re.search(r'(\+\d{1,3}[\s-]?)?\(?\d{3}\)?[\s.-]?\d{3}[\s.-]?\d{4}', text))
    
    if found_indicators < 2:
        return False, "This file is not recognized as a resume. We could not detect standard resume sections or terminology (such as Experience, Education, or Skills)."
        
    if found_indicators == 2 and not (has_email or has_phone):
        return False, "This document lacks contact information and structured resume sections. Please upload a valid, complete resume."
        
    return True, "Valid resume"
