import React, { useEffect, useState } from 'react';
import { Bookmark } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../../components/common/Badge';
import { docService, SavedDocument } from '../../services/api';

export const SavedDocsPage: React.FC = () => {
  const [docs, setDocs] = useState<SavedDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    docService.getHistory()
      .then(setDocs)
      .catch((err) => setError(err instanceof Error ? err.message : 'Could not load saved documents.'))
      .finally(() => setIsLoading(false));
  }, []);

  const savedDocs = docs.filter((doc) => doc.isSaved);

  const handleUnsave = async (id: string) => {
    setError('');
    try {
      await docService.toggleSave(id);
      setDocs((items) => items.map((item) => item.id === id ? { ...item, isSaved: false } : item));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not update the saved document.');
    }
  };

  return (
    <div className="space-y-6">
      <div className="pb-2 border-b border-slate-200 dark:border-slate-800">
        <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white">
          Saved Documentation Vault
        </h1>
        <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
          Quickly access your bookmarked technical specifications, docstrings, and API schemas.
        </p>
      </div>

      {error && <p role="alert" className="text-sm text-rose-500">{error}</p>}

      {isLoading ? (
        <p className="text-sm text-slate-500">Loading saved documents...</p>
      ) : savedDocs.length === 0 ? (
        <p className="text-sm text-slate-500">No saved documents yet. Generate documentation and bookmark it to add it here.</p>
      ) : (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {savedDocs.map((doc) => (
          <div
            key={doc.id}
            className="p-5 rounded-2xl bg-white dark:bg-dark-surface border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-3">
                <Badge variant="blue">{doc.language}</Badge>
                <button type="button" onClick={() => handleUnsave(doc.id)} aria-label={`Remove ${doc.title} from saved documents`}>
                  <Bookmark className="w-4 h-4 text-amber-500 fill-amber-500" />
                </button>
              </div>
              <h3 className="font-mono text-sm font-bold text-slate-900 dark:text-white mb-2 truncate">
                {doc.title}
              </h3>
              <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-3 leading-relaxed">
                {doc.snippetPreview}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-slate-100 dark:border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
              <span className="font-mono text-[11px]">{doc.tokensUsed} tokens</span>
              <Link to="/user/documentation" className="text-brand-blue-500 font-semibold hover:underline">
                Open in Studio →
              </Link>
            </div>
          </div>
        ))}
      </div>
      )}
    </div>
  );
};
