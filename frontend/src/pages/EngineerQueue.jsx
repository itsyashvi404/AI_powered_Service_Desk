import React, { useState, useEffect } from 'react';
import { approvalsAPI } from '../api/client';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import LoadingState from '../components/LoadingState';
import ErrorMessage from '../components/ErrorMessage';
import { formatRelativeTime } from '../utils/formatters';
import { UserCheck, Sparkles, AlertCircle, ArrowRight } from 'lucide-react';

export default function EngineerQueue({ onSelectTicket }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchQueue = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await approvalsAPI.getQueue();
      setTickets(res.data);
    } catch (err) {
      setError('Failed to load engineer approval queue.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchQueue();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-amber-500/10 text-amber-400 flex items-center justify-center border border-amber-500/20">
            <UserCheck className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-100">Support Engineer Review Queue</h1>
            <p className="text-xs text-slate-400">Review AI incident recommendations awaiting human engineer decision</p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-amber-500/10 text-amber-300 border border-amber-500/20 text-xs font-mono font-bold">
          {tickets.length} Pending Review
        </span>
      </div>

      <ErrorMessage message={error} />

      {loading ? (
        <LoadingState message="Loading tickets awaiting human engineer approval..." />
      ) : tickets.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-3">
          <UserCheck className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-300">Approval Queue is Clear</h3>
          <p className="text-xs text-slate-500 max-w-sm mx-auto">
            All AI incident recommendations have been reviewed and approved by support engineers!
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {tickets.map((t) => (
            <div
              key={t.id}
              onClick={() => onSelectTicket(t.id)}
              className="glass-card p-5 rounded-2xl cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-amber-500/40 group space-y-4"
            >
              <div className="flex items-start justify-between">
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <span className="font-mono text-xs font-bold text-indigo-400">{t.ticket_number}</span>
                    <PriorityBadge priority={t.priority} />
                    <StatusBadge status={t.status} />
                  </div>
                  <h3 className="font-bold text-slate-100 group-hover:text-amber-300 transition-colors text-sm line-clamp-1">
                    {t.title}
                  </h3>
                </div>
                <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-amber-400 group-hover:translate-x-1 transition-all" />
              </div>

              <p className="text-xs text-slate-400 line-clamp-2 bg-slate-900/60 p-3 rounded-xl border border-slate-800">
                {t.ai_summary || t.description}
              </p>

              <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs">
                <span className="text-slate-400">{formatRelativeTime(t.created_at)}</span>
                {t.ai_confidence && (
                  <span className="inline-flex items-center space-x-1 text-emerald-400 font-mono font-bold text-[11px] bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/20">
                    <Sparkles className="w-3 h-3" />
                    <span>AI Confidence: {Math.round(t.ai_confidence * 100)}%</span>
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
