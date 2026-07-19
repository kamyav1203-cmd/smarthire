import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Briefcase, Users, FileText, Check, X, PlusCircle, Edit, Trash2, Send, Mail, Phone, ExternalLink, RefreshCw, Sparkles, Award } from 'lucide-react';
import Spinner from '../components/Spinner';

const RecruiterDashboard = () => {
  const { user, showToast } = useAuth();

  const [jobs, setJobs] = useState([]);
  const [loadingJobs, setLoadingJobs] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);
  
  // Applicants for selected job
  const [applicants, setApplicants] = useState([]);
  const [loadingApplicants, setLoadingApplicants] = useState(false);
  const [selectedApplicant, setSelectedApplicant] = useState(null); // for AI profile modal

  // Forms state
  const [showJobForm, setShowJobForm] = useState(false);
  const [editingJobId, setEditingJobId] = useState(null);
  const [jobFormData, setJobFormData] = useState({
    title: '',
    company: user?.profile?.company || '',
    location: '',
    type: 'Full-time',
    salary: 'Not disclosed',
    description: '',
    requirements: ''
  });

  const [submittingJob, setSubmittingJob] = useState(false);

  // Fetch jobs created by this recruiter
  const fetchRecruiterJobs = async () => {
    setLoadingJobs(true);
    try {
      const response = await axios.get('/api/jobs');
      if (response.data.success) {
        // Filter jobs created by this user
        const myJobs = response.data.jobs.filter(job => job.createdBy._id === user._id);
        setJobs(myJobs);
        if (myJobs.length > 0) {
          setSelectedJob(myJobs[0]);
        }
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
      showToast('Failed to retrieve job posts', 'error');
    } finally {
      setLoadingJobs(false);
    }
  };

  // Fetch applicants for a job
  const fetchApplicants = async (jobId) => {
    if (!jobId) return;
    setLoadingApplicants(true);
    try {
      const response = await axios.get(`/api/applications/job/${jobId}`);
      if (response.data.success) {
        setApplicants(response.data.applications);
      }
    } catch (error) {
      console.error('Error fetching applicants:', error);
    } finally {
      setLoadingApplicants(false);
    }
  };

  useEffect(() => {
    fetchRecruiterJobs();
  }, []);

  useEffect(() => {
    if (selectedJob) {
      fetchApplicants(selectedJob._id);
      setSelectedApplicant(null);
    } else {
      setApplicants([]);
    }
  }, [selectedJob]);

  // Handle Form changes
  const handleJobFormChange = (e) => {
    setJobFormData({
      ...jobFormData,
      [e.target.name]: e.target.value
    });
  };

  const handleCreateOrEditJob = async (e) => {
    e.preventDefault();
    if (!jobFormData.title || !jobFormData.location || !jobFormData.description || !jobFormData.requirements) {
      showToast('Please fill in all required fields', 'error');
      return;
    }

    setSubmittingJob(true);
    const requirementsArray = jobFormData.requirements
      .split('\n')
      .map(line => line.trim())
      .filter(line => line !== '');

    try {
      if (editingJobId) {
        // Update Job
        const response = await axios.put(`/api/jobs/${editingJobId}`, {
          ...jobFormData,
          requirements: requirementsArray
        });
        if (response.data.success) {
          showToast('Job updated successfully!', 'success');
          // Refresh list
          fetchRecruiterJobs();
          setShowJobForm(false);
          setEditingJobId(null);
        }
      } else {
        // Create Job
        const response = await axios.post('/api/jobs', {
          ...jobFormData,
          requirements: requirementsArray
        });
        if (response.data.success) {
          showToast('Job posted successfully!', 'success');
          // Refresh list
          fetchRecruiterJobs();
          setShowJobForm(false);
        }
      }
    } catch (error) {
      console.error('Job operation failed:', error);
      showToast(error.response?.data?.message || 'Action failed', 'error');
    } finally {
      setSubmittingJob(false);
    }
  };

  const startEditJob = (job) => {
    setJobFormData({
      title: job.title,
      company: job.company,
      location: job.location,
      type: job.type,
      salary: job.salary,
      description: job.description,
      requirements: job.requirements.join('\n')
    });
    setEditingJobId(job._id);
    setShowJobForm(true);
  };

  const handleDeleteJob = async (jobId) => {
    if (!window.confirm('Are you sure you want to delete this job posting? This will remove all associated candidate applications.')) {
      return;
    }

    try {
      const response = await axios.delete(`/api/jobs/${jobId}`);
      if (response.data.success) {
        showToast('Job deleted successfully', 'success');
        const remainingJobs = jobs.filter(j => j._id !== jobId);
        setJobs(remainingJobs);
        if (selectedJob?._id === jobId) {
          setSelectedJob(remainingJobs[0] || null);
        }
      }
    } catch (error) {
      showToast('Failed to delete job', 'error');
    }
  };

  // Shortlist or Reject Applicant
  const handleStatusUpdate = async (appId, status) => {
    try {
      const response = await axios.patch(`/api/applications/${appId}/status`, { status });
      if (response.data.success) {
        showToast(`Candidate has been ${status.toLowerCase()}`, 'success');
        // Update local list
        setApplicants(
          applicants.map(app => (app._id === appId ? { ...app, status } : app))
        );
        // Update selected applicant details if modal is open
        if (selectedApplicant && selectedApplicant._id === appId) {
          setSelectedApplicant({ ...selectedApplicant, status });
        }
      }
    } catch (error) {
      showToast('Failed to update candidate status', 'error');
    }
  };

  const openJobForm = () => {
    setJobFormData({
      title: '',
      company: user?.profile?.company || '',
      location: '',
      type: 'Full-time',
      salary: 'Not disclosed',
      description: '',
      requirements: ''
    });
    setEditingJobId(null);
    setShowJobForm(true);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Recruiter Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Manage postings, screen applications, and shortlist candidates with AI insights</p>
        </div>
        <button
          onClick={openJobForm}
          className="gradient-btn px-5 py-3 rounded-xl text-sm font-semibold text-white flex items-center gap-1.5 shadow-md shadow-indigo-600/10"
        >
          <PlusCircle className="w-4 h-4" /> Post a Job
        </button>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="glass-card p-6 rounded-2xl border border-white/5 flex items-center space-x-4">
          <div className="bg-indigo-500/10 p-3 rounded-xl border border-indigo-500/20 text-indigo-400">
            <Briefcase className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">{jobs.length}</div>
            <div className="text-xs text-gray-500 uppercase font-semibold">Jobs Posted</div>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-white/5 flex items-center space-x-4">
          <div className="bg-purple-500/10 p-3 rounded-xl border border-purple-500/20 text-purple-400">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">
              {jobs.reduce((acc, job) => acc + (selectedJob?._id === job._id ? applicants.length : 0), 0) || 'All Active'}
            </div>
            <div className="text-xs text-gray-500 uppercase font-semibold">Active Applicants</div>
          </div>
        </div>

        <div className="glass-card p-6 rounded-2xl border border-white/5 flex items-center space-x-4">
          <div className="bg-emerald-500/10 p-3 rounded-xl border border-emerald-500/20 text-emerald-400">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <div className="text-2xl font-black text-white">
              {applicants.filter(a => a.status === 'Shortlisted').length}
            </div>
            <div className="text-xs text-gray-500 uppercase font-semibold">Shortlisted Candidates</div>
          </div>
        </div>
      </div>

      {/* Main Grid: Job lists & Applicant reviews */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Job board manager */}
        <div className="lg:col-span-4 space-y-4">
          <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
            <Briefcase className="w-5 h-5 text-indigo-400" /> Posted Openings
          </h2>

          {loadingJobs ? (
            <Spinner />
          ) : jobs.length === 0 ? (
            <div className="glass-card p-8 rounded-xl text-center border border-white/5">
              <p className="text-gray-400 text-sm">No jobs posted yet. Click 'Post a Job' above to get started!</p>
            </div>
          ) : (
            <div className="space-y-3">
              {jobs.map(job => (
                <div
                  key={job._id}
                  onClick={() => setSelectedJob(job)}
                  className={`glass-card p-4 rounded-xl border cursor-pointer hover:border-indigo-500/40 transition-all ${
                    selectedJob?._id === job._id ? 'border-indigo-500 bg-indigo-950/10' : 'border-white/5'
                  }`}
                >
                  <div className="flex justify-between items-start mb-2">
                    <h3 className="font-bold text-white text-sm truncate pr-2">{job.title}</h3>
                    <div className="flex gap-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          startEditJob(job);
                        }}
                        className="text-gray-400 hover:text-indigo-400 transition-colors p-1"
                        title="Edit Job"
                      >
                        <Edit className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeleteJob(job._id);
                        }}
                        className="text-gray-400 hover:text-rose-400 transition-colors p-1"
                        title="Delete Job"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-gray-500 mt-3">
                    <span>{job.location}</span>
                    <span className="bg-indigo-950 text-indigo-300 font-bold px-2 py-0.5 rounded border border-indigo-500/20 uppercase tracking-wider">
                      {job.type}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Right Column: Applicants list for selected job */}
        <div className="lg:col-span-8 space-y-4">
          <h2 className="text-lg font-bold text-white mb-2 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-400" /> Applicants for: <span className="text-indigo-300">"{selectedJob?.title || 'None selected'}"</span>
          </h2>

          {loadingApplicants ? (
            <Spinner />
          ) : !selectedJob ? (
            <div className="glass-panel p-8 text-center rounded-2xl border border-white/5">
              <p className="text-gray-500 text-sm">Select a job posting from the left pane to view candidates.</p>
            </div>
          ) : applicants.length === 0 ? (
            <div className="glass-panel p-12 text-center rounded-2xl border border-white/5 bg-slate-900/10">
              <p className="text-gray-400 text-sm">No applications received yet for this position.</p>
            </div>
          ) : (
            <div className="space-y-4">
              {applicants.map(app => (
                <div key={app._id} className="glass-card p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:border-indigo-500/20 transition-all">
                  {/* Candidate Profile Details */}
                  <div className="space-y-2 max-w-md">
                    <div className="flex items-center gap-2.5">
                      <h4 className="font-extrabold text-white text-md">{app.candidateId.name}</h4>
                      {app.resumeId?.aiAnalysis && (
                        <span className="flex items-center gap-1 bg-indigo-500/10 text-indigo-300 text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full border border-indigo-500/20">
                          <Sparkles className="w-3 h-3" /> Score {app.resumeId.aiAnalysis.score}
                        </span>
                      )}
                    </div>
                    
                    <p className="text-xs text-indigo-300 font-semibold">{app.candidateId.profile?.title || 'Software Engineer'}</p>
                    <p className="text-xs text-gray-400 flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-gray-500" /> {app.candidateId.email}</p>
                    
                    <div className="flex flex-wrap gap-1 mt-2">
                      {app.candidateId.profile?.skills?.slice(0, 5).map((skill, index) => (
                        <span key={index} className="text-[10px] bg-slate-900 border border-white/5 px-2 py-0.5 rounded text-gray-400">
                          {skill}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Actions & Decision buttons */}
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full md:w-auto">
                    {app.resumeId && (
                      <button
                        onClick={() => setSelectedApplicant(app)}
                        className="px-4 py-2 bg-slate-900 hover:bg-slate-800 border border-white/10 hover:border-white/20 text-gray-300 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5"
                      >
                        <FileText className="w-3.5 h-3.5" /> View AI Profile
                      </button>
                    )}

                    {app.status === 'Applied' ? (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleStatusUpdate(app._id, 'Shortlisted')}
                          className="flex-1 sm:flex-initial px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                        >
                          <Check className="w-3.5 h-3.5" /> Shortlist
                        </button>
                        <button
                          onClick={() => handleStatusUpdate(app._id, 'Rejected')}
                          className="flex-1 sm:flex-initial px-3.5 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                        >
                          <X className="w-3.5 h-3.5" /> Reject
                        </button>
                      </div>
                    ) : (
                      <span className={`px-3 py-1.5 rounded-xl text-[10px] font-bold uppercase tracking-wider text-center ${
                        app.status === 'Shortlisted'
                          ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                          : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                      }`}>
                        {app.status}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* AI Profile Review Modal overlay */}
      {selectedApplicant && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="glass-panel p-8 rounded-3xl border border-white/10 max-w-3xl w-full max-h-[85vh] overflow-y-auto space-y-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedApplicant(null)}
              className="absolute top-4 right-4 text-gray-400 hover:text-white"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Modal Header */}
            <div className="border-b border-white/10 pb-4 pr-8">
              <div className="flex items-center gap-3">
                <h3 className="text-xl font-bold text-white">{selectedApplicant.candidateId.name}</h3>
                <span className="bg-indigo-500/10 text-indigo-300 text-xs font-bold px-3 py-0.5 rounded-full border border-indigo-500/20">
                  ATS Score {selectedApplicant.resumeId.aiAnalysis.score}%
                </span>
              </div>
              <p className="text-sm text-indigo-400 mt-1">{selectedApplicant.candidateId.profile?.title || 'Software Engineer'}</p>
            </div>

            {/* AI Summary */}
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-2 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-indigo-400" /> AI Executive Summary
              </h4>
              <p className="text-xs text-gray-400 leading-relaxed bg-slate-900/40 p-4 rounded-xl border border-white/5">
                {selectedApplicant.resumeId.aiAnalysis.summary}
              </p>
            </div>

            {/* Strengths & Improvements */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <h4 className="text-sm font-bold text-emerald-400 mb-3 flex items-center gap-1.5">
                  <Check className="w-4 h-4" /> Candidate Strengths
                </h4>
                <ul className="space-y-2">
                  {selectedApplicant.resumeId.aiAnalysis.strengths.map((str, i) => (
                    <li key={i} className="text-xs text-gray-300 bg-emerald-950/20 border border-emerald-500/10 p-2.5 rounded-lg flex items-start">
                      <span className="text-emerald-400 mr-2">•</span>
                      <span>{str}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div>
                <h4 className="text-sm font-bold text-amber-400 mb-3 flex items-center gap-1.5">
                  <AlertCircle className="w-4 h-4" /> Suggested Areas to Improve
                </h4>
                <ul className="space-y-2">
                  {selectedApplicant.resumeId.aiAnalysis.improvements.map((imp, i) => (
                    <li key={i} className="text-xs text-gray-300 bg-amber-950/20 border border-amber-500/10 p-2.5 rounded-lg flex items-start">
                      <span className="text-amber-400 mr-2">•</span>
                      <span>{imp}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>

            {/* Suggested Interview Questions */}
            <div>
              <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-3 flex items-center gap-1.5">
                <Award className="w-4 h-4 text-indigo-400" /> Suggested Interview Questions
              </h4>
              <div className="space-y-2">
                {selectedApplicant.resumeId.aiAnalysis.suggestedQuestions.map((q, i) => (
                  <p key={i} className="text-xs text-gray-300 bg-slate-900 border border-white/5 p-3 rounded-lg flex gap-2">
                    <span className="text-indigo-400 font-bold">{i+1}.</span>
                    <span>{q}</span>
                  </p>
                ))}
              </div>
            </div>

            {/* Resume File link */}
            <div className="flex flex-col sm:flex-row items-center justify-between border-t border-white/10 pt-6 gap-4">
              <span className="text-xs text-gray-500">
                Uploaded File: <strong>{selectedApplicant.resumeId.fileName}</strong>
              </span>

              <div className="flex gap-3 w-full sm:w-auto">
                {selectedApplicant.status === 'Applied' && (
                  <>
                    <button
                      onClick={() => {
                        handleStatusUpdate(selectedApplicant._id, 'Shortlisted');
                      }}
                      className="flex-1 sm:flex-initial px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                    >
                      <Check className="w-4 h-4" /> Shortlist
                    </button>
                    <button
                      onClick={() => {
                        handleStatusUpdate(selectedApplicant._id, 'Rejected');
                      }}
                      className="flex-1 sm:flex-initial px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1"
                    >
                      <X className="w-4 h-4" /> Reject
                    </button>
                  </>
                )}
                {selectedApplicant.status !== 'Applied' && (
                  <span className={`px-4 py-2 rounded-xl text-xs font-bold uppercase tracking-wider text-center flex-1 sm:flex-initial ${
                    selectedApplicant.status === 'Shortlisted'
                      ? 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20'
                      : 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
                  }`}>
                    {selectedApplicant.status}
                  </span>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Post/Edit Job Form Modal overlay */}
      {showJobForm && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleCreateOrEditJob} className="glass-panel p-8 rounded-3xl border border-white/10 max-w-2xl w-full max-h-[85vh] overflow-y-auto space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="text-lg font-bold text-white">
                {editingJobId ? 'Edit Job Posting Details' : 'Post a New Job Opening'}
              </h3>
              <button type="button" onClick={() => setShowJobForm(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Job Title *</label>
                <input
                  type="text"
                  name="title"
                  required
                  value={jobFormData.title}
                  onChange={handleJobFormChange}
                  placeholder="e.g. Senior Node Developer"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Company Name *</label>
                <input
                  type="text"
                  name="company"
                  required
                  value={jobFormData.company}
                  onChange={handleJobFormChange}
                  placeholder="e.g. Acme Inc"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Location *</label>
                <input
                  type="text"
                  name="location"
                  required
                  value={jobFormData.location}
                  onChange={handleJobFormChange}
                  placeholder="e.g. New York, NY or Remote"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Job Type *</label>
                <select
                  name="type"
                  value={jobFormData.type}
                  onChange={handleJobFormChange}
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500 cursor-pointer"
                >
                  <option value="Full-time">Full-time</option>
                  <option value="Part-time">Part-time</option>
                  <option value="Contract">Contract</option>
                  <option value="Remote">Remote</option>
                  <option value="Internship">Internship</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Salary Offered</label>
                <input
                  type="text"
                  name="salary"
                  value={jobFormData.salary}
                  onChange={handleJobFormChange}
                  placeholder="e.g. $100k - $120k"
                  className="w-full bg-slate-900 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Job Description *</label>
              <textarea
                name="description"
                rows="4"
                required
                value={jobFormData.description}
                onChange={handleJobFormChange}
                placeholder="Detail core responsibilities, team dynamics, etc..."
                className="w-full bg-slate-900 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Requirements * (One requirement per line)</label>
              <textarea
                name="requirements"
                rows="4"
                required
                value={jobFormData.requirements}
                onChange={handleJobFormChange}
                placeholder="e.g.&#10;3+ years of experience with React&#10;Proficiency with REST APIs&#10;Experience with Docker containers"
                className="w-full bg-slate-900 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => setShowJobForm(false)}
                className="w-1/2 bg-gray-800 hover:bg-gray-700 text-gray-300 py-3 rounded-xl text-sm font-semibold transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={submittingJob}
                className="w-1/2 gradient-btn text-white py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-1.5"
              >
                {submittingJob ? (
                  <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
                <span>{editingJobId ? 'Update Posting' : 'Post Position'}</span>
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};

export default RecruiterDashboard;
