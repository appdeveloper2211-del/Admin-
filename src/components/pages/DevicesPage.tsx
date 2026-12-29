import React, { useState } from 'react';
import { Smartphone, XCircle } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { DataTable, PageHeader, SearchInput, StatusText } from '../ui/Primitives';

export const DevicesPage: React.FC = () => {
  const { devices, updateDevice, pushToast } = useAdmin();
  const [query, setQuery] = useState('');

  const rows = devices.filter((d) => {
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      d.userName.toLowerCase().includes(q) ||
      d.model.toLowerCase().includes(q) ||
      d.userId.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Customization & System · Authorized Device Records"
        title="Device Management"
        subtitle="Displays only legitimately collected application session metadata: device type, model, app version, last activity, and authorization status."
        actions={
          <SearchInput value={query} onChange={setQuery} placeholder="Search user or model..." className="w-full sm:w-64" />
        }
      />

      <div className="sp-card rounded-xl overflow-hidden">
        <DataTable
          rows={rows}
          columns={[
            {
              key: 'user',
              label: 'Account',
              render: (d) => (
                <div>
                  <div className="font-medium text-[var(--sp-text)]">{d.userName}</div>
                  <div className="text-xs text-[var(--sp-muted)] font-mono-tabular">{d.userId}</div>
                </div>
              ),
            },
            {
              key: 'device',
              label: 'Device / OS',
              render: (d) => (
                <div className="flex items-center gap-2">
                  <Smartphone className="w-4 h-4 text-[var(--sp-accent)] shrink-0" />
                  <div>
                    <div className="text-xs font-medium text-[var(--sp-text)]">{d.model}</div>
                    <div className="text-[11px] text-[var(--sp-muted)]">{d.deviceType} · {d.osVersion}</div>
                  </div>
                </div>
              ),
            },
            {
              key: 'version',
              label: 'App Version',
              render: (d) => <span className="font-mono-tabular text-xs">{d.appVersion}</span>,
            },
            {
              key: 'loc',
              label: 'Location / IP',
              render: (d) => (
                <div className="text-xs">
                  <div className="text-[var(--sp-text)]">{d.location}</div>
                  <div className="text-[var(--sp-muted)] font-mono-tabular">{d.ipMasked}</div>
                </div>
              ),
            },
            {
              key: 'state',
              label: 'Session',
              render: (d) => (
                <div>
                  <StatusText
                    label={d.sessionState}
                    tone={d.sessionState === 'Active' ? 'success' : d.sessionState === 'Idle' ? 'warning' : 'danger'}
                  />
                  <div className="text-[11px] text-[var(--sp-muted)]">{d.lastActive}</div>
                </div>
              ),
            },
            {
              key: 'actions',
              label: 'Action',
              align: 'right',
              render: (d) =>
                d.sessionState !== 'Revoked' ? (
                  <button
                    type="button"
                    onClick={() => {
                      updateDevice(d.id, { sessionState: 'Revoked', authorized: false });
                      pushToast({ title: 'Session revoked (Demo)', detail: `${d.userName} · ${d.model}`, tone: 'warning' });
                    }}
                    className="sp-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    Revoke
                  </button>
                ) : (
                  <span className="text-xs text-[var(--sp-muted)]">Revoked</span>
                ),
            },
          ]}
        />
      </div>
    </div>
  );
};
