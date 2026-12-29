import React, { useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  BadgeCheck,
  Ban,
  ChevronLeft,
  ChevronRight,
  Clock,
  Eye,
  Loader2,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  ShieldOff,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import { sunopartyApi } from '../../services/sunopartyApi';
import { adaptSingleUser } from '../../services/liveAdapters';
import type { AccountStatus, UserRecord } from '../../types/admin';
import {
  AvatarImage,
  DataTable,
  FieldLabel,
  FilterTabs,
  Modal,
  PageHeader,
  SearchInput,
  StatusText,
} from '../ui/Primitives';

type ModerationModalState =
  | { kind: 'ban'; user: UserRecord; unban: boolean }
  | { kind: 'suspend'; user: UserRecord; unsuspend: boolean }
  | { kind: 'verify'; user: UserRecord; verify: boolean };

function todayDateInput(): string {
  return new Date().toISOString().slice(0, 10);
}

export const UsersPage: React.FC = () => {
  const {
    users,
    transactions,
    auditLogs,
    activeSubTab,
    liveSyncing,
    liveErrors,
    syncAllLiveData,
    pushToast,
  } = useAdmin();

  const { authorizedEmail, adminMe, firebaseUser, idToken, refreshToken } = useAuth();

  const [tab, setTab] = useState<string>(activeSubTab ?? 'all');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AccountStatus>('ALL');
  const [verifyFilter, setVerifyFilter] = useState<'ALL' | 'VERIFIED' | 'UNVERIFIED'>('ALL');
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);

  const [selectedUserId, setSelectedUserId] = useState<string | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState<string | null>(null);
  const [detailUser, setDetailUser] = useState<UserRecord | null>(null);

  const [modModal, setModModal] = useState<ModerationModalState | null>(null);
  const [modReason, setModReason] = useState('');
  const [modStartDate, setModStartDate] = useState(todayDateInput());
  const [modExpiryDate, setModExpiryDate] = useState('');
  const [modConfirmed, setModConfirmed] = useState(false);
  const [modSubmitting, setModSubmitting] = useState(false);
  const [modError, setModError] = useState<string | null>(null);

  const isProtectedSuperAdmin = (u: UserRecord): boolean => {
    const emailMatch = u.email.trim().toLowerCase() === authorizedEmail.toLowerCase();
    const uidMatch =
      (adminMe?.uid && u.id === String(adminMe.uid)) ||
      (firebaseUser?.uid && u.id === firebaseUser.uid);
    return Boolean(emailMatch || uidMatch);
  };

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (tab === 'verified' && !u.blueBadge && !u.verified) return false;
      if (tab === 'vip' && u.vipTier === 0) return false;
      if (tab === 'restricted' && !['Suspended', 'Banned', 'Frozen'].includes(u.status)) return false;
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (verifyFilter === 'VERIFIED' && !u.verified && !u.blueBadge) return false;
      if (verifyFilter === 'UNVERIFIED' && (u.verified || u.blueBadge)) return false;
      if (!q) return true;
      return (
        u.id.toLowerCase().includes(q) ||
        u.username.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [query, statusFilter, tab, users, verifyFilter]);

  useEffect(() => {
    setPage(1);
  }, [query, statusFilter, tab, verifyFilter, pageSize]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, pageSize, safePage]);

  // Fetch live detail via verified GET /api/admin/users/:id whenever profile modal opens.
  useEffect(() => {
    if (!selectedUserId) {
      setDetailUser(null);
      setDetailError(null);
      setDetailLoading(false);
      return;
    }

    let cancelled = false;
    const loadDetail = async () => {
      setDetailLoading(true);
      setDetailError(null);
      const token = (await refreshToken(false)) ?? idToken;
      const res = await sunopartyApi.getUserById(selectedUserId, token);
      if (cancelled) return;
      if (res.ok && res.data) {
        const adapted = adaptSingleUser(res.data);
        setDetailUser(adapted);
      } else {
        setDetailUser(null);
        setDetailError(res.error ?? `GET /api/admin/users/${selectedUserId} failed (HTTP ${res.status}).`);
      }
      setDetailLoading(false);
    };

    void loadDetail();
    return () => {
      cancelled = true;
    };
  }, [idToken, refreshToken, selectedUserId]);

  const listSelected = selectedUserId ? users.find((u) => u.id === selectedUserId) ?? null : null;
  const activeProfile = detailUser ?? listSelected;

  const userTransactions = useMemo(() => {
    if (!activeProfile) return [];
    return transactions
      .filter((tx) => tx.userId === activeProfile.id)
      .slice(0, 10);
  }, [activeProfile, transactions]);

  const userAuditLogs = useMemo(() => {
    if (!activeProfile) return [];
    const targetId = activeProfile.id.toLowerCase();
    const targetEmail = activeProfile.email.toLowerCase();
    return auditLogs
      .filter(
        (log) =>
          log.target.toLowerCase().includes(targetId) ||
          (targetEmail !== '—' && log.target.toLowerCase().includes(targetEmail)) ||
          log.action.toLowerCase().includes(targetId)
      )
      .slice(0, 10);
  }, [activeProfile, auditLogs]);

  const openModerationModal = (state: ModerationModalState) => {
    if (isProtectedSuperAdmin(state.user)) {
      pushToast({
        title: 'Protected Super Admin account',
        detail: 'Restrictive or verification-removal actions cannot be executed against the authorized Super Admin account.',
        tone: 'warning',
      });
      return;
    }
    setModModal(state);
    setModReason('');
    setModStartDate(todayDateInput());
    setModExpiryDate('');
    setModConfirmed(false);
    setModError(null);
  };

  const handleModerationSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!modModal) return;

    if (isProtectedSuperAdmin(modModal.user)) {
      setModError('Protected Super Admin account: action blocked.');
      return;
    }

    if (!modConfirmed) {
      setModError('Please check the confirmation box before submitting.');
      return;
    }

    const requiresReason =
      (modModal.kind === 'ban' && !modModal.unban) ||
      (modModal.kind === 'suspend' && !modModal.unsuspend);

    if (requiresReason && !modReason.trim()) {
      setModError('A clear reason is required for this moderation action.');
      return;
    }

    if (
      modModal.kind === 'suspend' &&
      !modModal.unsuspend &&
      modExpiryDate &&
      modStartDate &&
      modExpiryDate < modStartDate
    ) {
      setModError('Suspension expiry date must be on or after the start date.');
      return;
    }

    // Verified route paths exist on Railway (PUT /api/admin/users/:id and POST /api/admin/users/:id/status),
    // but exact JSON request payload schemas are NOT verified because server.ts is not in this workspace.
    if (!sunopartyApi.USER_WRITE_SCHEMAS_VERIFIED) {
      const targetEndpoint =
        modModal.kind === 'verify'
          ? `PUT /api/admin/users/${modModal.user.id}`
          : `POST /api/admin/users/${modModal.user.id}/status`;
      setModError(
        `Action paused safely: ${targetEndpoint} exists on Railway (HTTP 401 without token), but its exact request JSON payload schema has not been verified from server.ts yet. No production data, wallet balance, or user record was modified.`
      );
      return;
    }

    setModSubmitting(true);
    setModError(null);
    const token = (await refreshToken(false)) ?? idToken;
    const res =
      modModal.kind === 'verify'
        ? await sunopartyApi.updateUserById(
            modModal.user.id,
            {
              verified: modModal.verify,
              reason: modReason.trim() || undefined,
            },
            token
          )
        : await sunopartyApi.updateUserStatus(
            modModal.user.id,
            modModal.kind === 'ban'
              ? {
                  status: modModal.unban ? 'active' : 'banned',
                  reason: modReason.trim() || undefined,
                  expiresAt: !modModal.unban && modExpiryDate ? modExpiryDate : null,
                }
              : {
                  status: modModal.unsuspend ? 'active' : 'suspended',
                  reason: modReason.trim() || undefined,
                  startsAt: !modModal.unsuspend && modStartDate ? modStartDate : null,
                  expiresAt: !modModal.unsuspend && modExpiryDate ? modExpiryDate : null,
                },
            token
          );

    setModSubmitting(false);

    if (!res.ok) {
      setModError(res.error ?? `Request failed (HTTP ${res.status}).`);
      return;
    }

    pushToast({
      title: 'User updated via Railway API',
      detail: `${modModal.user.displayName} (${modModal.user.id})`,
      tone: 'success',
    });
    setModModal(null);
    await syncAllLiveData();
    if (selectedUserId === modModal.user.id) {
      const refreshed = await sunopartyApi.getUserById(modModal.user.id, token);
      if (refreshed.ok && refreshed.data) {
        setDetailUser(adaptSingleUser(refreshed.data));
      }
    }
  };

  const statusTone = (status: AccountStatus) =>
    status === 'Active'
      ? 'success'
      : status === 'Inactive'
      ? 'muted'
      : status === 'Suspended'
      ? 'warning'
      : status === 'Frozen'
      ? 'info'
      : 'danger';

  const rangeStart = filtered.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const rangeEnd = Math.min(filtered.length, safePage * pageSize);

  return (
    <div className="space-y-6">
      <PageHeader
        meta="People & Broadcast · Verified GET /api/admin/users & /:id"
        title="User Management"
        subtitle="Inspect live user profiles, read-only wallet balances, agency & CP associations, transactions, moderation history, and schema-gated moderation controls."
        actions={
          <button
            type="button"
            disabled={liveSyncing}
            onClick={() => void syncAllLiveData()}
            className="sp-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium min-h-[38px] disabled:opacity-60"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${liveSyncing ? 'animate-spin' : ''}`} />
            {liveSyncing ? 'Refreshing...' : 'Refresh Users'}
          </button>
        }
      />

      {liveErrors.users && (
        <div className="p-4 rounded-xl bg-rose-950/35 border border-rose-700/50 text-sm text-rose-200 flex items-start gap-3">
          <AlertTriangle className="w-5 h-5 shrink-0 text-rose-400 mt-0.5" />
          <div>
            <div className="font-semibold">GET /api/admin/users failed</div>
            <p className="text-xs text-rose-200/85 mt-0.5">{liveErrors.users}</p>
          </div>
        </div>
      )}

      {!sunopartyApi.USER_WRITE_SCHEMAS_VERIFIED && (
        <div className="p-3.5 rounded-xl bg-amber-950/25 border border-amber-700/45 text-xs text-amber-200 flex items-start gap-2.5">
          <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
          <div className="leading-relaxed">
            <strong>Read-Only Safety Gate Active:</strong> Railway confirms{' '}
            <span className="font-mono-tabular">PUT /api/admin/users/:id</span> and{' '}
            <span className="font-mono-tabular">POST /api/admin/users/:id/status</span> exist (HTTP 401 without token),
            but exact request JSON payload schemas require <span className="font-mono-tabular">server.ts</span> inspection before enabling live writes. No wallet balances or user records can be altered here.
          </div>
        </div>
      )}

      <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-3">
        <FilterTabs
          tabs={[
            { id: 'all', label: 'All Users', count: users.length },
            { id: 'verified', label: 'Verified', count: users.filter((u) => u.blueBadge || u.verified).length },
            { id: 'vip', label: 'VIP Members', count: users.filter((u) => u.vipTier > 0).length },
            {
              id: 'restricted',
              label: 'Restricted',
              count: users.filter((u) => ['Suspended', 'Banned', 'Frozen'].includes(u.status)).length,
            },
          ]}
          active={tab}
          onChange={setTab}
        />

        <div className="flex flex-col sm:flex-row gap-2.5">
          <SearchInput
            value={query}
            onChange={setQuery}
            placeholder="Search UID, username, email, name..."
            className="sm:w-72"
          />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | AccountStatus)}
            className="sp-input rounded-lg px-3 py-2 text-sm min-h-[40px]"
            aria-label="Filter by account status"
          >
            <option value="ALL">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
            <option value="Suspended">Suspended</option>
            <option value="Frozen">Frozen</option>
            <option value="Banned">Banned</option>
          </select>
          <select
            value={verifyFilter}
            onChange={(e) => setVerifyFilter(e.target.value as 'ALL' | 'VERIFIED' | 'UNVERIFIED')}
            className="sp-input rounded-lg px-3 py-2 text-sm min-h-[40px]"
            aria-label="Filter by verification status"
          >
            <option value="ALL">All Verification</option>
            <option value="VERIFIED">Verified</option>
            <option value="UNVERIFIED">Unverified</option>
          </select>
        </div>
      </div>

      <div className="sp-card rounded-xl overflow-hidden">
        <DataTable
          rows={paginatedRows}
          loading={liveSyncing && users.length === 0}
          emptyTitle={users.length === 0 ? 'No production users returned' : 'No matching users'}
          emptyDescription={
            users.length === 0
              ? liveErrors.users ?? 'GET /api/admin/users returned 0 records.'
              : 'Try adjusting your search query or active filters.'
          }
          onResetFilters={
            users.length > 0
              ? () => {
                  setQuery('');
                  setStatusFilter('ALL');
                  setVerifyFilter('ALL');
                  setTab('all');
                }
              : undefined
          }
          onRowClick={(u) => setSelectedUserId(u.id)}
          columns={[
            {
              key: 'user',
              label: 'User',
              render: (u) => {
                const isSelf = isProtectedSuperAdmin(u);
                return (
                  <div className="flex items-center gap-3 min-w-[220px]">
                    <AvatarImage src={u.avatar} name={u.displayName} size="md" goldRing={u.vipTier >= 6 || isSelf} />
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="font-medium text-[var(--sp-text)] truncate">{u.displayName}</span>
                        {(u.blueBadge || u.verified) && (
                          <BadgeCheck className="w-4 h-4 text-sky-400 shrink-0" aria-label="Verified" />
                        )}
                        {isSelf && (
                          <span className="text-[10px] font-medium px-1.5 py-0.5 rounded bg-[var(--sp-accent)]/15 text-[var(--sp-accent)] border border-[var(--sp-accent)]/30 shrink-0">
                            Super Admin
                          </span>
                        )}
                      </div>
                      <div className="text-xs text-[var(--sp-muted)] font-mono-tabular truncate">
                        @{u.username} · {u.id}
                      </div>
                      {u.email !== '—' && (
                        <div className="text-[11px] text-[var(--sp-muted)] truncate">{u.email}</div>
                      )}
                    </div>
                  </div>
                );
              },
            },
            {
              key: 'status',
              label: 'Status',
              render: (u) => (
                <div className="space-y-0.5">
                  <StatusText label={u.status} tone={statusTone(u.status)} />
                  {u.status === 'Suspended' && u.suspensionExpiresAt && (
                    <div className="text-[11px] text-amber-300 font-mono-tabular">
                      Until {u.suspensionExpiresAt}
                    </div>
                  )}
                  {u.status === 'Banned' && u.banExpiresAt && (
                    <div className="text-[11px] text-rose-300 font-mono-tabular">
                      Until {u.banExpiresAt}
                    </div>
                  )}
                </div>
              ),
            },
            {
              key: 'verified',
              label: 'Verification',
              render: (u) => (
                <div className="text-xs space-y-0.5">
                  <StatusText
                    label={u.blueBadge || u.verified ? 'Verified' : 'Unverified'}
                    tone={u.blueBadge || u.verified ? 'info' : 'muted'}
                  />
                  {u.verifiedAt && (
                    <div className="text-[10px] text-[var(--sp-muted)] font-mono-tabular">
                      {u.verifiedAt}
                    </div>
                  )}
                </div>
              ),
            },
            {
              key: 'level',
              label: 'VIP / Level',
              render: (u) => (
                <div className="text-xs tabular-nums">
                  <div className="text-[var(--sp-text)] font-medium">Lvl {u.level}</div>
                  <div className={u.vipTier > 0 ? 'text-[var(--sp-accent)]' : 'text-[var(--sp-muted)]'}>
                    {u.vipTier > 0 ? `VIP ${u.vipTier}` : 'Standard'}
                  </div>
                </div>
              ),
            },
            {
              key: 'joined',
              label: 'Registered',
              render: (u) => (
                <span className="text-xs font-mono-tabular text-[var(--sp-muted)] whitespace-nowrap">
                  {u.joinedAt}
                </span>
              ),
            },
            {
              key: 'wallet',
              label: 'Coins (Read-Only)',
              align: 'right',
              render: (u) => (
                <div className="font-mono-tabular text-xs">
                  <div className="text-[var(--sp-accent)] font-medium">{u.coins.toLocaleString()}</div>
                  <div className="text-[var(--sp-muted)]">{u.diamonds.toLocaleString()} dia</div>
                </div>
              ),
            },
            {
              key: 'actions',
              label: 'Actions',
              align: 'right',
              render: (u) => (
                <div className="inline-flex items-center gap-1.5 justify-end" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => setSelectedUserId(u.id)}
                    className="sp-btn-ghost p-2 rounded-lg text-[var(--sp-muted)] hover:text-[var(--sp-text)]"
                    title="View profile details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                </div>
              ),
            },
          ]}
        />

        {/* Pagination Footer */}
        <div className="px-4 py-3 border-t border-[var(--sp-border-subtle)] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[var(--sp-muted)]">
          <div className="flex items-center gap-3">
            <span className="font-mono-tabular">
              Showing {rangeStart}–{rangeEnd} of {filtered.length}
            </span>
            <select
              value={pageSize}
              onChange={(e) => setPageSize(Number(e.target.value))}
              aria-label="Rows per page"
              className="sp-input rounded-md px-2 py-1 text-xs"
            >
              <option value={10}>10 / page</option>
              <option value={25}>25 / page</option>
              <option value={50}>50 / page</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={safePage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="sp-btn-ghost inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg disabled:opacity-40"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              Prev
            </button>
            <span className="font-mono-tabular text-[var(--sp-text)] px-1">
              {safePage} / {totalPages}
            </span>
            <button
              type="button"
              disabled={safePage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="sp-btn-ghost inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg disabled:opacity-40"
            >
              Next
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Detailed User Profile Modal */}
      <Modal
        open={Boolean(selectedUserId)}
        onClose={() => setSelectedUserId(null)}
        title={activeProfile ? activeProfile.displayName : 'User Profile'}
        subtitle={
          activeProfile
            ? `UID: ${activeProfile.id} · @${activeProfile.username} · ${activeProfile.country}`
            : selectedUserId ?? ''
        }
        width="xl"
      >
        {detailLoading && (
          <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)] flex items-center gap-2 text-xs text-[var(--sp-muted)]">
            <Loader2 className="w-3.5 h-3.5 animate-spin text-[var(--sp-accent)]" />
            <span>Loading latest profile from GET /api/admin/users/{selectedUserId}...</span>
          </div>
        )}

        {detailError && (
          <div className="mb-4 px-3.5 py-2.5 rounded-lg bg-rose-950/35 border border-rose-700/50 text-xs text-rose-200">
            Detail endpoint warning: {detailError} Showing cached list fields where available.
          </div>
        )}

        {activeProfile && (
          <div className="space-y-5">
            {/* Header Summary */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--sp-border-subtle)]">
              <div className="flex items-center gap-4 min-w-0">
                <AvatarImage
                  src={activeProfile.avatar}
                  name={activeProfile.displayName}
                  size="xl"
                  goldRing={activeProfile.vipTier >= 6 || isProtectedSuperAdmin(activeProfile)}
                />
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-lg font-semibold text-[var(--sp-text)]">{activeProfile.displayName}</span>
                    {(activeProfile.blueBadge || activeProfile.verified) && (
                      <BadgeCheck className="w-5 h-5 text-sky-400 shrink-0" />
                    )}
                    {isProtectedSuperAdmin(activeProfile) && (
                      <span className="text-[11px] font-medium px-2 py-0.5 rounded bg-[var(--sp-accent)]/15 text-[var(--sp-accent)] border border-[var(--sp-accent)]/30">
                        Protected Super Admin
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[var(--sp-muted)] mt-0.5 break-all">
                    UID: <span className="font-mono-tabular text-[var(--sp-text)]">{activeProfile.id}</span> · @{activeProfile.username}
                  </p>
                  <p className="text-xs text-[var(--sp-muted)] mt-0.5">
                    Email: <span className="text-[var(--sp-text)]">{activeProfile.email}</span>
                    {activeProfile.phone ? (
                      <>
                        {' · '}Phone: <span className="text-[var(--sp-text)] font-mono-tabular">{activeProfile.phone}</span>
                      </>
                    ) : null}
                  </p>
                  <div className="mt-2 flex flex-wrap items-center gap-3">
                    <StatusText
                      label={activeProfile.status}
                      tone={statusTone(activeProfile.status)}
                    />
                    <span className="text-[11px] text-[var(--sp-muted)] font-mono-tabular">
                      Joined {activeProfile.joinedAt}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-4 py-3 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)] text-xs space-y-1 shrink-0">
                <div className="text-[var(--sp-muted)]">Verification Status</div>
                <div className="font-medium text-[var(--sp-text)] flex items-center gap-1.5">
                  {activeProfile.verified || activeProfile.blueBadge ? (
                    <>
                      <BadgeCheck className="w-4 h-4 text-sky-400" />
                      <span>Verified</span>
                    </>
                  ) : (
                    <span>Unverified</span>
                  )}
                </div>
                {activeProfile.verifiedBy && (
                  <div className="text-[11px] text-[var(--sp-muted)]">By: {activeProfile.verifiedBy}</div>
                )}
                {activeProfile.verifiedAt && (
                  <div className="text-[11px] text-[var(--sp-muted)] font-mono-tabular">
                    At: {activeProfile.verifiedAt}
                  </div>
                )}
              </div>
            </div>

            {/* Active Ban / Suspension Status Banners */}
            {activeProfile.status === 'Banned' && (
              <div className="p-4 rounded-lg bg-rose-950/35 border border-rose-700/50 text-xs space-y-1">
                <div className="font-semibold text-rose-300 flex items-center gap-1.5">
                  <Ban className="w-4 h-4" />
                  Account Currently Banned
                </div>
                <div className="text-rose-100">Reason: {activeProfile.banReason || 'Not returned by backend'}</div>
                <div className="text-rose-200/80 font-mono-tabular">
                  Expiry: {activeProfile.banExpiresAt || 'Permanent / not specified'}
                </div>
              </div>
            )}

            {activeProfile.status === 'Suspended' && (
              <div className="p-4 rounded-lg bg-amber-950/35 border border-amber-700/50 text-xs space-y-1">
                <div className="font-semibold text-amber-300 flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  Temporary Suspension Active
                </div>
                <div className="text-amber-100">Reason: {activeProfile.suspensionReason || 'Not returned by backend'}</div>
                <div className="text-amber-200/80 font-mono-tabular">
                  Start: {activeProfile.suspensionStartedAt || '—'} · Expiry: {activeProfile.suspensionExpiresAt || '—'}
                </div>
              </div>
            )}

            {/* Read-only Wallet & Stats */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 text-sm">
              <div className="p-3.5 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="text-xs text-[var(--sp-muted)]">Coins (Read-Only)</div>
                <div className="text-lg font-semibold font-mono-tabular text-[var(--sp-accent)] mt-1">
                  {activeProfile.coins.toLocaleString()}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="text-xs text-[var(--sp-muted)]">Diamonds (Read-Only)</div>
                <div className="text-lg font-semibold font-mono-tabular text-[var(--sp-text)] mt-1">
                  {activeProfile.diamonds.toLocaleString()}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="text-xs text-[var(--sp-muted)]">VIP / User Level</div>
                <div className="text-base font-semibold font-mono-tabular text-[var(--sp-text)] mt-1">
                  {activeProfile.vipTier > 0 ? `VIP ${activeProfile.vipTier}` : 'No VIP'} · Lvl {activeProfile.level}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="text-xs text-[var(--sp-muted)]">Last Login</div>
                <div className="text-xs font-mono-tabular text-[var(--sp-text)] mt-2">
                  {activeProfile.lastLogin}
                </div>
              </div>
            </div>

            {/* Agency, CP & Notes */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2 p-4 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="font-medium text-[var(--sp-text)] text-sm">Agency &amp; CP Association</div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--sp-muted)]">Agency</span>
                  <span className="text-[var(--sp-text)] text-right">{activeProfile.agencyName ?? 'None'}</span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--sp-muted)]">CP Partner</span>
                  <span className="text-[var(--sp-text)] text-right">
                    {activeProfile.cpPartnerName
                      ? `${activeProfile.cpPartnerName}${activeProfile.cpLevel ? ` (Lvl ${activeProfile.cpLevel})` : ''}`
                      : 'None'}
                  </span>
                </div>
                <div className="flex justify-between gap-2">
                  <span className="text-[var(--sp-muted)]">VIP Expiry</span>
                  <span className="text-[var(--sp-accent)] font-mono-tabular">{activeProfile.vipExpiry ?? '—'}</span>
                </div>
              </div>

              <div className="space-y-2 p-4 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="font-medium text-[var(--sp-text)] text-sm">Admin Notes</div>
                <p className="text-[var(--sp-muted)] leading-relaxed">
                  {activeProfile.notes || 'No admin notes returned by backend.'}
                </p>
              </div>
            </div>

            {/* Recent Transactions (Read-Only from GET /api/admin/wallet/transactions) */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
              <div className="p-4 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="text-sm font-medium text-[var(--sp-text)] mb-3">
                  Recent Transactions (Read-Only)
                </div>
                {userTransactions.length === 0 ? (
                  <p className="text-xs text-[var(--sp-muted)]">
                    No matching transactions in the loaded wallet ledger.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--sp-border-subtle)] text-xs">
                    {userTransactions.map((tx) => (
                      <div key={tx.id} className="py-2 flex items-center justify-between gap-2">
                        <div className="min-w-0">
                          <div className="text-[var(--sp-text)] font-medium truncate">{tx.type}</div>
                          <div className="text-[11px] text-[var(--sp-muted)] font-mono-tabular">{tx.createdAt}</div>
                        </div>
                        <span
                          className={`font-mono-tabular shrink-0 ${
                            tx.amountCoins >= 0 ? 'text-emerald-400' : 'text-rose-400'
                          }`}
                        >
                          {tx.amountCoins >= 0 ? '+' : ''}
                          {tx.amountCoins.toLocaleString()}
                        </span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-4 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="text-sm font-medium text-[var(--sp-text)] mb-3">
                  Moderation &amp; Audit History
                </div>
                {userAuditLogs.length === 0 ? (
                  <p className="text-xs text-[var(--sp-muted)]">
                    No audit entries matched this UID in the loaded audit log.
                  </p>
                ) : (
                  <div className="divide-y divide-[var(--sp-border-subtle)] text-xs">
                    {userAuditLogs.map((log) => (
                      <div key={log.id} className="py-2 space-y-0.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[var(--sp-text)] font-medium truncate">{log.action}</span>
                          <span className="text-[10px] text-[var(--sp-muted)] font-mono-tabular shrink-0">
                            {log.timestamp}
                          </span>
                        </div>
                        <div className="text-[11px] text-[var(--sp-muted)] truncate">
                          By {log.actor} · {log.module}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>

            {/* Moderation & Verification Controls */}
            <div className="pt-4 border-t border-[var(--sp-border-subtle)] flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                disabled={isProtectedSuperAdmin(activeProfile) && (activeProfile.verified || activeProfile.blueBadge)}
                onClick={() =>
                  openModerationModal({
                    kind: 'verify',
                    user: activeProfile,
                    verify: !(activeProfile.verified || activeProfile.blueBadge),
                  })
                }
                className="sp-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium min-h-[38px] text-sky-400 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {activeProfile.verified || activeProfile.blueBadge ? (
                  <>
                    <ShieldOff className="w-3.5 h-3.5" />
                    Remove Verification
                  </>
                ) : (
                  <>
                    <BadgeCheck className="w-3.5 h-3.5" />
                    Verify User
                  </>
                )}
              </button>

              <button
                type="button"
                disabled={isProtectedSuperAdmin(activeProfile)}
                onClick={() =>
                  openModerationModal({
                    kind: 'suspend',
                    user: activeProfile,
                    unsuspend: activeProfile.status === 'Suspended',
                  })
                }
                className="sp-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium min-h-[38px] text-amber-400 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                {activeProfile.status === 'Suspended' ? 'Unsuspend Account' : 'Suspend Account'}
              </button>

              <button
                type="button"
                disabled={isProtectedSuperAdmin(activeProfile)}
                onClick={() =>
                  openModerationModal({
                    kind: 'ban',
                    user: activeProfile,
                    unban: activeProfile.status === 'Banned',
                  })
                }
                className="sp-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium min-h-[38px] text-rose-400 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                {activeProfile.status === 'Banned' ? (
                  <>
                    <ShieldCheck className="w-3.5 h-3.5" />
                    Unban Account
                  </>
                ) : (
                  <>
                    <Ban className="w-3.5 h-3.5" />
                    Ban Account
                  </>
                )}
              </button>

              {isProtectedSuperAdmin(activeProfile) && (
                <span className="text-[11px] text-[var(--sp-accent)] ml-auto">
                  Moderation locked for the Super Admin account.
                </span>
              )}
            </div>
          </div>
        )}
      </Modal>

      {/* Moderation / Verification Confirmation Modal */}
      <Modal
        open={Boolean(modModal)}
        onClose={() => setModModal(null)}
        title={
          !modModal
            ? ''
            : modModal.kind === 'ban'
            ? `${modModal.unban ? 'Unban' : 'Ban'} ${modModal.user.displayName}`
            : modModal.kind === 'suspend'
            ? `${modModal.unsuspend ? 'Unsuspend' : 'Suspend'} ${modModal.user.displayName}`
            : `${modModal.verify ? 'Verify' : 'Remove Verification for'} ${modModal.user.displayName}`
        }
        subtitle={
          modModal
            ? `UID: ${modModal.user.id} · Route: ${
                modModal.kind === 'verify'
                  ? `PUT /api/admin/users/${modModal.user.id}`
                  : `POST /api/admin/users/${modModal.user.id}/status`
              }`
            : ''
        }
        width="sm"
      >
        {modModal && (
          <form onSubmit={(e) => void handleModerationSubmit(e)} className="space-y-4">
            {modError && (
              <div className="p-3 rounded-lg bg-rose-950/35 border border-rose-700/50 text-xs text-rose-200 leading-relaxed">
                {modError}
              </div>
            )}

            {!sunopartyApi.USER_WRITE_SCHEMAS_VERIFIED && (
              <div className="p-3 rounded-lg bg-amber-950/25 border border-amber-700/45 text-xs text-amber-200 leading-relaxed">
                Submission is currently paused until the exact request payload schema in Railway{' '}
                <span className="font-mono-tabular">server.ts</span> is verified.
              </div>
            )}

            <div>
              <FieldLabel
                label={
                  modModal.kind === 'verify'
                    ? 'Audit Reason / Note (Optional)'
                    : modModal.kind === 'ban'
                    ? modModal.unban
                      ? 'Unban Reason (Optional)'
                      : 'Reason for Ban'
                    : modModal.unsuspend
                    ? 'Unsuspend Reason (Optional)'
                    : 'Reason for Suspension'
                }
              />
              <textarea
                rows={3}
                required={
                  (modModal.kind === 'ban' && !modModal.unban) ||
                  (modModal.kind === 'suspend' && !modModal.unsuspend)
                }
                value={modReason}
                onChange={(e) => setModReason(e.target.value)}
                placeholder="Document the moderation decision for the audit log..."
                className="sp-input w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>

            {modModal.kind === 'ban' && !modModal.unban && (
              <div>
                <FieldLabel label="Ban Expiry Date (Optional — leave blank for permanent)" />
                <input
                  type="date"
                  value={modExpiryDate}
                  onChange={(e) => setModExpiryDate(e.target.value)}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm font-mono-tabular"
                />
              </div>
            )}

            {modModal.kind === 'suspend' && !modModal.unsuspend && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <FieldLabel label="Start Date" />
                  <input
                    type="date"
                    required
                    value={modStartDate}
                    onChange={(e) => setModStartDate(e.target.value)}
                    className="sp-input w-full rounded-lg px-3 py-2 text-sm font-mono-tabular"
                  />
                </div>
                <div>
                  <FieldLabel label="Expiry Date" />
                  <input
                    type="date"
                    required
                    value={modExpiryDate}
                    onChange={(e) => setModExpiryDate(e.target.value)}
                    className="sp-input w-full rounded-lg px-3 py-2 text-sm font-mono-tabular"
                  />
                </div>
              </div>
            )}

            <label className="flex items-start gap-2.5 text-xs text-[var(--sp-muted)] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={modConfirmed}
                onChange={(e) => setModConfirmed(e.target.checked)}
                className="mt-0.5 accent-[var(--sp-primary)]"
              />
              <span>
                I confirm this action targets <strong className="text-[var(--sp-text)]">{modModal.user.id}</strong> and preserves existing user records, coins, wallets, and transactions.
              </span>
            </label>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setModModal(null)}
                className="sp-btn-ghost px-4 py-2 rounded-lg text-xs font-medium min-h-[38px]"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={modSubmitting}
                className={`px-4 py-2 rounded-lg text-xs font-medium min-h-[38px] inline-flex items-center gap-1.5 disabled:opacity-60 ${
                  (modModal.kind === 'ban' && !modModal.unban) ||
                  (modModal.kind === 'suspend' && !modModal.unsuspend)
                    ? 'bg-rose-600 hover:bg-rose-500 text-white'
                    : 'sp-btn-primary'
                }`}
              >
                {modSubmitting && <Loader2 className="w-3.5 h-3.5 animate-spin" />}
                {modModal.kind === 'ban'
                  ? modModal.unban
                    ? 'Confirm Unban'
                    : 'Confirm Ban'
                  : modModal.kind === 'suspend'
                  ? modModal.unsuspend
                    ? 'Confirm Unsuspend'
                    : 'Confirm Suspend'
                  : modModal.verify
                  ? 'Confirm Verify'
                  : 'Remove Verification'}
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
