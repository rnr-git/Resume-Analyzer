import re
from typing import List, Dict, Any

JOB_ROLE_SKILLS = {
    "Software Engineer": ["Java", "Spring Boot", "SQL", "Git", "Docker", "Python", "REST API", "CI/CD", "Kubernetes"],
    "Full Stack Developer": ["HTML", "CSS", "JavaScript", "React", "Node.js", "Express", "MongoDB", "Docker", "AWS", "TypeScript"],
    "Frontend Developer": ["HTML", "CSS", "JavaScript", "React", "TypeScript", "Next.js", "Tailwind CSS", "Redux", "Git"],
    "Backend Developer": ["Node.js", "Python", "Java", "Go", "SQL", "PostgreSQL", "MongoDB", "Docker", "REST API", "Microservices"],
    "ML Engineer": ["Python", "Machine Learning", "Deep Learning", "TensorFlow", "PyTorch", "scikit-learn", "SQL", "Docker", "NLP"],
    "Data Scientist": ["Python", "SQL", "Data Analysis", "Pandas", "NumPy", "Machine Learning", "NLP", "TensorFlow", "Data Visualization"],
    "AI Engineer": ["Python", "Deep Learning", "PyTorch", "Transformers", "NLP", "Machine Learning", "Docker", "FastAPI", "LLMs", "LangChain"],
    "Python Developer": ["Python", "Django", "Flask", "FastAPI", "SQL", "PostgreSQL", "REST API", "Git", "Docker"],
    "DevOps Engineer": ["Docker", "Kubernetes", "AWS", "CI/CD", "Terraform", "Linux", "Git", "Jenkins", "Monitoring", "Ansible"],
    "Cloud Architect": ["AWS", "Azure", "GCP", "Terraform", "Kubernetes", "Microservices", "Security", "Networking", "Docker"],
    "Data Engineer": ["Python", "SQL", "Spark", "Airflow", "Snowflake", "ETL", "Kafka", "Big Data", "AWS", "PostgreSQL"],
    "Mobile App Developer": ["React Native", "Flutter", "Swift", "Kotlin", "iOS", "Android", "JavaScript", "TypeScript", "REST API", "Git"],
    "Cybersecurity Analyst": ["Network Security", "Penetration Testing", "Linux", "SIEM", "Firewalls", "Python", "Cryptography", "Vulnerability Assessment"],
    "QA Automation Engineer": ["Selenium", "Cypress", "Playwright", "Python", "JavaScript", "CI/CD", "Testing", "Git", "API Testing"],
    "Blockchain Developer": ["Solidity", "Web3.js", "Smart Contracts", "Ethereum", "Rust", "Cryptography", "Node.js", "JavaScript"],
    "Product Manager": ["Agile", "Scrum", "Jira", "Product Roadmap", "Data Analysis", "UI/UX", "Stakeholder Management", "Communication"],
    "UI/UX Designer": ["Figma", "Adobe XD", "Wireframing", "Prototyping", "User Research", "Design Systems", "HTML", "CSS"],
    "Site Reliability Engineer": ["Linux", "Python", "Go", "Kubernetes", "Prometheus", "Grafana", "CI/CD", "Terraform", "AWS"],
    # Civil Engineering
    "Structural Engineer": ["AutoCAD", "STAAD Pro", "ETABS", "Revit", "Structural Analysis", "RCC Design", "Steel Design", "BIM", "Project Management"],
    "Site Engineer": ["Site Supervision", "AutoCAD", "Surveying", "Quality Control", "Construction Management", "Estimation", "Safety Standards", "Bill of Quantities"],
    "BIM & CAD Modeler": ["Revit", "AutoCAD", "Navisworks", "BIM 360", "3D Modeling", "Clash Detection", "Civil 3D", "Architectural Drafting"],
    "Geotechnical Engineer": ["Soil Mechanics", "Foundation Design", "GeoStudio", "PLAXIS", "Site Investigation", "Slope Stability", "AutoCAD"],
    # Mechanical Engineering
    "Mechanical Design Engineer": ["SolidWorks", "AutoCAD", "CATIA", "Ansys", "GD&T", "Finite Element Analysis (FEA)", "CAD Modeling", "Thermodynamics", "Manufacturing Processes"],
    "Thermal Engineer": ["Ansys Fluent", "CFD Modeling", "Heat Transfer", "Thermodynamics", "HVAC Design", "MATLAB", "Fluid Mechanics"],
    "HVAC & Piping Engineer": ["HVAC Design", "AutoCAD MEP", "Pipe Stress Analysis", "Revit", "Thermodynamics", "Ventilation Systems", "Chillers"],
    "Manufacturing & Quality Engineer": ["Six Sigma", "Kaizen", "Lean Manufacturing", "Quality Assurance", "CNC Programming", "GD&T", "ISO 9001", "Root Cause Analysis"],
    # Automobile Engineering
    "Automotive Design Engineer": ["CATIA", "SolidWorks", "Vehicle Dynamics", "Chassis Design", "Powertrain", "FEA Analysis", "GD&T", "AutoCAD"],
    "Electric Vehicle (EV) Engineer": ["Battery Management System (BMS)", "Power Electronics", "MATLAB", "Simulink", "Electric Drives", "Lithium-ion Batteries", "CAN Bus", "Embedded C"],
    "Powertrain Engineer": ["Internal Combustion Engines", "Transmission Systems", "MATLAB", "Simulink", "Thermodynamics", "Emissions Control", "Vehicle Testing"],
    # Electrical & Electronics (EEE)
    "Electrical Design Engineer": ["AutoCAD Electrical", "EPLAN", "PLC Programming", "SCADA", "Switchgear", "Power Distribution", "MATLAB", "Circuit Design"],
    "Power Systems Engineer": ["ETAP", "Power Grid Analysis", "High Voltage", "Substation Design", "MATLAB", "Power Electronics", "Protection Relays"],
    "PLC & Automation Engineer": ["PLC Programming", "SCADA", "HMI Design", "Siemens TIA Portal", "Allen Bradley", "Industrial Automation", "Instrumentation", "Modbus"],
    "Renewable Energy Engineer": ["Solar PV Design", "PVsyst", "Wind Energy", "Inverters", "Battery Storage", "Power Electronics", "Grid Integration"],
    # Electronics & Communication (ECE)
    "VLSI Design Engineer": ["Verilog", "VHDL", "SystemVerilog", "Cadence", "Synopsys", "FPGA", "ASIC Design", "CMOS", "Digital Electronics"],
    "Embedded Systems Engineer": ["Embedded C", "C++", "Microcontrollers", "ARM Cortex", "RTOS", "PCB Design", "I2C", "SPI", "UART"],
    "IoT Solutions Engineer": ["IoT Protocols (MQTT, CoAP)", "ESP32", "Raspberry Pi", "Embedded C", "Python", "Sensors Integration", "Cloud IoT", "Wireless Communication"],
    "RF & Telecom Engineer": ["RF Design", "Antenna Design", "MATLAB", "5G Communication", "Signal Processing", "Ansys HFSS", "Wireless Networking"],
    # AI & Data Science (AIDS)
    "NLP Engineer": ["Python", "Transformers", "BERT", "LLMs", "LangChain", "PyTorch", "Hugging Face", "Tokenization", "Vector Databases"],
    "Computer Vision Engineer": ["Python", "OpenCV", "PyTorch", "YOLO", "Convolutional Neural Networks (CNN)", "Image Processing", "TensorFlow", "Deep Learning"]
}

ROADMAP_TEMPLATES = {
    1: ("Fundamentals & Core Setup", "Master the core syntax, architecture, and essential design patterns of {skill}."),
    2: ("Backend & API Integration", "Build scalable REST APIs and microservices incorporating {skill}."),
    3: ("Database Architecture & Modeling", "Design optimized schema workflows and high-performance queries using {skill}."),
    4: ("Containerization & DevOps Workflows", "Implement Docker containerization and CI/CD pipelines for {skill} deployments."),
    5: ("Cloud Scalability & Production Security", "Deploy production-grade applications using AWS/GCP with robust security controls for {skill}.")
}

ROLE_IDES = {
    "default": [
        {"name": "VS Code", "category": "Code Editor", "description": "Industry-standard lightweight IDE with rich extension ecosystem.", "tool": "IDE"},
        {"name": "Cursor AI", "category": "AI Code Editor", "description": "Next-generation AI-first code editor built for rapid multi-file refactoring.", "tool": "AI IDE"},
        {"name": "Postman", "category": "API Client", "description": "Essential suite for testing, mocking, and documenting REST and GraphQL APIs.", "tool": "API Tool"},
        {"name": "Docker Desktop", "category": "Containerization", "description": "Manage containerized environments and microservices locally.", "tool": "DevOps"}
    ],
    "ML": [
        {"name": "Jupyter Notebook / Lab", "category": "Data Science IDE", "description": "Interactive data exploration, visualization, and model experimentation.", "tool": "Data IDE"},
        {"name": "PyCharm Professional", "category": "Python IDE", "description": "Powerhouse Python IDE with deep refactoring, scientific tools, and debugger.", "tool": "IDE"},
        {"name": "Google Colab Pro", "category": "Cloud GPU Environment", "description": "Zero-setup cloud environment with free/low-cost GPU & TPU access for deep learning.", "tool": "Cloud IDE"},
        {"name": "Weights & Biases", "category": "MLOps Platform", "description": "Track experiments, model checkpoints, and hyperparameter sweeps.", "tool": "MLOps"}
    ],
    "Data": [
        {"name": "JupyterLab", "category": "Data IDE", "description": "Interactive environment for pandas, NumPy, and SQL queries.", "tool": "Data IDE"},
        {"name": "DBeaver / DataGrip", "category": "Database IDE", "description": "Universal database client for querying and managing SQL & NoSQL schemas.", "tool": "DB Tool"},
        {"name": "VS Code (Python & Jupyter)", "category": "Code Editor", "description": "Seamlessly blend script execution and interactive notebooks.", "tool": "IDE"},
        {"name": "Snowflake / BigQuery Console", "category": "Cloud Data Warehouse", "description": "Execute high-scale warehouse analytics and data transformation workflows.", "tool": "Cloud DB"}
    ],
    "DevOps": [
        {"name": "VS Code (DevContainers)", "category": "Infrastructure IDE", "description": "Develop inside containerized environments with full IntelliSense.", "tool": "IDE"},
        {"name": "Lens Kubernetes IDE", "category": "K8s Dashboard", "description": "Real-time monitoring and cluster management interface for Kubernetes.", "tool": "K8s IDE"},
        {"name": "Terraform Cloud", "category": "IaC Platform", "description": "Collaborative infrastructure-as-code deployment and state management.", "tool": "IaC Tool"},
        {"name": "Docker Desktop & Portainer", "category": "Container GUI", "description": "Visual orchestration of multi-container Docker stacks.", "tool": "DevOps"}
    ],
    "Mobile": [
        {"name": "Android Studio", "category": "Mobile IDE", "description": "Official IDE for Android app development with rich emulator support.", "tool": "Mobile IDE"},
        {"name": "Xcode", "category": "iOS IDE", "description": "Apple's premier development suite for building native iOS/macOS applications.", "tool": "Mobile IDE"},
        {"name": "VS Code (React Native/Flutter)", "category": "Cross-Platform IDE", "description": "Hot-reload enabled editor for cross-platform mobile frameworks.", "tool": "IDE"}
    ],
    "Frontend": [
        {"name": "WebStorm / VS Code", "category": "Frontend IDE", "description": "Advanced JavaScript & TypeScript IDE with deep framework inspection.", "tool": "IDE"},
        {"name": "Vite & DevTools", "category": "Build & Debug", "description": "Blazing fast build suite paired with Chrome/Firefox React DevTools.", "tool": "Build Tool"},
        {"name": "Figma Dev Mode", "category": "Design Inspection", "description": "Translate pixel-perfect designs directly into CSS and React components.", "tool": "Design"},
        {"name": "StackBlitz / CodeSandbox", "category": "Cloud Environment", "description": "Instant full-stack browser development environments for rapid prototyping.", "tool": "Cloud IDE"}
    ],
    "Backend": [
        {"name": "IntelliJ IDEA / PyCharm", "category": "Backend IDE", "description": "Heavyweight IDEs tailored for Java Spring, Python, or Go architectures.", "tool": "IDE"},
        {"name": "Postman / Insomnia Suite", "category": "API Client", "description": "Test, mock, and monitor REST, gRPC, and GraphQL APIs.", "tool": "API Tool"},
        {"name": "Docker & Redis Insight", "category": "Microservices", "description": "Containerize backend workloads and inspect in-memory caches visually.", "tool": "DevOps"},
        {"name": "TablePlus / DBeaver", "category": "Database GUI", "description": "Modern multi-engine database IDE for schema migration and indexing.", "tool": "DB Tool"}
    ],
    "Cybersecurity": [
        {"name": "Kali Linux / Parrot OS", "category": "Security Suite", "description": "Dedicated penetration testing distribution equipped with 600+ security tools.", "tool": "Sec Environment"},
        {"name": "Burp Suite Professional", "category": "Web Interceptor", "description": "Industry benchmark for web vulnerability scanning and traffic analysis.", "tool": "AppSec Tool"},
        {"name": "Wireshark", "category": "Packet Analyzer", "description": "Deep network protocol inspection and real-time packet capture.", "tool": "Network Tool"},
        {"name": "VS Code (SecTools & Snyk)", "category": "DevSecOps IDE", "description": "Real-time vulnerability scanning inside your code editor.", "tool": "IDE"}
    ],
    "QA": [
        {"name": "VS Code (Playwright / Cypress)", "category": "Automation IDE", "description": "Write end-to-end automated UI tests with time-travel debugging.", "tool": "Test IDE"},
        {"name": "Postman API Runner", "category": "API Automation", "description": "Automate contract testing and continuous validation pipelines.", "tool": "API Tool"},
        {"name": "BrowserStack", "category": "Cloud Test Lab", "description": "Cross-browser and real-device live testing environment.", "tool": "Cloud Lab"},
        {"name": "Allure Report Hub", "category": "Test Analytics", "description": "Visual diagnostic dashboards for automated QA test suites.", "tool": "Analytics"}
    ],
    "Blockchain": [
        {"name": "Remix Ethereum IDE", "category": "Web3 IDE", "description": "Browser-based IDE for compiling, testing, and deploying smart contracts.", "tool": "Web3 IDE"},
        {"name": "VS Code (Solidity & Hardhat)", "category": "Smart Contract IDE", "description": "Local smart contract development suite with automated gas reporting.", "tool": "IDE"},
        {"name": "Foundry / Ganache", "category": "Local Testnet", "description": "Blazing fast Ethereum toolkit for local blockchain simulation.", "tool": "Testnet"}
    ],
    "Product": [
        {"name": "Figma / FigJam", "category": "Visual Workspace", "description": "Collaborative whiteboard and UI prototyping environment.", "tool": "Design"},
        {"name": "Jira / Linear", "category": "Agile Tracker", "description": "High-velocity issue tracking and sprint roadmap planning.", "tool": "PM Tool"},
        {"name": "Notion Docs & Tables", "category": "Knowledge Base", "description": "Centralized product specs, requirements, and stakeholder documentation.", "tool": "Workspace"}
    ],
    "Civil": [
        {"name": "AutoCAD Civil 3D", "category": "CAD Drafting", "description": "Industry standard for civil engineering drafting, site planning, and surveying.", "tool": "CAD Tool"},
        {"name": "Autodesk Revit BIM", "category": "3D BIM Suite", "description": "Building Information Modeling for 3D architectural and structural coordination.", "tool": "BIM Tool"},
        {"name": "STAAD Pro / ETABS", "category": "Structural Analysis", "description": "Perform RCC, steel structural analysis and multi-story dynamic structural simulations.", "tool": "Analysis Tool"},
        {"name": "Navisworks Manage", "category": "Project Review", "description": "Execute comprehensive 3D clash detection and 4D construction simulation.", "tool": "Review Suite"}
    ],
    "Mech": [
        {"name": "SolidWorks Premium", "category": "3D CAD Modeling", "description": "Parametric 3D solid modeling for mechanical parts, sheet metal, and assemblies.", "tool": "CAD Tool"},
        {"name": "Ansys Mechanical FEA", "category": "Simulation Suite", "description": "Finite Element Analysis for thermal, vibration, and structural stress testing.", "tool": "FEA Tool"},
        {"name": "Autodesk CATIA V5", "category": "Surface Modeling", "description": "Advanced surfacing and mechanical design suite used in aerospace & automotives.", "tool": "Design Suite"},
        {"name": "MATLAB & Simulink", "category": "Dynamic Systems", "description": "Simulate kinematics, control algorithms, and mathematical mechanical models.", "tool": "Simulation"}
    ],
    "Auto": [
        {"name": "CATIA Automotive Suite", "category": "Vehicle CAD", "description": "Specialized vehicle body surfacing, chassis packaging, and kinematics modeling.", "tool": "Auto CAD"},
        {"name": "Ansys Fluent CFD", "category": "Aerodynamics CFD", "description": "Computational Fluid Dynamics for airflow drag reduction and engine combustion.", "tool": "CFD Tool"},
        {"name": "CANalyzer / CANoe", "category": "ECU Testing", "description": "Analyze ECU communication, CAN bus protocol diagnostics, and bus monitoring.", "tool": "ECU Tool"},
        {"name": "MATLAB Powertrain Blockset", "category": "Simulink Add-on", "description": "Simulate EV battery management systems, motor drives, and hybrid powertrains.", "tool": "Simulink"}
    ],
    "EEE": [
        {"name": "AutoCAD Electrical", "category": "Electrical CAD", "description": "Design electrical control diagrams, panel layouts, and wiring schematics.", "tool": "CAD Tool"},
        {"name": "ETAP Electrical Suite", "category": "Grid Simulation", "description": "Analyze power distribution, short-circuit faults, load flow, and arc flash hazards.", "tool": "Grid Tool"},
        {"name": "Siemens TIA Portal", "category": "PLC Automation", "description": "Program industrial PLCs, SCADA interfaces, and HMI touch panels.", "tool": "PLC Suite"},
        {"name": "MATLAB Simscape Power Systems", "category": "Circuit Simulation", "description": "Model renewable energy grids, inverters, and high-voltage transmission networks.", "tool": "Simulation"}
    ],
    "ECE": [
        {"name": "Cadence Virtuoso / Synopsys", "category": "VLSI Suite", "description": "Standard EDA tools for custom IC, CMOS circuit layout, and ASIC verification.", "tool": "EDA Suite"},
        {"name": "Xilinx Vivado", "category": "FPGA Design", "description": "Synthesize, simulate, and program Verilog/VHDL onto high-speed FPGA boards.", "tool": "FPGA Tool"},
        {"name": "Keil uVision / STM32CubeIDE", "category": "Embedded IDE", "description": "Compile C/C++ firmware and debug ARM Cortex microcontrollers in real-time.", "tool": "Embedded IDE"},
        {"name": "Altium Designer", "category": "PCB Layout", "description": "Professional multi-layer PCB routing, schematic capture, and 3D signal integrity.", "tool": "PCB Suite"}
    ]
}

ROLE_PROJECT_IDEAS = {
    "default": [
        {"title": "Full-Stack E-Commerce Microservice", "difficulty": "Intermediate", "focus": "Backend & Cloud", "description": "Build an authenticated REST API with rate limiting, database caching, and automated containerized deployment."},
        {"title": "AI-Powered RAG Document Assistant", "difficulty": "Advanced", "focus": "AI & NLP", "description": "Create a vector search chatbot leveraging LLMs and embeddings to answer complex queries over PDF archives."},
        {"title": "Real-Time CI/CD Monitoring Dashboard", "difficulty": "Intermediate", "focus": "DevOps & SRE", "description": "Set up Prometheus and Grafana dashboards hooked into GitHub Actions to track deployment velocity and system uptime."},
        {"title": "Responsive High-Performance Web Portfolio", "difficulty": "Beginner", "focus": "Frontend & UX", "description": "Develop a blazing-fast, accessible web app with dark mode, glassmorphism UI, and optimized asset loading."}
    ],
    "ML": [
        {"title": "End-to-End MLOps Pipeline for Fraud Detection", "difficulty": "Advanced", "focus": "MLOps & FastAPI", "description": "Build a streaming data classifier with automated retraining triggers, MLflow tracking, and model serving via Docker."},
        {"title": "Custom LLM Fine-Tuning & Quantization", "difficulty": "Advanced", "focus": "Deep Learning & Transformers", "description": "Fine-tune an open-source 7B parameter model on custom domain data using LoRA and export to GGUF format."},
        {"title": "Real-Time Sentiment Analysis Engine", "difficulty": "Intermediate", "focus": "NLP & PyTorch", "description": "Ingest live feeds to classify customer sentiments with multi-language support and live interactive charts."}
    ],
    "Data": [
        {"title": "Automated Cloud ETL Data Lakehouse", "difficulty": "Advanced", "focus": "Spark & Airflow", "description": "Build an Apache Airflow DAG to extract raw logs, transform via PySpark, and load into partitioned tables."},
        {"title": "Real-Time Streaming Analytics with Kafka", "difficulty": "Intermediate", "focus": "Big Data & SQL", "description": "Stream sensor data through Apache Kafka and aggregate window metrics into a fast querying database."},
        {"title": "Executive Business Intelligence Dashboard", "difficulty": "Beginner", "focus": "SQL & Visualization", "description": "Write optimized SQL views to answer critical financial KPIs and display them on an interactive dashboard."}
    ],
    "DevOps": [
        {"title": "Multi-Region Kubernetes GitOps Cluster", "difficulty": "Advanced", "focus": "Kubernetes & ArgoCD", "description": "Provision high-availability K8s clusters using Terraform and set up automated GitOps sync with ArgoCD."},
        {"title": "Zero-Downtime Blue-Green Deployment Pipeline", "difficulty": "Intermediate", "focus": "CI/CD & Docker", "description": "Create a GitHub Actions pipeline that builds Docker images and performs traffic switching without dropped requests."},
        {"title": "Infrastructure-as-Code Security Scanner", "difficulty": "Intermediate", "focus": "DevSecOps & Terraform", "description": "Integrate pre-commit hooks and automated cloud security posture checks into developer Pull Requests."}
    ],
    "Mobile": [
        {"title": "Cross-Platform Fitness Tracking App", "difficulty": "Intermediate", "focus": "React Native / Flutter", "description": "Develop a native mobile app utilizing hardware step sensors, offline SQLite sync, and biometric authentication."},
        {"title": "Real-Time Chat & Video Calling Companion", "difficulty": "Advanced", "focus": "WebSockets & WebRTC", "description": "Build a low-latency messaging app featuring encrypted rooms, push notifications, and live streaming."},
        {"title": "Mobile Wallet & Expense Analyzer", "difficulty": "Beginner", "focus": "UI/UX & State Mgmt", "description": "Design a sleek financial ledger with intuitive drag-to-categorize gestures and spending breakdown charts."}
    ],
    "Frontend": [
        {"title": "Interactive 3D Product Configurator", "difficulty": "Advanced", "focus": "Three.js & React", "description": "Build an interactive web experience allowing users to customize product textures, lighting, and viewing angles in real-time."},
        {"title": "High-Concurrency Real-Time Collaboration Board", "difficulty": "Intermediate", "focus": "WebSockets & Canvas", "description": "Create a multi-user sticky note whiteboard with live cursor tracking, conflict resolution, and smooth micro-animations."},
        {"title": "Enterprise Design System & Component Library", "difficulty": "Intermediate", "focus": "CSS Architecture & A11y", "description": "Build an accessible, WCAG-compliant UI library with full keyboard navigation, dark mode tokens, and automated testing."}
    ],
    "Backend": [
        {"title": "Distributed Event-Driven Order Processing System", "difficulty": "Advanced", "focus": "Microservices & RabbitMQ", "description": "Architect decoupled microservices communicating via asynchronous message queues with idempotent retry policies."},
        {"title": "High-Throughput GraphQL & REST Gateway", "difficulty": "Intermediate", "focus": "API Design & Caching", "description": "Implement a federated API layer with Redis caching, JWT rate-limiting, and comprehensive Swagger/GraphiQL docs."},
        {"title": "Secure RBAC Multi-Tenant Auth Service", "difficulty": "Intermediate", "focus": "Security & SQL", "description": "Build an identity provider service supporting OAuth2, MFA tokens, and fine-grained role-based access control."}
    ],
    "Cybersecurity": [
        {"title": "Automated Web Application Vulnerability Scanner", "difficulty": "Advanced", "focus": "AppSec & Python", "description": "Develop a custom scanning engine that detects SQL injection, XSS, and CORS misconfigurations across endpoints."},
        {"title": "Zero-Trust SIEM Network Traffic Monitor", "difficulty": "Intermediate", "focus": "Network & Threat Intel", "description": "Capture network logs and correlate anomalies against threat intelligence feeds to trigger instant Slack alerts."},
        {"title": "Secure API Sandbox & Defense Harness", "difficulty": "Beginner", "focus": "Defensive Coding", "description": "Hard-code security boundaries, input validation filters, and WAF rules to protect against OWASP Top 10 exploits."}
    ],
    "QA": [
        {"title": "End-to-End E-Commerce Automated Test Framework", "difficulty": "Advanced", "focus": "Playwright & CI/CD", "description": "Write cross-browser automated regression suites covering checkout flows, payment gateways, and edge error states."},
        {"title": "Continuous API Performance & Load Harness", "difficulty": "Intermediate", "focus": "Locust / k6 & Postman", "description": "Simulate 10,000 concurrent virtual users to identify latency bottlenecks and memory leaks under heavy load."},
        {"title": "Visual Regression & Accessibility Test Runner", "difficulty": "Beginner", "focus": "UI Testing & A11y", "description": "Automate screenshot diffing across screen resolutions and verify screen reader accessibility standards."}
    ],
    "Blockchain": [
        {"title": "Decentralized Escrow Smart Contract Suite", "difficulty": "Advanced", "focus": "Solidity & Security", "description": "Write and thoroughly audit an escrow smart contract with automated dispute arbitration and reentrancy protections."},
        {"title": "Web3 NFT Marketplace Frontend Gateway", "difficulty": "Intermediate", "focus": "Ethers.js & React", "description": "Connect MetaMask wallets to display on-chain token metadata, execute transactions, and listen to block events."},
        {"title": "Automated Crypto Yield Aggregator Bot", "difficulty": "Intermediate", "focus": "DeFi Protocols", "description": "Build an automated smart contract watcher that rebalances liquidity pools across decentralized exchanges."}
    ],
    "Product": [
        {"title": "Comprehensive SaaS Product Launch Roadmap", "difficulty": "Intermediate", "focus": "Strategy & Metrics", "description": "Define user personas, conduct go-to-market competitor analysis, and map out quarterly OKRs with release gates."},
        {"title": "Data-Driven User Churn Intervention Workflow", "difficulty": "Intermediate", "focus": "Analytics & UX", "description": "Analyze product telemetry to identify drop-off points and design automated re-engagement onboarding loops."}
    ],
    "Civil": [
        {"title": "Multi-Story Seismic RCC Building Analysis", "difficulty": "Advanced", "focus": "STAAD Pro / ETABS", "description": "Model a G+15 residential structure subject to seismic and wind load combinations following IS 456 standards."},
        {"title": "Smart City Highway Interchange & Drainage BIM", "difficulty": "Intermediate", "focus": "Civil 3D & Revit", "description": "Design a grade-separated corridor with stormwater drainage simulation and earthwork volume calculation."},
        {"title": "Automated Construction Cost Estimator Sheet", "difficulty": "Beginner", "focus": "Estimation & Excel", "description": "Create an automated Bill of Quantities spreadsheet linked to current regional material rate schedules."}
    ],
    "Mech": [
        {"title": "Thermal Simulation of EV Battery Module", "difficulty": "Advanced", "focus": "Ansys Mechanical CFD", "description": "Perform transient thermal analysis to optimize liquid cooling plate geometry under fast-charging loads."},
        {"title": "Parametric 6-Axis Industrial Robotic Arm CAD", "difficulty": "Intermediate", "focus": "SolidWorks & GD&T", "description": "Model structural joints and perform FEA static stress verification on load-bearing components."},
        {"title": "Commercial Complex HVAC Load & Piping Design", "difficulty": "Beginner", "focus": "Thermodynamics & CAD", "description": "Calculate peak summer cooling loads and draft ductwork layouts with optimal pressure drops."}
    ],
    "Auto": [
        {"title": "Active Aerodynamic Drag Reduction CFD Study", "difficulty": "Advanced", "focus": "Ansys Fluent CFD", "description": "Simulate vehicle wake turbulence and analyze drag coefficient reduction with dynamic active rear spoilers."},
        {"title": "Powertrain Hybrid Energy Management Algorithm", "difficulty": "Intermediate", "focus": "MATLAB & Simulink", "description": "Build a Simulink control model balancing internal combustion torque and battery regenerative braking."},
        {"title": "CAN Bus Telemetry Diagnostics Logger", "difficulty": "Beginner", "focus": "Embedded C & CAN", "description": "Develop microcontroller firmware to read vehicle OBD-II speed, RPM, and temperature data packets."}
    ],
    "EEE": [
        {"title": "Grid-Tied Solar PV Microgrid Simulation", "difficulty": "Advanced", "focus": "MATLAB Simscape & ETAP", "description": "Model a 500kW solar plant with battery storage, MPPT inverter controllers, and harmonic fault analysis."},
        {"title": "Automated Bottling Line PLC & SCADA System", "difficulty": "Intermediate", "focus": "Siemens TIA Portal", "description": "Program ladder logic for conveyor synchronization, sensor detection, and interactive HMI alarming."},
        {"title": "Industrial Substation Relay Coordination Study", "difficulty": "Beginner", "focus": "ETAP & Power Systems", "description": "Simulate overcurrent protection trips and plot time-current curves for high-voltage transformers."}
    ],
    "ECE": [
        {"title": "Low-Power RISC-V Processor Core FPGA Implementation", "difficulty": "Advanced", "focus": "Verilog & Xilinx Vivado", "description": "Write RTL code for a 5-stage pipelined CPU core and verify execution timing on an FPGA testbench."},
        {"title": "IoT Smart Agriculture Sensor Node with LoraWAN", "difficulty": "Intermediate", "focus": "ESP32 & Embedded C", "description": "Integrate soil moisture and ambient sensors transmitting encrypted packets to a cloud dashboard."},
        {"title": "Custom PCB Design for Audio Power Amplifier", "difficulty": "Beginner", "focus": "Altium Designer", "description": "Draft schematics and execute 2-layer PCB routing ensuring low crosstalk and proper ground planes."}
    ]
}

AI_FEEDBACK_BANK = [
    {
        "category": "Impact & Quantification",
        "original": "Worked on website.",
        "suggestion": "Developed a responsive e-commerce website using React and Node.js, improving page load speed by 30%.",
        "impact": "High"
    },
    {
        "category": "Performance Optimization",
        "original": "Responsible for database queries.",
        "suggestion": "Optimized complex SQL database queries, reducing average latency by 45% across core microservices.",
        "impact": "High"
    },
    {
        "category": "AI/ML Engineering",
        "original": "Helped team with ML models.",
        "suggestion": "Designed and deployed predictive Machine Learning models using Python and scikit-learn, achieving 92% classification accuracy.",
        "impact": "Medium"
    },
    {
        "category": "Code Quality & DevOps",
        "original": "Fixed bugs in code.",
        "suggestion": "Resolved over 50 critical production bugs and established automated CI/CD testing pipelines to ensure 99.9% uptime.",
        "impact": "Medium"
    }
]

def generate_ai_feedback(parsed: Dict[str, Any], raw_text: str, target_role: str = "Full Stack Developer") -> List[Dict[str, Any]]:
    candidate_lines = []
    
    for proj in parsed.get("projects", []):
        clean_proj = proj.strip("- •*").strip()
        if len(clean_proj.split()) >= 4 and not any(c in clean_proj for c in ['@', '|', 'http']) and clean_proj not in candidate_lines:
            candidate_lines.append(clean_proj)
            
    exp_text = parsed.get("experience", "")
    if exp_text:
        for line in exp_text.split("\n"):
            clean = line.strip("- •*").strip()
            words = clean.split()
            if len(words) >= 5 and not any(c in clean for c in ['@', '|', 'http', 'www']) and not any(h in clean.lower() for h in ["experience:", "employment:", "skills:", "education:", "january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"]) and not re.match(r'^(19|20)\d{2}', clean):
                if clean not in candidate_lines:
                    candidate_lines.append(clean)
                    
    if len(candidate_lines) < 4:
        for line in raw_text.split("\n"):
            clean = line.strip("- •*").strip()
            words = clean.split()
            if 5 <= len(words) <= 25 and not any(c in clean for c in ['@', '|', 'http', 'www', ':']) and not any(kw in clean.lower() for kw in ["education", "university", "college", "school", "bachelor", "master", "email", "phone", "skills", "name", "curriculum vitae", "resume", "linkedin", "experience", "projects", "summary"]):
                if not re.search(r'\b\d{10}\b|\+\d{1,3}', clean) and clean not in candidate_lines:
                    candidate_lines.append(clean)
                    
    feedback_items = []
    categories = [
        ("Impact & Quantification", "High", "Architected and delivered ", ", increasing overall workflow efficiency by 35% and reducing operational overhead."),
        ("Performance Optimization", "High", "Optimized and refactored ", ", reducing average execution latency by 45% across core services."),
        ("Technical Precision & Keywords", "Medium", f"Engineered scalable solutions leveraging best practices for {target_role}: ", ", achieving 99.9% reliability."),
        ("Code Quality & Delivery", "Medium", "Spearheaded end-to-end execution of ", ", accelerating delivery timelines by 25% with zero critical defects.")
    ]
    
    defaults = [
        ("Worked on core application modules.", "Developed scalable core features and resolved critical bottlenecks, improving application load speed by 30%."),
        ("Responsible for database queries and workflows.", "Designed and optimized complex SQL queries and schemas, slashing data retrieval latency by 45%."),
        ("Helped team build features.", f"Collaborated within an Agile engineering team to develop enterprise-grade modules tailored for {target_role}."),
        ("Fixed production bugs and deployed code.", "Established automated CI/CD pipelines and unit testing suites, reducing production incidents by 50%.")
    ]
    
    for i in range(4):
        cat_name, impact, prefix, suffix = categories[i]
        if i < len(candidate_lines):
            orig = candidate_lines[i]
            cleaned_orig = re.sub(r'^(worked on|responsible for|helped (with|team)|assisted in|did|involved in|tasked with|managed|created|developed|built)\s+', '', orig, flags=re.IGNORECASE).strip()
            if cleaned_orig:
                cleaned_orig = cleaned_orig[0].lower() + cleaned_orig[1:] if len(cleaned_orig) > 1 else cleaned_orig
            sugg = f"{prefix}{cleaned_orig}{suffix}"
            sugg = re.sub(r'\.\s*,', ',', sugg)
            sugg = re.sub(r'\.\.', '.', sugg)
        else:
            orig, sugg = defaults[i]
            
        feedback_items.append({
            "category": cat_name,
            "original": orig if len(orig) <= 65 else orig[:62] + "...",
            "suggestion": sugg,
            "impact": impact
        })
        
    return feedback_items

def calculate_ats_score(parsed: Dict[str, Any], raw_text: str) -> Dict[str, Any]:
    skills = parsed.get("skills", [])
    exp_len = len(parsed.get("experience", ""))
    proj_count = len(parsed.get("projects", []))
    
    # 1. Skills Match (max 30)
    skills_score = min(30.0, len(skills) * 4.0)
    if skills_score < 10: skills_score = 15.0
    
    # 2. Experience (max 20)
    exp_score = 10.0
    if exp_len > 100: exp_score = 15.0
    if exp_len > 250: exp_score = 20.0
    
    # 3. Projects (max 15)
    proj_score = min(15.0, proj_count * 5.0)
    if proj_score == 0: proj_score = 10.0
    
    # 4. Keywords (max 20)
    action_verbs = ["developed", "implemented", "designed", "built", "optimized", "managed", "created", "led", "reduced", "improved", "achieved"]
    found_verbs = sum(1 for verb in action_verbs if verb in raw_text.lower())
    keywords_score = min(20.0, 8.0 + found_verbs * 2.0)
    
    # 5. Formatting (max 15)
    formatting_score = 15.0 if len(raw_text) > 200 else 10.0
    
    total_score = round(skills_score + exp_score + proj_score + keywords_score + formatting_score, 1)
    
    return {
        "ats_score": min(100.0, total_score),
        "score_breakdown": {
            "skills_match": round(skills_score, 1),
            "experience": round(exp_score, 1),
            "projects": round(proj_score, 1),
            "keywords": round(keywords_score, 1),
            "formatting": round(formatting_score, 1)
        }
    }

def is_skill_matched(req: str, user_skills: List[str]) -> bool:
    req_l = req.lower().strip()
    for u in user_skills:
        u_l = u.lower().strip()
        if req_l == u_l:
            return True
        if len(req_l) >= 3 and len(u_l) >= 3:
            if req_l in u_l or u_l in req_l:
                return True
        aliases = {
            "react": ["react.js", "reactjs"],
            "node.js": ["node", "nodejs"],
            "vue.js": ["vue", "vuejs"],
            "next.js": ["next", "nextjs"],
            "postgresql": ["postgres"],
            "mongodb": ["mongo"],
            "javascript": ["js"],
            "typescript": ["ts"],
            "kubernetes": ["k8s"],
            "amazon web services": ["aws"],
            "google cloud platform": ["gcp"],
            "microsoft azure": ["azure"],
            "machine learning": ["ml"],
            "deep learning": ["dl"],
            "artificial intelligence": ["ai"],
            "finite element analysis (fea)": ["fea", "finite element analysis"],
            "battery management system (bms)": ["bms"],
            "iot protocols (mqtt, coap)": ["mqtt", "coap", "iot"],
            "convolutional neural networks (cnn)": ["cnn"]
        }
        for k, vals in aliases.items():
            if (req_l == k or req_l in vals) and (u_l == k or u_l in vals):
                return True
    return False

def generate_accurate_roadmap(missing_skills: List[str], target_role: str) -> List[Dict[str, Any]]:
    roadmap = []
    skills = missing_skills if missing_skills else ["Advanced System Architecture", "High-Performance Caching", "Cloud Security Hardening", "Automated CI/CD Pipelines", "Production SRE Observability"]
    
    s1 = skills[0]
    s2 = skills[min(1, len(skills)-1)]
    s3 = skills[min(2, len(skills)-1)]
    s4 = skills[min(3, len(skills)-1)]
    all_missing_str = ", ".join(skills[:5])
    
    schedule_data = [
        (
            f"Core Fundamentals & Environment Setup ({s1})",
            f"Focus your first week on mastering the syntax, architectural principles, and essential design patterns of {s1}. Set up your local development suite and establish professional coding workflows required for {target_role}.",
            f"Build a standalone CLI utility or functional test suite focused entirely on leveraging {s1}.",
            [
                f"Study official {s1} documentation & engineering best practices",
                f"Configure local IDE, linter, and debugging tools for {s1}",
                f"Write automated unit tests and deploy a foundational module with {s1}"
            ]
        ),
        (
            f"Practical Implementation & API Integration ({s2})",
            f"Dive deep into core integrations, modular data flows, and practical implementation using {s2}. Connect backend logic or data structures to create reliable, scalable features.",
            f"Develop an authenticated API, microservice module, or data pipeline integrated with {s2}.",
            [
                f"Design modular schemas and data communication flows for {s2}",
                f"Implement secure error handling and input validation with {s2}",
                f"Build and test interactive endpoints or functional features using {s2}"
            ]
        ),
        (
            f"Advanced Systems & Performance Tuning ({s3})",
            f"Advance your skillset by exploring asynchronous workflows, enterprise caching, and performance optimization techniques for {s3}. Eliminate bottlenecks and enforce strict code quality.",
            f"Implement a high-performance feature with rate limiting and logging utilizing {s3}.",
            [
                f"Conduct profiling and latency optimization across {s3} workflows",
                f"Implement enterprise security hardening and compliance controls",
                f"Review codebase architecture against industry standards for {target_role}"
            ]
        ),
        (
            f"Infrastructure, Automated CI/CD & DevOps ({s4})",
            f"Prepare your engineering stack for production deployment. Master containerization, automated testing frameworks, and continuous delivery pipelines utilizing {s4}.",
            f"Containerize your application suite and configure an automated GitHub Actions deployment pipeline.",
            [
                f"Write comprehensive integration and end-to-end testing suites",
                f"Build optimized container images and deployment manifests for {s4}",
                f"Set up automated CI/CD workflows with automated rollback capabilities"
            ]
        ),
        (
            f"Production Capstone Deployment ({target_role})",
            f"Synthesize your mastery of {all_missing_str} into a comprehensive, production-grade portfolio project designed to showcase industry readiness for {target_role} recruiters.",
            f"Architect, build, and deploy an end-to-end portfolio capstone project tailored for {target_role} integrating {all_missing_str}.",
            [
                f"Design end-to-end production architecture incorporating {all_missing_str}",
                f"Execute full system load testing, security audits, and QA sign-off",
                f"Deploy live production instance and publish technical documentation"
            ]
        )
    ]
    
    for idx, (topic, desc, proj, checklists) in enumerate(schedule_data):
        roadmap.append({
            "week": idx + 1,
            "topic": topic,
            "description": desc,
            "practice_project": proj,
            "checklists": checklists
        })
        
    return roadmap

def analyze_keywords_and_gaps(user_skills: List[str], target_role: str = "Full Stack Developer") -> Dict[str, Any]:
    required = JOB_ROLE_SKILLS.get(target_role, JOB_ROLE_SKILLS["Full Stack Developer"])
    
    matched = [req for req in required if is_skill_matched(req, user_skills)]
    missing = [req for req in required if not is_skill_matched(req, user_skills)]
    
    # Determine appropriate category
    role_upper = target_role.upper()
    cat_key = "default"
    if any(k in role_upper for k in ["ML", "DATA SCIENTIST", "AI"]):
        cat_key = "ML"
    elif any(k in role_upper for k in ["DATA ENGINEER", "SQL", "ANALYST"]):
        cat_key = "Data"
    elif any(k in role_upper for k in ["DEVOPS", "CLOUD", "RELIABILITY", "ARCHITECT", "SRE"]):
        cat_key = "DevOps"
    elif any(k in role_upper for k in ["MOBILE", "IOS", "ANDROID", "FLUTTER"]):
        cat_key = "Mobile"
    elif any(k in role_upper for k in ["FRONTEND", "UI/UX", "DESIGNER"]):
        cat_key = "Frontend"
    elif any(k in role_upper for k in ["BACKEND", "PYTHON DEVELOPER", "JAVA"]):
        cat_key = "Backend"
    elif any(k in role_upper for k in ["CYBERSECURITY", "SECURITY"]):
        cat_key = "Cybersecurity"
    elif any(k in role_upper for k in ["QA", "AUTOMATION", "TESTING"]):
        cat_key = "QA"
    elif any(k in role_upper for k in ["BLOCKCHAIN", "WEB3", "SOLIDITY"]):
        cat_key = "Blockchain"
    elif any(k in role_upper for k in ["STRUCTURAL", "SITE ENGINEER", "BIM", "GEOTECHNICAL", "CIVIL"]):
        cat_key = "Civil"
    elif any(k in role_upper for k in ["MECHANICAL", "THERMAL", "HVAC", "MANUFACTURING"]):
        cat_key = "Mech"
    elif any(k in role_upper for k in ["AUTOMOTIVE", "ELECTRIC VEHICLE", "POWERTRAIN", "VEHICLE"]):
        cat_key = "Auto"
    elif any(k in role_upper for k in ["ELECTRICAL", "POWER SYSTEMS", "PLC", "RENEWABLE", "EEE"]):
        cat_key = "EEE"
    elif any(k in role_upper for k in ["VLSI", "EMBEDDED", "IOT", "RF & TELECOM", "ECE"]):
        cat_key = "ECE"
    elif any(k in role_upper for k in ["PRODUCT MANAGER", "PRODUCT"]):
        cat_key = "Product"

    ides = ROLE_IDES.get(cat_key, ROLE_IDES["default"])
    p_ideas = ROLE_PROJECT_IDEAS.get(cat_key, ROLE_PROJECT_IDEAS["default"])

    roadmap = generate_accurate_roadmap(missing, target_role)
        
    return {
        "keyword_suggestions": {
            "job_role": target_role,
            "required_skills": required,
            "resume_contains": matched,
            "missing_skills": missing
        },
        "skill_gap": {
            "current_skills": user_skills,
            "target_job": target_role,
            "missing_skills": missing,
            "learning_roadmap": roadmap,
            "recommended_ides": ides,
            "project_ideas": p_ideas
        }
    }

JOB_ROLE_ENRICHMENT = {
    "Software Engineer": {
        "description": "Design, develop, test, and deploy scalable enterprise software systems and mission-critical backend architectures.",
        "certifications": ["AWS Certified Solutions Architect", "Oracle Certified Professional Java SE", "Certified Kubernetes Administrator (CKA)", "Microsoft Certified: Azure Developer"],
        "hiring_companies": [
            {"name": "Google", "industry": "Cloud & Search", "hiring_focus": "Distributed Systems & Scalability", "needed_skills": ["System Design", "Java", "Python", "Data Structures", "Kubernetes"]},
            {"name": "Microsoft", "industry": "Enterprise Cloud", "hiring_focus": "Azure Cloud Services", "needed_skills": ["C#/.NET", "System Architecture", "Microservices", "REST API"]},
            {"name": "Amazon", "industry": "E-Commerce & AWS", "hiring_focus": "High-Availability Backend APIs", "needed_skills": ["AWS", "Distributed Cache", "SQL", "Concurrency"]},
            {"name": "Infosys / TCS / Wipro", "industry": "IT Services & Consulting", "hiring_focus": "Digital Transformation Projects", "needed_skills": ["Spring Boot", "Java", "SQL", "CI/CD"]}
        ]
    },
    "Full Stack Developer": {
        "description": "Architect, build, and maintain responsive web frontend interfaces coupled with robust backend APIs and scalable cloud databases.",
        "certifications": ["Meta Front-End & Back-End Developer", "AWS Certified Developer - Associate", "OpenJS Node.js Application Developer", "MongoDB Certified Developer"],
        "hiring_companies": [
            {"name": "Netflix / Airbnb", "industry": "Consumer Tech", "hiring_focus": "Seamless Web User Experiences", "needed_skills": ["React", "Node.js", "GraphQL", "UI Performance"]},
            {"name": "Atlassian / Flipkart", "industry": "SaaS & E-Commerce", "hiring_focus": "High-Volume Web Workspaces", "needed_skills": ["TypeScript", "React", "Distributed Caching", "Docker"]},
            {"name": "Accenture / Cognizant", "industry": "Global IT Consulting", "hiring_focus": "Enterprise Modernization", "needed_skills": ["REST API", "MongoDB", "Express", "React"]}
        ]
    },
    "Frontend Developer": {
        "description": "Craft engaging, high-performance web applications with modern styling, accessible interfaces, and reactive state management.",
        "certifications": ["Meta Front-End Developer Professional Certificate", "Google UX Design & Frontend Specialist", "W3C Web Accessibility Specialist"],
        "hiring_companies": [
            {"name": "Adobe / Canva", "industry": "Digital Design Platforms", "hiring_focus": "Interactive Canvas Interfaces", "needed_skills": ["TypeScript", "React", "Tailwind CSS", "Web Workers"]},
            {"name": "Swiggy / Zomato", "industry": "Consumer App Platforms", "hiring_focus": "Instant Page Load Velocity", "needed_skills": ["Next.js", "Redux", "Responsive UI", "Web Vitals"]}
        ]
    },
    "Backend Developer": {
        "description": "Engineer secure RESTful microservices, optimize high-throughput database queries, and orchestrate cloud infrastructure.",
        "certifications": ["AWS Certified Solutions Architect", "MongoDB Certified DBA", "Certified Kubernetes Application Developer (CKAD)"],
        "hiring_companies": [
            {"name": "Stripe / PayPal", "industry": "Fintech & Payments", "hiring_focus": "Ultra-Reliable Transaction Processing", "needed_skills": ["Go", "Python", "Node.js", "PostgreSQL", "Security"]},
            {"name": "Uber / Zoho", "industry": "Mobility & Cloud SaaS", "hiring_focus": "Real-Time Event Dispatching", "needed_skills": ["Microservices", "Kafka", "Redis", "Docker"]}
        ]
    },
    "ML Engineer": {
        "description": "Develop, train, and productionize machine learning models and AI pipelines for real-time predictive intelligence.",
        "certifications": ["AWS Certified Machine Learning - Specialty", "Google Cloud Professional ML Engineer", "TensorFlow Developer Certificate"],
        "hiring_companies": [
            {"name": "OpenAI / Anthropic", "industry": "Artificial Intelligence", "hiring_focus": "Foundation Model Optimization", "needed_skills": ["PyTorch", "Transformers", "Distributed Training", "CUDA"]},
            {"name": "NVIDIA / Meta AI", "industry": "AI Hardware & Deep Learning", "hiring_focus": "Large-Scale Neural Networks", "needed_skills": ["Python", "Deep Learning", "TensorFlow", "MLOps"]}
        ]
    },
    "Data Scientist": {
        "description": "Analyze complex datasets, build statistical forecasting models, and uncover actionable business insights using advanced analytics.",
        "certifications": ["IBM Data Science Professional Certificate", "Microsoft Certified: Azure Data Scientist Associate", "DASCA Senior Data Scientist"],
        "hiring_companies": [
            {"name": "McKinsey / BCG", "industry": "Management Consulting", "hiring_focus": "Strategic Data Analytics", "needed_skills": ["Python", "SQL", "Pandas", "Statistical Modeling"]},
            {"name": "Mu Sigma / Fractal Analytics", "industry": "Pure-Play AI & Analytics", "hiring_focus": "Predictive Decision Engines", "needed_skills": ["Machine Learning", "Data Visualization", "NLP"]}
        ]
    },
    "AI Engineer": {
        "description": "Integrate Large Language Models (LLMs), RAG pipelines, and generative AI capabilities into enterprise software solutions.",
        "certifications": ["LangChain & LlamaIndex AI Expert", "AWS Certified AI Practitioner", "Google Cloud GenAI Professional"],
        "hiring_companies": [
            {"name": "Perplexity / Cohere", "industry": "Generative AI Search", "hiring_focus": "Enterprise RAG & LLM Agents", "needed_skills": ["Python", "LangChain", "Vector Databases", "FastAPI"]},
            {"name": "Salesforce Einstein / SAP AI", "industry": "Enterprise Cloud CRM", "hiring_focus": "Autonomous AI Copilots", "needed_skills": ["LLMs", "Prompt Engineering", "Docker", "PyTorch"]}
        ]
    },
    "DevOps Engineer": {
        "description": "Automate CI/CD deployment pipelines, manage containerized cloud environments, and maintain zero-downtime infrastructure.",
        "certifications": ["AWS Certified DevOps Engineer - Professional", "Certified Kubernetes Administrator (CKA)", "HashiCorp Certified: Terraform Associate"],
        "hiring_companies": [
            {"name": "Datadog / Cloudflare", "industry": "Cloud Observability & Security", "hiring_focus": "Global Edge Infrastructure", "needed_skills": ["Kubernetes", "Terraform", "CI/CD", "Prometheus"]},
            {"name": "Red Hat / VMware", "industry": "Enterprise Hybrid Cloud", "hiring_focus": "Container Orchestration", "needed_skills": ["Docker", "Linux Automation", "Ansible", "Jenkins"]}
        ]
    },
    # Civil Engineering
    "Structural Engineer": {
        "description": "Perform rigorous structural analysis and reinforced concrete / steel design for commercial buildings, bridges, and industrial infrastructure.",
        "certifications": ["STAAD Pro Certified Structural Designer", "Autodesk Revit Structure Certified Professional", "ETABS Advanced Analysis Specialist"],
        "hiring_companies": [
            {"name": "Larsen & Toubro (L&T Construction)", "industry": "Infrastructure & EPC", "hiring_focus": "Mega Civil Projects & Bridges", "needed_skills": ["STAAD Pro", "RCC Design", "AutoCAD", "Structural Analysis"]},
            {"name": "AECOM / Jacobs Engineering", "industry": "Global Infrastructure Consulting", "hiring_focus": "Earthquake Resistant Structures", "needed_skills": ["ETABS", "Revit", "Steel Design", "BIM"]},
            {"name": "Tata Consulting Engineers (TCE)", "industry": "Industrial & Civil Consulting", "hiring_focus": "Power Plant Structures", "needed_skills": ["IS Codes", "Foundation Design", "AutoCAD"]}
        ]
    },
    "Site Engineer": {
        "description": "Oversee on-site construction execution, ensure strict quality standards, manage contractor safety, and prepare accurate quantity bills.",
        "certifications": ["Certified Construction Manager (CCM)", "PMP Project Management", "OSHA Construction Safety Certification"],
        "hiring_companies": [
            {"name": "DLF / Godrej Properties", "industry": "Real Estate Development", "hiring_focus": "High-Rise Residential Projects", "needed_skills": ["Site Supervision", "Quality Control", "Estimation", "AutoCAD"]},
            {"name": "Shapoorji Pallonji / Afcons", "industry": "Heavy Civil Construction", "hiring_focus": "Metro & Highway Execution", "needed_skills": ["Surveying", "Bill of Quantities", "Safety Standards"]}
        ]
    },
    "BIM & CAD Modeler": {
        "description": "Create detailed 3D architectural and engineering models, conduct multi-disciplinary clash detection, and maintain BIM documentation.",
        "certifications": ["Autodesk Certified Professional: Revit / Civil 3D", "BuildingSMART International BIM Certification", "Navisworks Clash Specialist"],
        "hiring_companies": [
            {"name": "WSP / Ramboll", "industry": "Engineering & Design Consulting", "hiring_focus": "Digital Twin & BIM 3D Modeling", "needed_skills": ["Revit", "Navisworks", "BIM 360", "Clash Detection"]},
            {"name": "AtkinsRealis / Fluor", "industry": "Global Engineering", "hiring_focus": "Multi-Disciplinary CAD Coordination", "needed_skills": ["AutoCAD", "3D Modeling", "Civil 3D"]}
        ]
    },
    # Mechanical Engineering
    "Mechanical Design Engineer": {
        "description": "Design precision mechanical components, conduct Finite Element Analysis (FEA), and create manufacturing drawings adhering to GD&T.",
        "certifications": ["Certified SolidWorks Professional (CSWP)", "Autodesk Inventor Certified Professional", "Ansys Mechanical FEA Specialist"],
        "hiring_companies": [
            {"name": "General Electric (GE Aerospace)", "industry": "Aviation & Turbines", "hiring_focus": "Jet Engine Component Design", "needed_skills": ["SolidWorks", "Ansys FEA", "GD&T", "Thermodynamics"]},
            {"name": "Siemens Energy / Alstom", "industry": "Heavy Machinery & Rail", "hiring_focus": "Precision Mechanical Assemblies", "needed_skills": ["CATIA", "CAD Modeling", "Manufacturing Processes"]},
            {"name": "Godrej & Boyce / Bharat Forge", "industry": "Advanced Manufacturing", "hiring_focus": "Tool & Die Design", "needed_skills": ["AutoCAD", "SolidWorks", "FEA Analysis"]}
        ]
    },
    "Thermal Engineer": {
        "description": "Simulate complex heat transfer and fluid airflow using computational fluid dynamics (CFD) for industrial cooling and HVAC systems.",
        "certifications": ["Ansys Fluent CFD Specialist", "ASHRAE Certified HVAC Designer", "Certified Energy Manager"],
        "hiring_companies": [
            {"name": "Dyson / Honeywell", "industry": "Consumer & Industrial Tech", "hiring_focus": "High-Efficiency Aerodynamics & Cooling", "needed_skills": ["Ansys Fluent", "CFD Modeling", "Heat Transfer"]},
            {"name": "Carrier / Daikin Airconditioning", "industry": "HVAC & Thermal Systems", "hiring_focus": "Commercial Chiller & Ventilation Design", "needed_skills": ["Thermodynamics", "HVAC Design", "Revit"]}
        ]
    },
    # Automobile Engineering
    "Automotive Design Engineer": {
        "description": "Develop innovative chassis, body panels, and powertrain layouts for next-generation passenger and commercial vehicles.",
        "certifications": ["SAE Certified Automotive Engineer", "CATIA V5 Surface Modeling Specialist", "Ansys Vehicle Dynamics Certified"],
        "hiring_companies": [
            {"name": "Tata Motors / Mahindra Automotive", "industry": "Automotive OEM", "hiring_focus": "Passenger SUV & Commercial Vehicles", "needed_skills": ["CATIA", "Chassis Design", "Vehicle Dynamics", "GD&T"]},
            {"name": "Maruti Suzuki / Hyundai R&D", "industry": "High-Volume Automotive", "hiring_focus": "Lightweight Body Packaging", "needed_skills": ["SolidWorks", "FEA Analysis", "Powertrain"]}
        ]
    },
    "Electric Vehicle (EV) Engineer": {
        "description": "Engineer high-voltage battery packs, Battery Management Systems (BMS), electric motor drives, and embedded vehicle electronics.",
        "certifications": ["ASE Certified EV Specialist", "MathWorks Certified Simulink Associate", "Certified CAN Bus & Embedded Systems Engineer"],
        "hiring_companies": [
            {"name": "Tesla / Ather Energy / Ola Electric", "industry": "Electric Mobility", "hiring_focus": "High-Density Battery & Motor Control", "needed_skills": ["BMS", "Power Electronics", "MATLAB", "Simulink", "CAN Bus"]},
            {"name": "Bosch Mobility / Continental", "industry": "Automotive Tier-1 Electronics", "hiring_focus": "EV Powertrain ECU & Firmware", "needed_skills": ["CAN Bus", "Embedded C", "Electric Drives"]}
        ]
    },
    # EEE & ECE
    "Electrical Design Engineer": {
        "description": "Design industrial control panels, PLC/SCADA automation schematics, and electrical distribution networks adhering to safety codes.",
        "certifications": ["Siemens Certified TIA Portal Programmer", "AutoCAD Electrical Certified User", "ETAP Power System Specialist"],
        "hiring_companies": [
            {"name": "Schneider Electric / ABB", "industry": "Industrial Automation & Power", "hiring_focus": "Smart Grid & Factory Automation", "needed_skills": ["PLC Programming", "SCADA", "AutoCAD Electrical", "Switchgear"]},
            {"name": "L&T Electrical & Automation / Rockwell", "industry": "Control Panel Systems", "hiring_focus": "Motor Control Centers & Instrumentation", "needed_skills": ["EPLAN", "Power Distribution", "Circuit Design"]}
        ]
    },
    "Embedded Systems Engineer": {
        "description": "Write low-level C/C++ firmware for microcontrollers, integrate hardware sensors, and optimize RTOS performance for IoT endpoints.",
        "certifications": ["ARM Certified Microcontroller Specialist", "Embedded Linux Foundation Certified", "Cisco CCNA / IoT Professional"],
        "hiring_companies": [
            {"name": "Qualcomm / Texas Instruments", "industry": "Semiconductors & IoT", "hiring_focus": "Ultra-Low Power Wireless SoC Firmware", "needed_skills": ["Embedded C", "ARM Cortex", "RTOS", "Microcontrollers"]},
            {"name": "Samsung / NXP Semiconductors", "industry": "Consumer & Automotive Electronics", "hiring_focus": "Connected Radar & Smart Sensors", "needed_skills": ["Signal Integrity", "PCB Layout", "Hardware Debugging"]}
        ]
    }
}

def get_role_enrichment(role: str, req_skills: List[str]) -> Dict[str, Any]:
    if role in JOB_ROLE_ENRICHMENT:
        return JOB_ROLE_ENRICHMENT[role]
    
    # Keyword based branch matching
    rl = role.lower()
    if any(k in rl for k in ["civil", "structural", "site", "geotechnical", "bim", "cad"]):
        return {
            "description": f"Lead engineering design, site supervision, and structural execution for industry-grade {role} infrastructure.",
            "certifications": ["Autodesk Revit / Civil 3D Professional", "STAAD Pro Certified Structural Designer", "PMP Project Management"],
            "hiring_companies": [
                {"name": "L&T Construction", "industry": "Infrastructure & EPC", "hiring_focus": "Mega Civil Projects", "needed_skills": req_skills[:4]},
                {"name": "Tata Projects / AECOM", "industry": "Urban Infrastructure", "hiring_focus": "Smart Cities & BIM Planning", "needed_skills": req_skills[1:5]}
            ]
        }
    elif any(k in rl for k in ["mech", "thermal", "hvac", "piping", "manufacturing", "quality"]):
        return {
            "description": f"Perform mechanical design, finite element simulations, and precision manufacturing workflows for {role} systems.",
            "certifications": ["Certified SolidWorks Professional (CSWP)", "Ansys Mechanical FEA Specialist", "Six Sigma Green Belt"],
            "hiring_companies": [
                {"name": "General Electric / Siemens", "industry": "Industrial Equipment", "hiring_focus": "Turbine & Heavy Machinery Design", "needed_skills": req_skills[:4]},
                {"name": "Godrej & Boyce / Bosch", "industry": "Advanced Manufacturing", "hiring_focus": "Precision Mechanical Assembly", "needed_skills": req_skills[1:5]}
            ]
        }
    elif any(k in rl for k in ["auto", "vehicle", "powertrain", "ev", "electric vehicle"]):
        return {
            "description": f"Engineer next-generation mobility solutions, chassis dynamics, and clean energy powertrain layouts for {role}.",
            "certifications": ["SAE Automotive Engineer", "MathWorks Simulink Associate", "CATIA Surface Modeling Expert"],
            "hiring_companies": [
                {"name": "Tata Motors / Mahindra EV", "industry": "Automotive OEM", "hiring_focus": "Next-Gen EV Powertrain & Chassis", "needed_skills": req_skills[:4]},
                {"name": "Bosch Mobility / Tesla", "industry": "Electric Mobility & R&D", "hiring_focus": "Vehicle Dynamics & ECU Firmware", "needed_skills": req_skills[1:5]}
            ]
        }
    elif any(k in rl for k in ["electrical", "power", "plc", "automation", "eee"]):
        return {
            "description": f"Design industrial automation schematics, substation power distribution networks, and control panels for {role}.",
            "certifications": ["Siemens TIA Portal Automation Certified", "ETAP Power System Specialist", "AutoCAD Electrical Certified"],
            "hiring_companies": [
                {"name": "Schneider Electric / ABB", "industry": "Energy Management & Automation", "hiring_focus": "Smart Grid & SCADA Systems", "needed_skills": req_skills[:4]},
                {"name": "L&T Electrical & Automation", "industry": "Control Panels", "hiring_focus": "Switchgear & PLC Programming", "needed_skills": req_skills[1:5]}
            ]
        }
    elif any(k in rl for k in ["vlsi", "embedded", "rf", "telecom", "ece"]):
        return {
            "description": f"Develop SoC hardware architectures, ASIC layouts, and low-level firmware for {role} devices.",
            "certifications": ["ARM Cortex Certified Engineer", "Cadence VLSI IC Designer", "Cisco Certified Network Associate (CCNA)"],
            "hiring_companies": [
                {"name": "Qualcomm / Texas Instruments", "industry": "Semiconductors", "hiring_focus": "System-on-Chip & Embedded Firmware", "needed_skills": req_skills[:4]},
                {"name": "Intel / Samsung Semiconductor", "industry": "Hardware R&D", "hiring_focus": "RF Transceivers & Microcontrollers", "needed_skills": req_skills[1:5]}
            ]
        }
    elif any(k in rl for k in ["data", "ml", "ai", "machine learning"]):
        return {
            "description": f"Build predictive statistical models, machine learning algorithms, and big data processing pipelines for {role}.",
            "certifications": ["AWS Certified Machine Learning", "Google Cloud ML Engineer", "TensorFlow Developer Certificate"],
            "hiring_companies": [
                {"name": "Google AI / OpenAI", "industry": "Artificial Intelligence", "hiring_focus": "Foundation Models & Scalable AI", "needed_skills": req_skills[:4]},
                {"name": "McKinsey / Mu Sigma", "industry": "Data Analytics", "hiring_focus": "Enterprise Predictive Analytics", "needed_skills": req_skills[1:5]}
            ]
        }
    else:
        return {
            "description": f"Spearhead system design, feature implementation, and scalable engineering workflows tailored for {role}.",
            "certifications": ["AWS Certified Solutions Architect", "Professional Agile Leadership", "Industry Certified Specialist"],
            "hiring_companies": [
                {"name": "Google / Microsoft", "industry": "Global Tech", "hiring_focus": "Enterprise Scalability & Cloud Architecture", "needed_skills": req_skills[:4]},
                {"name": "Amazon / Infosys", "industry": "Cloud & IT Services", "hiring_focus": "Digital Transformation & High-Volume APIs", "needed_skills": req_skills[1:5]}
            ]
        }

def enrich_backend_company(comp: Dict[str, Any], role: str) -> Dict[str, Any]:
    name = comp.get("name", "Enterprise Recruiter")
    ind = comp.get("industry", "").lower()
    rl = role.lower()
    
    pkg = "Tier-1 Enterprise Scheme ($120k - $180k / ₹15L - ₹30L+ PA)"
    tier = "average"
    tier_label = "⚡ Average Tier ($80k - $140k / ₹10L - ₹22L PA)"
    rounds = [
        "Round 1: Online Technical Assessment (Core Aptitude & Coding)",
        "Round 2: Technical System Design & Deep Dive",
        "Round 3: Behavioral & Culture Fitment Round"
    ]
    criteria = "Strong foundation in core technical competencies, problem-solving speed, and system architecture scalability."

    if any(k in ind for k in ["cloud", "search", "e-commerce", "tech"]) or any(k in name for k in ["Google", "Amazon", "Microsoft", "Netflix", "Flipkart"]):
        pkg = "Tier-1 Big Tech / Cloud ($160k - $250k+ / ₹28L - ₹50L+ PA)"
        tier = "top"
        tier_label = "🔥 Top Placement Tier ($160k+ / ₹28L+ PA)"
        rounds = [
            "Round 1: Online Assessment (LeetCode Medium/Hard DSA)",
            "Round 2: Technical Machine Coding / System Architecture",
            "Round 3: Bar Raiser & Leadership Principles Interview"
        ]
        criteria = "Asymptotic code efficiency, distributed system scalability, concurrency management, and clean code aesthetics."
    elif any(k in ind for k in ["consulting", "services"]) or any(k in name for k in ["Infosys", "TCS", "Wipro", "Accenture", "Cognizant"]):
        pkg = "Global IT Consulting & Digital Modernization (₹8L - ₹18L PA)"
        tier = "average"
        tier_label = "⚡ Average Tier (₹8L - ₹18L PA)"
        rounds = [
            "Round 1: Cognitive Aptitude & Technical MCQs",
            "Round 2: Live Hands-on Coding & Project Walkthrough",
            "Round 3: HR Discussion & Client Deployment Readiness"
        ]
        criteria = "Framework versatility, agile workflow compliance, strong communication, and adaptability across client tech stacks."
    elif any(k in rl for k in ["civil", "structural", "site", "bim"]) or any(k in ind for k in ["infrastructure", "epc"]) or any(k in name for k in ["L&T", "Tata Projects"]):
        if any(k in name for k in ["L&T", "AECOM", "Jacobs"]):
            pkg = "Mega EPC & Global Consulting (₹12L - ₹24L+ PA)"
            tier = "top"
            tier_label = "🔥 Top Placement Tier (₹12L - ₹24L+ PA)"
        else:
            pkg = "Core EPC & Infrastructure Projects (₹7L - ₹15L PA)"
            tier = "average"
            tier_label = "⚡ Average Tier (₹7L - ₹15L PA)"
        rounds = [
            "Round 1: Core Technical Written Test (IS Codes & Structural Theory)",
            "Round 2: CAD / BIM Software Walkthrough & Portfolio Review",
            "Round 3: Project Execution, Safety Standards & HR Round"
        ]
        criteria = "Mastery of IS/Euro structural codes, hands-on expertise in STAAD Pro/Revit/ETABS, and on-site estimation precision."
    elif any(k in rl for k in ["mech", "auto", "ev", "thermal"]) or any(k in ind for k in ["automotive", "manufacturing"]) or any(k in name for k in ["Tata Motors", "GE", "Bosch", "Mahindra"]):
        if any(k in name for k in ["GE", "Bosch", "Tesla", "Siemens"]):
            pkg = "Global R&D & Advanced OEMs (₹14L - ₹28L+ PA)"
            tier = "top"
            tier_label = "🔥 Top Placement Tier (₹14L - ₹28L+ PA)"
        else:
            pkg = "Core Automotive & Manufacturing OEMs (₹8L - ₹16L PA)"
            tier = "average"
            tier_label = "⚡ Average Tier (₹8L - ₹16L PA)"
        rounds = [
            "Round 1: Core Technical Assessment (Thermodynamics / SOM / GD&T)",
            "Round 2: CAD Modeling & FEA Simulation Review",
            "Round 3: Technical R&D Panel & Leadership Fitment"
        ]
        criteria = "Deep understanding of Geometric Dimensioning & Tolerancing (GD&T), finite element validation, and material selection."
    elif any(k in rl for k in ["ai", "ml", "data"]) or any(k in ind for k in ["artificial intelligence"]) or any(k in name for k in ["OpenAI", "NVIDIA", "McKinsey"]):
        pkg = "AI & Deep Learning R&D ($170k - $280k+ / ₹32L - ₹60L+ PA)"
        tier = "top"
        tier_label = "🔥 Top Placement Tier ($170k+ / ₹32L+ PA)"
        rounds = [
            "Round 1: Machine Learning Algorithm & Python Coding Challenge",
            "Round 2: ML System Design & Real-Time Inference Case Study",
            "Round 3: Research Architecture & Leadership Review"
        ]
        criteria = "Transformer architecture optimization, loss function tuning, feature engineering, and GPU distributed training."
    elif any(k in rl for k in ["electrical", "embedded", "vlsi"]) or any(k in ind for k in ["semiconductors", "automation"]) or any(k in name for k in ["Qualcomm", "Schneider", "ABB", "Intel"]):
        if any(k in name for k in ["Qualcomm", "Intel", "Texas"]):
            pkg = "Semiconductors & SoC Hardware ($140k - $220k / ₹22L - ₹45L+ PA)"
            tier = "top"
            tier_label = "🔥 Top Placement Tier ($140k+ / ₹22L+ PA)"
        else:
            pkg = "Industrial Automation & Power Control (₹9L - ₹18L PA)"
            tier = "average"
            tier_label = "⚡ Average Tier (₹9L - ₹18L PA)"
        rounds = [
            "Round 1: Online Technical Test (Embedded C, Digital Logic & Circuits)",
            "Round 2: Firmware Architecture & Hardware Debugging",
            "Round 3: Technical Director & Behavioral Round"
        ]
        criteria = "Low-level memory optimization, RTOS concurrency, hardware-software co-design, and circuit troubleshooting."

    if comp.get("expected_pkg", "") in ["4.5L", "Entry", "Starter"] or any(k in comp.get("expected_pkg", "") for k in ["4.5L", "Entry", "Starter"]):
        tier = "low"
        tier_label = "🎯 Entry / Low Tier (₹4.5L - ₹7.5L PA)"

    exp = "0 - 3 Years (Freshers & Associate Engineers)"
    if tier == "top":
        if any(k in rl for k in ["civil", "structural", "bim"]):
            exp = "2 - 6 Years (Mega Project Execution & BIM Mastery)"
        elif any(k in rl for k in ["mech", "auto", "ev"]):
            exp = "2 - 5 Years (Advanced R&D / Thermal FEA & GD&T)"
        else:
            exp = "1 - 5 Years (Proven Scalability & Core System Architecture)"
    elif tier == "average":
        exp = "0 - 3 Years (Mid-Level Engineer / Project Ready)"
    elif tier == "low":
        exp = "0 - 1 Year (Freshers / Trainee / Junior Associate)"

    comp_copy = dict(comp)
    if "expected_pkg" not in comp_copy:
        comp_copy["expected_pkg"] = pkg
    if "tier" not in comp_copy:
        comp_copy["tier"] = tier
    if "tier_label" not in comp_copy:
        comp_copy["tier_label"] = tier_label
    if "experience_required" not in comp_copy:
        comp_copy["experience_required"] = exp
    if "interview_rounds" not in comp_copy:
        comp_copy["interview_rounds"] = rounds
    if "evaluation_criteria" not in comp_copy:
        comp_copy["evaluation_criteria"] = criteria
    return comp_copy

def recommend_jobs(user_skills: List[str]) -> List[Dict[str, Any]]:
    recommendations = []
    
    for role, req_skills in JOB_ROLE_SKILLS.items():
        matched_skills = [s for s in req_skills if is_skill_matched(s, user_skills)]
        
        if len(req_skills) > 0:
            match_pct = round((len(matched_skills) / len(req_skills)) * 100.0, 1)
        else:
            match_pct = 0.0
            
        enrichment = get_role_enrichment(role, req_skills)
        companies = [enrich_backend_company(c, role) for c in enrichment["hiring_companies"]]
        
        has_top = any(c.get("tier") == "top" for c in companies)
        has_avg = any(c.get("tier") == "average" for c in companies)
        has_low = any(c.get("tier") == "low" for c in companies)

        if not has_top:
            companies.insert(0, enrich_backend_company({
                "name": "Global Tech Big 4 / Dream Product OEM",
                "industry": "Enterprise Product R&D",
                "hiring_focus": "Advanced Scalability & High-Performance Core Systems",
                "needed_skills": req_skills[:4],
                "tier": "top",
                "tier_label": "🔥 Top Placement Tier ($160k+ / ₹28L+ PA)",
                "expected_pkg": "Tier-1 Dream Scheme ($160k - $250k+ / ₹28L - ₹50L+ PA)",
                "experience_required": "1 - 5 Years (Proven Scalability & Core System Architecture)"
            }, role))

        if not has_avg:
            companies.append(enrich_backend_company({
                "name": "Standard Enterprise IT / Regional Mid-Tier OEM",
                "industry": "Enterprise Engineering Solutions",
                "hiring_focus": "Core System Implementation & Agile Project Delivery",
                "needed_skills": req_skills[1:5],
                "tier": "average",
                "tier_label": "⚡ Average Tier (₹8L - ₹16L PA)",
                "expected_pkg": "Standard Scale Scheme ($80k - $130k / ₹8L - ₹16L PA)",
                "experience_required": "0 - 3 Years (Mid-Level Engineer / Project Ready)"
            }, role))

        if not has_low:
            companies.append({
                "name": "Entry Associate Mass Recruiters / Junior Operations",
                "industry": "System Support & Maintenance",
                "expected_pkg": "Entry / Low Tier Scheme ($45k - $65k / ₹4.5L - ₹7.5L PA)",
                "tier": "low",
                "tier_label": "🎯 Entry / Low Tier (₹4.5L - ₹7.5L PA)",
                "experience_required": "0 - 1 Year (Freshers / Trainee / Junior Associate)",
                "hiring_focus": "Core Fundamentals, Routine Maintenance & Automated Testing",
                "needed_skills": req_skills[:3],
                "interview_rounds": [
                    "Round 1: Cognitive Aptitude & Basic Syntax MCQs",
                    "Round 2: Fundamental Technical & Logic Interview",
                    "Round 3: General HR & Onboarding Readiness"
                ],
                "evaluation_criteria": "Clear grasp of core foundational concepts, logical reasoning, and adaptability to team guidelines."
            })
        
        recommendations.append({
            "job_title": role,
            "match_percentage": match_pct,
            "required_skills": req_skills,
            "matched_skills": matched_skills,
            "description": enrichment["description"],
            "certifications": enrichment["certifications"],
            "hiring_companies": companies
        })
        
    # Sort descending by match percentage
    recommendations.sort(key=lambda x: x["match_percentage"], reverse=True)
    return recommendations
