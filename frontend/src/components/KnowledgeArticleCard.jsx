import React from 'react';
import { FileText, Tag, ArrowRight, CheckCircle2 } from 'lucide-react';
import { formatDate } from '../utils/formatters';

export default function KnowledgeArticleCard({ article, onClick }) {
  return (
    <div 
      onClick={onClick}
      className="glass-card p-5 rounded-2xl cursor-pointer transition-all duration-200 hover:-translate-y-1 hover:border-indigo-500/40 group space-y-3"
    >
      <div className="flex items-start justify-between">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 rounded-xl bg-indigo-500/10 text-indigo-400 flex items-center justify-center border border-indigo-500/20">
            <FileText className="w-4 h-4" />
          </div>
          <div>
            <h3 className="font-bold text-slate-100 group-hover:text-indigo-300 transition-colors text-sm line-clamp-1">
              {article.title}
            </h3>
            <span className="text-xs text-slate-400">{article.service}</span>
          </div>
        </div>
        <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-indigo-400 group-hover:translate-x-1 transition-all" />
      </div>

      <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed bg-slate-900/40 p-3 rounded-xl border border-slate-800">
        {article.content}
      </p>

      <div className="flex items-center justify-between pt-2 border-t border-slate-800 text-[11px] text-slate-500">
        <span className="px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-300 font-medium border border-indigo-500/20">
          {article.category}
        </span>
        <span>Updated: {formatDate(article.updated_at)}</span>
      </div>
    </div>
  );
}
