/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { useApp } from '../context/AppContext';
import { db } from '../services/db';
import { 
  Briefcase, Users, Plus, Star, Search, Sparkles, Send, 
  ChevronRight, Calendar, AlertCircle, FileText, CheckCircle, HelpCircle
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';

export default function RecruitmentPage() {
  const { dbState, refreshDbState, activeRole, currentUser } = useApp();
  
  // Tabs: 'jobs', 'candidates', 'resume-screener', 'interview-questions'
  const [activeSubTab, setActiveSubTab] = useState<'jobs' | 'candidates' | 'resume-screener' | 'interview-questions'>('jobs');

  // 1. Jobs States
  const [selectedJob, setSelectedJob] = useState<any>(null);
  const [showAddJob, setShowAddJob] = useState(false);
  const [jdPromptLoading, setJdPromptLoading] = useState(false);
  const [newJobData, setNewJobData] = useState({
    title: '',
    department: 'Engineering',
    location: 'Remote',
    experienceLevel: 'Mid-Level',
    requiredSkills: '',
    description: ''
  });

  // 2. Candidates States
  const [selectedCandidate, setSelectedCandidate] = useState<any>(null);

  // 3. AI Resume Screener States
  const [screenerJobTitle, setScreenerJobTitle] = useState('Senior Full Stack Engineer');
  const [screenerSkills, setScreenerSkills] = useState('React, Node.js, PostgreSQL, TypeScript');
  const [screenerResume, setScreenerResume] = useState(
    `John Doe\njohn@example.com | 555-0199\n\nProfile:\nExperienced Developer with 5 years building scalable web apps with React, Express, and PostgreSQL. High proficiency in TypeScript and cloud server architectures.\n\nSkills:\nReact, Redux, Node.js, Express, PostgreSQL, TypeScript, Docker, AWS.`
  );
  const [screeningResult, setScreeningResult] = useState<any>(null);
  const [screenerLoading, setScreenerLoading] = useState(false);

  // 4. AI Interview Questions Generator States
  const [intRole, setIntRole] = useState('Senior Product Designer');
  const [intSkills, setIntSkills] = useState('Figma, Design Systems, Prototyping, User Research');
  const [intExperience, setIntExperience] = useState('Mid-Senior');
  const [intDifficulty, setIntDifficulty] = useState('Hard');
  const [questionsResult, setQuestionsResult] = useState<any[]>([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);

  // Trigger AI JD Generator
  const generateJDWithAI = async () => {
    if (!newJobData.title) {
      alert('Please fill in the Job Title first');
      return;
    }
    setJdPromptLoading(true);
    try {
      const skillsArr = newJobData.requiredSkills.split(',').map(s => s.trim()).filter(Boolean);
      const res = await fetch('/api/gemini/job-description', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: newJobData.title,
          department: newJobData.department,
          experienceLevel: newJobData.experienceLevel,
          requiredSkills: skillsArr
        })
      });
      const data = await res.json();
      if (data.markdown) {
        setNewJobData(prev => ({ ...prev, description: data.markdown }));
      } else if (data.error) {
        alert(data.error);
      }
    } catch (e) {
      console.error(e);
      alert('Failed to connect to AI server endpoints.');
    } finally {
      setJdPromptLoading(false);
    }
  };

  const handleSaveJob = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newJobData.title) return;
    const skillsArr = newJobData.requiredSkills.split(',').map(s => s.trim()).filter(Boolean);
    db.recruitment.createJob({
      title: newJobData.title,
      departmentId: 'd1', // default to Engineering
      branchId: dbState.branches[0]?.id || 'b1',
      experienceLevel: 'Mid',
      requiredSkills: skillsArr,
      description: newJobData.description || 'No detailed description available yet.',
      status: 'Active'
    }, currentUser?.id || 'sys', currentUser?.email || 'admin');
    setShowAddJob(false);
    setNewJobData({ title: '', department: 'Engineering', location: 'Remote', experienceLevel: 'Mid-Level', requiredSkills: '', description: '' });
    refreshDbState();
  };

  // Trigger AI Resume Screener
  const runScreeningAI = async () => {
    if (!screenerResume.trim() || !screenerJobTitle.trim()) {
      alert('Resume text and Job title are required');
      return;
    }
    setScreenerLoading(true);
    setScreeningResult(null);
    try {
      const skillsArr = screenerSkills.split(',').map(s => s.trim()).filter(Boolean);
      const res = await fetch('/api/gemini/resume-screening', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          resumeText: screenerResume,
          jobTitle: screenerJobTitle,
          requiredSkills: skillsArr
        })
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        setScreeningResult(data);
      }
    } catch (e) {
      console.error(e);
      alert('Failed to execute AI resume-screening API.');
    } finally {
      setScreenerLoading(false);
    }
  };

  // Trigger AI Interview Questions
  const runInterviewQuestionsAI = async () => {
    setQuestionsLoading(true);
    setQuestionsResult([]);
    try {
      const skillsArr = intSkills.split(',').map(s => s.trim()).filter(Boolean);
      const res = await fetch('/api/gemini/interview-questions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          role: intRole,
          skills: skillsArr,
          experience: intExperience,
          difficulty: intDifficulty
        })
      });
      const data = await res.json();
      if (data.error) {
        alert(data.error);
      } else {
        setQuestionsResult(data);
      }
    } catch (e) {
      console.error(e);
      alert('Failed to connect to Question Generator endpoint.');
    } finally {
      setQuestionsLoading(false);
    }
  };

  const handleUpdateCandidateStatus = (candId: string, status: string) => {
    db.recruitment.updateCandidateStatus(candId, status as any, currentUser?.id || 'sys', currentUser?.email || 'admin');
    refreshDbState();
    if (selectedCandidate) {
      setSelectedCandidate(prev => ({ ...prev, status }));
    }
  };

  const isEmployeeOnly = activeRole === 'Employee';

  return (
    <div id="recruitment_module" className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-xl font-bold font-display text-gray-900 dark:text-white tracking-tight">ATS Recruitment and Sourcing</h2>
          <p className="text-xs text-gray-500 dark:text-slate-400 mt-1">
            Author organizational jobs, screen applicants with AI models, and automatically formulate behavioral questions.
          </p>
        </div>
      </div>

      {/* Navigation Sub-Tabs bar */}
      <div className="flex border-b border-gray-200 dark:border-slate-800 space-x-6 text-xs font-semibold">
        <button
          onClick={() => setActiveSubTab('jobs')}
          className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'jobs' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          Open Positions ({dbState.jobs.length})
        </button>
        <button
          onClick={() => setActiveSubTab('candidates')}
          className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'candidates' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'}`}
        >
          Active Applicants ({dbState.candidates.length})
        </button>
        {!isEmployeeOnly && (
          <>
            <button
              onClick={() => setActiveSubTab('resume-screener')}
              className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'resume-screener' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'} flex items-center space-x-1`}
            >
              <Sparkles className="h-3.5 w-3.5 text-blue-500" />
              <span>AI Resume Screening</span>
            </button>
            <button
              onClick={() => setActiveSubTab('interview-questions')}
              className={`pb-3 border-b-2 transition-colors ${activeSubTab === 'interview-questions' ? 'border-blue-600 text-blue-600' : 'border-transparent text-gray-500 hover:text-gray-800'} flex items-center space-x-1`}
            >
              <Sparkles className="h-3.5 w-3.5 text-blue-500" />
              <span>AI Question Gen</span>
            </button>
          </>
        )}
      </div>

      {/* Sub Tab: Open Positions List */}
      {activeSubTab === 'jobs' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="flex justify-between items-center bg-gray-50 dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-4">
              <span className="text-xs font-semibold text-gray-500 dark:text-slate-400 font-mono">Current Vacancy Roster</span>
              {!isEmployeeOnly && (
                <button
                  id="btn_add_job_trigger"
                  onClick={() => setShowAddJob(true)}
                  className="flex items-center space-x-1 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold smooth-transition"
                >
                  <Plus className="h-4 w-4" />
                  <span>Create Vacancy</span>
                </button>
              )}
            </div>

            {dbState.jobs.map(job => (
              <div 
                key={job.id} 
                onClick={() => setSelectedJob(job)}
                className={`bg-white dark:bg-slate-900 border rounded-xl p-5 shadow-sm hover:shadow-md smooth-transition cursor-pointer ${selectedJob?.id === job.id ? 'border-blue-500' : 'border-gray-200 dark:border-slate-800'}`}
              >
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">{job.title}</h4>
                    <p className="text-[11px] text-gray-500 dark:text-slate-400 mt-1 font-mono">{dbState.branches.find(b => b.id === job.branchId)?.name || 'HQ / Remote'} • Status: {job.status}</p>
                  </div>
                  <ChevronRight className="h-4 w-4 text-gray-400 mt-1" />
                </div>
                <div className="flex flex-wrap gap-1 mt-4">
                  {(job.requiredSkills || []).map(r => (
                    <span key={r} className="px-1.5 py-0.5 bg-gray-100 dark:bg-slate-800 text-gray-600 dark:text-slate-300 rounded text-[10px] font-semibold">{r}</span>
                  ))}
                </div>
              </div>
            ))}
          </div>

          {/* Job Details preview panel */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm h-fit space-y-4">
            {selectedJob ? (
              <div className="space-y-4">
                <div className="pb-4 border-b border-gray-100 dark:border-slate-800">
                  <h4 className="text-sm font-bold text-gray-900 dark:text-white">{selectedJob.title}</h4>
                  <p className="text-[11px] text-gray-400 font-mono mt-1">{dbState.branches.find(b => b.id === selectedJob.branchId)?.name || 'HQ / Remote'}</p>
                </div>
                
                <div>
                  <h5 className="text-[11px] font-bold text-gray-700 dark:text-slate-300 uppercase tracking-wide mb-1.5">Required Skillset</h5>
                  <div className="flex flex-wrap gap-1">
                    {(selectedJob.requiredSkills || []).map(r => (
                      <span key={r} className="px-2 py-0.5 bg-blue-50 text-blue-600 dark:bg-blue-950/20 dark:text-blue-400 rounded text-[10px] font-bold">{r}</span>
                    ))}
                  </div>
                </div>

                <div>
                  <h5 className="text-[11px] font-bold text-gray-700 dark:text-slate-300 uppercase tracking-wide mb-1.5">Job Overview</h5>
                  <div className="text-xs text-gray-600 dark:text-slate-400 leading-relaxed max-h-72 overflow-y-auto pr-1 markdown-body">
                    <ReactMarkdown>{selectedJob.description}</ReactMarkdown>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-gray-400">
                <Briefcase className="h-8 w-8 text-gray-300 dark:text-slate-700 mx-auto mb-2" />
                <p className="text-xs">Select a vacancy profile to view details.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub Tab: Add Job Form slide panel */}
      {showAddJob && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex justify-center items-center p-4">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-2xl shadow-2xl max-w-xl w-full max-h-[85vh] overflow-y-auto flex flex-col">
            <div className="p-5 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center bg-gray-50 dark:bg-slate-950/20">
              <h4 className="text-xs font-bold text-gray-800 dark:text-slate-200 uppercase tracking-wider">Create Recruitment Vacancy</h4>
              <button onClick={() => setShowAddJob(false)} className="text-gray-500 font-bold hover:text-gray-800">Close</button>
            </div>

            <form onSubmit={handleSaveJob} className="p-6 space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Job Title</label>
                  <input 
                    type="text" 
                    required 
                    placeholder="e.g. Lead Devops Engineer" 
                    value={newJobData.title}
                    onChange={(e) => setNewJobData({...newJobData, title: e.target.value})}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500 focus:outline-none" 
                  />
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Department</label>
                  <select 
                    value={newJobData.department} 
                    onChange={(e) => setNewJobData({...newJobData, department: e.target.value})}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none"
                  >
                    <option>Engineering</option>
                    <option>Human Resources</option>
                    <option>Finance</option>
                    <option>Product Management</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Experience Level</label>
                  <select 
                    value={newJobData.experienceLevel} 
                    onChange={(e) => setNewJobData({...newJobData, experienceLevel: e.target.value})}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none"
                  >
                    <option>Junior-Level</option>
                    <option>Mid-Level</option>
                    <option>Senior-Level</option>
                    <option>Lead / Principal</option>
                  </select>
                </div>
                <div>
                  <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Location Style</label>
                  <select 
                    value={newJobData.location} 
                    onChange={(e) => setNewJobData({...newJobData, location: e.target.value})}
                    className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:outline-none"
                  >
                    <option>Remote</option>
                    <option>Hybrid</option>
                    <option>On-Site HQ</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Core Required Skills (comma separated)</label>
                <input 
                  type="text" 
                  placeholder="e.g. Python, Docker, Kubernetes, Ansible" 
                  value={newJobData.requiredSkills}
                  onChange={(e) => setNewJobData({...newJobData, requiredSkills: e.target.value})}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500 focus:outline-none" 
                />
              </div>

              <div className="border-t border-gray-100 dark:border-slate-800 pt-3">
                <div className="flex justify-between items-center mb-1.5">
                  <label className="block text-gray-600 dark:text-slate-400 font-bold">Detailed Job Description (Markdown)</label>
                  <button
                    id="btn_ai_jd_gen"
                    type="button"
                    disabled={jdPromptLoading}
                    onClick={generateJDWithAI}
                    className="flex items-center space-x-1 px-2 py-1 bg-amber-500 hover:bg-amber-600 text-white font-semibold rounded text-[10px] smooth-transition disabled:opacity-50"
                  >
                    <Sparkles className="h-3 w-3" />
                    <span>{jdPromptLoading ? 'Formulating...' : 'Generate with Gemini AI'}</span>
                  </button>
                </div>
                <textarea 
                  rows={6} 
                  placeholder="Brief overview, responsibilities, and perks... Or generate instantly using our smart Gemini model button above!"
                  value={newJobData.description}
                  onChange={(e) => setNewJobData({...newJobData, description: e.target.value})}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 font-mono text-[11px] focus:border-blue-500 focus:outline-none"
                />
              </div>

              <div className="border-t border-gray-100 dark:border-slate-800 pt-4 flex justify-end space-x-2 shrink-0">
                <button type="button" onClick={() => setShowAddJob(false)} className="px-4 py-2 border border-gray-200 dark:border-slate-700 text-gray-700 dark:text-slate-300 rounded font-semibold">Cancel</button>
                <button type="submit" id="btn_save_job" className="px-5 py-2 bg-blue-600 text-white font-semibold rounded shadow-md">Create Vacancy</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Sub Tab: Active Candidates */}
      {activeSubTab === 'candidates' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 overflow-x-auto bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl shadow-sm">
            <table className="w-full text-left text-xs">
              <thead className="bg-gray-50 dark:bg-slate-800/50 text-gray-500 dark:text-slate-400 uppercase font-mono tracking-wider border-b border-gray-100 dark:border-slate-800">
                <tr>
                  <th className="px-5 py-3">Candidate</th>
                  <th className="px-5 py-3">Applied Role</th>
                  <th className="px-5 py-3">Match Score</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">Dossier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-slate-800 font-medium">
                {dbState.candidates.map(cand => (
                  <tr key={cand.id} className="hover:bg-gray-50/50 dark:hover:bg-slate-800/20 smooth-transition cursor-pointer" onClick={() => setSelectedCandidate(cand)}>
                    <td className="px-5 py-4">
                      <p className="font-bold text-gray-900 dark:text-white">{cand.fullName}</p>
                      <p className="text-[10px] text-gray-400 mt-0.5 leading-none">{cand.email}</p>
                    </td>
                    <td className="px-5 py-4 font-semibold text-gray-800 dark:text-slate-200">{dbState.jobs.find(j => j.id === cand.jobId)?.title || 'General Applicant'}</td>
                    <td className="px-5 py-4 font-mono font-bold text-blue-500">{cand.matchScore}%</td>
                    <td className="px-5 py-4">
                      <span className={`inline-flex items-center px-1.5 py-0.5 rounded text-[10px] font-bold uppercase leading-none ${
                        cand.status === 'Applied' ? 'bg-blue-50 text-blue-600 dark:bg-blue-950/20' :
                        cand.status === 'Screened' ? 'bg-amber-50 text-amber-600 dark:bg-amber-950/20' :
                        cand.status === 'Interview Scheduled' ? 'bg-indigo-50 text-indigo-600 dark:bg-indigo-950/20' :
                        cand.status === 'Offered' ? 'bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20' : 'bg-slate-100 text-slate-600'
                      }`}>
                        {cand.status}
                      </span>
                    </td>
                    <td className="px-5 py-4 text-right">
                      <button 
                        id={`btn_inspect_cand_${cand.id}`}
                        className="text-xs font-semibold text-blue-500 hover:underline"
                        onClick={(e) => { e.stopPropagation(); setSelectedCandidate(cand); }}
                      >
                        Inspect
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Candidate detail preview */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm h-fit space-y-4">
            {selectedCandidate ? (
              <div className="space-y-4">
                <div className="pb-4 border-b border-gray-100 dark:border-slate-800 flex justify-between items-start">
                  <div>
                    <h4 className="text-sm font-bold text-gray-900 dark:text-white">{selectedCandidate.firstName} {selectedCandidate.lastName}</h4>
                    <p className="text-[10px] text-gray-500 mt-1">{selectedCandidate.email} • {selectedCandidate.phone}</p>
                  </div>
                  <span className="text-sm font-mono font-extrabold text-blue-500 bg-blue-50 dark:bg-blue-900/20 px-2 py-0.5 rounded">
                    Score: {selectedCandidate.matchScore}%
                  </span>
                </div>

                {!isEmployeeOnly && (
                  <div>
                    <h5 className="text-[11px] font-bold text-gray-700 dark:text-slate-300 uppercase tracking-wide mb-1.5">Update Recruiting Status</h5>
                    <select
                      id="update_candidate_status_select"
                      value={selectedCandidate.status}
                      onChange={(e) => handleUpdateCandidateStatus(selectedCandidate.id, e.target.value)}
                      className="w-full px-3 py-1.5 border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded text-xs text-gray-700 dark:text-slate-300 focus:outline-none"
                    >
                      <option value="Applied">Applied</option>
                      <option value="Screened">Screened / Evaluated</option>
                      <option value="Interview Scheduled">Interview Scheduled</option>
                      <option value="Shortlisted">Shortlisted</option>
                      <option value="Offered">Offered Contract</option>
                      <option value="Rejected">Declined</option>
                    </select>
                  </div>
                )}

                <div>
                  <h5 className="text-[11px] font-bold text-gray-700 dark:text-slate-300 uppercase tracking-wide mb-1.5">Resume Core Transcript</h5>
                  <p className="text-xs text-gray-500 dark:text-slate-400 bg-gray-50 dark:bg-slate-950 p-3 rounded-lg border border-gray-100 dark:border-slate-800/40 max-h-48 overflow-y-auto leading-relaxed whitespace-pre-line font-mono text-[10px]">
                    {selectedCandidate.resumeText || 'No custom resume text registered.'}
                  </p>
                </div>
              </div>
            ) : (
              <div className="text-center py-10 text-gray-400">
                <Users className="h-8 w-8 text-gray-300 dark:text-slate-700 mx-auto mb-2" />
                <p className="text-xs">Select an applicant to review their resume dossier.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub Tab: AI Resume Screener tool */}
      {activeSubTab === 'resume-screener' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          {/* Left panel inputs */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200 flex items-center space-x-1.5">
              <Sparkles className="h-4 w-4 text-blue-500" />
              <span>AI Resume screening Copilot</span>
            </h4>
            <p className="text-[11px] text-gray-400">
              Input candidate transcripts and match them against designated role targets using Gemini 3.5.
            </p>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Applied Job Title</label>
                <input 
                  type="text" 
                  value={screenerJobTitle}
                  onChange={(e) => setScreenerJobTitle(e.target.value)}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500 focus:outline-none" 
                />
              </div>
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Required Skills Tagging</label>
                <input 
                  type="text" 
                  value={screenerSkills}
                  onChange={(e) => setScreenerSkills(e.target.value)}
                  placeholder="e.g. Node.js, SQL"
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500 focus:outline-none" 
                />
              </div>
            </div>

            <div>
              <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Resume Text (Paste content here)</label>
              <textarea 
                rows={10}
                value={screenerResume}
                onChange={(e) => setScreenerResume(e.target.value)}
                className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 font-mono text-[11px] focus:border-blue-500 focus:outline-none" 
              />
            </div>

            <button
              id="btn_run_screener_ai"
              onClick={runScreeningAI}
              disabled={screenerLoading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-md flex items-center justify-center space-x-1.5 smooth-transition disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>{screenerLoading ? 'Running match analysis...' : 'Execute AI Match Evaluation'}</span>
            </button>
          </div>

          {/* Right panel output reports */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm flex flex-col justify-between">
            {screenerLoading ? (
              <div className="flex-1 flex flex-col items-center justify-center py-20">
                <div className="h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-gray-500 font-semibold font-mono animate-pulse">Gemini analyzing candidate keywords...</p>
              </div>
            ) : screeningResult ? (
              <div className="space-y-4">
                <div className="pb-4 border-b border-gray-100 dark:border-slate-800 flex justify-between items-center">
                  <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200">AI Sourcing Match Report</h4>
                  <div className="px-3 py-1 bg-emerald-50 text-emerald-600 dark:bg-emerald-950/20 dark:text-emerald-400 rounded-lg font-mono font-extrabold text-sm">
                    Match: {screeningResult.matchScore}%
                  </div>
                </div>

                <div className="space-y-3">
                  <div>
                    <h5 className="font-bold text-gray-700 dark:text-slate-300">Strengths Matching Role:</h5>
                    <ul className="list-disc pl-5 mt-1 text-gray-600 dark:text-slate-400 space-y-1">
                      {screeningResult.strengths.map((st: string) => (
                        <li key={st}>{st}</li>
                      ))}
                    </ul>
                  </div>

                  {screeningResult.missingSkills.length > 0 && (
                    <div>
                      <h5 className="font-bold text-rose-600 dark:text-rose-400">Missing Key Skills:</h5>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {screeningResult.missingSkills.map((ms: string) => (
                          <span key={ms} className="px-2 py-0.5 bg-rose-50 text-rose-600 dark:bg-rose-950/20 dark:text-rose-400 rounded-md font-bold text-[10px]">{ms}</span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h5 className="font-bold text-gray-700 dark:text-slate-300">Detailed AI Recommendation Summary:</h5>
                    <p className="text-gray-600 dark:text-slate-400 bg-gray-50 dark:bg-slate-950 p-3 rounded-lg border border-gray-100 dark:border-slate-800 leading-relaxed font-sans text-[11px] whitespace-pre-line">
                      {screeningResult.report}
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center py-20 text-center text-gray-400">
                <Sparkles className="h-10 w-10 text-gray-300 dark:text-slate-700 mb-2 animate-active-pulse" />
                <p className="text-xs font-semibold text-gray-800 dark:text-slate-300">Ready for Match Evaluation</p>
                <p className="text-[11px] text-gray-400 mt-1 max-w-xs">Fill out the form and hit Execute to screen skills transcripts.</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Sub Tab: AI Questions Generator */}
      {activeSubTab === 'interview-questions' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 text-xs">
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm space-y-4">
            <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200 flex items-center space-x-1.5">
              <Sparkles className="h-4 w-4 text-blue-500" />
              <span>Smart Interview Script Generator</span>
            </h4>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Target Job Role</label>
                <input 
                  type="text" 
                  value={intRole}
                  onChange={(e) => setIntRole(e.target.value)}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500 focus:outline-none" 
                />
              </div>
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Skills Area</label>
                <input 
                  type="text" 
                  value={intSkills}
                  onChange={(e) => setIntSkills(e.target.value)}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2 focus:border-blue-500 focus:outline-none" 
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Experience Focus</label>
                <select 
                  value={intExperience} 
                  onChange={(e) => setIntExperience(e.target.value)}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2"
                >
                  <option>Junior-Level</option>
                  <option>Mid-Level</option>
                  <option>Senior-Level</option>
                  <option>Lead Manager</option>
                </select>
              </div>
              <div>
                <label className="block text-gray-600 dark:text-slate-400 font-bold mb-1">Question Difficulty</label>
                <select 
                  value={intDifficulty} 
                  onChange={(e) => setIntDifficulty(e.target.value)}
                  className="w-full border border-gray-200 dark:border-slate-700 bg-white dark:bg-slate-800 rounded p-2"
                >
                  <option>Easy</option>
                  <option>Medium</option>
                  <option>Hard</option>
                  <option>Expert R&D</option>
                </select>
              </div>
            </div>

            <button
              id="btn_run_questions_ai"
              onClick={runInterviewQuestionsAI}
              disabled={questionsLoading}
              className="w-full py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-semibold shadow-md flex items-center justify-center space-x-1.5 smooth-transition disabled:opacity-50"
            >
              <Sparkles className="h-4 w-4" />
              <span>{questionsLoading ? 'Formulating sharp questions...' : 'Generate Questions Script'}</span>
            </button>
          </div>

          {/* AI Questions output */}
          <div className="bg-white dark:bg-slate-900 border border-gray-200 dark:border-slate-800 rounded-xl p-6 shadow-sm max-h-[80vh] overflow-y-auto">
            {questionsLoading ? (
              <div className="flex flex-col items-center justify-center py-20 h-full">
                <div className="h-8 w-8 border-4 border-blue-500 border-t-transparent rounded-full animate-spin mb-4" />
                <p className="text-gray-500 font-semibold font-mono animate-pulse">Gemini script writer online...</p>
              </div>
            ) : questionsResult && questionsResult.length > 0 ? (
              <div className="space-y-4">
                <h4 className="text-sm font-bold text-gray-800 dark:text-slate-200 border-b border-gray-100 dark:border-slate-800 pb-3">Sharp Custom Questions Script</h4>
                
                {questionsResult.map((q, idx) => (
                  <div key={idx} className="p-4 bg-gray-50 dark:bg-slate-800/40 border border-gray-100 dark:border-slate-800 rounded-xl space-y-2">
                    <p className="font-extrabold text-blue-600 dark:text-blue-400">Q{idx + 1}: {q.question}</p>
                    <p className="text-[10px] text-emerald-600 dark:text-emerald-400"><span className="font-bold">Target Keywords:</span> {q.expectedKeywords}</p>
                    <p className="text-[10px] text-gray-400 leading-normal"><span className="font-bold text-gray-500">Rating Guideline:</span> {q.hints}</p>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center py-20 h-full text-center text-gray-400">
                <HelpCircle className="h-10 w-10 text-gray-300 dark:text-slate-700 mb-2 animate-active-pulse" />
                <p className="text-xs font-semibold text-gray-800 dark:text-slate-300">Ready for Interview Script</p>
                <p className="text-[11px] text-gray-400 mt-1 max-w-xs">Fill out parameters on the left to output behavioral & technical interview rubrics.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
