import React from 'react';
import { Menu, User, Bell } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ toggleSidebar, sidebarOpen }) => {
  const { user } = useAuth();

  return (
    <header className="sticky top-0 z-10 flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white/80 px-6 backdrop-blur-md">
      {/* Mobile Toggle Button */}
      <button
        onClick={toggleSidebar}
        className="flex md:hidden rounded-lg p-2 text-slate-500 hover:bg-slate-100 hover:text-slate-900"
      >
        <Menu className="h-6 w-6" />
      </button>

      {/* App brand or page header */}
      <div className="hidden md:block">
        <h1 className="text-sm font-medium text-slate-500 font-semibold">Welcome back, {user?.name || 'Developer'}!</h1>
      </div>

      {/* Right Side Navigation elements */}
      <div className="flex items-center gap-4">
        {/* Notifications mock icon */}
        <button className="relative rounded-xl border border-slate-200 bg-slate-50 p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-brand-500"></span>
        </button>

        {/* User profile dropdown badge */}
        <div className="flex items-center gap-3 pl-2 border-l border-slate-200">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-brand-600 text-white font-semibold shadow-md shadow-brand-500/10">
            {user?.name ? user.name.charAt(0).toUpperCase() : <User className="h-4 w-4" />}
          </div>
          <span className="hidden sm:inline-block text-sm font-semibold text-slate-700">{user?.name}</span>
        </div>
      </div>
    </header>
  );
};

export default Navbar;
