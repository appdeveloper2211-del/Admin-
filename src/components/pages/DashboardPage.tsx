import React, { useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ArrowUpRight, BadgeCheck, Radio } from 'lucide-react';
import { ASSETS } from '../../data/assets';
import { ACTIVITY_FEED, DASHBOARD_SERIES, TOP_GIFT_SENDERS } from '../../data/demoData';
import { useAdmin } from '../../context/AdminContext';
import type { Timeframe } from '../../types/admin';
import { AvatarImage, FilterTabs, MetricCard, PageHeader, StatusText } from '../ui/Primitives';

const REVENUE_MIX = [
  { name: 'Gifts', value: 62, color: '#dc2626' },
  { name: 'VIP Passes', value: 21, color: '#e5b84b' },
  { name: 'Store & Frames', value: 11, color: '#9f1239' },
  { name: 'PK Boosts', value: 6, color: '#7f1d1d' },
];

export const DashboardPage: React.FC = () => {
  const {
    users,
    liveStreams,
    partyRooms,
    pkBattles,
    agencies,
    cpAccounts,
    transactions,
    integrations,
    navigate,
  } = useAdmin();

  const [timeframe, setTimeframe] = useState<Timeframe>('weekly');

  const chartData = DASHBOARD_SERIES[timeframe];
  const multiplier = timeframe === 'daily' ? 1 : timeframe === 'weekly' ? 7 : 30;

  const activeLives = liveStreams.filter((s) => s.status !== 'Ended').length;
  const activeRooms = partyRooms.filter((r) => r.active).length;
  const ongoingPk = pkBattles.filter((b) => b.status === 'Ongoing').length;
  const onlineNow = 42860 + users.filter((u) => u.online).length;
  const vipMembers = 18836;
  const revenueDisplay = timeframe === 'daily' ? '$32,500' : timeframe === 'weekly' ? '$284,600' : '$1,248,900';

  const topHosts = [...users]
    .filter((u) => u.role === 'Host')
    .sort((a, b) => b.diamonds - a.diamonds)
    .slice(0, 4);

  const topAgencies = [...agencies]
    .filter((a) => a.status === 'Active')
    .sort((a, b) => b.monthlyDiamonds - a.monthlyDiamonds)
    .slice(0, 3);

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Phase 1 Demo Environment · Sample Streaming Analytics"
        title="Command Dashboard"
        subtitle="Unified operational overview across users, live broadcasts, party rooms, PK arenas, agencies, CP pairs, and economy flow."
        actions={
          <FilterTabs
            tabs={[
              { id: 'daily', label: 'Daily' },
              { id: 'weekly', label: 'Weekly' },
              { id: 'monthly', label: 'Monthly' },
            ]}
            active={timeframe}
            onChange={(id) => setTimeframe(id as Timeframe)}
          />
        }
      />

      {/* Primary KPI Grid — 14 required metrics organized cleanly */}
      <section aria-label="Core platform metrics" className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Total Registered Users"
          value="894,218"
          delta="+6.4%"
          trend="up"
          hint={`+${(1840 * multiplier).toLocaleString()} new registrations`}
        />
        <MetricCard
          label="Active / Online Users"
          value={`214.8k / ${onlineNow.toLocaleString()}`}
          delta="+11.2%"
          trend="up"
          hint="Peak concurrency 20:30 local"
        />
        <MetricCard
          label="Revenue (Simulated)"
          value={revenueDisplay}
          delta="+14.8%"
          trend="up"
          hint={`${timeframe.charAt(0).toUpperCase() + timeframe.slice(1)} gross inflow`}
          gold
        />
        <MetricCard
          label="Total Coins Issued"
          value="428.6M"
          delta="+9.1%"
          trend="up"
          hint="184,920 gift transactions"
          gold
        />
      </section>

      <section aria-label="Operational ecosystem metrics" className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <MetricCard label="Live Hosts" value="1,284" hint={`${activeLives} featured streams`} />
        <MetricCard label="Active Live Rooms" value={String(342 + activeLives)} hint="Agora RTC planned" />
        <MetricCard label="Active Party Rooms" value={String(198 + activeRooms)} hint="Audio, Music, Gaming" />
        <MetricCard label="Ongoing PK Battles" value={String(26 + ongoingPk)} hint="Default 5-min timer" />
        <MetricCard label="Total Agencies" value={String(138 + agencies.length)} hint={`${agencies.filter((a) => a.status === 'Pending').length} pending review`} />
        <MetricCard label="CP Accounts / VIP" value={`${(4920 + cpAccounts.length).toLocaleString()} / ${vipMembers.toLocaleString()}`} hint="Separate CP ledger" gold />
      </section>

      {/* Featured Broadcast Banner + Revenue Chart */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-stretch">
        <div className="xl:col-span-2 sp-card rounded-xl p-5 flex flex-col">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-semibold text-[var(--sp-text)]">
                Revenue &amp; Gift Activity
              </h2>
              <p className="text-xs text-[var(--sp-muted)] mt-0.5">
                Simulated USD revenue trend across the selected {timeframe} window.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('wallet', 'transactions')}
              className="inline-flex items-center gap-1 text-xs font-medium text-[var(--sp-accent)] hover:underline whitespace-nowrap"
            >
              View ledger <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="h-[280px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 8, right: 8, left: -12, bottom: 0 }}>
                <defs>
                  <linearGradient id="spRevFill" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="var(--sp-primary)" stopOpacity={0.42} />
                    <stop offset="100%" stopColor="var(--sp-primary)" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--sp-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--sp-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `$${v >= 1000 ? `${Math.round(v / 1000)}k` : v}`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#14080b',
                    border: '1px solid #3c1c23',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#f7f1f2',
                  }}
                />
                <Area
                  type="monotone"
                  dataKey="revenue"
                  name="Revenue (USD)"
                  stroke="var(--sp-primary)"
                  strokeWidth={2.5}
                  fill="url(#spRevFill)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="sp-card rounded-xl overflow-hidden flex flex-col justify-between">
          <div className="relative h-44 w-full overflow-hidden">
            <img
              src={ASSETS.liveStage}
              alt="SUNOPARTY crimson broadcast studio"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-[#12080a] via-[#12080a]/50 to-transparent" />
            <div className="absolute bottom-3 left-4 right-4">
              <div className="flex items-center gap-1.5 text-xs font-medium text-rose-400">
                <Radio className="w-3.5 h-3.5" />
                <span>Featured Live Room · LV-8801</span>
              </div>
              <h3 className="text-base font-semibold text-white mt-0.5 truncate">
                Crimson Unplugged — Late Night Vocals
              </h3>
            </div>
          </div>
          <div className="p-5 flex-1 flex flex-col justify-between gap-4">
            <div className="grid grid-cols-2 gap-3">
              <div>
                <p className="text-xs text-[var(--sp-muted)]">Current Viewers</p>
                <p className="text-lg font-semibold font-mono-tabular text-[var(--sp-text)]">4,820</p>
              </div>
              <div>
                <p className="text-xs text-[var(--sp-muted)]">Gift Coins Earned</p>
                <p className="text-lg font-semibold font-mono-tabular text-[var(--sp-accent)]">184,200</p>
              </div>
            </div>
            <div className="flex items-center gap-2 pt-3 border-t border-[var(--sp-border-subtle)]">
              <button
                type="button"
                onClick={() => navigate('live-streams', 'active')}
                className="sp-btn-primary flex-1 px-4 py-2 rounded-lg text-xs font-medium min-h-[38px]"
              >
                Manage Live Rooms
              </button>
              <button
                type="button"
                onClick={() => navigate('themes')}
                className="sp-btn-ghost px-3.5 py-2 rounded-lg text-xs font-medium min-h-[38px]"
              >
                Theme Studio
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Active Users Bar Chart + Revenue Mix Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 sp-card rounded-xl p-5">
          <h2 className="text-base font-semibold text-[var(--sp-text)]">Active Users &amp; Gift Volume</h2>
          <p className="text-xs text-[var(--sp-muted)] mt-0.5 mb-5">
            Engagement distribution across {timeframe} intervals (sample data).
          </p>
          <div className="h-[240px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 6, right: 6, left: -12, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" vertical={false} />
                <XAxis dataKey="label" stroke="var(--sp-muted)" fontSize={12} tickLine={false} axisLine={false} />
                <YAxis stroke="var(--sp-muted)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#14080b',
                    border: '1px solid #3c1c23',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#f7f1f2',
                  }}
                />
                <Bar dataKey="users" name="Active Users" fill="var(--sp-primary)" radius={[6, 6, 0, 0]} />
                <Bar dataKey="gifts" name="Gifts Sent" fill="var(--sp-accent)" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="sp-card rounded-xl p-5 flex flex-col">
          <h2 className="text-base font-semibold text-[var(--sp-text)]">Monetization Mix</h2>
          <p className="text-xs text-[var(--sp-muted)] mt-0.5 mb-3">Share of simulated coin outflow</p>
          <div className="h-[180px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={REVENUE_MIX} dataKey="value" nameKey="name" innerRadius={48} outerRadius={74} paddingAngle={3}>
                  {REVENUE_MIX.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="transparent" />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#14080b',
                    border: '1px solid #3c1c23',
                    borderRadius: '10px',
                    fontSize: '12px',
                    color: '#f7f1f2',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="mt-2 space-y-2 text-xs">
            {REVENUE_MIX.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-[var(--sp-muted)]">
                  <span className="w-2.5 h-2.5 rounded-sm shrink-0" style={{ backgroundColor: item.color }} />
                  <span>{item.name}</span>
                </div>
                <span className="font-mono-tabular text-[var(--sp-text)] font-medium">{item.value}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Leaderboards & Live Feed */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="sp-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[var(--sp-text)]">Live Activity Feed</h2>
            <span className="text-xs text-[var(--sp-muted)]">Demo stream</span>
          </div>
          <div className="divide-y divide-[var(--sp-border-subtle)]">
            {ACTIVITY_FEED.map((item) => (
              <div key={item.id} className="py-3 first:pt-0 last:pb-0">
                <div className="flex items-baseline justify-between gap-3">
                  <p className="text-sm font-medium text-[var(--sp-text)]">{item.title}</p>
                  <span className="text-xs text-[var(--sp-muted)] shrink-0 tabular-nums">{item.time}</span>
                </div>
                <p className="text-xs text-[var(--sp-muted)] mt-0.5">{item.meta}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="sp-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[var(--sp-text)]">Top Gift Senders</h2>
            <button
              type="button"
              onClick={() => navigate('gifts', 'ranking')}
              className="text-xs text-[var(--sp-accent)] hover:underline"
            >
              Rankings
            </button>
          </div>
          <div className="divide-y divide-[var(--sp-border-subtle)]">
            {TOP_GIFT_SENDERS.map((sender, idx) => (
              <div key={sender.handle} className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono-tabular text-[var(--sp-accent)] w-4">{idx + 1}.</span>
                    <span className="text-sm font-medium text-[var(--sp-text)] truncate">{sender.name}</span>
                  </div>
                  <p className="text-xs text-[var(--sp-muted)] ml-6">
                    {sender.handle} · {sender.vip}
                  </p>
                </div>
                <span className="text-sm font-mono-tabular text-[var(--sp-accent)] shrink-0">
                  {sender.coins.toLocaleString()}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="sp-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[var(--sp-text)]">Top Hosts &amp; Agencies</h2>
            <button
              type="button"
              onClick={() => navigate('agencies', 'rankings')}
              className="text-xs text-[var(--sp-accent)] hover:underline"
            >
              All Agencies
            </button>
          </div>
          <div className="space-y-3">
            {topHosts.slice(0, 3).map((host) => (
              <div key={host.id} className="flex items-center justify-between gap-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <AvatarImage src={host.avatar} name={host.displayName} size="sm" goldRing={host.vipTier >= 6} />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="text-sm font-medium text-[var(--sp-text)] truncate">{host.displayName}</span>
                      {host.blueBadge && <BadgeCheck className="w-3.5 h-3.5 text-sky-400 shrink-0" />}
                    </div>
                    <p className="text-xs text-[var(--sp-muted)] truncate">{host.agencyName ?? 'Independent'}</p>
                  </div>
                </div>
                <span className="text-xs font-mono-tabular text-[var(--sp-text)] shrink-0">
                  {(host.diamonds / 1000).toFixed(0)}k dia
                </span>
              </div>
            ))}
            <div className="pt-3 border-t border-[var(--sp-border-subtle)] space-y-2">
              {topAgencies.map((ag) => (
                <div key={ag.id} className="flex items-center justify-between text-xs">
                  <span className="text-[var(--sp-muted)] truncate">
                    #{ag.rank} · {ag.name}
                  </span>
                  <span className="font-mono-tabular text-[var(--sp-accent)] shrink-0">
                    {(ag.monthlyDiamonds / 1000000).toFixed(1)}M
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Recent Transactions & System Health Cards */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5">
        <div className="xl:col-span-2 sp-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[var(--sp-text)]">Recent Transactions</h2>
            <button
              type="button"
              onClick={() => navigate('wallet', 'transactions')}
              className="text-xs text-[var(--sp-accent)] hover:underline"
            >
              Open Wallet
            </button>
          </div>
          <div className="overflow-x-auto sp-scrollbar">
            <table className="w-full text-left text-sm min-w-[560px]">
              <thead>
                <tr className="border-b border-[var(--sp-border-subtle)] text-xs text-[var(--sp-muted)]">
                  <th className="pb-2.5 font-medium">Reference</th>
                  <th className="pb-2.5 font-medium">User</th>
                  <th className="pb-2.5 font-medium">Type</th>
                  <th className="pb-2.5 font-medium text-right">Coins</th>
                  <th className="pb-2.5 font-medium text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--sp-border-subtle)]">
                {transactions.slice(0, 5).map((tx) => (
                  <tr key={tx.id} className="hover:bg-white/[0.02]">
                    <td className="py-3 font-mono-tabular text-xs text-[var(--sp-muted)]">{tx.id}</td>
                    <td className="py-3 font-medium text-[var(--sp-text)]">{tx.userName}</td>
                    <td className="py-3 text-xs text-[var(--sp-muted)]">{tx.type}</td>
                    <td
                      className={`py-3 text-right font-mono-tabular text-xs ${
                        tx.amountCoins >= 0 ? 'text-emerald-400' : 'text-rose-400'
                      }`}
                    >
                      {tx.amountCoins >= 0 ? '+' : ''}
                      {tx.amountCoins.toLocaleString()}
                    </td>
                    <td className="py-3 text-right">
                      <StatusText
                        label={tx.status}
                        tone={tx.status === 'Completed' ? 'success' : tx.status === 'Refunded' ? 'warning' : 'info'}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="sp-card rounded-xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-[var(--sp-text)]">System Health</h2>
            <button
              type="button"
              onClick={() => navigate('system-health')}
              className="text-xs text-[var(--sp-accent)] hover:underline"
            >
              Integrations
            </button>
          </div>
          <p className="text-xs text-[var(--sp-muted)] mb-3">
            Phase 1 demo status only. Live services remain disconnected.
          </p>
          <div className="divide-y divide-[var(--sp-border-subtle)]">
            {integrations.slice(0, 5).map((svc) => (
              <div key={svc.id} className="py-2.5 flex items-center justify-between gap-2">
                <div className="min-w-0">
                  <div className="text-sm text-[var(--sp-text)] truncate">{svc.name}</div>
                  <div className="text-[11px] text-[var(--sp-muted)]">{svc.provider}</div>
                </div>
                <StatusText
                  label={svc.status}
                  tone={svc.status === 'Demo Mode' ? 'gold' : 'muted'}
                />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
