import React, { useMemo, useState } from 'react';
import { Lock, Mic, MicOff, ShieldAlert, Unlock } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import type { PartyRoomRecord } from '../../types/admin';
import {
  FilterTabs,
  Modal,
  PageHeader,
  SearchInput,
  StatusText,
  ToggleSwitch,
} from '../ui/Primitives';

export const PartyRoomsPage: React.FC = () => {
  const { partyRooms, updatePartyRoom, activeSubTab, pushToast } = useAdmin();
  const [tab, setTab] = useState(activeSubTab ?? 'all');
  const [typeFilter, setTypeFilter] = useState<'ALL' | PartyRoomRecord['type']>('ALL');
  const [query, setQuery] = useState('');
  const [seatRoom, setSeatRoom] = useState<PartyRoomRecord | null>(null);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return partyRooms.filter((r) => {
      if (tab === 'restricted' && !r.restricted && r.reportsCount === 0) return false;
      if (typeFilter !== 'ALL' && r.type !== typeFilter) return false;
      if (!q) return true;
      return r.name.toLowerCase().includes(q) || r.ownerName.toLowerCase().includes(q) || r.id.toLowerCase().includes(q);
    });
  }, [partyRooms, query, tab, typeFilter]);

  const liveSeatRoom = seatRoom ? partyRooms.find((r) => r.id === seatRoom.id) ?? null : null;

  const toggleSeatLock = (room: PartyRoomRecord, seatIndex: number) => {
    const seats = room.seats.map((s) =>
      s.seatIndex === seatIndex ? { ...s, locked: !s.locked } : s
    );
    updatePartyRoom(room.id, { seats }, `Toggled lock on seat #${seatIndex}`);
  };

  const toggleSeatMute = (room: PartyRoomRecord, seatIndex: number) => {
    const seats = room.seats.map((s) =>
      s.seatIndex === seatIndex ? { ...s, micMuted: !s.micMuted } : s
    );
    updatePartyRoom(room.id, { seats }, `Toggled mute on seat #${seatIndex}`);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="People & Broadcast · Audio, Party, Music & Gaming"
        title="Party Room Management"
        subtitle="Control public and private rooms, room owners, themes, live seat locking/muting, reports, and restrictions."
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
        <FilterTabs
          tabs={[
            { id: 'all', label: 'All Rooms', count: partyRooms.length },
            { id: 'seats', label: 'Seat Manager' },
            { id: 'restricted', label: 'Restricted & Reports', count: partyRooms.filter((r) => r.restricted || r.reportsCount > 0).length },
          ]}
          active={tab}
          onChange={setTab}
        />

        <div className="flex flex-col sm:flex-row gap-2.5">
          <SearchInput value={query} onChange={setQuery} placeholder="Search room or owner..." className="sm:w-60" />
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value as 'ALL' | PartyRoomRecord['type'])}
            className="sp-input rounded-lg px-3 py-2 text-sm min-h-[40px]"
            aria-label="Filter room type"
          >
            <option value="ALL">All Types</option>
            <option value="Audio">Audio Rooms</option>
            <option value="Party">Party Rooms</option>
            <option value="Music">Music Rooms</option>
            <option value="Gaming">Gaming Rooms</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {filtered.map((room) => (
          <div key={room.id} className="sp-card rounded-xl p-5 space-y-4">
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs text-[var(--sp-muted)] font-mono-tabular">
                  {room.id} · {room.type} · {room.visibility}
                </div>
                <h3 className="text-lg font-semibold text-[var(--sp-text)] mt-0.5 truncate">{room.name}</h3>
                <p className="text-xs text-[var(--sp-muted)] mt-0.5">
                  Owner: {room.ownerName} · Theme: <span className="text-[var(--sp-accent)]">{room.themeName}</span>
                </p>
              </div>
              <StatusText
                label={room.restricted ? 'Restricted' : 'Active'}
                tone={room.restricted ? 'danger' : 'success'}
              />
            </div>

            <div className="grid grid-cols-3 gap-3 text-xs pt-3 border-t border-[var(--sp-border-subtle)]">
              <div>
                <div className="text-[var(--sp-muted)]">Members</div>
                <div className="text-sm font-mono-tabular font-semibold text-[var(--sp-text)] mt-0.5">
                  {room.membersCount} / {room.maxMembers}
                </div>
              </div>
              <div>
                <div className="text-[var(--sp-muted)]">Seats Occupied</div>
                <div className="text-sm font-mono-tabular font-semibold text-[var(--sp-text)] mt-0.5">
                  {room.seats.filter((s) => s.occupied).length} / {room.seats.length}
                </div>
              </div>
              <div>
                <div className="text-[var(--sp-muted)]">Reports</div>
                <div className={`text-sm font-mono-tabular font-semibold mt-0.5 ${room.reportsCount > 0 ? 'text-amber-400' : 'text-[var(--sp-text)]'}`}>
                  {room.reportsCount}
                </div>
              </div>
            </div>

            {/* Compact seat preview grid */}
            <div className="grid grid-cols-4 sm:grid-cols-8 gap-2">
              {room.seats.map((seat) => (
                <button
                  key={seat.seatIndex}
                  type="button"
                  onClick={() => toggleSeatLock(room, seat.seatIndex)}
                  title={seat.occupied ? `${seat.userName} (${seat.role})` : seat.locked ? 'Locked seat — click to unlock' : 'Open seat — click to lock'}
                  className={`rounded-lg py-2 px-1 text-center border text-[10px] transition-colors ${
                    seat.locked
                      ? 'bg-rose-950/50 border-rose-700/60 text-rose-300'
                      : seat.occupied
                      ? 'bg-[var(--sp-bg)] border-[var(--sp-accent)]/45 text-[var(--sp-text)]'
                      : 'bg-[var(--sp-bg)] border-[var(--sp-border-subtle)] text-[var(--sp-muted)]'
                  }`}
                >
                  <div className="font-mono-tabular">#{seat.seatIndex}</div>
                  <div className="truncate mt-0.5">{seat.locked ? 'Lock' : seat.occupied ? seat.userName?.split(' ')[0] : 'Open'}</div>
                </button>
              ))}
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2.5 pt-3 border-t border-[var(--sp-border-subtle)]">
              <div className="flex items-center gap-2.5 text-xs">
                <span className="text-[var(--sp-muted)]">Restrict Room</span>
                <ToggleSwitch
                  checked={room.restricted}
                  onChange={(v) => {
                    updatePartyRoom(room.id, { restricted: v }, v ? 'Restricted party room' : 'Removed room restriction');
                    pushToast({
                      title: v ? 'Room restricted' : 'Restriction lifted',
                      detail: room.name,
                      tone: v ? 'warning' : 'success',
                    });
                  }}
                />
              </div>
              <button
                type="button"
                onClick={() => setSeatRoom(room)}
                className="sp-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium min-h-[36px]"
              >
                <ShieldAlert className="w-3.5 h-3.5 text-[var(--sp-accent)]" />
                Manage Seats
              </button>
            </div>
          </div>
        ))}
      </div>

      <Modal
        open={Boolean(liveSeatRoom)}
        onClose={() => setSeatRoom(null)}
        title={liveSeatRoom ? `Seat Control · ${liveSeatRoom.name}` : ''}
        subtitle="Seat lock/mute actions are disabled until the Railway seat control route is verified."
        width="lg"
      >
        {liveSeatRoom && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {liveSeatRoom.seats.map((seat) => (
              <div
                key={seat.seatIndex}
                className="flex items-center justify-between gap-3 p-3.5 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]"
              >
                <div className="min-w-0">
                  <div className="text-xs font-mono-tabular text-[var(--sp-accent)]">
                    Seat #{seat.seatIndex} · {seat.role}
                  </div>
                  <div className="text-sm font-medium text-[var(--sp-text)] truncate mt-0.5">
                    {seat.userName ?? (seat.locked ? 'Locked Slot' : 'Empty Slot')}
                  </div>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  {seat.occupied && (
                    <button
                      type="button"
                      onClick={() => toggleSeatMute(liveSeatRoom, seat.seatIndex)}
                      className="sp-btn-ghost p-2 rounded-lg"
                      title={seat.micMuted ? 'Unmute seat' : 'Mute seat'}
                    >
                      {seat.micMuted ? <MicOff className="w-4 h-4 text-rose-400" /> : <Mic className="w-4 h-4 text-emerald-400" />}
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => toggleSeatLock(liveSeatRoom, seat.seatIndex)}
                    className="sp-btn-ghost p-2 rounded-lg"
                    title={seat.locked ? 'Unlock seat' : 'Lock seat'}
                  >
                    {seat.locked ? <Lock className="w-4 h-4 text-rose-400" /> : <Unlock className="w-4 h-4 text-[var(--sp-muted)]" />}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </Modal>
    </div>
  );
};
