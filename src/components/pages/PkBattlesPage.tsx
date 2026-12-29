import React, { useState } from 'react';
import { Swords, Trophy } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import {
  DataTable,
  FieldLabel,
  FilterTabs,
  PageHeader,
  StatusText,
  ToggleSwitch,
} from '../ui/Primitives';

export const PkBattlesPage: React.FC = () => {
  const { pkBattles, setPkBattles, pkSettings, setPkSettings, activeSubTab, pushToast, logAudit } = useAdmin();
  const [tab, setTab] = useState(activeSubTab ?? 'active');

  const ongoing = pkBattles.filter((b) => b.status === 'Ongoing');
  const history = pkBattles.filter((b) => b.status !== 'Ongoing');

  const formatTimer = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  const endBattle = (id: string, winner: 'Team A' | 'Team B' | 'Draw') => {
    setPkBattles((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: 'Completed', remainingSeconds: 0, winner } : b))
    );
    logAudit('PK Battles', `Settled battle (${winner})`, id);
    pushToast({ title: 'PK Battle ended (Demo)', detail: `${id} winner: ${winner}`, tone: 'info' });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="People & Broadcast · Default 5-Minute Match Rules"
        title="PK Battle Management"
        subtitle="Oversee active Team A vs Team B battles, guest participants, scoring multipliers, WIN counters, and global PK availability."
        actions={
          <div className="flex items-center gap-3 px-3.5 py-2 rounded-lg bg-[var(--sp-surface)] border border-[var(--sp-border)]">
            <span className="text-xs font-medium text-[var(--sp-text)]">PK System</span>
            <ToggleSwitch
              checked={pkSettings.enabled}
              onChange={(v) => {
                setPkSettings({ ...pkSettings, enabled: v });
                pushToast({ title: v ? 'PK battles enabled' : 'PK battles paused', tone: v ? 'success' : 'warning' });
              }}
              label="Enable or disable global PK system"
            />
          </div>
        }
      />

      <FilterTabs
        tabs={[
          { id: 'active', label: 'Active Battles', count: ongoing.length },
          { id: 'history', label: 'Battle History', count: history.length },
          { id: 'settings', label: 'PK Configuration' },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === 'active' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
          {ongoing.length === 0 ? (
            <div className="sp-card rounded-xl p-8 lg:col-span-2 text-center text-sm text-[var(--sp-muted)]">
              No active PK battles right now in the local demo.
            </div>
          ) : (
            ongoing.map((b) => {
              const total = Math.max(1, b.teamAScore + b.teamBScore);
              const pctA = Math.round((b.teamAScore / total) * 100);
              return (
                <div key={b.id} className="sp-card rounded-xl p-5 space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="inline-flex items-center gap-1.5 font-mono-tabular text-[var(--sp-accent)]">
                      <Swords className="w-3.5 h-3.5" />
                      {b.id} · Started {b.startedAt}
                    </span>
                    <span className="font-mono-tabular text-rose-400 font-semibold">
                      {formatTimer(b.remainingSeconds)} left
                    </span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <div className="text-xs text-[var(--sp-muted)]">Team A</div>
                      <div className="text-base font-semibold text-[var(--sp-text)]">{b.teamAName}</div>
                      <div className="text-xl font-semibold font-mono-tabular text-rose-400 mt-1">
                        {b.teamAScore.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-[var(--sp-muted)] mt-1">
                        Guests: {b.teamAGuests.join(', ') || 'None'}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-[var(--sp-muted)]">Team B</div>
                      <div className="text-base font-semibold text-[var(--sp-text)]">{b.teamBName}</div>
                      <div className="text-xl font-semibold font-mono-tabular text-[var(--sp-accent)] mt-1">
                        {b.teamBScore.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-[var(--sp-muted)] mt-1">
                        Guests: {b.teamBGuests.join(', ') || 'None'}
                      </div>
                    </div>
                  </div>

                  <div className="h-3 rounded-full overflow-hidden bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)] flex">
                    <div
                      className="h-full bg-gradient-to-r from-rose-700 to-red-500 transition-all duration-300"
                      style={{ width: `${pctA}%` }}
                    />
                    <div
                      className="h-full bg-gradient-to-r from-amber-500 to-yellow-400 transition-all duration-300"
                      style={{ width: `${100 - pctA}%` }}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-[var(--sp-border-subtle)] text-xs">
                    <span className="text-[var(--sp-muted)]">
                      Double-Tap: {b.doubleTapMultiplier}x · Gift Mult: {b.giftScoreMultiplier}x
                    </span>
                    <button
                      type="button"
                      onClick={() => endBattle(b.id, b.teamAScore > b.teamBScore ? 'Team A' : b.teamBScore > b.teamAScore ? 'Team B' : 'Draw')}
                      className="sp-btn-ghost px-3 py-1.5 rounded-lg text-xs font-medium text-rose-400"
                    >
                      Settle &amp; End
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'history' && (
        <div className="sp-card rounded-xl overflow-hidden">
          <DataTable
            rows={history}
            columns={[
              { key: 'id', label: 'Battle ID', render: (b) => <span className="font-mono-tabular text-xs">{b.id}</span> },
              {
                key: 'matchup',
                label: 'Matchup',
                render: (b) => (
                  <div>
                    <div className="font-medium text-[var(--sp-text)]">
                      {b.teamAName} vs {b.teamBName}
                    </div>
                    <div className="text-xs text-[var(--sp-muted)] font-mono-tabular">
                      {b.teamAScore.toLocaleString()} — {b.teamBScore.toLocaleString()}
                    </div>
                  </div>
                ),
              },
              {
                key: 'duration',
                label: 'Duration',
                render: (b) => <span className="font-mono-tabular text-xs">{Math.round(b.durationSeconds / 60)} min</span>,
              },
              {
                key: 'winner',
                label: 'Result',
                render: (b) => (
                  <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--sp-accent)]">
                    <Trophy className="w-3.5 h-3.5" />
                    {b.winner}
                  </span>
                ),
              },
              {
                key: 'reports',
                label: 'Reports',
                align: 'right',
                render: (b) => <StatusText label={b.reportsCount > 0 ? `${b.reportsCount} flagged` : 'Clean'} tone={b.reportsCount > 0 ? 'warning' : 'success'} />,
              },
            ]}
          />
        </div>
      )}

      {tab === 'settings' && (
        <div className="sp-card rounded-xl p-6 max-w-2xl space-y-5">
          <h2 className="text-base font-semibold text-[var(--sp-text)]">Match &amp; Scoring Rules</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel label="Default Match Duration (minutes)" hint="Standard: 5" />
              <input
                type="number"
                min={1}
                max={30}
                value={pkSettings.defaultDurationMinutes}
                onChange={(e) => setPkSettings({ ...pkSettings, defaultDurationMinutes: Number(e.target.value) })}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <FieldLabel label="Double-Tap Score per Tap" />
              <input
                type="number"
                min={1}
                max={50}
                value={pkSettings.doubleTapPoints}
                onChange={(e) => setPkSettings({ ...pkSettings, doubleTapPoints: Number(e.target.value) })}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <FieldLabel label="Double-Tap Bonus Window (seconds)" />
              <input
                type="number"
                min={5}
                max={120}
                value={pkSettings.doubleTapWindowSeconds}
                onChange={(e) => setPkSettings({ ...pkSettings, doubleTapWindowSeconds: Number(e.target.value) })}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm tabular-nums"
              />
            </div>
            <div>
              <FieldLabel label="Gift Score Ratio (points per coin)" />
              <input
                type="number"
                min={1}
                max={100}
                value={pkSettings.giftCoinToScoreRatio}
                onChange={(e) => setPkSettings({ ...pkSettings, giftCoinToScoreRatio: Number(e.target.value) })}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm tabular-nums"
              />
            </div>
          </div>

          <div className="divide-y divide-[var(--sp-border-subtle)] pt-2">
            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-[var(--sp-text)]">WIN Counter Tracking</div>
                <div className="text-xs text-[var(--sp-muted)]">Display cumulative host PK victory count in room header.</div>
              </div>
              <ToggleSwitch
                checked={pkSettings.winCounterEnabled}
                onChange={(v) => setPkSettings({ ...pkSettings, winCounterEnabled: v })}
              />
            </div>
            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-[var(--sp-text)]">Win Streak Bonus</div>
                <div className="text-xs text-[var(--sp-muted)]">Grant bonus points for 3+ consecutive PK victories.</div>
              </div>
              <ToggleSwitch
                checked={pkSettings.streakBonusEnabled}
                onChange={(v) => setPkSettings({ ...pkSettings, streakBonusEnabled: v })}
              />
            </div>
            <div className="py-3 flex items-center justify-between">
              <div>
                <div className="text-sm font-medium text-[var(--sp-text)]">Allow Guest Participants</div>
                <div className="text-xs text-[var(--sp-muted)]">Permit invited guests on Team A and Team B stages.</div>
              </div>
              <ToggleSwitch
                checked={pkSettings.allowGuestJoin}
                onChange={(v) => setPkSettings({ ...pkSettings, allowGuestJoin: v })}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              logAudit('PK Battles', 'Saved PK configuration (demo)', `${pkSettings.defaultDurationMinutes}m default`);
              pushToast({ title: 'PK settings saved locally', tone: 'success' });
            }}
            className="sp-btn-primary px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
          >
            Save PK Configuration
          </button>
        </div>
      )}
    </div>
  );
};
