import React, { useMemo, useState } from 'react';
import { BadgeCheck, Edit3, Eye, ShieldAlert, ShieldCheck, Snowflake } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import type { AccountStatus, UserRecord } from '../../types/admin';
import {
  AvatarImage,
  ConfirmDialog,
  DataTable,
  FieldLabel,
  FilterTabs,
  Modal,
  PageHeader,
  SearchInput,
  StatusText,
  ToggleSwitch,
} from '../ui/Primitives';

export const UsersPage: React.FC = () => {
  const { users, updateUser, activeSubTab, pushToast } = useAdmin();
  const [tab, setTab] = useState<string>(activeSubTab ?? 'all');
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<'ALL' | AccountStatus>('ALL');
  const [selectedUser, setSelectedUser] = useState<UserRecord | null>(null);
  const [editingUser, setEditingUser] = useState<UserRecord | null>(null);
  const [editDraft, setEditDraft] = useState<{
    displayName: string;
    email: string;
    role: UserRecord['role'];
    vipTier: number;
    level: number;
    notes: string;
  } | null>(null);
  const [confirmState, setConfirmState] = useState<{
    user: UserRecord;
    action: 'Suspend' | 'Unsuspend' | 'Ban' | 'Unban' | 'Freeze' | 'Unfreeze';
  } | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return users.filter((u) => {
      if (tab === 'verified' && !u.blueBadge && !u.verified) return false;
      if (tab === 'vip' && u.vipTier === 0) return false;
      if (tab === 'restricted' && !['Suspended', 'Banned', 'Frozen'].includes(u.status)) return false;
      if (statusFilter !== 'ALL' && u.status !== statusFilter) return false;
      if (!q) return true;
      return (
        u.username.toLowerCase().includes(q) ||
        u.displayName.toLowerCase().includes(q) ||
        u.id.toLowerCase().includes(q) ||
        u.email.toLowerCase().includes(q)
      );
    });
  }, [query, statusFilter, tab, users]);

  const liveSelected = selectedUser ? users.find((u) => u.id === selectedUser.id) ?? null : null;

  const handleToggleBlueBadge = (user: UserRecord) => {
    const next = !user.blueBadge;
    updateUser(user.id, { blueBadge: next }, next ? 'Granted Blue Verified Badge' : 'Revoked Blue Verified Badge');
    pushToast({
      title: next ? 'Blue Badge enabled' : 'Blue Badge removed',
      detail: `${user.displayName} (@${user.username})`,
      tone: 'success',
    });
  };

  const openEdit = (user: UserRecord) => {
    setEditingUser(user);
    setEditDraft({
      displayName: user.displayName,
      email: user.email,
      role: user.role,
      vipTier: user.vipTier,
      level: user.level,
      notes: user.notes,
    });
  };

  const saveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser || !editDraft) return;
    updateUser(editingUser.id, editDraft, 'Edited user profile information');
    pushToast({ title: 'User updated', detail: editDraft.displayName, tone: 'success' });
    setEditingUser(null);
  };

  const executeRestriction = () => {
    if (!confirmState) return;
    const { user, action } = confirmState;
    const nextStatus: AccountStatus =
      action === 'Suspend'
        ? 'Suspended'
        : action === 'Ban'
        ? 'Banned'
        : action === 'Freeze'
        ? 'Frozen'
        : 'Active';
    updateUser(user.id, { status: nextStatus, online: nextStatus === 'Active' ? user.online : false }, `${action} account`);
    pushToast({
      title: `Account ${action.toLowerCase()} action applied`,
      detail: `${user.displayName} is now ${nextStatus} (demo).`,
      tone: nextStatus === 'Active' ? 'success' : 'warning',
    });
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

  return (
    <div className="space-y-6">
      <PageHeader
        meta="People & Broadcast · Independent Blue Badge Control"
        title="User Management"
        subtitle="Inspect profiles, wallets, gift/PK history, agency & CP records, device sessions, restrictions, and toggle Blue Verified Badges per user."
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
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
            placeholder="Search username or user ID..."
            className="sm:w-64"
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
        </div>
      </div>

      <div className="sp-card rounded-xl overflow-hidden">
        <DataTable
          rows={filtered}
          onResetFilters={() => {
            setQuery('');
            setStatusFilter('ALL');
            setTab('all');
          }}
          columns={[
            {
              key: 'user',
              label: 'User',
              render: (u) => (
                <div className="flex items-center gap-3 min-w-[210px]">
                  <AvatarImage src={u.avatar} name={u.displayName} size="md" goldRing={u.vipTier >= 6} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5">
                      <span className="font-medium text-[var(--sp-text)] truncate">{u.displayName}</span>
                      {u.blueBadge && (
                        <BadgeCheck className="w-4 h-4 text-sky-400 shrink-0" aria-label="Blue Verified Badge" />
                      )}
                    </div>
                    <div className="text-xs text-[var(--sp-muted)] font-mono-tabular">
                      @{u.username} · {u.id}
                    </div>
                  </div>
                </div>
              ),
            },
            {
              key: 'blueBadge',
              label: 'Blue Badge',
              align: 'center',
              render: (u) => (
                <div className="inline-flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                  <ToggleSwitch
                    checked={u.blueBadge}
                    onChange={() => handleToggleBlueBadge(u)}
                    label={`Toggle blue verified badge for ${u.displayName}`}
                  />
                </div>
              ),
            },
            {
              key: 'status',
              label: 'Account / Presence',
              render: (u) => (
                <div>
                  <StatusText label={u.status} tone={statusTone(u.status)} />
                  <div className="text-[11px] text-[var(--sp-muted)] mt-0.5">
                    {u.online ? 'Online now' : `Offline · ${u.lastLogin}`}
                  </div>
                </div>
              ),
            },
            {
              key: 'level',
              label: 'Level / VIP',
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
              key: 'wallet',
              label: 'Coins',
              align: 'right',
              render: (u) => (
                <div className="font-mono-tabular text-xs">
                  <div className="text-[var(--sp-accent)] font-medium">{u.coins.toLocaleString()}</div>
                  <div className="text-[var(--sp-muted)]">{(u.diamonds / 1000).toFixed(0)}k dia</div>
                </div>
              ),
            },
            {
              key: 'agency',
              label: 'Agency / CP',
              render: (u) => (
                <div className="text-xs max-w-[160px]">
                  <div className="text-[var(--sp-text)] truncate">{u.agencyName ?? '—'}</div>
                  <div className="text-[var(--sp-muted)] truncate">
                    {u.cpPartnerName ? `CP: ${u.cpPartnerName}` : 'No CP'}
                  </div>
                </div>
              ),
            },
            {
              key: 'actions',
              label: 'Actions',
              align: 'right',
              render: (u) => (
                <div className="inline-flex items-center gap-1.5 justify-end">
                  <button
                    type="button"
                    onClick={() => setSelectedUser(u)}
                    className="sp-btn-ghost p-2 rounded-lg text-[var(--sp-muted)] hover:text-[var(--sp-text)]"
                    title="View profile details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => openEdit(u)}
                    className="sp-btn-ghost p-2 rounded-lg text-[var(--sp-muted)] hover:text-[var(--sp-text)]"
                    title="Edit user information"
                  >
                    <Edit3 className="w-4 h-4" />
                  </button>
                </div>
              ),
            },
          ]}
        />
      </div>

      {/* User Detail Modal */}
      <Modal
        open={Boolean(liveSelected)}
        onClose={() => setSelectedUser(null)}
        title={liveSelected ? liveSelected.displayName : ''}
        subtitle={liveSelected ? `@${liveSelected.username} · ${liveSelected.id} · ${liveSelected.country}` : ''}
        width="lg"
      >
        {liveSelected && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[var(--sp-border-subtle)]">
              <div className="flex items-center gap-4">
                <AvatarImage src={liveSelected.avatar} name={liveSelected.displayName} size="xl" goldRing={liveSelected.vipTier >= 6} />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-lg font-semibold text-[var(--sp-text)]">{liveSelected.displayName}</span>
                    {liveSelected.blueBadge && <BadgeCheck className="w-5 h-5 text-sky-400" />}
                  </div>
                  <p className="text-xs text-[var(--sp-muted)] mt-0.5">
                    {liveSelected.role} · Joined {liveSelected.joinedAt} · {liveSelected.email}
                  </p>
                  <div className="mt-2">
                    <StatusText label={`${liveSelected.status} · ${liveSelected.online ? 'Online' : 'Offline'}`} tone={statusTone(liveSelected.status)} />
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3 px-4 py-3 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div>
                  <div className="text-xs font-medium text-[var(--sp-text)]">Blue Verified Badge</div>
                  <div className="text-[11px] text-[var(--sp-muted)]">Independent per-user control</div>
                </div>
                <ToggleSwitch
                  checked={liveSelected.blueBadge}
                  onChange={() => handleToggleBlueBadge(liveSelected)}
                  label="Toggle Blue Verified Badge"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 text-sm">
              <div className="p-3.5 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="text-xs text-[var(--sp-muted)]">Coin Balance</div>
                <div className="text-lg font-semibold font-mono-tabular text-[var(--sp-accent)] mt-1">
                  {liveSelected.coins.toLocaleString()}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="text-xs text-[var(--sp-muted)]">Diamonds Earned</div>
                <div className="text-lg font-semibold font-mono-tabular text-[var(--sp-text)] mt-1">
                  {liveSelected.diamonds.toLocaleString()}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="text-xs text-[var(--sp-muted)]">Gift History</div>
                <div className="text-xs font-mono-tabular text-[var(--sp-text)] mt-2">
                  Sent: {liveSelected.giftsSentCount.toLocaleString()}
                  <br />
                  Recv: {liveSelected.giftsReceivedCount.toLocaleString()}
                </div>
              </div>
              <div className="p-3.5 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="text-xs text-[var(--sp-muted)]">PK Record</div>
                <div className="text-xs font-mono-tabular text-[var(--sp-text)] mt-2">
                  Wins: {liveSelected.pkWins}
                  <br />
                  Losses: {liveSelected.pkLosses}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-2 p-4 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="font-medium text-[var(--sp-text)] text-sm">Agency, CP &amp; VIP</div>
                <div className="flex justify-between">
                  <span className="text-[var(--sp-muted)]">Agency</span>
                  <span className="text-[var(--sp-text)]">{liveSelected.agencyName ?? 'None'}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--sp-muted)]">CP Partner</span>
                  <span className="text-[var(--sp-text)]">
                    {liveSelected.cpPartnerName ? `${liveSelected.cpPartnerName} (Lvl ${liveSelected.cpLevel})` : 'None'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--sp-muted)]">VIP Status</span>
                  <span className="text-[var(--sp-accent)]">
                    {liveSelected.vipTier > 0 ? `VIP ${liveSelected.vipTier} (exp ${liveSelected.vipExpiry})` : 'None'}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--sp-muted)]">Identity Verified</span>
                  <span className="text-[var(--sp-text)]">{liveSelected.verified ? 'Verified' : 'Unverified'}</span>
                </div>
              </div>

              <div className="space-y-2 p-4 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
                <div className="font-medium text-[var(--sp-text)] text-sm">Device &amp; Session</div>
                {liveSelected.devices.map((d) => (
                  <div key={d.deviceId} className="space-y-1">
                    <div className="flex justify-between">
                      <span className="text-[var(--sp-muted)]">Device</span>
                      <span className="text-[var(--sp-text)]">{d.model} ({d.type})</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--sp-muted)]">App Version</span>
                      <span className="font-mono-tabular text-[var(--sp-text)]">{d.appVersion}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--sp-muted)]">Location</span>
                      <span className="text-[var(--sp-text)]">{d.location}</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[var(--sp-muted)]">Last Active</span>
                      <span className="text-[var(--sp-text)]">{d.lastActive}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="p-4 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
              <div className="text-xs font-medium text-[var(--sp-muted)] mb-1">Admin Notes</div>
              <p className="text-sm text-[var(--sp-text)]">{liveSelected.notes || 'No notes recorded.'}</p>
            </div>

            <div className="pt-4 border-t border-[var(--sp-border-subtle)] flex flex-wrap items-center gap-2.5">
              <button
                type="button"
                onClick={() => openEdit(liveSelected)}
                className="sp-btn-primary px-4 py-2 rounded-lg text-xs font-medium min-h-[38px]"
              >
                Edit Profile
              </button>
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    user: liveSelected,
                    action: liveSelected.status === 'Suspended' ? 'Unsuspend' : 'Suspend',
                  })
                }
                className="sp-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium min-h-[38px] text-amber-400"
              >
                <ShieldAlert className="w-3.5 h-3.5" />
                {liveSelected.status === 'Suspended' ? 'Unsuspend' : 'Suspend'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    user: liveSelected,
                    action: liveSelected.status === 'Frozen' ? 'Unfreeze' : 'Freeze',
                  })
                }
                className="sp-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium min-h-[38px] text-sky-400"
              >
                <Snowflake className="w-3.5 h-3.5" />
                {liveSelected.status === 'Frozen' ? 'Unfreeze Wallet' : 'Freeze Account'}
              </button>
              <button
                type="button"
                onClick={() =>
                  setConfirmState({
                    user: liveSelected,
                    action: liveSelected.status === 'Banned' ? 'Unban' : 'Ban',
                  })
                }
                className="sp-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium min-h-[38px] text-rose-400"
              >
                <ShieldCheck className="w-3.5 h-3.5" />
                {liveSelected.status === 'Banned' ? 'Unban Account' : 'Ban Account'}
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Edit User Modal */}
      <Modal
        open={Boolean(editingUser && editDraft)}
        onClose={() => setEditingUser(null)}
        title="Edit User Information"
        subtitle={editingUser ? `${editingUser.id} · @${editingUser.username}` : ''}
      >
        {editDraft && (
          <form onSubmit={saveEdit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Display Name" />
                <input
                  required
                  value={editDraft.displayName}
                  onChange={(e) => setEditDraft({ ...editDraft, displayName: e.target.value })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <FieldLabel label="Email" />
                <input
                  type="email"
                  required
                  value={editDraft.email}
                  onChange={(e) => setEditDraft({ ...editDraft, email: e.target.value })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <FieldLabel label="Role" />
                <select
                  value={editDraft.role}
                  onChange={(e) => setEditDraft({ ...editDraft, role: e.target.value as UserRecord['role'] })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm"
                >
                  <option value="Host">Host</option>
                  <option value="Listener">Listener</option>
                  <option value="VIP Patron">VIP Patron</option>
                  <option value="Agency Rep">Agency Rep</option>
                </select>
              </div>
              <div className="grid grid-cols-2 gap-2.5">
                <div>
                  <FieldLabel label="Level" />
                  <input
                    type="number"
                    min={1}
                    max={100}
                    value={editDraft.level}
                    onChange={(e) => setEditDraft({ ...editDraft, level: Number(e.target.value) })}
                    className="sp-input w-full rounded-lg px-3 py-2 text-sm tabular-nums"
                  />
                </div>
                <div>
                  <FieldLabel label="VIP Tier" />
                  <input
                    type="number"
                    min={0}
                    max={8}
                    value={editDraft.vipTier}
                    onChange={(e) => setEditDraft({ ...editDraft, vipTier: Number(e.target.value) })}
                    className="sp-input w-full rounded-lg px-3 py-2 text-sm tabular-nums"
                  />
                </div>
              </div>
            </div>
            <div>
              <FieldLabel label="Internal User Notes" />
              <textarea
                rows={3}
                value={editDraft.notes}
                onChange={(e) => setEditDraft({ ...editDraft, notes: e.target.value })}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditingUser(null)}
                className="sp-btn-ghost px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
              >
                Cancel
              </button>
              <button type="submit" className="sp-btn-primary px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]">
                Save Changes
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(confirmState)}
        onClose={() => setConfirmState(null)}
        onConfirm={executeRestriction}
        title={confirmState ? `${confirmState.action} ${confirmState.user.displayName}?` : ''}
        description={
          confirmState
            ? `This will apply the ${confirmState.action.toLowerCase()} account restriction to ${confirmState.user.id} in the local demo environment.`
            : ''
        }
        confirmLabel={confirmState?.action ?? 'Confirm'}
        destructive={confirmState ? ['Ban', 'Suspend', 'Freeze'].includes(confirmState.action) : true}
      />
    </div>
  );
};
