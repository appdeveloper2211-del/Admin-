import React, { useState } from 'react';
import { Check, HeartHandshake, X } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import type { CpAccountRecord } from '../../types/admin';
import {
  ConfirmDialog,
  DataTable,
  FieldLabel,
  FilterTabs,
  MetricCard,
  PageHeader,
  StatusText,
  ToggleSwitch,
} from '../ui/Primitives';

export const CpManagementPage: React.FC = () => {
  const { cpAccounts, updateCpAccount, activeSubTab, pushToast } = useAdmin();
  const [tab, setTab] = useState(activeSubTab ?? 'active');
  const [reviewTarget, setReviewTarget] = useState<{ cp: CpAccountRecord; approve: boolean } | null>(null);
  const [cpSettings, setCpSettings] = useState({
    allowSameRegionOnly: false,
    minAffinityForLevelUp: 25000,
    monthlyBonusCoins: 15000,
    approvalRequired: true,
  });

  const rows = cpAccounts.filter((c) => {
    if (tab === 'active') return c.status === 'Active';
    if (tab === 'pending') return c.status === 'Pending Approval';
    return true;
  });

  const confirmReview = () => {
    if (!reviewTarget) return;
    const { cp, approve } = reviewTarget;
    updateCpAccount(
      cp.id,
      { status: approve ? 'Active' : 'Dissolved' },
      approve ? 'Approved CP application' : 'Declined CP application'
    );
    pushToast({
      title: approve ? 'CP partnership approved' : 'CP application declined',
      detail: `${cp.partnerA} & ${cp.partnerB}`,
      tone: approve ? 'success' : 'warning',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Standalone CP System · Kept Separate from Agencies"
        title="CP Management"
        subtitle="Dedicated module for CP partner pairings, approval queues, affinity levels, exclusive rewards, records, and CP policy settings."
      />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard
          label="Active CP Partnerships"
          value={String(cpAccounts.filter((c) => c.status === 'Active').length)}
          gold
          hint="Verified paired accounts"
        />
        <MetricCard
          label="Pending CP Applications"
          value={String(cpAccounts.filter((c) => c.status === 'Pending Approval').length)}
          hint="Awaiting moderator sign-off"
        />
        <MetricCard
          label="Combined CP Affinity"
          value={cpAccounts.reduce((s, c) => s + c.affinityPoints, 0).toLocaleString()}
          hint="From production CP records"
        />
      </div>

      <FilterTabs
        tabs={[
          { id: 'active', label: 'CP Partners', count: cpAccounts.filter((c) => c.status === 'Active').length },
          { id: 'pending', label: 'CP Applications', count: cpAccounts.filter((c) => c.status === 'Pending Approval').length },
          { id: 'records', label: 'All Records', count: cpAccounts.length },
          { id: 'settings', label: 'Levels & Rewards' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'settings' ? (
        <div className="sp-card rounded-xl p-6 max-w-2xl space-y-5">
          <h2 className="text-base font-semibold text-[var(--sp-text)]">CP Level &amp; Reward Rules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel label="Affinity Required per Level" />
              <input
                type="number"
                min={1000}
                value={cpSettings.minAffinityForLevelUp}
                onChange={(e) => setCpSettings({ ...cpSettings, minAffinityForLevelUp: Number(e.target.value) })}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm font-mono-tabular"
              />
            </div>
            <div>
              <FieldLabel label="Monthly CP Reward Pool (Coins)" />
              <input
                type="number"
                min={0}
                value={cpSettings.monthlyBonusCoins}
                onChange={(e) => setCpSettings({ ...cpSettings, monthlyBonusCoins: Number(e.target.value) })}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm font-mono-tabular"
              />
            </div>
          </div>
          <div className="divide-y divide-[var(--sp-border-subtle)] pt-2">
            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-[var(--sp-text)]">Manual Approval Required</div>
                <div className="text-xs text-[var(--sp-muted)]">Queue new CP requests for admin review before badge activation.</div>
              </div>
              <ToggleSwitch
                checked={cpSettings.approvalRequired}
                onChange={(v) => setCpSettings({ ...cpSettings, approvalRequired: v })}
              />
            </div>
            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-[var(--sp-text)]">Same-Region Pairing Only</div>
                <div className="text-xs text-[var(--sp-muted)]">Restrict CP pairings to matching account regions.</div>
              </div>
              <ToggleSwitch
                checked={cpSettings.allowSameRegionOnly}
                onChange={(v) => setCpSettings({ ...cpSettings, allowSameRegionOnly: v })}
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => pushToast({ title: 'CP settings saved locally', tone: 'success' })}
            className="sp-btn-primary px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
          >
            Save CP Settings
          </button>
        </div>
      ) : (
        <div className="sp-card rounded-xl overflow-hidden">
          <DataTable
            rows={rows}
            columns={[
              { key: 'id', label: 'CP ID', render: (c) => <span className="font-mono-tabular text-xs">{c.id}</span> },
              {
                key: 'pair',
                label: 'CP Partners',
                render: (c) => (
                  <div className="flex items-center gap-2">
                    <HeartHandshake className="w-4 h-4 text-[var(--sp-accent)] shrink-0" />
                    <div>
                      <div className="font-medium text-[var(--sp-text)]">
                        {c.partnerA} &amp; {c.partnerB}
                      </div>
                      <div className="text-xs text-[var(--sp-muted)]">
                        {c.tierName} · Started {c.startedAt}
                      </div>
                    </div>
                  </div>
                ),
              },
              { key: 'level', label: 'CP Level', align: 'center', render: (c) => <span className="font-mono-tabular text-[var(--sp-accent)]">Lvl {c.cpLevel}</span> },
              { key: 'affinity', label: 'Affinity Pts', align: 'right', render: (c) => <span className="font-mono-tabular text-xs">{c.affinityPoints.toLocaleString()}</span> },
              { key: 'rewards', label: 'Rewards Earned', align: 'right', render: (c) => <span className="font-mono-tabular text-xs">{c.rewardEarnedCoins.toLocaleString()} coins</span> },
              {
                key: 'status',
                label: 'Status',
                render: (c) => (
                  <StatusText
                    label={c.status}
                    tone={c.status === 'Active' ? 'success' : c.status === 'Pending Approval' ? 'warning' : 'muted'}
                  />
                ),
              },
              {
                key: 'actions',
                label: 'Actions',
                align: 'right',
                render: (c) =>
                  c.status === 'Pending Approval' ? (
                    <div className="inline-flex items-center gap-1.5 justify-end">
                      <button
                        type="button"
                        onClick={() => setReviewTarget({ cp: c, approve: true })}
                        className="sp-btn-ghost p-2 rounded-lg text-emerald-400"
                        title="Approve CP request"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewTarget({ cp: c, approve: false })}
                        className="sp-btn-ghost p-2 rounded-lg text-rose-400"
                        title="Decline CP request"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                  ) : (
                    <span className="text-xs text-[var(--sp-muted)]">—</span>
                  ),
              },
            ]}
          />
        </div>
      )}

      <ConfirmDialog
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        onConfirm={confirmReview}
        title={reviewTarget ? `${reviewTarget.approve ? 'Approve' : 'Decline'} CP pairing?` : ''}
        description={
          reviewTarget ? `${reviewTarget.cp.partnerA} & ${reviewTarget.cp.partnerB} (${reviewTarget.cp.id})` : ''
        }
        confirmLabel={reviewTarget?.approve ? 'Approve CP' : 'Decline'}
        destructive={!reviewTarget?.approve}
      />
    </div>
  );
};
