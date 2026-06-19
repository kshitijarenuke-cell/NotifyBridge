/**
 * components/Sidebar.jsx
 * Persistent left-hand navigation for the admin dashboard.
 */

import { NavLink, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Send, History, ListOrdered,
  BarChart2, Smartphone, FileText, Settings,
  Bell, LogOut, ChevronRight,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const NAV_ITEMS = [
  { to: '/',                  icon: LayoutDashboard, label: 'Dashboard' },
  { to: '/send',              icon: Send,            label: 'Send Notification' },
  { to: '/history',           icon: History,         label: 'Notification History' },
  { to: '/queue',             icon: ListOrdered,     label: 'Queue Monitor' },
  { to: '/analytics',         icon: BarChart2,       label: 'Analytics' },
  { to: '/devices',           icon: Smartphone,      label: 'Device Tokens' },
  { to: '/templates',         icon: FileText,        label: 'Templates' },
  { to: '/settings',          icon: Settings,        label: 'Settings' },
];

export default function Sidebar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside className="w-64 flex-shrink-0 h-screen flex flex-col bg-white border-r border-slate-100 shadow-sm">
      {/* Logo */}
      <div className="flex items-center gap-3 px-6 py-5 border-b border-slate-100">
        <div className="w-9 h-9 bg-gradient-to-br from-blue-600 to-blue-800 rounded-xl flex items-center justify-center shadow-md shadow-blue-600/30">
          <Bell size={18} className="text-white" />
        </div>
        <div>
          <h1 className="text-base font-bold text-slate-800 leading-none">NotifyBridge</h1>
          <p className="text-[10px] text-slate-400 mt-0.5 font-medium tracking-wide uppercase">Push Management</p>
        </div>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-4 overflow-y-auto space-y-0.5">
        {NAV_ITEMS.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            end={to === '/'}
            className={({ isActive }) =>
              `sidebar-link${isActive ? ' active' : ''}`
            }
          >
            <Icon size={17} />
            <span className="flex-1">{label}</span>
            <ChevronRight size={14} className="opacity-40" />
          </NavLink>
        ))}
      </nav>

      {/* User profile + Logout */}
      <div className="px-3 py-4 border-t border-slate-100">
        <div className="flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-50 mb-2">
          <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
            {user?.name?.charAt(0)?.toUpperCase() || 'A'}
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-slate-700 truncate">{user?.name || 'Admin'}</p>
            <p className="text-[11px] text-slate-400 truncate">{user?.email || ''}</p>
          </div>
        </div>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-2.5 rounded-xl text-red-500 hover:bg-red-50 transition-colors duration-200 text-sm font-medium"
        >
          <LogOut size={16} />
          Sign Out
        </button>
      </div>
    </aside>
  );
}
