import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { FileText } from 'lucide-react';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const MyApplicationsPage = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchApplications();
  }, []);

  const fetchApplications = async () => {
    try {
      const { data } = await axios.get(`${API}/applications`, { withCredentials: true });
      setApplications(data);
    } catch (error) {
      console.error('Error fetching applications:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96"><div className="loader"></div></div>;
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'selected': return 'bg-green-500/20 text-green-400';
      case 'shortlisted': return 'bg-blue-500/20 text-blue-400';
      case 'under_review': return 'bg-yellow-500/20 text-yellow-400';
      case 'rejected': return 'bg-red-500/20 text-red-400';
      default: return 'bg-slate-500/20 text-slate-400';
    }
  };

  return (
    <div className="space-y-6" data-testid="my-applications-page">
      <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Work Sans, sans-serif' }}>My Applications</h1>

      <div className="glass-card p-6">
        <div className="overflow-x-auto">
          <table className="w-full" data-testid="applications-table">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Job Title</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Company</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Applied Date</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Status</th>
              </tr>
            </thead>
            <tbody>
              {applications.map((app, idx) => (
                <tr key={idx} className="border-b border-slate-700/50 hover:bg-slate-700/20" data-testid={`application-row-${idx}`}>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                        <FileText className="text-white" size={20} />
                      </div>
                      <span className="text-white font-medium">{app.job_title}</span>
                    </div>
                  </td>
                  <td className="py-3 px-4 text-slate-300">{app.company}</td>
                  <td className="py-3 px-4 text-slate-400 text-sm">
                    {new Date(app.applied_date).toLocaleDateString()}
                  </td>
                  <td className="py-3 px-4">
                    <span className={`inline-block px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(app.status)}`}>
                      {app.status.replace('_', ' ')}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {applications.length === 0 && (
            <div className="text-center py-12">
              <p className="text-slate-400">No applications yet. Start applying to jobs!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MyApplicationsPage;