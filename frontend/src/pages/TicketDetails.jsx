import React, { useState, useEffect } from 'react';
import { ticketsAPI, agentAPI, approvalsAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import StatusBadge from '../components/StatusBadge';
import PriorityBadge from '../components/PriorityBadge';
import TicketTimeline from '../components/TicketTimeline';
import AIAnalysisCard from '../components/AIAnalysisCard';
import EvidenceCard from '../components/EvidenceCard';
import RecommendationCard from '../components/RecommendationCard';
import ApprovalPanel from '../components/ApprovalPanel';
import CommentSection from '../components/CommentSection';
import LoadingState from '../components/LoadingState';
import ErrorMessage from '../components/ErrorMessage';
import { formatDate } from '../utils/formatters';
import { 
  ArrowLeft, 
  Bot, 
  Sparkles, 
  RefreshCw, 
  CheckCircle2, 
  Clock, 
  User, 
  ShieldCheck 
} from 'lucide-react';

export default function TicketDetails({ ticketId, onBack }) {
  const { role } = useAuth();
  const [ticket, setTicket] = useState(null);
  const [aiData, setAiData] = useState(null);
  const [evidence, setEvidence] = useState({ tickets: [], knowledge_articles: [] });
  const [comments, setComments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [analyzing, setAnalyzing] = useState(false);
  const [approving, setApproving] = useState(false);
  const [error, setError] = useState('');

  const loadTicketData = async () => {
    setLoading(true);
    setError('');
    try {
      // Fetch core ticket details and comments
      const [ticketRes, commentsRes] = await Promise.all([
        ticketsAPI.getDetails(ticketId),
        ticketsAPI.getComments(ticketId)
      ]);
      setTicket(ticketRes.data);
      setComments(commentsRes.data);

      // Attempt loading AI analysis & RAG evidence
      try {
        const [analysisRes, similarRes] = await Promise.all([
          agentAPI.getAnalysis(ticketId),
          agentAPI.getSimilar(ticketId, 3)
        ]);
        setAiData(analysisRes.data);
        setEvidence(similarRes.data);
      } catch (aiErr) {
        // AI analysis not run yet
        setAiData(null);
      }
    } catch (err) {
      setError('Failed to fetch ticket details.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (ticketId) loadTicketData();
  }, [ticketId]);

  const handleRunAnalysis = async () => {
    setAnalyzing(true);
    setError('');
    try {
      await agentAPI.analyze(ticketId);
      await loadTicketData();
    } catch (err) {
      setError(err.response?.data?.detail || 'AI analysis failed to generate.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleApprovalDecision = async (decisionData) => {
    setApproving(true);
    setError('');
    try {
      await approvalsAPI.submitDecision(ticketId, decisionData);
      await loadTicketData();
    } catch (err) {
      setError(err.response?.data?.detail || 'Approval decision submission failed.');
    } finally {
      setApproving(false);
    }
  };

  const handleAddComment = async (commentText) => {
    try {
      await ticketsAPI.addComment(ticketId, { comment: commentText });
      const commentsRes = await ticketsAPI.getComments(ticketId);
      setComments(commentsRes.data);
    } catch (err) {
      setError('Failed to post comment.');
    }
  };

  if (loading) return <LoadingState message="Opening Ticket Details & RAG Evidence Workbench..." />;
  if (!ticket) return <ErrorMessage title="Not Found" message="Ticket details could not be loaded." />;

  const isEngineerOrAdmin = role === 'SUPPORT_ENGINEER' || role === 'ADMIN';

  return (
    <div className="space-y-6">
      {/* Top Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-800 flex items-center space-x-2 transition-all"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Dashboard</span>
        </button>

        <div className="flex items-center space-x-3">
          <button
            onClick={handleRunAnalysis}
            disabled={analyzing}
            className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 hover:from-indigo-500 hover:to-violet-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center space-x-2 disabled:opacity-50"
          >
            <Sparkles className={`w-4 h-4 ${analyzing ? 'animate-spin' : ''}`} />
            <span>{analyzing ? 'AI Re-Analyzing...' : 'Re-Run AI RAG Analysis'}</span>
          </button>
        </div>
      </div>

      <ErrorMessage message={error} />

      {/* Ticket Title Banner */}
      <div className="glass-panel p-6 rounded-3xl border border-slate-800/80 space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-4">
          <div className="space-y-1">
            <div className="flex items-center space-x-2.5">
              <span className="font-mono text-base font-extrabold text-indigo-400">{ticket.ticket_number}</span>
              <PriorityBadge priority={ticket.priority} />
              <StatusBadge status={ticket.status} />
            </div>
            <h1 className="text-xl font-extrabold text-slate-100">{ticket.title}</h1>
          </div>

          <div className="text-right text-xs text-slate-400 space-y-1">
            <div>Submitted: <span className="text-slate-200 font-semibold">{formatDate(ticket.created_at)}</span></div>
            <div>Category: <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 font-medium border border-indigo-500/20">{ticket.category || 'General'}</span></div>
          </div>
        </div>

        {/* Lifecycle Timeline */}
        <TicketTimeline status={ticket.status} />
      </div>

      {/* Main Split Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Issue Context & Discussion (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          {/* User Issue Description */}
          <div className="glass-card p-5 rounded-2xl space-y-3">
            <h3 className="font-bold text-slate-100 text-sm border-b border-slate-800 pb-2">Submitted Technical Problem</h3>
            <p className="text-xs text-slate-300 leading-relaxed whitespace-pre-wrap">
              {ticket.description}
            </p>
          </div>

          {/* AI Diagnostic Summary & Recommendations (if analyzed) */}
          {aiData && (
            <>
              <RecommendationCard 
                recommendation={aiData.recommendation}
                likelyCause={aiData.analysis?.likely_cause}
              />
            </>
          )}

          {/* Engineer Approval Decision Drawer */}
          {isEngineerOrAdmin && (
            <ApprovalPanel 
              onSubmitDecision={handleApprovalDecision}
              loading={approving}
            />
          )}

          {/* Discussion Thread */}
          <CommentSection 
            comments={comments} 
            onAddComment={handleAddComment} 
          />
        </div>

        {/* Right Column: AI Assistant Dock & RAG Evidence (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {aiData ? (
            <>
              <AIAnalysisCard analysis={aiData.analysis} />
              <EvidenceCard 
                tickets={evidence.tickets} 
                kbArticles={evidence.knowledge_articles} 
              />
            </>
          ) : (
            <div className="glass-card p-8 rounded-2xl text-center space-y-4 border border-indigo-500/20">
              <Bot className="w-12 h-12 text-indigo-400 mx-auto animate-bounce" />
              <h3 className="font-bold text-slate-200 text-sm">AI Analysis Not Triggered Yet</h3>
              <p className="text-xs text-slate-400">
                Click below to launch the Groq LLM + FAISS vector RAG pipeline to diagnose this ticket.
              </p>
              <button
                onClick={handleRunAnalysis}
                disabled={analyzing}
                className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{analyzing ? 'Analyzing...' : 'Run AI Analysis & Search RAG'}</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
