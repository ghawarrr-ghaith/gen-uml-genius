import React, { useEffect, useRef, useState, useCallback } from 'react';
import mermaid from 'mermaid';
import { AlertCircle, Loader2 } from 'lucide-react';

interface MermaidRendererProps {
  code: string;
  scale: number;
  isDarkMode: boolean;
}

// Default light theme variables
const lightTheme = {
  primaryColor: '#e0e7ff',
  primaryTextColor: '#1e1b4b',
  primaryBorderColor: '#6366f1',
  lineColor: '#64748b',
  secondaryColor: '#f8fafc',
  tertiaryColor: '#ffffff',
  mainBkg: '#eef2ff',
  nodeBorder: '#6366f1',
  clusterBkg: '#f8fafc',
  clusterBorder: '#cbd5e1',
  defaultLinkColor: '#475569',
  fontFamily: 'Inter, sans-serif',
  fontSize: '14px',
  textColor: '#1e293b',
};

// Dark theme variables
const darkTheme = {
  primaryColor: '#312e81',
  primaryTextColor: '#e0e7ff',
  primaryBorderColor: '#818cf8',
  lineColor: '#94a3b8',
  secondaryColor: '#0f172a',
  tertiaryColor: '#1e293b',
  mainBkg: '#1e1b4b',
  nodeBorder: '#818cf8',
  clusterBkg: '#0f172a',
  clusterBorder: '#334155',
  defaultLinkColor: '#94a3b8',
  fontFamily: 'Inter, sans-serif',
  fontSize: '14px',
  textColor: '#f1f5f9',
};

export const MermaidRenderer: React.FC<MermaidRendererProps> = ({ code, scale, isDarkMode }) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const [svgContent, setSvgContent] = useState<string>('');
  const [error, setError] = useState<string | null>(null);
  const [rendering, setRendering] = useState(false);

  useEffect(() => {
    mermaid.initialize({
      startOnLoad: false,
      theme: isDarkMode ? 'dark' : 'base',
      themeVariables: isDarkMode ? darkTheme : lightTheme,
      securityLevel: 'loose',
      fontFamily: 'Inter, sans-serif',
      flowchart: { curve: 'monotoneX', padding: 20 },
      sequence: { useMaxWidth: true }
    });
  }, [isDarkMode]);

  const renderDiagram = useCallback(async () => {
    if (!code || !containerRef.current) return;
    setRendering(true);
    setError(null);

    try {
      const id = `mermaid-${Math.random().toString(36).substr(2, 9)}`;
      try {
        await mermaid.parse(code);
      } catch (e) {
        throw new Error('Invalid Mermaid syntax generated. Please try refining your prompt.');
      }

      const { svg } = await mermaid.render(id, code);
      setSvgContent(svg);
    } catch (err: any) {
      console.error('Mermaid Render Error:', err);
      setError(err.message || 'Failed to render diagram');
      setSvgContent('');
    } finally {
      setRendering(false);
    }
  }, [code]);

  useEffect(() => {
    renderDiagram();
  }, [renderDiagram, isDarkMode]);

  if (error) {
    return (
      <div className="flex flex-col items-center justify-center h-full text-red-500 p-8 text-center bg-red-50 dark:bg-red-950/20 rounded-lg border border-red-100 dark:border-red-900/30 m-4">
        <AlertCircle size={48} className="mb-4" />
        <h3 className="text-lg font-semibold mb-2">Rendering Error</h3>
        <p className="text-sm opacity-80 max-w-md break-words">{error}</p>
        <pre className="mt-4 p-4 bg-white dark:bg-slate-900 rounded border border-red-200 dark:border-red-900/20 text-xs text-left w-full overflow-auto max-h-48 text-red-600 dark:text-red-400 font-mono">
          {code}
        </pre>
      </div>
    );
  }

  return (
    <div
      className="relative w-full h-full overflow-auto flex items-center justify-center p-4 sm:p-8 bg-slate-50 dark:bg-slate-950/20 transition-colors"
      style={{
        backgroundImage: `radial-gradient(${isDarkMode ? '#334155' : '#cbd5e1'} 1px, transparent 1px)`,
        backgroundSize: '24px 24px'
      }}
    >
      {rendering && (
        <div className="absolute inset-0 flex items-center justify-center bg-white/50 dark:bg-black/50 z-10 backdrop-blur-sm transition-all">
          <Loader2 className="animate-spin text-indigo-600" size={32} />
        </div>
      )}

      <div
        ref={containerRef}
        className="mermaid-wrapper transition-all duration-300 origin-center bg-white dark:bg-slate-900 shadow-xl dark:shadow-none shadow-slate-200/50 rounded-xl p-4 sm:p-8 min-w-[200px] min-h-[200px] border border-slate-100 dark:border-slate-800"
        style={{ transform: `scale(${scale})` }}
        dangerouslySetInnerHTML={{ __html: svgContent }}
      />
    </div>
  );
};