import React from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Briefcase, LogOut, User, Menu, X, PlusCircle, LayoutDashboard, Search } from 'lucide-react';

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isOpen, setIsOpen] = React.useState(false);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  const navLinkClass = (path) =>
    `px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
      isActive(path)
        ? 'bg-indigo-600 text-white'
        : 'text-gray-300 hover:text-white hover:bg-slate-800'
    }`;

  return (
    <nav className="glass-panel sticky top-0 z-40 w-full border-b border-white/5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <Link to="/" className="flex items-center space-x-2">
              <div className="bg-gradient-to-r from-indigo-500 to-purple-600 p-2 rounded-lg text-white">
                <Briefcase className="w-5 h-5" />
              </div>
              <span className="font-extrabold text-xl tracking-tight text-white">
                Smart<span className="text-indigo-400">Hire</span>
              </span>
            </Link>
          </div>

          {/* Desktop Nav Items */}
          <div className="hidden md:flex items-center space-x-4">
            <Link to="/jobs" className={navLinkClass('/jobs')}>
              <span className="flex items-center gap-1.5">
                <Search className="w-4 h-4" /> Find Jobs
              </span>
            </Link>

            {user ? (
              <>
                {user.role === 'candidate' ? (
                  <Link to="/dashboard" className={navLinkClass('/dashboard')}>
                    <span className="flex items-center gap-1.5">
                      <LayoutDashboard className="w-4 h-4" /> Candidate Dashboard
                    </span>
                  </Link>
                ) : (
                  <>
                    <Link to="/recruiter-dashboard" className={navLinkClass('/recruiter-dashboard')}>
                      <span className="flex items-center gap-1.5">
                        <LayoutDashboard className="w-4 h-4" /> Recruiter Dashboard
                      </span>
                    </Link>
                  </>
                )}

                {/* Profile User Badge & Logout */}
                <div className="flex items-center space-x-3 border-l border-white/10 pl-4 ml-2">
                  <div className="flex items-center space-x-2">
                    <div className="bg-slate-800 p-1.5 rounded-full border border-white/5 text-indigo-400">
                      <User className="w-4 h-4" />
                    </div>
                    <div className="flex flex-col">
                      <span className="text-sm font-semibold text-white leading-none">{user.name}</span>
                      <span className="text-[10px] text-indigo-300 font-bold uppercase tracking-wider mt-0.5">
                        {user.role}
                      </span>
                    </div>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-2 rounded-lg text-gray-400 hover:text-rose-400 hover:bg-slate-800 transition-all duration-200"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              </>
            ) : (
              <div className="flex items-center space-x-3 border-l border-white/10 pl-4 ml-2">
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-gray-300 hover:text-white hover:bg-slate-800 transition-all duration-200"
                >
                  Log In
                </Link>
                <Link
                  to="/register"
                  className="px-4 py-2 rounded-lg text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-500 transition-all duration-200 shadow-md shadow-indigo-600/10"
                >
                  Sign Up
                </Link>
              </div>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="p-2 rounded-lg text-gray-400 hover:text-white hover:bg-slate-800 focus:outline-none"
            >
              {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden glass-panel border-t border-white/5 px-2 pt-2 pb-4 space-y-1">
          <Link
            to="/jobs"
            onClick={() => setIsOpen(false)}
            className="block px-3 py-2 rounded-lg text-base font-medium text-gray-300 hover:text-white hover:bg-slate-800"
          >
            Find Jobs
          </Link>
          {user ? (
            <>
              {user.role === 'candidate' ? (
                <Link
                  to="/dashboard"
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-2 rounded-lg text-base font-medium text-gray-300 hover:text-white hover:bg-slate-800"
                >
                  Candidate Dashboard
                </Link>
              ) : (
                <Link
                  to="/recruiter-dashboard"
                  onClick={() => setIsOpen(false)}
                  className="block px-3 py-2 rounded-lg text-base font-medium text-gray-300 hover:text-white hover:bg-slate-800"
                >
                  Recruiter Dashboard
                </Link>
              )}
              <div className="border-t border-white/10 my-2 pt-2 pl-3">
                <div className="flex items-center space-x-2 mb-3">
                  <User className="w-5 h-5 text-indigo-400" />
                  <div>
                    <div className="text-base font-medium text-white">{user.name}</div>
                    <div className="text-xs text-indigo-300 font-bold uppercase">{user.role}</div>
                  </div>
                </div>
                <button
                  onClick={() => {
                    setIsOpen(false);
                    handleLogout();
                  }}
                  className="w-full flex items-center px-3 py-2 rounded-lg text-base font-medium text-rose-400 hover:bg-rose-950/20"
                >
                  <LogOut className="w-4 h-4 mr-2" /> Logout
                </button>
              </div>
            </>
          ) : (
            <div className="border-t border-white/10 pt-4 flex flex-col space-y-2 px-3">
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="text-center py-2 rounded-lg text-base font-medium text-gray-300 hover:text-white hover:bg-slate-800"
              >
                Log In
              </Link>
              <Link
                to="/register"
                onClick={() => setIsOpen(false)}
                className="text-center py-2 rounded-lg text-base font-medium text-white bg-indigo-600 hover:bg-indigo-500"
              >
                Sign Up
              </Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
