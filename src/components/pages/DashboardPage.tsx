import React from 'react';
import {
  AlertTriangle,
  ArrowUpRight,
  BadgeCheck,
  RefreshCw,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import { AvatarImage, EmptyState, MetricCard, PageHeader, StatusText } from '../ui/Primitives';

function readMetric(source: Record<string, unknown> | null, keys: string[]): string | null {
  if (!source) return null;
  for (const key of keys) {
    const val = source[key];
    if (typeof val === 'number' && Number.isFinite(val)) return val.toLocaleString();
    if (typeof val === 'string' && val.trim()) return val.trim();
  }
  // Check common nested wrapper objects (e.g. { stats: {...}, summary: {...}, counts: {...} })
  for (const nestedKey of ['stats', 'summary', 'counts', 'metrics', 'totals', 'data']) {
    const nested = source[nestedKey];
    if (nested && typeof nested === 'object') {
      const obj = nested as Record<string, unknown>;
      for (const key of keys) {
        const val = obj[key];
        if (typeof val === 'number' && Number.isFinite(val)) return val.toLocaleString();
        if (typeof val === 'string' && val.trim()) return val.trim();
      }
    }
  }
  return null;
}

export const DashboardPage: React.FC = () => {
  const {
    users,
    partyRooms,
    gifts,
    agencies,
    cpAccounts,
    transactions,
    auditLogs,
    liveDashboard,
    liveErrors,
    liveSyncing,
    liveSyncedAt,
    syncAllLiveData,
    navigate,
  } = useAdmin();

  const { health, healthError, backendUrl } = useAuth();

  const dashError = liveErrors.dashboard;

  const totalUsersValue =
    readMetric(liveDashboard, ['totalUsers', 'usersCount', 'registeredUsers']) ??
    (users.length > 0 ? users.length.toLocaleString() : '—');

  const onlineUsersValue =
    readMetric(liveDashboard, ['onlineUsers', 'activeUsers']) ??
    (users.length > 0 ? users.filter((u) => u.online).length.toLocaleString() : '—');

  const revenueValue =
    readMetric(liveDashboard, ['totalRevenue', 'revenue', 'grossRevenue']) ?? '—';

  const coinsIssuedValue =
    readMetric(liveDashboard, ['totalCoinsIssued', 'coinsIssued', 'totalCoins']) ?? '—';

  const liveHostsValue =
    readMetric(liveDashboard, ['totalHosts', 'liveHosts', 'activeHosts']) ?? '—';

  const activeLiveRoomsValue =
    readMetric(liveDashboard, ['activeLiveRooms', 'liveRooms', 'activeStreams']) ?? '—';

  const activePartyRoomsValue =
    readMetric(liveDashboard, ['activePartyRooms', 'partyRooms', 'activeRooms', 'roomsCount']) ??
    (partyRooms.length > 0 ? partyRooms.filter((r) => r.active).length.toLocaleString() : '—');

  const ongoingPkValue =
    readMetric(liveDashboard, ['ongoingPkBattles', 'activePkBattles', 'pkBattles']) ?? '—';

  const totalAgenciesValue =
    readMetric(liveDashboard, ['totalAgencies', 'agenciesCount', 'gencCount']) ??
    (agencies.length > 0 ? agencies.length.toLocaleString() : '—');

  const cpCountValue =
    readMetric(liveDashboard, ['totalCpAccounts', 'cpCount', 'cpAccounts']) ??
    (cpAccounts.length > 0 ? cpAccounts.length.toLocaleString() : '—');

  const vipCountValue =
    readMetric(liveDashboard, ['vipMembers', 'totalVipUsers', 'vipCount']) ?? '—';

  const giftCountValue =
    readMetric(liveDashboard, ['giftTransactions', 'giftsCount', 'totalGifts']) ??
    (gifts.length > 0 ? gifts.length.toLocaleString() : '—');

  const topHosts = [...users]
    .filter((u) => u.role === 'Host')
    .sort((a, b) => b.diamonds - a.diamonds)
    .slice(0, 4);

  const topAgencies = [...agencies]
    .filter((a) => a.status === 'Active')
    .sort((a, b) => b.monthlyDiamonds - a.monthlyDiamonds)
    .slice(0, 4);

  const services = [
    {
      name: 'Railway API Server',
      provider: backendUrl,
      status: health?.ok ? 'Online' : healthError ? 'Error' : 'Checking',
      tone: (health?.ok ? 'success' : healthError ? 'danger' : 'muted') as 'success' | 'danger' | 'muted',
    },
    {
      name: 'Firebase Admin SDK',
      provider: health?.firebaseAdminCredentialSource || 'Server-side Auth',
      status: health ? (health.firebaseAdminReady ? 'Ready' : 'Not Ready') : 'Unknown',
      tone: (health?.firebaseAdminReady ? 'success' : 'warning') as 'success' | 'warning',
    },
    {
      name: 'Owner Authorization',
      provider: 'GET /api/admin/me',
      status: health ? (health.ownerAdminConfigured ? 'Configured' : 'Missing') : 'Unknown',
      tone: (health?.ownerAdminConfigured ? 'success' : 'warning') as 'success' | 'warning',
    },
    {
      name: 'Agora RTC',
      provider: 'Live & Audio Rooms',
      status: health ? (health.agoraConfigured ? 'Configured' : 'Off') : 'Unknown',
      tone: (health?.agoraConfigured ? 'success' : 'muted') as 'success' | 'muted',
    },
    {
      name: 'Persistence Layer',
      provider: 'Production Database',
      status: health ? (health.persistenceConfigured ? 'Configured' : 'Off') : 'Unknown',
      tone: (health?.persistenceConfigured ? 'success' : 'warning') as 'success' | 'warning',
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        meta={`Production Railway Data${liveSyncedAt ? ` · Last synced ${liveSyncedAt}` : ''}`}
        title="Command Dashboard"
        subtitle="Live operational overview sourced directly from verified Railway admin endpoints. Absent metrics display — until returned by the backend."
        actions={
          <button
            type="button"
            disabled={liveSyncing}
            onClick={() => void syncAllLiveData()}
            className="sp-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium min-h-[38px] disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${liveSyncing ? 'animate-spin' : ''}`} />
            {liveSyncing ? 'Syncing...' : 'Refresh Production Data'}
          </button>
        }
      />

      {dashError && (
        <div className="p-4 rounded-xl bg-rose-950/35 border border-rose-700/50 text-sm text-rose-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
          <div>
            <div className="font-semibold">GET /api/admin/dashboard failed</div>
            <p className="text-xs text-rose-200/85 mt-0.5">{dashError}</p>
          </div>
        </div>
      )}

      {/* Core Live Metrics */}
      <section aria-label="Core platform metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Registered Users"
          value={totalUsersValue}
          hint={users.length > 0 ? `${users.length.toLocaleString()} loaded from /api/admin/users` : 'From /api/admin/dashboard'}
        />
        <MetricCard
          label="Active / Online Users"
          value={onlineUsersValue}
          hint="Live value from backend"
        />
        <MetricCard
          label="Platform Revenue"
          value={revenueValue}
          hint="No simulated values shown"
          gold
        />
        <MetricCard
          label="Total Coins Issued"
          value={coinsIssuedValue}
          hint={`${giftCountValue} gift records/tx`}
          gold
        />
      </section>

      <section aria-label="Operational ecosystem metrics" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <MetricCard label="Live Hosts" value={liveHostsValue} hint="Pending /live route if —" />
        <MetricCard label="Active Live Rooms" value={activeLiveRoomsValue} hint="From backend dashboard" />
        <MetricCard label="Active Party Rooms" value={activePartyRoomsValue} hint={`${partyRooms.length} loaded rooms`} />
        <MetricCard label="Ongoing PK Battles" value={ongoingPkValue} hint="Pending /pk route if —" />
        <MetricCard label="GenC / Agencies" value={totalAgenciesValue} hint={`${agencies.filter((a) => a.status === 'Pending').length} pending review`} />
        <MetricCard label="CP / VIP Accounts" value={`${cpCountValue} / ${vipCountValue}`} hint="Production ledger" gold />
      </section>

      {/* Live Feeds & Leaderboards */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="sp-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[var(--sp-text)]">Audit Activity Feed</h2>
            <button
              type="button"
              onClick={() => navigate('security')}
              className="text-xs text-[var(--sp-accent)] hover:underline"
            >
              Audit Logs
            </button>
          </div>
          {auditLogs.length === 0 ? (
            <EmptyState
              title="No audit events returned"
              description={liveErrors.security ?? 'GET /api/admin/audit returned 0 records.'}
            />
          ) : (
            <div className="divide-y divide-[var(--sp-border-subtle)]">
              {auditLogs.slice(0, 6).map((item) => (
                <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="text-sm font-medium text-[var(--sp-text)] truncate">{item.action}</p>
                    <span className="text-[11px] text-[var(--sp-muted)] shrink-0 tabular-nums">{item.timestamp}</span>
                  </div>
                  <p className="text-xs text-[var(--sp-muted)] mt-0.5 truncate">
                    {item.module} · {item.actor}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="sp-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[var(--sp-text)]">Gift Catalogue Snapshot</h2>
            <button
              type="button"
              onClick={() => navigate('gifts', 'catalogue')}
              className="text-xs text-[var(--sp-accent)] hover:underline"
            >
              All Gifts
            </button>
          </div>
          {gifts.length === 0 ? (
            <EmptyState
              title="No gifts loaded"
              description={liveErrors.gifts ?? 'GET /api/admin/gifts returned 0 records.'}
            />
          ) : (
            <div className="divide-y divide-[var(--sp-border-subtle)]">
              {gifts.slice(0, 6).map((gift) => (
                <div key={gift.id} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--sp-text)] truncate">{gift.name}</div>
                    <p className="text-xs text-[var(--sp-muted)]">{gift.category}</p>
                  </div>
                  <span className="text-sm font-mono-tabular text-[var(--sp-accent)] shrink-0">
                    {gift.priceCoins.toLocaleString()} coins
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="sp-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[var(--sp-text)]">Hosts &amp; Agencies</h2>
            <button
              type="button"
              onClick={() => navigate('agencies', 'all')}
              className="text-xs text-[var(--sp-accent)] hover:underline"
            >
              Agencies
            </button>
          </div>
          {topHosts.length === 0 && topAgencies.length === 0 ? (
            <EmptyState
              title="No host or agency records"
              description={liveErrors.agencies ?? 'Production API returned no active hosts or agencies yet.'}
            />
          ) : (
            <div className="space-y-3">
              {topHosts.map((host) => (
                <div key={host.id} className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AvatarImage src={host.avatar} name={host.displayName} size="sm" goldRing={host.vipTier >= 6} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1">
                        <span className="text-sm font-medium text-[var(--sp-text)] truncate">{host.displayName}</span>
                        {host.blueBadge && <BadgeCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                      </div>
                      <p className="text-xs text-[var(--sp-muted)] truncate">{host.agencyName ?? 'Independent'}</p>
                    </div>
                  </div>
                  <span className="text-xs font-mono-tabular text-[var(--sp-text)] shrink-0">
                    {host.diamonds.toLocaleString()} dia
                  </span>
                </div>
              ))}
              {topAgencies.length > 0 && (
                <div className="pt-3 border-t border-[var(--sp-border-subtle)] space-y-2">
                  {topAgencies.map((ag) => (
                    <div key={ag.id} className="flex items-center justify-between text-xs gap-2">
                      <span className="text-[var(--sp-muted)] truncate">{ag.name}</span>
                      <span className="font-mono-tabular text-[var(--sp-accent)] shrink-0">
                        {ag.monthlyDiamonds.toLocaleString()} dia
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Recent Transactions & Live System Health */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 sp-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[var(--sp-text)]">Recent Wallet Transactions</h2>
            <button
              type="button"
              onClick={() => navigate('wallet', 'transactions')}
              className="inline-flex items-center gap-1 text-xs text-[var(--sp-accent)] hover:underline"
            >
              Open Wallet <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          {transactions.length === 0 ? (
            <EmptyState
              title="No transactions returned"
              description={liveErrors.wallet ?? 'GET /api/admin/wallet/transactions returned 0 records.'}
            />
          ) : (
            <div className="overflow-x-auto sp-scrollbar">
              <table className="w-full text-left text-sm min-w-[560px]">
                <thead>
                  <tr className="border-b border-[var(--sp-border-subtle)] text-xs text-[var(--sp-muted)]">
                    <th className="pb-2.5 font-medium">Reference</th>
                    <th className="pb-2.5 font-medium">User</th>
                    <th className="pb-2.5 font-medium">Type</th>
                    <th className="pb-2.5 font-medium text-right">Coins</th>
                    <th className="pb-2.5 font-medium text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[var(--sp-border-subtle)]">
                  {transactions.slice(0, 6).map((tx) => (
                    <tr key={tx.id} className="hover:bg-white/[0.02]">
                      <td className="py-3 font-mono-tabular text-xs text-[var(--sp-muted)]">{tx.id}</td>
                      <td className="py-3 font-medium text-[var(--sp-text)]">{tx.userName}</td>
                      <td className="py-3 text-xs text-[var(--sp-muted)]">{tx.type}</td>
                      <td
                        className={`py-3 text-right font-mono-tabular text-xs ${
                          tx.amountCoins >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {tx.amountCoins >= 0 ? '+' : ''}
                        {tx.amountCoins.toLocaleString()}
                      </td>
                      <td className="py-3 text-right">
                        <StatusText
                          label={tx.status}
                          tone={tx.status === 'Completed' ? 'success' : tx.status === 'Refunded' ? 'warning' : 'info'}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="sp-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[var(--sp-text)]">System Health</h2>
            <button
              type="button"
              onClick={() => navigate('system-health')}
              className="text-xs text-[var(--sp-accent)] hover:underline"
            >
              Integrations
            </button>
          </div>
          <p className="text-xs text-[var(--sp-muted)] mb-3">
            Live readiness reported by Railway <span className="font-mono-tabular">GET /api/health</span>.
          </p>
          <div className="divide-y divide-[var(--sp-border-subtle)]">
            {services.map((svc) => (
              <div key={svc.name} className="py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm text-[var(--sp-text)] truncate">{svc.name}</div>
                  <div className="text-[11px] text-[var(--sp-muted)] truncate">{svc.provider}</div>
                </div>
                <StatusText label={svc.status} tone={svc.tone} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
