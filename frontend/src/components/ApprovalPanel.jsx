import React, { useState } from 'react';
import { CheckCircle2, Edit3, XCircle, AlertTriangle, Send } from 'lucide-react';

export default function ApprovalPanel({ onSubmitDecision, loading = false }) {
  const [decision, setDecision] = useState('APPROVED');
  const [feedback, setFeedback] = useState('');
  const [modifiedText, setModifiedText] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmitDecision({
      decision,
      engineer_feedback: feedback,
      modified_solution: decision === 'MODIFIED' ? modifiedText : null
    });
  };

  return (
    <div className="glass-card p-5 rounded-2xl border border-indigo-500/40 shadow-2xl space-y-4">
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <Send className="w-5 h-5 text-indigo-400" />
        <h3 className="font-bold text-slate-100">Human Engineer Review & Approval</h3>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Decision Selection Grid */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <button
            type="button"
            onClick={() => setDecision('APPROVED')}
            className={`p-3 rounded-xl border flex flex-col items-center space-y-1 transition-all ${
              decision === 'APPROVED'
                ? 'bg-emerald-500/20 border-emerald-500 text-emerald-300 ring-2 ring-emerald-500/30'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            <span className="font-bold">Approve Solution</span>
          </button>

          <button
            type="button"
            onClick={() => setDecision('MODIFIED')}
            className={`p-3 rounded-xl border flex flex-col items-center space-y-1 transition-all ${
              decision === 'MODIFIED'
                ? 'bg-teal-500/20 border-teal-500 text-teal-300 ring-2 ring-teal-500/30'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <Edit3 className="w-5 h-5 text-teal-400" />
            <span className="font-bold">Modify Solution</span>
          </button>

          <button
            type="button"
            onClick={() => setDecision('REJECTED')}
            className={`p-3 rounded-xl border flex flex-col items-center space-y-1 transition-all ${
              decision === 'REJECTED'
                ? 'bg-rose-500/20 border-rose-500 text-rose-300 ring-2 ring-rose-500/30'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <XCircle className="w-5 h-5 text-rose-400" />
            <span className="font-bold">Reject Solution</span>
          </button>

          <button
            type="button"
            onClick={() => setDecision('ESCALATED')}
            className={`p-3 rounded-xl border flex flex-col items-center space-y-1 transition-all ${
              decision === 'ESCALATED'
                ? 'bg-red-500/20 border-red-500 text-red-300 ring-2 ring-red-500/30'
                : 'bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700'
            }`}
          >
            <AlertTriangle className="w-5 h-5 text-red-400" />
            <span className="font-bold">Escalate Issue</span>
          </button>
        </div>

        {/* Textbox for Modified Solution */}
        {decision === 'MODIFIED' && (
          <div className="space-y-1 text-xs">
            <label className="font-semibold text-teal-300">Engineer Modified Resolution Text:</label>
            <textarea
              rows={3}
              value={modifiedText}
              onChange={(e) => setModifiedText(e.target.value)}
              placeholder="Enter modified troubleshooting steps or verified resolution..."
              required
              className="w-full p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:ring-2 focus:ring-teal-500 focus:outline-none"
            />
          </div>
        )}

        {/* Engineer Notes / Feedback */}
        <div className="space-y-1 text-xs">
          <label className="font-semibold text-slate-300">Engineer Audit Notes (Optional):</label>
          <input
            type="text"
            value={feedback}
            onChange={(e) => setFeedback(e.target.value)}
            placeholder="Add comments explaining your review decision..."
            className="w-full p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          {loading ? 'Processing Decision...' : `Submit Decision: ${decision}`}
        </button>
      </form>
    </div>
  );
}
