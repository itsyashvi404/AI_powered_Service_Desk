import React from 'react';
import { useAuth } from '../context/AuthContext';
import { 
  LayoutDashboard, 
  Ticket, 
  UserCheck, 
  BookOpen, 
  Settings, 
  PlusCircle 
} from 'lucide-react';

export default function Sidebar({ activePage, setActivePage, stats = {} }) {
  const { role } = useAuth();
  const isEngineerOrAdmin = role === 'SUPPORT_ENGINEER' || role === 'ADMIN';

  const NAV_ITEMS = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'incidents', label: 'Incidents Queue', icon: Ticket, badge: stats.total_tickets },
    ...(isEngineerOrAdmin ? [{ id: 'engineer_queue', label: 'Engineer Review', icon: UserCheck, badge: stats.pending_approvals, badgeColor: 'bg-amber-500 text-slate-950' }] : []),
    { id: 'knowledge', label: 'Knowledge Base', icon: BookOpen, badge: stats.active_kb_articles },
    ...(role === 'ADMIN' ? [{ id: 'admin', label: 'System Admin', icon: Settings }] : [])
  ];

  return (
    <aside className="w-64 glass-panel border-r border-slate-800/80 p-4 flex flex-col justify-between hidden md:flex">
      <div className="space-y-6">
        <div className="space-y-1">
          <span className="px-3 text-[10px] font-bold text-slate-500 uppercase tracking-wider">Navigation Menu</span>
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            const isActive = activePage === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActivePage(item.id)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                  isActive 
                    ? 'bg-indigo-600/20 text-indigo-400 border border-indigo-500/30' 
                    : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/60'
                }`}
              >
                <div className="flex items-center space-x-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-indigo-400' : 'text-slate-500'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    item.badgeColor || 'bg-slate-800 text-slate-300'
                  }`}>
                    {item.badge}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>

      {/* RAG Engine Info Card */}
      <div className="p-3 bg-slate-900/80 rounded-xl border border-slate-800/80 space-y-2">
        <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
          <span>FAISS Vector Engine Active</span>
        </div>
        <div className="text-[11px] text-slate-400 space-y-1 font-mono">
          <div className="flex justify-between">
            <span>HF Tickets:</span>
            <span className="text-slate-200 font-bold">{stats.historical_tickets_indexed || 0}</span>
          </div>
          <div className="flex justify-between">
            <span>KB Vectors:</span>
            <span className="text-slate-200 font-bold">{stats.kb_vectors_indexed || 0}</span>
          </div>
        </div>
      </div>
    </aside>
  );
}
