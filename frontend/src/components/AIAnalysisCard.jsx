import React from 'react';
import ConfidenceGauge from './ConfidenceGauge';
import { Cpu, Tag, Layers, Activity, AlertCircle } from 'lucide-react';

export default function AIAnalysisCard({ analysis }) {
  if (!analysis) return null;

  return (
    <div className="glass-card p-5 rounded-2xl border border-indigo-500/20 shadow-xl space-y-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <Cpu className="w-5 h-5 text-indigo-400" />
          <h3 className="font-bold text-slate-100">AI Incident Diagnosis</h3>
        </div>
        {analysis.escalation_required && (
          <span className="inline-flex items-center px-2 py-0.5 rounded text-xs font-semibold bg-red-500/10 text-red-400 border border-red-500/20">
            <AlertCircle className="w-3 h-3 mr-1" />
            Escalation Advised
          </span>
        )}
      </div>

      <ConfidenceGauge confidence={analysis.confidence} />

      {/* Summary Box */}
      <div className="p-3.5 bg-slate-900/80 rounded-xl border border-slate-800 text-xs text-slate-300 leading-relaxed">
        <span className="font-semibold text-indigo-300 block mb-1">Executive Summary:</span>
        {analysis.summary}
      </div>

      {/* Grid Specs */}
      <div className="grid grid-cols-2 gap-3 text-xs">
        <div className="p-2.5 bg-slate-900/50 rounded-lg border border-slate-800">
          <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
            <Tag className="w-3.5 h-3.5 text-indigo-400" />
            <span>Category</span>
          </div>
          <span className="font-semibold text-slate-200">{analysis.category}</span>
        </div>
        <div className="p-2.5 bg-slate-900/50 rounded-lg border border-slate-800">
          <div className="flex items-center space-x-1.5 text-slate-400 mb-1">
            <Layers className="w-3.5 h-3.5 text-indigo-400" />
            <span>Service</span>
          </div>
          <span className="font-semibold text-slate-200">{analysis.service}</span>
        </div>
      </div>

      {/* Symptoms Tag Cloud */}
      {analysis.symptoms && analysis.symptoms.length > 0 && (
        <div>
          <span className="text-xs font-medium text-slate-400 block mb-1.5">Extracted Symptoms:</span>
          <div className="flex flex-wrap gap-1.5">
            {analysis.symptoms.map((symptom, idx) => (
              <span key={idx} className="px-2 py-1 bg-indigo-500/10 text-indigo-300 rounded-md text-xs border border-indigo-500/20">
                • {symptom}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Entities Tag Cloud */}
      {analysis.entities && analysis.entities.length > 0 && (
        <div>
          <span className="text-xs font-medium text-slate-400 block mb-1.5">Detected Entities:</span>
          <div className="flex flex-wrap gap-1.5">
            {analysis.entities.map((entity, idx) => (
              <span key={idx} className="px-2 py-1 bg-slate-800 text-slate-300 rounded-md text-xs border border-slate-700">
                {entity}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
