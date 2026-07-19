import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useAuth } from '../context/AuthContext';
import { Search, MapPin, Briefcase, DollarSign, Calendar, ChevronRight, Filter, AlertTriangle } from 'lucide-react';
import Spinner from '../components/Spinner';

const JobsList = () => {
  const { user, showToast } = useAuth();
  const navigate = useNavigate();

  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedJob, setSelectedJob] = useState(null);

  // Filters state
  const [search, setSearch] = useState('');
  const [location, setLocation] = useState('');
  const [type, setType] = useState('');

  const [applying, setApplying] = useState(false);

  const fetchJobs = async () => {
    setLoading(true);
    try {
      const params = {};
      if (search) params.search = search;
      if (location) params.location = location;
      if (type) params.type = type;

      const response = await axios.get('/api/jobs', { params });
      if (response.data.success) {
        setJobs(response.data.jobs);
        // Automatically select the first job if available
        if (response.data.jobs.length > 0) {
          setSelectedJob(response.data.jobs[0]);
        } else {
          setSelectedJob(null);
        }
      }
    } catch (error) {
      console.error('Error fetching jobs:', error);
      showToast('Failed to retrieve job openings', 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJobs();
  }, [type]); // Refetch on filter toggle immediately

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchJobs();
  };

  const handleApply = async (jobId) => {
    if (!user) {
      showToast('Please register or log in as a candidate to apply', 'info');
      navigate('/login');
      return;
    }

    if (user.role !== 'candidate') {
      showToast('Only candidates can apply to job listings', 'error');
      return;
    }

    setApplying(true);
    try {
      const response = await axios.post('/api/applications', { jobId });
      if (response.data.success) {
        showToast('Application submitted successfully!', 'success');
      }
    } catch (error) {
      const message = error.response?.data?.message || 'Failed to submit application';
      showToast(message, 'error');
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 min-h-[85vh]">
      {/* Search & Filter Header Form */}
      <form onSubmit={handleSearchSubmit} className="glass-panel p-6 rounded-2xl border border-white/5 mb-8">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
          {/* Keyword Search */}
          <div className="relative">
            <Search className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Job title, company, keyword..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-white text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Location */}
          <div className="relative">
            <MapPin className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="City, state, or Remote..."
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-white text-sm focus:outline-none focus:border-indigo-500"
            />
          </div>

          {/* Job Type Select */}
          <div className="relative">
            <Briefcase className="absolute left-3 top-3.5 w-4 h-4 text-gray-400" />
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full bg-slate-900 border border-white/10 rounded-xl py-3 pl-9 pr-4 text-white text-sm focus:outline-none focus:border-indigo-500 appearance-none cursor-pointer"
            >
              <option value="">All Job Types</option>
              <option value="Full-time">Full-time</option>
              <option value="Part-time">Part-time</option>
              <option value="Contract">Contract</option>
              <option value="Remote">Remote</option>
              <option value="Internship">Internship</option>
            </select>
          </div>

          {/* Search Button */}
          <button
            type="submit"
            className="w-full gradient-btn py-3 rounded-xl text-sm font-semibold text-white transition-all shadow-md shadow-indigo-600/10"
          >
            Filter Jobs
          </button>
        </div>
      </form>

      {/* Main Split Layout */}
      {loading ? (
        <Spinner size="lg" />
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Left Pane: Job List */}
          <div className="lg:col-span-5 space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
              <Briefcase className="w-5 h-5 text-indigo-400" />
              <span>Available Openings ({jobs.length})</span>
            </h2>

            {jobs.length === 0 ? (
              <div className="glass-card p-8 rounded-xl text-center border border-white/5">
                <AlertTriangle className="w-8 h-8 text-amber-500 mx-auto mb-3" />
                <p className="text-gray-400 text-sm">No jobs match your search parameters. Try clearing your filters.</p>
              </div>
            ) : (
              jobs.map((job) => (
                <div
                  key={job._id}
                  onClick={() => setSelectedJob(job)}
                  className={`glass-card p-5 rounded-xl border cursor-pointer hover:border-indigo-500/50 transition-all duration-200 ${
                    selectedJob?._id === job._id
                      ? 'border-indigo-500 bg-indigo-950/20'
                      : 'border-white/5'
                  }`}
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="font-bold text-white text-md hover:text-indigo-300 transition-colors">
                        {job.title}
                      </h3>
                      <p className="text-sm text-gray-400 mt-1">{job.company}</p>
                    </div>
                    <span className="text-[11px] font-semibold uppercase tracking-wider bg-indigo-500/20 text-indigo-300 px-2.5 py-1 rounded-full">
                      {job.type}
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-gray-500 mt-4">
                    <span className="flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5 text-gray-600" /> {job.location}
                    </span>
                    <span className="flex items-center gap-1">
                      <DollarSign className="w-3.5 h-3.5 text-gray-600" /> {job.salary}
                    </span>
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Right Pane: Selected Job Detail View */}
          <div className="lg:col-span-7">
            {selectedJob ? (
              <div className="glass-panel p-8 rounded-2xl border border-white/5 sticky top-24">
                {/* Title & Company */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-white/10 pb-6 mb-6 gap-4">
                  <div>
                    <h1 className="text-2xl sm:text-3xl font-extrabold text-white">{selectedJob.title}</h1>
                    <p className="text-indigo-400 font-semibold text-lg mt-1">{selectedJob.company}</p>
                  </div>
                  
                  {(!user || user.role === 'candidate') && (
                    <button
                      onClick={() => handleApply(selectedJob._id)}
                      disabled={applying}
                      className="gradient-btn px-6 py-3 rounded-xl font-bold text-white text-sm tracking-wide disabled:opacity-50"
                    >
                      {applying ? 'Applying...' : 'Apply for Job'}
                    </button>
                  )}
                </div>

                {/* Job Metadata Grid */}
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6 bg-slate-900/50 p-4 rounded-xl border border-white/5">
                  <div className="flex items-center space-x-2 text-sm">
                    <MapPin className="w-4 h-4 text-indigo-400" />
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-semibold">Location</div>
                      <div className="text-gray-300">{selectedJob.location}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-sm">
                    <Briefcase className="w-4 h-4 text-indigo-400" />
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-semibold">Job Type</div>
                      <div className="text-gray-300">{selectedJob.type}</div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-2 text-sm col-span-2 md:col-span-1">
                    <DollarSign className="w-4 h-4 text-indigo-400" />
                    <div>
                      <div className="text-xs text-gray-500 uppercase font-semibold">Salary</div>
                      <div className="text-gray-300">{selectedJob.salary}</div>
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div className="mb-6">
                  <h3 className="text-md font-bold text-white mb-2 uppercase tracking-wide">Job Description</h3>
                  <p className="text-sm text-gray-400 leading-relaxed whitespace-pre-line">{selectedJob.description}</p>
                </div>

                {/* Requirements */}
                <div>
                  <h3 className="text-md font-bold text-white mb-3 uppercase tracking-wide">Key Requirements</h3>
                  <ul className="space-y-2">
                    {selectedJob.requirements.map((req, index) => (
                      <li key={index} className="flex items-start text-sm text-gray-400">
                        <ChevronRight className="w-4 h-4 text-indigo-400 mr-2 mt-0.5 flex-shrink-0" />
                        <span>{req}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="glass-panel p-12 rounded-2xl border border-white/5 text-center flex flex-col justify-center items-center h-full min-h-[40vh]">
                <Briefcase className="w-12 h-12 text-gray-700 mb-4" />
                <h3 className="text-lg font-bold text-white">No Job Selected</h3>
                <p className="text-sm text-gray-500 mt-2">Select a job from the list on the left to see complete descriptions and apply.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default JobsList;
