import React from 'react';
import { ZoomIn, ZoomOut, Download } from 'lucide-react';

interface DiagramToolbarProps {
    scale: number;
    onZoomIn: () => void;
    onZoomOut: () => void;
    onDownload: () => void;
}

export const DiagramToolbar: React.FC<DiagramToolbarProps> = ({
    scale,
    onZoomIn,
    onZoomOut,
    onDownload
}) => {
    return (
        <div className="flex items-center gap-2 bg-white/90 dark:bg-slate-900/90 backdrop-blur border border-slate-200 dark:border-slate-800 p-1.5 rounded-xl shadow-lg transition-colors">
            <button
                onClick={onZoomOut}
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all active:scale-90"
                title="Zoom Out"
            >
                <ZoomOut size={18} />
            </button>
            <span className="text-[10px] font-black font-mono text-slate-500 dark:text-slate-400 w-12 text-center uppercase tracking-tighter">
                {Math.round(scale * 100)}%
            </span>
            <button
                onClick={onZoomIn}
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all active:scale-90"
                title="Zoom In"
            >
                <ZoomIn size={18} />
            </button>
            <div className="w-px h-4 bg-slate-200 dark:bg-slate-800 mx-1" />
            <button
                onClick={onDownload}
                className="p-2 text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-lg transition-all active:scale-90"
                title="Download SVG"
            >
                <Download size={18} />
            </button>
        </div>
    );
};
