export function enrichJobDetails(job) {
  const title = job.job_title || 'Software Engineer';
  const rl = title.toLowerCase();
  const req = job.required_skills || [];

  let scope = `Own end-to-end architecture, implementation, testing, and production reliability for ${title} initiatives across cross-functional product teams.`;
  let salaryRange = '$75k – $165k / ₹8L – ₹28L PA (varies by tier & experience)';
  let certs = ['AWS Certified Cloud Practitioner', 'Professional Scrum / Agile', 'System Design & Architecture'];
  let companies = [
    {
      name: 'Google / Microsoft',
      industry: 'Global Product & Cloud',
      tier: 'top',
      tier_label: 'Top Tier',
      expected_pkg: '$150k – $240k / ₹26L – ₹48L PA',
      experience_required: '2 – 5 Years',
      hiring_focus: 'High-scale distributed systems, clean architecture, and product velocity.',
      needed_skills: req.slice(0, 4),
      interview_rounds: [
        'Round 1: Online Coding & Problem-Solving Assessment',
        'Round 2: System Architecture & Deep Technical Dive',
        'Round 3: Engineering Culture & Leadership Review',
      ],
      evaluation_criteria: 'Algorithmic clarity, scalability trade-offs, and production ownership.',
    },
    {
      name: 'Zoho / Freshworks / Mid-Tier Product',
      industry: 'SaaS & Enterprise Software',
      tier: 'average',
      tier_label: 'Mid Tier',
      expected_pkg: '$85k – $135k / ₹10L – ₹20L PA',
      experience_required: '0 – 3 Years',
      hiring_focus: 'Full-lifecycle feature delivery, API reliability, and customer impact.',
      needed_skills: req.slice(1, 5),
      interview_rounds: [
        'Round 1: Practical Coding & SQL/API Screening',
        'Round 2: Project Walkthrough & Live Debugging',
        'Round 3: Hiring Manager & Team Fit',
      ],
      evaluation_criteria: 'Hands-on framework fluency, debugging speed, and clean code.',
    },
    {
      name: 'TCS / Infosys / Wipro (Digital)',
      industry: 'IT Services & Consulting',
      tier: 'low',
      tier_label: 'Entry / Starter',
      expected_pkg: '$50k – $75k / ₹4.5L – ₹8.5L PA',
      experience_required: '0 – 1 Year (Fresher)',
      hiring_focus: 'Core programming fundamentals, agile delivery, and client readiness.',
      needed_skills: req.slice(0, 3),
      interview_rounds: [
        'Round 1: Cognitive Aptitude & Coding Basics',
        'Round 2: Core Technical & Project Discussion',
        'Round 3: HR & Onboarding Readiness',
      ],
      evaluation_criteria: 'Strong fundamentals, willingness to learn, and communication clarity.',
    },
  ];

  if (rl.includes('ai') || rl.includes('ml') || rl.includes('nlp') || rl.includes('vision') || rl.includes('data')) {
    scope = `Design data pipelines, train and evaluate statistical/ML models, and deploy low-latency AI inference services for ${title} workflows.`;
    salaryRange = '$90k – $195k / ₹10L – ₹38L PA (varies by tier & experience)';
    certs = ['TensorFlow Developer Certificate', 'AWS Certified Machine Learning', 'Hugging Face NLP Course'];
    companies[0] = {
      ...companies[0],
      name: 'NVIDIA / Google DeepMind / OpenAI',
      industry: 'AI Research & Applied ML',
      expected_pkg: '$170k – $280k / ₹30L – ₹55L PA',
      hiring_focus: 'Model optimization, NLP/CV pipelines, and scalable inference.',
    };
    companies[1] = {
      ...companies[1],
      name: 'Fractal / Mu Sigma / Tiger Analytics',
      industry: 'Data Science & AI Consulting',
      expected_pkg: '$90k – $145k / ₹10L – ₹22L PA',
      hiring_focus: 'Predictive modeling, feature engineering, and business KPIs.',
    };
  } else if (rl.includes('devops') || rl.includes('cloud') || rl.includes('reliability')) {
    scope = `Automate infrastructure-as-code, CI/CD pipelines, container orchestration, and 99.99% observability for ${title} platforms.`;
    salaryRange = '$95k – $185k / ₹12L – ₹34L PA';
    certs = ['AWS Solutions Architect', 'Certified Kubernetes Administrator (CKA)', 'HashiCorp Terraform Associate'];
  } else if (rl.includes('frontend') || rl.includes('ui/ux')) {
    scope = `Craft accessible, responsive interfaces, component design systems, and high-Core-Web-Vitals experiences for ${title} products.`;
    salaryRange = '$70k – $150k / ₹7L – ₹24L PA';
    certs = ['Meta Front-End Developer', 'Google UX Design Certificate', 'Web Accessibility (WCAG) Specialist'];
  } else if (rl.includes('structural') || rl.includes('mechanical') || rl.includes('embedded')) {
    scope = `Execute domain-specific engineering design, simulation validation, and compliance testing for ${title} projects.`;
    salaryRange = '$65k – $135k / ₹6L – ₹20L PA';
    certs = ['Autodesk / SolidWorks Professional', 'ISO Quality Standards', 'Project Management (PMP)'];
    companies[0].name = 'L&T / Bosch / Qualcomm';
    companies[1].name = 'Tata Technologies / Siemens';
  }

  return {
    ...job,
    scope: job.scope || scope,
    salary_range: job.salary_range || salaryRange,
    certifications: job.certifications?.length ? job.certifications : certs,
    hiring_companies: job.hiring_companies?.length ? job.hiring_companies : companies,
  };
}
