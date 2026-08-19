import React from 'react';
import { TICKET_PRIORITIES } from '../utils/constants';

export default function PriorityBadge({ priority }) {
  const config = TICKET_PRIORITIES[priority] || {
    label: priority || 'P3',
    color: 'bg-amber-500/10 text-amber-400 border-amber-500/30'
  };

  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${config.color}`}>
      {config.label}
    </span>
  );
}
