import React, { useState } from 'react';
import { Check, Trophy, X } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import type { AgencyRecord } from '../../types/admin';
import {
  ConfirmDialog,
  DataTable,
  FilterTabs,
  PageHeader,
  SearchInput,
  StatusText,
} from '../ui/Primitives';

export const AgenciesPage: React.FC = () => {
  const { agencies, updateAgency, activeSubTab, pushToast } = useAdmin();
  const [tab, setTab] = useState(activeSubTab ?? 'all');
  const [query, setQuery] = useState('');
  const [reviewTarget, setReviewTarget] = useState<{ agency: AgencyRecord; approve: boolean } | null>(null);

  const rows = agencies.filter((a) => {
    if (tab === 'pending' && a.status !== 'Pending') return false;
    if (tab === 'rankings' && a.status !== 'Active') return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return a.name.toLowerCase().includes(q) || a.repName.toLowerCase().includes(q) || a.id.toLowerCase().includes(q);
  });

  const sortedRows = tab === 'rankings' ? [...rows].sort((a, b) => b.monthlyDiamonds - a.monthlyDiamonds) : rows;

  const confirmReview = () => {
    if (!reviewTarget) return;
    const { agency, approve } = reviewTarget;
    updateAgency(
      agency.id,
      { status: approve ? 'Active' : 'Suspended', rank: approve ? agencies.length : 0 },
      approve ? 'Approved agency application' : 'Rejected agency application'
    );
    pushToast({
      title: approve ? 'Agency approved' : 'Application rejected',
      detail: agency.name,
      tone: approve ? 'success' : 'warning',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Economy & Growth · Separate from CP Partnerships"
        title="Agency Management"
        subtitle="Manage talent agencies, review applications, monitor representatives, member rosters, diamond rankings, and commission tiers."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <FilterTabs
          tabs={[
            { id: 'all', label: 'All Agencies', count: agencies.length },
            { id: 'pending', label: 'Applications', count: agencies.filter((a) => a.status === 'Pending').length },
            { id: 'rankings', label: 'Rankings' },
          ]}
          active={tab}
          onChange={setTab}
        />
        <SearchInput value={query} onChange={setQuery} placeholder="Search agency or representative..." className="sm:w-64" />
      </div>

      <div className="sp-card rounded-xl overflow-hidden">
        <DataTable
          rows={sortedRows}
          columns={[
            {
              key: 'agency',
              label: 'Agency',
              render: (a) => (
                <div>
                  <div className="font-medium text-[var(--sp-text)] flex items-center gap-1.5">
                    {a.rank > 0 && (
                      <span className="text-xs font-mono-tabular text-[var(--sp-accent)]">
                        #{a.rank}
                      </span>
                    )}
                    {a.name}
                  </div>
                  <div className="text-xs text-[var(--sp-muted)] font-mono-tabular">
                    {a.id} · {a.region}
                  </div>
                </div>
              ),
            },
            {
              key: 'rep',
              label: 'Representative',
              render: (a) => (
                <div className="text-xs">
                  <div className="text-[var(--sp-text)]">{a.repName}</div>
                  <div className="text-[var(--sp-muted)]">{a.repEmail}</div>
                </div>
              ),
            },
            {
              key: 'members',
              label: 'Members',
              align: 'right',
              render: (a) => <span className="font-mono-tabular text-xs">{a.membersCount}</span>,
            },
            {
              key: 'diamonds',
              label: 'Monthly Diamonds',
              align: 'right',
              render: (a) => (
                <span className="font-mono-tabular text-xs font-semibold text-[var(--sp-accent)]">
                  {a.monthlyDiamonds.toLocaleString()}
                </span>
              ),
            },
            {
              key: 'tier',
              label: 'Tier / Comm.',
              render: (a) => (
                <span className="inline-flex items-center gap-1.5 text-xs text-[var(--sp-text)]">
                  <Trophy className="w-3.5 h-3.5 text-[var(--sp-accent)]" />
                  {a.rewardTier} · {a.commissionRate}%
                </span>
              ),
            },
            {
              key: 'status',
              label: 'Status',
              render: (a) => (
                <StatusText
                  label={a.status}
                  tone={a.status === 'Active' ? 'success' : a.status === 'Pending' ? 'warning' : 'danger'}
                />
              ),
            },
            {
              key: 'actions',
              label: 'Actions',
              align: 'right',
              render: (a) => (
                <div className="inline-flex items-center gap-1.5 justify-end">
                  {a.status === 'Pending' ? (
                    <>
                      <button
                        type="button"
                        onClick={() => setReviewTarget({ agency: a, approve: true })}
                        className="sp-btn-ghost p-2 rounded-lg text-emerald-400"
                        title="Approve application"
                      >
                        <Check className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setReviewTarget({ agency: a, approve: false })}
                        className="sp-btn-ghost p-2 rounded-lg text-rose-400"
                        title="Reject application"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        const next = a.status === 'Active' ? 'Suspended' : 'Active';
                        updateAgency(a.id, { status: next }, `Set agency status to ${next}`);
                        pushToast({ title: `Agency ${next.toLowerCase()}`, detail: a.name, tone: 'info' });
                      }}
                      className="sp-btn-ghost px-3 py-1.5 rounded-lg text-xs font-medium"
                    >
                      {a.status === 'Active' ? 'Suspend' : 'Restore'}
                    </button>
                  )}
                </div>
              ),
            },
          ]}
        />
      </div>

      <ConfirmDialog
        open={Boolean(reviewTarget)}
        onClose={() => setReviewTarget(null)}
        onConfirm={confirmReview}
        title={reviewTarget ? `${reviewTarget.approve ? 'Approve' : 'Reject'} ${reviewTarget.agency.name}?` : ''}
        description="Agency approval/rejection writes are disabled until the exact Railway GenC write endpoint is verified."
        confirmLabel={reviewTarget?.approve ? 'Approve' : 'Reject'}
        destructive={!reviewTarget?.approve}
      />
    </div>
  );
};
