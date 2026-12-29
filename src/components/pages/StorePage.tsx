import React, { useState } from 'react';
import { ASSETS } from '../../data/assets';
import { useAdmin } from '../../context/AdminContext';
import type { StoreItemRecord } from '../../types/admin';
import { DataTable, FilterTabs, PageHeader, ToggleSwitch } from '../ui/Primitives';

export const StorePage: React.FC = () => {
  const { storeItems, setStoreItems, pushToast } = useAdmin();
  const [cat, setCat] = useState<'ALL' | StoreItemRecord['category']>('ALL');
  const [bannerHeadline, setBannerHeadline] = useState('New Year Crimson Gala — Up to 25% Bonus Coins');

  const rows = cat === 'ALL' ? storeItems : storeItems.filter((i) => i.category === cat);

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Economy & Growth · Storefront Merchandise"
        title="Store Management"
        subtitle="Manage store categories, coin & VIP packages, avatar frames, entry effects, profile decorations, featured placement, and promotional banners."
      />

      {/* Store Banner Preview & Editor */}
      <div className="sp-card rounded-xl overflow-hidden grid grid-cols-1 lg:grid-cols-3 items-stretch">
        <div className="relative lg:col-span-2 min-h-[160px] overflow-hidden">
          <img
            src={ASSETS.partyBackdrop}
            alt="Store banner preview"
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#0e0406]/95 via-[#0e0406]/65 to-transparent flex flex-col justify-center p-6">
            <span className="text-xs font-medium text-[var(--sp-accent)]">Live Store Banner Preview</span>
            <h2 className="text-xl sm:text-2xl font-semibold text-white mt-1 max-w-lg">{bannerHeadline}</h2>
          </div>
        </div>
        <div className="p-5 flex flex-col justify-center gap-3 border-t lg:border-t-0 lg:border-l border-[var(--sp-border-subtle)]">
          <label className="text-xs font-medium text-[var(--sp-muted)]">Banner Headline</label>
          <input
            value={bannerHeadline}
            onChange={(e) => setBannerHeadline(e.target.value)}
            className="sp-input rounded-lg px-3 py-2 text-sm"
          />
          <button
            type="button"
            onClick={() => pushToast({ title: 'Write action disabled', detail: 'Store banner update route is pending Railway verification.', tone: 'warning' })}
            className="sp-btn-primary px-4 py-2 rounded-lg text-xs font-medium min-h-[38px]"
          >
            Update Banner
          </button>
        </div>
      </div>

      <FilterTabs
        tabs={[
          { id: 'ALL', label: 'All Items', count: storeItems.length },
          { id: 'Coin Packages', label: 'Coins' },
          { id: 'VIP Packages', label: 'VIP' },
          { id: 'Frames', label: 'Frames' },
          { id: 'Entry Effects', label: 'Entry FX' },
          { id: 'Profile Decorations', label: 'Decorations' },
        ]}
        active={cat}
        onChange={(id) => setCat(id as 'ALL' | StoreItemRecord['category'])}
      />

      <div className="sp-card rounded-xl overflow-hidden">
        <DataTable
          rows={rows}
          columns={[
            {
              key: 'item',
              label: 'Product',
              render: (item) => (
                <div>
                  <div className="font-medium text-[var(--sp-text)]">{item.name}</div>
                  <div className="text-xs text-[var(--sp-muted)]">
                    {item.category} · {item.durationDays ? `${item.durationDays} days` : 'Permanent'} · {item.bannerTag}
                  </div>
                </div>
              ),
            },
            {
              key: 'price',
              label: 'Price',
              align: 'right',
              render: (item) => (
                <span className="font-mono-tabular text-xs font-semibold text-[var(--sp-accent)]">
                  {item.priceCoins.toLocaleString()} coins
                </span>
              ),
            },
            {
              key: 'sales',
              label: 'Sales',
              align: 'right',
              render: (item) => <span className="font-mono-tabular text-xs">{item.salesCount.toLocaleString()}</span>,
            },
            {
              key: 'featured',
              label: 'Featured',
              align: 'center',
              render: (item) => (
                <ToggleSwitch
                  checked={item.featured}
                  onChange={(v) => setStoreItems((prev) => prev.map((s) => (s.id === item.id ? { ...s, featured: v } : s)))}
                  label={`Toggle featured for ${item.name}`}
                />
              ),
            },
            {
              key: 'avail',
              label: 'Available',
              align: 'center',
              render: (item) => (
                <ToggleSwitch
                  checked={item.available}
                  onChange={(v) => setStoreItems((prev) => prev.map((s) => (s.id === item.id ? { ...s, available: v } : s)))}
                  label={`Toggle availability for ${item.name}`}
                />
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};
