import React from 'react';
import { Sparkles, AlertTriangle, ShieldCheck } from 'lucide-react';

export default function ConfidenceGauge({ confidence = 0.85 }) {
  const percentage = Math.round(confidence * 100);
  
  let colorClass = 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30';
  let barColor = 'bg-emerald-500';
  let icon = <ShieldCheck className="w-4 h-4 text-emerald-400" />;
  let text = 'High Confidence';

  if (confidence < 0.60) {
    colorClass = 'text-red-400 bg-red-500/10 border-red-500/30';
    barColor = 'bg-red-500';
    icon = <AlertTriangle className="w-4 h-4 text-red-400" />;
    text = 'Low Confidence (Human Review Required)';
  } else if (confidence < 0.85) {
    colorClass = 'text-amber-400 bg-amber-500/10 border-amber-500/30';
    barColor = 'bg-amber-500';
    icon = <Sparkles className="w-4 h-4 text-amber-400" />;
    text = 'Moderate Confidence';
  }

  return (
    <div className={`p-3 rounded-lg border ${colorClass} transition-all`}>
      <div className="flex items-center justify-between mb-1.5">
        <div className="flex items-center space-x-2">
          {icon}
          <span className="text-xs font-semibold uppercase tracking-wider">{text}</span>
        </div>
        <span className="text-sm font-bold">{percentage}%</span>
      </div>
      <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
        <div 
          className={`h-2 rounded-full transition-all duration-500 ${barColor}`} 
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}
