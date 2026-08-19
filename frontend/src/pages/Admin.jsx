import React, { useState, useEffect } from 'react';
import { analyticsAPI, knowledgeAPI } from '../api/client';
import LoadingState from '../components/LoadingState';
import ErrorMessage from '../components/ErrorMessage';
import { Settings, Database, RefreshCw, ShieldCheck, Cpu } from 'lucide-react';

export default function Admin() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [reindexing, setReindexing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const fetchStats = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await analyticsAPI.getStats();
      setStats(res.data);
    } catch (err) {
      setError('Failed to fetch admin system metrics.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStats();
  }, []);

  const handleReindexKB = async () => {
    setReindexing(true);
    setMessage('');
    try {
      const res = await knowledgeAPI.reindex();
      setMessage(res.data.message);
      await fetchStats();
    } catch (err) {
      setError('Failed to re-index vector store.');
    } finally {
      setReindexing(false);
    }
  };

  if (loading) return <LoadingState message="Loading System Administration Console..." />;

  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3 border-b border-slate-800 pb-4">
        <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
          <Settings className="w-5 h-5" />
        </div>
        <div>
          <h1 className="text-xl font-extrabold text-slate-100">System Administration & RAG Metrics</h1>
          <p className="text-xs text-slate-400">Manage vector stores, database indices, and system settings</p>
        </div>
      </div>

      <ErrorMessage message={error} />

      {message && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold">
          {message}
        </div>
      )}

      {/* System Metrics Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="glass-card p-5 rounded-2xl space-y-2 border border-slate-800">
          <div className="flex items-center space-x-2 text-indigo-400 text-xs font-bold">
            <Database className="w-4 h-4" />
            <span>SQLite Database</span>
          </div>
          <div className="text-2xl font-extrabold text-slate-100">{stats?.total_tickets || 0}</div>
          <p className="text-xs text-slate-400">Total incidents persisted in SQLite</p>
        </div>

        <div className="glass-card p-5 rounded-2xl space-y-2 border border-slate-800">
          <div className="flex items-center space-x-2 text-emerald-400 text-xs font-bold">
            <Cpu className="w-4 h-4" />
            <span>Historical Tickets FAISS Index</span>
          </div>
          <div className="text-2xl font-extrabold text-emerald-400">{stats?.historical_tickets_indexed || 0}</div>
          <p className="text-xs text-slate-400">HuggingFace support vectors indexed</p>
        </div>

        <div className="glass-card p-5 rounded-2xl space-y-2 border border-slate-800">
          <div className="flex items-center space-x-2 text-amber-400 text-xs font-bold">
            <ShieldCheck className="w-4 h-4" />
            <span>Knowledge Base FAISS Index</span>
          </div>
          <div className="text-2xl font-extrabold text-amber-400">{stats?.kb_vectors_indexed || 0}</div>
          <p className="text-xs text-slate-400">Knowledge articles embedded</p>
        </div>
      </div>

      {/* RAG Controls */}
      <div className="glass-panel p-6 rounded-3xl space-y-4 border border-slate-800/80">
        <h3 className="font-bold text-slate-100 text-sm">Vector Store Maintenance</h3>
        <p className="text-xs text-slate-400">
          Trigger a full re-indexing of all internal Markdown knowledge articles into the FAISS vector store.
        </p>
        <button
          onClick={handleReindexKB}
          disabled={reindexing}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs transition-all shadow-lg shadow-indigo-600/30 flex items-center space-x-2 disabled:opacity-50"
        >
          <RefreshCw className={`w-4 h-4 ${reindexing ? 'animate-spin' : ''}`} />
          <span>{reindexing ? 'Re-Indexing FAISS Vectors...' : 'Trigger Full KB Re-Index'}</span>
        </button>
      </div>
    </div>
  );
}
