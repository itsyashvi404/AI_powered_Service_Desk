import React, { useState } from 'react';
import { MessageSquare, Send, User } from 'lucide-react';
import { formatRelativeTime } from '../utils/formatters';

export default function CommentSection({ comments = [], onAddComment }) {
  const [text, setText] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!text.trim()) return;
    setLoading(true);
    await onAddComment(text);
    setText('');
    setLoading(false);
  };

  return (
    <div className="glass-card p-5 rounded-2xl space-y-4">
      <div className="flex items-center space-x-2 border-b border-slate-800 pb-3">
        <MessageSquare className="w-5 h-5 text-indigo-400" />
        <h3 className="font-bold text-slate-100">Discussion Thread ({comments.length})</h3>
      </div>

      {/* Comment List */}
      <div className="space-y-3 max-h-80 overflow-y-auto pr-1">
        {comments.length === 0 ? (
          <p className="text-xs text-slate-500 py-4 text-center">No comments added yet.</p>
        ) : (
          comments.map((c) => (
            <div key={c.id} className="p-3 bg-slate-900/60 rounded-xl border border-slate-800 text-xs space-y-1.5">
              <div className="flex items-center justify-between text-slate-400">
                <div className="flex items-center space-x-2">
                  <div className="w-5 h-5 rounded-full bg-indigo-600/30 text-indigo-300 flex items-center justify-center font-bold text-[10px]">
                    <User className="w-3 h-3" />
                  </div>
                  <span className="font-semibold text-slate-200">{c.user?.name || `User #${c.user_id}`}</span>
                </div>
                <span>{formatRelativeTime(c.created_at)}</span>
              </div>
              <p className="text-slate-300 pl-7">{c.comment}</p>
            </div>
          ))
        )}
      </div>

      {/* New Comment Input */}
      <form onSubmit={handleSubmit} className="flex space-x-2 pt-2 border-t border-slate-800">
        <input
          type="text"
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Write a comment or internal note..."
          className="flex-1 p-2.5 rounded-xl bg-slate-900 border border-slate-800 text-slate-100 text-xs focus:ring-2 focus:ring-indigo-500 focus:outline-none"
        />
        <button
          type="submit"
          disabled={loading || !text.trim()}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs transition-all flex items-center space-x-1 disabled:opacity-50"
        >
          <Send className="w-3.5 h-3.5" />
          <span>Send</span>
        </button>
      </form>
    </div>
  );
}
