import React, { useMemo, useState } from 'react';
import { Crown, Edit3, Flame, Gem, Heart, Music, Plus, Sparkles, Star, Trash2, Trophy } from 'lucide-react';
import { ASSETS } from '../../data/assets';
import { useAdmin } from '../../context/AdminContext';
import type { GiftRecord } from '../../types/admin';
import {
  ConfirmDialog,
  DataTable,
  FieldLabel,
  FilterTabs,
  Modal,
  PageHeader,
  SearchInput,
  ToggleSwitch,
} from '../ui/Primitives';

const GIFT_ICONS = {
  crown: Crown,
  flame: Flame,
  gem: Gem,
  heart: Heart,
  music: Music,
  star: Star,
  trophy: Trophy,
  sparkles: Sparkles,
};

export const GiftsPage: React.FC = () => {
  const { gifts, upsertGift, deleteGift, activeSubTab } = useAdmin();
  const [tab, setTab] = useState(activeSubTab ?? 'catalogue');
  const [category, setCategory] = useState<'ALL' | GiftRecord['category']>('ALL');
  const [query, setQuery] = useState('');
  const [editing, setEditing] = useState<GiftRecord | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<GiftRecord | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return gifts.filter((g) => {
      if (category !== 'ALL' && g.category !== category) return false;
      if (!q) return true;
      return g.name.toLowerCase().includes(q) || g.id.toLowerCase().includes(q);
    });
  }, [category, gifts, query]);

  const ranked = [...gifts].sort((a, b) => b.revenueCoins - a.revenueCoins);

  const startNew = () => {
    setEditing({
      id: `GF-${String(Math.floor(100 + Math.random() * 899))}`,
      name: '',
      category: 'Premium',
      priceCoins: 2999,
      animationFormat: 'SVGA',
      assetPath: '/gifts/new_gift.svga',
      available: true,
      featured: false,
      sentCount: 0,
      revenueCoins: 0,
      iconKey: 'gem',
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    upsertGift(editing);
    setEditing(null);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Economy & Growth · SVGA / WebM / Lottie Assets"
        title="Gift Management"
        subtitle="Curate normal, premium, and full-screen gifts with animation asset paths, coin prices, availability toggles, and rankings."
        actions={
          <button
            type="button"
            onClick={startNew}
            className="sp-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            Add New Gift
          </button>
        }
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <FilterTabs
          tabs={[
            { id: 'catalogue', label: 'Gift Catalogue', count: gifts.length },
            { id: 'ranking', label: 'Gift Ranking' },
          ]}
          active={tab}
          onChange={setTab}
        />

        {tab === 'catalogue' && (
          <div className="flex flex-col sm:flex-row gap-2.5">
            <SearchInput value={query} onChange={setQuery} placeholder="Search gift name..." className="sm:w-56" />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value as 'ALL' | GiftRecord['category'])}
              className="sp-input rounded-lg px-3 py-2 text-sm min-h-[40px]"
              aria-label="Filter gift category"
            >
              <option value="ALL">All Categories</option>
              <option value="Normal">Normal Gifts</option>
              <option value="Premium">Premium Gifts</option>
              <option value="Full-Screen">Full-Screen Gifts</option>
            </select>
          </div>
        )}
      </div>

      {tab === 'catalogue' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map((gift) => {
            const Icon = GIFT_ICONS[gift.iconKey];
            const isHeroCrown = gift.id === 'GF-001';
            return (
              <div key={gift.id} className="sp-card rounded-xl overflow-hidden flex flex-col">
                <div className="h-44 relative bg-gradient-to-br from-[var(--sp-grad-from)] to-[var(--sp-bg)] flex items-center justify-center overflow-hidden">
                  {isHeroCrown ? (
                    <img
                      src={ASSETS.giftCrown}
                      alt={gift.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-20 h-20 rounded-2xl bg-black/40 border border-[var(--sp-accent)]/35 flex items-center justify-center text-[var(--sp-accent)]">
                      <Icon className="w-10 h-10" />
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#12080a] via-transparent to-transparent" />
                  <div className="absolute bottom-2.5 left-4 right-4 flex items-center justify-between text-xs text-white/85">
                    <span>{gift.category}</span>
                    <span className="font-mono-tabular">{gift.animationFormat}</span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col gap-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="text-base font-semibold text-[var(--sp-text)] truncate">{gift.name}</h3>
                      <p className="text-xs text-[var(--sp-muted)] font-mono-tabular truncate">{gift.assetPath}</p>
                    </div>
                    <span className="text-sm font-mono-tabular font-semibold text-[var(--sp-accent)] shrink-0">
                      {gift.priceCoins.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between text-xs text-[var(--sp-muted)] pt-2 border-t border-[var(--sp-border-subtle)]">
                    <span className="tabular-nums">Sent {gift.sentCount.toLocaleString()}x</span>
                    <div className="flex items-center gap-2">
                      <span>Available</span>
                      <ToggleSwitch
                        checked={gift.available}
                        onChange={(v) => upsertGift({ ...gift, available: v })}
                        label={`Toggle availability for ${gift.name}`}
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 pt-1 mt-auto">
                    <button
                      type="button"
                      onClick={() => setEditing(gift)}
                      className="sp-btn-ghost flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium min-h-[36px]"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(gift)}
                      className="sp-btn-ghost p-2 rounded-lg text-rose-400 min-h-[36px]"
                      title="Delete gift"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="sp-card rounded-xl overflow-hidden">
          <DataTable
            rows={ranked}
            columns={[
              {
                key: 'rank',
                label: 'Rank',
                render: (g) => <span className="font-mono-tabular text-[var(--sp-accent)]">#{ranked.indexOf(g) + 1}</span>,
              },
              {
                key: 'name',
                label: 'Gift Name',
                render: (g) => (
                  <div>
                    <div className="font-medium text-[var(--sp-text)]">{g.name}</div>
                    <div className="text-xs text-[var(--sp-muted)]">{g.category} · {g.animationFormat}</div>
                  </div>
                ),
              },
              {
                key: 'price',
                label: 'Unit Price',
                align: 'right',
                render: (g) => <span className="font-mono-tabular text-xs">{g.priceCoins.toLocaleString()} coins</span>,
              },
              {
                key: 'sent',
                label: 'Times Sent',
                align: 'right',
                render: (g) => <span className="font-mono-tabular text-xs">{g.sentCount.toLocaleString()}</span>,
              },
              {
                key: 'revenue',
                label: 'Total Volume',
                align: 'right',
                render: (g) => <span className="font-mono-tabular text-xs font-semibold text-[var(--sp-accent)]">{g.revenueCoins.toLocaleString()}</span>,
              },
            ]}
          />
        </div>
      )}

      <Modal
        open={Boolean(editing)}
        onClose={() => setEditing(null)}
        title={editing && gifts.some((g) => g.id === editing.id) ? 'Edit Gift' : 'Add New Gift'}
      >
        {editing && (
          <form onSubmit={handleSave} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Gift Name" />
                <input
                  required
                  value={editing.name}
                  onChange={(e) => setEditing({ ...editing, name: e.target.value })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <FieldLabel label="Category" />
                <select
                  value={editing.category}
                  onChange={(e) => setEditing({ ...editing, category: e.target.value as GiftRecord['category'] })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm"
                >
                  <option value="Normal">Normal</option>
                  <option value="Premium">Premium</option>
                  <option value="Full-Screen">Full-Screen</option>
                </select>
              </div>
              <div>
                <FieldLabel label="Price (Coins)" />
                <input
                  type="number"
                  min={1}
                  required
                  value={editing.priceCoins}
                  onChange={(e) => setEditing({ ...editing, priceCoins: Number(e.target.value) })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm tabular-nums"
                />
              </div>
              <div>
                <FieldLabel label="Animation Format" />
                <select
                  value={editing.animationFormat}
                  onChange={(e) => setEditing({ ...editing, animationFormat: e.target.value as GiftRecord['animationFormat'] })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm"
                >
                  <option value="SVGA">SVGA</option>
                  <option value="WebM">WebM</option>
                  <option value="Lottie">Lottie</option>
                </select>
              </div>
            </div>
            <div>
              <FieldLabel label="Animation Asset Path" />
              <input
                required
                value={editing.assetPath}
                onChange={(e) => setEditing({ ...editing, assetPath: e.target.value })}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm font-mono-tabular"
              />
            </div>
            <div className="flex justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="sp-btn-ghost px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
              >
                Cancel
              </button>
              <button type="submit" className="sp-btn-primary px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]">
                Save Gift
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteGift(deleteTarget.id)}
        title={deleteTarget ? `Delete ${deleteTarget.name}?` : ''}
        description="Gift deletion is disabled until the exact Railway gift CRUD endpoint is verified."
        confirmLabel="Delete Gift"
      />
    </div>
  );
};
