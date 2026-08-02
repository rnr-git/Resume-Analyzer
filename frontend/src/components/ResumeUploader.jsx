import React, { useState, useEffect, useRef } from 'react';
import { UploadCloud, FileCheck, AlertCircle, Loader2, Target, CheckCircle2, RefreshCw } from 'lucide-react';

export default function ResumeUploader({ onUpload, isLoading, currentData, targetRole, setTargetRole, fileUrl, fileType, onRefresh, uploadError }) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!currentData) {
      setSelectedFile(null);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  }, [currentData]);

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      handleFileSelection(file);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      handleFileSelection(e.target.files[0]);
    }
  };

  const handleFileSelection = (file) => {
    const name = file.name.toLowerCase();
    if (name.endsWith('.pdf') || name.endsWith('.docx') || name.endsWith('.png') || name.endsWith('.jpg') || name.endsWith('.jpeg')) {
      setSelectedFile(file);
      onUpload(file, targetRole);
    } else {
      alert("Please upload a PDF, DOCX, PNG, or JPG file.");
    }
  };

  const roleGroups = {
    "Technology & IT": [
      "Software Engineer", "Full Stack Developer", "Frontend Developer", "Backend Developer",
      "Mobile App Developer", "Game Developer", "DevOps Engineer", "Cloud Architect",
      "Site Reliability Engineer", "Cybersecurity Analyst", "Information Security Officer",
      "Database Administrator", "System Administrator", "Network Engineer", "IT Support Specialist",
      "IT Project Manager", "Blockchain Developer", "Systems Analyst", "QA Automation Engineer"
    ],
    "Data & Artificial Intelligence": [
      "Data Scientist", "Data Engineer", "Data Analyst", "Machine Learning Engineer",
      "AI Engineer", "Computer Vision Engineer", "NLP Engineer", "Business Intelligence Analyst",
      "Big Data Engineer", "Statistician", "Quantitative Analyst"
    ],
    "Engineering (Core & Specialized)": [
      "Mechanical Engineer", "Electrical Engineer", "Civil Engineer", "Chemical Engineer",
      "Aerospace Engineer", "Biomedical Engineer", "Environmental Engineer", "Industrial Engineer",
      "Robotics Engineer", "Automotive Engineer", "Marine Engineer", "Petroleum Engineer",
      "Structural Engineer", "Materials Engineer", "Geotechnical Engineer", "Acoustic Engineer"
    ],
    "Business & Management": [
      "Chief Executive Officer (CEO)", "Chief Operating Officer (COO)", "Product Manager",
      "Project Manager", "Business Analyst", "Operations Manager", "Scrum Master",
      "Management Consultant", "Business Development Manager", "Strategy Consultant",
      "Entrepreneur / Founder"
    ],
    "Finance & Accounting": [
      "Chief Financial Officer (CFO)", "Financial Analyst", "Accountant", "Investment Banker",
      "Actuary", "Auditor", "Tax Consultant", "Risk Manager", "Economist", "Wealth Advisor",
      "Credit Analyst", "Payroll Specialist", "Underwriter"
    ],
    "Healthcare & Medical": [
      "Physician / Doctor", "Surgeon", "Registered Nurse", "Pharmacist", "Dentist",
      "Physical Therapist", "Occupational Therapist", "Medical Assistant", "Paramedic",
      "Veterinarian", "Psychiatrist", "Psychologist", "Optometrist", "Radiologic Technologist",
      "Healthcare Administrator"
    ],
    "Sales & Marketing": [
      "Chief Marketing Officer (CMO)", "Marketing Manager", "Digital Marketing Specialist",
      "SEO Specialist", "Content Strategist", "Social Media Manager", "Sales Executive",
      "Account Manager", "Brand Manager", "Public Relations (PR) Specialist", "Market Research Analyst",
      "Copywriter", "Event Planner"
    ],
    "Arts, Media & Design": [
      "UI/UX Designer", "Graphic Designer", "Art Director", "Video Editor", "Animator",
      "Photographer", "Journalist", "Author / Writer", "Musician", "Actor", "Interior Designer",
      "Fashion Designer", "Architect", "Sound Engineer"
    ],
    "Education & Training": [
      "Teacher", "Professor", "Instructional Designer", "School Principal", "Tutor",
      "Academic Advisor", "Special Education Teacher", "Corporate Trainer"
    ],
    "Human Resources": [
      "Chief HR Officer (CHRO)", "HR Manager", "Talent Acquisition Specialist", "Recruiter",
      "Employee Relations Manager", "Compensation & Benefits Analyst", "Training & Development Specialist"
    ],
    "Legal & Compliance": [
      "Lawyer / Attorney", "Paralegal", "Corporate Counsel", "Judge", "Compliance Officer",
      "Legal Secretary", "Contract Administrator"
    ],
    "Operations & Logistics": [
      "Supply Chain Manager", "Logistics Coordinator", "Procurement Manager", "Warehouse Manager",
      "Transportation Manager", "Inventory Analyst", "Customs Broker"
    ],
    "Construction & Real Estate": [
      "Real Estate Agent", "Real Estate Broker", "Construction Manager", "Urban Planner",
      "Property Manager", "Surveyor", "Estimator"
    ],
    "Hospitality & Tourism": [
      "Hotel Manager", "Chef", "Restaurant Manager", "Travel Agent", "Flight Attendant",
      "Tour Guide", "Event Coordinator"
    ],
    "Science & Research": [
      "Biologist", "Chemist", "Physicist", "Astronomer", "Geologist", "Research Scientist",
      "Laboratory Technician", "Meteorologist"
    ],
    "Public Service & Government": [
      "Police Officer", "Firefighter", "Military Officer", "Social Worker", "Urban Planner",
      "Diplomat", "Politician", "Postal Worker"
    ],
    "Agriculture & Environment": [
      "Farmer", "Agricultural Engineer", "Environmental Scientist", "Forester", "Agronomist",
      "Botanist", "Zoologist", "Marine Biologist"
    ],
    "Trades & Services": [
      "Electrician", "Plumber", "Carpenter", "Welder", "Mechanic", "HVAC Technician",
      "Machinist", "Hairdresser / Cosmetologist", "Tailor", "Locksmith"
    ]
  };

  const parsed = currentData?.parsed_resume;

  return (
    <div className="space-y-8 animate-slide-up">
      {/* Target Role Selector Banner */}
      <div className="glow-card p-6 flex flex-col sm:flex-row items-center justify-between gap-6 border-white/15 bg-gradient-to-r from-violet-950/40 via-[#101628]/80 to-cyan-950/40 shadow-2xl">
        <div className="flex items-center space-x-4">
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-white shadow-lg shadow-violet-500/30">
            <Target className="w-7 h-7 animate-pulse" />
          </div>
          <div>
            <h3 className="text-xl font-extrabold tracking-tight text-white flex items-center gap-2">
              <span>Target Career Calibration</span>
              <span className="text-[10px] px-2.5 py-0.5 rounded-full bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 uppercase font-black tracking-wider">Active AI</span>
            </h3>
            <p className="text-xs text-slate-300 mt-1 font-medium">Select engineering branch & specific target position for real-time neural ATS scoring.</p>
          </div>
        </div>
        
        <div className="flex items-center space-x-2 w-full sm:w-auto">
          <select
            value={targetRole || ''}
            onChange={(e) => {
              setTargetRole(e.target.value);
              if (selectedFile && e.target.value) onUpload(selectedFile, e.target.value);
            }}
            className="w-full sm:w-80 bg-[#080B14] border border-white/20 hover:border-violet-500/50 rounded-2xl px-5 py-3 text-sm text-cyan-300 font-bold focus:outline-none focus:ring-2 focus:ring-violet-500 transition-all cursor-pointer shadow-2xl"
          >
            <option value="" disabled className="bg-[#080B14] text-slate-500">-- Select Target Career Role --</option>
            {Object.entries(roleGroups).map(([dept, deptRoles]) => (
              <optgroup key={dept} label={dept} className="bg-[#101628] text-violet-400 font-extrabold tracking-wider">
                {deptRoles.map(r => (
                  <option key={r} value={r} className="bg-[#080B14] text-slate-100 font-medium py-1">{r}</option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>
      </div>

      {/* Upload Error Banner */}
      {uploadError && (
        <div className="p-6 rounded-3xl bg-red-500/10 border border-red-500/40 flex items-start space-x-4 text-red-200 shadow-2xl shadow-red-500/10 animate-fade-in backdrop-blur-xl">
          <AlertCircle className="w-7 h-7 text-red-400 flex-shrink-0 mt-0.5 animate-bounce" />
          <div className="space-y-1">
            <h4 className="font-extrabold text-red-300 text-lg">Document Validation Notice</h4>
            <p className="text-sm text-red-200/90 leading-relaxed font-medium">{uploadError}</p>
          </div>
        </div>
      )}

      {/* Upload Zone */}
      <div
        onDragEnter={!targetRole ? undefined : handleDrag}
        onDragLeave={!targetRole ? undefined : handleDrag}
        onDragOver={!targetRole ? undefined : handleDrag}
        onDrop={!targetRole ? undefined : handleDrop}
        onClick={!targetRole ? () => alert("Please select your Target Career Role first from the dropdown above!") : undefined}
        className={`relative border-2 border-dashed rounded-3xl p-12 transition-all duration-500 flex flex-col items-center justify-center text-center overflow-hidden ${
          !targetRole
            ? 'border-amber-500/40 bg-amber-950/10 cursor-not-allowed opacity-95 shadow-xl'
            : dragActive
            ? 'border-violet-400 bg-violet-600/15 scale-[1.02] shadow-2xl shadow-violet-500/30 cursor-pointer'
            : 'border-white/15 hover:border-violet-500/50 bg-gradient-to-b from-white/[0.03] to-transparent hover:bg-white/[0.05] shadow-xl hover:shadow-2xl hover:shadow-violet-500/10 cursor-pointer'
        }`}
      >
        <input
          ref={fileInputRef}
          type="file"
          id="file-upload"
          disabled={!targetRole || isLoading}
          className={`absolute inset-0 w-full h-full opacity-0 z-10 ${!targetRole ? 'cursor-not-allowed pointer-events-none' : 'cursor-pointer'}`}
          accept=".pdf,.docx,.png,.jpg,.jpeg"
          onChange={handleChange}
        />

        {!targetRole ? (
          <div className="py-8 flex flex-col items-center space-y-4 animate-fade-in">
            <div className="w-20 h-20 rounded-3xl bg-amber-500/10 border border-amber-500/30 flex items-center justify-center text-amber-400 shadow-2xl shadow-amber-500/10 animate-bounce" style={{ animationDuration: '2s' }}>
              <Target className="w-10 h-10 text-amber-400" />
            </div>
            <div className="space-y-2 max-w-md">
              <p className="text-xl font-black text-amber-300 tracking-tight">
                ⚠️ Step 1: Select Target Career Role
              </p>
              <p className="text-sm text-slate-300 font-medium leading-relaxed">
                Please select your engineering branch and target career calibration from the dropdown banner above to unlock resume uploading.
              </p>
            </div>
          </div>
        ) : isLoading ? (
          <div className="py-10 flex flex-col items-center space-y-4">
            <div className="p-4 rounded-3xl bg-violet-500/10 border border-violet-500/30 shadow-lg shadow-violet-500/20">
              <Loader2 className="w-12 h-12 text-violet-400 animate-spin" />
            </div>
            <div className="space-y-1">
              <p className="text-lg font-bold text-white tracking-tight">Processing & Running Neural NLP AI Analysis...</p>
              <span className="text-xs text-slate-400 block font-medium">Extracting TF-IDF vectors, scoring keywords & computing ATS compatibility</span>
            </div>
          </div>
        ) : (
          <div className="py-8 flex flex-col items-center space-y-5">
            <div className="w-20 h-20 rounded-3xl bg-gradient-to-tr from-violet-600/20 via-indigo-600/20 to-cyan-500/20 border border-white/20 flex items-center justify-center text-cyan-400 shadow-2xl shadow-violet-500/20 group-hover:scale-110 transition-transform duration-500">
              <UploadCloud className="w-10 h-10 text-violet-300 animate-bounce" style={{ animationDuration: '3s' }} />
            </div>
            <div className="space-y-1.5">
              <p className="text-lg font-extrabold text-white tracking-tight">
                Drag & Drop your resume document here, or <span className="text-violet-400 underline decoration-violet-500/60 underline-offset-4">browse files</span>
              </p>
              <p className="text-xs text-slate-400 font-semibold">Supports PDF & DOCX formats (Max 10MB)</p>
            </div>
            {selectedFile && (
              <div className="flex items-center space-x-2.5 px-4 py-2 rounded-full bg-violet-500/20 border border-violet-500/40 text-violet-200 text-xs font-bold shadow-lg shadow-violet-500/10">
                <FileCheck className="w-4 h-4 text-cyan-400" />
                <span>Uploaded: {selectedFile.name}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Parsed Output Summary Bar */}
      {parsed && (
        <div className="glow-card p-8 border-white/15 space-y-6 animate-fade-in bg-gradient-to-br from-[#101628]/90 to-[#080B14]/90">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-white/10 pb-4 gap-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                <CheckCircle2 className="w-6 h-6" />
              </div>
              <div>
                <h4 className="text-lg font-extrabold text-white tracking-tight">Extracted Candidate Profile</h4>
                <p className="text-xs text-slate-400 font-medium">Neural document analysis completed successfully</p>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <span className="text-xs px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-violet-300 font-mono font-bold">ID: #{currentData.resume_id}</span>
              {onRefresh && (
                <button
                  onClick={() => {
                    setSelectedFile(null);
                    if (fileInputRef.current) fileInputRef.current.value = '';
                    onRefresh();
                  }}
                  className="flex items-center space-x-2 px-4 py-2 rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-violet-500/25 scale-[1.02]"
                  title="Upload a new resume"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  <span>New Analysis</span>
                </button>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 text-sm">
            <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/10 shadow-inner">
              <span className="text-xs text-slate-400 font-bold block mb-1 uppercase tracking-wider">Full Name</span>
              <p className="font-extrabold text-white text-base truncate">{parsed.name}</p>
            </div>
            <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/10 shadow-inner">
              <span className="text-xs text-slate-400 font-bold block mb-1 uppercase tracking-wider">Email Address</span>
              <p className="font-extrabold text-white text-base truncate">{parsed.email}</p>
            </div>
            <div className="bg-white/[0.03] p-4 rounded-2xl border border-white/10 shadow-inner">
              <span className="text-xs text-slate-400 font-bold block mb-1 uppercase tracking-wider">Phone Number</span>
              <p className="font-extrabold text-white text-base truncate">{parsed.phone}</p>
            </div>
          </div>

          <div className="space-y-3">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">Detected Core Competencies ({parsed.skills?.length || 0})</span>
            <div className="flex flex-wrap gap-2">
              {parsed.skills?.map((skill, idx) => (
                <span
                  key={idx}
                  className="px-3.5 py-1.5 rounded-xl bg-gradient-to-r from-violet-500/15 to-cyan-500/15 border border-white/15 text-cyan-300 text-xs font-bold shadow-sm hover:border-violet-400 transition-colors"
                >
                  {skill}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Uploaded Resume Document / Image Visual Preview */}
      {parsed && fileUrl && (
        <div className="glow-card p-8 border-white/15 space-y-5 animate-fade-in bg-[#101628]/90">
          <div className="flex items-center justify-between border-b border-white/10 pb-4">
            <div className="flex items-center space-x-3">
              <div className="p-2 rounded-xl bg-cyan-500/10 border border-cyan-500/30 text-cyan-400">
                <FileCheck className="w-6 h-6" />
              </div>
              <h4 className="text-lg font-extrabold text-white tracking-tight">Document Rendering Preview</h4>
            </div>
            <span className="text-xs px-3 py-1.5 rounded-xl bg-white/[0.05] border border-white/10 text-slate-300 font-mono font-bold">{selectedFile?.name || currentData.filename}</span>
          </div>

          <div className="w-full bg-[#080B14] rounded-3xl border border-white/15 overflow-hidden flex items-center justify-center p-3 min-h-[600px] shadow-inner">
            {fileType === 'pdf' ? (
              <iframe
                src={fileUrl}
                className="w-full h-[850px] rounded-2xl border-0 bg-white shadow-2xl"
                title="Resume PDF Preview"
              />
            ) : ['png', 'jpg', 'jpeg', 'webp'].includes(fileType) ? (
              <img
                src={fileUrl}
                alt="Resume Preview"
                className="max-w-full max-h-[850px] object-contain rounded-2xl shadow-2xl"
              />
            ) : (
              <div className="p-16 text-center space-y-4">
                <FileCheck className="w-16 h-16 text-violet-400 mx-auto animate-pulse" />
                <p className="text-white font-bold text-lg">Visual preview is available for PDF and Image documents.</p>
                <p className="text-sm text-slate-400">Active Document: {selectedFile?.name || currentData.filename}</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
