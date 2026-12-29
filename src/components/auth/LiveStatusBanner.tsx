import React from 'react';
import { AlertTriangle, CheckCircle2, Loader2, RefreshCw } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useAdmin } from '../../context/AdminContext';

const PENDING_MODULES = new Set([
  'live-streams',
  'pk-battles',
  'guests',
  'vip-levels',
  'content',
  'themes',
  'devices',
]);

export const LiveStatusBanner: React.FC = () => {
  const { authStatus } = useAuth();
  const { activeModule, liveSyncing, liveErrors, liveSyncedAt, syncAllLiveData } = useAdmin();

  if (authStatus !== 'authorized') return null;

  const moduleError = liveErrors[activeModule];
  const isPendingModule = PENDING_MODULES.has(activeModule);

  return (
    <div className="mb-5 px-4 py-2.5 rounded-xl bg-[var(--sp-surface)] border border-[var(--sp-border)] flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
      <div className="flex items-center gap-2 min-w-0">
        {liveSyncing ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--sp-accent)] shrink-0" />
        ) : moduleError ? (
          <AlertTriangle className="w-3.5 h-3.5 text-rose-400 shrink-0" />
        ) : isPendingModule ? (
          <AlertTriangle className="w-3.5 h-3.5 text-amber-400 shrink-0" />
        ) : (
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
        )}
        <span className="text-[var(--sp-muted)] truncate">
          {liveSyncing
            ? 'Syncing verified Railway admin endpoints...'
            : moduleError
            ? `API error: ${moduleError}`
            : isPendingModule
            ? 'Read/write Railway route for this module is pending verification — no simulated records shown.'
            : `Production Railway Connected · Verified via /api/admin/me${liveSyncedAt ? ` · Synced ${liveSyncedAt}` : ''}`}
        </span>
      </div>
      <button
        type="button"
        disabled={liveSyncing}
        onClick={() => void syncAllLiveData()}
        className="inline-flex items-center gap-1.5 text-[var(--sp-accent)] font-medium hover:underline whitespace-nowrap shrink-0 disabled:opacity-50"
      >
        <RefreshCw className={`w-3.5 h-3.5 ${liveSyncing ? 'animate-spin' : ''}`} />
        Refresh Live
      </button>
    </div>
  );
};
