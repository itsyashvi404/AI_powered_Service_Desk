import React from 'react';
import { AlertCircle } from 'lucide-react';

export default function ErrorMessage({ title = "An error occurred", message }) {
  if (!message) return null;
  return (
    <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-300 text-xs flex items-start space-x-3">
      <AlertCircle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
      <div>
        <h4 className="font-bold text-red-200 mb-0.5">{title}</h4>
        <p>{message}</p>
      </div>
    </div>
  );
}
