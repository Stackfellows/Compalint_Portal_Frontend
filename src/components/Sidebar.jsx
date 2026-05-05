import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  FileText,
  PlusCircle,
  Settings,
  Users,
  BarChart2,
  LogOut,
  Briefcase,
  TrendingUp,
  Megaphone,
} from 'lucide-react';
import { useSelector, useDispatch } from 'react-redux';
import { logout } from '../store/slices/authSlice';

const Sidebar = ({ isOpen, toggleSidebar }) => {
  const { role } = useSelector(state => state.auth);
  const dispatch = useDispatch();

  const handleLogout = () => dispatch(logout());

  const menuItems = {
    student: [
      { path: '/student/dashboard',        icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/student/create-complaint', icon: PlusCircle,       label: 'Create Complaint' },
      { path: '/student/tickets',          icon: FileText,          label: 'My Tickets' },
    ],
    staff: [
      { path: '/staff/dashboard', icon: LayoutDashboard, label: 'Team Dashboard' },
      { path: '/staff/tickets',   icon: FileText,          label: 'Ticket Management' },
    ],
    admin: [
      { path: '/admin/dashboard',   icon: LayoutDashboard, label: 'Dashboard' },
      { path: '/admin/tickets',     icon: FileText,          label: 'All Tickets' },
      { path: '/admin/departments', icon: Settings,          label: 'Departments' },
      { path: '/admin/staff',       icon: Users,             label: 'Manage Team' },
      { path: '/admin/students',    icon: Users,             label: 'Students' },
      { path: '/admin/reports',     icon: BarChart2,         label: 'Reports' },
      { path: '/admin/announcements', icon: Megaphone,       label: 'Announcements' },
    ],
    manager: [
      { path: '/manager/dashboard', icon: LayoutDashboard, label: 'Manager Dashboard' },
      { path: '/manager/tickets',   icon: FileText,        label: 'All Tickets' },
      { path: '/manager/team',      icon: Users,           label: 'Team Performance' },
      { path: '/manager/reports',   icon: TrendingUp,      label: 'Department Reports' },
    ],
  };

  const currentMenu = menuItems[role] || [];

  const roleLabel = {
    student: 'Student Portal',
    staff:   'Team Portal',
    admin:   'Admin Portal',
    manager: 'Manager Portal',
  }[role] || 'Portal';

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-40 lg:hidden"
          onClick={toggleSidebar}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed top-0 left-0 bottom-0 w-64 z-50
          flex flex-col
          transition-transform duration-300
          ${isOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:translate-x-0 lg:static lg:inset-auto
        `}
        style={{ background: 'linear-gradient(180deg, #064e3b 0%, #065f46 60%, #047857 100%)' }}
      >
        {/* ── Logo + Branding ── */}
        <div className="px-5 py-6 border-b border-white/10">
          <div className="flex items-center gap-3">
            <div className="relative shrink-0">
              {/* white circle behind logo so PNG is visible on dark background */}
              <div className="w-12 h-12 rounded-full bg-white shadow-lg flex items-center justify-center p-1.5">
                <img
                  src="/images/logo.png"
                  alt="Hunarmand Punjab Logo"
                  className="w-full h-full object-contain"
                />
              </div>
            </div>
            <div className="min-w-0">
              <h2 className="text-white font-bold text-base leading-tight truncate">
                Complaint Portal
              </h2>
              <p className="text-emerald-300 text-[11px] font-medium tracking-wide mt-0.5 truncate">
                Hunarmand Punjab
              </p>
            </div>
          </div>

          {/* Role pill */}
          <div className="mt-4 px-3 py-1.5 bg-white/10 rounded-lg border border-white/10 inline-flex items-center gap-2">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
            <span className="text-emerald-200 text-xs font-semibold tracking-wide">{roleLabel}</span>
          </div>
        </div>

        {/* ── Navigation ── */}
        <nav className="flex-1 overflow-y-auto py-4 px-3 space-y-0.5">
          {currentMenu.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => window.innerWidth < 1024 && toggleSidebar()}
              className={({ isActive }) =>
                `flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-150
                 ${isActive
                   ? 'bg-white text-gov-primary shadow-md shadow-black/20'
                   : 'text-emerald-100 hover:bg-white/10 hover:text-white'
                 }`
              }
            >
              <item.icon size={18} className="shrink-0" />
              <span>{item.label}</span>
            </NavLink>
          ))}
        </nav>

        {/* ── Logout ── */}
        <div className="p-4 border-t border-white/10">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 w-full px-4 py-2.5 rounded-xl text-sm font-medium
                       text-red-300 hover:bg-red-500/20 hover:text-red-200 transition-all"
          >
            <LogOut size={18} className="shrink-0" />
            <span>Logout</span>
          </button>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;
