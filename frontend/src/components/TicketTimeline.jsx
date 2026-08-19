import React from 'react';
import { CheckCircle2, Clock } from 'lucide-react';

const STEPS = [
  { key: 'NEW', label: 'Created' },
  { key: 'AI_ANALYZING', label: 'AI Analyzing' },
  { key: 'WAITING_FOR_ENGINEER', label: 'Human Review' },
  { key: 'APPROVED', label: 'Approved' },
  { key: 'IN_PROGRESS', label: 'In Progress' },
  { key: 'RESOLVED', label: 'Resolved' }
];

export default function TicketTimeline({ status }) {
  const getStepState = (stepKey) => {
    const order = ['NEW', 'AI_ANALYZING', 'AI_RECOMMENDATION_READY', 'WAITING_FOR_ENGINEER', 'APPROVED', 'MODIFIED', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'];
    const currentIndex = order.indexOf(status);
    const stepIndex = order.indexOf(stepKey);

    if (currentIndex > stepIndex || status === 'RESOLVED' || status === 'CLOSED') {
      return 'completed';
    }
    if (currentIndex === stepIndex) {
      return 'current';
    }
    return 'upcoming';
  };

  return (
    <div className="glass-card p-4 rounded-2xl overflow-x-auto">
      <div className="flex items-center justify-between min-w-[500px]">
        {STEPS.map((step, idx) => {
          const state = getStepState(step.key);
          return (
            <React.Fragment key={step.key}>
              <div className="flex flex-col items-center space-y-1.5 z-10">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-xs transition-all ${
                  state === 'completed' 
                    ? 'bg-emerald-500 text-slate-950 ring-4 ring-emerald-500/20' 
                    : state === 'current'
                    ? 'bg-indigo-600 text-white ring-4 ring-indigo-500/30 animate-pulse'
                    : 'bg-slate-900 text-slate-500 border border-slate-800'
                }`}>
                  {state === 'completed' ? (
                    <CheckCircle2 className="w-4 h-4" />
                  ) : (
                    <span>{idx + 1}</span>
                  )}
                </div>
                <span className={`text-[11px] font-semibold tracking-tight ${
                  state === 'completed' ? 'text-emerald-400' : state === 'current' ? 'text-indigo-400' : 'text-slate-500'
                }`}>
                  {step.label}
                </span>
              </div>

              {idx < STEPS.length - 1 && (
                <div className={`flex-1 h-0.5 mx-2 transition-all ${
                  state === 'completed' ? 'bg-emerald-500' : 'bg-slate-800'
                }`} />
              )}
            </React.Fragment>
          );
        })}
      </div>
    </div>
  );
}
