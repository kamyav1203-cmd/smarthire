import React, { useState, useEffect } from 'react';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Upload, FileText, CheckCircle, Award, Compass, AlertCircle, Phone, Briefcase, Plus, Save, BookOpen, Clock, X } from 'lucide-react';
import Spinner from '../components/Spinner';

const CandidateDashboard = () => {
  const { user, updateProfile, showToast } = useAuth();
  
  // Local states
  const [profileData, setProfileData] = useState({
    title: user?.profile?.title || '',
    skills: user?.profile?.skills?.join(', ') || '',
    bio: user?.profile?.bio || '',
    phone: user?.profile?.phone || ''
  });

  const [resume, setResume] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loadingResume, setLoadingResume] = useState(true);
  const [loadingApps, setLoadingApps] = useState(true);
  
  // File upload state
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [editingProfile, setEditingProfile] = useState(false);

  // Fetch resume details and applications on load
  const fetchData = async () => {
    // Fetch Resume
    setLoadingResume(true);
    try {
      const response = await axios.get('/api/resumes/my-resume');
      if (response.data.success) {
        setResume(response.data.resume);
      }
    } catch (error) {
      // If 404, it means resume is not uploaded yet, handle gracefully
      if (error.response?.status !== 404) {
        console.error('Error fetching resume:', error);
      }
    } finally {
      setLoadingResume(false);
    }

    // Fetch Applications
    setLoadingApps(true);
    try {
      const response = await axios.get('/api/applications/candidate');
      if (response.data.success) {
        setApplications(response.data.applications);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoadingApps(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleProfileChange = (e) => {
    setProfileData({
      ...profileData,
      [e.target.name]: e.target.value
    });
  };

  const handleProfileSubmit = async (e) => {
    e.preventDefault();
    const formattedSkills = profileData.skills
      .split(',')
      .map((skill) => skill.trim())
      .filter((skill) => skill !== '');

    const res = await updateProfile({
      title: profileData.title,
      skills: formattedSkills,
      bio: profileData.bio,
      phone: profileData.phone
    });

    if (res?.success) {
      setEditingProfile(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      const ext = file.name.split('.').pop().toLowerCase();
      if (!['pdf', 'docx', 'doc', 'txt'].includes(ext)) {
        showToast('Invalid file format. Upload PDF, DOCX, DOC, or TXT', 'error');
        return;
      }
      setSelectedFile(file);
    }
  };

  const handleUploadSubmit = async (e) => {
    e.preventDefault();
    if (!selectedFile) {
      showToast('Please select a file to upload', 'error');
      return;
    }

    const formData = new FormData();
    formData.append('resume', selectedFile);

    setUploading(true);
    try {
      const response = await axios.post('/api/resumes/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (response.data.success) {
        showToast('Resume uploaded and analyzed successfully!', 'success');
        setResume(response.data.resume);
        setSelectedFile(null);
      }
    } catch (error) {
      const msg = error.response?.data?.message || 'Failed to analyze resume';
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  // Helper to get status class
  const getStatusBadge = (status) => {
    const classes = {
      Applied: 'bg-indigo-500/10 text-indigo-300 border border-indigo-500/20',
      Shortlisted: 'bg-emerald-500/10 text-emerald-300 border border-emerald-500/20',
      Rejected: 'bg-rose-500/10 text-rose-300 border border-rose-500/20'
    };
    return classes[status] || classes.Applied;
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Top Banner containing Profile Overview */}
      <div className="glass-panel p-6 rounded-2xl border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-white">Candidate Dashboard</h1>
          <p className="text-gray-400 text-sm mt-1">Manage resume, trace applications, and review AI insights</p>
        </div>
        
        {!editingProfile && (
          <button
            onClick={() => setEditingProfile(true)}
            className="px-4 py-2 border border-indigo-500/30 hover:border-indigo-500 text-indigo-300 hover:text-white rounded-xl text-sm font-semibold transition-all"
          >
            Edit Profile
          </button>
        )}
      </div>

      {/* Editing Profile Modal overlay */}
      {editingProfile && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <form onSubmit={handleProfileSubmit} className="glass-panel p-8 rounded-2xl border border-white/10 max-w-lg w-full space-y-4 shadow-2xl">
            <div className="flex justify-between items-center border-b border-white/10 pb-4">
              <h3 className="text-lg font-bold text-white">Update Profile Details</h3>
              <button type="button" onClick={() => setEditingProfile(false)} className="text-gray-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Professional Title</label>
              <input
                type="text"
                name="title"
                value={profileData.title}
                onChange={handleProfileChange}
                placeholder="Full Stack Developer"
                className="w-full bg-slate-900 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Phone Number</label>
              <input
                type="text"
                name="phone"
                value={profileData.phone}
                onChange={handleProfileChange}
                placeholder="+1 (555) 019-2834"
                className="w-full bg-slate-900 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Skills (Comma separated)</label>
              <input
                type="text"
                name="skills"
                value={profileData.skills}
                onChange={handleProfileChange}
                placeholder="React, Node.js, MongoDB, Docker, Git"
                className="w-full bg-slate-900 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-300 uppercase tracking-wider mb-2">Short Biography</label>
              <textarea
                name="bio"
                rows="3"
                value={profileData.bio}
                onChange={handleProfileChange}
                placeholder="Write a brief intro..."
                className="w-full bg-slate-900 border border-white/10 rounded-xl py-2.5 px-4 text-white text-sm focus:outline-none focus:border-indigo-500 resize-none"
              />
            </div>

            <div className="flex gap-4 pt-4">
              <button
                type="button"
                onClick={() => setEditingProfile(false)}
                className="w-1/2 bg-gray-800 hover:bg-gray-700 text-gray-300 py-3 rounded-xl text-sm font-semibold transition-all"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="w-1/2 gradient-btn text-white py-3 rounded-xl text-sm font-semibold transition-all flex items-center justify-center gap-1.5"
              >
                <Save className="w-4 h-4" /> Save Profile
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Profile summary card */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left: Upload and Profile details */}
        <div className="lg:col-span-4 space-y-6">
          {/* Profile Overview Details */}
          <div className="glass-card p-6 rounded-2xl border border-white/5">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Compass className="w-5 h-5 text-indigo-400" /> Professional Details
            </h2>
            <div className="space-y-4 text-sm">
              <div>
                <span className="text-gray-500 block">Title</span>
                <span className="text-gray-200 font-semibold">{user?.profile?.title || 'Not specified'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Phone</span>
                <span className="text-gray-200 font-semibold">{user?.profile?.phone || 'Not specified'}</span>
              </div>
              <div>
                <span className="text-gray-500 block">Skills</span>
                <div className="flex flex-wrap gap-2 mt-1.5">
                  {user?.profile?.skills && user.profile.skills.length > 0 ? (
                    user.profile.skills.map((skill, index) => (
                      <span key={index} className="text-xs bg-slate-900 border border-white/5 px-2.5 py-1 rounded-md text-gray-300">
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-gray-400 italic">No skills listed</span>
                  )}
                </div>
              </div>
              <div>
                <span className="text-gray-500 block">Bio</span>
                <p className="text-gray-300 mt-1 text-xs leading-relaxed whitespace-pre-wrap">{user?.profile?.bio || 'No biography added yet.'}</p>
              </div>
            </div>
          </div>

          {/* Upload Box */}
          <div className="glass-card p-6 rounded-2xl border border-white/5">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Upload className="w-5 h-5 text-indigo-400" /> Upload Resume
            </h2>

            <form onSubmit={handleUploadSubmit} className="space-y-4">
              <div className="border-2 border-dashed border-white/10 hover:border-indigo-500/40 rounded-2xl p-6 text-center cursor-pointer transition-all bg-slate-900/40 relative">
                <input
                  type="file"
                  id="resumeUpload"
                  onChange={handleFileChange}
                  className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                  accept=".pdf,.docx,.doc,.txt"
                />
                <FileText className="w-10 h-10 text-indigo-400 mx-auto mb-3" />
                <span className="text-xs text-indigo-300 block font-semibold hover:underline">Click to browse file</span>
                <span className="text-[10px] text-gray-500 block mt-1">Supports PDF, DOCX, DOC, TXT (Max 5MB)</span>
              </div>

              {selectedFile && (
                <div className="bg-slate-900 p-3 rounded-xl border border-white/5 flex items-center justify-between">
                  <div className="flex items-center space-x-2 truncate">
                    <FileText className="w-4 h-4 text-emerald-400 flex-shrink-0" />
                    <span className="text-xs text-gray-300 truncate">{selectedFile.name}</span>
                  </div>
                  <button type="button" onClick={() => setSelectedFile(null)} className="text-gray-500 hover:text-gray-300">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={uploading || !selectedFile}
                className="w-full gradient-btn py-3 rounded-xl text-xs font-bold text-white flex items-center justify-center gap-1.5 disabled:opacity-50"
              >
                {uploading ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Analyzing Resume...</span>
                  </>
                ) : (
                  <span>Upload & Analyze</span>
                )}
              </button>
            </form>
          </div>
        </div>

        {/* Right: AI Score, Summary & Suggestions */}
        <div className="lg:col-span-8 space-y-6">
          {loadingResume ? (
            <Spinner />
          ) : resume ? (
            <>
              {/* ATS SCORE CIRCULAR GAUGE & Summary */}
              <div className="glass-panel p-6 rounded-2xl border border-white/5 grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
                {/* Score Chart */}
                <div className="md:col-span-4 flex flex-col items-center justify-center relative">
                  <div className="w-32 h-32 relative">
                    <svg className="w-full h-full" viewBox="0 0 36 36">
                      <path
                        className="text-slate-800"
                        strokeWidth="3"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                      <path
                        className="text-indigo-500"
                        strokeWidth="3"
                        strokeDasharray={`${resume.aiAnalysis.score}, 100`}
                        strokeLinecap="round"
                        stroke="currentColor"
                        fill="none"
                        d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                      />
                    </svg>
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-white">
                      <span className="text-3xl font-extrabold">{resume.aiAnalysis.score}</span>
                      <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold">ATS Score</span>
                    </div>
                  </div>
                </div>

                {/* Summary */}
                <div className="md:col-span-8">
                  <h3 className="text-lg font-bold text-white mb-2 flex items-center gap-1.5">
                    <Award className="w-5 h-5 text-indigo-400" />
                    <span>AI Profile Evaluation</span>
                  </h3>
                  <p className="text-sm text-gray-400 leading-relaxed">{resume.aiAnalysis.summary}</p>
                  
                  {/* File information */}
                  <div className="mt-4 flex items-center space-x-2 text-xs text-gray-500 bg-slate-900/60 p-2.5 rounded-lg border border-white/5 w-fit">
                    <FileText className="w-4 h-4 text-indigo-400" />
                    <span>Active Resume: <strong>{resume.fileName}</strong></span>
                  </div>
                </div>
              </div>

              {/* Strengths and Suggestions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Strengths */}
                <div className="glass-card p-6 rounded-2xl border border-white/5 bg-slate-900/20">
                  <h3 className="text-md font-bold text-emerald-400 mb-4 flex items-center gap-2">
                    <CheckCircle className="w-4 h-4" /> Resume Strengths
                  </h3>
                  <ul className="space-y-2">
                    {resume.aiAnalysis.strengths.map((str, index) => (
                      <li key={index} className="text-xs text-gray-300 flex items-start bg-emerald-950/20 border border-emerald-500/10 p-2.5 rounded-lg">
                        <span className="text-emerald-400 mr-2 font-bold">•</span>
                        <span>{str}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Improvements */}
                <div className="glass-card p-6 rounded-2xl border border-white/5 bg-slate-900/20">
                  <h3 className="text-md font-bold text-amber-400 mb-4 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" /> Suggestions for Improvement
                  </h3>
                  <ul className="space-y-2">
                    {resume.aiAnalysis.improvements.map((imp, index) => (
                      <li key={index} className="text-xs text-gray-300 flex items-start bg-amber-950/20 border border-amber-500/10 p-2.5 rounded-lg">
                        <span className="text-amber-400 mr-2 font-bold">•</span>
                        <span>{imp}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* AI Generated Practice Questions */}
              <div className="glass-card p-6 rounded-2xl border border-white/5">
                <h3 className="text-md font-bold text-white mb-4 flex items-center gap-2">
                  <BookOpen className="w-5 h-5 text-indigo-400" /> Tailored Mock Interview Questions
                </h3>
                <div className="space-y-3">
                  {resume.aiAnalysis.suggestedQuestions.map((q, index) => (
                    <div key={index} className="bg-slate-900/60 border border-white/5 p-4 rounded-xl flex gap-3 items-start">
                      <span className="bg-indigo-500/10 text-indigo-300 w-6 h-6 flex items-center justify-center rounded-lg text-xs font-bold flex-shrink-0">
                        {index + 1}
                      </span>
                      <p className="text-xs text-gray-300 leading-relaxed font-medium">{q}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          ) : (
            <div className="glass-panel p-12 rounded-2xl border border-white/5 text-center flex flex-col justify-center items-center min-h-[40vh] bg-slate-900/10">
              <FileText className="w-12 h-12 text-gray-600 mb-4" />
              <h3 className="text-lg font-bold text-white">No AI Analysis Found</h3>
              <p className="text-sm text-gray-500 mt-2 max-w-sm">
                Upload your resume in PDF/DOCX/TXT format in the side pane to get an automated ATS evaluation, recommendations, and mock interview questions.
              </p>
            </div>
          )}

          {/* Job application tracker */}
          <div className="glass-card p-6 rounded-2xl border border-white/5">
            <h2 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5 text-indigo-400" /> Track Applications
            </h2>

            {loadingApps ? (
              <Spinner />
            ) : applications.length === 0 ? (
              <p className="text-xs text-gray-500 text-center py-6">You haven't applied to any jobs yet. Check the job board!</p>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-white/10 text-gray-400">
                      <th className="pb-3 font-semibold">Job Details</th>
                      <th className="pb-3 font-semibold">Location</th>
                      <th className="pb-3 font-semibold">Date Applied</th>
                      <th className="pb-3 font-semibold text-right">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {applications.map((app) => (
                      <tr key={app._id} className="border-b border-white/5 hover:bg-slate-900/10">
                        <td className="py-4">
                          <div className="font-bold text-gray-200">{app.jobId.title}</div>
                          <div className="text-[10px] text-gray-500 mt-0.5">{app.jobId.company}</div>
                        </td>
                        <td className="py-4 text-gray-300">{app.jobId.location}</td>
                        <td className="py-4 text-gray-400">
                          {new Date(app.createdAt).toLocaleDateString(undefined, {
                            month: 'short',
                            day: 'numeric',
                            year: 'numeric'
                          })}
                        </td>
                        <td className="py-4 text-right">
                          <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wide ${getStatusBadge(app.status)}`}>
                            {app.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CandidateDashboard;
