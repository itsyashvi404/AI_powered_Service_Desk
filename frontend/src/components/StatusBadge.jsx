import React from 'react';
import { TICKET_STATUSES } from '../utils/constants';

export default function StatusBadge({ status }) {
  const config = TICKET_STATUSES[status] || {
    label: status || 'Unknown',
    color: 'bg-slate-500/10 text-slate-400 border-slate-500/20'
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${config.color}`}>
      {config.label}
    </span>
  );
}
