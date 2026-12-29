import React, { useState } from 'react';
import { MessageSquare } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import type { SupportTicketRecord } from '../../types/admin';
import {
  DataTable,
  FieldLabel,
  FilterTabs,
  Modal,
  PageHeader,
  StatusText,
  ToggleSwitch,
} from '../ui/Primitives';

export const SupportPage: React.FC = () => {
  const { moderators, setModerators, tickets, updateTicket, pushToast } = useAdmin();
  const [tab, setTab] = useState<'tickets' | 'moderators'>('tickets');
  const [selectedTicket, setSelectedTicket] = useState<SupportTicketRecord | null>(null);
  const [replyText, setReplyText] = useState('');

  const handleResolve = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTicket) return;
    updateTicket(selectedTicket.id, {
      status: 'Resolved',
      lastMessage: replyText.trim() || 'Resolved by Super Admin.',
    });
    pushToast({ title: 'Ticket resolved', detail: selectedTicket.id, tone: 'success' });
    setSelectedTicket(null);
    setReplyText('');
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Content & Trust · Operations & Escalation"
        title="Moderators & Support"
        subtitle="Assign moderator scopes and permissions, resolve user complaints, review restriction appeals, and track resolution history."
      />

      <FilterTabs
        tabs={[
          { id: 'tickets', label: 'Support Tickets & Appeals', count: tickets.length },
          { id: 'moderators', label: 'Moderators', count: moderators.length },
        ]}
        active={tab}
        onChange={(id) => setTab(id as 'tickets' | 'moderators')}
      />

      {tab === 'tickets' ? (
        <div className="sp-card rounded-xl overflow-hidden">
          <DataTable
            rows={tickets}
            columns={[
              { key: 'id', label: 'Ticket', render: (t) => <span className="font-mono-tabular text-xs">{t.id}</span> },
              {
                key: 'subject',
                label: 'Subject',
                render: (t) => (
                  <div>
                    <div className="font-medium text-[var(--sp-text)]">{t.subject}</div>
                    <div className="text-xs text-[var(--sp-muted)]">{t.category} · {t.userName} ({t.userId})</div>
                  </div>
                ),
              },
              {
                key: 'priority',
                label: 'Priority',
                render: (t) => <StatusText label={t.priority} tone={t.priority === 'High' ? 'danger' : 'muted'} />,
              },
              { key: 'assigned', label: 'Assigned To', render: (t) => <span className="text-xs text-[var(--sp-muted)]">{t.assignedTo}</span> },
              {
                key: 'status',
                label: 'Status',
                render: (t) => (
                  <StatusText
                    label={t.status}
                    tone={t.status === 'Resolved' ? 'success' : t.status === 'In Review' ? 'info' : 'warning'}
                  />
                ),
              },
              {
                key: 'actions',
                label: 'Action',
                align: 'right',
                render: (t) => (
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedTicket(t);
                      setReplyText('');
                    }}
                    className="sp-btn-ghost inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    {t.status === 'Resolved' ? 'View' : 'Respond'}
                  </button>
                ),
              },
            ]}
          />
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {moderators.map((m) => (
            <div key={m.id} className="sp-card rounded-xl p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-base font-semibold text-[var(--sp-text)]">{m.name}</h3>
                  <p className="text-xs text-[var(--sp-muted)]">{m.email}</p>
                </div>
                <ToggleSwitch
                  checked={m.active}
                  onChange={(v) => setModerators((prev) => prev.map((row) => (row.id === m.id ? { ...row, active: v } : row)))}
                  label={`Toggle active status for ${m.name}`}
                />
              </div>
              <div className="text-xs space-y-1.5 pt-3 border-t border-[var(--sp-border-subtle)]">
                <div className="flex justify-between">
                  <span className="text-[var(--sp-muted)]">Assigned Area</span>
                  <span className="text-[var(--sp-accent)] font-medium">{m.assignedArea}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-[var(--sp-muted)]">Cases Resolved</span>
                  <span className="font-mono-tabular text-[var(--sp-text)]">{m.casesResolved}</span>
                </div>
                <div className="pt-2 text-[var(--sp-muted)]">
                  Permissions: {m.permissions.join(' · ')}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(selectedTicket)}
        onClose={() => setSelectedTicket(null)}
        title={selectedTicket ? `${selectedTicket.id} · ${selectedTicket.subject}` : ''}
        subtitle={selectedTicket ? `${selectedTicket.userName} · ${selectedTicket.category} · ${selectedTicket.createdAt}` : ''}
      >
        {selectedTicket && (
          <form onSubmit={handleResolve} className="space-y-4">
            <div className="p-3.5 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)] text-sm text-[var(--sp-text)]">
              <div className="text-xs text-[var(--sp-muted)] mb-1">Latest Message</div>
              {selectedTicket.lastMessage}
            </div>
            <div>
              <FieldLabel label="Resolution Reply" />
              <textarea
                rows={3}
                value={replyText}
                onChange={(e) => setReplyText(e.target.value)}
                placeholder="Write a concise resolution note..."
                className="sp-input w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setSelectedTicket(null)}
                className="sp-btn-ghost px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
              >
                Close
              </button>
              <button type="submit" className="sp-btn-primary px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]">
                Mark Resolved
              </button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
};
