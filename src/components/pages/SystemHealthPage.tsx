import React, { useState } from 'react';
import { CheckCircle2, RefreshCw, Server, ShieldAlert, XCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { ENDPOINT_REGISTRY, sunopartyApi } from '../../services/sunopartyApi';
import { DataTable, MetricCard, PageHeader, StatusText } from '../ui/Primitives';

export const SystemHealthPage: React.FC = () => {
  const {
    backendUrl,
    health,
    healthLoading,
    healthError,
    healthCheckedAt,
    checkHealth,
    firebaseConfig,
    authStatus,
    setLoginModalOpen,
  } = useAuth();

  const [publicCheck, setPublicCheck] = useState<{
    loading: boolean;
    giftsCount?: number;
    roomsCount?: number;
    videosCount?: number;
    error?: string;
  }>({ loading: false });

  const runPublicReadCheck = async () => {
    setPublicCheck({ loading: true });
    const [g, r, v] = await Promise.all([
      sunopartyApi.getPublicGifts(),
      sunopartyApi.getPublicRooms(),
      sunopartyApi.getPublicVideos(),
    ]);
    if (!g.ok && !r.ok && !v.ok) {
      setPublicCheck({ loading: false, error: g.error ?? r.error ?? v.error ?? 'Failed public check' });
      return;
    }
    setPublicCheck({
      loading: false,
      giftsCount: g.data?.gifts?.length ?? 0,
      roomsCount: r.data?.rooms?.length ?? 0,
      videosCount: v.data?.videos?.length ?? 0,
      error: !g.ok || !r.ok || !v.ok ? (g.error || r.error || v.error || undefined) : undefined,
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`Live Railway Target · ${backendUrl}`}
        title="System Health & Integrations"
        subtitle="Live health telemetry from GET /api/health, Firebase Client SDK configuration status, and the verified vs pending Railway endpoint mapping."
        actions={
          <button
            type="button"
            disabled={healthLoading}
            onClick={() => void checkHealth()}
            className="sp-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium min-h-[40px] disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${healthLoading ? 'animate-spin' : ''}`} />
            {healthLoading ? 'Checking...' : 'Check /api/health'}
          </button>
        }
      />

      {healthError && (
        <div className="p-4 rounded-xl bg-rose-950/35 border border-rose-700/50 text-sm text-rose-200 flex items-start gap-3">
          <XCircle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
          <div>
            <div className="font-semibold">Unable to reach Railway health endpoint</div>
            <p className="text-xs text-rose-200/85 mt-0.5">{healthError}</p>
          </div>
        </div>
      )}

      {/* Real Health Telemetry from GET /api/health */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Backend Status"
          value={healthLoading ? 'Checking' : health?.ok ? 'Online (ok: true)' : 'Unreachable'}
          hint={health?.service ? `Service: ${health.service}` : healthCheckedAt ? `Checked ${healthCheckedAt}` : 'Not checked yet'}
          gold={Boolean(health?.ok)}
        />
        <MetricCard
          label="Firebase Admin (Server)"
          value={health ? (health.firebaseAdminReady ? 'Ready' : 'Not Ready') : '—'}
          hint={health?.ownerAdminConfigured ? 'Owner admin configured' : 'Waiting for health'}
        />
        <MetricCard
          label="Agora RTC & Persistence"
          value={health ? `${health.agoraConfigured ? 'Agora OK' : 'Off'} / ${health.persistenceConfigured ? 'DB OK' : 'Off'}` : '—'}
          hint={health?.nodeVersion ? `Node ${health.nodeVersion}` : 'Server-side secrets only'}
        />
        <MetricCard
          label="Admin Auth Gate"
          value={authStatus === 'authorized' ? 'Owner Verified' : authStatus === 'firebase-unconfigured' ? 'Config Needed' : 'Signed Out'}
          hint={firebaseConfig.configured ? `Project: ${firebaseConfig.projectId}` : 'Set VITE_FIREBASE_* env vars'}
        />
      </div>

      {/* Capabilities + Firebase Web Config Card + Public Probe */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 sp-card rounded-xl p-5 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="text-base font-semibold text-[var(--sp-text)]">Railway Backend Capabilities</h2>
              <p className="text-xs text-[var(--sp-muted)] mt-0.5">
                Reported live by <span className="font-mono-tabular">GET /api/health</span>
                {healthCheckedAt ? ` · Checked ${healthCheckedAt}` : ''}
              </p>
            </div>
            <Server className="w-5 h-5 text-[var(--sp-accent)] shrink-0" />
          </div>

          {health?.capabilities && health.capabilities.length > 0 ? (
            <div className="flex flex-wrap gap-2 text-xs font-mono-tabular text-[var(--sp-text)]">
              {health.capabilities.map((cap) => (
                <span key={cap} className="px-2.5 py-1 rounded bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                  {cap}
                </span>
              ))}
            </div>
          ) : (
            <p className="text-xs text-[var(--sp-muted)]">No live capability list received yet.</p>
          )}

          <div className="pt-3 border-t border-[var(--sp-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="text-xs text-[var(--sp-muted)]">
              {publicCheck.giftsCount !== undefined
                ? `Public read check: ${publicCheck.giftsCount} gifts · ${publicCheck.roomsCount} rooms · ${publicCheck.videosCount} videos`
                : publicCheck.error
                ? `Public check error: ${publicCheck.error}`
                : 'Test read-only public Railway endpoints (/api/gifts, /api/rooms, /api/videos).'}
            </div>
            <button
              type="button"
              disabled={publicCheck.loading}
              onClick={() => void runPublicReadCheck()}
              className="sp-btn-ghost px-3.5 py-2 rounded-lg text-xs font-medium shrink-0 disabled:opacity-50"
            >
              {publicCheck.loading ? 'Testing...' : 'Test Public Read'}
            </button>
          </div>
        </div>

        <div className="sp-card rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-base font-semibold text-[var(--sp-text)]">Firebase Client SDK</h2>
            {firebaseConfig.configured ? (
              <CheckCircle2 className="w-5 h-5 text-emerald-400" />
            ) : (
              <ShieldAlert className="w-5 h-5 text-amber-400" />
            )}
          </div>
          {firebaseConfig.configured ? (
            <div className="text-xs text-[var(--sp-muted)] space-y-1.5">
              <div>Status: <span className="text-emerald-400 font-medium">Configured</span></div>
              <div>Project: <span className="font-mono-tabular text-[var(--sp-text)]">{firebaseConfig.projectId}</span></div>
              <div>Auth Domain: <span className="font-mono-tabular text-[var(--sp-text)]">{firebaseConfig.authDomain}</span></div>
              <button
                type="button"
                onClick={() => setLoginModalOpen(true)}
                className="sp-btn-primary w-full mt-2 px-3 py-2 rounded-lg text-xs font-medium"
              >
                {authStatus === 'authorized' ? 'Manage Session' : 'Sign In with Firebase'}
              </button>
            </div>
          ) : (
            <div className="text-xs text-[var(--sp-muted)] space-y-2">
              <p>Add these public client env vars (no admin secrets) to enable real sign-in:</p>
              <div className="font-mono-tabular text-[11px] text-amber-300 space-y-0.5">
                {firebaseConfig.missingKeys.map((k) => (
                  <div key={k}>• {k}</div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Exact Endpoint Mapping Table */}
      <div className="sp-card rounded-xl overflow-hidden">
        <div className="px-5 py-4 border-b border-[var(--sp-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <h2 className="text-base font-semibold text-[var(--sp-text)]">Verified Railway Endpoint Mapping</h2>
            <p className="text-xs text-[var(--sp-muted)] mt-0.5">
              Only paths directly verified against Railway are called. Missing routes are marked pending instead of guessing.
            </p>
          </div>
          <span className="text-xs text-[var(--sp-accent)] font-mono-tabular whitespace-nowrap">
            {ENDPOINT_REGISTRY.filter((e) => e.status !== 'pending-schema').length} verified · {ENDPOINT_REGISTRY.filter((e) => e.status === 'pending-schema').length} pending
          </span>
        </div>

        <DataTable
          rows={ENDPOINT_REGISTRY.map((e, i) => ({ ...e, id: `${e.module}-${i}` }))}
          columns={[
            { key: 'module', label: 'Module', render: (e) => <span className="font-medium text-[var(--sp-text)]">{e.module}</span> },
            { key: 'method', label: 'Method', render: (e) => <span className="font-mono-tabular text-xs text-[var(--sp-accent)]">{e.method}</span> },
            { key: 'path', label: 'Endpoint Path', render: (e) => <span className="font-mono-tabular text-xs text-[var(--sp-text)]">{e.path}</span> },
            { key: 'auth', label: 'Auth', render: (e) => <span className="text-xs text-[var(--sp-muted)]">{e.auth}</span> },
            {
              key: 'status',
              label: 'Status',
              render: (e) => (
                <StatusText
                  label={
                    e.status === 'verified-public'
                      ? 'Verified (200)'
                      : e.status === 'verified-protected'
                      ? 'Verified (401 Auth)'
                      : 'Pending Schema'
                  }
                  tone={e.status === 'verified-public' ? 'success' : e.status === 'verified-protected' ? 'info' : 'warning'}
                />
              ),
            },
            { key: 'notes', label: 'Notes', render: (e) => <span className="text-xs text-[var(--sp-muted)]">{e.notes}</span> },
          ]}
        />
      </div>
    </div>
  );
};
