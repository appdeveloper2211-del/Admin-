import React, { useState } from 'react';
import { Check, EyeOff, Star } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import type { ContentItemRecord } from '../../types/admin';
import { DataTable, FilterTabs, PageHeader, SearchInput, StatusText } from '../ui/Primitives';

export const ContentPage: React.FC = () => {
  const { contentItems, updateContentItem, pushToast } = useAdmin();
  const [tab, setTab] = useState<'ALL' | ContentItemRecord['type'] | 'FLAGGED'>('ALL');
  const [query, setQuery] = useState('');

  const rows = contentItems.filter((c) => {
    if (tab === 'FLAGGED' && c.reportsCount === 0 && c.status !== 'Flagged') return false;
    if (tab !== 'ALL' && tab !== 'FLAGGED' && c.type !== tab) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return c.title.toLowerCase().includes(q) || c.creatorName.toLowerCase().includes(q);
  });

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Content & Trust · Videos, Reels & User Posts"
        title="Content & Reels Management"
        subtitle="Review uploaded media, moderate flagged reports, manage visibility, and promote featured reels and announcements."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <FilterTabs
          tabs={[
            { id: 'ALL', label: 'All Media', count: contentItems.length },
            { id: 'Reel', label: 'Reels' },
            { id: 'Video', label: 'Videos' },
            { id: 'Post', label: 'Posts' },
            { id: 'FLAGGED', label: 'Reported', count: contentItems.filter((c) => c.reportsCount > 0).length },
          ]}
          active={tab}
          onChange={(id) => setTab(id as typeof tab)}
        />
        <SearchInput value={query} onChange={setQuery} placeholder="Search title or creator..." className="sm:w-64" />
      </div>

      <div className="sp-card rounded-xl overflow-hidden">
        <DataTable
          rows={rows}
          columns={[
            {
              key: 'media',
              label: 'Content',
              render: (c) => (
                <div>
                  <div className="font-medium text-[var(--sp-text)]">{c.title}</div>
                  <div className="text-xs text-[var(--sp-muted)]">
                    {c.type} · {c.category} · {c.creatorName} · {c.uploadedAt}
                  </div>
                </div>
              ),
            },
            {
              key: 'stats',
              label: 'Views / Likes',
              align: 'right',
              render: (c) => (
                <span className="font-mono-tabular text-xs text-[var(--sp-text)]">
                  {(c.views / 1000).toFixed(1)}k / {(c.likes / 1000).toFixed(1)}k
                </span>
              ),
            },
            {
              key: 'status',
              label: 'Moderation',
              render: (c) => (
                <StatusText
                  label={c.reportsCount > 0 ? `${c.status} (${c.reportsCount} rep)` : c.status}
                  tone={c.status === 'Approved' ? 'success' : c.status === 'Flagged' ? 'warning' : 'danger'}
                />
              ),
            },
            {
              key: 'visibility',
              label: 'Visibility',
              render: (c) => <span className="text-xs text-[var(--sp-muted)]">{c.visibility}</span>,
            },
            {
              key: 'actions',
              label: 'Actions',
              align: 'right',
              render: (c) => (
                <div className="inline-flex items-center gap-1.5 justify-end">
                  <button
                    type="button"
                    onClick={() => {
                      updateContentItem(c.id, { featured: !c.featured });
                      pushToast({ title: c.featured ? 'Removed from featured' : 'Featured content', detail: c.title, tone: 'info' });
                    }}
                    className={`sp-btn-ghost p-2 rounded-lg ${c.featured ? 'text-[var(--sp-accent)]' : 'text-[var(--sp-muted)]'}`}
                    title="Toggle featured"
                  >
                    <Star className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateContentItem(c.id, { status: 'Approved', visibility: 'Public', reportsCount: 0 });
                      pushToast({ title: 'Content approved', detail: c.title, tone: 'success' });
                    }}
                    className="sp-btn-ghost p-2 rounded-lg text-emerald-400"
                    title="Approve content"
                  >
                    <Check className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      updateContentItem(c.id, { status: 'Removed', visibility: 'Removed' });
                      pushToast({ title: 'Content hidden (Demo)', detail: c.title, tone: 'warning' });
                    }}
                    className="sp-btn-ghost p-2 rounded-lg text-rose-400"
                    title="Remove content"
                  >
                    <EyeOff className="w-4 h-4" />
                  </button>
                </div>
              ),
            },
          ]}
        />
      </div>
    </div>
  );
};
