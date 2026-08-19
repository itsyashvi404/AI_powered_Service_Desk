import React, { useState, useEffect } from 'react';
import { knowledgeAPI } from '../api/client';
import { useAuth } from '../context/AuthContext';
import KnowledgeArticleCard from '../components/KnowledgeArticleCard';
import LoadingState from '../components/LoadingState';
import ErrorMessage from '../components/ErrorMessage';
import { CATEGORIES } from '../utils/constants';
import { 
  BookOpen, 
  Search, 
  Plus, 
  RefreshCw, 
  FileText, 
  X, 
  Save 
} from 'lucide-react';

export default function KnowledgeBase() {
  const { role } = useAuth();
  const [articles, setArticles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reindexing, setReindexing] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('');
  
  // Modal state for create/edit
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formTitle, setFormTitle] = useState('');
  const [formContent, setFormContent] = useState('');
  const [formCategory, setFormCategory] = useState('Network & VPN');
  const [formService, setFormService] = useState('VPN');

  const isEngineerOrAdmin = role === 'SUPPORT_ENGINEER' || role === 'ADMIN';

  const fetchArticles = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await knowledgeAPI.list({ category: selectedCategory || undefined });
      setArticles(res.data);
    } catch (err) {
      setError('Failed to load Knowledge Base articles.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, [selectedCategory]);

  const handleReindex = async () => {
    setReindexing(true);
    setMessage('');
    setError('');
    try {
      const res = await knowledgeAPI.reindex();
      setMessage(res.data.message);
      await fetchArticles();
    } catch (err) {
      setError('Vector store re-indexing failed.');
    } finally {
      setReindexing(false);
    }
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormTitle('');
    setFormContent('');
    setFormCategory('Network & VPN');
    setFormService('VPN');
    setShowModal(true);
  };

  const openEditModal = (article) => {
    setEditingId(article.id);
    setFormTitle(article.title);
    setFormContent(article.content);
    setFormCategory(article.category);
    setFormService(article.service);
    setShowModal(true);
  };

  const handleSaveArticle = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (editingId) {
        await knowledgeAPI.update(editingId, {
          title: formTitle,
          content: formContent,
          category: formCategory,
          service: formService
        });
        setMessage('Article updated and FAISS vector index refreshed.');
      } else {
        await knowledgeAPI.create({
          title: formTitle,
          content: formContent,
          category: formCategory,
          service: formService
        });
        setMessage('Article created and indexed into FAISS vector store.');
      }
      setShowModal(false);
      await fetchArticles();
    } catch (err) {
      setError('Failed to save article.');
    }
  };

  const filteredArticles = articles.filter(a => 
    a.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
    a.service.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-2xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h1 className="text-xl font-extrabold text-slate-100">Internal Knowledge Base Hub</h1>
            <p className="text-xs text-slate-400">Curated technical support documentation & RAG vector knowledge base</p>
          </div>
        </div>

        {isEngineerOrAdmin && (
          <div className="flex items-center space-x-3">
            <button
              onClick={handleReindex}
              disabled={reindexing}
              className="px-3.5 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 text-xs font-semibold border border-slate-800 flex items-center space-x-2 transition-all disabled:opacity-50"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${reindexing ? 'animate-spin' : ''}`} />
              <span>{reindexing ? 'Re-Indexing Vectors...' : '⚡ Re-Index Vector Store'}</span>
            </button>

            <button
              onClick={openCreateModal}
              className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center space-x-1.5"
            >
              <Plus className="w-4 h-4" />
              <span>Add Article</span>
            </button>
          </div>
        )}
      </div>

      <ErrorMessage message={error} />

      {message && (
        <div className="p-3.5 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-emerald-300 text-xs font-semibold">
          {message}
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
        <div className="flex space-x-2 overflow-x-auto w-full sm:w-auto">
          <button
            onClick={() => setSelectedCategory('')}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
              selectedCategory === '' ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
            }`}
          >
            All Categories
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat ? 'bg-indigo-600 text-white' : 'bg-slate-900 text-slate-400 hover:text-slate-200'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search KB articles..."
            className="w-full pl-9 pr-3 py-2 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
          />
        </div>
      </div>

      {/* Article Grid */}
      {loading ? (
        <LoadingState message="Fetching knowledge base articles..." />
      ) : filteredArticles.length === 0 ? (
        <div className="glass-panel p-12 rounded-3xl text-center space-y-3">
          <BookOpen className="w-12 h-12 text-slate-600 mx-auto" />
          <h3 className="text-base font-bold text-slate-300">No Articles Found</h3>
          <p className="text-xs text-slate-500">No knowledge base articles match your query.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredArticles.map((article) => (
            <KnowledgeArticleCard
              key={article.id}
              article={article}
              onClick={() => isEngineerOrAdmin && openEditModal(article)}
            />
          ))}
        </div>
      )}

      {/* Create / Edit Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-lg glass-panel p-6 rounded-3xl border border-indigo-500/30 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-indigo-400" />
                <h3 className="font-bold text-slate-100 text-sm">
                  {editingId ? 'Edit Knowledge Article' : 'Create New Knowledge Article'}
                </h3>
              </div>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-slate-200">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveArticle} className="space-y-4 text-xs">
              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Article Title *</label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={(e) => setFormTitle(e.target.value)}
                  placeholder="e.g. VPN Authentication Troubleshooting Guide"
                  required
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Category</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value)}
                    className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  >
                    {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="font-semibold text-slate-300">Service Name</label>
                  <input
                    type="text"
                    value={formService}
                    onChange={(e) => setFormService(e.target.value)}
                    placeholder="e.g. VPN"
                    required
                    className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="font-semibold text-slate-300">Article Content (Markdown Supported) *</label>
                <textarea
                  rows={6}
                  value={formContent}
                  onChange={(e) => setFormContent(e.target.value)}
                  placeholder="Provide symptoms, detailed troubleshooting steps, and resolution notes..."
                  required
                  className="w-full p-3 bg-slate-900 border border-slate-800 rounded-xl text-xs text-slate-100 focus:ring-2 focus:ring-indigo-500 focus:outline-none"
                />
              </div>

              <div className="flex items-center justify-end space-x-3 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-900 text-slate-300 border border-slate-800"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold transition-all shadow-lg shadow-indigo-600/30 flex items-center space-x-1.5"
                >
                  <Save className="w-4 h-4" />
                  <span>Save & Index Vector</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
