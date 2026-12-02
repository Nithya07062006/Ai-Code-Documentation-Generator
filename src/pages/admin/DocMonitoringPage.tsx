import React, { useEffect, useState } from 'react';
import { Eye, FileSearch, Search } from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { Modal } from '../../components/common/Modal';
import { AdminDocumentDetail, AdminDocumentRecord, adminService } from '../../services/api';

export const DocMonitoringPage: React.FC = () => {
  const [documents, setDocuments] = useState<AdminDocumentRecord[]>([]);
  const [search, setSearch] = useState('');
  const [selectedDocument, setSelectedDocument] = useState<AdminDocumentDetail | null>(null);
  const [selectedDocumentId, setSelectedDocumentId] = useState<string | null>(null);
  const [isInspecting, setIsInspecting] = useState(false);
  const [inspectionError, setInspectionError] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    setIsLoading(true);
    setError('');
    adminService.getDocuments(search)
      .then((result) => {
        if (active) setDocuments(result.documents);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : 'Could not load generated documents.');
      })
      .finally(() => {
        if (active) setIsLoading(false);
      });
    return () => { active = false; };
  }, [search]);

  const totalTokens = documents.reduce((sum, document) => sum + document.tokensUsed, 0);

  const inspectDocument = async (id: string) => {
    setSelectedDocumentId(id);
    setSelectedDocument(null);
    setInspectionError('');
    setIsInspecting(true);
    try {
      setSelectedDocument(await adminService.getDocument(id));
    } catch (err) {
      setInspectionError(err instanceof Error ? err.message : 'Could not inspect this document.');
    } finally {
      setIsInspecting(false);
    }
  };

  const closeInspection = () => {
    setSelectedDocumentId(null);
    setSelectedDocument(null);
    setInspectionError('');
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">Generated Documents</h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Review documents created by users, who created them, and the submitted source and generated output.
          </p>
        </div>
        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="search"
            placeholder="Search title, language, or user..."
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs rounded-lg bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-brand-violet-500"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-semibold text-slate-400">Documents in results</p>
          <p className="mt-1 text-2xl font-black text-slate-900 dark:text-white">{documents.length}</p>
          <p className="text-[11px] text-slate-500">Latest 100 platform records maximum</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-semibold text-slate-400">Unique creators</p>
          <p className="mt-1 text-2xl font-black text-brand-violet-500">
            {new Set(documents.map((document) => document.owner?.id).filter(Boolean)).size}
          </p>
          <p className="text-[11px] text-slate-500">Across the current results</p>
        </div>
        <div className="rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 p-5">
          <p className="text-xs font-semibold text-slate-400">Tokens recorded</p>
          <p className="mt-1 text-2xl font-black text-brand-blue-500">{totalTokens.toLocaleString()}</p>
          <p className="text-[11px] text-slate-500">Across the current results</p>
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-rose-500">{error}</p>}

      <div className="rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 overflow-x-auto shadow-xs">
        <table className="w-full min-w-[900px] text-left text-xs">
          <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
            <tr>
              <th className="py-3.5 px-4">Document</th>
              <th className="py-3.5 px-3">Created By</th>
              <th className="py-3.5 px-3">Type / Language</th>
              <th className="py-3.5 px-3">Tokens</th>
              <th className="py-3.5 px-3">Generated</th>
              <th className="py-3.5 px-4 text-right">Review</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-600 dark:text-slate-300">
            {isLoading ? (
              <tr><td className="p-6 text-center" colSpan={6}>Loading platform documents...</td></tr>
            ) : documents.length === 0 ? (
              <tr><td className="p-6 text-center text-slate-400" colSpan={6}>No generated documents found.</td></tr>
            ) : documents.map((document) => (
              <tr key={document.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                <td className="py-3.5 px-4">
                  <div className="font-semibold text-slate-900 dark:text-white">{document.title}</div>
                  <div className="mt-1 text-slate-400">{document.status}{document.isSaved ? ' · saved by user' : ''}</div>
                </td>
                <td className="py-3.5 px-3">
                  <div>{document.owner?.name || 'Deleted account'}</div>
                  <div className="mt-1 font-mono text-slate-400">{document.owner?.email || '—'}</div>
                </td>
                <td className="py-3.5 px-3">
                  <div>{document.docType}</div>
                  <Badge variant="blue">{document.language}</Badge>
                </td>
                <td className="py-3.5 px-3 font-mono">{document.tokensUsed.toLocaleString()}</td>
                <td className="py-3.5 px-3 text-slate-400">{new Date(document.createdAt).toLocaleString()}</td>
                <td className="py-3.5 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => inspectDocument(document.id)}
                    className="inline-flex items-center gap-1.5 rounded-lg px-3 py-2 font-semibold text-brand-violet-500 hover:bg-brand-violet-500/10"
                  >
                    <Eye className="h-3.5 w-3.5" />
                    Inspect
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <Modal
        isOpen={selectedDocumentId !== null}
        onClose={closeInspection}
        title={selectedDocument?.title || 'Document review'}
        description={selectedDocument ? `${selectedDocument.owner?.name || 'Deleted account'} · ${selectedDocument.owner?.email || 'No email'} · ${selectedDocument.docType} · ${selectedDocument.language}` : undefined}
        size="xl"
      >
        {isInspecting ? (
          <p className="text-sm text-slate-500">Loading document source and generated output...</p>
        ) : inspectionError ? (
          <p role="alert" className="text-sm text-rose-500">{inspectionError}</p>
        ) : selectedDocument && (
          <div className="space-y-5">
            <section>
              <h3 className="mb-2 flex items-center gap-2 text-sm font-bold text-slate-900 dark:text-white">
                <FileSearch className="h-4 w-4 text-brand-violet-500" />
                Submitted source code
              </h3>
              <pre className="max-h-72 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-slate-200">
                {selectedDocument.sourceCode}
              </pre>
            </section>
            <section>
              <h3 className="mb-2 text-sm font-bold text-slate-900 dark:text-white">Generated documentation</h3>
              <pre className="max-h-96 overflow-auto whitespace-pre-wrap break-words rounded-xl bg-slate-950 p-4 text-xs leading-relaxed text-slate-200">
                {selectedDocument.generatedContent}
              </pre>
            </section>
          </div>
        )}
      </Modal>
    </div>
  );
};
