import React, { useState } from 'react';
import { ticketsAPI, agentAPI } from '../api/client';
import { CATEGORIES } from '../utils/constants';
import ErrorMessage from '../components/ErrorMessage';
import { Bot, Sparkles, X, Send } from 'lucide-react';

export default function CreateTicket({ onClose, onCreated }) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [category, setCategory] = useState('Network & VPN');
  const [priority, setPriority] = useState('P3');
  const [autoAnalyze, setAutoAnalyze] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      // 1. Create Ticket
      const res = await ticketsAPI.create({
        title,
        description,
        category,
        priority
      });
      const createdTicket = res.data;

      // 2. Trigger AI Analysis if checked
      if (autoAnalyze) {
        try {
          await agentAPI.analyze(createdTicket.id);
        } catch (aiErr) {
          console.warn("AI analysis trigger failed:", aiErr);
        }
      }

      setLoading(false);
      onCreated(createdTicket.id);
    } catch (err) {
      setLoading(false);
      setError(err.response?.data?.detail || 'Failed to submit incident ticket.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-xl glass-panel p-6 rounded-3xl border border-indigo-500/30 shadow-2xl space-y-5 animate-in fade-in zoom-in duration-200">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-2.5">
            <div className="w-9 h-9 rounded-xl bg-indigo-600/20 text-indigo-400 flex items-center justify-center border border-indigo-500/30">
              <Bot className="w-5 h-5" />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-100">Submit New Incident Ticket</h2>
              <p className="text-xs text-slate-400">Describe your technical problem in natural language</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-slate-200 hover:bg-slate-900 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <ErrorMessage message={error} />

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-1 text-xs">
            <label className="font-semibold text-slate-300">Incident Title / Summary *</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Cannot connect to VPN after password reset"
              required
              className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="space-y-1">
              <label className="font-semibold text-slate-300">Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                {CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="font-semibold text-slate-300">Urgency Priority</label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value)}
                className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
              >
                <option value="P1">P1 - Critical (Business Blocked)</option>
                <option value="P2">P2 - High Urgency</option>
                <option value="P3">P3 - Medium Standard</option>
                <option value="P4">P4 - Low Minor Request</option>
              </select>
            </div>
          </div>

          <div className="space-y-1 text-xs">
            <label className="font-semibold text-slate-300">Detailed Issue Description *</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Provide symptoms, error messages, recent changes, or software involved..."
              required
              className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
            />
          </div>

          <div className="p-3 bg-indigo-500/10 rounded-xl border border-indigo-500/20 flex items-center justify-between">
            <div className="flex items-center space-x-2 text-xs">
              <Sparkles className="w-4 h-4 text-indigo-400" />
              <span className="font-semibold text-indigo-200">Automatically Trigger RAG AI Analysis</span>
            </div>
            <input
              type="checkbox"
              checked={autoAnalyze}
              onChange={(e) => setAutoAnalyze(e.target.checked)}
              className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-900 border-slate-800"
            />
          </div>

          <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 font-semibold text-xs transition-all border border-slate-800"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/30 flex items-center space-x-2 disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
              <span>{loading ? 'Submitting & Analyzing...' : '🤖 Analyze & Create Ticket'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
