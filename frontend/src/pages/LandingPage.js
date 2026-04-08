import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, Lock, ArrowRight, Users, Briefcase, TrendingUp, Award, BarChart3, CheckCircle, Shield, Zap } from 'lucide-react';

const LandingPage = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const [scrollY, setScrollY] = useState(0);

  useEffect(() => {
    const handleScroll = () => setScrollY(window.scrollY);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    const result = await login(email, password);
    setLoading(false);

    if (result.success) {
      navigate('/dashboard');
    } else {
      setError(result.error);
    }
  };

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #1e1b4b 50%, #1e293b 100%)' }}>
      {/* Animated Background */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
        <div className="absolute top-40 right-20 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
        <div className="absolute bottom-20 left-1/3 w-80 h-80 bg-indigo-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>
      </div>

      {/* Hero Section */}
      <section className="relative min-h-screen flex items-center px-4 md:px-8 lg:px-16" data-testid="hero-section">
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left Side - Landing Content */}
          <div className="space-y-8 z-10" data-testid="hero-content">
            <div className="space-y-4">
              <h1 className="text-5xl lg:text-6xl font-bold bg-gradient-to-r from-blue-400 via-purple-400 to-pink-400 bg-clip-text text-transparent" style={{ fontFamily: 'Work Sans, sans-serif', lineHeight: '1.2' }}>
                Career Connect
              </h1>
              <p className="text-2xl text-slate-300 font-medium">Smart Placement Management System</p>
              <p className="text-lg text-slate-400 leading-relaxed">
                Streamline your campus placements with intelligent tracking, analytics, and role-based dashboards.
              </p>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-3 text-slate-300">
                <div className="w-10 h-10 rounded-lg bg-blue-500/20 flex items-center justify-center shrink-0">
                  <BarChart3 className="text-blue-400" size={20} />
                </div>
                <span>Role-based dashboards with real-time analytics</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <div className="w-10 h-10 rounded-lg bg-purple-500/20 flex items-center justify-center shrink-0">
                  <TrendingUp className="text-purple-400" size={20} />
                </div>
                <span>Comprehensive placement tracking & reporting</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <div className="w-10 h-10 rounded-lg bg-green-500/20 flex items-center justify-center shrink-0">
                  <Briefcase className="text-green-400" size={20} />
                </div>
                <span>Job posting & application management</span>
              </div>
              <div className="flex items-center gap-3 text-slate-300">
                <div className="w-10 h-10 rounded-lg bg-yellow-500/20 flex items-center justify-center shrink-0">
                  <Award className="text-yellow-400" size={20} />
                </div>
                <span>Resume management & student profiles</span>
              </div>
            </div>

            {/* Floating Mini Cards */}
            <div className="grid grid-cols-2 gap-4 pt-8">
              <div className="glass-card p-4 hover:scale-105 transition-transform duration-300" style={{ animation: 'float 3s ease-in-out infinite' }}>
                <Users className="text-blue-400 mb-2" size={24} />
                <p className="text-2xl font-bold text-white">1200+</p>
                <p className="text-sm text-slate-400">Students Placed</p>
              </div>
              <div className="glass-card p-4 hover:scale-105 transition-transform duration-300" style={{ animation: 'float 3s ease-in-out infinite', animationDelay: '0.5s' }}>
                <Briefcase className="text-purple-400 mb-2" size={24} />
                <p className="text-2xl font-bold text-white">300+</p>
                <p className="text-sm text-slate-400">Job Openings</p>
              </div>
            </div>
          </div>

          {/* Right Side - Login Card */}
          <div className="relative z-10" data-testid="login-section">
            <div className="glass-card p-8 glow-border relative">
              <div className="mb-6">
                <h2 className="text-2xl font-bold text-white mb-2">Welcome Back</h2>
                <p className="text-slate-400">Sign in to access your dashboard</p>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/50 text-red-400 px-4 py-3 rounded-lg mb-4" data-testid="login-error">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                    <input
                      type="email"
                      data-testid="login-email-input"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input-field pl-11"
                      placeholder="Enter your email"
                      required
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                    <input
                      type="password"
                      data-testid="login-password-input"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="input-field pl-11"
                      placeholder="Enter your password"
                      required
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  data-testid="login-submit-button"
                  disabled={loading}
                  className="btn-primary w-full flex items-center justify-center gap-2 relative z-10"
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                  {!loading && <ArrowRight size={20} />}
                </button>
              </form>

              <div className="mt-6 text-center relative z-20">
                <p className="text-slate-400 mb-4">
                  Don't have an account?{' '}
                  <Link to="/signup" className="text-blue-400 hover:text-blue-300 font-medium relative z-20" data-testid="signup-link">
                    Sign up
                  </Link>
                </p>
              </div>

              {/* Role Badges */}
              <div className="mt-8 pt-6 border-t border-slate-700">
                <p className="text-xs text-slate-500 mb-3 text-center">Available Roles</p>
                <div className="flex flex-wrap gap-2 justify-center">
                  <span className="px-3 py-1 bg-red-500/20 text-red-400 rounded-full text-xs border border-red-500/30">Admin</span>
                  <span className="px-3 py-1 bg-green-500/20 text-green-400 rounded-full text-xs border border-green-500/30">Student</span>
                  <span className="px-3 py-1 bg-blue-500/20 text-blue-400 rounded-full text-xs border border-blue-500/30">Employer</span>
                  <span className="px-3 py-1 bg-purple-500/20 text-purple-400 rounded-full text-xs border border-purple-500/30">Placement Officer</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid Section */}
      <section className="relative py-24 px-4 md:px-8 lg:px-16" data-testid="features-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Work Sans, sans-serif' }}>Powerful Features for Every Role</h2>
            <p className="text-xl text-slate-400">Tailored dashboards and tools for students, employers, and administrators</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <div className="glass-card p-6 hover:scale-105 transition-transform duration-300">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center mb-4">
                <Users className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Student Dashboard</h3>
              <p className="text-slate-400 text-sm">Browse jobs, track applications, and monitor placement status with interactive charts</p>
            </div>

            <div className="glass-card p-6 hover:scale-105 transition-transform duration-300">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center mb-4">
                <Briefcase className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Employer Portal</h3>
              <p className="text-slate-400 text-sm">Post jobs, manage applicants, and view hiring funnel analytics</p>
            </div>

            <div className="glass-card p-6 hover:scale-105 transition-transform duration-300">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-red-500 to-pink-600 flex items-center justify-center mb-4">
                <Shield className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Admin Control</h3>
              <p className="text-slate-400 text-sm">Manage users, change roles, and access comprehensive analytics</p>
            </div>

            <div className="glass-card p-6 hover:scale-105 transition-transform duration-300">
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center mb-4">
                <BarChart3 className="text-white" size={24} />
              </div>
              <h3 className="text-xl font-semibold text-white mb-2">Placement Analytics</h3>
              <p className="text-slate-400 text-sm">Track placement rates, department-wise stats, and generate reports</p>
            </div>
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="relative py-24 px-4 md:px-8 lg:px-16" data-testid="stats-section">
        <div className="max-w-7xl mx-auto">
          <div className="glass-card p-12">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8">
              <div className="text-center">
                <p className="text-5xl font-bold bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent mb-2">1200+</p>
                <p className="text-slate-400">Students Placed</p>
              </div>
              <div className="text-center">
                <p className="text-5xl font-bold bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent mb-2">85+</p>
                <p className="text-slate-400">Companies</p>
              </div>
              <div className="text-center">
                <p className="text-5xl font-bold bg-gradient-to-r from-green-400 to-emerald-400 bg-clip-text text-transparent mb-2">300+</p>
                <p className="text-slate-400">Job Openings</p>
              </div>
              <div className="text-center">
                <p className="text-5xl font-bold bg-gradient-to-r from-yellow-400 to-orange-400 bg-clip-text text-transparent mb-2">95%</p>
                <p className="text-slate-400">Placement Rate</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Dashboard Showcase */}
      <section className="relative py-24 px-4 md:px-8 lg:px-16" data-testid="showcase-section">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl font-bold text-white mb-4" style={{ fontFamily: 'Work Sans, sans-serif' }}>Built for Performance</h2>
            <p className="text-xl text-slate-400">Real-time charts, comprehensive analytics, and intuitive interfaces</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-card p-6">
              <BarChart3 className="text-blue-400 mb-4" size={32} />
              <h3 className="text-lg font-semibold text-white mb-2">Interactive Charts</h3>
              <p className="text-slate-400 text-sm">Visualize placement data with donut charts, bar charts, and line graphs</p>
            </div>
            <div className="glass-card p-6">
              <Zap className="text-yellow-400 mb-4" size={32} />
              <h3 className="text-lg font-semibold text-white mb-2">Real-time Updates</h3>
              <p className="text-slate-400 text-sm">Get instant notifications on application status changes</p>
            </div>
            <div className="glass-card p-6">
              <CheckCircle className="text-green-400 mb-4" size={32} />
              <h3 className="text-lg font-semibold text-white mb-2">Easy Management</h3>
              <p className="text-slate-400 text-sm">Manage jobs, applications, and users with simple interfaces</p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="relative py-12 px-4 md:px-8 lg:px-16 border-t border-slate-800" data-testid="footer-section">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div>
              <h3 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">Career Connect</h3>
              <p className="text-slate-500 text-sm mt-1">Smart Placement Management System</p>
            </div>
            <div className="flex gap-8 text-slate-400 text-sm">
              <Link to="/" className="hover:text-white transition-colors">Home</Link>
              <Link to="/signup" className="hover:text-white transition-colors">Sign Up</Link>
              <a href="#features" className="hover:text-white transition-colors">Features</a>
              <a href="#stats" className="hover:text-white transition-colors">About</a>
            </div>
          </div>
          <div className="mt-8 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
            <p>&copy; 2026 Career Connect. All rights reserved.</p>
          </div>
        </div>
      </footer>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `}</style>
    </div>
  );
};

export default LandingPage;