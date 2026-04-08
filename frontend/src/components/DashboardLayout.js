import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Briefcase, 
  FileText, 
  User, 
  Upload,
  PlusCircle,
  Users,
  CheckCircle,
  Building,
  BarChart3,
  Settings,
  LogOut,
  Bell,
  Search
} from 'lucide-react';

const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const handleLogout = async () => {
    await logout();
    navigate('/login');
  };

  const getSidebarItems = () => {
    switch (user?.role) {
      case 'student':
        return [
          { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
          { path: '/jobs', icon: Briefcase, label: 'Browse Jobs' },
          { path: '/my-applications', icon: FileText, label: 'My Applications' },
          { path: '/profile', icon: User, label: 'Profile' },
        ];
      case 'employer':
        return [
          { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
          { path: '/post-job', icon: PlusCircle, label: 'Post Job' },
          { path: '/manage-jobs', icon: Briefcase, label: 'Manage Jobs' },
          { path: '/applicants', icon: Users, label: 'Applicants' },
          { path: '/profile', icon: Building, label: 'Company Profile' },
        ];
      case 'placement_officer':
        return [
          { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
          { path: '/students', icon: Users, label: 'Students' },
          { path: '/placements', icon: CheckCircle, label: 'Placements' },
          { path: '/jobs', icon: Briefcase, label: 'Jobs' },
          { path: '/analytics', icon: BarChart3, label: 'Analytics' },
        ];
      case 'admin':
        return [
          { path: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
          { path: '/users', icon: Users, label: 'Users' },
          { path: '/jobs', icon: Briefcase, label: 'Jobs' },
          { path: '/companies', icon: Building, label: 'Companies' },
          { path: '/placements', icon: CheckCircle, label: 'Placements' },
          { path: '/analytics', icon: BarChart3, label: 'Analytics' },
        ];
      default:
        return [];
    }
  };

  const sidebarItems = getSidebarItems();

  return (
    <div className="App min-h-screen flex">
      {/* Sidebar */}
      <aside className="w-64 glass-card m-4 rounded-2xl p-6 flex flex-col" style={{ height: 'calc(100vh - 32px)' }} data-testid="sidebar">
        <div className="mb-8">
          <h1 className="text-xl font-bold bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent" style={{ fontFamily: 'Work Sans, sans-serif' }}>
            Career Connect
          </h1>
          <p className="text-xs text-slate-400 mt-1 capitalize">{user?.role?.replace('_', ' ')}</p>
        </div>

        <nav className="flex-1 space-y-2">
          {sidebarItems.map((item) => {
            const isActive = location.pathname === item.path;
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                data-testid={`nav-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium ${isActive ? 'sidebar-active text-white' : 'text-slate-400 hover:text-white hover:bg-slate-700/30'}`}
              >
                <Icon size={20} />
                {item.label}
              </Link>
            );
          })}
        </nav>

        <button
          onClick={handleLogout}
          data-testid="logout-button"
          className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium text-slate-400 hover:text-white hover:bg-slate-700/30 mt-4"
        >
          <LogOut size={20} />
          Logout
        </button>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-4 overflow-auto">
        {/* Top Bar */}
        <div className="glass-card p-4 rounded-xl mb-6 flex items-center justify-between" data-testid="topbar">
          <div className="flex items-center gap-4 flex-1 max-w-xl">
            <Search className="text-slate-400" size={20} />
            <input
              type="text"
              placeholder="Search..."
              data-testid="search-input"
              className="bg-transparent outline-none text-slate-300 placeholder-slate-500 flex-1"
            />
          </div>
          <div className="flex items-center gap-4">
            <button className="relative p-2 hover:bg-slate-700/30 rounded-lg" data-testid="notifications-button">
              <Bell size={20} className="text-slate-400" />
              <span className="absolute top-1 right-1 w-2 h-2 bg-blue-500 rounded-full"></span>
            </button>
            <div className="flex items-center gap-3 pl-4 border-l border-slate-700">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold" data-testid="user-avatar">
                {user?.name?.charAt(0)?.toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-medium text-white" data-testid="user-name">{user?.name}</p>
                <p className="text-xs text-slate-400" data-testid="user-email">{user?.email}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Page Content */}
        <div data-testid="main-content">
          {children}
        </div>
      </main>
    </div>
  );
};

export default DashboardLayout;