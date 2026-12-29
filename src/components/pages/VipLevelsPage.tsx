import React, { useState } from 'react';
import { Crown, Edit3 } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import type { VipLevelConfig } from '../../types/admin';
import {
  DataTable,
  FieldLabel,
  FilterTabs,
  Modal,
  PageHeader,
  ToggleSwitch,
} from '../ui/Primitives';

export const VipLevelsPage: React.FC = () => {
  const { vipLevels, setVipLevels, userLevels, setUserLevels, activeSubTab, pushToast } = useAdmin();
  const [tab, setTab] = useState(activeSubTab ?? 'vip');
  const [editingVip, setEditingVip] = useState<VipLevelConfig | null>(null);

  const saveVip = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVip) return;
    setVipLevels((prev) => prev.map((v) => (v.tier === editingVip.tier ? editingVip : v)));
    pushToast({ title: 'VIP tier updated', detail: editingVip.name, tone: 'success' });
    setEditingVip(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Economy & Growth · Gold Tier Perks & XP Progression"
        title="VIP & Level Management"
        subtitle="Configure VIP packages, frames, entry animations, expiry durations, benefits, and user experience level rewards."
      />

      <FilterTabs
        tabs={[
          { id: 'vip', label: 'VIP Levels', count: vipLevels.length },
          { id: 'levels', label: 'User Levels & XP', count: userLevels.length },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'vip' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {vipLevels.map((vip) => (
            <div key={vip.tier} className="sp-card rounded-xl p-5 flex flex-col justify-between gap-4">
              <div>
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--sp-accent)]">
                    <Crown className="w-4 h-4" />
                    {vip.name}
                  </span>
                  <ToggleSwitch
                    checked={vip.enabled}
                    onChange={(v) => setVipLevels((prev) => prev.map((row) => (row.tier === vip.tier ? { ...row, enabled: v } : row)))}
                    label={`Enable ${vip.name}`}
                  />
                </div>
                <div className="mt-3 text-xl font-semibold font-mono-tabular text-[var(--sp-text)]">
                  {vip.monthlyCoins.toLocaleString()} coins
                </div>
                <p className="text-xs text-[var(--sp-muted)] mt-0.5">
                  {vip.expiryDays} days expiry · {vip.activeMembers.toLocaleString()} members
                </p>

                <div className="mt-4 space-y-1.5 text-xs pt-3 border-t border-[var(--sp-border-subtle)]">
                  <div>
                    <span className="text-[var(--sp-muted)]">Frame:</span>{' '}
                    <span className="text-[var(--sp-text)]">{vip.frameStyle}</span>
                  </div>
                  <div>
                    <span className="text-[var(--sp-muted)]">Entry FX:</span>{' '}
                    <span className="text-[var(--sp-text)]">{vip.entryAnimation}</span>
                  </div>
                </div>

                <ul className="mt-3 space-y-1 text-xs text-[var(--sp-muted)]">
                  {vip.benefits.map((b) => (
                    <li key={b}>· {b}</li>
                  ))}
                </ul>
              </div>

              <button
                type="button"
                onClick={() => setEditingVip(vip)}
                className="sp-btn-ghost inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium min-h-[38px]"
              >
                <Edit3 className="w-3.5 h-3.5" />
                Configure Tier
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="sp-card rounded-xl overflow-hidden">
          <DataTable
            rows={userLevels.map((l) => ({ ...l, id: String(l.level) }))}
            columns={[
              { key: 'level', label: 'Level', render: (l) => <span className="font-mono-tabular font-semibold text-[var(--sp-accent)]">Lvl {l.level}</span> },
              { key: 'title', label: 'Milestone Title', render: (l) => <span className="font-medium text-[var(--sp-text)]">{l.title}</span> },
              { key: 'xp', label: 'Required XP', align: 'right', render: (l) => <span className="font-mono-tabular text-xs">{l.requiredXp.toLocaleString()} XP</span> },
              {
                key: 'reward',
                label: 'Reward Coins',
                align: 'right',
                render: (l) => (
                  <input
                    type="number"
                    min={0}
                    value={l.rewardCoins}
                    onChange={(e) =>
                      setUserLevels((prev) =>
                        prev.map((row) =>
                          row.level === l.level ? { ...row, rewardCoins: Number(e.target.value) } : row
                        )
                      )
                    }
                    className="sp-input w-28 text-right rounded-lg px-2.5 py-1 text-xs font-mono-tabular"
                    aria-label={`Reward coins for level ${l.level}`}
                  />
                ),
              },
            ]}
          />
        </div>
      )}

      <Modal open={Boolean(editingVip)} onClose={() => setEditingVip(null)} title={editingVip ? `Configure ${editingVip.name}` : ''}>
        {editingVip && (
          <form onSubmit={saveVip} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Monthly Price (Coins)" />
                <input
                  type="number"
                  min={100}
                  value={editingVip.monthlyCoins}
                  onChange={(e) => setEditingVip({ ...editingVip, monthlyCoins: Number(e.target.value) })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <FieldLabel label="Expiry (Days)" />
                <input
                  type="number"
                  min={1}
                  value={editingVip.expiryDays}
                  onChange={(e) => setEditingVip({ ...editingVip, expiryDays: Number(e.target.value) })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <FieldLabel label="VIP Frame Style" />
                <input
                  value={editingVip.frameStyle}
                  onChange={(e) => setEditingVip({ ...editingVip, frameStyle: e.target.value })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <FieldLabel label="Entry Animation" />
                <input
                  value={editingVip.entryAnimation}
                  onChange={(e) => setEditingVip({ ...editingVip, entryAnimation: e.target.value })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div>
              <FieldLabel label="Benefits (comma separated)" />
              <input
                value={editingVip.benefits.join(', ')}
                onChange={(e) =>
                  setEditingVip({
                    ...editingVip,
                    benefits: e.target.value.split(',').map((s) => s.trim()).filter(Boolean),
                  })
                }
                className="sp-input w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button type="button" onClick={() => setEditingVip(null)} className="sp-btn-ghost px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]">
                Cancel
              </button>
              <button type="submit" className="sp-btn-primary px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]">
                Save Tier
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
