import React, { useEffect, useState } from 'react';
import {
  BookOpen,
  Check,
  Clipboard,
  Download,
  FileCode,
  FileDown,
  FileText,
  Lightbulb,
  LoaderCircle,
  Save,
  Sparkles,
  Wifi,
  WifiOff,
} from 'lucide-react';
import type { jsPDF } from 'jspdf';
import { Button } from '../../components/common/Button';
import { Badge } from '../../components/common/Badge';
import { docService } from '../../services/api';

function detectLanguage(source: string): string | null {
  const code = source.trim();
  if (!code) return null;

  const checks: Array<[string, RegExp[]]> = [
    ['SQL', [/^\s*(SELECT|WITH|INSERT|UPDATE|DELETE|CREATE|ALTER|DROP)\b/im, /\bJOIN\b/i, /\bFROM\s+\w+/i]],
    ['PHP', [/<\?php/i, /\$\w+\s*=/, /\bfunction\s+\w+\s*\([^)]*\)\s*\{/]],
    ['C++', [/#include\s*<iostream>/, /\bstd::/, /\busing\s+namespace\s+std\b/, /\b(cout|cin)\s*(<<|>>)/]],
    ['Java', [/\b(public|private|protected)\s+(static\s+)?(class|interface|enum)\b/, /\bSystem\.out\./, /^\s*package\s+[\w.]+;/m]],
    ['Python', [/^\s*(async\s+)?def\s+\w+\s*\([^)]*\)\s*:/m, /^\s*(from\s+\w+\s+)?import\s+\w+/m, /if\s+__name__\s*==\s*['"]__main__['"]/, /^\s*class\s+\w+(\([^)]*\))?\s*:/m]],
    ['C', [/#include\s*<stdio\.h>/, /\bprintf\s*\(/, /\bscanf\s*\(/, /\bint\s+main\s*\([^)]*\)\s*\{/]],
    ['TypeScript', [/\binterface\s+\w+/, /\btype\s+\w+\s*=/, /:\s*(string|number|boolean|unknown|any)\b/, /\bas\s+const\b/, /\bimplements\s+\w+/]],
    ['JavaScript', [/\b(const|let|var)\s+\w+\s*=/, /=>/, /\bconsole\.(log|warn|error)\s*\(/, /\bfunction\s+\w+\s*\(/]],
  ];

  let best: { language: string; score: number } | null = null;
  for (const [language, patterns] of checks) {
    const score = patterns.filter((pattern) => pattern.test(code)).length;
    if (score > (best?.score || 0)) best = { language, score };
  }
  return best && best.score > 0 ? best.language : null;
}

function renderInline(text: string, keyPrefix: string): React.ReactNode[] {
  const parts = text.split(/(\*\*[^*]+\*\*|`[^`]+`|\*[^*]+\*)/g);
  return parts.map((part, index) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={`${keyPrefix}-${index}`} className="font-bold text-slate-900 dark:text-white">{part.slice(2, -2)}</strong>;
    }
    if (part.startsWith('`') && part.endsWith('`')) {
      return <code key={`${keyPrefix}-${index}`} className="rounded bg-slate-100 px-1 py-0.5 font-mono text-[0.92em] text-brand-violet-700 dark:bg-slate-800 dark:text-violet-300">{part.slice(1, -1)}</code>;
    }
    if (part.startsWith('*') && part.endsWith('*')) {
      return <em key={`${keyPrefix}-${index}`}>{part.slice(1, -1)}</em>;
    }
    return part;
  });
}

function renderExplanation(markdown: string): React.ReactNode[] {
  return markdown.split(/\r?\n/).map((line, index) => {
    const key = `explanation-line-${index}`;
    const trimmed = line.trim();
    if (!trimmed) return <div key={key} className="h-2" />;
    if (/^---+$/.test(trimmed)) return <hr key={key} className="my-5 border-slate-200 dark:border-slate-700" />;

    const heading = trimmed.match(/^(#{1,3})\s+(.+)$/);
    if (heading) {
      const content = renderInline(heading[2], key);
      if (heading[1].length === 1) {
        return <h1 key={key} className="mt-7 mb-3 text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white first:mt-0">{content}</h1>;
      }
      if (heading[1].length === 2) {
        return <h2 key={key} className="mt-7 mb-2 border-b border-slate-100 pb-2 text-lg font-bold text-slate-900 dark:border-slate-800 dark:text-white">{content}</h2>;
      }
      return <h3 key={key} className="mt-5 mb-2 text-sm font-bold text-brand-violet-700 dark:text-violet-300">{content}</h3>;
    }

    const bullet = trimmed.match(/^[-*]\s+(.+)$/);
    if (bullet) {
      return (
        <div key={key} className="my-1 flex gap-2 pl-1 text-sm leading-7 text-slate-700 dark:text-slate-300">
          <span className="mt-0.5 text-brand-violet-500">•</span>
          <p>{renderInline(bullet[1], key)}</p>
        </div>
      );
    }
    const numbered = trimmed.match(/^(\d+)\.\s+(.+)$/);
    if (numbered) {
      return (
        <div key={key} className="my-1 flex gap-2 pl-1 text-sm leading-7 text-slate-700 dark:text-slate-300">
          <span className="font-semibold text-brand-violet-500">{numbered[1]}.</span>
          <p>{renderInline(numbered[2], key)}</p>
        </div>
      );
    }
    return <p key={key} className="my-2 text-sm leading-7 text-slate-700 dark:text-slate-300">{renderInline(trimmed, key)}</p>;
  });
}

function downloadTextFile(filename: string, content: string, type: string) {
  if (!content.trim()) {
    throw new Error('There is no explanation content to download yet.');
  }

  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.style.display = 'none';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 10_000);
}

function addPdfText(
  pdf: jsPDF,
  text: string,
  options: { size: number; bold?: boolean; color?: [number, number, number]; gapAfter?: number },
  state: { y: number; left: number; width: number; top: number; bottom: number }
) {
  pdf.setFont('helvetica', options.bold ? 'bold' : 'normal');
  pdf.setFontSize(options.size);
  pdf.setTextColor(...(options.color || [51, 65, 85]));
  const lines = pdf.splitTextToSize(text, state.width) as string[];
  const lineHeight = options.size * 0.48;

  for (const line of lines) {
    if (state.y + lineHeight > state.bottom) {
      pdf.addPage();
      state.y = state.top;
    }
    pdf.text(line, state.left, state.y);
    state.y += lineHeight;
  }
  state.y += options.gapAfter ?? 2;
}

export const DocumentationPage: React.FC = () => {
  const [documentTitle, setDocumentTitle] = useState('');
  const [sourceCode, setSourceCode] = useState('');
  const [detectedLanguage, setDetectedLanguage] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDoc, setGeneratedDoc] = useState('');
  const [generatedDocumentId, setGeneratedDocumentId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [downloadMessage, setDownloadMessage] = useState('');
  const [saved, setSaved] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [ollamaOnline, setOllamaOnline] = useState<boolean | null>(null);
  const [modelName, setModelName] = useState('deepseek-coder:1.3b');
  const [tokensUsed, setTokensUsed] = useState<number | null>(null);
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    docService.checkOllama()
      .then((status) => {
        setOllamaOnline(status.isOnline);
        if (status.models?.length) setModelName(status.models[0]);
      })
      .catch(() => setOllamaOnline(false));
  }, []);

  const handleSourceChange = (value: string) => {
    setSourceCode(value);
    setDetectedLanguage(detectLanguage(value));
    setGeneratedDoc('');
    setGeneratedDocumentId(null);
    setSaved(false);
    setTokensUsed(null);
    setErrorMsg('');
  };

  const handleGenerate = async () => {
    if (!sourceCode.trim()) {
      setErrorMsg('Paste source code before generating an explanation.');
      return;
    }

    setIsGenerating(true);
    setGeneratedDoc('');
    setGeneratedDocumentId(null);
    setSaved(false);
    setErrorMsg('');
    setTokensUsed(null);

    try {
      const result = await docService.generate({
        sourceCode,
        language: detectedLanguage || 'Auto-detect',
        docType: 'Explanation',
        title: documentTitle.trim() || undefined,
      });

      if (result.success && result.data?.content) {
        setGeneratedDoc(result.data.content);
        setDocumentTitle(result.data.title);
        setDetectedLanguage(result.data.language || detectedLanguage);
        setGeneratedDocumentId(result.data.id);
        setTokensUsed(result.data.tokensUsed ?? null);
        setModelName(result.data.model || modelName);
      } else {
        setErrorMsg(result.message || 'Explanation generation failed. Please try again.');
      }
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Code explanation generation failed.');
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSave = async () => {
    if (!generatedDocumentId || isSaving) return;
    setIsSaving(true);
    setErrorMsg('');
    try {
      const result = await docService.toggleSave(generatedDocumentId);
      setSaved(result.isSaved);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Could not save this explanation.');
    } finally {
      setIsSaving(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(generatedDoc);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setErrorMsg('Could not copy the explanation. Check browser clipboard permissions.');
    }
  };

  const handleDownloadMarkdown = () => {
    const safeTitle = (documentTitle || 'code-explanation')
      .replace(/[<>:"/\\|?*]+/g, '-')
      .trim() || 'code-explanation';
    const markdown = `# ${documentTitle || 'Code Explanation'}\n\n**Language:** ${detectedLanguage || 'Not detected'}\n\n${generatedDoc}`;
    try {
      downloadTextFile(`${safeTitle}.md`, markdown, 'text/markdown;charset=utf-8');
      setDownloadMessage(`Downloaded ${safeTitle}.md. Open it in a text editor or Markdown viewer.`);
      window.setTimeout(() => setDownloadMessage(''), 6000);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Could not download the Markdown file.');
    }
  };

  const handleDownloadPdf = async () => {
    if (!generatedDoc.trim()) {
      setErrorMsg('Generate an explanation before downloading the PDF.');
      return;
    }

    const safeTitle = (documentTitle || 'code-explanation')
      .replace(/[<>:"/\\|?*]+/g, '-')
      .trim() || 'code-explanation';
    try {
      const { jsPDF } = await import('jspdf');
      const pdf = new jsPDF({ unit: 'mm', format: 'a4' });
      const margin = 18;
      const state = {
        y: 20,
        left: margin,
        width: pdf.internal.pageSize.getWidth() - margin * 2,
        top: 18,
        bottom: pdf.internal.pageSize.getHeight() - 18,
      };

      addPdfText(pdf, documentTitle || 'Code Explanation', {
        size: 20,
        bold: true,
        color: [30, 41, 59],
        gapAfter: 3,
      }, state);
      addPdfText(pdf, `Language: ${detectedLanguage || 'Not detected'}  |  Generated: ${new Date().toLocaleDateString()}`, {
        size: 9,
        color: [100, 116, 139],
        gapAfter: 8,
      }, state);

      const lines = generatedDoc.replace(/```[\s\S]*?```/g, '').split(/\r?\n/);
      for (const line of lines) {
        const text = line.trim();
        if (!text) {
          state.y += 2;
          continue;
        }
        if (/^---+$/.test(text)) {
          state.y += 2;
          continue;
        }
        const heading = text.match(/^#{1,3}\s+(.+)$/);
        const bullet = text.match(/^[-*]\s+(.+)$/);
        const numbered = text.match(/^(\d+)\.\s+(.+)$/);
        const plainText = (heading?.[1] || bullet?.[1] || numbered?.[2] || text)
          .replace(/\*\*(.*?)\*\*/g, '$1')
          .replace(/`([^`]+)`/g, '$1')
          .replace(/\*(.*?)\*/g, '$1');

        if (heading) {
          const level = text.match(/^#+/)?.[0].length || 2;
          addPdfText(pdf, plainText, {
            size: level === 1 ? 17 : level === 2 ? 13 : 11,
            bold: true,
            color: level === 1 ? [30, 41, 59] : [91, 33, 182],
            gapAfter: 3,
          }, state);
        } else {
          addPdfText(pdf, `${bullet ? '- ' : numbered ? `${numbered[1]}. ` : ''}${plainText}`, {
            size: 10,
            gapAfter: 1.5,
          }, state);
        }
      }

      const pageCount = pdf.getNumberOfPages();
      for (let page = 1; page <= pageCount; page += 1) {
        pdf.setPage(page);
        pdf.setFont('helvetica', 'normal');
        pdf.setFontSize(8);
        pdf.setTextColor(148, 163, 184);
        pdf.text(`CodeDocs AI  ·  ${page} / ${pageCount}`, pdf.internal.pageSize.getWidth() - margin, pdf.internal.pageSize.getHeight() - 9, { align: 'right' });
      }

      pdf.save(`${safeTitle}.pdf`);
      setDownloadMessage(`Downloaded ${safeTitle}.pdf.`);
      window.setTimeout(() => setDownloadMessage(''), 6000);
    } catch (error) {
      setErrorMsg(error instanceof Error ? error.message : 'Could not create the PDF file.');
    }
  };

  return (
    <div className="space-y-6">
      <header className="relative overflow-hidden rounded-3xl border border-slate-200 bg-gradient-to-br from-white via-indigo-50/70 to-violet-100/70 p-6 dark:border-slate-800 dark:from-dark-surface dark:via-indigo-950/20 dark:to-violet-950/30 sm:p-8">
        <div className="pointer-events-none absolute -right-12 -top-20 h-56 w-56 rounded-full bg-violet-400/10 blur-3xl" />
        <div className="relative flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <Badge variant="violet" dot>AI-powered code understanding</Badge>
            <h1 className="mt-4 text-3xl font-black tracking-tight text-slate-900 dark:text-white sm:text-4xl">
              Understand your code,<br className="hidden sm:block" /> not just read it.
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-6 text-slate-600 dark:text-slate-300">
              Paste a source file. CodeDocs detects its language and turns the implementation into a detailed, theory-first explanation you can save or export.
            </p>
          </div>
          <div className={`inline-flex w-fit items-center gap-2 rounded-full border px-3 py-2 text-xs font-semibold ${
            ollamaOnline === true
              ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-300'
              : ollamaOnline === false
                ? 'border-rose-200 bg-rose-50 text-rose-600 dark:border-rose-800 dark:bg-rose-950/30 dark:text-rose-300'
                : 'border-slate-200 bg-white/70 text-slate-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-400'
          }`}>
            {ollamaOnline === true ? <Wifi className="h-4 w-4" /> : ollamaOnline === false ? <WifiOff className="h-4 w-4" /> : <LoaderCircle className="h-4 w-4 animate-spin" />}
            {ollamaOnline === true ? `AI ready · ${modelName}` : ollamaOnline === false ? 'AI service offline' : 'Checking AI service'}
          </div>
        </div>
      </header>

      <section className="rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-dark-surface sm:p-5">
        <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_minmax(240px,0.65fr)]">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600 dark:text-slate-300">Document name <span className="font-normal text-slate-400">(optional)</span></span>
            <input
              type="text"
              value={documentTitle}
              onChange={(event) => setDocumentTitle(event.target.value)}
              placeholder="e.g. User Authentication Flow"
              maxLength={120}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm text-slate-900 outline-none transition focus:border-brand-violet-400 focus:ring-4 focus:ring-brand-violet-500/10 dark:border-slate-700 dark:bg-slate-900 dark:text-white"
            />
          </label>
          <div className="flex items-end">
            <div className="flex w-full items-center gap-3 rounded-xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 dark:border-slate-800 dark:bg-slate-900/50">
              <span className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-lg ${detectedLanguage ? 'bg-gradient-to-br from-violet-600 to-blue-500 text-white shadow-md shadow-violet-500/20' : 'bg-slate-200 text-slate-500 dark:bg-slate-800'}`}>
                <FileCode className="h-4 w-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-slate-400">Language detection</p>
                <p className={`truncate text-sm font-bold ${detectedLanguage ? 'text-violet-700 dark:text-violet-300' : 'text-slate-500 dark:text-slate-400'}`}>
                  {detectedLanguage ? `Likely ${detectedLanguage}` : 'Paste code to identify'}
                </p>
              </div>
              {detectedLanguage && <span className="ml-auto shrink-0 rounded-full bg-emerald-100 px-2 py-1 text-[9px] font-bold uppercase tracking-wider text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300">Detected</span>}
            </div>
          </div>
        </div>
      </section>

      <section className="grid items-stretch gap-5 xl:grid-cols-2">
        <article className="flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-slate-800 bg-[#0b1020] shadow-xl shadow-slate-900/10">
          <div className="flex items-center justify-between border-b border-white/5 bg-white/[0.03] px-4 py-3">
            <div className="flex items-center gap-3">
              <div className="flex gap-1.5" aria-hidden="true">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-amber-300/80" />
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
              </div>
              <span className="font-mono text-xs font-medium text-slate-300">
                {documentTitle.trim() ? documentTitle.trim() : 'source-code'}
                {detectedLanguage && <span className="ml-2 text-slate-500">· {detectedLanguage}</span>}
              </span>
            </div>
            <span className="rounded-md border border-white/10 bg-white/5 px-2 py-1 text-[10px] font-semibold text-slate-400">SOURCE</span>
          </div>
          <textarea
            aria-label="Paste source code"
            value={sourceCode}
            onChange={(event) => handleSourceChange(event.target.value)}
            placeholder={'// Paste your source code here\n// Language detection appears as you type or paste'}
            spellCheck={false}
            className="min-h-[400px] flex-1 resize-y bg-transparent p-5 font-mono text-[13px] leading-6 text-slate-200 outline-none placeholder:text-slate-600 focus:ring-0"
          />
          <div className="flex items-center justify-between border-t border-white/5 bg-white/[0.02] px-4 py-2.5 text-[10px] text-slate-500">
            <span>{sourceCode ? `${sourceCode.split(/\r?\n/).length} lines` : 'Waiting for source code'}</span>
            <span>{sourceCode.length.toLocaleString()} / 100,000 characters</span>
          </div>
        </article>

        <article className="flex min-h-[520px] flex-col overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-lg shadow-slate-900/[0.03] dark:border-slate-800 dark:bg-dark-surface">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-4 py-3 dark:border-slate-800">
            <div className="flex items-center gap-2.5">
              <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-blue-500 text-white shadow-md shadow-violet-500/20">
                <BookOpen className="h-4 w-4" />
              </span>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">Detailed code explanation</h2>
                <p className="text-[10px] text-slate-400">{detectedLanguage || 'Language-aware'} · theory, flow, concepts</p>
              </div>
            </div>
            {generatedDoc && (
              <div className="flex items-center gap-1.5">
                <button type="button" onClick={handleCopy} title="Copy explanation" className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white">
                  {copied ? <Check className="h-4 w-4 text-emerald-500" /> : <Clipboard className="h-4 w-4" />}
                </button>
                <button type="button" onClick={handleDownloadMarkdown} title="Download Markdown" className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white">
                  <FileText className="h-4 w-4" />
                </button>
                <button type="button" onClick={handleDownloadPdf} title="Download PDF" className="rounded-lg border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 dark:border-slate-700 dark:hover:bg-slate-800 dark:hover:text-white">
                  <FileDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => { void handleSave(); }}
                  disabled={!generatedDocumentId || isSaving}
                  title={saved ? 'Remove from saved documents' : 'Save to saved documents'}
                  className={`rounded-lg border p-2 transition disabled:opacity-40 ${saved ? 'border-amber-300 bg-amber-50 text-amber-600 dark:border-amber-800 dark:bg-amber-950/30' : 'border-slate-200 text-slate-500 hover:bg-slate-50 dark:border-slate-700 dark:hover:bg-slate-800'}`}
                >
                  {isSaving ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                </button>
              </div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-5 sm:p-7">
            {isGenerating ? (
              <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
                <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl bg-violet-500/10 text-violet-600 dark:text-violet-300">
                  <LoaderCircle className="h-8 w-8 animate-spin" />
                  <Sparkles className="absolute -right-2 -top-2 h-5 w-5 text-amber-400" />
                </div>
                <p className="mt-5 text-sm font-bold text-slate-800 dark:text-white">Building your explanation</p>
                <p className="mt-2 max-w-xs text-xs leading-5 text-slate-400">Tracing the code structure, concepts, and execution flow. This can take a little while for larger files.</p>
              </div>
            ) : errorMsg ? (
              <div role="alert" className="flex min-h-[360px] flex-col items-center justify-center text-center">
                <WifiOff className="h-9 w-9 text-rose-400" />
                <p className="mt-4 max-w-md text-sm font-semibold text-rose-500">{errorMsg}</p>
                <p className="mt-2 text-xs text-slate-400">Confirm that the backend and configured Ollama model are running, then try again.</p>
              </div>
            ) : generatedDoc ? (
              <div className="mx-auto max-w-3xl">
                <div className="mb-6 border-b border-slate-100 pb-5 dark:border-slate-800">
                  <div className="mb-3 flex flex-wrap items-center gap-2">
                    <Badge variant="violet" dot>{detectedLanguage || 'Source code'}</Badge>
                    <span className="text-[10px] text-slate-400">{new Date().toLocaleDateString()}</span>
                  </div>
                  <h1 className="text-2xl font-black tracking-tight text-slate-900 dark:text-white">
                    {documentTitle || 'Code Explanation'}
                  </h1>
                  <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
                    <Lightbulb className="h-3.5 w-3.5 text-amber-500" />
                    A detailed, theory-first walkthrough of your source code.
                  </p>
                </div>
                <div className="explanation-content">{renderExplanation(generatedDoc)}</div>
              </div>
            ) : (
              <div className="flex h-full min-h-[360px] flex-col items-center justify-center text-center">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-500/10 to-blue-500/10 text-violet-500">
                  <BookOpen className="h-8 w-8" />
                </div>
                <h3 className="mt-5 text-sm font-bold text-slate-800 dark:text-white">Your explanation will appear here</h3>
                <p className="mt-2 max-w-sm text-xs leading-5 text-slate-400">Paste code to detect its language, then generate a detailed explanation of its ideas, structure, data flow, and behavior.</p>
              </div>
            )}
          </div>

          <div className="flex flex-col gap-3 border-t border-slate-100 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-900/30 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 text-[10px] text-slate-400">
              {ollamaOnline ? <Wifi className="h-3.5 w-3.5 text-emerald-500" /> : <WifiOff className="h-3.5 w-3.5" />}
              <span>{tokensUsed ? `${tokensUsed.toLocaleString()} tokens · ` : ''}{modelName}</span>
              {saved && <Badge variant="amber">Saved</Badge>}
            </div>
            {generatedDoc ? (
              <div className="flex flex-wrap items-center justify-end gap-2">
                {downloadMessage && <span role="status" className="w-full text-right text-[10px] text-emerald-600 dark:text-emerald-400">{downloadMessage}</span>}
                <Button variant="outline" size="sm" leftIcon={<Download className="h-3.5 w-3.5" />} onClick={handleDownloadMarkdown}>
                  Download Markdown
                </Button>
                <Button variant="primary" size="sm" leftIcon={<FileDown className="h-3.5 w-3.5" />} onClick={handleDownloadPdf}>
                  Download PDF
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="violet"
                size="md"
                onClick={() => { void handleGenerate(); }}
                disabled={!sourceCode.trim() || isGenerating || sourceCode.length > 100_000}
                isLoading={isGenerating}
                leftIcon={<Sparkles className="h-4 w-4" />}
              >
                Explain this code
              </Button>
            )}
          </div>
        </article>
      </section>
    </div>
  );
};
