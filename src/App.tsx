import React, { useState, useEffect } from 'react';
import { Menu, Plus, Layout, Image as ImageIcon, X, Sun, Moon } from 'lucide-react';
import { generateMermaidCode } from './services/geminiService';
import { MermaidRenderer } from './components/MermaidRenderer';
import { HistorySidebar } from './components/HistorySidebar';
import { InputPanel } from './components/InputPanel';
import { DiagramToolbar } from './components/DiagramToolbar';
import { CodeViewer } from './components/CodeViewer';
import { Diagram, DiagramType, InputMode } from './types';
import { DEFAULT_HISTORY } from './constants';

function App() {
  const [prompt, setPrompt] = useState('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [scale, setScale] = useState(1);
  const [inputMode, setInputMode] = useState<InputMode>('ai');
  const [isDarkMode, setIsDarkMode] = useState(() => {
    const saved = localStorage.getItem('uml_theme');
    return saved ? saved === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
  });

  const [history, setHistory] = useState<Diagram[]>(() => {
    const saved = localStorage.getItem('uml_history');
    const parsed = saved ? JSON.parse(saved) : null;
    return (parsed && parsed.length > 0) ? parsed : DEFAULT_HISTORY;
  });

  const [currentDiagram, setCurrentDiagram] = useState<Diagram | null>(history[0] || null);
  const [showCode, setShowCode] = useState(false);
  const [selectedType, setSelectedType] = useState<DiagramType>(DiagramType.Auto);

  // Reference for hidden file input
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Sync history to local storage
  useEffect(() => {
    localStorage.setItem('uml_history', JSON.stringify(history));
  }, [history]);

  // Sync theme to local storage and document class
  useEffect(() => {
    localStorage.setItem('uml_theme', isDarkMode ? 'dark' : 'light');
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Handle desktop sidebar initial state
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsSidebarOpen(true);
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;

    if (inputMode === 'manual') {
      const newDiagram: Diagram = {
        id: crypto.randomUUID(),
        code: prompt,
        prompt: 'Manual Input',
        timestamp: Date.now(),
        title: prompt.split('\n')[0].slice(0, 40) || 'Manual Diagram'
      };
      setHistory(prev => [newDiagram, ...prev]);
      setCurrentDiagram(newDiagram);
      return;
    }

    setIsLoading(true);
    try {
      const code = await generateMermaidCode(prompt, selectedType);

      const newDiagram: Diagram = {
        id: crypto.randomUUID(),
        code,
        prompt,
        timestamp: Date.now(),
        title: prompt.slice(0, 40) + (prompt.length > 40 ? '...' : '')
      };

      setHistory(prev => [newDiagram, ...prev]);
      setCurrentDiagram(newDiagram);
    } catch (error) {
      alert('Failed to generate diagram. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newHistory = history.filter(h => h.id !== id);
    setHistory(newHistory);
    if (currentDiagram?.id === id) {
      setCurrentDiagram(newHistory[0] || null);
    }
  };

  const handleExportHistory = () => {
    const data = JSON.stringify(history, null, 2);
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `uml-genius-history-${new Date().toISOString().split('T')[0]}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleImportHistory = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported)) {
          // Merge history, avoiding duplicates by ID
          setHistory(prev => {
            const existingIds = new Set(prev.map(h => h.id));
            const newItems = imported.filter(h => h.id && h.code && !existingIds.has(h.id));
            return [...newItems, ...prev];
          });
          alert(`Successfully imported ${imported.length} diagrams.`);
        } else {
          alert('Invalid history file format.');
        }
      } catch (err) {
        alert('Failed to parse history file.');
      }
    };
    reader.readAsText(file);
    // Reset input
    e.target.value = '';
  };

  const handleDownloadSVG = () => {
    const svgElement = document.querySelector('.mermaid-wrapper svg');
    if (!svgElement) return;

    // Clone the element to modify it without affecting the UI
    const clonedSvg = svgElement.cloneNode(true) as SVGSVGElement;
    clonedSvg.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    clonedSvg.setAttribute('xmlns:xlink', 'http://www.w3.org/1999/xlink');

    const svgData = new XMLSerializer().serializeToString(clonedSvg);
    const svgWithDeclaration = `<?xml version="1.0" encoding="UTF-8" standalone="no"?>\n${svgData}`;

    const blob = new Blob([svgWithDeclaration], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(blob);

    const filename = currentDiagram?.title
      ? currentDiagram.title.toLowerCase().replace(/[^a-z0-9]/g, '-').replace(/-+/g, '-').replace(/^-|-$/g, '')
      : 'diagram';

    const link = document.createElement('a');
    link.href = url;
    link.download = `${filename || 'diagram'}.svg`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleCopyCode = () => {
    if (currentDiagram) {
      navigator.clipboard.writeText(currentDiagram.code);
    }
  };

  const handleNew = () => {
    setCurrentDiagram(null);
    setPrompt('');
    setShowCode(false);
    if (window.innerWidth < 1024) setIsSidebarOpen(false);
  };

  return (
    <div className={`flex h-screen w-full overflow-hidden font-sans transition-colors duration-300 ${isDarkMode ? 'dark bg-slate-950' : 'bg-slate-50'}`}>
      {/* Sidebar Overlay (Mobile only) */}
      {isSidebarOpen && (
        <div
          className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-40 lg:hidden transition-opacity duration-300"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed lg:relative z-50 lg:z-10 h-full transition-transform duration-300 transform ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}>
        <HistorySidebar
          history={history}
          currentId={currentDiagram?.id || null}
          isDarkMode={isDarkMode}
          onSelect={(d) => {
            setCurrentDiagram(d);
            setPrompt(d.prompt === 'Manual Input' ? d.code : d.prompt);
            setInputMode(d.prompt === 'Manual Input' ? 'manual' : 'ai');
            if (window.innerWidth < 1024) setIsSidebarOpen(false);
          }}
          onDelete={handleDelete}
          onExport={handleExportHistory}
          onImport={() => fileInputRef.current?.click()}
          isOpen={true}
          onClose={() => setIsSidebarOpen(false)}
        />
        <input
          type="file"
          ref={fileInputRef}
          onChange={handleImportHistory}
          accept=".json"
          className="hidden"
        />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col h-full min-w-0 bg-white dark:bg-slate-900 transition-colors duration-300">

        {/* Header */}
        <header className="h-16 border-b border-slate-100 dark:border-slate-800 flex items-center justify-between px-4 sm:px-6 bg-white dark:bg-slate-900 shrink-0 z-30 transition-colors">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className="p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-500 dark:text-slate-400 transition-colors lg:hidden"
            >
              <Menu size={22} />
            </button>
            <div className="flex items-center gap-2.5">
              <div className="bg-indigo-600 p-2 rounded-lg text-white">
                <Layout size={20} />
              </div>
              <h1 className="text-xl font-black tracking-tight text-slate-900 dark:text-white hidden xs:block">
                UML<span className="text-indigo-600">GENIUS</span>
              </h1>
            </div>
          </div>
          <div className="flex items-center gap-2 sm:gap-4">
            <button
              onClick={() => setIsDarkMode(!isDarkMode)}
              className="p-2.5 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl text-slate-500 dark:text-slate-400 transition-all active:scale-90"
              title={isDarkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            >
              {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
            </button>
            <button
              onClick={handleNew}
              className="flex items-center gap-2 px-4 py-2 text-sm font-bold text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800 rounded-xl transition-all active:scale-95 border border-transparent dark:border-slate-700"
            >
              <Plus size={18} /> <span className="hidden sm:inline">New Diagram</span>
            </button>
          </div>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden relative">

          {/* Input Panel */}
          <div className="lg:w-[420px] w-full flex flex-col border-r border-slate-100 dark:border-slate-800 bg-white dark:bg-slate-900 shrink-0 z-20 shadow-xl lg:shadow-none overflow-y-auto lg:overflow-visible transition-colors">
            <div className="flex-1">
              <InputPanel
                prompt={prompt}
                setPrompt={setPrompt}
                selectedType={selectedType}
                setSelectedType={setSelectedType}
                isLoading={isLoading}
                onGenerate={handleGenerate}
                historyLength={history.length}
                inputMode={inputMode}
                isDarkMode={isDarkMode}
                setInputMode={setInputMode}
              />
            </div>
            <div className="hidden lg:block border-t border-slate-50 dark:border-slate-800">
              <CodeViewer
                currentDiagram={currentDiagram}
                showCode={showCode}
                onToggleCode={() => setShowCode(!showCode)}
                onCopyCode={handleCopyCode}
              />
            </div>
          </div>

          {/* Diagram Canvas */}
          <div className="flex-1 relative overflow-hidden flex flex-col min-h-[300px] lg:min-h-0 bg-slate-50/50 dark:bg-slate-950/20 transition-colors">
            {/* Toolbar */}
            <div className="absolute top-4 right-4 z-30">
              <DiagramToolbar
                scale={scale}
                onZoomIn={() => setScale(Math.min(3, scale + 0.1))}
                onZoomOut={() => setScale(Math.max(0.5, scale - 0.1))}
                onDownload={handleDownloadSVG}
              />
            </div>

            {currentDiagram ? (
              <div className="flex-1 relative">
                <MermaidRenderer
                  code={currentDiagram.code}
                  scale={scale}
                  isDarkMode={isDarkMode}
                />
                {/* Mobile Code Toggle */}
                <div className="lg:hidden absolute bottom-4 left-4 right-4 z-30">
                  <button
                    onClick={() => setShowCode(!showCode)}
                    className="w-full bg-white/80 dark:bg-slate-800/80 backdrop-blur-md border border-white/20 dark:border-slate-700 py-3 rounded-2xl font-bold text-slate-700 dark:text-slate-200 shadow-lg"
                  >
                    {showCode ? 'Close Syntax Preview' : 'View Mermaid Syntax'}
                  </button>
                </div>
                {showCode && (
                  <div className="lg:hidden fixed inset-x-0 bottom-0 z-[60] p-4 animate-in slide-in-from-bottom duration-300">
                    <div className="bg-slate-900 dark:bg-black text-white rounded-3xl p-6 shadow-2xl ring-1 ring-white/10">
                      <div className="flex justify-between items-center mb-4">
                        <h4 className="font-bold text-sm uppercase tracking-widest text-slate-400">Mermaid Code</h4>
                        <button onClick={() => setShowCode(false)} className="p-1 hover:bg-white/10 rounded-lg">
                          <X size={20} />
                        </button>
                      </div>
                      <pre className="text-xs font-mono bg-black/40 p-4 rounded-xl overflow-x-auto max-h-[300px]">
                        {currentDiagram.code}
                      </pre>
                      <button
                        onClick={handleCopyCode}
                        className="w-full mt-4 bg-white text-slate-900 py-3 rounded-xl font-bold text-sm active:scale-95 transition-all"
                      >
                        Copy Code
                      </button>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 p-8 text-center"
                style={{
                  backgroundImage: `radial-gradient(${isDarkMode ? '#334155' : '#cbd5e1'} 1px, transparent 1px)`,
                  backgroundSize: '24px 24px'
                }}
              >
                <div className="w-24 h-24 bg-white dark:bg-slate-800 border border-slate-100 dark:border-slate-700 rounded-3xl flex items-center justify-center mb-6 shadow-xl shadow-slate-200/50 dark:shadow-none">
                  <ImageIcon size={40} className="text-slate-200 dark:text-slate-600" />
                </div>
                <h3 className="text-xl font-black text-slate-900 dark:text-white mb-2 tracking-tight">Ready to architect?</h3>
                <p className="max-w-xs mx-auto text-sm font-medium text-slate-500 dark:text-slate-400 leading-relaxed">
                  Describe your system or paste your code to watch your architectural vision come to life.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default App;