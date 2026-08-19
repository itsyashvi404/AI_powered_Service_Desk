import React, { useState, useEffect } from 'react';
import { ticketsAPI, analyticsAPI } from '../api/client';
import TicketCard from '../components/TicketCard';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import LoadingState from '../components/LoadingState';
import ErrorMessage from '../components/ErrorMessage';
import { formatRelativeTime } from '../utils/formatters';
import { 
  Ticket, 
  UserCheck, 
  AlertTriangle, 
  CheckCircle2, 
  Sparkles, 
  Search, 
  Filter 
} from 'lucide-react';

export default function Dashboard({ onSelectTicket, onOpenCreateModal }) {
  const [tickets, setTickets] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState('ALL');

  const fetchData = async () => {
    setLoading(true);
    setError('');
    try {
      const [ticketsRes, statsRes] = await Promise.all([
        ticketsAPI.list(),
        analyticsAPI.getStats()
      ]);
      setTickets(ticketsRes.data);
      setStats(statsRes.data);
    } catch (err) {
      setError('Failed to load tickets dashboard. Please ensure backend server is running.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Filter Logic
  const filteredTickets = tickets.filter((t) => {
    const matchesSearch = 
      t.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.ticket_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (t.category && t.category.toLowerCase().includes(searchQuery.toLowerCase()));

    if (!matchesSearch) return false;

    if (activeTab === 'WAITING') {
      return ['WAITING_FOR_ENGINEER', 'AI_RECOMMENDATION_READY', 'ESCALATED'].includes(t.status);
    }
    if (activeTab === 'P1') {
      return t.priority === 'P1';
    }
    if (activeTab === 'RESOLVED') {
      return ['RESOLVED', 'CLOSED'].includes(t.status);
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Metrics Row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="glass-panel p-4 rounded-2xl flex items-center space-x-4 border border-slate-800">
          <div className="w-11 h-11 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
            <Ticket className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Total Incidents</span>
            <span className="text-2xl font-extrabold text-slate-100">{stats.total_tickets || tickets.length}</span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl flex items-center space-x-4 border border-slate-800">
          <div className="w-11 h-11 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <UserCheck className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Pending Engineer</span>
            <span className="text-2xl font-extrabold text-amber-400">{stats.pending_approvals || 0}</span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl flex items-center space-x-4 border border-slate-800">
          <div className="w-11 h-11 rounded-2xl bg-red-500/10 text-red-400 flex items-center justify-center border border-red-500/20">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Critical P1</span>
            <span className="text-2xl font-extrabold text-red-400">{stats.p1_tickets || 0}</span>
          </div>
        </div>

        <div className="glass-panel p-4 rounded-2xl flex items-center space-x-4 border border-slate-800">
          <div className="w-11 h-11 rounded-2xl bg-emerald-500/10 text-emerald-400 flex items-center justify-center border border-emerald-500/20">
            <Sparkles className="w-6 h-6" />
          </div>
          <div>
            <span className="text-xs text-slate-400 font-medium block">Avg AI Confidence</span>
            <span className="text-2xl font-extrabold text-emerald-400">{Math.round((stats.average_confidence || 0.85) * 100)}%</span>
          </div>
        </div>
      </div>

      {/* Controls Bar: Search & Filter Tabs */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Filter Tabs */}
        <div className="flex bg-slate-900 p-1.5 rounded-xl border border-slate-800 text-xs w-full sm:w-auto overflow-x-auto">
          {[
            { id: 'ALL', label: `All Tickets (${tickets.length})` },
            { id: 'WAITING', label: `Awaiting Review (${stats.pending_approvals || 0})` },
            { id: 'P1', label: `P1 Urgent (${stats.p1_tickets || 0})` },
            { id: 'RESOLVED', label: `Resolved (${stats.resolved_tickets || 0})` }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`px-3 py-1.5 rounded-lg transition-all font-semibold whitespace-nowrap ${
                activeTab === tab.id
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Search Box */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search tickets by ID, title..."
            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      <ErrorMessage message={error} />

      {/* Main Ticket List / Table */}
      {loading ? (
        <LoadingState message="Fetching active service desk tickets..." />
      ) : filteredTickets.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-3">
          <Ticket className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-300">No Tickets Found</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            No support incidents match your filter. Click below to submit a new issue.
          </p>
          <button
            onClick={onOpenCreateModal}
            className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/30 inline-flex items-center space-x-1.5"
          >
            <span>+ Create Incident</span>
          </button>
        </div>
      ) : (
        <div className="glass-panel rounded-2xl border border-slate-800/80 overflow-hidden shadow-xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-900/80 text-slate-400 font-semibold uppercase tracking-wider border-b border-slate-800 text-[11px]">
                <tr>
                  <th className="py-3.5 px-4">Ticket</th>
                  <th className="py-3.5 px-4">Priority</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Category</th>
                  <th className="py-3.5 px-4">AI Score</th>
                  <th className="py-3.5 px-4">Created</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {filteredTickets.map((t) => (
                  <tr 
                    key={t.id}
                    onClick={() => onSelectTicket(t.id)}
                    className="hover:bg-slate-900/60 transition-colors cursor-pointer group"
                  >
                    <td className="py-3.5 px-4">
                      <div className="space-y-0.5">
                        <span className="font-mono font-bold text-indigo-400 group-hover:underline">{t.ticket_number}</span>
                        <h4 className="font-semibold text-slate-100 group-hover:text-indigo-300 line-clamp-1">{t.title}</h4>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <PriorityBadge priority={t.priority} />
                    </td>
                    <td className="py-3.5 px-4">
                      <StatusBadge status={t.status} />
                    </td>
                    <td className="py-3.5 px-4 font-medium text-slate-300">
                      {t.category || 'General'}
                    </td>
                    <td className="py-3.5 px-4">
                      {t.ai_confidence ? (
                        <span className="inline-flex items-center space-x-1 text-emerald-400 font-mono font-bold text-[11px] bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                          <Sparkles className="w-3 h-3" />
                          <span>{Math.round(t.ai_confidence * 100)}%</span>
                        </span>
                      ) : (
                        <span className="text-slate-500">-</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-slate-400">
                      {formatRelativeTime(t.created_at)}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button className="px-3 py-1 rounded-lg bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white transition-all font-semibold text-xs border border-indigo-500/30">
                        View Workbench
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
