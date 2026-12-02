import React, { useState } from 'react';
import { Copy, Check, Sparkles, FileCode, BookOpen } from 'lucide-react';
import { mockSampleCodeSnippet, mockGeneratedDocPreview } from '../../data/mockData';
import { cn } from '../../utils/cn';

export const CodePreviewEditor: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'code' | 'docs'>('code');
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    const textToCopy = activeTab === 'code' ? mockSampleCodeSnippet : mockGeneratedDocPreview;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-slate-700/80 bg-slate-950 shadow-2xl text-left">
      {/* Editor Header Bar */}
      <div className="flex items-center justify-between px-4 py-3 bg-slate-900/90 border-b border-slate-800">
        {/* Window controls */}
        <div className="flex items-center gap-2">
          <div className="w-3 h-3 rounded-full bg-rose-500/80" />
          <div className="w-3 h-3 rounded-full bg-amber-500/80" />
          <div className="w-3 h-3 rounded-full bg-emerald-500/80" />
          <span className="ml-2 font-mono text-xs text-slate-400 font-medium">CodeDocs AI Studio</span>
        </div>

        {/* Tab switcher */}
        <div className="flex items-center gap-1 bg-slate-950/80 p-1 rounded-lg border border-slate-800">
          <button
            type="button"
            onClick={() => setActiveTab('code')}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-all',
              activeTab === 'code'
                ? 'bg-brand-blue-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            <FileCode className="w-3.5 h-3.5" />
            <span>authMiddleware.ts</span>
          </button>
          <button
            type="button"
            onClick={() => setActiveTab('docs')}
            className={cn(
              'flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-mono font-medium transition-all',
              activeTab === 'docs'
                ? 'bg-brand-violet-600 text-white shadow-xs'
                : 'text-slate-400 hover:text-slate-200'
            )}
          >
            <BookOpen className="w-3.5 h-3.5" />
            <Sparkles className="w-3 h-3 text-amber-300" />
            <span>AI_Documentation.md</span>
          </button>
        </div>

        {/* Copy button */}
        <button
          type="button"
          onClick={handleCopy}
          className="flex items-center gap-1 px-2.5 py-1 rounded-md text-xs text-slate-400 hover:text-white bg-slate-800/80 hover:bg-slate-800 border border-slate-700/60 transition-colors"
          title="Copy content"
        >
          {copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
          <span>{copied ? 'Copied' : 'Copy'}</span>
        </button>
      </div>

      {/* Editor Body */}
      <div className="p-4 sm:p-5 font-mono text-xs leading-relaxed max-h-[420px] overflow-y-auto bg-slate-950 text-slate-300">
        {activeTab === 'code' ? (
          <div className="space-y-1">
            <div className="text-slate-500 select-none pb-2">// Source code input ready for automated documentation parsing</div>
            <pre className="font-mono text-xs text-slate-200 overflow-x-auto whitespace-pre font-normal">
              {mockSampleCodeSnippet}
            </pre>
          </div>
        ) : (
          <div className="space-y-3">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[11px] font-sans font-semibold">
              <Sparkles className="w-3.5 h-3.5" /> Generated with CodeDocs AI v2.4 (Tokens: 1,420 • 98.4% Confidence)
            </div>
            <div className="font-sans text-sm text-slate-200 space-y-3 pt-2">
              <div className="text-base font-bold text-white flex items-center gap-2">
                <span>📘 Technical Specification: authenticateToken</span>
              </div>
              <p className="text-slate-300 text-xs leading-relaxed">
                <strong className="text-white">Overview:</strong> Validates client bearer authentication tokens using asynchronous Redis session verification and JWT signature validation.
              </p>
              <div className="rounded-lg border border-slate-800 bg-slate-900/60 p-3 space-y-1 text-xs">
                <div className="text-brand-blue-400 font-semibold">Security Constraints:</div>
                <div className="text-slate-300">• Requires Bearer authorization token header</div>
                <div className="text-slate-300">• Enforces instant session invalidation via Redis blacklist</div>
              </div>
              <div className="text-xs text-slate-400">
                <strong className="text-slate-200">Return Codes:</strong> 401 Unauthorized, 403 Forbidden, 200 Proceed to next handler.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Editor Status Bar */}
      <div className="flex items-center justify-between px-4 py-1.5 bg-slate-900/60 border-t border-slate-800/80 text-[11px] font-mono text-slate-400">
        <div className="flex items-center gap-3">
          <span className="flex items-center gap-1 text-brand-blue-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
            Ready for Analysis
          </span>
          <span>UTF-8</span>
          <span>TypeScript / Markdown</span>
        </div>
        <div className="flex items-center gap-2">
          <span>AST Parsed</span>
          <span className="text-brand-violet-400 font-semibold">AI Ready</span>
        </div>
      </div>
    </div>
  );
};

