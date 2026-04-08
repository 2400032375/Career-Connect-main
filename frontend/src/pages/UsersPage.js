import React, { useEffect, useState } from 'react';
import axios from 'axios';
import { toast } from 'sonner';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const UsersPage = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    try {
      const { data } = await axios.get(`${API}/users`, { withCredentials: true });
      setUsers(data);
    } catch (error) {
      console.error('Error fetching users:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleRoleChange = async (userId, newRole) => {
    try {
      await axios.put(`${API}/users/${userId}/role`, { role: newRole }, { withCredentials: true });
      toast.success('Role updated successfully!');
      fetchUsers();
    } catch (error) {
      toast.error(error.response?.data?.detail || 'Failed to update role');
    }
  };

  if (loading) {
    return <div className="flex items-center justify-center h-96"><div className="loader"></div></div>;
  }

  return (
    <div className="space-y-6" data-testid="users-page">
      <h1 className="text-2xl font-bold text-white" style={{ fontFamily: 'Work Sans, sans-serif' }}>User Management</h1>

      <div className="glass-card p-6">
        <div className="overflow-x-auto">
          <table className="w-full" data-testid="users-management-table">
            <thead>
              <tr className="border-b border-slate-700">
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Name</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Email</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Current Role</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Change Role</th>
                <th className="text-left py-3 px-4 text-slate-400 font-medium">Joined</th>
              </tr>
            </thead>
            <tbody>
              {users.map((user, idx) => (
                <tr key={user.id || idx} className="border-b border-slate-700/50 hover:bg-slate-700/20" data-testid={`user-row-${idx}`}>
                  <td className="py-3 px-4 text-white">{user.name}</td>
                  <td className="py-3 px-4 text-slate-300">{user.email}</td>
                  <td className="py-3 px-4">
                    <span className={`text-xs px-2 py-1 rounded ${
                      user.role === 'admin' ? 'bg-red-500/20 text-red-400' :
                      user.role === 'employer' ? 'bg-blue-500/20 text-blue-400' :
                      user.role === 'placement_officer' ? 'bg-purple-500/20 text-purple-400' :
                      'bg-green-500/20 text-green-400'
                    }`}>
                      {user.role.replace('_', ' ')}
                    </span>
                  </td>
                  <td className="py-3 px-4">
                    <select
                      data-testid={`role-select-${idx}`}
                      onChange={(e) => handleRoleChange(user.id, e.target.value)}
                      defaultValue={user.role}
                      className="bg-slate-700/50 text-white text-sm px-3 py-2 rounded border border-slate-600 focus:border-blue-500 outline-none"
                    >
                      <option value="student">Student</option>
                      <option value="employer">Employer</option>
                      <option value="placement_officer">Placement Officer</option>
                      <option value="admin">Admin</option>
                    </select>
                  </td>
                  <td className="py-3 px-4 text-slate-400 text-sm">
                    {new Date(user.created_at).toLocaleDateString()}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="glass-card p-6 bg-blue-500/10 border-blue-500/30">
        <h3 className="text-white font-semibold mb-2">Role Management Guidelines</h3>
        <ul className="text-sm text-slate-300 space-y-1">
          <li>• All new users are registered as Students by default</li>
          <li>• Only Admin can change user roles</li>
          <li>• Role changes take effect immediately after the user logs in again</li>
        </ul>
      </div>
    </div>
  );
};

export default UsersPage;