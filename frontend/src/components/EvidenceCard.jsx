import React, { useState } from 'react';
import { Database, FileText, ExternalLink, CheckCircle2 } from 'lucide-react';

export default function EvidenceCard({ tickets = [], kbArticles = [] }) {
  const [activeTab, setActiveTab] = useState('tickets');

  return (
    <div className="glass-card p-5 rounded-2xl space-y-4">
      <div className="flex items-center justify-between border-b border-slate-800 pb-3">
        <div className="flex items-center space-x-2">
          <Database className="w-5 h-5 text-indigo-400" />
          <h3 className="font-bold text-slate-100">RAG Evidence Inspector</h3>
        </div>

        {/* Tab switcher */}
        <div className="flex bg-slate-900 p-1 rounded-lg border border-slate-800 text-xs">
          <button
            onClick={() => setActiveTab('tickets')}
            className={`px-3 py-1 rounded-md transition-all font-medium ${
              activeTab === 'tickets' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            Historical Tickets ({tickets.length})
          </button>
          <button
            onClick={() => setActiveTab('kb')}
            className={`px-3 py-1 rounded-md transition-all font-medium ${
              activeTab === 'kb' ? 'bg-indigo-600 text-white shadow' : 'text-slate-400 hover:text-slate-200'
            }`}
          >
            KB Articles ({kbArticles.length})
          </button>
        </div>
      </div>

      {/* Historical Tickets Tab Content */}
      {activeTab === 'tickets' && (
        <div className="space-y-3">
          {tickets.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">No similar historical tickets found.</p>
          ) : (
            tickets.map((t, idx) => {
              const scorePct = Math.round((t.score || 0.8) * 100);
              return (
                <div key={idx} className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-indigo-400">HF Ticket #{t.ticket_id}</span>
                    <span className="inline-flex items-center px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 font-mono text-[11px] font-semibold border border-indigo-500/20">
                      {scorePct}% Similarity Match
                    </span>
                  </div>
                  <h4 className="font-semibold text-slate-200">{t.title}</h4>
                  <p className="text-slate-400 line-clamp-2">{t.description}</p>
                  {t.resolution && (
                    <div className="p-2 bg-emerald-500/5 rounded border border-emerald-500/20 text-emerald-300 flex items-start space-x-1.5 mt-2">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold block text-[11px]">Proven Resolution:</span>
                        <span className="text-[11px]">{t.resolution}</span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {/* KB Articles Tab Content */}
      {activeTab === 'kb' && (
        <div className="space-y-3">
          {kbArticles.length === 0 ? (
            <p className="text-xs text-slate-500 py-4 text-center">No relevant knowledge base articles found.</p>
          ) : (
            kbArticles.map((kb, idx) => {
              const scorePct = Math.round((kb.score || 0.85) * 100);
              return (
                <div key={idx} className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-xs space-y-2">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-1.5">
                      <FileText className="w-3.5 h-3.5 text-indigo-400" />
                      <span className="font-semibold text-slate-200">{kb.title}</span>
                    </div>
                    <span className="inline-flex items-center px-2 py-0.5 rounded bg-emerald-500/10 text-emerald-300 font-mono text-[11px] font-semibold border border-emerald-500/20">
                      {scorePct}% Match
                    </span>
                  </div>
                  <p className="text-slate-400 line-clamp-3 bg-slate-950/40 p-2 rounded border border-slate-800/60">
                    {kb.content_snippet}
                  </p>
                </div>
              );
            })
          )}
        </div>
      )}
    </div>
  );
}
