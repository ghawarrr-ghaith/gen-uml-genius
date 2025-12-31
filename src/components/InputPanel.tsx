import React from 'react';
import { Send, Plus, Code, Sparkles, Terminal } from 'lucide-react';
import { DiagramType, InputMode } from '../types';

const SAMPLE_PROMPTS = [
    "Sequence diagram for a user login system with 2FA",
    "Class diagram for an E-commerce order processing system",
    "Flowchart for a pizza ordering decision process",
    "State diagram for a traffic light controller"
];

interface InputPanelProps {
    prompt: string;
    setPrompt: (value: string) => void;
    selectedType: DiagramType;
    setSelectedType: (type: DiagramType) => void;
    isLoading: boolean;
    onGenerate: () => void;
    historyLength: number;
    inputMode: InputMode;
    setInputMode: (mode: InputMode) => void;
    isDarkMode: boolean;
}

export const InputPanel: React.FC<InputPanelProps> = ({
    prompt,
    setPrompt,
    selectedType,
    setSelectedType,
    isLoading,
    onGenerate,
    historyLength,
    inputMode,
    setInputMode,
    isDarkMode
}) => {
    return (
        <div className="p-4 sm:p-5 flex-1 flex flex-col overflow-y-auto bg-white dark:bg-slate-900 transition-colors">
            {/* Mode Switcher */}
            <div className="flex p-1 bg-slate-100 dark:bg-slate-800 rounded-xl mb-6 border border-slate-200/50 dark:border-slate-700/50">
                <button
                    onClick={() => setInputMode('ai')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-lg transition-all ${inputMode === 'ai'
                            ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                        }`}
                >
                    <Sparkles size={14} /> AI Designer
                </button>
                <button
                    onClick={() => setInputMode('manual')}
                    className={`flex-1 flex items-center justify-center gap-2 py-2.5 text-xs font-bold rounded-lg transition-all ${inputMode === 'manual'
                            ? 'bg-white dark:bg-slate-700 text-indigo-600 dark:text-indigo-400 shadow-sm'
                            : 'text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300'
                        }`}
                >
                    <Terminal size={14} /> Manual Code
                </button>
            </div>

            {inputMode === 'ai' && (
                <div className="mb-6 animate-in fade-in slide-in-from-top-2 duration-300">
                    <label className="block text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.1em] mb-3">
                        Diagram Type
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                        {Object.entries(DiagramType).map(([key, value]) => (
                            <button
                                key={key}
                                onClick={() => setSelectedType(value)}
                                className={`px-3 py-2 text-[11px] font-bold rounded-lg border transition-all ${selectedType === value
                                    ? 'bg-indigo-600 text-white border-indigo-600 shadow-lg shadow-indigo-100 dark:shadow-none'
                                    : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 border-slate-200 dark:border-slate-700 hover:border-indigo-200 dark:hover:border-indigo-900'
                                    }`}
                            >
                                {key}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <div className="mb-2 flex-1 flex flex-col">
                <label className="block text-xs font-black text-slate-400 dark:text-slate-500 uppercase tracking-[0.1em] mb-3">
                    {inputMode === 'ai' ? 'Description' : 'Mermaid Code'}
                </label>
                <textarea
                    value={prompt}
                    onChange={(e) => setPrompt(e.target.value)}
                    placeholder={inputMode === 'ai'
                        ? "Describe your system here... e.g. 'A sequence diagram for ATM cash withdrawal'"
                        : "Enter Mermaid code... e.g. 'graph TD; A-->B;'"
                    }
                    className="w-full flex-1 min-h-[160px] p-4 rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800/50 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500 outline-none resize-none text-sm font-mono text-slate-700 dark:text-slate-200 shadow-sm transition-colors"
                />
            </div>

            {/* Sample Prompts */}
            {inputMode === 'ai' && historyLength === 0 && !prompt && (
                <div className="mb-6 mt-4">
                    <p className="text-[10px] font-black text-slate-300 dark:text-slate-600 uppercase tracking-widest mb-3 text-center">Inspiration</p>
                    <div className="flex flex-wrap gap-2 justify-center">
                        {SAMPLE_PROMPTS.map((p, i) => (
                            <button
                                key={i}
                                onClick={() => setPrompt(p)}
                                className="text-[10px] font-bold bg-slate-50 dark:bg-slate-800/50 border border-slate-200 dark:border-slate-700 px-3 py-1.5 rounded-full text-slate-500 dark:text-slate-400 hover:text-indigo-600 dark:hover:text-indigo-400 hover:border-indigo-200 dark:hover:border-indigo-900 transition-colors"
                            >
                                {p}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            <button
                onClick={onGenerate}
                disabled={isLoading || !prompt.trim()}
                className="w-full mt-6 bg-indigo-600 text-white py-4 rounded-2xl font-black text-sm shadow-xl shadow-indigo-100 dark:shadow-none hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 group active:scale-[0.98]"
            >
                {isLoading ? (
                    <span className="flex items-center gap-2">
                        <span className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        Generating...
                    </span>
                ) : (
                    <>
                        {inputMode === 'ai' ? <Sparkles size={18} /> : <Code size={18} />}
                        {inputMode === 'ai' ? 'GENERATE DIAGRAM' : 'RENDER DIAGRAM'}
                    </>
                )}
            </button>
        </div>
    );
};
