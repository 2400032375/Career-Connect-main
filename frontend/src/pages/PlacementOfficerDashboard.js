import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Users, CheckCircle, TrendingUp, Building, Calendar, Award, Target } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PlacementOfficerDashboard = () => {
  const [stats, setStats] = useState(null);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [statsRes, appsRes] = await Promise.all([
        axios.get(`${API}/stats/dashboard`, { withCredentials: true }),
        axios.get(`${API}/applications`, { withCredentials: true })
      ]);
      setStats(statsRes.data);
      setApplications(appsRes.data);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96"><div className="loader"></div></div>;
  }

  const placementData = [
    { name: 'Placed', value: stats?.placed_students || 0, color: '#22D3EE' },
    { name: 'Not Placed', value: (stats?.total_students || 0) - (stats?.placed_students || 0), color: '#6366F1' },
  ];

  const deptData = [
    { dept: 'CS', placed: 15 },
    { dept: 'ECE', placed: 12 },
    { dept: 'MECH', placed: 8 },
    { dept: 'CIVIL', placed: 5 },
  ];

  const monthlyPlacement = [
    { month: 'Jan', count: 5 },
    { month: 'Feb', count: 12 },
    { month: 'Mar', count: stats?.placed_students || 0 },
  ];

  return (
    <div className="space-y-6" data-testid="placement-officer-dashboard">
      <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Work Sans, sans-serif' }}>Placement Officer Dashboard</h1>

      {/* Row 1: Stats Cards */}
      <div className="grid grid-cols-4 gap-4">
        <div className="stat-card" data-testid="stat-total-students">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Total Students</p>
              <p className="text-3xl font-bold text-white">{stats?.total_students || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-indigo-500/20 to-blue-500/20 flex items-center justify-center">
              <Users className="text-indigo-400" size={24} />
            </div>
          </div>
        </div>

        <div className="stat-card" data-testid="stat-placed-students">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Placed Students</p>
              <p className="text-3xl font-bold text-white">{stats?.placed_students || 0}</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-cyan-500/20 to-teal-500/20 flex items-center justify-center">
              <CheckCircle className="text-cyan-400" size={24} />
            </div>
          </div>
        </div>

        <div className="stat-card">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Placement Drives</p>
              <p className="text-3xl font-bold text-white">8</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-purple-500/20 to-indigo-500/20 flex items-center justify-center">
              <Calendar className="text-purple-400" size={24} />
            </div>
          </div>
        </div>

        <div className="stat-card" data-testid="stat-placement-percentage">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Placement %</p>
              <p className="text-3xl font-bold text-white">{stats?.placement_percentage || 0}%</p>
            </div>
            <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500/20 to-cyan-500/20 flex items-center justify-center">
              <TrendingUp className="text-blue-400" size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* Row 2: Charts */}
      <div className="grid grid-cols-4 gap-4">
        {/* Placement Percentage Donut */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
            Placement Status
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={placementData}
                  cx="50%"
                  cy="50%"
                  innerRadius={45}
                  outerRadius={70}
                  paddingAngle={3}
                  dataKey="value"
                >
                  {placementData.map((entry, index) => (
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

        {/* Department Placement */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-blue-500"></div>
            Dept Placement
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={deptData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(148, 163, 184, 0.1)" />
                <XAxis dataKey="dept" stroke="#94a3b8" fontSize={11} />
                <YAxis stroke="#94a3b8" fontSize={11} />
                <Tooltip 
                  contentStyle={{ 
                    background: 'rgba(20, 24, 60, 0.95)', 
                    border: '1px solid rgba(124, 92, 255, 0.3)', 
                    borderRadius: '8px',
                    boxShadow: '0 8px 16px rgba(0,0,0,0.5)'
                  }} 
                />
                <Bar dataKey="placed" fill="url(#colorDept)" radius={[8, 8, 0, 0]} />
                <defs>
                  <linearGradient id="colorDept" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366F1" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="#4DA3FF" stopOpacity={0.8}/>
                  </linearGradient>
                </defs>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Monthly Placement */}
        <div className="glass-card p-5 col-span-1">
          <h3 className="text-sm font-semibold text-white mb-3 flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-cyan-500"></div>
            Monthly Trend
          </h3>
          <div className="h-48 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyPlacement}>
                <defs>
                  <linearGradient id="colorMonthly" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22D3EE" stopOpacity={0.3}/>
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
                  dataKey="count" 
                  stroke="#22D3EE" 
                  strokeWidth={3}
                  dot={{ fill: '#22D3EE', r: 5, strokeWidth: 2, stroke: '#fff' }}
                  fill="url(#colorMonthly)"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Offers Issued */}
        <div className="stat-card">
          <div className="flex items-center justify-between mb-2">
            <Award className="text-cyan-400" size={24} />
            <span className="text-xs px-2 py-1 bg-cyan-500/20 text-cyan-400 rounded">+5 today</span>
          </div>
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Offers Issued</p>
          <p className="text-4xl font-bold text-white mb-2">{stats?.placed_students || 0}</p>
          <div className="w-full bg-slate-700/30 rounded-full h-2">
            <div className="bg-gradient-to-r from-cyan-500 to-teal-500 h-2 rounded-full" style={{ width: '75%' }}></div>
          </div>
        </div>
      </div>

      {/* Row 3: Analytics Grid */}
      <div className="grid grid-cols-4 gap-4">
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-3">Recent Placements</h3>
          <div className="space-y-3">
            {applications.filter(app => app.status === 'selected').slice(0, 3).map((app, idx) => (
              <div key={idx} className="p-3 bg-cyan-500/10 border-l-2 border-cyan-500 rounded">
                <p className="text-sm text-white font-medium">{app.student_name}</p>
                <p className="text-xs text-slate-400 mt-1">{app.job_title}</p>
              </div>
            ))}
          </div>
        </div>
        
        <div className="glass-card p-5">
          <h3 className="text-sm font-semibold text-white mb-3">Top Companies</h3>
          <div className="space-y-2">
            {['Tech Innovators', 'Global Solutions', 'Smart Systems'].map((company, idx) => (
              <div key={idx} className="p-3 bg-purple-500/10 rounded">
                <p className="text-sm text-white">{company}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="stat-card">
          <Target className="text-indigo-400 mb-2" size={24} />
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Avg Package</p>
          <p className="text-3xl font-bold text-white">₹8.5L</p>
        </div>

        <div className="stat-card">
          <Building className="text-cyan-400 mb-2" size={24} />
          <p className="text-slate-400 text-xs uppercase tracking-wide mb-1">Companies</p>
          <p className="text-3xl font-bold text-white">12</p>
        </div>
      </div>
    </div>
  );
};

export default PlacementOfficerDashboard;