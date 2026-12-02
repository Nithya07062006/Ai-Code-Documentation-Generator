import React, { useEffect, useState } from 'react';
import { FileCode2, Search, Trash2 } from 'lucide-react';
import { Badge } from '../../components/common/Badge';
import { docService, SavedDocument } from '../../services/api';

export const HistoryPage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [docsList, setDocsList] = useState<SavedDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    docService.getHistory()
      .then(setDocsList)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load documentation history.'))
      .finally(() => setIsLoading(false));
  }, []);

  const filtered = docsList.filter(
    (d) =>
      d.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      d.language.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleDelete = async (id: string) => {
    setError('');
    try {
      await docService.delete(id);
      setDocsList((docs) => docs.filter((doc) => doc.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not delete the document.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-slate-200 dark:border-slate-800">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
            Documentation History
          </h1>
          <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
            Browse and export all previously generated technical documentation artifacts.
          </p>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by filename or language..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-9 pr-3 py-1.5 text-xs rounded-lg bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 text-slate-900 dark:text-white focus:outline-none focus:ring-2 focus:ring-brand-blue-500"
          />
        </div>
      </div>

      {error && <p role="alert" className="text-sm text-rose-500">{error}</p>}

      <div className="rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 overflow-hidden shadow-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="border-b border-slate-100 dark:border-slate-800 bg-slate-50 dark:bg-slate-900/50 text-slate-500 dark:text-slate-400 font-semibold uppercase tracking-wider">
              <tr>
                <th className="py-3 px-4">Document / File</th>
                <th className="py-3 px-3">Type</th>
                <th className="py-3 px-3">Language</th>
                <th className="py-3 px-3">Tokens Used</th>
                <th className="py-3 px-3">Generated</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-600 dark:text-slate-300">
              {isLoading ? (
                <tr><td className="p-6 text-center" colSpan={6}>Loading documentation history...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td className="p-6 text-center text-slate-400" colSpan={6}>No generated documents found.</td></tr>
              ) : filtered.map((doc) => (
                <tr key={doc.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/40 transition-colors">
                  <td className="py-3.5 px-4 font-mono font-medium text-slate-900 dark:text-white flex items-center gap-2">
                    <FileCode2 className="w-4 h-4 text-brand-blue-500 shrink-0" />
                    <span>{doc.title}</span>
                  </td>
                  <td className="py-3.5 px-3 font-semibold">{doc.docType}</td>
                  <td className="py-3.5 px-3">
                    <Badge variant="blue">{doc.language}</Badge>
                  </td>
                  <td className="py-3.5 px-3 font-mono text-slate-400">{doc.tokensUsed}</td>
                  <td className="py-3.5 px-3 text-slate-400">{new Date(doc.createdAt).toLocaleString()}</td>
                  <td className="py-3.5 px-4 text-right space-x-2">
                    <button
                      type="button"
                      onClick={() => handleDelete(doc.id)}
                      className="p-1.5 rounded hover:bg-rose-50 dark:hover:bg-rose-950/30 text-slate-400 hover:text-rose-500 transition-colors"
                      title="Delete record"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
