import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { Bot, Lock, Mail, ShieldCheck, UserCheck, KeyRound } from 'lucide-react';
import ErrorMessage from '../components/ErrorMessage';

export default function Login({ onSuccess }) {
  const { login } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    const result = await login(email, password);
    setLoading(false);
    if (result.success) {
      if (onSuccess) onSuccess();
    } else {
      setError(result.error);
    }
  };

  const fillDemoAccount = async (demoEmail, demoPassword) => {
    setEmail(demoEmail);
    setPassword(demoPassword);
    setLoading(true);
    const result = await login(demoEmail, demoPassword);
    setLoading(false);
    if (result.success && onSuccess) onSuccess();
  };

  return (
    <div className="min-h-full flex items-center justify-center p-6 bg-slate-950">
      <div className="w-full max-w-md glass-panel p-8 rounded-3xl border border-indigo-500/20 shadow-2xl space-y-6">
        <div className="text-center space-y-2">
          <div className="inline-flex w-12 h-12 rounded-2xl bg-gradient-to-tr from-indigo-600 to-violet-500 items-center justify-center shadow-lg shadow-indigo-500/30 mb-2">
            <Bot className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-2xl font-bold text-slate-100">DigiPlus Service Desk</h2>
          <p className="text-xs text-slate-400">Sign in to access AI-assisted technical support workspace</p>
        </div>

        <ErrorMessage message={error} />

        <form onSubmit={handleLogin} className="space-y-4">
          <div className="space-y-1 text-xs">
            <label className="font-semibold text-slate-300">Email Address</label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="user@digiplus.com"
                required
                className="w-full pl-10 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <label className="font-semibold text-slate-300">Password</label>
            <div className="relative">
              <Lock className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full pl-10 pr-3 py-2.5 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2"
          >
            {loading ? 'Authenticating...' : 'Sign In'}
          </button>
        </form>

        {/* Demo Fast Login Buttons */}
        <div className="pt-4 border-t border-slate-800 space-y-2">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block text-center">
            One-Click Assessment Demo Roles:
          </span>
          <div className="grid grid-cols-3 gap-2 text-xs">
            <button
              onClick={() => fillDemoAccount('user@digiplus.com', 'user123')}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex flex-col items-center space-y-1 transition-all"
            >
              <UserCheck className="w-4 h-4 text-indigo-400" />
              <span className="font-semibold text-[11px]">User</span>
            </button>
            <button
              onClick={() => fillDemoAccount('engineer@digiplus.com', 'engineer123')}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex flex-col items-center space-y-1 transition-all"
            >
              <ShieldCheck className="w-4 h-4 text-emerald-400" />
              <span className="font-semibold text-[11px]">Engineer</span>
            </button>
            <button
              onClick={() => fillDemoAccount('admin@digiplus.com', 'admin123')}
              className="p-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-800 text-slate-300 flex flex-col items-center space-y-1 transition-all"
            >
              <KeyRound className="w-4 h-4 text-amber-400" />
              <span className="font-semibold text-[11px]">Admin</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
