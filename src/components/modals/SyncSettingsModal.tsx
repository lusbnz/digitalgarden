import { useState, useEffect } from 'react';
import {
  getGistSyncSettings,
  pushNotesToGist,
  pullNotesFromGist,
} from '../../lib/gistSync';
import { formatRelativeTime } from '../../lib/utils';
import { Cloud, X, ArrowUpRight, ArrowDownLeft, CheckCircle2, AlertCircle } from 'lucide-react';

interface SyncSettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSyncComplete: () => void;
}

export const SyncSettingsModal: React.FC<SyncSettingsModalProps> = ({
  isOpen,
  onClose,
  onSyncComplete,
}) => {
  const [token, setToken] = useState('');
  const [gistId, setGistId] = useState('');
  const [lastSyncedAt, setLastSyncedAt] = useState<number>(0);
  const [isLoading, setIsLoading] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; isError: boolean } | null>(null);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!isOpen) return;
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (isOpen) {
      const settings = getGistSyncSettings();
      setToken(settings.token);
      setGistId(settings.gistId || '');
      setLastSyncedAt(settings.lastSyncedAt || 0);
      setStatusMessage(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePush = async () => {
    if (!token.trim()) {
      setStatusMessage({ text: 'Please enter a GitHub Personal Access Token', isError: true });
      return;
    }

    setIsLoading(true);
    setStatusMessage(null);
    try {
      const result = await pushNotesToGist(token.trim(), gistId.trim() || undefined);
      setGistId(result.gistId);
      setLastSyncedAt(Date.now());
      setStatusMessage({ text: `Successfully pushed ${result.count} notes to GitHub Gist!`, isError: false });
      onSyncComplete();
    } catch (err: any) {
      setStatusMessage({ text: err?.message || 'Sync failed', isError: true });
    } finally {
      setIsLoading(false);
    }
  };

  const handlePull = async () => {
    if (!token.trim() || !gistId.trim()) {
      setStatusMessage({ text: 'Token and Gist ID are required to pull notes', isError: true });
      return;
    }

    setIsLoading(true);
    setStatusMessage(null);
    try {
      const count = await pullNotesFromGist(token.trim(), gistId.trim());
      setLastSyncedAt(Date.now());
      setStatusMessage({ text: `Successfully pulled & merged ${count} notes from Gist!`, isError: false });
      onSyncComplete();
    } catch (err: any) {
      setStatusMessage({ text: err?.message || 'Pull failed', isError: true });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#1c1917]/35 backdrop-blur-xs animate-in fade-in duration-100"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg bg-[#faf8f5] border border-[#dcd4c6] rounded-2xl shadow-2xl overflow-hidden flex flex-col"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="px-5 py-4 border-b border-[#e7e1d5] flex items-center justify-between bg-[#f5f1e8]">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-md bg-[#2c2824] flex items-center justify-center text-[#faf8f5]">
              <Cloud className="w-3.5 h-3.5 text-[#e5a982]" />
            </div>
            <h3 className="font-semibold text-sm text-[#1c1917]">GitHub Gist Cloud Sync</h3>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1 text-[#8c827a] hover:text-[#1c1917] hover:bg-[#eae4d8] rounded-md transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 space-y-4 text-xs">
          <div>
            <label className="block font-medium text-[#1c1917] mb-1">
              GitHub Personal Access Token (Classic with 'gist' scope)
            </label>
            <input
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_xxxxxxxxxxxxxxxxxxxx"
              className="w-full bg-[#f5f1e8] border border-[#ded7ca] focus:border-[#ad5a2d] focus:outline-none rounded-lg p-2 text-xs font-mono text-[#2c2824]"
            />
          </div>

          <div>
            <label className="block font-medium text-[#1c1917] mb-1">
              Gist ID (Optional - Leave empty on first Push to create new Gist)
            </label>
            <input
              type="text"
              value={gistId}
              onChange={(e) => setGistId(e.target.value)}
              placeholder="e.g. 7f3b8a1c9d2e..."
              className="w-full bg-[#f5f1e8] border border-[#ded7ca] focus:border-[#ad5a2d] focus:outline-none rounded-lg p-2 text-xs font-mono text-[#2c2824]"
            />
          </div>

          {lastSyncedAt > 0 && (
            <p className="text-[11px] text-[#8c827a]">
              Last synced: {formatRelativeTime(lastSyncedAt)}
            </p>
          )}

          {statusMessage && (
            <div
              className={`p-3 rounded-xl flex items-center gap-2 text-xs ${
                statusMessage.isError
                  ? 'bg-red-50 text-red-800 border border-red-200'
                  : 'bg-emerald-50 text-emerald-800 border border-emerald-200'
              }`}
            >
              {statusMessage.isError ? (
                <AlertCircle className="w-4 h-4 text-red-600 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              <span>{statusMessage.text}</span>
            </div>
          )}

          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              disabled={isLoading}
              onClick={handlePush}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-[#2c2824] hover:bg-[#44403c] text-[#faf8f5] rounded-xl font-medium transition-all shadow-xs cursor-pointer disabled:opacity-50"
            >
              <ArrowUpRight className="w-4 h-4 text-[#e5a982]" />
              <span>{isLoading ? 'Syncing...' : 'Push to Gist'}</span>
            </button>

            <button
              type="button"
              disabled={isLoading || !gistId}
              onClick={handlePull}
              className="flex-1 flex items-center justify-center gap-1.5 py-2 bg-[#eae4d8] hover:bg-[#ded7c9] text-[#1c1917] border border-[#ded7ca] rounded-xl font-medium transition-all cursor-pointer disabled:opacity-50"
            >
              <ArrowDownLeft className="w-4 h-4 text-[#ad5a2d]" />
              <span>Pull from Gist</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
