import React from 'react';
import { Lightbulb, CheckSquare, Sparkles } from 'lucide-react';

export default function RecommendationCard({ recommendation, likelyCause }) {
  if (!recommendation) return null;

  const steps = Array.isArray(recommendation.solution)
    ? recommendation.solution
    : [recommendation.solution];

  return (
    <div className="glass-card p-5 rounded-2xl space-y-4 border border-indigo-500/30">
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <Lightbulb className="w-5 h-5 text-amber-400" />
        <h3 className="font-bold text-slate-100">AI Root Cause & Solution Plan</h3>
      </div>

      {likelyCause && (
        <div className="p-3 bg-amber-500/10 rounded-xl border border-amber-500/20 text-xs">
          <span className="font-semibold text-amber-300 block mb-1">Diagnostic Hypothesis:</span>
          <p className="text-amber-100/90 leading-relaxed">{likelyCause}</p>
        </div>
      )}

      <div>
        <span className="text-xs font-semibold text-slate-300 block mb-2.5 flex items-center space-x-1.5">
          <CheckSquare className="w-4 h-4 text-indigo-400" />
          <span>Recommended Troubleshooting Steps:</span>
        </span>
        <div className="space-y-2">
          {steps.map((step, idx) => (
            <div key={idx} className="flex items-start space-x-3 p-3 bg-slate-900/80 rounded-xl border border-slate-800 text-xs text-slate-200">
              <span className="flex-shrink-0 w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-mono font-bold text-[11px] border border-indigo-500/30">
                {idx + 1}
              </span>
              <p className="pt-0.5 leading-relaxed">{step}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
