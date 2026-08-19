import React from 'react';
import StatusBadge from './StatusBadge';
import PriorityBadge from './PriorityBadge';
import { formatRelativeTime } from '../utils/formatters';
import { Sparkles, MessageSquare, ArrowRight } from 'lucide-react';

export default function TicketCard({ ticket, onClick }) {
  return (
    <div 
      onClick={onClick}
      className="glass-card p-4 rounded-xl cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-lg hover:shadow-indigo-500/10 group"
    >
      <div className="flex items-start justify-between gap-4 mb-2">
        <div>
          <div className="flex items-center space-x-2 mb-1">
            <span className="text-xs font-mono font-bold text-indigo-400">{ticket.ticket_number}</span>
            <PriorityBadge priority={ticket.priority} />
            <StatusBadge status={ticket.status} />
          </div>
          <h3 className="text-sm font-semibold text-slate-100 group-hover:text-indigo-300 transition-colors line-clamp-1">
            {ticket.title}
          </h3>
        </div>
        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all flex-shrink-0" />
      </div>

      <p className="text-xs text-slate-400 line-clamp-2 mb-3">
        {ticket.ai_summary || ticket.description}
      </p>

      <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-xs text-slate-500">
        <span className="px-2 py-0.5 rounded bg-slate-800/80 text-slate-300 font-medium">
          {ticket.category || 'General'}
        </span>
        <div className="flex items-center space-x-3">
          {ticket.ai_confidence && (
            <span className="flex items-center space-x-1 text-emerald-400 font-mono font-medium">
              <Sparkles className="w-3 h-3" />
              <span>{Math.round(ticket.ai_confidence * 100)}%</span>
            </span>
          )}
          <span>{formatRelativeTime(ticket.created_at)}</span>
        </div>
      </div>
    </div>
  );
}
