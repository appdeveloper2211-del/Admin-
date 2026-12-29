import React, { useState } from 'react';
import { Bell, Send } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import type { NotificationRecord } from '../../types/admin';
import { DataTable, FieldLabel, PageHeader, StatusText } from '../ui/Primitives';

export const NotificationsPage: React.FC = () => {
  const { notifications, addNotification } = useAdmin();
  const [title, setTitle] = useState('');
  const [message, setMessage] = useState('');
  const [channel, setChannel] = useState<NotificationRecord['channel']>('Push');
  const [targetAudience, setTargetAudience] = useState<NotificationRecord['targetAudience']>('All Users');
  const [targetDetail, setTargetDetail] = useState('Global Lobby');

  const handleDispatch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !message.trim()) return;
    const now = new Date();
    const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
      now.getDate()
    ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
    const recipients =
      targetAudience === 'All Users'
        ? 894200
        : targetAudience === 'VIP Members'
        ? 18836
        : targetAudience === 'Agencies'
        ? 142
        : 24;

    addNotification({
      id: `NT-${Math.floor(510 + Math.random() * 480)}`,
      title: title.trim(),
      message: message.trim(),
      channel,
      targetAudience,
      targetDetail: targetDetail.trim() || 'Selected audience',
      sentAt: stamp,
      recipientsCount: recipients,
      status: 'Sent',
    });
    setTitle('');
    setMessage('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Content & Trust · FCM / APNs Integration Ready"
        title="Notification Management"
        subtitle="Compose push notifications, in-app alerts, announcement banners, and maintenance notices targeted to users, agencies, or VIP tiers."
      />

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-5 items-start">
        <form onSubmit={handleDispatch} className="xl:col-span-2 sp-card rounded-xl p-6 space-y-4">
          <h2 className="text-base font-semibold text-[var(--sp-text)]">Compose Announcement</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <FieldLabel label="Channel" />
              <select
                value={channel}
                onChange={(e) => setChannel(e.target.value as NotificationRecord['channel'])}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm"
              >
                <option value="Push">Push Notification</option>
                <option value="In-App">In-App Notification</option>
                <option value="Banner">Announcement Banner</option>
                <option value="Maintenance">Maintenance Announcement</option>
              </select>
            </div>
            <div>
              <FieldLabel label="Target Audience" />
              <select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value as NotificationRecord['targetAudience'])}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm"
              >
                <option value="All Users">All Users</option>
                <option value="VIP Members">VIP Members</option>
                <option value="Agencies">Agencies</option>
                <option value="Specific Users">Specific Users</option>
              </select>
            </div>
          </div>

          <div>
            <FieldLabel label="Target Segment / IDs" />
            <input
              value={targetDetail}
              onChange={(e) => setTargetDetail(e.target.value)}
              placeholder="e.g. Global Lobby, SP-100241, AG-001"
              className="sp-input w-full rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <FieldLabel label="Headline" />
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Weekend Double PK Multiplier Live Now"
              className="sp-input w-full rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <div>
            <FieldLabel label="Message Body" />
            <textarea
              required
              rows={3}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write a clear announcement message..."
              className="sp-input w-full rounded-lg px-3 py-2 text-sm"
            />
          </div>

          <button
            type="submit"
            className="sp-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
          >
            <Send className="w-4 h-4" />
            Send Notification (Write Pending)
          </button>
        </form>

        <div className="sp-card rounded-xl p-5 space-y-4">
          <h2 className="text-base font-semibold text-[var(--sp-text)]">Live Preview</h2>
          <div className="rounded-xl p-4 bg-gradient-to-br from-[var(--sp-grad-from)] to-[var(--sp-bg)] border border-[var(--sp-border)]">
            <div className="flex items-center gap-2 text-xs text-[var(--sp-accent)] font-medium mb-2">
              <Bell className="w-3.5 h-3.5" />
              <span>SUNOPARTY · {channel}</span>
            </div>
            <div className="text-sm font-semibold text-white">
              {title.trim() || 'Headline appears here'}
            </div>
            <p className="text-xs text-white/80 mt-1 leading-relaxed">
              {message.trim() || 'Preview how your targeted notification or maintenance banner reads before sending.'}
            </p>
            <div className="mt-3 pt-2.5 border-t border-white/10 text-[11px] text-white/70">
              Audience: {targetAudience} · {targetDetail || 'All'}
            </div>
          </div>
          <p className="text-xs text-[var(--sp-muted)]">
            Notification history loads from GET /api/admin/notifications. Dispatch writes are disabled until the Railway push gateway route is verified.
          </p>
        </div>
      </div>

      <div className="sp-card rounded-xl overflow-hidden">
        <div className="px-5 py-3.5 border-b border-[var(--sp-border-subtle)] text-sm font-semibold text-[var(--sp-text)]">
          Notification History
        </div>
        <DataTable
          rows={notifications}
          columns={[
            {
              key: 'title',
              label: 'Notification',
              render: (n) => (
                <div>
                  <div className="font-medium text-[var(--sp-text)]">{n.title}</div>
                  <div className="text-xs text-[var(--sp-muted)] max-w-md truncate">{n.message}</div>
                </div>
              ),
            },
            { key: 'channel', label: 'Channel', render: (n) => <span className="text-xs text-[var(--sp-accent)]">{n.channel}</span> },
            {
              key: 'target',
              label: 'Target',
              render: (n) => (
                <div className="text-xs">
                  <div className="text-[var(--sp-text)]">{n.targetAudience}</div>
                  <div className="text-[var(--sp-muted)]">{n.targetDetail}</div>
                </div>
              ),
            },
            { key: 'recipients', label: 'Recipients', align: 'right', render: (n) => <span className="font-mono-tabular text-xs">{n.recipientsCount.toLocaleString()}</span> },
            {
              key: 'status',
              label: 'Status',
              render: (n) => <StatusText label={n.status} tone={n.status === 'Sent' ? 'success' : n.status === 'Scheduled' ? 'info' : 'muted'} />,
            },
            { key: 'date', label: 'Sent / Scheduled', align: 'right', render: (n) => <span className="font-mono-tabular text-xs text-[var(--sp-muted)]">{n.sentAt}</span> },
          ]}
        />
      </div>
    </div>
  );
};
