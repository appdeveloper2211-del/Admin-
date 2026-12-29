import React, { useState } from 'react';
import { Server, Settings2 } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import type { IntegrationCardRecord } from '../../types/admin';
import { FieldLabel, Modal, PageHeader, StatusText } from '../ui/Primitives';

export const SystemHealthPage: React.FC = () => {
  const { integrations, pushToast } = useAdmin();
  const [selected, setSelected] = useState<IntegrationCardRecord | null>(null);

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Phase 1 Demo Status · No Live Production Connections"
        title="System Health & Integrations"
        subtitle="Review readiness cards for Firebase, Railway, Agora RTC, WebSocket, Vercel, GitHub, and Push Notifications before Phase 2 connection."
      />

      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4">
        {integrations.map((svc) => (
          <div key={svc.id} className="sp-card rounded-xl p-5 flex flex-col justify-between gap-4">
            <div>
              <div className="flex items-start justify-between gap-2">
                <Server className="w-5 h-5 text-[var(--sp-accent)] shrink-0" />
                <StatusText label={svc.status} tone={svc.status === 'Demo Mode' ? 'gold' : 'muted'} />
              </div>
              <h3 className="text-base font-semibold text-[var(--sp-text)] mt-3">{svc.name}</h3>
              <p className="text-xs text-[var(--sp-muted)] mt-0.5">{svc.provider} · {svc.endpointLabel}</p>
              <p className="text-xs text-[var(--sp-muted)] mt-2.5 leading-relaxed">{svc.description}</p>
            </div>
            <div className="pt-3 border-t border-[var(--sp-border-subtle)] flex items-center justify-between gap-2">
              <span className="text-[11px] text-[var(--sp-muted)] truncate">{svc.lastChecked}</span>
              <button
                type="button"
                onClick={() => setSelected(svc)}
                className="sp-btn-ghost inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium shrink-0"
              >
                <Settings2 className="w-3.5 h-3.5" />
                Configure
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Phase 2 Integration Requirements & Build Instructions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="sp-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-[var(--sp-text)]">Phase 2 Backend Connection Requirements</h2>
          <ul className="text-sm text-[var(--sp-muted)] space-y-2 list-disc pl-5 leading-relaxed">
            <li>Connect <strong className="text-[var(--sp-text)]">existing Firebase Authentication</strong> with verified ID tokens and custom admin role claims.</li>
            <li>Map <strong className="text-[var(--sp-text)]">existing Firestore collections</strong> (users, rooms, gifts, cp_pairs, agencies) without duplicating databases.</li>
            <li>Implement <strong className="text-[var(--sp-text)]">Railway API adapters</strong> against the typed interfaces in <span className="font-mono-tabular text-xs text-[var(--sp-accent)]">src/services/sunopartyApi.ts</span>.</li>
            <li>Enforce all financial actions, badge toggles, bans, and RBAC checks strictly on the server — never frontend-only.</li>
          </ul>
        </div>

        <div className="sp-card rounded-xl p-6 space-y-3">
          <h2 className="text-base font-semibold text-[var(--sp-text)]">Build Instructions</h2>
          <div className="space-y-2 text-xs font-mono-tabular text-[var(--sp-text)]">
            <div className="p-3 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
              npm install
            </div>
            <div className="p-3 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
              npm run dev
            </div>
            <div className="p-3 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]">
              npm run build
            </div>
          </div>
          <p className="text-xs text-[var(--sp-muted)] pt-1">
            Isolated frontend Vite bundle outputs to <span className="font-mono-tabular">dist/</span>, ready for separate repository hosting on Vercel once approved.
          </p>
        </div>
      </div>

      <Modal
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${selected.name} · Configuration Preview` : ''}
        subtitle={selected ? `${selected.provider} — Phase 1 Demo Mode Only` : ''}
      >
        {selected && (
          <div className="space-y-4">
            <p className="text-xs text-[var(--sp-accent)]">
              No live credentials are stored or transmitted in Phase 1. Populate secrets server-side during Phase 2 approval.
            </p>
            <div className="space-y-3">
              {selected.configFields.map((field) => (
                <div key={field.key}>
                  <FieldLabel label={field.label} />
                  <input
                    readOnly
                    value={field.value}
                    className="sp-input w-full rounded-lg px-3 py-2 text-sm font-mono-tabular opacity-85"
                  />
                </div>
              ))}
            </div>
            <div className="pt-3 border-t border-[var(--sp-border-subtle)]">
              <div className="text-xs font-medium text-[var(--sp-muted)] mb-2">Recent Logs</div>
              {selected.errorLogs.length === 0 ? (
                <p className="text-xs text-[var(--sp-muted)]">No logs recorded in local demo mode.</p>
              ) : (
                selected.errorLogs.map((log) => (
                  <p key={log} className="text-xs font-mono-tabular text-[var(--sp-text)] bg-[var(--sp-bg)] p-2.5 rounded-lg border border-[var(--sp-border-subtle)]">
                    {log}
                  </p>
                ))
              )}
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="sp-btn-ghost px-4 py-2 rounded-lg text-xs font-medium"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  pushToast({
                    title: 'Demo connectivity note',
                    detail: `${selected.name} remains intentionally disconnected in Phase 1.`,
                    tone: 'info',
                  });
                }}
                className="sp-btn-primary px-4 py-2 rounded-lg text-xs font-medium"
              >
                Check Status
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
