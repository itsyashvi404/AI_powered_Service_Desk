import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Bot, Bell, LogOut, User, ShieldCheck } from 'lucide-react';

export default function Navbar({ activePage, setActivePage, onOpenCreateModal }) {
  const { user, role, logout } = useAuth();

  return (
    <header className="sticky top-0 z-30 glass-panel border-b border-slate-800/80 px-6 py-3">
      <div className="flex items-center justify-between">
        {/* Brand */}
        <div className="flex items-center space-x-3 cursor-pointer" onClick={() => setActivePage('dashboard')}>
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-indigo-600 to-violet-500 flex items-center justify-center shadow-lg shadow-indigo-500/30">
            <Bot className="w-5 h-5 text-white" />
          </div>
          <div>
            <h1 className="font-bold text-base text-slate-100 leading-none">DigiPlus AI</h1>
            <span className="text-[10px] text-indigo-400 font-medium tracking-wider uppercase">Service Desk Platform</span>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex items-center space-x-4">
          <button
            onClick={onOpenCreateModal}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-indigo-500 hover:from-indigo-500 hover:to-indigo-400 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center space-x-1.5"
          >
            <span>+ Create Incident</span>
          </button>

          {/* Role Pill */}
          <div className="hidden md:flex items-center space-x-1.5 px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-xs">
            <ShieldCheck className="w-3.5 h-3.5 text-indigo-400" />
            <span className="text-slate-400 font-medium">{role}</span>
          </div>

          {/* Notifications */}
          <button className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-200 transition-colors relative">
            <Bell className="w-4 h-4" />
            <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-indigo-500 animate-ping" />
          </button>

          {/* User Profile & Logout */}
          {user ? (
            <div className="flex items-center space-x-3 pl-3 border-l border-slate-800">
              <div className="text-right hidden sm:block">
                <span className="block text-xs font-semibold text-slate-200">{user.name}</span>
                <span className="block text-[10px] text-slate-500">{user.email}</span>
              </div>
              <button
                onClick={logout}
                title="Log out"
                className="p-2 rounded-xl bg-slate-900 border border-slate-800 text-slate-400 hover:text-rose-400 transition-colors"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <button
              onClick={() => setActivePage('login')}
              className="text-xs font-semibold text-indigo-400 hover:text-indigo-300"
            >
              Log In
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
