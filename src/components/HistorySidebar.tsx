import React from 'react';
import { Diagram } from '../types';
import { Clock, MessageSquare, Trash2, X, Download, Upload } from 'lucide-react';

interface HistorySidebarProps {
  history: Diagram[];
  currentId: string | null;
  onSelect: (diagram: Diagram) => void;
  onDelete: (id: string, e: React.MouseEvent) => void;
  onExport: () => void;
  onImport: () => void;
  isOpen: boolean;
  onClose?: () => void;
}

export const HistorySidebar: React.FC<HistorySidebarProps> = ({
  history,
  currentId,
  onSelect,
  onDelete,
  onExport,
  onImport,
  isOpen,
  onClose
}) => {
  if (!isOpen) return null;

  return (
    <div className="w-[280px] sm:w-80 h-full bg-white dark:bg-slate-900 border-r border-slate-100 dark:border-slate-800 flex flex-col shrink-0 shadow-2xl lg:shadow-none transition-colors">
      <div className="p-5 border-b border-slate-50 dark:border-slate-800 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h2 className="text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.2em] flex items-center gap-2">
            <Clock size={16} className="text-indigo-500" /> History
          </h2>
          {onClose && (
            <button
              onClick={onClose}
              className="lg:hidden p-2 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-400 dark:text-slate-500 transition-colors"
            >
              <X size={20} />
            </button>
          )}
        </div>

        <div className="flex gap-2">
          <button
            onClick={onExport}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-100 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-800 rounded-xl text-xs font-bold transition-all"
            title="Export history as JSON"
          >
            <Download size={14} /> Export
          </button>
          <button
            onClick={onImport}
            className="flex-1 flex items-center justify-center gap-2 px-3 py-2 bg-slate-50 dark:bg-slate-800 hover:bg-indigo-50 dark:hover:bg-indigo-900/30 text-slate-600 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 border border-slate-100 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-800 rounded-xl text-xs font-bold transition-all"
            title="Import history from JSON"
          >
            <Upload size={14} /> Import
          </button>
        </div>
      </div>

      <div className="flex-1 overflow-y-auto custom-scrollbar">
        {history.length === 0 ? (
          <div className="p-10 text-center text-slate-400 dark:text-slate-600">
            <div className="w-16 h-16 bg-slate-50 dark:bg-slate-800 rounded-2xl flex items-center justify-center mx-auto mb-4 border border-slate-100/50 dark:border-slate-700/50">
              <MessageSquare size={32} className="opacity-20" />
            </div>
            <p className="text-sm font-bold text-slate-900 dark:text-slate-200">No diagrams yet</p>
            <p className="text-xs mt-1 font-medium opacity-60">Architect your first system to see history here.</p>
          </div>
        ) : (
          <ul className="divide-y divide-slate-50 dark:divide-slate-800">
            {history.map((diagram) => (
              <li key={diagram.id}>
                <button
                  onClick={() => onSelect(diagram)}
                  className={`w-full text-left p-5 hover:bg-slate-50/80 dark:hover:bg-slate-800/50 transition-all group relative flex items-start gap-4 ${currentId === diagram.id ? 'bg-indigo-50/40 dark:bg-indigo-900/10' : ''
                    }`}
                >
                  <div className={`mt-0.5 rounded-xl p-2.5 font-black text-[10px] transition-all ${currentId === diagram.id
                    ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-100 dark:shadow-none'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-transparent dark:border-slate-700'
                    }`}>
                    {diagram.code.includes('sequenceDiagram') ? 'SQ' :
                      diagram.code.includes('classDiagram') ? 'CL' :
                        diagram.code.includes('erDiagram') ? 'ER' : 'GR'}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className={`text-sm font-bold truncate tracking-tight transition-colors ${currentId === diagram.id ? 'text-indigo-900 dark:text-indigo-100' : 'text-slate-700 dark:text-slate-300'
                      }`}>
                      {diagram.title}
                    </h3>
                    <div className="flex items-center gap-2 mt-1">
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        {new Date(diagram.timestamp).toLocaleDateString()}
                      </p>
                      <span className="w-1 h-1 rounded-full bg-slate-300 dark:bg-slate-700" />
                      <p className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                        {diagram.code.length} chars
                      </p>
                    </div>
                  </div>
                  <div
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(diagram.id, e);
                    }}
                    className="opacity-0 group-hover:opacity-100 p-2 text-slate-300 dark:text-slate-600 hover:text-red-500 dark:hover:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/30 rounded-xl transition-all"
                  >
                    <Trash2 size={16} />
                  </div>
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
};