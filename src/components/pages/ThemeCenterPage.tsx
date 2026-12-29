import React, { useEffect, useState } from 'react';
import {
  CalendarClock,
  Check,
  Copy,
  Crown,
  Gift,
  Radio,
  RotateCcw,
  Save,
  ShoppingBag,
  Sparkles,
  Swords,
  Trash2,
  User,
} from 'lucide-react';
import { ASSETS } from '../../data/assets';
import { useAdmin } from '../../context/AdminContext';
import type { ScreenThemeOverrides, ThemeConfig } from '../../types/admin';
import { ConfirmDialog, FieldLabel, Modal, PageHeader } from '../ui/Primitives';

type PreviewScreen = 'live' | 'party' | 'pk' | 'store' | 'profile' | 'vip';

const COLOR_TOKENS: { key: keyof Pick<ThemeConfig, 'primary' | 'secondary' | 'accent' | 'bg' | 'surface' | 'card' | 'border' | 'text' | 'muted' | 'navBg' | 'btnBg' | 'btnText' | 'gradFrom' | 'gradTo'>; label: string }[] = [
  { key: 'primary', label: 'Primary Color' },
  { key: 'secondary', label: 'Secondary Color' },
  { key: 'accent', label: 'Accent (Gold)' },
  { key: 'bg', label: 'Background' },
  { key: 'surface', label: 'Surface' },
  { key: 'card', label: 'Card Background' },
  { key: 'border', label: 'Border Color' },
  { key: 'text', label: 'Text Color' },
  { key: 'muted', label: 'Muted Text' },
  { key: 'navBg', label: 'Navigation Bg' },
  { key: 'btnBg', label: 'Button Bg' },
  { key: 'btnText', label: 'Button Text' },
  { key: 'gradFrom', label: 'Gradient Start' },
  { key: 'gradTo', label: 'Gradient End' },
];

const SCREEN_KEYS: { key: keyof ScreenThemeOverrides; label: string }[] = [
  { key: 'appHeader', label: 'App Header' },
  { key: 'bottomNav', label: 'Bottom Navigation' },
  { key: 'liveScreen', label: 'Live Screen Theme' },
  { key: 'partyRoom', label: 'Party Room Theme' },
  { key: 'pkBattle', label: 'PK Battle Theme' },
  { key: 'store', label: 'Store Theme' },
  { key: 'profile', label: 'Profile Theme' },
  { key: 'vip', label: 'VIP Theme' },
];

export const ThemeCenterPage: React.FC = () => {
  const {
    themes,
    activeTheme,
    activateTheme,
    saveTheme,
    duplicateTheme,
    deleteTheme,
    resetThemesToDefault,
    previewTheme,
    pushToast,
  } = useAdmin();

  const [selectedId, setSelectedId] = useState<string>(activeTheme.id);
  const [draft, setDraft] = useState<ThemeConfig>(activeTheme);
  const [previewScreen, setPreviewScreen] = useState<PreviewScreen>('live');
  const [editorTab, setEditorTab] = useState<'tokens' | 'screens'>('tokens');
  const [scheduleOpen, setScheduleOpen] = useState(false);
  const [scheduleDate, setScheduleDate] = useState('2027-01-01T00:00');
  const [publishConfirm, setPublishConfirm] = useState(false);
  const [resetConfirm, setResetConfirm] = useState(false);

  const selectedSource = themes.find((t) => t.id === selectedId) ?? activeTheme;

  useEffect(() => {
    setDraft(selectedSource);
  }, [selectedId, selectedSource]);

  const updateToken = (key: (typeof COLOR_TOKENS)[number]['key'], value: string) => {
    const next = { ...draft, [key]: value };
    setDraft(next);
    previewTheme(next);
  };

  const updateScreenColor = (key: keyof ScreenThemeOverrides, value: string) => {
    setDraft({ ...draft, screens: { ...draft.screens, [key]: value } });
  };

  const handleSave = () => {
    saveTheme(draft);
  };

  const handleActivate = () => {
    saveTheme({ ...draft, isActive: true });
    activateTheme(draft.id);
  };

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    saveTheme({ ...draft, scheduledFor: scheduleDate });
    pushToast({
      title: 'Theme scheduled locally',
      detail: `${draft.name} scheduled for ${scheduleDate.replace('T', ' ')}`,
      tone: 'success',
    });
    setScheduleOpen(false);
  };

  const screenBgMap: Record<PreviewScreen, string> = {
    live: draft.screens.liveScreen,
    party: draft.screens.partyRoom,
    pk: draft.screens.pkBattle,
    store: draft.screens.store,
    profile: draft.screens.profile,
    vip: draft.screens.vip,
  };

  return (
    <div className="space-y-6">
      <PageHeader
        meta="Global Theme Studio · 12 Built-In Themes (Console Preview)"
        title="Theme Studio"
        subtitle="Switch between 12 ready-made premium themes, tune global color tokens and screen previews locally. Global mobile app theme broadcast awaits Railway theme endpoint verification."
        actions={
          <>
            <button
              type="button"
              onClick={() => setResetConfirm(true)}
              className="sp-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium min-h-[38px]"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              Reset
            </button>
            <button
              type="button"
              onClick={() => setScheduleOpen(true)}
              className="sp-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium min-h-[38px]"
            >
              <CalendarClock className="w-3.5 h-3.5" />
              Schedule
            </button>
            <button
              type="button"
              onClick={handleSave}
              className="sp-btn-ghost inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg text-xs font-medium min-h-[38px]"
            >
              <Save className="w-3.5 h-3.5" />
              Save
            </button>
            <button
              type="button"
              onClick={() => setPublishConfirm(true)}
              className="sp-btn-primary inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium min-h-[38px]"
            >
              <Sparkles className="w-3.5 h-3.5" />
              Publish Global Theme
            </button>
          </>
        }
      />

      {/* Ready-made Theme Gallery (12 built-in + custom duplicates) */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-semibold text-[var(--sp-text)]">
            Preset &amp; Custom Themes ({themes.length})
          </h2>
          <span className="text-xs text-[var(--sp-muted)]">
            Active: <span className="text-[var(--sp-accent)] font-medium">{activeTheme.name}</span>
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-3.5">
          {themes.map((t) => {
            const isSelected = t.id === selectedId;
            return (
              <div
                key={t.id}
                onClick={() => {
                  setSelectedId(t.id);
                  previewTheme(t);
                }}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setSelectedId(t.id);
                    previewTheme(t);
                  }
                }}
                className={`rounded-xl p-3.5 text-left transition-all cursor-pointer border ${
                  isSelected
                    ? 'border-[var(--sp-accent)] bg-[var(--sp-card-hover)] shadow-lg'
                    : 'border-[var(--sp-border)] bg-[var(--sp-card)] hover:border-[var(--sp-primary)]/60'
                }`}
              >
                <div
                  className="h-12 rounded-lg mb-3 flex items-end justify-between p-2 border border-white/10"
                  style={{
                    background: `linear-gradient(125deg, ${t.gradFrom} 0%, ${t.bg} 65%, ${t.card} 100%)`,
                  }}
                >
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full border border-white/25" style={{ backgroundColor: t.primary }} />
                    <span className="w-4 h-4 rounded-full border border-white/25" style={{ backgroundColor: t.secondary }} />
                    <span className="w-4 h-4 rounded-full border border-white/25" style={{ backgroundColor: t.accent }} />
                  </div>
                  {t.isActive && (
                    <span className="inline-flex items-center gap-1 text-[10px] font-medium text-white bg-black/55 px-1.5 py-0.5 rounded">
                      <Check className="w-2.5 h-2.5 text-emerald-400" />
                      Active
                    </span>
                  )}
                </div>

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-sm font-medium text-[var(--sp-text)] truncate">{t.name}</div>
                    <div className="text-[11px] text-[var(--sp-muted)] mt-0.5">
                      {t.isBuiltIn ? 'Preset' : 'Custom'}
                      {t.scheduledFor ? ` · Scheduled` : ''}
                    </div>
                  </div>
                  <div className="flex items-center gap-1 shrink-0" onClick={(e) => e.stopPropagation()}>
                    <button
                      type="button"
                      onClick={() => duplicateTheme(t.id)}
                      className="p-1.5 rounded hover:bg-white/10 text-[var(--sp-muted)] hover:text-[var(--sp-text)]"
                      title="Duplicate theme"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {!t.isBuiltIn && (
                      <button
                        type="button"
                        onClick={() => deleteTheme(t.id)}
                        className="p-1.5 rounded hover:bg-white/10 text-rose-400"
                        title="Delete custom theme"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Editor + Live Mobile App Preview */}
      <div className="grid grid-cols-1 xl:grid-cols-12 gap-5 items-start">
        <div className="xl:col-span-7 sp-card rounded-xl p-5 space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--sp-border-subtle)]">
            <div className="flex-1">
              <FieldLabel label="Theme Name (Rename)" />
              <input
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                className="sp-input w-full sm:max-w-xs rounded-lg px-3 py-2 text-sm font-medium"
              />
            </div>

            <div className="flex items-center gap-1 p-1 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)] shrink-0">
              <button
                type="button"
                onClick={() => setEditorTab('tokens')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                  editorTab === 'tokens' ? 'bg-[var(--sp-primary)] text-white' : 'text-[var(--sp-muted)]'
                }`}
              >
                Global Colors
              </button>
              <button
                type="button"
                onClick={() => setEditorTab('screens')}
                className={`px-3 py-1.5 rounded-md text-xs font-medium ${
                  editorTab === 'screens' ? 'bg-[var(--sp-primary)] text-white' : 'text-[var(--sp-muted)]'
                }`}
              >
                Screen Themes
              </button>
            </div>
          </div>

          {editorTab === 'tokens' ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {COLOR_TOKENS.map((tok) => (
                <div
                  key={tok.key}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[var(--sp-text)]">{tok.label}</div>
                    <div className="text-[11px] font-mono-tabular text-[var(--sp-muted)] uppercase">
                      {draft[tok.key]}
                    </div>
                  </div>
                  <input
                    type="color"
                    value={draft[tok.key]}
                    onChange={(e) => updateToken(tok.key, e.target.value)}
                    aria-label={tok.label}
                    className="w-9 h-9 rounded-lg cursor-pointer bg-transparent border border-[var(--sp-border)] p-0.5 shrink-0"
                  />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {SCREEN_KEYS.map((sk) => (
                <div
                  key={sk.key}
                  className="flex items-center justify-between gap-3 p-3 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)]"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-[var(--sp-text)]">{sk.label}</div>
                    <div className="text-[11px] font-mono-tabular text-[var(--sp-muted)] uppercase">
                      {draft.screens[sk.key]}
                    </div>
                  </div>
                  <input
                    type="color"
                    value={draft.screens[sk.key]}
                    onChange={(e) => updateScreenColor(sk.key, e.target.value)}
                    aria-label={sk.label}
                    className="w-9 h-9 rounded-lg cursor-pointer bg-transparent border border-[var(--sp-border)] p-0.5 shrink-0"
                  />
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[var(--sp-border-subtle)]">
            <span className="text-xs text-[var(--sp-muted)]">
              Changes preview live on both the Admin Panel and the Mobile App preview.
            </span>
            <button
              type="button"
              onClick={handleActivate}
              className="sp-btn-primary px-4 py-2 rounded-lg text-xs font-medium min-h-[38px]"
            >
              Activate Theme
            </button>
          </div>
        </div>

        {/* Live Mobile App Preview */}
        <div className="xl:col-span-5 sp-card rounded-xl p-5 flex flex-col items-center">
          <div className="w-full flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold text-[var(--sp-text)]">Live App Preview</h2>
            <div className="flex flex-wrap gap-1 justify-end">
              {(['live', 'party', 'pk', 'store', 'profile', 'vip'] as PreviewScreen[]).map((scr) => (
                <button
                  key={scr}
                  type="button"
                  onClick={() => setPreviewScreen(scr)}
                  className={`px-2 py-1 rounded text-[11px] font-medium capitalize ${
                    previewScreen === scr
                      ? 'bg-[var(--sp-primary)] text-white'
                      : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
                  }`}
                >
                  {scr}
                </button>
              ))}
            </div>
          </div>

          <div
            className="w-full max-w-[300px] rounded-[28px] overflow-hidden border-[3px] shadow-2xl flex flex-col"
            style={{
              backgroundColor: screenBgMap[previewScreen],
              borderColor: draft.border,
              color: draft.text,
            }}
          >
            {/* Mobile Header */}
            <div
              className="px-4 py-3 flex items-center justify-between border-b"
              style={{ backgroundColor: draft.screens.appHeader, borderColor: draft.border }}
            >
              <div className="flex items-center gap-1.5">
                <Crown className="w-3.5 h-3.5" style={{ color: draft.accent }} />
                <span className="text-xs font-bold tracking-wide">SUNOPARTY</span>
              </div>
              <span className="text-[10px] font-mono-tabular" style={{ color: draft.accent }}>
                284,500
              </span>
            </div>

            {/* Mobile Screen Body */}
            <div className="p-3.5 space-y-3 min-h-[340px]">
              {previewScreen === 'live' && (
                <>
                  <div className="relative h-36 rounded-xl overflow-hidden border" style={{ borderColor: draft.border }}>
                    <img
                      src={ASSETS.liveStage}
                      alt="Live preview"
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent p-3 flex flex-col justify-between">
                      <span className="inline-flex items-center gap-1 text-[10px] font-semibold text-white">
                        <Radio className="w-3 h-3" style={{ color: draft.primary }} />
                        LIVE · 4.8k
                      </span>
                      <div className="text-xs font-semibold text-white">Aria Kapoor · Acoustic</div>
                    </div>
                  </div>
                  <div className="p-3 rounded-xl border" style={{ backgroundColor: draft.card, borderColor: draft.border }}>
                    <div className="text-[11px] font-medium">Royal Gift Stream</div>
                    <div className="text-[10px] mt-0.5" style={{ color: draft.muted }}>
                      Zara sent Imperial Ruby Crown
                    </div>
                    <button
                      type="button"
                      className="mt-2.5 w-full py-1.5 rounded-lg text-[11px] font-semibold"
                      style={{ backgroundColor: draft.btnBg, color: draft.btnText }}
                    >
                      Send Gift
                    </button>
                  </div>
                </>
              )}

              {previewScreen === 'party' && (
                <>
                  <div className="text-xs font-semibold">Velvet Lounge Audio Suite</div>
                  <div className="grid grid-cols-4 gap-2">
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((seat) => (
                      <div
                        key={seat}
                        className="aspect-square rounded-full flex items-center justify-center text-[10px] font-mono-tabular border"
                        style={{
                          backgroundColor: seat <= 4 ? draft.secondary : draft.card,
                          borderColor: seat === 1 ? draft.accent : draft.border,
                        }}
                      >
                        #{seat}
                      </div>
                    ))}
                  </div>
                  <div className="p-3 rounded-xl border text-[11px]" style={{ backgroundColor: draft.card, borderColor: draft.border }}>
                    Theme applied to Party Room stage &amp; mic glow.
                  </div>
                </>
              )}

              {previewScreen === 'pk' && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-[11px] font-mono-tabular">
                    <span className="inline-flex items-center gap-1" style={{ color: draft.primary }}>
                      <Swords className="w-3 h-3" /> 2:04
                    </span>
                    <span style={{ color: draft.accent }}>5:00 Match</span>
                  </div>
                  <div className="h-3 rounded-full overflow-hidden flex border" style={{ borderColor: draft.border }}>
                    <div className="w-[54%]" style={{ backgroundColor: draft.primary }} />
                    <div className="w-[46%]" style={{ backgroundColor: draft.accent }} />
                  </div>
                  <div className="grid grid-cols-2 gap-2 text-center">
                    <div className="p-3 rounded-xl border" style={{ backgroundColor: draft.card, borderColor: draft.border }}>
                      <div className="text-[10px]" style={{ color: draft.muted }}>Team A</div>
                      <div className="text-sm font-bold font-mono-tabular mt-1">148k</div>
                    </div>
                    <div className="p-3 rounded-xl border" style={{ backgroundColor: draft.card, borderColor: draft.border }}>
                      <div className="text-[10px]" style={{ color: draft.muted }}>Team B</div>
                      <div className="text-sm font-bold font-mono-tabular mt-1">132k</div>
                    </div>
                  </div>
                </div>
              )}

              {previewScreen === 'store' && (
                <div className="space-y-2.5">
                  <div className="p-3 rounded-xl border text-center" style={{ background: `linear-gradient(120deg, ${draft.gradFrom}, ${draft.gradTo})`, borderColor: draft.border }}>
                    <div className="text-[11px] font-semibold" style={{ color: draft.accent }}>Gala Store Banner</div>
                    <div className="text-[10px] text-white/80">Frames · Entry FX · Coins</div>
                  </div>
                  <div className="flex items-center gap-3 p-2.5 rounded-xl border" style={{ backgroundColor: draft.card, borderColor: draft.border }}>
                    <img src={ASSETS.giftCrown} alt="Crown item" className="w-12 h-12 rounded-lg object-cover" />
                    <div className="min-w-0 flex-1">
                      <div className="text-xs font-medium truncate">Ruby Crown Frame</div>
                      <div className="text-[10px] font-mono-tabular" style={{ color: draft.accent }}>8,999 coins</div>
                    </div>
                  </div>
                </div>
              )}

              {previewScreen === 'profile' && (
                <div className="text-center space-y-2.5 pt-2">
                  <img
                    src={ASSETS.avatarAria}
                    alt="Profile preview"
                    className="w-16 h-16 rounded-full mx-auto object-cover border-2"
                    style={{ borderColor: draft.accent }}
                  />
                  <div className="text-sm font-semibold">Aria Kapoor</div>
                  <div className="text-[11px]" style={{ color: draft.muted }}>Lvl 48 · VIP 7 · Crimson Crown</div>
                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <div className="p-2 rounded-lg border text-[11px]" style={{ backgroundColor: draft.card, borderColor: draft.border }}>
                      142 PK Wins
                    </div>
                    <div className="p-2 rounded-lg border text-[11px]" style={{ backgroundColor: draft.card, borderColor: draft.border }}>
                      284k Coins
                    </div>
                  </div>
                </div>
              )}

              {previewScreen === 'vip' && (
                <div
                  className="p-4 rounded-xl border space-y-2"
                  style={{
                    background: `linear-gradient(145deg, ${draft.gradFrom}, ${draft.screens.vip})`,
                    borderColor: draft.accent,
                  }}
                >
                  <Crown className="w-6 h-6" style={{ color: draft.accent }} />
                  <div className="text-sm font-semibold" style={{ color: draft.accent }}>VIP 6 · Imperial</div>
                  <div className="text-[11px]" style={{ color: draft.text }}>
                    Crown ring frame, lobby spotlight, full-screen arrival SVGA.
                  </div>
                  <button
                    type="button"
                    className="w-full mt-2 py-2 rounded-lg text-[11px] font-semibold"
                    style={{ backgroundColor: draft.accent, color: '#140c05' }}
                  >
                    Unlock VIP Pass
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Bottom Navigation */}
            <div
              className="px-4 py-2.5 flex items-center justify-around border-t text-[10px]"
              style={{ backgroundColor: draft.screens.bottomNav, borderColor: draft.border, color: draft.muted }}
            >
              <span style={{ color: draft.primary }}><Radio className="w-4 h-4 mx-auto" /></span>
              <span><Gift className="w-4 h-4 mx-auto" /></span>
              <span><ShoppingBag className="w-4 h-4 mx-auto" /></span>
              <span><User className="w-4 h-4 mx-auto" /></span>
            </div>
          </div>
        </div>
      </div>

      <Modal open={scheduleOpen} onClose={() => setScheduleOpen(false)} title="Schedule Theme Activation" width="sm">
        <form onSubmit={handleSchedule} className="space-y-4">
          <p className="text-xs text-[var(--sp-muted)]">
            Save a local schedule note for <strong className="text-[var(--sp-text)]">{draft.name}</strong>. Remote broadcast scheduling awaits Railway theme endpoint verification.
          </p>
          <div>
            <FieldLabel label="Activation Date & Time" />
            <input
              type="datetime-local"
              required
              value={scheduleDate}
              onChange={(e) => setScheduleDate(e.target.value)}
              className="sp-input w-full rounded-lg px-3 py-2 text-sm font-mono-tabular"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setScheduleOpen(false)} className="sp-btn-ghost px-4 py-2 rounded-lg text-xs font-medium">
              Cancel
            </button>
            <button type="submit" className="sp-btn-primary px-4 py-2 rounded-lg text-xs font-medium">
              Save Schedule
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={publishConfirm}
        onClose={() => setPublishConfirm(false)}
        onConfirm={handleActivate}
        title="Apply Theme to Admin Console?"
        description={`Applies "${draft.name}" as the active admin console theme. Mobile app theme broadcast awaits Railway theme endpoint verification.`}
        confirmLabel="Apply Theme"
        destructive={false}
      />

      <ConfirmDialog
        open={resetConfirm}
        onClose={() => setResetConfirm(false)}
        onConfirm={() => {
          resetThemesToDefault();
          setSelectedId('crimson-obsidian');
        }}
        title="Reset all themes to default?"
        description="Restores the 12 built-in SUNOPARTY themes and activates Crimson Obsidian."
        confirmLabel="Reset Themes"
      />
    </div>
  );
};
