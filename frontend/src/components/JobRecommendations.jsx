import React, { useState, useEffect } from 'react';
import { Briefcase, TrendingUp, CheckCircle, ExternalLink, ShieldCheck, Search, Filter, Sparkles, Award, X, Building2, CheckCircle2, XCircle, BookOpen, Target, Cpu } from 'lucide-react';

export default function JobRecommendations({ jobRecommendations }) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterTier, setFilterTier] = useState('all');
  const [companyTierFilter, setCompanyTierFilter] = useState('all');
  const [selectedJob, setSelectedJob] = useState(null);

  useEffect(() => {
    if (selectedJob) {
      document.body.style.overflow = 'hidden';
      setCompanyTierFilter('all');
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [selectedJob]);

  if (!jobRecommendations || jobRecommendations.length === 0) return null;

  const getMatchBadge = (pct) => {
    if (pct >= 90) return { bg: 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 shadow-emerald-500/10', label: '🔥 Prime Match', tier: 'top' };
    if (pct >= 80) return { bg: 'bg-cyan-500/20 border-cyan-500/40 text-cyan-300 shadow-cyan-500/10', label: '⚡ High Match', tier: 'high' };
    return { bg: 'bg-amber-500/20 border-amber-500/40 text-amber-300 shadow-amber-500/10', label: '🎯 Potential Match', tier: 'potential' };
  };

  const enrichCompany = (comp, jobTitle = '') => {
    const name = comp.name || 'Enterprise Recruiter';
    const ind = (comp.industry || '').toLowerCase();
    const role = jobTitle.toLowerCase();
    
    let pkg = 'Tier-1 Enterprise Scheme ($120k - $180k / ₹15L - ₹30L+ PA)';
    let tier = 'average';
    let tier_label = '⚡ Average Tier ($80k - $140k / ₹10L - ₹22L PA)';
    let rounds = [
      'Round 1: Online Technical Assessment (Core Aptitude & Coding)',
      'Round 2: Technical System Design & Deep Dive',
      'Round 3: Behavioral & Culture Fitment Round'
    ];
    let criteria = 'Strong foundation in core technical competencies, problem-solving speed, and system architecture scalability.';

    if (ind.includes('cloud') || ind.includes('search') || ind.includes('e-commerce') || ind.includes('tech') || name.includes('Google') || name.includes('Amazon') || name.includes('Microsoft') || name.includes('Netflix') || name.includes('Flipkart')) {
      pkg = 'Tier-1 Big Tech / Cloud ($160k - $250k+ / ₹28L - ₹50L+ PA)';
      tier = 'top';
      tier_label = '🔥 Top Placement Tier ($160k+ / ₹28L+ PA)';
      rounds = [
        'Round 1: Online Assessment (LeetCode Medium/Hard DSA)',
        'Round 2: Technical Machine Coding / System Architecture',
        'Round 3: Bar Raiser & Leadership Principles Interview'
      ];
      criteria = 'Asymptotic code efficiency, distributed system scalability, concurrency management, and clean code aesthetics.';
    } else if (ind.includes('consulting') || ind.includes('services') || name.includes('Infosys') || name.includes('TCS') || name.includes('Wipro') || name.includes('Accenture') || name.includes('Cognizant')) {
      pkg = 'Global IT Consulting & Digital Modernization (₹8L - ₹18L PA)';
      tier = 'average';
      tier_label = '⚡ Average Tier (₹8L - ₹18L PA)';
      rounds = [
        'Round 1: Cognitive Aptitude & Technical MCQs',
        'Round 2: Live Hands-on Coding & Project Walkthrough',
        'Round 3: HR Discussion & Client Deployment Readiness'
      ];
      criteria = 'Framework versatility, agile workflow compliance, strong communication, and adaptability across client tech stacks.';
    } else if (role.includes('civil') || role.includes('structural') || role.includes('site') || role.includes('bim') || ind.includes('infrastructure') || ind.includes('epc') || name.includes('L&T') || name.includes('Tata Projects')) {
      if (name.includes('L&T') || name.includes('AECOM') || name.includes('Jacobs') || name.includes('Fluor')) {
        pkg = 'Mega EPC & Global Consulting (₹12L - ₹24L+ PA)';
        tier = 'top';
        tier_label = '🔥 Top Placement Tier (₹12L - ₹24L+ PA)';
      } else {
        pkg = 'Core EPC & Infrastructure Projects (₹7L - ₹15L PA)';
        tier = 'average';
        tier_label = '⚡ Average Tier (₹7L - ₹15L PA)';
      }
      rounds = [
        'Round 1: Core Technical Written Test (IS Codes & Structural Theory)',
        'Round 2: CAD / BIM Software Walkthrough & Portfolio Review',
        'Round 3: Project Execution, Safety Standards & HR Round'
      ];
      criteria = 'Mastery of IS/Euro structural codes, hands-on expertise in STAAD Pro/Revit/ETABS, and on-site estimation precision.';
    } else if (role.includes('mech') || role.includes('auto') || role.includes('ev') || role.includes("thermal") || ind.includes('automotive') || ind.includes('manufacturing') || name.includes('Tata Motors') || name.includes('GE') || name.includes('Bosch') || name.includes('Mahindra')) {
      if (name.includes('GE') || name.includes('Bosch') || name.includes('Tesla') || name.includes('Siemens')) {
        pkg = 'Global R&D & Advanced OEMs (₹14L - ₹28L+ PA)';
        tier = 'top';
        tier_label = '🔥 Top Placement Tier (₹14L - ₹28L+ PA)';
      } else {
        pkg = 'Core Automotive & Manufacturing OEMs (₹8L - ₹16L PA)';
        tier = 'average';
        tier_label = '⚡ Average Tier (₹8L - ₹16L PA)';
      }
      rounds = [
        'Round 1: Core Technical Assessment (Thermodynamics / SOM / GD&T)',
        'Round 2: CAD Modeling & FEA Simulation Review',
        'Round 3: Technical R&D Panel & Leadership Fitment'
      ];
      criteria = 'Deep understanding of Geometric Dimensioning & Tolerancing (GD&T), finite element validation, and material selection.';
    } else if (role.includes('ai') || role.includes('ml') || role.includes('data') || ind.includes('artificial intelligence') || name.includes('OpenAI') || name.includes('NVIDIA') || name.includes('McKinsey')) {
      pkg = 'AI & Deep Learning R&D ($170k - $280k+ / ₹32L - ₹60L+ PA)';
      tier = 'top';
      tier_label = '🔥 Top Placement Tier ($170k+ / ₹32L+ PA)';
      rounds = [
        'Round 1: Machine Learning Algorithm & Python Coding Challenge',
        'Round 2: ML System Design & Real-Time Inference Case Study',
        'Round 3: Research Architecture & Leadership Review'
      ];
      criteria = 'Transformer architecture optimization, loss function tuning, feature engineering, and GPU distributed training.';
    } else if (role.includes('electrical') || role.includes('embedded') || role.includes('vlsi') || ind.includes('semiconductors') || ind.includes('automation') || name.includes('Qualcomm') || name.includes('Schneider') || name.includes('ABB') || name.includes('Intel')) {
      if (name.includes('Qualcomm') || name.includes('Intel') || name.includes('Texas') || name.includes('Samsung')) {
        pkg = 'Semiconductors & SoC Hardware ($140k - $220k / ₹22L - ₹45L+ PA)';
        tier = 'top';
        tier_label = '🔥 Top Placement Tier ($140k+ / ₹22L+ PA)';
      } else {
        pkg = 'Industrial Automation & Power Control (₹9L - ₹18L PA)';
        tier = 'average';
        tier_label = '⚡ Average Tier (₹9L - ₹18L PA)';
      }
      rounds = [
        'Round 1: Online Technical Test (Embedded C, Digital Logic & Circuits)',
        'Round 2: Firmware Architecture & Hardware Debugging',
        'Round 3: Technical Director & Behavioral Round'
      ];
      criteria = 'Low-level memory optimization, RTOS concurrency, hardware-software co-design, and circuit troubleshooting.';
    }

    if (comp.expected_pkg && (comp.expected_pkg.includes('4.5L') || comp.expected_pkg.includes('Entry') || comp.expected_pkg.includes('Starter'))) {
      tier = 'low';
      tier_label = '🎯 Entry / Low Tier (₹4.5L - ₹7.5L PA)';
    }

    let exp = '0 - 3 Years (Freshers & Associate Engineers)';
    if (tier === 'top') {
      if (role.includes('civil') || role.includes('structural') || role.includes('bim')) {
        exp = '2 - 6 Years (Mega Project Execution & BIM Mastery)';
      } else if (role.includes('mech') || role.includes('auto') || role.includes('ev')) {
        exp = '2 - 5 Years (Advanced R&D / Thermal FEA & GD&T)';
      } else {
        exp = '1 - 5 Years (Proven Scalability & Core System Architecture)';
      }
    } else if (tier === 'average') {
      exp = '0 - 3 Years (Mid-Level Engineer / Project Ready)';
    } else if (tier === 'low') {
      exp = '0 - 1 Year (Freshers / Trainee / Junior Associate)';
    }

    return {
      ...comp,
      expected_pkg: comp.expected_pkg || pkg,
      tier: comp.tier || tier,
      tier_label: comp.tier_label || tier_label,
      experience_required: comp.experience_required || exp,
      interview_rounds: comp.interview_rounds || rounds,
      evaluation_criteria: comp.evaluation_criteria || criteria
    };
  };

  const enrichJobDetails = (job) => {
    const rl = job.job_title.toLowerCase();
    const req = job.required_skills || [];
    
    let desc = `Spearhead system design, feature implementation, and scalable engineering workflows tailored for ${job.job_title}.`;
    let certs = ["AWS Certified Solutions Architect", "Professional Agile Leadership", "Industry Certified Specialist"];
    let companies = [
      { name: "Google / Microsoft", industry: "Global Tech", hiring_focus: "Enterprise Scalability & Cloud Architecture", needed_skills: req.slice(0, 4) },
      { name: "Amazon / Infosys", industry: "Cloud & IT Services", hiring_focus: "Digital Transformation & High-Volume APIs", needed_skills: req.slice(1, 5) }
    ];

    if (rl.includes("civil") || rl.includes("structural") || rl.includes("site") || rl.includes("bim")) {
      desc = `Lead structural analysis, on-site execution supervision, and BIM 3D modeling for major residential and commercial infrastructure projects.`;
      certs = ["Autodesk Revit / Civil 3D Professional", "STAAD Pro Certified Structural Designer", "PMP Project Management"];
      companies = [
        { name: "L&T Construction", industry: "Infrastructure & EPC", hiring_focus: "Mega Civil Projects & Bridges", needed_skills: req.slice(0, 4) },
        { name: "Tata Projects / AECOM", industry: "Urban Infrastructure", hiring_focus: "Smart Cities & BIM Planning", needed_skills: req.slice(1, 5) }
      ];
    } else if (rl.includes("mech") || rl.includes("thermal") || rl.includes("hvac") || rl.includes("manufacturing")) {
      desc = `Perform mechanical CAD modeling, thermal finite element simulations, and precision manufacturing workflows adhering to strict quality codes.`;
      certs = ["Certified SolidWorks Professional (CSWP)", "Ansys Mechanical FEA Specialist", "Six Sigma Green Belt"];
      companies = [
        { name: "General Electric / Siemens", industry: "Industrial Equipment", hiring_focus: "Turbine & Heavy Machinery Design", needed_skills: req.slice(0, 4) },
        { name: "Godrej & Boyce / Bosch", industry: "Advanced Manufacturing", hiring_focus: "Precision Mechanical Assembly", needed_skills: req.slice(1, 5) }
      ];
    } else if (rl.includes("auto") || rl.includes("ev") || rl.includes("powertrain")) {
      desc = `Engineer next-generation automotive chassis dynamics, high-voltage EV battery packaging, and clean energy powertrain control systems.`;
      certs = ["SAE Automotive Engineer", "MathWorks Simulink Associate", "CATIA Surface Modeling Expert"];
      companies = [
        { name: "Tata Motors / Mahindra EV", industry: "Automotive OEM", hiring_focus: "Next-Gen EV Powertrain & Chassis", needed_skills: req.slice(0, 4) },
        { name: "Bosch Mobility / Tesla", industry: "Electric Mobility & R&D", hiring_focus: "Vehicle Dynamics & ECU Firmware", needed_skills: req.slice(1, 5) }
      ];
    } else if (rl.includes("electrical") || rl.includes("power") || rl.includes("plc") || rl.includes("eee")) {
      desc = `Design industrial PLC automation schematics, substation high-voltage distribution grids, and switchgear control panel layouts.`;
      certs = ["Siemens TIA Portal Automation Certified", "ETAP Power System Specialist", "AutoCAD Electrical Certified User"];
      companies = [
        { name: "Schneider Electric / ABB", industry: "Energy Management", hiring_focus: "Smart Grid & Factory Automation", needed_skills: req.slice(0, 4) },
        { name: "L&T Electrical & Automation", industry: "Control Panels", hiring_focus: "Switchgear & Motor Control Centers", needed_skills: req.slice(1, 5) }
      ];
    } else if (rl.includes("vlsi") || rl.includes("embedded") || rl.includes("rf") || rl.includes("ece")) {
      desc = `Develop low-power SoC hardware architectures, ASIC layouts, and real-time embedded C/C++ firmware for connected IoT endpoints.`;
      certs = ["ARM Cortex Certified Engineer", "Cadence VLSI IC Designer", "Cisco Certified Network Associate (CCNA)"];
      companies = [
        { name: "Qualcomm / Texas Instruments", industry: "Semiconductors", hiring_focus: "System-on-Chip & Embedded Firmware", needed_skills: req.slice(0, 4) },
        { name: "Intel / Samsung Semiconductor", industry: "Hardware R&D", hiring_focus: "RF Transceivers & Microcontrollers", needed_skills: req.slice(1, 5) }
      ];
    } else if (rl.includes("data") || rl.includes("ml") || rl.includes("ai")) {
      desc = `Build statistical forecasting algorithms, large language model integrations, and scalable big data processing pipelines.`;
      certs = ["AWS Certified Machine Learning", "Google Cloud ML Engineer", "TensorFlow Developer Certificate"];
      companies = [
        { name: "Google AI / OpenAI", industry: "Artificial Intelligence", hiring_focus: "Foundation Models & Scalable AI", needed_skills: req.slice(0, 4) },
        { name: "McKinsey / Mu Sigma", industry: "Data Analytics", hiring_focus: "Enterprise Predictive Analytics", needed_skills: req.slice(1, 5) }
      ];
    }

    const baseCompanies = job.hiring_companies && job.hiring_companies.length > 0 ? job.hiring_companies : companies;
    let enrichedCompanies = baseCompanies.map(c => enrichCompany(c, job.job_title));

    // Ensure all 3 tiers exist so user can view top, average, and low with full information
    const hasTop = enrichedCompanies.some(c => c.tier === 'top');
    const hasAvg = enrichedCompanies.some(c => c.tier === 'average');
    const hasLow = enrichedCompanies.some(c => c.tier === 'low');

    if (!hasTop) {
      enrichedCompanies.unshift(enrichCompany({
        name: "Global Tech Big 4 / Dream Product OEM",
        industry: "Enterprise Product R&D",
        hiring_focus: "Advanced Scalability & High-Performance Core Systems",
        needed_skills: req.slice(0, 4),
        experience_required: "1 - 5 Years (Proven Scalability & Core System Architecture)"
      }, job.job_title));
      enrichedCompanies[0].tier = 'top';
      enrichedCompanies[0].tier_label = '🔥 Top Placement Tier ($160k+ / ₹28L+ PA)';
      enrichedCompanies[0].expected_pkg = 'Tier-1 Dream Scheme ($160k - $250k+ / ₹28L - ₹50L+ PA)';
    }

    if (!hasAvg) {
      enrichedCompanies.push(enrichCompany({
        name: "Standard Enterprise IT / Regional Mid-Tier OEM",
        industry: "Enterprise Engineering Solutions",
        hiring_focus: "Core System Implementation & Agile Project Delivery",
        needed_skills: req.slice(1, 5),
        experience_required: "0 - 3 Years (Mid-Level Engineer / Project Ready)"
      }, job.job_title));
      const idx = enrichedCompanies.length - 1;
      enrichedCompanies[idx].tier = 'average';
      enrichedCompanies[idx].tier_label = '⚡ Average Tier (₹8L - ₹16L PA)';
      enrichedCompanies[idx].expected_pkg = 'Standard Scale Scheme ($80k - $130k / ₹8L - ₹16L PA)';
    }

    if (!hasLow) {
      enrichedCompanies.push({
        name: "Entry Associate Mass Recruiters / Junior Operations",
        industry: "System Support & Maintenance",
        expected_pkg: "Entry / Low Tier Scheme ($45k - $65k / ₹4.5L - ₹7.5L PA)",
        tier: "low",
        tier_label: "🎯 Entry / Low Tier (₹4.5L - ₹7.5L PA)",
        experience_required: "0 - 1 Year (Freshers / Trainee / Junior Associate)",
        hiring_focus: "Core Fundamentals, Routine Maintenance & Automated Testing",
        needed_skills: req.slice(0, 3),
        interview_rounds: [
          "Round 1: Cognitive Aptitude & Basic Syntax MCQs",
          "Round 2: Fundamental Technical & Logic Interview",
          "Round 3: General HR & Onboarding Readiness"
        ],
        evaluation_criteria: "Clear grasp of core foundational concepts, logical reasoning, and adaptability to team guidelines."
      });
    }

    return {
      ...job,
      description: job.description || desc,
      certifications: job.certifications && job.certifications.length > 0 ? job.certifications : certs,
      hiring_companies: enrichedCompanies
    };
  };

  const resumeRelatedJobs = (jobRecommendations || []).filter(job => 
    (job.matched_skills && job.matched_skills.length > 0) || job.match_percentage >= 70
  );
  const displayableJobs = resumeRelatedJobs.length > 0 ? resumeRelatedJobs : (jobRecommendations || []);

  const filteredJobs = displayableJobs.filter(job => {
    const badge = getMatchBadge(job.match_percentage);
    const matchesTier = filterTier === 'all' || badge.tier === filterTier;
    const matchesSearch = 
      job.job_title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      job.required_skills?.some(skill => skill.toLowerCase().includes(searchTerm.toLowerCase()));
    return matchesTier && matchesSearch;
  });

  return (
    <div className="space-y-8 animate-fade-in relative">
      {/* Header Banner */}
      <div className="glow-card p-8 border-l-4 border-l-cyan-500 bg-gradient-to-r from-[#101628] via-[#101628]/80 to-transparent flex flex-col md:flex-row items-start md:items-center justify-between gap-6 shadow-2xl">
        <div>
          <div className="flex items-center space-x-2 text-cyan-400 text-xs font-black uppercase tracking-widest mb-1.5">
            <Sparkles className="w-4 h-4 animate-spin" style={{ animationDuration: '10s' }} />
            <span>Neural Recommendation Matrix</span>
          </div>
          <h2 className="text-3xl font-black text-white flex flex-wrap items-center gap-3 tracking-tight">
            <span>Matchable Career Roles</span>
            <span className="text-xs px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-mono font-bold shadow-sm">
              {displayableJobs.length} Related Roles Found
            </span>
          </h2>
          <p className="text-sm text-slate-300 mt-1 font-medium">
            Showing career roles directly aligned with your uploaded resume's extracted skill set and domain calibration.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="flex items-center gap-4 self-stretch md:self-auto bg-[#080B14] p-5 rounded-2xl border border-white/15 shadow-2xl">
          <Award className="w-10 h-10 text-emerald-400 shrink-0 drop-shadow-[0_0_10px_rgba(52,211,153,0.3)]" />
          <div>
            <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Prime Alignment</div>
            <div className="text-2xl font-black text-white leading-none mt-0.5">
              {displayableJobs.filter(j => j.match_percentage >= 80).length} High Roles
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4 glow-card p-5 bg-[#101628]/90 border-white/15 shadow-xl">
        <div className="relative flex-grow max-w-md">
          <Search className="w-4 h-4 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            placeholder="Search role title or tech skill (e.g. React, Docker, STAAD)..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-11 pr-4 py-3 bg-[#080B14] border border-white/15 rounded-2xl text-sm text-white placeholder-slate-500 font-medium focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all shadow-inner"
          />
        </div>

        <div className="flex items-center space-x-2 overflow-x-auto pb-2 sm:pb-0 font-bold">
          <button
            onClick={() => setFilterTier('all')}
            className={`px-4 py-2 rounded-xl text-xs transition-all whitespace-nowrap shadow-md ${
              filterTier === 'all'
                ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white scale-[1.03]'
                : 'bg-[#080B14] text-slate-400 hover:text-white border border-white/10'
            }`}
          >
            All Related ({displayableJobs.length})
          </button>
          <button
            onClick={() => setFilterTier('top')}
            className={`px-4 py-2 rounded-xl text-xs transition-all whitespace-nowrap shadow-md ${
              filterTier === 'top'
                ? 'bg-emerald-500 text-slate-950 font-black scale-[1.03]'
                : 'bg-[#080B14] text-emerald-400 hover:text-emerald-300 border border-white/10'
            }`}
          >
            Top Matches (90%+)
          </button>
          <button
            onClick={() => setFilterTier('high')}
            className={`px-4 py-2 rounded-xl text-xs transition-all whitespace-nowrap shadow-md ${
              filterTier === 'high'
                ? 'bg-cyan-500 text-slate-950 font-black scale-[1.03]'
                : 'bg-[#080B14] text-cyan-400 hover:text-cyan-300 border border-white/10'
            }`}
          >
            High Matches (80-89%)
          </button>
          <button
            onClick={() => setFilterTier('potential')}
            className={`px-4 py-2 rounded-xl text-xs transition-all whitespace-nowrap shadow-md ${
              filterTier === 'potential'
                ? 'bg-violet-500 text-white font-black scale-[1.03]'
                : 'bg-[#080B14] text-violet-400 hover:text-violet-300 border border-white/10'
            }`}
          >
            Potential (&lt;80%)
          </button>
        </div>
      </div>

      {/* Grid of Job Cards */}
      {filteredJobs.length === 0 ? (
        <div className="glow-card p-16 text-center border-dashed border-white/15 text-slate-400 space-y-3">
          <Filter className="w-10 h-10 mx-auto text-violet-400 mb-2 animate-bounce" />
          <p className="text-xl font-extrabold text-white">No active job roles match your filter criteria</p>
          <p className="text-sm text-slate-400">Try clearing your search keyword or switching the match tier filter.</p>
          <button
            onClick={() => { setSearchTerm(''); setFilterTier('all'); }}
            className="mt-4 px-6 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-xs text-white font-bold transition-all shadow-lg shadow-violet-500/25"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredJobs.map((job, idx) => {
            const badge = getMatchBadge(job.match_percentage);
            return (
              <div
                key={idx}
                onClick={() => setSelectedJob(enrichJobDetails(job))}
                className="glow-card p-6 bg-[#101628]/90 hover:border-cyan-400 transition-all duration-300 flex flex-col justify-between space-y-6 relative group hover:-translate-y-1.5 shadow-xl hover:shadow-cyan-500/20 cursor-pointer"
              >
                <div>
                  <div className="flex items-start justify-between gap-3 mb-4">
                    <h3 className="text-lg font-extrabold text-white group-hover:text-cyan-300 transition-colors leading-snug">
                      {job.job_title}
                    </h3>
                    <span className={`text-[11px] px-3 py-1 rounded-full font-extrabold border shadow-sm whitespace-nowrap ${badge.bg}`}>
                      {badge.label}
                    </span>
                  </div>

                  {/* Compatibility Progress Bar */}
                  <div className="space-y-2 mb-5">
                    <div className="flex items-center justify-between text-xs font-bold">
                      <span className="text-slate-400 uppercase tracking-wider">Vector Compatibility</span>
                      <span className="text-cyan-300 font-mono text-sm font-black">{job.match_percentage}%</span>
                    </div>
                    <div className="w-full bg-white/10 h-2.5 rounded-full overflow-hidden p-0.5">
                      <div
                        className="bg-gradient-to-r from-violet-500 via-indigo-500 to-cyan-400 h-full rounded-full transition-all duration-700 shadow-sm"
                        style={{ width: `${job.match_percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Required Tech Stack */}
                  <div className="space-y-2.5">
                    <span className="text-xs text-slate-400 font-extrabold uppercase tracking-wider block">
                      Required Tech Stack ({job.required_skills?.length || 0})
                    </span>
                    <div className="flex flex-wrap gap-2">
                      {job.required_skills?.map((skill, sIdx) => {
                        const isMatched = job.matched_skills?.includes(skill);
                        return (
                          <span
                            key={sIdx}
                            className={`px-2.5 py-1 rounded-lg text-xs font-bold border transition-all ${
                              isMatched
                                ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300 shadow-sm shadow-emerald-500/10'
                                : 'bg-white/[0.04] border-white/10 text-slate-400'
                            }`}
                          >
                            {skill}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  {/* Top Placement Preview */}
                  <div className="pt-3 mt-3 border-t border-white/10 space-y-1.5 text-[11px]">
                    <div className="flex items-center space-x-1.5 text-slate-300 font-medium line-clamp-1">
                      <Building2 className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                      <span><strong className="text-white font-bold">Top Placement:</strong> {enrichJobDetails(job).hiring_companies?.map(c => c.name.split('/')[0].trim()).slice(0, 3).join(', ')}</span>
                    </div>
                    <div className="flex items-center justify-between text-[11px] pt-1">
                      <span className="text-emerald-300 font-extrabold bg-emerald-500/10 px-2 py-0.5 rounded-lg border border-emerald-500/20">
                        💰 Pkg: {enrichJobDetails(job).hiring_companies?.[0]?.expected_pkg.split('(')[0].trim() || '$120k+'}
                      </span>
                      <span className="text-violet-300 font-extrabold bg-violet-500/10 px-2 py-0.5 rounded-lg border border-violet-500/20">
                        ⏳ Exp: {enrichJobDetails(job).hiring_companies?.[0]?.experience_required.split('(')[0].trim() || '1-4 Yrs'}
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10 flex items-center justify-between font-bold">
                  <div className="flex items-center space-x-1.5 text-xs text-emerald-400">
                    <ShieldCheck className="w-4 h-4 shrink-0" />
                    <span>{job.matched_skills?.length || 0} skills verified</span>
                  </div>
                  <div className="flex items-center space-x-1.5 text-xs text-cyan-400 group-hover:text-cyan-300 transition-colors">
                    <span>Click for Placement Details</span>
                    <ExternalLink className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Interactive Job Detail Modal */}
      {selectedJob && (
        <div 
          onClick={() => setSelectedJob(null)}
          className="fixed inset-0 z-50 overflow-y-auto bg-black/85 backdrop-blur-md animate-fade-in p-4 sm:p-6 md:p-10 flex justify-center items-start"
        >
          <div 
            onClick={(e) => e.stopPropagation()}
            className="bg-[#080B14] border-2 border-cyan-500/60 rounded-3xl max-w-4xl w-full shadow-[0_0_60px_rgba(6,182,212,0.35)] p-6 sm:p-8 space-y-8 relative text-left my-auto h-fit"
          >
            
            {/* Modal Header */}
            <div className="flex items-start justify-between gap-4 border-b border-white/10 pb-6 sticky top-0 bg-[#080B14]/95 backdrop-blur-sm z-10 pt-2">
              <div>
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-3 py-1 rounded-full bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 text-xs font-black uppercase tracking-wider">
                    Role Dossier
                  </span>
                  <span className={`px-3 py-1 rounded-full text-xs font-black border ${getMatchBadge(selectedJob.match_percentage).bg}`}>
                    {selectedJob.match_percentage}% Profile Match
                  </span>
                </div>
                <h2 className="text-2xl sm:text-3xl font-black text-white tracking-tight">{selectedJob.job_title}</h2>
              </div>
              <button
                onClick={() => setSelectedJob(null)}
                className="p-2.5 rounded-2xl bg-white/[0.05] hover:bg-rose-500/20 text-slate-400 hover:text-rose-400 transition-all border border-white/10 shrink-0"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Section 1: Role Overview */}
            <div className="space-y-3 bg-[#101628]/80 p-6 rounded-2xl border border-white/10">
              <h3 className="text-sm font-black text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                <Target className="w-4 h-4" /> Role Overview & Responsibilities
              </h3>
              <p className="text-base text-slate-200 leading-relaxed font-medium">
                {selectedJob.description}
              </p>
            </div>

            {/* Section 2: Skills Required vs Missing */}
            <div className="space-y-4">
              <h3 className="text-sm font-black text-violet-400 uppercase tracking-widest flex items-center gap-2">
                <Cpu className="w-4 h-4" /> Required Technical Competencies
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="p-5 rounded-2xl bg-emerald-950/20 border border-emerald-500/30 space-y-3">
                  <div className="flex items-center justify-between text-xs font-extrabold text-emerald-400 uppercase tracking-wider">
                    <span>Matched Skills ({selectedJob.matched_skills?.length || 0})</span>
                    <CheckCircle2 className="w-4 h-4 shrink-0" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.matched_skills?.length > 0 ? (
                      selectedJob.matched_skills.map((skill, i) => (
                        <span key={i} className="px-3 py-1 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-200 text-xs font-bold">
                          ✓ {skill}
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-slate-500 italic">No direct matches found yet.</span>
                    )}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-rose-950/20 border border-rose-500/30 space-y-3">
                  <div className="flex items-center justify-between text-xs font-extrabold text-rose-400 uppercase tracking-wider">
                    <span>Skills to Acquire ({(selectedJob.required_skills?.length || 0) - (selectedJob.matched_skills?.length || 0)})</span>
                    <XCircle className="w-4 h-4 shrink-0" />
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {selectedJob.required_skills?.filter(s => !selectedJob.matched_skills?.includes(s)).map((skill, i) => (
                      <span key={i} className="px-3 py-1 rounded-xl bg-rose-500/20 border border-rose-500/40 text-rose-200 text-xs font-bold animate-pulse">
                        + {skill}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Section 3: Recommended Certifications */}
            <div className="space-y-4">
              <h3 className="text-sm font-black text-amber-400 uppercase tracking-widest flex items-center gap-2">
                <Award className="w-4 h-4" /> Recommended Industry Certifications
              </h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {selectedJob.certifications?.map((cert, i) => (
                  <div key={i} className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 flex items-start gap-3 shadow-md">
                    <Award className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                    <div>
                      <h4 className="text-xs font-extrabold text-white leading-tight mb-1">{cert}</h4>
                      <span className="text-[10px] text-amber-300/80 font-bold uppercase tracking-wider">Recruiter Verified</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Section 4: Target Hiring Companies & Interview Requirements */}
            <div className="space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-2 border-b border-white/10">
                <h3 className="text-sm font-black text-cyan-400 uppercase tracking-widest flex items-center gap-2">
                  <Building2 className="w-4 h-4" /> Placement Companies & Tier Schemes
                </h3>
                {/* Interactive Options: Top / Average / Low */}
                <div className="flex flex-wrap gap-1.5 bg-black/50 p-1.5 rounded-2xl border border-white/15 shadow-inner">
                  <button
                    onClick={() => setCompanyTierFilter('all')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${companyTierFilter === 'all' ? 'bg-gradient-to-r from-violet-600 to-cyan-500 text-white font-black shadow-lg shadow-cyan-500/25 scale-[1.02]' : 'text-slate-400 hover:text-white'}`}
                  >
                    All Tiers ({selectedJob.hiring_companies?.length || 0})
                  </button>
                  <button
                    onClick={() => setCompanyTierFilter('top')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${companyTierFilter === 'top' ? 'bg-emerald-500 text-black font-black shadow-lg shadow-emerald-500/30 scale-[1.02]' : 'text-emerald-400/80 hover:text-emerald-300'}`}
                  >
                    🔥 Top ({selectedJob.hiring_companies?.filter(c => c.tier === 'top').length || 0})
                  </button>
                  <button
                    onClick={() => setCompanyTierFilter('average')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${companyTierFilter === 'average' ? 'bg-cyan-500 text-black font-black shadow-lg shadow-cyan-500/30 scale-[1.02]' : 'text-cyan-400/80 hover:text-cyan-300'}`}
                  >
                    ⚡ Average ({selectedJob.hiring_companies?.filter(c => c.tier === 'average').length || 0})
                  </button>
                  <button
                    onClick={() => setCompanyTierFilter('low')}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${companyTierFilter === 'low' ? 'bg-amber-500 text-black font-black shadow-lg shadow-amber-500/30 scale-[1.02]' : 'text-amber-400/80 hover:text-amber-300'}`}
                  >
                    🎯 Low / Starter ({selectedJob.hiring_companies?.filter(c => c.tier === 'low').length || 0})
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-6">
                {selectedJob.hiring_companies
                  ?.filter(comp => companyTierFilter === 'all' || comp.tier === companyTierFilter)
                  .map((comp, i) => (
                  <div key={i} className="p-6 rounded-3xl bg-[#101628]/95 border border-white/15 hover:border-cyan-400/60 transition-all space-y-5 shadow-2xl relative overflow-hidden group">
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-white/10">
                      <div className="flex items-center gap-3">
                        <div className="p-3 rounded-2xl bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 shrink-0 shadow-lg shadow-cyan-500/10">
                          <Building2 className="w-5 h-5" />
                        </div>
                        <div>
                          <h4 className="text-lg font-black text-white group-hover:text-cyan-300 transition-colors">{comp.name}</h4>
                          <span className="text-xs text-slate-400 font-extrabold block">{comp.industry}</span>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className={`px-3 py-1.5 rounded-xl text-xs font-black border shadow-sm ${comp.tier === 'top' ? 'bg-emerald-500/20 text-emerald-300 border-emerald-500/40' : comp.tier === 'average' ? 'bg-cyan-500/20 text-cyan-300 border-cyan-500/40' : 'bg-amber-500/20 text-amber-300 border-amber-500/40'}`}>
                          {comp.tier_label || '⚡ Placement Scheme'}
                        </span>
                        <span className="px-3.5 py-1.5 rounded-xl bg-white/[0.05] text-slate-200 border border-white/10 text-xs font-black shadow-sm">
                          💰 {comp.expected_pkg}
                        </span>
                        <span className="px-3.5 py-1.5 rounded-xl bg-violet-500/15 text-violet-300 border border-violet-500/30 text-xs font-extrabold shadow-sm flex items-center gap-1.5">
                          ⏳ Exp: {comp.experience_required || '0 - 3 Years'}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                      {/* Left: Focus & Skills */}
                      <div className="space-y-4">
                        <div className="bg-white/[0.03] p-3.5 rounded-2xl border border-white/5">
                          <span className="text-[11px] font-extrabold text-cyan-400 uppercase tracking-wider block mb-1">Strategic Hiring Focus</span>
                          <p className="text-xs text-slate-200 font-medium leading-relaxed">{comp.hiring_focus}</p>
                        </div>

                        <div>
                          <span className="text-[11px] font-extrabold text-violet-300 uppercase tracking-wider block mb-2">Required Tech Stack Competencies:</span>
                          <div className="flex flex-wrap gap-1.5">
                            {comp.needed_skills?.map((sk, skIdx) => (
                              <span key={skIdx} className="px-3 py-1 rounded-xl bg-violet-500/20 border border-violet-500/30 text-violet-200 text-xs font-bold shadow-sm">
                                {sk}
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>

                      {/* Right: Interview Rounds & Evaluation */}
                      <div className="bg-black/40 p-4 rounded-2xl border border-white/10 space-y-3">
                        <span className="text-[11px] font-extrabold text-amber-400 uppercase tracking-wider flex items-center gap-1.5">
                          <Award className="w-3.5 h-3.5" /> Selection Process & Interview Rounds
                        </span>
                        <div className="space-y-2">
                          {comp.interview_rounds?.map((rnd, rIdx) => (
                            <div key={rIdx} className="flex items-start space-x-2 text-xs text-slate-300 font-medium">
                              <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center text-[10px] font-black shrink-0 mt-0.5">{rIdx + 1}</span>
                              <span className="leading-snug">{rnd}</span>
                            </div>
                          ))}
                        </div>

                        <div className="pt-2 border-t border-white/10 text-[11px] text-slate-400 italic">
                          <strong className="text-slate-300 not-italic">Evaluation Focus:</strong> "{comp.evaluation_criteria}"
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-white/10 flex justify-end">
              <button
                onClick={() => setSelectedJob(null)}
                className="px-8 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-cyan-500 text-white text-sm font-black hover:scale-105 transition-all shadow-lg shadow-cyan-500/25"
              >
                Close Dossier
              </button>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}
