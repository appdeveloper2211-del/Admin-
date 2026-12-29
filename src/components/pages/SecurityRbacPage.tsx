import React, { useState } from 'react';
import { Plus, ShieldCheck } from 'lucide-react';
import { PERMISSION_KEYS } from '../../data/defaults';
import { useAdmin } from '../../context/AdminContext';
import type { AdminAccountRecord, AdminRole } from '../../types/admin';
import {
  DataTable,
  FieldLabel,
  FilterTabs,
  Modal,
  PageHeader,
  StatusText,
  ToggleSwitch,
} from '../ui/Primitives';

export const SecurityRbacPage: React.FC = () => {
  const { admins, updateAdmin, addAdmin, auditLogs } = useAdmin();
  const [tab, setTab] = useState<'accounts' | 'matrix' | 'audit'>('accounts');
  const [createOpen, setCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newEmail, setNewEmail] = useState('');
  const [newRole, setNewRole] = useState<AdminRole>('Moderator');

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    addAdmin({
      id: `ADM-${Math.floor(10 + Math.random() * 89)}`,
      name: newName.trim(),
      email: newEmail.trim(),
      role: newRole,
      lastLogin: 'Never',
      active: true,
      permissions: Object.fromEntries(
        PERMISSION_KEYS.map((k) => [k, newRole === 'Super Admin' || k === 'dashboard'])
      ),
    });
    setNewName('');
    setNewEmail('');
    setCreateOpen(false);
  };

  const togglePerm = (admin: AdminAccountRecord, key: string) => {
    if (admin.role === 'Super Admin') return;
    updateAdmin(admin.id, {
      permissions: { ...admin.permissions, [key]: !admin.permissions[key] },
    });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Role-Based Access Control · Server-Side Enforced via Railway /api/admin/me"
        title="Admin Security & Permissions"
        subtitle="Manage Super Admin, Admin, Staff, and Moderator accounts, configure module permissions, and inspect activity logs & security events."
        actions={
          <button
            type="button"
            onClick={() => setCreateOpen(true)}
            className="sp-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
          >
            <Plus className="w-4 h-4" />
            Add Admin Account
          </button>
        }
      />

      <FilterTabs
        tabs={[
          { id: 'accounts', label: 'Admin Accounts', count: admins.length },
          { id: 'matrix', label: 'Permissions Matrix' },
          { id: 'audit', label: 'Activity & Audit Logs', count: auditLogs.length },
        ]}
        active={tab}
        onChange={(id) => setTab(id as typeof tab)}
      />

      {tab === 'accounts' && (
        <div className="sp-card rounded-xl overflow-hidden">
          <DataTable
            rows={admins}
            columns={[
              {
                key: 'name',
                label: 'Account',
                render: (a) => (
                  <div className="flex items-center gap-2">
                    <ShieldCheck className={`w-4 h-4 shrink-0 ${a.role === 'Super Admin' ? 'text-[var(--sp-accent)]' : 'text-[var(--sp-muted)]'}`} />
                    <div>
                      <div className="font-medium text-[var(--sp-text)]">{a.name}</div>
                      <div className="text-xs text-[var(--sp-muted)]">{a.email}</div>
                    </div>
                  </div>
                ),
              },
              {
                key: 'role',
                label: 'Role',
                render: (a) => <span className={`text-xs font-medium ${a.role === 'Super Admin' ? 'text-[var(--sp-accent)]' : 'text-[var(--sp-text)]'}`}>{a.role}</span>,
              },
              { key: 'last', label: 'Last Login', render: (a) => <span className="text-xs text-[var(--sp-muted)]">{a.lastLogin}</span> },
              {
                key: 'active',
                label: 'Status',
                align: 'right',
                render: (a) => (
                  <div className="inline-flex items-center gap-2">
                    <ToggleSwitch
                      checked={a.active}
                      disabled={a.role === 'Super Admin'}
                      onChange={(v) => updateAdmin(a.id, { active: v })}
                      label={`Toggle account ${a.name}`}
                    />
                  </div>
                ),
              },
            ]}
          />
        </div>
      )}

      {tab === 'matrix' && (
        <div className="sp-card rounded-xl overflow-x-auto sp-scrollbar">
          <table className="w-full text-left text-xs min-w-[820px]">
            <thead>
              <tr className="border-b border-[var(--sp-border-subtle)] text-[var(--sp-muted)]">
                <th className="py-3 px-4 font-medium">Account / Role</th>
                {PERMISSION_KEYS.map((key) => (
                  <th key={key} className="py-3 px-2 text-center font-medium capitalize">
                    {key}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--sp-border-subtle)]">
              {admins.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 px-4">
                    <div className="font-medium text-[var(--sp-text)]">{a.name}</div>
                    <div className="text-[11px] text-[var(--sp-muted)]">{a.role}</div>
                  </td>
                  {PERMISSION_KEYS.map((key) => (
                    <td key={key} className="py-3 px-2 text-center">
                      <input
                        type="checkbox"
                        checked={Boolean(a.permissions[key])}
                        disabled={a.role === 'Super Admin'}
                        onChange={() => togglePerm(a, key)}
                        aria-label={`${a.name} ${key} permission`}
                        className="w-4 h-4 accent-[var(--sp-primary)] cursor-pointer disabled:cursor-not-allowed"
                      />
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === 'audit' && (
        <div className="sp-card rounded-xl overflow-hidden">
          <DataTable
            rows={auditLogs}
            columns={[
              { key: 'time', label: 'Timestamp', render: (l) => <span className="font-mono-tabular text-xs text-[var(--sp-muted)]">{l.timestamp}</span> },
              { key: 'actor', label: 'Actor', render: (l) => <div className="text-xs"><div className="font-medium text-[var(--sp-text)]">{l.actor}</div><div className="text-[var(--sp-muted)]">{l.role}</div></div> },
              { key: 'action', label: 'Action', render: (l) => <div className="text-xs"><span className="text-[var(--sp-accent)]">{l.module}</span> · {l.action}</div> },
              { key: 'target', label: 'Target', render: (l) => <span className="font-mono-tabular text-xs text-[var(--sp-muted)]">{l.target}</span> },
              {
                key: 'sev',
                label: 'Severity',
                align: 'right',
                render: (l) => <StatusText label={l.severity} tone={l.severity === 'Critical' ? 'danger' : l.severity === 'Warning' ? 'warning' : 'info'} />,
              },
            ]}
          />
        </div>
      )}

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add Admin / Staff Account" width="sm">
        <form onSubmit={handleCreate} className="space-y-4">
          <div>
            <FieldLabel label="Full Name" />
            <input required value={newName} onChange={(e) => setNewName(e.target.value)} className="sp-input w-full rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <FieldLabel label="Email Address" />
            <input type="email" required value={newEmail} onChange={(e) => setNewEmail(e.target.value)} className="sp-input w-full rounded-lg px-3 py-2 text-sm" />
          </div>
          <div>
            <FieldLabel label="Role" />
            <select value={newRole} onChange={(e) => setNewRole(e.target.value as AdminRole)} className="sp-input w-full rounded-lg px-3 py-2 text-sm">
              <option value="Admin">Admin</option>
              <option value="Staff">Staff</option>
              <option value="Moderator">Moderator</option>
            </select>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setCreateOpen(false)} className="sp-btn-ghost px-4 py-2 rounded-lg text-sm">
              Cancel
            </button>
            <button type="submit" className="sp-btn-primary px-4 py-2 rounded-lg text-sm">
              Create Account
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
