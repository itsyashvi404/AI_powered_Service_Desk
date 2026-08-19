export const API_BASE_URL = 'http://localhost:8000';

export const USER_ROLES = {
  USER: 'USER',
  SUPPORT_ENGINEER: 'SUPPORT_ENGINEER',
  ADMIN: 'ADMIN'
};

export const TICKET_STATUSES = {
  NEW: { label: 'New', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20' },
  AI_ANALYZING: { label: 'AI Analyzing', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20 animate-pulse' },
  AI_RECOMMENDATION_READY: { label: 'AI Ready', color: 'bg-indigo-500/10 text-indigo-400 border-indigo-500/20' },
  WAITING_FOR_ENGINEER: { label: 'Waiting Engineer', color: 'bg-amber-500/10 text-amber-400 border-amber-500/20' },
  APPROVED: { label: 'Approved', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  MODIFIED: { label: 'Modified', color: 'bg-teal-500/10 text-teal-400 border-teal-500/20' },
  REJECTED: { label: 'Rejected', color: 'bg-rose-500/10 text-rose-400 border-rose-500/20' },
  ESCALATED: { label: 'Escalated', color: 'bg-red-500/10 text-red-400 border-red-500/20' },
  IN_PROGRESS: { label: 'In Progress', color: 'bg-cyan-500/10 text-cyan-400 border-cyan-500/20' },
  RESOLVED: { label: 'Resolved', color: 'bg-green-500/10 text-green-400 border-green-500/20' },
  CLOSED: { label: 'Closed', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' }
};

export const TICKET_PRIORITIES = {
  P1: { label: 'P1 - Critical', color: 'bg-red-500/10 text-red-400 border-red-500/30' },
  P2: { label: 'P2 - High', color: 'bg-orange-500/10 text-orange-400 border-orange-500/30' },
  P3: { label: 'P3 - Medium', color: 'bg-amber-500/10 text-amber-400 border-amber-500/30' },
  P4: { label: 'P4 - Low', color: 'bg-slate-500/10 text-slate-400 border-slate-500/30' }
};

export const CATEGORIES = [
  'Network & VPN',
  'Endpoint Hardware & OS',
  'Identity & Access',
  'Email & Collaboration',
  'Software & Applications',
  'General Support'
];
