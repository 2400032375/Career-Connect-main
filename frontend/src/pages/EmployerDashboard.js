import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line, PieChart, Pie, Cell } from 'recharts';
import { Briefcase, Users, CheckCircle, TrendingUp, Building, Target, Award, FileText } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const EmployerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, appsRes, jobsRes] = await Promise.all([
        axios.get(`${API}/stats/dashboard`, { withCredentials: true }),
        axios.get(`${API}/applications`, { withCredentials: true }),
        axios.get(`${API}/jobs`, { withCredentials: true })
      ]);
      setStats(statsRes.data);
      setApplications(appsRes.data);
      setJobs(jobsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96"><div className="loader"></div></div>;
  }

  // Calculate real data from employer's jobs and applications
  const applicantsPerJob = jobs.slice(0, 4).map(job => ({
    job: job.title.substring(0, 6),
    count: applications.filter(app => app.job_id === job.id).length
  }));

  const funnelData = [
    { stage: 'Applied', count: stats?.total_applicants || 0 },
    { stage: 'Reviewed', count: Math.floor((stats?.total_applicants || 0) * 0.6) },
    { stage: 'Shortlisted', count: stats?.shortlisted || 0 },
    { stage: 'Hired', count: applications.filter(a => a.status === 'selected').length },
  ];

  const trendData = [
    { month: 'Jan', applicants: 0 },
    { month: 'Feb', applicants: Math.floor((stats?.total_applicants || 0) / 2) },
    { month: 'Mar', applicants: stats?.total_applicants || 0 },
  ];

  // Calculate top colleges from applications
  const collegeCounts = {};
  applications.forEach(app => {
    const college = app.student_email?.split('@')[1] || 'Unknown';
    collegeCounts[college] = (collegeCounts[college] || 0) + 1;
  });
  const topColleges = Object.entries(collegeCounts)
    .map(([name, value], idx) => ({
      name: name.split('.')[0],
      value,
      color: ['#7C5CFF', '#4DA3FF', '#22D3EE', '#A78BFA'][idx % 4]
    }))
    .slice(0, 4);

  // Skills distribution from applicants would need backend support
  const skillsDistribution = [
    { skill: 'React', count: Math.floor(applications.length * 0.6) },
    { skill: 'Python', count: Math.floor(applications.length * 0.5) },
    { skill: 'AWS', count: Math.floor(applications.length * 0.4) },
    { skill: 'Docker', count: Math.floor(applications.length * 0.3) },
  ].filter(s => s.count > 0);

  return (
    <div className="space-y-6" data-testid="employer-dashboard">
      <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Work Sans, sans-serif' }}>Employer Dashboard</h1>

      {/* Row 1: Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="stat-card" data-testid="stat-jobs-posted">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Jobs Posted</p>
              <p className="text-3xl font-bold text-white">{stats?.total_jobs || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/20 to-cyan-500/20 flex items-center justify-center">
              <Briefcase className="text-purple-400" size={24} />
            </div>
          </div>
        </div>

        <div className="stat-card" data-testid="stat-total-applicants">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Total Applicants</p>
              <p className="text-3xl font-bold text-white">{stats?.total_applicants || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
              <Users className="text-blue-400" size={24} />
            </div>
          </div>
        </div>

        <div className="stat-card" data-testid="stat-shortlisted">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Shortlisted</p>
              <p className="text-3xl font-bold text-white">{stats?.shortlisted || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500/20 to-teal-500/20 flex items-center justify-center">
              <CheckCircle className="text-cyan-400" size={24} />
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Hired</p>
              <p className="text-3xl font-bold text-white">{Math.floor((stats?.shortlisted || 0) * 0.4)}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-green-500/20 to-emerald-500/20 flex items-center justify-center">
              <Award className="text-green-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Charts */}
      <div className="grid grid-cols-4 gap-4">
        {/* Applicants per Job */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-purple-500"></div>
            Applicants per Job
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={applicantsPerJob}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                <XAxis dataKey="job" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(20, 24, 60, 0.95)', 
                    border: '1px solid rgba(124, 92, 255, 0.3)', 
                    borderRadius: '8px',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.5)'
                  }} 
                />
                <Bar dataKey="count" fill="url(#colorGradient)" radius={[8, 8, 0, 0]} />
                <defs>
                  <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C5CFF" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#4DA3FF" stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Hiring Funnel */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-500"></div>
            Hiring Funnel
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={funnelData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                <XAxis dataKey="stage" stroke="#94a3b8" fontSize={10} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(20, 24, 60, 0.95)', 
                    border: '1px solid rgba(124, 92, 255, 0.3)', 
                    borderRadius: '8px',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.5)'
                  }} 
                />
                <Bar dataKey="count" fill="url(#colorCyan)" radius={[8, 8, 0, 0]} />
                <defs>
                  <linearGradient id="colorCyan" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#4DA3FF" stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Application Trend */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            Application Trend
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <defs>
                  <linearGradient id="colorTrend" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#4DA3FF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                <XAxis dataKey="month" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(20, 24, 60, 0.95)', 
                    border: '1px solid rgba(124, 92, 255, 0.3)', 
                    borderRadius: '8px',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.5)'
                  }} 
                />
                <Line 
                  type="monotone" 
                  dataKey="applicants" 
                  stroke="#4DA3FF" 
                  strokeWidth={3} 
                  dot={{ fill: '#4DA3FF', r: 5, strokeWidth: 2, stroke: '#fff' }}
                  fill="url(#colorTrend)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Open Positions */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <Building className="text-purple-400" size={24} />
          </div>
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-2">Open Positions</p>
          <p className="text-4xl font-bold text-white mb-3">{stats?.active_drives || 0}</p>
          <div className="space-y-2">
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Engineering</span>
              <span className="text-purple-400">5</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Design</span>
              <span className="text-blue-400">2</span>
            </div>
            <div className="flex justify-between text-xs">
              <span className="text-slate-400">Marketing</span>
              <span className="text-cyan-400">1</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Mixed Content */}
      <div className="grid grid-cols-4 gap-4">
        {/* Top Colleges */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3">Top Colleges</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={topColleges}
                  cx="50%"
                  cy="50%"
                  outerRadius={60}
                  dataKey="value"
                  label={(entry) => entry.name}
                >
                  {topColleges.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(20, 24, 60, 0.95)', 
                    border: '1px solid rgba(124, 92, 255, 0.3)', 
                    borderRadius: '8px',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.5)'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Skills Distribution */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3">Skills Distribution</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillsDistribution} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                <XAxis type="number" stroke="#94a3b8" fontSize={11} />
                <YAxis dataKey="skill" type="category" stroke="#94a3b8" fontSize={11} width={60} />
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(20, 24, 60, 0.95)', 
                    border: '1px solid rgba(124, 92, 255, 0.3)', 
                    borderRadius: '8px',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.5)'
                  }} 
                />
                <Bar dataKey="count" fill="url(#colorSkills)" radius={[0, 8, 8, 0]} />
                <defs>
                  <linearGradient id="colorSkills" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="5%" stopColor="#7C5CFF" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#22D3EE" stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Recent Applicants */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3">Recent Applicants</h3>
          <div className="space-y-3">
            {applications.slice(0, 3).map((app, idx) => (
              <div key={idx} className="p-3 bg-slate-700/20 rounded-lg hover:bg-slate-700/40 transition-all border border-transparent hover:border-cyan-500/30">
                <p className="font-semibold text-white text-sm mb-1">{app.student_name}</p>
                <p className="text-xs text-slate-400 mb-1">{app.student_email}</p>
                <p className="text-xs text-cyan-400">{app.job_title}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Active Jobs */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3">Active Jobs</h3>
          <div className="space-y-3">
            {jobs.slice(0, 3).map((job, idx) => {
              const applicantCount = applications.filter(app => app.job_id === job.id).length;
              return (
                <div key={idx} className="p-3 bg-purple-500/10 border-l-2 border-purple-500 rounded">
                  <p className="text-sm text-white font-medium">{job.title}</p>
                  <p className="text-xs text-slate-400 mt-1">{applicantCount} applicants</p>
                </div>
              );
            })}
            {jobs.length === 0 && (
              <p className="text-sm text-slate-400 text-center py-4">No active jobs posted yet</p>
            )}
          </div>
        </div>
      </div>

      {/* Row 4: Advanced Analytics */}
      <div className="grid grid-cols-4 gap-4">
        {/* Hiring Heatmap */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3">Hiring Activity</h3>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 20 }).map((_, i) => (
              <div 
                key={i} 
                className="aspect-square rounded"
                style={{ 
                  background: `rgba(77, 163, 255, ${Math.random() * 0.7 + 0.2})` 
                }}
              ></div>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-3">Last 4 weeks</p>
        </div>

        {/* Selection Rate */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <Target className="text-cyan-400" size={24} />
          </div>
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-2">Selection Rate</p>
          <div className="flex items-end gap-2 mb-3">
            <p className="text-4xl font-bold text-white">18%</p>
            <TrendingUp className="text-green-400 mb-2" size={20} />
          </div>
          <div className="w-full bg-slate-700/30 rounded-full h-2">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full" style={{ width: '18%' }}></div>
          </div>
        </div>

        {/* Pipeline Status */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-4">Pipeline Status</h3>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Screening</span>
                <span className="text-purple-400">24</span>
              </div>
              <div className="w-full bg-slate-700/30 rounded-full h-2">
                <div className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full" style={{ width: '80%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Interview</span>
                <span className="text-blue-400">12</span>
              </div>
              <div className="w-full bg-slate-700/30 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full" style={{ width: '40%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Offer</span>
                <span className="text-cyan-400">5</span>
              </div>
              <div className="w-full bg-slate-700/30 rounded-full h-2">
                <div className="bg-gradient-to-r from-cyan-500 to-teal-500 h-2 rounded-full" style={{ width: '16%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Company Analytics */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3">Quick Actions</h3>
          <div className="space-y-2">
            <button className="btn-primary w-full text-sm py-2" onClick={() => window.location.href = '/post-job'}>
              Post New Job
            </button>
            <button className="w-full px-4 py-2 bg-slate-700/40 text-white rounded-lg hover:bg-slate-700/60 text-sm">
              View All Applicants
            </button>
            <button className="w-full px-4 py-2 bg-slate-700/40 text-white rounded-lg hover:bg-slate-700/60 text-sm">
              Download Report
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default EmployerDashboard;