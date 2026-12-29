import React, { useMemo, useState } from 'react';
import { Eye, Radio, StopCircle, AlertTriangle } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import type { LiveStreamRecord } from '../../types/admin';
import {
  AvatarImage,
  ConfirmDialog,
  FilterTabs,
  PageHeader,
  SearchInput,
  StatusText,
  ToggleSwitch,
} from '../ui/Primitives';

export const LiveStreamsPage: React.FC = () => {
  const { liveStreams, updateLiveStream, activeSubTab, pushToast } = useAdmin();
  const [tab, setTab] = useState(activeSubTab ?? 'active');
  const [query, setQuery] = useState('');
  const [endingTarget, setEndingTarget] = useState<LiveStreamRecord | null>(null);
  const [globalSettings, setGlobalSettings] = useState({
    requireVerification: true,
    allowGuestCoHost: true,
    autoFlagReportsThreshold: 5,
    maxStreamHours: 8,
  });

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return liveStreams.filter((s) => {
      if (tab === 'reports' && s.reportsCount === 0) return false;
      if (!q) return true;
      return (
        s.title.toLowerCase().includes(q) ||
        s.hostName.toLowerCase().includes(q) ||
        s.id.toLowerCase().includes(q)
      );
    });
  }, [liveStreams, query, tab]);

  const confirmEndSession = () => {
    if (!endingTarget) return;
    updateLiveStream(endingTarget.id, { status: 'Ended', viewers: 0 }, 'Ended live session');
    pushToast({
      title: 'Live session ended (Demo)',
      detail: `${endingTarget.hostName} · ${endingTarget.id}`,
      tone: 'warning',
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="People & Broadcast · Agora RTC Ready"
        title="Live Stream Management"
        subtitle="Monitor active hosts, viewer counts, live duration, stream reports, host permissions, and end sessions."
      />

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <FilterTabs
          tabs={[
            { id: 'active', label: 'Active Streams', count: liveStreams.filter((s) => s.status !== 'Ended').length },
            { id: 'reports', label: 'Reported', count: liveStreams.filter((s) => s.reportsCount > 0).length },
            { id: 'settings', label: 'Live Settings' },
          ]}
          active={tab}
          onChange={setTab}
        />
        {tab !== 'settings' && (
          <SearchInput value={query} onChange={setQuery} placeholder="Search host, room title, ID..." className="sm:w-64" />
        )}
      </div>

      {tab === 'settings' ? (
        <div className="sp-card rounded-xl p-6 max-w-2xl space-y-5">
          <h2 className="text-base font-semibold text-[var(--sp-text)]">Global Broadcast Permissions</h2>
          <div className="divide-y divide-[var(--sp-border-subtle)]">
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-[var(--sp-text)]">Require Host Verification</div>
                <div className="text-xs text-[var(--sp-muted)]">Only verified accounts can start public live broadcasts.</div>
              </div>
              <ToggleSwitch
                checked={globalSettings.requireVerification}
                onChange={(v) => setGlobalSettings({ ...globalSettings, requireVerification: v })}
              />
            </div>
            <div className="py-3.5 flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-[var(--sp-text)]">Allow Guest Co-Host Video</div>
                <div className="text-xs text-[var(--sp-muted)]">Hosts may invite accepted listeners onto camera.</div>
              </div>
              <ToggleSwitch
                checked={globalSettings.allowGuestCoHost}
                onChange={(v) => setGlobalSettings({ ...globalSettings, allowGuestCoHost: v })}
              />
            </div>
            <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-[var(--sp-text)]">Report Escalation Threshold</div>
                <div className="text-xs text-[var(--sp-muted)]">Auto-flag stream to moderators after N reports.</div>
              </div>
              <input
                type="number"
                min={1}
                max={50}
                value={globalSettings.autoFlagReportsThreshold}
                onChange={(e) =>
                  setGlobalSettings({ ...globalSettings, autoFlagReportsThreshold: Number(e.target.value) })
                }
                className="sp-input rounded-lg px-3 py-2 text-sm w-28 tabular-nums"
              />
            </div>
            <div className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <div className="text-sm font-medium text-[var(--sp-text)]">Maximum Continuous Duration (Hours)</div>
                <div className="text-xs text-[var(--sp-muted)]">Prevents stale unattended broadcasts.</div>
              </div>
              <input
                type="number"
                min={1}
                max={24}
                value={globalSettings.maxStreamHours}
                onChange={(e) => setGlobalSettings({ ...globalSettings, maxStreamHours: Number(e.target.value) })}
                className="sp-input rounded-lg px-3 py-2 text-sm w-28 tabular-nums"
              />
            </div>
          </div>
          <button
            type="button"
            onClick={() => pushToast({ title: 'Live settings saved locally', tone: 'success' })}
            className="sp-btn-primary px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
          >
            Save Broadcast Settings
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {filtered.map((stream) => (
            <div key={stream.id} className="sp-card rounded-xl overflow-hidden flex flex-col">
              <div className="relative h-44 overflow-hidden">
                <img
                  src={stream.coverImage}
                  alt={stream.title}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#12080a] via-[#12080a]/45 to-transparent" />
                <div className="absolute top-3 left-4 right-4 flex items-center justify-between text-xs font-medium text-white">
                  <span className="inline-flex items-center gap-1.5">
                    <Radio className={`w-3.5 h-3.5 ${stream.status === 'Ended' ? 'text-neutral-400' : 'text-rose-400'}`} />
                    {stream.status} · {stream.id}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular">
                    <Eye className="w-3.5 h-3.5" />
                    {stream.viewers.toLocaleString()}
                  </span>
                </div>
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-base font-semibold text-white truncate">{stream.title}</h3>
                  <p className="text-xs text-white/75">
                    {stream.category} · {stream.resolution} · Started {stream.startedAt} ({stream.durationMinutes}m)
                  </p>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col gap-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <AvatarImage src={stream.hostAvatar} name={stream.hostName} size="md" goldRing />
                    <div className="min-w-0">
                      <div className="text-sm font-medium text-[var(--sp-text)] truncate">{stream.hostName}</div>
                      <div className="text-xs text-[var(--sp-muted)]">{stream.hostHandle}</div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-xs text-[var(--sp-muted)]">Coins Earned</div>
                    <div className="text-sm font-mono-tabular font-semibold text-[var(--sp-accent)]">
                      {stream.coinsEarned.toLocaleString()}
                    </div>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-3 border-t border-[var(--sp-border-subtle)]">
                  <div className="flex items-center gap-3">
                    <StatusText
                      label={stream.reportsCount > 0 ? `${stream.reportsCount} reports` : '0 reports'}
                      tone={stream.reportsCount > 0 ? 'warning' : 'success'}
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-[var(--sp-muted)]">Comments</span>
                    <ToggleSwitch
                      checked={stream.commentsEnabled}
                      onChange={(v) => updateLiveStream(stream.id, { commentsEnabled: v })}
                      label="Toggle stream comments"
                    />
                    <span className="text-[var(--sp-muted)]">PK</span>
                    <ToggleSwitch
                      checked={stream.pkAllowed}
                      onChange={(v) => updateLiveStream(stream.id, { pkAllowed: v })}
                      label="Toggle PK permission"
                    />
                  </div>
                </div>

                <div className="flex items-center gap-2.5 mt-auto">
                  <button
                    type="button"
                    disabled={stream.status === 'Ended'}
                    onClick={() => {
                      updateLiveStream(stream.id, { status: 'Warning Issued' }, 'Issued host warning');
                      pushToast({ title: 'Warning sent to host', detail: stream.hostName, tone: 'warning' });
                    }}
                    className="sp-btn-ghost flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium min-h-[38px] disabled:opacity-40"
                  >
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-400" />
                    Warn Host
                  </button>
                  <button
                    type="button"
                    disabled={stream.status === 'Ended'}
                    onClick={() => setEndingTarget(stream)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium min-h-[38px] bg-rose-600 hover:bg-rose-500 text-white transition-colors disabled:opacity-40"
                  >
                    <StopCircle className="w-3.5 h-3.5" />
                    {stream.status === 'Ended' ? 'Session Ended' : 'End Live'}
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={Boolean(endingTarget)}
        onClose={() => setEndingTarget(null)}
        onConfirm={confirmEndSession}
        title={endingTarget ? `End ${endingTarget.hostName}'s live session?` : ''}
        description="Viewers will be disconnected immediately in production. This updates demo state only in Phase 1."
        confirmLabel="End Session"
      />
    </div>
  );
};
