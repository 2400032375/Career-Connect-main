import React, { useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';
import { Briefcase } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const PostJobPage = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: '',
    company: '',
    location: '',
    salary: '',
    description: '',
    requirements: ''
  });
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      await axios.post(`${API}/jobs`, formData, { withCredentials: true });
      toast.success('Job posted successfully!');
      navigate('/manage-jobs');
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to post job');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  return (
    <div className="space-y-6" data-testid="post-job-page">
      <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Work Sans, sans-serif' }}>Post a New Job</h1>

      <div className="glass-card p-8 max-w-3xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Job Title *</label>
              <input
                type="text"
                name="title"
                data-testid="job-title-input"
                value={formData.title}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g. Software Engineer"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Company Name *</label>
              <input
                type="text"
                name="company"
                data-testid="company-input"
                value={formData.company}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g. Tech Innovators"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Location *</label>
              <input
                type="text"
                name="location"
                data-testid="location-input"
                value={formData.location}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g. Bangalore"
                required
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-2">Salary *</label>
              <input
                type="text"
                name="salary"
                data-testid="salary-input"
                value={formData.salary}
                onChange={handleChange}
                className="input-field"
                placeholder="e.g. ₹8-12 LPA"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Job Description *</label>
            <textarea
              name="description"
              data-testid="description-input"
              value={formData.description}
              onChange={handleChange}
              className="input-field"
              rows="4"
              placeholder="Describe the role and responsibilities..."
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Requirements</label>
            <textarea
              name="requirements"
              data-testid="requirements-input"
              value={formData.requirements}
              onChange={handleChange}
              className="input-field"
              rows="3"
              placeholder="e.g. React, Node.js, 2+ years experience"
            />
          </div>

          <div className="flex gap-4">
            <button
              type="submit"
              data-testid="submit-job-button"
              disabled={loading}
              className="btn-primary flex-1"
            >
              {loading ? 'Posting...' : 'Post Job'}
            </button>
            <button
              type="button"
              onClick={() => navigate('/manage-jobs')}
              className="px-6 py-3 bg-slate-700/40 text-white rounded-lg hover:bg-slate-700/60"
            >
              Cancel
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default PostJobPage;