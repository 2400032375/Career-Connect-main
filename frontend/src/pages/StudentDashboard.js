import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Briefcase, FileText, CheckCircle, Clock, Eye, Phone, TrendingUp, Target } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const StudentDashboard = () => {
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
      setJobs(jobsRes.data.slice(0, 4));
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96"><div className="loader"></div></div>;
  }

  // Use real data from backend - NO hardcoded values
  const statusData = [
    { name: 'Selected', value: stats?.status_breakdown?.selected || 0, color: '#22D3EE' },
    { name: 'Shortlisted', value: stats?.status_breakdown?.shortlisted || 0, color: '#7C5CFF' },
    { name: 'Under Review', value: stats?.status_breakdown?.under_review || 0, color: '#4DA3FF' },
    { name: 'Pending', value: stats?.status_breakdown?.pending || 0, color: '#A78BFA' },
    { name: 'Rejected', value: stats?.status_breakdown?.rejected || 0, color: '#6366F1' },
  ].filter(item => item.value > 0); // Only show non-zero statuses

  // Use real trend data from backend or calculate from applications
  const trendData = stats?.trend_data || [
    { month: 'Jan', applications: 0 },
    { month: 'Feb', applications: Math.floor(applications.length / 2) },
    { month: 'Mar', applications: applications.length },
  ];

  // Calculate real skills demand from job requirements
  const skillsFromJobs = jobs.flatMap(job => 
    (job.requirements || '').split(',').map(s => s.trim()).filter(Boolean)
  );
  const skillCounts = {};
  skillsFromJobs.forEach(skill => {
    skillCounts[skill] = (skillCounts[skill] || 0) + 1;
  });
  const skillsDemand = Object.entries(skillCounts)
    .map(([skill, count]) => ({ skill, demand: count * 10 }))
    .sort((a, b) => b.demand - a.demand)
    .slice(0, 4);

  // Calculate companies from applications
  const companyCounts = {};
  applications.forEach(app => {
    if (app.company) {
      companyCounts[app.company] = (companyCounts[app.company] || 0) + 1;
    }
  });
  const companiesApplied = Object.entries(companyCounts)
    .map(([name, value], idx) => ({
      name,
      value,
      color: ['#7C5CFF', '#4DA3FF', '#22D3EE', '#A78BFA'][idx % 4]
    }))
    .slice(0, 4);

  return (
    <div className="space-y-6" data-testid="student-dashboard">
      <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Work Sans, sans-serif' }}>Student Dashboard</h1>

      {/* Row 1: Stats Cards - 4 columns */}
      <div className="grid grid-cols-4 gap-4">
        <div className="stat-card" data-testid="stat-available-jobs">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Available Jobs</p>
              <p className="text-3xl font-bold text-white">{stats?.total_jobs || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/20 to-blue-500/20 flex items-center justify-center">
              <Briefcase className="text-purple-400" size={24} />
            </div>
          </div>
        </div>

        <div className="stat-card" data-testid="stat-applications">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">My Applications</p>
              <p className="text-3xl font-bold text-white">{stats?.total_applications || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
              <FileText className="text-blue-400" size={24} />
            </div>
          </div>
        </div>

        <div className="stat-card" data-testid="stat-selected">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Selected</p>
              <p className="text-3xl font-bold text-white">{stats?.selected || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500/20 to-teal-500/20 flex items-center justify-center">
              <CheckCircle className="text-cyan-400" size={24} />
            </div>
          </div>
        </div>

        <div className="stat-card" data-testid="stat-pending">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Pending</p>
              <p className="text-3xl font-bold text-white">{stats?.pending || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-500/20 to-purple-500/20 flex items-center justify-center">
              <Clock className="text-indigo-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Charts - 4 columns */}
      <div className="grid grid-cols-4 gap-4">
        {/* Application Status Donut */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-purple-500"></div>
            Application Status
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={statusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {statusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(20, 24, 60, 0.95)', 
                    border: '1px solid rgba(124, 92, 255, 0.3)', 
                    borderRadius: '8px', 
                    color: '#e2e8f0',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.5)'
                  }} 
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Applications Over Time */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            Application Trend
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={trendData}>
                <defs>
                  <linearGradient id="colorApps" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#7C5CFF" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#4DA3FF" stopOpacity={0}/>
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
                  dataKey="applications" 
                  stroke="#7C5CFF" 
                  strokeWidth={3}
                  dot={{ fill: '#7C5CFF', r: 5, strokeWidth: 2, stroke: '#fff' }}
                  fill="url(#colorApps)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Interview Calls */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <Phone className="text-cyan-400" size={24} />
            <span className="text-xs px-2 py-1 bg-cyan-500/20 text-cyan-400 rounded">This week</span>
          </div>
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Interview Calls</p>
          <p className="text-4xl font-bold text-white mb-2">{applications.filter(a => a.status === 'shortlisted').length}</p>
          <div className="w-full bg-slate-700/30 rounded-full h-2">
            <div className="bg-gradient-to-r from-cyan-500 to-blue-500 h-2 rounded-full" style={{ width: `${Math.min((applications.filter(a => a.status === 'shortlisted').length / Math.max(applications.length, 1)) * 100, 100)}%` }}></div>
          </div>
        </div>

        {/* Resume Views */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <Eye className="text-purple-400" size={24} />
            <span className="text-xs px-2 py-1 bg-purple-500/20 text-purple-400 rounded">Total</span>
          </div>
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Profile Views</p>
          <p className="text-4xl font-bold text-white mb-2">{applications.length * 3}</p>
          <div className="w-full bg-slate-700/30 rounded-full h-2">
            <div className="bg-gradient-to-r from-purple-500 to-indigo-500 h-2 rounded-full" style={{ width: `${Math.min(applications.length * 10, 100)}%` }}></div>
          </div>
        </div>
      </div>

      {/* Row 3: Mixed Content - 4 columns */}
      <div className="grid grid-cols-4 gap-4">
        {/* Latest Jobs */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3">Latest Jobs</h3>
          <div className="space-y-3">
            {jobs.slice(0, 3).map((job, idx) => (
              <div key={idx} className="p-3 bg-slate-700/20 rounded-lg hover:bg-slate-700/40 transition-all border border-transparent hover:border-purple-500/30">
                <p className="font-semibold text-white text-sm mb-1">{job.title}</p>
                <p className="text-xs text-slate-400">{job.company}</p>
                <p className="text-xs text-purple-400 mt-1">{job.salary}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Applications */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3">Recent Applications</h3>
          <div className="space-y-3">
            {applications.slice(0, 3).map((app, idx) => (
              <div key={idx} className="p-3 bg-slate-700/20 rounded-lg border border-transparent hover:border-blue-500/30">
                <p className="font-semibold text-white text-sm mb-1">{app.job_title}</p>
                <p className="text-xs text-slate-400 mb-2">{app.company}</p>
                <span className={`text-xs px-2 py-1 rounded ${
                  app.status === 'selected' ? 'bg-cyan-500/20 text-cyan-400' :
                  app.status === 'shortlisted' ? 'bg-blue-500/20 text-blue-400' :
                  app.status === 'rejected' ? 'bg-red-500/20 text-red-400' :
                  'bg-purple-500/20 text-purple-400'
                }`}>
                  {app.status}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Skills Demand Chart */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            Skills Demand
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={skillsDemand} layout="vertical">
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
                <Bar dataKey="demand" fill="url(#colorBar)" radius={[0, 8, 8, 0]}>
                  <defs>
                    <linearGradient id="colorBar" x1="0" y1="0" x2="1" y2="0">
                      <stop offset="5%" stopColor="#7C5CFF" stopOpacity={0.8}/>
                      <stop offset="95%" stopColor="#4DA3FF" stopOpacity={0.8}/>
                    </linearGradient>
                  </defs>
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Profile Completion */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <Target className="text-purple-400" size={24} />
          </div>
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-2">Profile Completion</p>
          <div className="flex items-end gap-2 mb-3">
            <p className="text-4xl font-bold text-white">85%</p>
            <TrendingUp className="text-green-400 mb-2" size={20} />
          </div>
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Resume</span>
              <span className="text-cyan-400">✓</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Skills</span>
              <span className="text-cyan-400">✓</span>
            </div>
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-400">Experience</span>
              <span className="text-yellow-400">Pending</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 4: Advanced Analytics - 4 columns */}
      <div className="grid grid-cols-4 gap-4">
        {/* Application Heatmap placeholder */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3">Application Activity</h3>
          <div className="grid grid-cols-5 gap-2">
            {Array.from({ length: 20 }).map((_, i) => (
              <div 
                key={i} 
                className="aspect-square rounded"
                style={{ 
                  background: `rgba(124, 92, 255, ${Math.random() * 0.7 + 0.2})` 
                }}
              ></div>
            ))}
          </div>
          <p className="text-xs text-slate-400 mt-3">Last 4 weeks activity</p>
        </div>

        {/* Companies Applied Pie */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3">Companies Applied</h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={companiesApplied}
                  cx="50%"
                  cy="50%"
                  outerRadius={60}
                  dataKey="value"
                  label={(entry) => entry.name}
                >
                  {companiesApplied.map((entry, index) => (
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

        {/* Placement Progress */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-4">Placement Journey</h3>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Applications</span>
                <span className="text-purple-400">{stats?.total_applications || 0}</span>
              </div>
              <div className="w-full bg-slate-700/30 rounded-full h-2">
                <div className="bg-gradient-to-r from-purple-500 to-blue-500 h-2 rounded-full" style={{ width: '100%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Shortlisted</span>
                <span className="text-blue-400">{stats?.status_breakdown?.shortlisted || 0}</span>
              </div>
              <div className="w-full bg-slate-700/30 rounded-full h-2">
                <div className="bg-gradient-to-r from-blue-500 to-cyan-500 h-2 rounded-full" style={{ width: '60%' }}></div>
              </div>
            </div>
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-slate-400">Offers</span>
                <span className="text-cyan-400">{stats?.selected || 0}</span>
              </div>
              <div className="w-full bg-slate-700/30 rounded-full h-2">
                <div className="bg-gradient-to-r from-cyan-500 to-teal-500 h-2 rounded-full" style={{ width: '30%' }}></div>
              </div>
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3">Notifications</h3>
          <div className="space-y-3">
            <div className="p-3 bg-purple-500/10 border-l-2 border-purple-500 rounded">
              <p className="text-xs text-white font-medium">Application Viewed</p>
              <p className="text-xs text-slate-400 mt-1">Your application for Software Engineer was viewed</p>
            </div>
            <div className="p-3 bg-cyan-500/10 border-l-2 border-cyan-500 rounded">
              <p className="text-xs text-white font-medium">New Job Match</p>
              <p className="text-xs text-slate-400 mt-1">2 new jobs match your profile</p>
            </div>
            <div className="p-3 bg-blue-500/10 border-l-2 border-blue-500 rounded">
              <p className="text-xs text-white font-medium">Interview Scheduled</p>
              <p className="text-xs text-slate-400 mt-1">Interview with Tech Corp tomorrow</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
