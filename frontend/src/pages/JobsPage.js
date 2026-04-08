import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { MapPin, DollarSign, Briefcase } from 'lucide-react';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const JobsPage = () => {
  const [jobs, setJobs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applying, setApplying] = useState(null);
  const [appliedJobs, setAppliedJobs] = useState(new Set());

  useEffect(() => {
    fetchJobs();
    fetchAppliedJobs();
  }, []);

  const fetchJobs = async () => {
    try {
      const { data } = await axios.get(`${API}/jobs`, { withCredentials: true });
      setJobs(data);
    } catch (error) {
      console.error('Error fetching jobs:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAppliedJobs = async () => {
    try {
      const { data } = await axios.get(`${API}/applications`, { withCredentials: true });
      const applied = new Set(data.map(app => app.job_id));
      setAppliedJobs(applied);
    } catch (error) {
      console.error('Error fetching applications:', error);
    }
  };

  const handleApply = async (jobId) => {
    if (appliedJobs.has(jobId)) {
      toast.error('You have already applied to this job');
      return;
    }

    setApplying(jobId);
    try {
      await axios.post(`${API}/applications`, { job_id: jobId }, { withCredentials: true });
      toast.success('Application submitted successfully!');
      setAppliedJobs(prev => new Set([...prev, jobId]));
      
      // Refresh to update dashboard
      setTimeout(() => {
        window.location.reload();
      }, 1500);
    } catch (error) {
      const errorMsg = error.response?.data?.detail;
      let message = 'Failed to apply';
      if (typeof errorMsg === 'string') {
        message = errorMsg;
      } else if (Array.isArray(errorMsg) && errorMsg.length > 0) {
        message = errorMsg.map(e => e.msg || JSON.stringify(e)).join(', ');
      }
      toast.error(message);
    } finally {
      setApplying(null);
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96"><div className="loader"></div></div>;
  }

  return (
    <div className="space-y-6" data-testid="jobs-page">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Work Sans, sans-serif' }}>Browse Jobs</h1>
        <span className="text-slate-400">{jobs.length} jobs available</span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {jobs.map((job, idx) => (
          <div key={job.id || idx} className="glass-card p-6 glow-border relative" data-testid={`job-card-${idx}`}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <h3 className="text-xl font-semibold text-white mb-2">{job.title}</h3>
                <p className="text-blue-400 font-medium">{job.company}</p>
              </div>
              <div className="w-12 h-12 rounded-lg bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center shrink-0">
                <Briefcase className="text-white" size={24} />
              </div>
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center gap-2 text-slate-300">
                <MapPin size={16} className="text-slate-400" />
                <span className="text-sm">{job.location}</span>
              </div>
              <div className="flex items-center gap-2 text-slate-300">
                <DollarSign size={16} className="text-slate-400" />
                <span className="text-sm">{job.salary}</span>
              </div>
            </div>

            <p className="text-slate-400 text-sm mb-4 line-clamp-3">{job.description}</p>

            {job.requirements && (
              <div className="mb-4">
                <p className="text-xs text-slate-500 mb-2">Requirements:</p>
                <p className="text-sm text-slate-300">{job.requirements}</p>
              </div>
            )}

            <button
              onClick={(e) => {
                e.stopPropagation();
                handleApply(job.id);
              }}
              disabled={applying === job.id || appliedJobs.has(job.id)}
              data-testid={`apply-button-${idx}`}
              className={`w-full relative z-10 px-6 py-3 rounded-lg font-semibold ${
                appliedJobs.has(job.id)
                  ? 'bg-slate-600 text-slate-400 cursor-not-allowed'
                  : 'btn-primary'
              }`}
            >
              {appliedJobs.has(job.id) 
                ? 'Already Applied' 
                : applying === job.id 
                ? 'Applying...' 
                : 'Apply Now'}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
};

export default JobsPage;