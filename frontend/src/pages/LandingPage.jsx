import React from 'react';
import { Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Brain, FileText, Briefcase, TrendingUp, Users, ShieldCheck, ArrowRight } from 'lucide-react';

const LandingPage = () => {
  const { user } = useAuth();

  return (
    <div className="relative overflow-hidden min-h-screen flex flex-col justify-center">
      {/* Background blobs for premium lighting effect */}
      <div className="absolute top-1/4 left-1/10 w-96 h-96 bg-indigo-600/10 rounded-full blur-3xl -z-10 animate-pulse" />
      <div className="absolute bottom-1/4 right-1/10 w-96 h-96 bg-purple-600/10 rounded-full blur-3xl -z-10 animate-pulse" />

      {/* Hero Section */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-16 pb-12 text-center">
        <div className="inline-flex items-center space-x-2 bg-indigo-950/40 border border-indigo-500/20 px-3 py-1.5 rounded-full text-indigo-300 text-xs font-semibold tracking-wide uppercase mb-6 hover:border-indigo-500/40 transition-colors">
          <Brain className="w-4 h-4 text-indigo-400" />
          <span>Supercharged by AI Engine</span>
        </div>
        
        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight mb-6">
          Hire Smarter. Land Faster.<br />
          <span className="gradient-text">AI-Driven Recruitment.</span>
        </h1>
        
        <p className="text-lg sm:text-xl text-gray-400 max-w-3xl mx-auto mb-10 leading-relaxed">
          SmartHire bridges the gap between candidates and recruiters using advanced resume parsing and AI evaluations. Get instant ATS scores, improvement suggestions, and practice tailored interview questions.
        </p>

        {/* Call to Actions */}
        <div className="flex flex-col sm:flex-row justify-center items-center gap-4 mb-20">
          {user ? (
            <Link
              to={user.role === 'recruiter' ? '/recruiter-dashboard' : '/dashboard'}
              className="gradient-btn px-8 py-4 rounded-xl text-md font-semibold text-white flex items-center justify-center w-full sm:w-auto"
            >
              Go to Dashboard <ArrowRight className="w-4 h-4 ml-2" />
            </Link>
          ) : (
            <>
              <Link
                to="/register"
                className="gradient-btn px-8 py-4 rounded-xl text-md font-semibold text-white flex items-center justify-center w-full sm:w-auto hover-lift"
              >
                Get Started <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
              <Link
                to="/jobs"
                className="px-8 py-4 rounded-xl text-md font-semibold text-gray-300 hover:text-white glass-card hover:bg-slate-800 transition-all flex items-center justify-center w-full sm:w-auto hover-lift"
              >
                Browse Job Board
              </Link>
            </>
          )}
        </div>

        {/* Feature Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 text-left mt-10">
          <div className="glass-card p-8 rounded-2xl hover-lift border border-white/5">
            <div className="bg-indigo-600/10 p-3 rounded-xl w-12 h-12 flex items-center justify-center mb-6 border border-indigo-500/20">
              <FileText className="w-6 h-6 text-indigo-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Resume Optimization</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Upload your resume and get an instant ATS score check, structural reviews, and targeted recommendations to align with modern hiring standards.
            </p>
          </div>

          <div className="glass-card p-8 rounded-2xl hover-lift border border-white/5">
            <div className="bg-purple-600/10 p-3 rounded-xl w-12 h-12 flex items-center justify-center mb-6 border border-purple-500/20">
              <Brain className="w-6 h-6 text-purple-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">AI Interview Generator</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Generate custom behavior and technical interview questions based directly on your resume skills to prepare effectively for technical screenings.
            </p>
          </div>

          <div className="glass-card p-8 rounded-2xl hover-lift border border-white/5">
            <div className="bg-pink-600/10 p-3 rounded-xl w-12 h-12 flex items-center justify-center mb-6 border border-pink-500/20">
              <Briefcase className="w-6 h-6 text-pink-400" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">Seamless Applications</h3>
            <p className="text-sm text-gray-400 leading-relaxed">
              Recruiters can create jobs and review applicant pools complete with automated candidate rankings, while candidates track their application status transparently.
            </p>
          </div>
        </div>

        {/* Stats Grid */}
        <div className="glass-card p-8 rounded-2xl mt-20 border border-white/5">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
            <div>
              <div className="text-3xl font-extrabold text-white">98%</div>
              <div className="text-xs text-gray-500 font-medium uppercase mt-1">Accuracy Score</div>
            </div>
            <div className="border-l border-white/5">
              <div className="text-3xl font-extrabold text-white">10k+</div>
              <div className="text-xs text-gray-500 font-medium uppercase mt-1">Resumes Scored</div>
            </div>
            <div className="border-l border-white/5">
              <div className="text-3xl font-extrabold text-white">500+</div>
              <div className="text-xs text-gray-500 font-medium uppercase mt-1">Jobs Created</div>
            </div>
            <div className="border-l border-white/5">
              <div className="text-3xl font-extrabold text-white">&lt; 3s</div>
              <div className="text-xs text-gray-500 font-medium uppercase mt-1">AI Match Speed</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LandingPage;
