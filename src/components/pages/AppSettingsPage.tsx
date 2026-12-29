import React, { useEffect, useState } from 'react';
import { Save } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { FieldLabel, FilterTabs, PageHeader, ToggleSwitch } from '../ui/Primitives';

export const AppSettingsPage: React.FC = () => {
  const { appSettings, saveAppSettings } = useAdmin();
  const [draft, setDraft] = useState(appSettings);
  const [tab, setTab] = useState('general');

  useEffect(() => {
    setDraft(appSettings);
  }, [appSettings]);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    saveAppSettings(draft);
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <PageHeader
        meta="System Configuration · GET /api/admin/settings (Writes Pending)"
        title="App Settings"
        subtitle="Configure brand identity, splash/maintenance mode, authentication providers, live/party/PK rules, coin/VIP policy, notifications, and security."
        actions={
          <button
            type="submit"
            className="sp-btn-primary inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium min-h-[40px]"
          >
            <Save className="w-4 h-4" />
            Save Settings
          </button>
        }
      />

      <FilterTabs
        tabs={[
          { id: 'general', label: 'Brand & Maintenance' },
          { id: 'auth', label: 'Registration & Login' },
          { id: 'broadcast', label: 'Live, Party & PK' },
          { id: 'economy', label: 'Gifts, Coins & VIP' },
          { id: 'security', label: 'Notifications & Security' },
        ]}
        active={tab}
        onChange={setTab}
      />

      <div className="sp-card rounded-xl p-6 max-w-3xl space-y-5">
        {tab === 'general' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <FieldLabel label="Application Name" />
                <input
                  value={draft.appName}
                  onChange={(e) => setDraft({ ...draft, appName: e.target.value })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>
              <div>
                <FieldLabel label="App Tagline" />
                <input
                  value={draft.tagline}
                  onChange={(e) => setDraft({ ...draft, tagline: e.target.value })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm"
                />
              </div>
            </div>
            <div className="py-3 border-t border-[var(--sp-border-subtle)] flex items-center justify-between gap-4">
              <div>
                <div className="text-sm font-medium text-[var(--sp-text)]">App Maintenance Mode</div>
                <div className="text-xs text-[var(--sp-muted)]">Displays scheduled downtime banner on launch (write route pending verification).</div>
              </div>
              <ToggleSwitch
                checked={draft.maintenanceMode}
                onChange={(v) => setDraft({ ...draft, maintenanceMode: v })}
              />
            </div>
            <div>
              <FieldLabel label="Maintenance Banner Message" />
              <textarea
                rows={2}
                value={draft.maintenanceMessage}
                onChange={(e) => setDraft({ ...draft, maintenanceMessage: e.target.value })}
                className="sp-input w-full rounded-lg px-3 py-2 text-sm"
              />
            </div>
          </div>
        )}

        {tab === 'auth' && (
          <div className="divide-y divide-[var(--sp-border-subtle)]">
            {[
              { key: 'registrationOpen', title: 'Allow New Registrations', desc: 'Open public signups for mobile & web apps.' },
              { key: 'inviteOnlyMode', title: 'Invite-Only Onboarding', desc: 'Require agency or referral code to register.' },
              { key: 'loginPhone', title: 'Phone OTP Login', desc: 'Enable SMS/OTP verification.' },
              { key: 'loginGoogle', title: 'Google Sign-In', desc: 'Enable Firebase Google Auth provider.' },
              { key: 'loginApple', title: 'Apple Sign-In', desc: 'Required for iOS App Store compliance.' },
              { key: 'loginEmail', title: 'Email & Password Login', desc: 'Standard email account login.' },
            ].map((row) => (
              <div key={row.key} className="py-3.5 flex items-center justify-between gap-4">
                <div>
                  <div className="text-sm font-medium text-[var(--sp-text)]">{row.title}</div>
                  <div className="text-xs text-[var(--sp-muted)]">{row.desc}</div>
                </div>
                <ToggleSwitch
                  checked={draft[row.key as keyof typeof draft] as boolean}
                  onChange={(v) => setDraft({ ...draft, [row.key]: v })}
                />
              </div>
            ))}
          </div>
        )}

        {tab === 'broadcast' && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <FieldLabel label="Live Max Hours" />
                <input
                  type="number"
                  min={1}
                  max={24}
                  value={draft.liveMaxHours}
                  onChange={(e) => setDraft({ ...draft, liveMaxHours: Number(e.target.value) })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm font-mono-tabular"
                />
              </div>
              <div>
                <FieldLabel label="Party Max Seats" />
                <input
                  type="number"
                  min={2}
                  max={12}
                  value={draft.partyMaxSeats}
                  onChange={(e) => setDraft({ ...draft, partyMaxSeats: Number(e.target.value) })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm font-mono-tabular"
                />
              </div>
              <div>
                <FieldLabel label="PK Default (Minutes)" />
                <input
                  type="number"
                  min={1}
                  max={30}
                  value={draft.pkDefaultMinutes}
                  onChange={(e) => setDraft({ ...draft, pkDefaultMinutes: Number(e.target.value) })}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm font-mono-tabular"
                />
              </div>
            </div>
            <div className="divide-y divide-[var(--sp-border-subtle)] pt-2">
              <div className="py-3 flex items-center justify-between">
                <span className="text-sm text-[var(--sp-text)]">Require verification before going Live</span>
                <ToggleSwitch checked={draft.liveRequireVerification} onChange={(v) => setDraft({ ...draft, liveRequireVerification: v })} />
              </div>
              <div className="py-3 flex items-center justify-between">
                <span className="text-sm text-[var(--sp-text)]">Allow Private Party Rooms</span>
                <ToggleSwitch checked={draft.partyAllowPrivate} onChange={(v) => setDraft({ ...draft, partyAllowPrivate: v })} />
              </div>
            </div>
          </div>
        )}

        {tab === 'economy' && (
          <div className="space-y-4">
            <div>
              <FieldLabel label="Minimum Host Withdrawal (Diamonds)" />
              <input
                type="number"
                min={1000}
                value={draft.minWithdrawalDiamonds}
                onChange={(e) => setDraft({ ...draft, minWithdrawalDiamonds: Number(e.target.value) })}
                className="sp-input w-full sm:w-64 rounded-lg px-3 py-2 text-sm font-mono-tabular"
              />
            </div>
            <div className="divide-y divide-[var(--sp-border-subtle)]">
              <div className="py-3 flex items-center justify-between">
                <span className="text-sm text-[var(--sp-text)]">Gift Combo Animations</span>
                <ToggleSwitch checked={draft.giftComboEnabled} onChange={(v) => setDraft({ ...draft, giftComboEnabled: v })} />
              </div>
              <div className="py-3 flex items-center justify-between">
                <span className="text-sm text-[var(--sp-text)]">Peer-to-Peer Coin Transfer</span>
                <ToggleSwitch checked={draft.coinTransferEnabled} onChange={(v) => setDraft({ ...draft, coinTransferEnabled: v })} />
              </div>
              <div className="py-3 flex items-center justify-between">
                <span className="text-sm text-[var(--sp-text)]">VIP Auto-Renew Default</span>
                <ToggleSwitch checked={draft.vipAutoRenewDefault} onChange={(v) => setDraft({ ...draft, vipAutoRenewDefault: v })} />
              </div>
            </div>
          </div>
        )}

        {tab === 'security' && (
          <div className="space-y-4">
            <div>
              <FieldLabel label="Admin Session Timeout (Minutes)" />
              <input
                type="number"
                min={5}
                max={240}
                value={draft.sessionTimeoutMinutes}
                onChange={(e) => setDraft({ ...draft, sessionTimeoutMinutes: Number(e.target.value) })}
                className="sp-input w-full sm:w-48 rounded-lg px-3 py-2 text-sm font-mono-tabular"
              />
            </div>
            <div className="divide-y divide-[var(--sp-border-subtle)]">
              <div className="py-3 flex items-center justify-between">
                <span className="text-sm text-[var(--sp-text)]">Push Notifications Enabled</span>
                <ToggleSwitch checked={draft.pushNotificationsEnabled} onChange={(v) => setDraft({ ...draft, pushNotificationsEnabled: v })} />
              </div>
              <div className="py-3 flex items-center justify-between">
                <span className="text-sm text-[var(--sp-text)]">Email Security Alerts</span>
                <ToggleSwitch checked={draft.emailAlertsEnabled} onChange={(v) => setDraft({ ...draft, emailAlertsEnabled: v })} />
              </div>
              <div className="py-3 flex items-center justify-between">
                <span className="text-sm text-[var(--sp-text)]">Require 2FA for Admin Roles</span>
                <ToggleSwitch checked={draft.twoFactorRequiredAdmins} onChange={(v) => setDraft({ ...draft, twoFactorRequiredAdmins: v })} />
              </div>
              <div className="py-3 flex items-center justify-between">
                <span className="text-sm text-[var(--sp-text)]">Strict Privacy Masking</span>
                <ToggleSwitch checked={draft.privacyStrictMode} onChange={(v) => setDraft({ ...draft, privacyStrictMode: v })} />
              </div>
            </div>
          </div>
        )}
      </div>
    </form>
  );
};
