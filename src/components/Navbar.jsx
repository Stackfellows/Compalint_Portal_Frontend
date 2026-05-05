import React from 'react';
import { Menu, Bell, Search } from 'lucide-react';
import { useSelector } from 'react-redux';

const Navbar = ({ toggleSidebar, unreadCount = 0, setUnreadCount }) => {
  const { user } = useSelector(state => state.auth);

  const roleColor = {
    admin:   'bg-gov-primary',
    staff:   'bg-gov-mid',
    student: 'bg-emerald-500',
  }[user?.role] || 'bg-gov-primary';

  const clearNotifications = () => {
    if (setUnreadCount) setUnreadCount(0);
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-slate-200 h-16 flex items-center px-4 lg:px-6 gap-4">
      {/* Mobile hamburger */}
      <button
        onClick={toggleSidebar}
        className="p-2 -ml-1 text-slate-500 hover:bg-slate-100 rounded-lg lg:hidden"
      >
        <Menu size={22} />
      </button>

      {/* Search */}
      <div className="flex-1 hidden sm:flex items-center gap-2 px-3 py-2 bg-slate-100 rounded-lg max-w-sm
                      focus-within:ring-2 focus-within:ring-gov-mid/30 transition-all">
        <Search size={16} className="text-slate-400 shrink-0" />
        <input
          type="text"
          placeholder="Search tickets, IDs…"
          className="bg-transparent border-none outline-none text-sm w-full text-slate-600 placeholder-slate-400"
        />
      </div>

      <div className="ml-auto flex items-center gap-3">
        {/* Bell */}
        <button 
          onClick={clearNotifications}
          className="relative p-2 text-slate-500 hover:bg-slate-100 rounded-full transition-colors"
        >
          <Bell size={20} />
          {unreadCount > 0 && (
            <span className="absolute top-0 right-0 w-5 h-5 bg-red-500 text-white text-[10px] font-bold flex items-center justify-center rounded-full border-2 border-white animate-bounce">
              {unreadCount}
            </span>
          )}
          {unreadCount === 0 && <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-gov-accent rounded-full border-2 border-white" />}
        </button>

        <div className="h-8 w-px bg-slate-200 hidden sm:block" />

        {/* User info */}
        <div className="flex items-center gap-2.5">
          <div className="text-right hidden sm:block">
            <p className="text-sm font-semibold text-slate-900 leading-tight">{user?.name}</p>
            <p className="text-[11px] text-slate-400 capitalize mt-0.5">{user?.role}</p>
          </div>
          <div className={`h-9 w-9 rounded-full ${roleColor} text-white flex items-center justify-center font-bold text-sm shadow-md`}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
