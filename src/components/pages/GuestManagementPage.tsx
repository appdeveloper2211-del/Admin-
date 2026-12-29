import React, { useState } from 'react';
import { Check, Mic, MicOff, UserMinus, X } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import {
  AvatarImage,
  DataTable,
  FieldLabel,
  FilterTabs,
  PageHeader,
  StatusText,
  ToggleSwitch,
} from '../ui/Primitives';

export const GuestManagementPage: React.FC = () => {
  const { guests, updateGuest, maxGuestCapacity, setMaxGuestCapacity, activeSubTab, pushToast } = useAdmin();
  const [tab, setTab] = useState(activeSubTab ?? 'active');

  const rows = guests.filter((g) => {
    if (tab === 'active') return g.status === 'Active';
    if (tab === 'requests') return g.status === 'Pending Request' || g.status === 'Accepted Invite';
    return true;
  });

  return (
    <div className="space-y-6">
      <PageHeader
        meta="People & Broadcast · Stage & Audio Permissions"
        title="Guest Management"
        subtitle="Manage active stage guests, incoming requests, accepted invitations, microphone permissions, connection health, and guest seat capacity."
      />

      <FilterTabs
        tabs={[
          { id: 'active', label: 'Active Guests', count: guests.filter((g) => g.status === 'Active').length },
          {
            id: 'requests',
            label: 'Requests & Invites',
            count: guests.filter((g) => g.status === 'Pending Request' || g.status === 'Accepted Invite').length,
          },
          { id: 'settings', label: 'Seat Capacity' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'settings' ? (
        <div className="sp-card rounded-xl p-6 max-w-xl space-y-5">
          <h2 className="text-base font-semibold text-[var(--sp-text)]">Maximum Guest Capacity</h2>
          <div>
            <FieldLabel label={`Allowed Guest Seats per Room: ${maxGuestCapacity}`} hint="Range 2–12" />
            <input
              type="range"
              min={2}
              max={12}
              value={maxGuestCapacity}
              onChange={(e) => setMaxGuestCapacity(Number(e.target.value))}
              className="w-full accent-[var(--sp-primary)]"
            />
            <div className="flex justify-between text-xs text-[var(--sp-muted)] font-mono-tabular mt-1">
              <span>2 seats</span>
              <span>8 default</span>
              <span>12 max</span>
            </div>
          </div>
          <button
            type="button"
            onClick={() => pushToast({ title: 'Write action disabled', detail: 'Guest capacity endpoint is pending Railway verification.', tone: 'warning' })}
            className="sp-btn-primary px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
          >
            Apply Capacity Limit
          </button>
        </div>
      ) : (
        <div className="sp-card rounded-xl overflow-hidden">
          <DataTable
            rows={rows}
            columns={[
              {
                key: 'guest',
                label: 'Guest',
                render: (g) => (
                  <div className="flex items-center gap-2.5">
                    <AvatarImage src={g.avatar} name={g.userName} size="sm" />
                    <div>
                      <div className="font-medium text-[var(--sp-text)]">{g.userName}</div>
                      <div className="text-xs text-[var(--sp-muted)] font-mono-tabular">{g.userId}</div>
                    </div>
                  </div>
                ),
              },
              {
                key: 'room',
                label: 'Room / Seat',
                render: (g) => (
                  <div>
                    <div className="text-xs font-medium text-[var(--sp-text)]">{g.roomName}</div>
                    <div className="text-[11px] text-[var(--sp-muted)]">
                      {g.roomType} · {g.seatNumber ? `Seat #${g.seatNumber}` : 'Unassigned'}
                    </div>
                  </div>
                ),
              },
              {
                key: 'mic',
                label: 'Mic Permission',
                align: 'center',
                render: (g) => (
                  <div className="inline-flex items-center gap-2">
                    {g.micPermission ? <Mic className="w-3.5 h-3.5 text-emerald-400" /> : <MicOff className="w-3.5 h-3.5 text-[var(--sp-muted)]" />}
                    <ToggleSwitch
                      checked={g.micPermission}
                      onChange={(v) => updateGuest(g.id, { micPermission: v, lastEvent: v ? 'Mic granted' : 'Mic muted' })}
                      label={`Toggle mic permission for ${g.userName}`}
                    />
                  </div>
                ),
              },
              {
                key: 'conn',
                label: 'Connection',
                render: (g) => (
                  <StatusText
                    label={g.connectionQuality}
                    tone={g.connectionQuality === 'Strong' ? 'success' : g.connectionQuality === 'Fair' ? 'warning' : 'danger'}
                  />
                ),
              },
              {
                key: 'history',
                label: 'Last Event',
                render: (g) => (
                  <div className="text-xs">
                    <div className="text-[var(--sp-text)]">{g.lastEvent}</div>
                    <div className="text-[var(--sp-muted)]">Joined {g.joinedAt}</div>
                  </div>
                ),
              },
              {
                key: 'actions',
                label: 'Actions',
                align: 'right',
                render: (g) => (
                  <div className="inline-flex items-center gap-1.5 justify-end">
                    {g.status === 'Pending Request' && (
                      <>
                        <button
                          type="button"
                          onClick={() => {
                            updateGuest(g.id, { status: 'Active', seatNumber: 3, micPermission: true, lastEvent: 'Accepted onto seat #3' });
                            pushToast({ title: 'Guest request accepted', detail: g.userName, tone: 'success' });
                          }}
                          className="sp-btn-ghost p-2 rounded-lg text-emerald-400"
                          title="Accept guest request"
                        >
                          <Check className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            updateGuest(g.id, { status: 'Removed', lastEvent: 'Request declined' });
                            pushToast({ title: 'Request declined', detail: g.userName, tone: 'info' });
                          }}
                          className="sp-btn-ghost p-2 rounded-lg text-rose-400"
                          title="Decline request"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </>
                    )}
                    {g.status !== 'Removed' && g.status !== 'Pending Request' && (
                      <button
                        type="button"
                        onClick={() => {
                          updateGuest(g.id, { status: 'Removed', micPermission: false, seatNumber: null, lastEvent: 'Removed by admin' });
                          pushToast({ title: 'Guest removed', detail: g.userName, tone: 'warning' });
                        }}
                        className="sp-btn-ghost p-2 rounded-lg text-rose-400"
                        title="Remove guest from stage"
                      >
                        <UserMinus className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}
    </div>
  );
};
