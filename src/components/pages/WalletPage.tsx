import React, { useState } from 'react';
import { ShieldAlert } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import {
  DataTable,
  FieldLabel,
  FilterTabs,
  MetricCard,
  PageHeader,
  StatusText,
  ToggleSwitch,
} from '../ui/Primitives';

export const WalletPage: React.FC = () => {
  const { users, transactions, coinPackages, setCoinPackages, adjustUserCoins, activeSubTab, pushToast } = useAdmin();
  const [tab, setTab] = useState(activeSubTab ?? 'transactions');
  const [adjUserId, setAdjUserId] = useState(users[0]?.id ?? '');
  const [adjMode, setAdjMode] = useState<'credit' | 'deduct'>('credit');
  const [adjAmount, setAdjAmount] = useState('5000');
  const [adjReason, setAdjReason] = useState('Campaign bonus adjustment');

  const refunds = transactions.filter((t) => t.type === 'Refund' || t.status === 'Refunded');
  const totalUserCoins = users.reduce((sum, u) => sum + u.coins, 0);

  const handleAdjust = (e: React.FormEvent) => {
    e.preventDefault();
    const numeric = Math.max(1, Math.floor(Number(adjAmount) || 0));
    adjustUserCoins(adjUserId, adjMode === 'credit' ? numeric : -numeric, adjReason.trim() || 'Manual adjustment');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Economy & Growth · Production Ledger (GET /api/admin/wallet/transactions)"
        title="Coins & Wallet Management"
        subtitle="Inspect production wallet transactions from Railway. Manual coin credits, deductions, and refunds remain disabled until write routes and idempotency schemas are verified."
      />

      <div className="flex items-start gap-3 p-4 rounded-xl bg-amber-950/25 border border-amber-700/40 text-xs text-amber-200/90">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 text-amber-400" />
        <p>
          Read-only production protection is active. No wallet balances or ledger entries are modified until exact Railway write endpoints and payload schemas are verified.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <MetricCard label="Loaded User Wallet Total" value={users.length > 0 ? totalUserCoins.toLocaleString() : '—'} gold hint={`${users.length} production account(s)`} />
        <MetricCard label="Recorded Transactions" value={String(transactions.length)} hint="From GET /api/admin/wallet/transactions" />
        <MetricCard label="Active Coin Packages" value={coinPackages.length > 0 ? String(coinPackages.filter((p) => p.active).length) : '—'} hint="Pending packages endpoint" />
      </div>

      <FilterTabs
        tabs={[
          { id: 'transactions', label: 'Transactions', count: transactions.length },
          { id: 'packages', label: 'Coin Packages', count: coinPackages.length },
          { id: 'adjust', label: 'Manual Adjustment' },
          { id: 'refunds', label: 'Refund Records', count: refunds.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'transactions' && (
        <div className="sp-card rounded-xl overflow-hidden">
          <DataTable
            rows={transactions}
            columns={[
              { key: 'id', label: 'ID / Ref', render: (t) => <div className="font-mono-tabular text-xs"><div>{t.id}</div><div className="text-[var(--sp-muted)]">{t.reference}</div></div> },
              { key: 'user', label: 'User', render: (t) => <div className="text-sm font-medium text-[var(--sp-text)]">{t.userName}<div className="text-xs text-[var(--sp-muted)] font-mono-tabular">{t.userId}</div></div> },
              { key: 'type', label: 'Type', render: (t) => <span className="text-xs text-[var(--sp-muted)]">{t.type}</span> },
              {
                key: 'amount',
                label: 'Coins',
                align: 'right',
                render: (t) => (
                  <span className={`font-mono-tabular text-xs font-semibold ${t.amountCoins >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
                    {t.amountCoins >= 0 ? '+' : ''}{t.amountCoins.toLocaleString()}
                  </span>
                ),
              },
              { key: 'status', label: 'Status', render: (t) => <StatusText label={t.status} tone={t.status === 'Completed' ? 'success' : t.status === 'Refunded' ? 'warning' : 'info'} /> },
              { key: 'date', label: 'Timestamp', align: 'right', render: (t) => <span className="font-mono-tabular text-xs text-[var(--sp-muted)]">{t.createdAt}</span> },
            ]}
          />
        </div>
      )}

      {tab === 'packages' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {coinPackages.map((pkg) => (
            <div key={pkg.id} className="sp-card rounded-xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between text-xs text-[var(--sp-muted)]">
                  <span>{pkg.id}</span>
                  {pkg.popular && <span className="text-[var(--sp-accent)] font-medium">Featured</span>}
                </div>
                <h3 className="text-base font-semibold text-[var(--sp-text)] mt-1">{pkg.name}</h3>
                <div className="text-2xl font-semibold font-mono-tabular text-[var(--sp-accent)] mt-2">
                  {pkg.coins.toLocaleString()} coins
                </div>
                <p className="text-xs text-[var(--sp-muted)] mt-0.5 font-mono-tabular">
                  +{pkg.bonusCoins.toLocaleString()} bonus · ${pkg.priceUsd.toFixed(2)} USD
                </p>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-[var(--sp-border-subtle)] text-xs">
                <span className="text-[var(--sp-muted)]">Available in Store</span>
                <ToggleSwitch
                  checked={pkg.active}
                  onChange={(v) => {
                    setCoinPackages((prev) => prev.map((p) => (p.id === pkg.id ? { ...p, active: v } : p)));
                    pushToast({ title: `${pkg.name} ${v ? 'enabled' : 'hidden'}`, tone: 'info' });
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {tab === 'adjust' && (
        <form onSubmit={handleAdjust} className="sp-card rounded-xl p-6 max-w-xl space-y-4">
          <h2 className="text-base font-semibold text-[var(--sp-text)]">Manual Coin Adjustment (Write Pending)</h2>
          <div>
            <FieldLabel label="Target User" />
            <select
              value={adjUserId}
              onChange={(e) => setAdjUserId(e.target.value)}
              className="sp-input w-full rounded-lg px-3 py-2 text-sm"
            >
              {users.map((u) => (
                <option key={u.id} value={u.id}>
                  {u.displayName} ({u.id}) — {u.coins.toLocaleString()} coins
                </option>
              ))}
            </select>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <FieldLabel label="Action" />
              <select
                value={adjMode}
                onChange={(e) => setAdjMode(e.target.value as 'credit' | 'deduct')}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm"
              >
                <option value="credit">Add / Credit Coins</option>
                <option value="deduct">Deduct Coins</option>
              </select>
            </div>
            <div>
              <FieldLabel label="Amount (Coins)" />
              <input
                type="number"
                min={1}
                required
                value={adjAmount}
                onChange={(e) => setAdjAmount(e.target.value)}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm font-mono-tabular"
              />
            </div>
          </div>
          <div>
            <FieldLabel label="Audit Reason" />
            <input
              required
              value={adjReason}
              onChange={(e) => setAdjReason(e.target.value)}
              className="sp-input w-full rounded-lg px-3 py-2 text-sm"
            />
          </div>
          <button
            type="submit"
            disabled
            title="Disabled until Railway wallet write endpoint & payload schema are verified"
            className="sp-btn-primary px-4 py-2 rounded-lg text-sm font-medium min-h-[40px] opacity-50 cursor-not-allowed"
          >
            Submit {adjMode === 'credit' ? 'Credit' : 'Deduction'} (Endpoint Pending)
          </button>
        </form>
      )}

      {tab === 'refunds' && (
        <div className="sp-card rounded-xl overflow-hidden">
          <DataTable
            rows={refunds}
            columns={[
              { key: 'id', label: 'Refund ID', render: (t) => <span className="font-mono-tabular text-xs">{t.id}</span> },
              { key: 'user', label: 'User', render: (t) => t.userName },
              { key: 'amount', label: 'Coins Reversed', align: 'right', render: (t) => <span className="font-mono-tabular text-rose-400 text-xs">{t.amountCoins.toLocaleString()}</span> },
              { key: 'note', label: 'Reason', render: (t) => <span className="text-xs text-[var(--sp-muted)]">{t.note}</span> },
              { key: 'status', label: 'Status', render: (t) => <StatusText label={t.status} tone="warning" /> },
            ]}
          />
        </div>
      )}
    </div>
  );
};
