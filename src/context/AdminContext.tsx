import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import {
  INITIAL_ADMINS,
  INITIAL_AGENCIES,
  INITIAL_APP_SETTINGS,
  INITIAL_AUDIT_LOGS,
  INITIAL_COIN_PACKAGES,
  INITIAL_CONTENT_ITEMS,
  INITIAL_CP_ACCOUNTS,
  INITIAL_DEVICES,
  INITIAL_GIFTS,
  INITIAL_GUESTS,
  INITIAL_INTEGRATIONS,
  INITIAL_LIVE_STREAMS,
  INITIAL_MODERATORS,
  INITIAL_NOTIFICATIONS,
  INITIAL_PARTY_ROOMS,
  INITIAL_PK_BATTLES,
  INITIAL_PK_SETTINGS,
  INITIAL_STORE_ITEMS,
  INITIAL_TICKETS,
  INITIAL_TRANSACTIONS,
  INITIAL_USER_LEVELS,
  INITIAL_USERS,
  INITIAL_VIP_LEVELS,
} from '../data/demoData';
import { BUILT_IN_THEMES } from '../data/themes';
import type {
  AdminAccountRecord,
  AgencyRecord,
  AppSettingsState,
  AuditLogRecord,
  CoinPackage,
  ContentItemRecord,
  CpAccountRecord,
  DeviceSessionRecord,
  GiftRecord,
  GuestRecord,
  IntegrationCardRecord,
  LiveStreamRecord,
  ModeratorRecord,
  ModuleId,
  NotificationRecord,
  PartyRoomRecord,
  PkBattleRecord,
  PkSettings,
  StoreItemRecord,
  SupportTicketRecord,
  ThemeConfig,
  ToastMessage,
  TransactionRecord,
  UserLevelConfig,
  UserRecord,
  VipLevelConfig,
} from '../types/admin';

const THEME_STORAGE_KEY = 'sunoparty_admin_themes_v1';
const SETTINGS_STORAGE_KEY = 'sunoparty_admin_settings_v1';

function applyThemeToRoot(theme: ThemeConfig) {
  const root = document.documentElement;
  root.style.setProperty('--sp-primary', theme.primary);
  root.style.setProperty('--sp-secondary', theme.secondary);
  root.style.setProperty('--sp-accent', theme.accent);
  root.style.setProperty('--sp-bg', theme.bg);
  root.style.setProperty('--sp-surface', theme.surface);
  root.style.setProperty('--sp-card', theme.card);
  root.style.setProperty('--sp-border', theme.border);
  root.style.setProperty('--sp-text', theme.text);
  root.style.setProperty('--sp-muted', theme.muted);
  root.style.setProperty('--sp-nav-bg', theme.navBg);
  root.style.setProperty('--sp-btn-bg', theme.btnBg);
  root.style.setProperty('--sp-btn-text', theme.btnText);
  root.style.setProperty('--sp-grad-from', theme.gradFrom);
  root.style.setProperty('--sp-grad-to', theme.gradTo);
  root.style.setProperty('--sp-nav-active-glow', `${theme.primary}59`);
}

interface AdminContextValue {
  activeModule: ModuleId;
  activeSubTab: string | null;
  navigate: (moduleId: ModuleId, subTab?: string | null) => void;
  globalSearchOpen: boolean;
  setGlobalSearchOpen: (open: boolean) => void;

  toasts: ToastMessage[];
  pushToast: (toast: Omit<ToastMessage, 'id'>) => void;
  dismissToast: (id: string) => void;

  users: UserRecord[];
  updateUser: (id: string, patch: Partial<UserRecord>, auditAction?: string) => void;
  adjustUserCoins: (userId: string, delta: number, reason: string) => void;

  liveStreams: LiveStreamRecord[];
  updateLiveStream: (id: string, patch: Partial<LiveStreamRecord>, auditAction?: string) => void;

  partyRooms: PartyRoomRecord[];
  updatePartyRoom: (id: string, patch: Partial<PartyRoomRecord>, auditAction?: string) => void;

  pkBattles: PkBattleRecord[];
  setPkBattles: React.Dispatch<React.SetStateAction<PkBattleRecord[]>>;
  pkSettings: PkSettings;
  setPkSettings: React.Dispatch<React.SetStateAction<PkSettings>>;

  guests: GuestRecord[];
  updateGuest: (id: string, patch: Partial<GuestRecord>) => void;
  maxGuestCapacity: number;
  setMaxGuestCapacity: (cap: number) => void;

  gifts: GiftRecord[];
  upsertGift: (gift: GiftRecord) => void;
  deleteGift: (id: string) => void;

  coinPackages: CoinPackage[];
  setCoinPackages: React.Dispatch<React.SetStateAction<CoinPackage[]>>;
  transactions: TransactionRecord[];

  vipLevels: VipLevelConfig[];
  setVipLevels: React.Dispatch<React.SetStateAction<VipLevelConfig[]>>;
  userLevels: UserLevelConfig[];
  setUserLevels: React.Dispatch<React.SetStateAction<UserLevelConfig[]>>;

  agencies: AgencyRecord[];
  updateAgency: (id: string, patch: Partial<AgencyRecord>, auditAction?: string) => void;

  cpAccounts: CpAccountRecord[];
  updateCpAccount: (id: string, patch: Partial<CpAccountRecord>, auditAction?: string) => void;

  storeItems: StoreItemRecord[];
  setStoreItems: React.Dispatch<React.SetStateAction<StoreItemRecord[]>>;

  contentItems: ContentItemRecord[];
  updateContentItem: (id: string, patch: Partial<ContentItemRecord>) => void;

  moderators: ModeratorRecord[];
  setModerators: React.Dispatch<React.SetStateAction<ModeratorRecord[]>>;
  tickets: SupportTicketRecord[];
  updateTicket: (id: string, patch: Partial<SupportTicketRecord>) => void;

  notifications: NotificationRecord[];
  addNotification: (n: NotificationRecord) => void;

  themes: ThemeConfig[];
  activeTheme: ThemeConfig;
  activateTheme: (id: string) => void;
  saveTheme: (theme: ThemeConfig) => void;
  duplicateTheme: (id: string) => void;
  deleteTheme: (id: string) => void;
  resetThemesToDefault: () => void;
  previewTheme: (theme: ThemeConfig) => void;

  appSettings: AppSettingsState;
  saveAppSettings: (settings: AppSettingsState) => void;

  devices: DeviceSessionRecord[];
  updateDevice: (id: string, patch: Partial<DeviceSessionRecord>) => void;

  admins: AdminAccountRecord[];
  updateAdmin: (id: string, patch: Partial<AdminAccountRecord>) => void;
  addAdmin: (admin: AdminAccountRecord) => void;

  auditLogs: AuditLogRecord[];
  logAudit: (module: string, action: string, target: string, severity?: AuditLogRecord['severity']) => void;

  integrations: IntegrationCardRecord[];
}

const AdminContext = createContext<AdminContextValue | null>(null);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [activeSubTab, setActiveSubTab] = useState<string | null>(null);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  const [users, setUsers] = useState<UserRecord[]>(INITIAL_USERS);
  const [liveStreams, setLiveStreams] = useState<LiveStreamRecord[]>(INITIAL_LIVE_STREAMS);
  const [partyRooms, setPartyRooms] = useState<PartyRoomRecord[]>(INITIAL_PARTY_ROOMS);
  const [pkBattles, setPkBattles] = useState<PkBattleRecord[]>(INITIAL_PK_BATTLES);
  const [pkSettings, setPkSettings] = useState<PkSettings>(INITIAL_PK_SETTINGS);
  const [guests, setGuests] = useState<GuestRecord[]>(INITIAL_GUESTS);
  const [maxGuestCapacity, setMaxGuestCapacity] = useState(8);
  const [gifts, setGifts] = useState<GiftRecord[]>(INITIAL_GIFTS);
  const [coinPackages, setCoinPackages] = useState<CoinPackage[]>(INITIAL_COIN_PACKAGES);
  const [transactions, setTransactions] = useState<TransactionRecord[]>(INITIAL_TRANSACTIONS);
  const [vipLevels, setVipLevels] = useState<VipLevelConfig[]>(INITIAL_VIP_LEVELS);
  const [userLevels, setUserLevels] = useState<UserLevelConfig[]>(INITIAL_USER_LEVELS);
  const [agencies, setAgencies] = useState<AgencyRecord[]>(INITIAL_AGENCIES);
  const [cpAccounts, setCpAccounts] = useState<CpAccountRecord[]>(INITIAL_CP_ACCOUNTS);
  const [storeItems, setStoreItems] = useState<StoreItemRecord[]>(INITIAL_STORE_ITEMS);
  const [contentItems, setContentItems] = useState<ContentItemRecord[]>(INITIAL_CONTENT_ITEMS);
  const [moderators, setModerators] = useState<ModeratorRecord[]>(INITIAL_MODERATORS);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>(INITIAL_TICKETS);
  const [notifications, setNotifications] = useState<NotificationRecord[]>(INITIAL_NOTIFICATIONS);
  const [devices, setDevices] = useState<DeviceSessionRecord[]>(INITIAL_DEVICES);
  const [admins, setAdmins] = useState<AdminAccountRecord[]>(INITIAL_ADMINS);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>(INITIAL_AUDIT_LOGS);
  const [integrations] = useState<IntegrationCardRecord[]>(INITIAL_INTEGRATIONS);

  const [themes, setThemes] = useState<ThemeConfig[]>(() => {
    try {
      const raw = localStorage.getItem(THEME_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ThemeConfig[];
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // Fallback to built-in themes
    }
    return BUILT_IN_THEMES;
  });

  const [appSettings, setAppSettings] = useState<AppSettingsState>(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) return { ...INITIAL_APP_SETTINGS, ...(JSON.parse(raw) as Partial<AppSettingsState>) };
    } catch {
      // Fallback
    }
    return INITIAL_APP_SETTINGS;
  });

  const activeTheme = themes.find((t) => t.isActive) ?? themes[0];

  useEffect(() => {
    applyThemeToRoot(activeTheme);
  }, [activeTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(THEME_STORAGE_KEY, JSON.stringify(themes));
    } catch {
      // Ignore storage quota errors
    }
  }, [themes]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback(
    (toast: Omit<ToastMessage, 'id'>) => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const logAudit = useCallback(
    (module: string, action: string, target: string, severity: AuditLogRecord['severity'] = 'Info') => {
      const now = new Date();
      const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setAuditLogs((prev) => [
        {
          id: `AUD-${Math.floor(900 + Math.random() * 9000)}`,
          actor: 'Arjun Kapoor',
          role: 'Super Admin',
          module,
          action,
          target,
          timestamp: stamp,
          severity,
        },
        ...prev,
      ]);
    },
    []
  );

  const navigate = useCallback((moduleId: ModuleId, subTab: string | null = null) => {
    setActiveModule(moduleId);
    setActiveSubTab(subTab);
  }, []);

  const updateUser = useCallback(
    (id: string, patch: Partial<UserRecord>, auditAction?: string) => {
      setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, ...patch } : u)));
      if (auditAction) {
        logAudit('Users', auditAction, id, auditAction.toLowerCase().includes('ban') ? 'Critical' : 'Info');
      }
    },
    [logAudit]
  );

  const adjustUserCoins = useCallback(
    (userId: string, delta: number, reason: string) => {
      const targetUser = users.find((u) => u.id === userId);
      if (!targetUser) return;
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, coins: Math.max(0, u.coins + delta) } : u))
      );
      const now = new Date();
      const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      const tx: TransactionRecord = {
        id: `TX-${Math.floor(75000 + Math.random() * 20000)}`,
        userId,
        userName: targetUser.displayName,
        type: delta >= 0 ? 'Admin Credit' : 'Admin Deduction',
        amountCoins: delta,
        usdEquivalent: Number((delta * 0.0006).toFixed(2)),
        status: 'Completed',
        reference: `ADJ-DEMO-${Math.floor(100 + Math.random() * 899)}`,
        createdAt: stamp,
        note: `${reason} (simulated Phase 1 adjustment)`,
      };
      setTransactions((prev) => [tx, ...prev]);
      logAudit(
        'Wallet',
        `${delta >= 0 ? 'Simulated coin credit' : 'Simulated coin deduction'} (${delta >= 0 ? '+' : ''}${delta.toLocaleString()})`,
        `${userId} (${targetUser.displayName})`,
        'Warning'
      );
      pushToast({
        title: `Wallet ${delta >= 0 ? 'credited' : 'deducted'} (Demo)`,
        detail: `${targetUser.displayName} updated by ${delta >= 0 ? '+' : ''}${delta.toLocaleString()} coins.`,
        tone: 'success',
      });
    },
    [logAudit, pushToast, users]
  );

  const updateLiveStream = useCallback(
    (id: string, patch: Partial<LiveStreamRecord>, auditAction?: string) => {
      setLiveStreams((prev) => prev.map((s) => (s.id === id ? { ...s, ...patch } : s)));
      if (auditAction) logAudit('Live Streams', auditAction, id, patch.status === 'Ended' ? 'Warning' : 'Info');
    },
    [logAudit]
  );

  const updatePartyRoom = useCallback(
    (id: string, patch: Partial<PartyRoomRecord>, auditAction?: string) => {
      setPartyRooms((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
      if (auditAction) logAudit('Party Rooms', auditAction, id);
    },
    [logAudit]
  );

  const updateGuest = useCallback((id: string, patch: Partial<GuestRecord>) => {
    setGuests((prev) => prev.map((g) => (g.id === id ? { ...g, ...patch } : g)));
  }, []);

  const upsertGift = useCallback(
    (gift: GiftRecord) => {
      setGifts((prev) => {
        const exists = prev.some((g) => g.id === gift.id);
        return exists ? prev.map((g) => (g.id === gift.id ? gift : g)) : [gift, ...prev];
      });
      logAudit('Gifts', 'Saved gift catalogue entry', gift.name);
      pushToast({ title: 'Gift saved', detail: `${gift.name} updated in catalogue.`, tone: 'success' });
    },
    [logAudit, pushToast]
  );

  const deleteGift = useCallback(
    (id: string) => {
      const target = gifts.find((g) => g.id === id);
      setGifts((prev) => prev.filter((g) => g.id !== id));
      logAudit('Gifts', 'Deleted gift', target?.name ?? id, 'Warning');
      pushToast({ title: 'Gift removed', detail: target?.name ?? id, tone: 'info' });
    },
    [gifts, logAudit, pushToast]
  );

  const updateAgency = useCallback(
    (id: string, patch: Partial<AgencyRecord>, auditAction?: string) => {
      setAgencies((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
      if (auditAction) logAudit('Agencies', auditAction, id);
    },
    [logAudit]
  );

  const updateCpAccount = useCallback(
    (id: string, patch: Partial<CpAccountRecord>, auditAction?: string) => {
      setCpAccounts((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
      if (auditAction) logAudit('CP Management', auditAction, id);
    },
    [logAudit]
  );

  const updateContentItem = useCallback((id: string, patch: Partial<ContentItemRecord>) => {
    setContentItems((prev) => prev.map((c) => (c.id === id ? { ...c, ...patch } : c)));
  }, []);

  const updateTicket = useCallback((id: string, patch: Partial<SupportTicketRecord>) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...patch } : t)));
  }, []);

  const addNotification = useCallback(
    (n: NotificationRecord) => {
      setNotifications((prev) => [n, ...prev]);
      logAudit('Notifications', `Dispatched ${n.channel} announcement (demo)`, n.title);
      pushToast({ title: `${n.channel} notification queued`, detail: n.title, tone: 'success' });
    },
    [logAudit, pushToast]
  );

  const activateTheme = useCallback(
    (id: string) => {
      setThemes((prev) => prev.map((t) => ({ ...t, isActive: t.id === id })));
      const found = themes.find((t) => t.id === id);
      if (found) {
        applyThemeToRoot(found);
        logAudit('Theme Center', 'Activated theme locally', found.name);
        pushToast({
          title: `Theme active: ${found.name}`,
          detail: 'Applied locally across the Phase 1 demo panel.',
          tone: 'success',
        });
      }
    },
    [logAudit, pushToast, themes]
  );

  const saveTheme = useCallback(
    (updated: ThemeConfig) => {
      setThemes((prev) => {
        const exists = prev.some((t) => t.id === updated.id);
        return exists ? prev.map((t) => (t.id === updated.id ? updated : t)) : [...prev, updated];
      });
      if (updated.isActive) applyThemeToRoot(updated);
      logAudit('Theme Center', 'Saved custom theme', updated.name);
      pushToast({ title: 'Theme saved locally', detail: updated.name, tone: 'success' });
    },
    [logAudit, pushToast]
  );

  const duplicateTheme = useCallback(
    (id: string) => {
      const source = themes.find((t) => t.id === id);
      if (!source) return;
      const copy: ThemeConfig = {
        ...source,
        id: `custom-${Date.now()}`,
        name: `${source.name} Copy`,
        isBuiltIn: false,
        isActive: false,
        scheduledFor: null,
      };
      setThemes((prev) => [...prev, copy]);
      pushToast({ title: 'Theme duplicated', detail: copy.name, tone: 'info' });
    },
    [pushToast, themes]
  );

  const deleteTheme = useCallback(
    (id: string) => {
      const target = themes.find((t) => t.id === id);
      if (!target || target.isBuiltIn) return;
      setThemes((prev) => prev.filter((t) => t.id !== id));
      pushToast({ title: 'Custom theme deleted', detail: target.name, tone: 'info' });
    },
    [pushToast, themes]
  );

  const resetThemesToDefault = useCallback(() => {
    setThemes(BUILT_IN_THEMES);
    applyThemeToRoot(BUILT_IN_THEMES[0]);
    logAudit('Theme Center', 'Reset themes to defaults', 'Crimson Obsidian');
    pushToast({ title: 'Themes reset', detail: 'Restored Crimson Obsidian default.', tone: 'info' });
  }, [logAudit, pushToast]);

  const previewTheme = useCallback((theme: ThemeConfig) => {
    applyThemeToRoot(theme);
  }, []);

  const saveAppSettings = useCallback(
    (settings: AppSettingsState) => {
      setAppSettings(settings);
      try {
        localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      } catch {
        // Ignore
      }
      logAudit('App Settings', 'Updated platform configuration (demo)', settings.appName);
      pushToast({ title: 'Settings saved locally', detail: 'Changes stored in Phase 1 demo state.', tone: 'success' });
    },
    [logAudit, pushToast]
  );

  const updateDevice = useCallback((id: string, patch: Partial<DeviceSessionRecord>) => {
    setDevices((prev) => prev.map((d) => (d.id === id ? { ...d, ...patch } : d)));
  }, []);

  const updateAdmin = useCallback(
    (id: string, patch: Partial<AdminAccountRecord>) => {
      setAdmins((prev) => prev.map((a) => (a.id === id ? { ...a, ...patch } : a)));
      logAudit('Security & RBAC', 'Updated admin permissions/status', id, 'Warning');
    },
    [logAudit]
  );

  const addAdmin = useCallback(
    (admin: AdminAccountRecord) => {
      setAdmins((prev) => [admin, ...prev]);
      logAudit('Security & RBAC', 'Created staff/admin account (demo)', admin.email, 'Warning');
      pushToast({ title: 'Account created (Demo)', detail: admin.email, tone: 'success' });
    },
    [logAudit, pushToast]
  );

  return (
    <AdminContext.Provider
      value={{
        activeModule,
        activeSubTab,
        navigate,
        globalSearchOpen,
        setGlobalSearchOpen,
        toasts,
        pushToast,
        dismissToast,
        users,
        updateUser,
        adjustUserCoins,
        liveStreams,
        updateLiveStream,
        partyRooms,
        updatePartyRoom,
        pkBattles,
        setPkBattles,
        pkSettings,
        setPkSettings,
        guests,
        updateGuest,
        maxGuestCapacity,
        setMaxGuestCapacity,
        gifts,
        upsertGift,
        deleteGift,
        coinPackages,
        setCoinPackages,
        transactions,
        vipLevels,
        setVipLevels,
        userLevels,
        setUserLevels,
        agencies,
        updateAgency,
        cpAccounts,
        updateCpAccount,
        storeItems,
        setStoreItems,
        contentItems,
        updateContentItem,
        moderators,
        setModerators,
        tickets,
        updateTicket,
        notifications,
        addNotification,
        themes,
        activeTheme,
        activateTheme,
        saveTheme,
        duplicateTheme,
        deleteTheme,
        resetThemesToDefault,
        previewTheme,
        appSettings,
        saveAppSettings,
        devices,
        updateDevice,
        admins,
        updateAdmin,
        addAdmin,
        auditLogs,
        logAudit,
        integrations,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export function useAdmin() {
  const ctx = useContext(AdminContext);
  if (!ctx) throw new Error('useAdmin must be used inside AdminProvider');
  return ctx;
}
