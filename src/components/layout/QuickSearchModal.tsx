import React, { useMemo, useState } from 'react';
import { ArrowRight, Search } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { NAV_GROUPS } from './Sidebar';
import { Modal } from '../ui/Primitives';

export const QuickSearchModal: React.FC = () => {
  const { globalSearchOpen, setGlobalSearchOpen, navigate, users } = useAdmin();
  const [query, setQuery] = useState('');

  const modules = useMemo(() => NAV_GROUPS.flatMap((g) => g.items), []);

  const filteredModules = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return modules.slice(0, 8);
    return modules.filter(
      (m) =>
        m.label.toLowerCase().includes(q) ||
        m.subItems?.some((s) => s.label.toLowerCase().includes(q))
    );
  }, [modules, query]);

  const matchedUsers = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return [];
    return users
      .filter(
        (u) =>
          u.displayName.toLowerCase().includes(q) ||
          u.username.toLowerCase().includes(q) ||
          u.id.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [query, users]);

  const close = () => {
    setGlobalSearchOpen(false);
    setQuery('');
  };

  return (
    <Modal open={globalSearchOpen} onClose={close} title="Quick Jump" subtitle="Jump directly to any SUNOPARTY module or demo user" width="md">
      <div className="relative mb-4">
        <Search className="w-4 h-4 text-[var(--sp-muted)] absolute left-3 top-1/2 -translate-y-1/2" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search modules (e.g. Themes, PK, CP) or users (e.g. aria, SP-100241)..."
          className="sp-input w-full rounded-lg pl-9 pr-3 py-2.5 text-sm"
        />
      </div>

      <div className="space-y-4">
        <div>
          <p className="text-xs font-medium text-[var(--sp-muted)] mb-2">Modules</p>
          <div className="divide-y divide-[var(--sp-border-subtle)] border border-[var(--sp-border-subtle)] rounded-lg overflow-hidden">
            {filteredModules.length === 0 ? (
              <p className="p-3 text-xs text-[var(--sp-muted)]">No matching modules.</p>
            ) : (
              filteredModules.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    navigate(m.id, m.subItems?.[0]?.subTab ?? null);
                    close();
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm text-[var(--sp-text)] hover:bg-white/[0.04] transition-colors"
                >
                  <span>{m.label}</span>
                  <ArrowRight className="w-3.5 h-3.5 text-[var(--sp-muted)]" />
                </button>
              ))
            )}
          </div>
        </div>

        {matchedUsers.length > 0 && (
          <div>
            <p className="text-xs font-medium text-[var(--sp-muted)] mb-2">Users</p>
            <div className="divide-y divide-[var(--sp-border-subtle)] border border-[var(--sp-border-subtle)] rounded-lg overflow-hidden">
              {matchedUsers.map((u) => (
                <button
                  key={u.id}
                  type="button"
                  onClick={() => {
                    navigate('users', 'all');
                    close();
                  }}
                  className="w-full flex items-center justify-between px-3.5 py-2.5 text-sm hover:bg-white/[0.04] transition-colors"
                >
                  <div className="text-left">
                    <div className="text-[var(--sp-text)] font-medium">{u.displayName}</div>
                    <div className="text-xs text-[var(--sp-muted)] font-mono-tabular">
                      @{u.username} · {u.id}
                    </div>
                  </div>
                  <span className="text-xs text-[var(--sp-accent)]">Open Users</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
};
