import React from 'react';
import { Code, Copy } from 'lucide-react';
import { Diagram } from '../types';

interface CodeViewerProps {
    currentDiagram: Diagram | null;
    showCode: boolean;
    onToggleCode: () => void;
    onCopyCode: () => void;
}

export const CodeViewer: React.FC<CodeViewerProps> = ({
    currentDiagram,
    showCode,
    onToggleCode,
    onCopyCode
}) => {
    if (!currentDiagram) return null;

    return (
        <div className="p-4 border-t border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 transition-colors">
            <button
                onClick={onToggleCode}
                className="flex items-center justify-between w-full px-3 py-2.5 text-xs font-bold text-slate-500 dark:text-slate-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all active:scale-95"
            >
                <span className="flex items-center gap-2">
                    <Code size={16} />
                    {showCode ? 'HIDE SOURCE CODE' : 'SHOW SOURCE CODE'}
                </span>
                {showCode && <span className="text-[10px] font-black text-slate-300 dark:text-slate-600 tracking-widest uppercase">Mermaid.js</span>}
            </button>

            {showCode && (
                <div className="mt-3 relative animate-in zoom-in-95 duration-200">
                    <pre className="text-[11px] bg-slate-900 dark:bg-black text-slate-300 p-4 rounded-xl overflow-x-auto font-mono h-32 border border-slate-800 shadow-inner">
                        {currentDiagram.code}
                    </pre>
                    <button
                        onClick={onCopyCode}
                        className="absolute top-3 right-3 p-2 text-slate-500 hover:text-white bg-white/5 dark:bg-white/10 hover:bg-indigo-600 rounded-lg transition-all active:scale-90"
                        title="Copy Code"
                    >
                        <Copy size={14} />
                    </button>
                </div>
            )}
        </div>
    );
};
