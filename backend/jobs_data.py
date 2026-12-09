import re
from typing import Any, Dict, List
from parser import extract_skills

# 24+ varied job descriptions across Software, Data/AI, Cloud/DevOps, Core Engineering, Healthcare, Finance, and Marketing
JOB_CATALOG: List[Dict[str, Any]] = [
    {
        "job_title": "Full Stack Developer",
        "domain": "software",
        "experience_level": "1-3 years",
        "description": (
            "We are hiring a Full Stack Developer to architect responsive web applications and scalable backend APIs. "
            "Required: JavaScript, TypeScript, React, Node.js, Express, SQL, PostgreSQL, REST API, Git. "
            "Preferred: Next.js, Docker, AWS, Tailwind CSS, Redis, CI/CD."
        ),
        "must_have_skills": ["JavaScript", "React", "Node.js", "Express", "SQL", "REST API", "Git"],
        "nice_to_have_skills": ["TypeScript", "Next.js", "PostgreSQL", "Docker", "AWS", "Tailwind CSS", "CI/CD"],
    },
    {
        "job_title": "Frontend Developer",
        "domain": "software",
        "experience_level": "0-2 years",
        "description": (
            "Join our UI engineering team to build accessible, high-performance web interfaces. "
            "Required: HTML, CSS, JavaScript, React, Git, REST API. "
            "Preferred: TypeScript, Next.js, Tailwind CSS, Redux, Jest, Figma."
        ),
        "must_have_skills": ["HTML", "CSS", "JavaScript", "React", "Git"],
        "nice_to_have_skills": ["TypeScript", "Next.js", "Tailwind CSS", "Redux", "Jest", "Figma"],
    },
    {
        "job_title": "Backend Developer",
        "domain": "software",
        "experience_level": "1-4 years",
        "description": (
            "Build high-throughput distributed backend services, database schemas, and secure APIs. "
            "Required: Python, FastAPI, PostgreSQL, SQL, REST API, Docker, Git. "
            "Preferred: Node.js, Redis, Microservices, Kubernetes, AWS, CI/CD."
        ),
        "must_have_skills": ["Python", "SQL", "PostgreSQL", "REST API", "Docker", "Git"],
        "nice_to_have_skills": ["FastAPI", "Node.js", "Redis", "Microservices", "Kubernetes", "AWS", "CI/CD"],
    },
    {
        "job_title": "Python Developer",
        "domain": "software",
        "experience_level": "0-2 years",
        "description": (
            "Develop backend web applications, automation scripts, and data-driven APIs in Python. "
            "Required: Python, Flask, SQL, SQLite, REST API, Git. "
            "Preferred: Django, FastAPI, PostgreSQL, Docker, PyTest, Linux."
        ),
        "must_have_skills": ["Python", "Flask", "SQL", "REST API", "Git"],
        "nice_to_have_skills": ["Django", "FastAPI", "PostgreSQL", "SQLite", "Docker", "PyTest", "Linux"],
    },
    {
        "job_title": "Software Engineer",
        "domain": "software",
        "experience_level": "0-3 years",
        "description": (
            "Design, develop, test, and maintain reliable software systems using strong data structures and algorithms. "
            "Required: Java, Python, Data Structures, Algorithms, Object-Oriented Programming, SQL, Git. "
            "Preferred: Spring Boot, Docker, Kubernetes, CI/CD, System Design, Unit Testing."
        ),
        "must_have_skills": ["Java", "Python", "Data Structures", "Algorithms", "Object-Oriented Programming", "SQL", "Git"],
        "nice_to_have_skills": ["Spring Boot", "Docker", "Kubernetes", "CI/CD", "System Design", "Unit Testing"],
    },
    {
        "job_title": "Java Backend Engineer",
        "domain": "software",
        "experience_level": "2-5 years",
        "description": (
            "Architect enterprise microservices with Java and Spring Boot for high-volume financial platforms. "
            "Required: Java, Spring Boot, SQL, PostgreSQL, Microservices, REST API, Git. "
            "Preferred: Docker, Kubernetes, Apache Kafka, Redis, AWS, CI/CD."
        ),
        "must_have_skills": ["Java", "Spring Boot", "SQL", "PostgreSQL", "Microservices", "REST API", "Git"],
        "nice_to_have_skills": ["Docker", "Kubernetes", "Apache Kafka", "Redis", "AWS", "CI/CD"],
    },
    {
        "job_title": "Data Scientist",
        "domain": "data_ai",
        "experience_level": "1-3 years",
        "description": (
            "Analyze complex datasets, build predictive statistical and machine learning models, and communicate insights. "
            "Required: Python, Machine Learning, Pandas, NumPy, scikit-learn, SQL, Data Analysis. "
            "Preferred: TensorFlow, PyTorch, NLP, Matplotlib, Seaborn, Tableau, Power BI."
        ),
        "must_have_skills": ["Python", "Machine Learning", "Pandas", "NumPy", "scikit-learn", "SQL", "Data Analysis"],
        "nice_to_have_skills": ["TensorFlow", "PyTorch", "NLP", "Matplotlib", "Seaborn", "Tableau"],
    },
    {
        "job_title": "Machine Learning Engineer",
        "domain": "data_ai",
        "experience_level": "1-4 years",
        "description": (
            "Train, optimize, and deploy production ML and deep learning pipelines at scale. "
            "Required: Python, Machine Learning, Deep Learning, PyTorch, scikit-learn, Pandas, NumPy, Docker. "
            "Preferred: TensorFlow, NLP, FastAPI, Kubernetes, AWS, CI/CD."
        ),
        "must_have_skills": ["Python", "Machine Learning", "Deep Learning", "PyTorch", "scikit-learn", "Docker"],
        "nice_to_have_skills": ["TensorFlow", "Pandas", "NumPy", "NLP", "FastAPI", "Kubernetes", "AWS"],
    },
    {
        "job_title": "AI / NLP Engineer",
        "domain": "data_ai",
        "experience_level": "1-3 years",
        "description": (
            "Build conversational AI assistants, RAG pipelines, and natural language understanding systems. "
            "Required: Python, NLP, Machine Learning, Hugging Face, LLMs, PyTorch. "
            "Preferred: LangChain, RAG, FastAPI, Streamlit, Docker, Speech Recognition."
        ),
        "must_have_skills": ["Python", "NLP", "Machine Learning", "Hugging Face", "LLMs"],
        "nice_to_have_skills": ["PyTorch", "LangChain", "RAG", "FastAPI", "Streamlit", "Docker", "Speech Recognition"],
    },
    {
        "job_title": "Computer Vision Engineer",
        "domain": "data_ai",
        "experience_level": "1-3 years",
        "description": (
            "Develop real-time image processing, hand/pose tracking, and object detection pipelines. "
            "Required: Python, Computer Vision, OpenCV, NumPy, Deep Learning, PyTorch. "
            "Preferred: MediaPipe, TensorFlow, C++, Docker, Streamlit."
        ),
        "must_have_skills": ["Python", "Computer Vision", "OpenCV", "NumPy", "Deep Learning"],
        "nice_to_have_skills": ["MediaPipe", "PyTorch", "TensorFlow", "C++", "Docker", "Streamlit"],
    },
    {
        "job_title": "Data Analyst",
        "domain": "data_ai",
        "experience_level": "0-2 years",
        "description": (
            "Transform raw business data into actionable dashboards, SQL reports, and KPI insights. "
            "Required: SQL, Python, Pandas, Data Analysis, Data Visualization, Excel. "
            "Preferred: Tableau, Power BI, Matplotlib, Seaborn, BigQuery."
        ),
        "must_have_skills": ["SQL", "Python", "Pandas", "Data Analysis", "Excel"],
        "nice_to_have_skills": ["Data Visualization", "Tableau", "Power BI", "Matplotlib", "Seaborn", "BigQuery"],
    },
    {
        "job_title": "Data Engineer",
        "domain": "data_ai",
        "experience_level": "2-4 years",
        "description": (
            "Design and operate scalable ETL pipelines, streaming ingestion, and cloud data warehouses. "
            "Required: Python, SQL, Apache Spark, Apache Airflow, PostgreSQL, AWS. "
            "Preferred: Apache Kafka, Snowflake, BigQuery, Docker, Terraform."
        ),
        "must_have_skills": ["Python", "SQL", "Apache Spark", "Apache Airflow", "PostgreSQL", "AWS"],
        "nice_to_have_skills": ["Apache Kafka", "Snowflake", "BigQuery", "Docker", "Terraform"],
    },
    {
        "job_title": "DevOps Engineer",
        "domain": "cloud_devops",
        "experience_level": "2-5 years",
        "description": (
            "Automate cloud infrastructure, CI/CD delivery pipelines, and container orchestration. "
            "Required: Docker, Kubernetes, AWS, CI/CD, Linux, Terraform, Git. "
            "Preferred: GitHub Actions, Jenkins, Ansible, Prometheus, Grafana, Nginx."
        ),
        "must_have_skills": ["Docker", "Kubernetes", "AWS", "CI/CD", "Linux", "Terraform", "Git"],
        "nice_to_have_skills": ["GitHub Actions", "Jenkins", "Ansible", "Prometheus", "Grafana", "Nginx"],
    },
    {
        "job_title": "Cloud Architect",
        "domain": "cloud_devops",
        "experience_level": "4-8 years",
        "description": (
            "Design multi-region cloud infrastructure, security posture, and resilient microservice platforms. "
            "Required: AWS, Terraform, Kubernetes, Microservices, System Design, Docker. "
            "Preferred: Azure, GCP, CI/CD, Prometheus, Grafana, Linux."
        ),
        "must_have_skills": ["AWS", "Terraform", "Kubernetes", "Microservices", "System Design", "Docker"],
        "nice_to_have_skills": ["Azure", "GCP", "CI/CD", "Prometheus", "Grafana", "Linux"],
    },
    {
        "job_title": "Site Reliability Engineer",
        "domain": "cloud_devops",
        "experience_level": "2-5 years",
        "description": (
            "Ensure 99.99% production uptime through observability, incident automation, and Kubernetes reliability. "
            "Required: Linux, Python, Kubernetes, Docker, Prometheus, Grafana, CI/CD. "
            "Preferred: Go, Terraform, AWS, Ansible, Bash."
        ),
        "must_have_skills": ["Linux", "Python", "Kubernetes", "Docker", "Prometheus", "Grafana", "CI/CD"],
        "nice_to_have_skills": ["Go", "Terraform", "AWS", "Ansible", "Bash"],
    },
    {
        "job_title": "Mobile App Developer",
        "domain": "software",
        "experience_level": "1-3 years",
        "description": (
            "Build cross-platform iOS and Android mobile applications with smooth animations and offline storage. "
            "Required: React Native, JavaScript, TypeScript, REST API, Git. "
            "Preferred: Flutter, Dart, Swift, Kotlin, Firebase, Redux."
        ),
        "must_have_skills": ["React Native", "JavaScript", "REST API", "Git"],
        "nice_to_have_skills": ["TypeScript", "Flutter", "Dart", "Swift", "Kotlin", "Firebase", "Redux"],
    },
    {
        "job_title": "QA Automation Engineer",
        "domain": "software",
        "experience_level": "1-3 years",
        "description": (
            "Build end-to-end automated regression suites, API contract tests, and CI quality gates. "
            "Required: Python, JavaScript, Selenium, Playwright, Unit Testing, Git, CI/CD. "
            "Preferred: Cypress, PyTest, Jest, Postman, Docker."
        ),
        "must_have_skills": ["Python", "JavaScript", "Selenium", "Playwright", "Unit Testing", "Git"],
        "nice_to_have_skills": ["Cypress", "PyTest", "Jest", "Postman", "CI/CD", "Docker"],
    },
    {
        "job_title": "Cybersecurity Analyst",
        "domain": "security",
        "experience_level": "1-4 years",
        "description": (
            "Monitor SIEM alerts, conduct vulnerability assessments, and harden Linux and cloud networks. "
            "Required: Linux, Python, Bash, System Design. "
            "Preferred: AWS, Docker, Kubernetes, CI/CD."
        ),
        "must_have_skills": ["Linux", "Python", "Bash"],
        "nice_to_have_skills": ["AWS", "Docker", "Kubernetes", "CI/CD"],
    },
    {
        "job_title": "UI/UX Designer",
        "domain": "design",
        "experience_level": "1-3 years",
        "description": (
            "Design user-centered web and mobile interfaces, design systems, and interactive prototypes. "
            "Required: Figma, HTML, CSS, Communication. "
            "Preferred: Adobe XD, Tailwind CSS, JavaScript, React."
        ),
        "must_have_skills": ["Figma", "HTML", "CSS", "Communication"],
        "nice_to_have_skills": ["Adobe XD", "Tailwind CSS", "JavaScript", "React"],
    },
    {
        "job_title": "Product Manager",
        "domain": "business",
        "experience_level": "2-5 years",
        "description": (
            "Define product roadmaps, prioritize backlogs with engineering teams, and analyze user metrics. "
            "Required: Agile, Scrum, Jira, Communication, Project Management, Data Analysis. "
            "Preferred: SQL, Figma, Excel, Leadership."
        ),
        "must_have_skills": ["Agile", "Scrum", "Jira", "Communication", "Project Management"],
        "nice_to_have_skills": ["Data Analysis", "SQL", "Figma", "Excel", "Leadership"],
    },
    # Non-software / Core Engineering & Healthcare roles (to verify domain filtering)
    {
        "job_title": "Structural Engineer",
        "domain": "civil",
        "experience_level": "1-4 years",
        "description": (
            "Perform RCC and steel structural analysis, seismic load modeling, and 3D BIM coordination for buildings. "
            "Required: AutoCAD, STAAD Pro, ETABS, Revit. "
            "Preferred: Excel, Project Management."
        ),
        "must_have_skills": ["AutoCAD", "STAAD Pro", "ETABS", "Revit"],
        "nice_to_have_skills": ["Excel", "Project Management"],
    },
    {
        "job_title": "Mechanical Design Engineer",
        "domain": "mechanical",
        "experience_level": "1-4 years",
        "description": (
            "Create parametric 3D CAD assemblies, thermal simulations, and manufacturing drawings. "
            "Required: SolidWorks, AutoCAD, MATLAB. "
            "Preferred: Excel, Project Management."
        ),
        "must_have_skills": ["SolidWorks", "AutoCAD", "MATLAB"],
        "nice_to_have_skills": ["Excel", "Project Management"],
    },
    {
        "job_title": "Embedded Systems Engineer",
        "domain": "ece",
        "experience_level": "1-3 years",
        "description": (
            "Develop real-time microcontroller firmware, hardware interfaces, and FPGA digital logic. "
            "Required: Embedded C, C++, C, Verilog, Linux. "
            "Preferred: Python, Git, MATLAB."
        ),
        "must_have_skills": ["Embedded C", "C++", "C", "Verilog"],
        "nice_to_have_skills": ["Linux", "Python", "Git", "MATLAB"],
    },
    {
        "job_title": "Registered Nurse",
        "domain": "healthcare",
        "experience_level": "1-5 years",
        "description": (
            "Provide direct patient care, administer medications, monitor vitals, and coordinate clinical treatment plans "
            "in hospital intensive care and inpatient wards. Requires BSN degree and active RN nursing license."
        ),
        "must_have_skills": [],
        "nice_to_have_skills": ["Communication", "Teamwork"],
    },
]


def analyze_job_description(jd: Dict[str, Any]) -> Dict[str, Any]:
    """
    Analyze a job description using the skills dictionary:
    - Extract required (must-have) and preferred (nice-to-have) skills
    - Preserve explicit must-have/nice-to-have lists if provided, augmented by text extraction
    - Separate weights: must-have = 2x, nice-to-have = 1x
    """
    desc = jd.get("description", "")
    must_have = list(jd.get("must_have_skills", []))
    nice_to_have = list(jd.get("nice_to_have_skills", []))

    if not must_have and desc:
        req_match = re.search(r"(?:required|must[- ]have)\s*:\s*(.+?)(?:preferred|nice[- ]to[- ]have|$)", desc, re.IGNORECASE | re.DOTALL)
        if req_match:
            must_have = extract_skills(req_match.group(1))
    if not nice_to_have and desc:
        pref_match = re.search(r"(?:preferred|nice[- ]to[- ]have)\s*:\s*(.+?)$", desc, re.IGNORECASE | re.DOTALL)
        if pref_match:
            nice_to_have = extract_skills(pref_match.group(1))

    # Fallback if neither section exists
    if not must_have and not nice_to_have and desc:
        must_have = extract_skills(desc)

    # Deduplicate while keeping must_have separate from nice_to_have
    must_set = set(must_have)
    nice_to_have = [s for s in nice_to_have if s not in must_set]

    return {
        "job_title": jd.get("job_title", "Software Engineer"),
        "domain": jd.get("domain", "software"),
        "experience_level": jd.get("experience_level", "0-3 years"),
        "description": desc,
        "must_have_skills": must_have,
        "nice_to_have_skills": nice_to_have,
        "all_skills": must_have + nice_to_have,
    }


def get_analyzed_jobs() -> List[Dict[str, Any]]:
    return [analyze_job_description(jd) for jd in JOB_CATALOG]
