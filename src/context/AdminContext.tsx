import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { EMPTY_APP_SETTINGS, EMPTY_PK_SETTINGS } from '../data/defaults';
import { BUILT_IN_THEMES } from '../data/themes';
import { useAuth } from './AuthContext';
import { sunopartyApi } from '../services/sunopartyApi';
import {
  adaptAuditLogs,
  adaptCpAccounts,
  adaptGencAgencies,
  adaptGifts,
  adaptNotifications,
  adaptReports,
  adaptRooms,
  adaptSettingsPatch,
  adaptStoreItems,
  adaptTransactions,
  adaptUsers,
} from '../services/liveAdapters';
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

  liveSyncing: boolean;
  liveErrors: Record<string, string>;
  liveSyncedAt: string | null;
  liveDashboard: Record<string, unknown> | null;
  liveSettings: Record<string, unknown> | null;
  syncAllLiveData: () => Promise<void>;
}

const AdminContext = createContext<AdminContextValue | null>(null);

export const AdminProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [activeModule, setActiveModule] = useState<ModuleId>('dashboard');
  const [activeSubTab, setActiveSubTab] = useState<string | null>(null);
  const [globalSearchOpen, setGlobalSearchOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  // Strict production state — zero demo or mock records.
  const [users, setUsers] = useState<UserRecord[]>([]);
  const [liveStreams, setLiveStreams] = useState<LiveStreamRecord[]>([]);
  const [partyRooms, setPartyRooms] = useState<PartyRoomRecord[]>([]);
  const [pkBattles, setPkBattles] = useState<PkBattleRecord[]>([]);
  const [pkSettings, setPkSettings] = useState<PkSettings>(EMPTY_PK_SETTINGS);
  const [guests, setGuests] = useState<GuestRecord[]>([]);
  const [maxGuestCapacity, setMaxGuestCapacity] = useState(0);
  const [gifts, setGifts] = useState<GiftRecord[]>([]);
  const [coinPackages, setCoinPackages] = useState<CoinPackage[]>([]);
  const [transactions, setTransactions] = useState<TransactionRecord[]>([]);
  const [vipLevels, setVipLevels] = useState<VipLevelConfig[]>([]);
  const [userLevels, setUserLevels] = useState<UserLevelConfig[]>([]);
  const [agencies, setAgencies] = useState<AgencyRecord[]>([]);
  const [cpAccounts, setCpAccounts] = useState<CpAccountRecord[]>([]);
  const [storeItems, setStoreItems] = useState<StoreItemRecord[]>([]);
  const [contentItems, setContentItems] = useState<ContentItemRecord[]>([]);
  const [moderators, setModerators] = useState<ModeratorRecord[]>([]);
  const [tickets, setTickets] = useState<SupportTicketRecord[]>([]);
  const [notifications, setNotifications] = useState<NotificationRecord[]>([]);
  const [devices, setDevices] = useState<DeviceSessionRecord[]>([]);
  const [admins, setAdmins] = useState<AdminAccountRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogRecord[]>([]);
  const [appSettings, setAppSettings] = useState<AppSettingsState>(EMPTY_APP_SETTINGS);

  // Preserve the 12 built-in visual themes for the admin UI appearance.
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

  const { authStatus, idToken, refreshToken, adminMe, firebaseUser } = useAuth();
  const [liveSyncing, setLiveSyncing] = useState(false);
  const [liveErrors, setLiveErrors] = useState<Record<string, string>>({});
  const [liveSyncedAt, setLiveSyncedAt] = useState<string | null>(null);
  const [liveDashboard, setLiveDashboard] = useState<Record<string, unknown> | null>(null);
  const [liveSettings, setLiveSettings] = useState<Record<string, unknown> | null>(null);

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

  const pushToast = useCallback((toast: Omit<ToastMessage, 'id'>) => {
    const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-3), { ...toast, id }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  }, []);

  const blockUnverifiedWrite = useCallback(
    (label: string): boolean => {
      pushToast({
        title: 'Write action disabled',
        detail: `${label}: exact Railway write endpoint and payload schema are pending verification. No production data was modified.`,
        tone: 'warning',
      });
      return true;
    },
    [pushToast]
  );

  const clearLiveState = useCallback(() => {
    setUsers([]);
    setLiveStreams([]);
    setPartyRooms([]);
    setPkBattles([]);
    setPkSettings(EMPTY_PK_SETTINGS);
    setGuests([]);
    setMaxGuestCapacity(0);
    setGifts([]);
    setCoinPackages([]);
    setTransactions([]);
    setVipLevels([]);
    setUserLevels([]);
    setAgencies([]);
    setCpAccounts([]);
    setStoreItems([]);
    setContentItems([]);
    setModerators([]);
    setTickets([]);
    setNotifications([]);
    setDevices([]);
    setAdmins([]);
    setAuditLogs([]);
    setAppSettings(EMPTY_APP_SETTINGS);
    setLiveDashboard(null);
    setLiveSettings(null);
    setLiveErrors({});
    setLiveSyncedAt(null);
  }, []);

  const syncAllLiveData = useCallback(async () => {
    if (authStatus !== 'authorized') return;
    const token = (await refreshToken(false)) ?? idToken;
    if (!token) return;

    setLiveSyncing(true);
    const errors: Record<string, string> = {};

    const [
      dashRes,
      usersRes,
      giftsRes,
      roomsRes,
      storeRes,
      txRes,
      gencRes,
      cpRes,
      notifRes,
      reportsRes,
      settingsRes,
      auditRes,
    ] = await Promise.all([
      sunopartyApi.getDashboard(token),
      sunopartyApi.getUsers(token),
      sunopartyApi.getGifts(token),
      sunopartyApi.getRooms(token),
      sunopartyApi.getStore(token),
      sunopartyApi.getWalletTransactions(token),
      sunopartyApi.getGencApplications(token),
      sunopartyApi.getCpApplications(token),
      sunopartyApi.getNotifications(token),
      sunopartyApi.getReports(token),
      sunopartyApi.getSettings(token),
      sunopartyApi.getAuditLogs(token),
    ]);

    if (dashRes.ok && dashRes.data) setLiveDashboard(dashRes.data);
    else {
      setLiveDashboard(null);
      errors.dashboard = dashRes.error ?? 'Failed GET /api/admin/dashboard';
    }

    if (usersRes.ok && usersRes.data) setUsers(adaptUsers(usersRes.data));
    else {
      setUsers([]);
      errors.users = usersRes.error ?? 'Failed GET /api/admin/users';
    }

    if (giftsRes.ok && giftsRes.data) setGifts(adaptGifts(giftsRes.data));
    else {
      setGifts([]);
      errors.gifts = giftsRes.error ?? 'Failed GET /api/admin/gifts';
    }

    if (roomsRes.ok && roomsRes.data) setPartyRooms(adaptRooms(roomsRes.data));
    else {
      setPartyRooms([]);
      errors['party-rooms'] = roomsRes.error ?? 'Failed GET /api/admin/rooms';
    }

    if (storeRes.ok && storeRes.data) setStoreItems(adaptStoreItems(storeRes.data));
    else {
      setStoreItems([]);
      errors.store = storeRes.error ?? 'Failed GET /api/admin/store';
    }

    if (txRes.ok && txRes.data) setTransactions(adaptTransactions(txRes.data));
    else {
      setTransactions([]);
      errors.wallet = txRes.error ?? 'Failed GET /api/admin/wallet/transactions';
    }

    if (gencRes.ok && gencRes.data) setAgencies(adaptGencAgencies(gencRes.data));
    else {
      setAgencies([]);
      errors.agencies = gencRes.error ?? 'Failed GET /api/admin/genc/applications';
    }

    if (cpRes.ok && cpRes.data) setCpAccounts(adaptCpAccounts(cpRes.data));
    else {
      setCpAccounts([]);
      errors.cp = cpRes.error ?? 'Failed GET /api/admin/cp/applications';
    }

    if (notifRes.ok && notifRes.data) setNotifications(adaptNotifications(notifRes.data));
    else {
      setNotifications([]);
      errors.notifications = notifRes.error ?? 'Failed GET /api/admin/notifications';
    }

    if (reportsRes.ok && reportsRes.data) setTickets(adaptReports(reportsRes.data));
    else {
      setTickets([]);
      errors.support = reportsRes.error ?? 'Failed GET /api/admin/reports';
    }

    if (settingsRes.ok && settingsRes.data) {
      const rawSettings = adaptSettingsPatch(settingsRes.data);
      setLiveSettings(rawSettings);
      setAppSettings((prev) => ({
        ...prev,
        ...(typeof rawSettings.appName === 'string' ? { appName: rawSettings.appName } : {}),
        ...(typeof rawSettings.tagline === 'string' ? { tagline: rawSettings.tagline } : {}),
        ...(typeof rawSettings.maintenanceMode === 'boolean'
          ? { maintenanceMode: rawSettings.maintenanceMode }
          : {}),
        ...(typeof rawSettings.maintenanceMessage === 'string'
          ? { maintenanceMessage: rawSettings.maintenanceMessage }
          : {}),
        ...(typeof rawSettings.registrationOpen === 'boolean'
          ? { registrationOpen: rawSettings.registrationOpen }
          : {}),
      }));
    } else {
      setLiveSettings(null);
      errors.settings = settingsRes.error ?? 'Failed GET /api/admin/settings';
    }

    if (auditRes.ok && auditRes.data) setAuditLogs(adaptAuditLogs(auditRes.data));
    else {
      setAuditLogs([]);
      errors.security = auditRes.error ?? 'Failed GET /api/admin/audit';
    }

    setLiveErrors(errors);
    setLiveSyncedAt(
      new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
    );
    setLiveSyncing(false);

    const errCount = Object.keys(errors).length;
    pushToast({
      title: errCount === 0 ? 'Production data synced' : `Sync completed with ${errCount} error(s)`,
      detail:
        errCount === 0
          ? 'Loaded 12 verified Railway admin endpoints.'
          : 'Inspect the status banner or System Health page for details.',
      tone: errCount === 0 ? 'success' : 'warning',
    });
  }, [authStatus, idToken, pushToast, refreshToken]);

  useEffect(() => {
    if (authStatus === 'authorized' && idToken) {
      void syncAllLiveData();
    } else {
      clearLiveState();
    }
  }, [authStatus, clearLiveState, idToken, syncAllLiveData]);

  // Reflect the verified Super Admin session inside the RBAC table (read-only).
  useEffect(() => {
    if (authStatus === 'authorized' && (adminMe?.email || firebaseUser?.email)) {
      const email = String(adminMe?.email ?? firebaseUser?.email);
      setAdmins([
        {
          id: String(adminMe?.uid ?? firebaseUser?.uid ?? 'owner'),
          name: String(adminMe?.name ?? adminMe?.displayName ?? firebaseUser?.displayName ?? 'Super Admin'),
          email,
          role: 'Super Admin',
          lastLogin: 'Verified session',
          active: true,
          permissions: {
            dashboard: true,
            users: true,
            live: true,
            party: true,
            pk: true,
            gifts: true,
            wallet: true,
            agencies: true,
            cp: true,
            themes: true,
            settings: true,
            security: true,
          },
        },
      ]);
    } else {
      setAdmins([]);
    }
  }, [adminMe, authStatus, firebaseUser]);

  const logAudit = useCallback(
    (module: string, action: string, target: string, severity: AuditLogRecord['severity'] = 'Info') => {
      const actor = String(adminMe?.email ?? firebaseUser?.email ?? 'unauthenticated');
      const now = new Date();
      const stamp = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
        now.getDate()
      ).padStart(2, '0')} ${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
      setAuditLogs((prev) => [
        {
          id: `LOCAL-${Date.now()}`,
          actor,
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
    [adminMe?.email, firebaseUser?.email]
  );

  const navigate = useCallback((moduleId: ModuleId, subTab: string | null = null) => {
    setActiveModule(moduleId);
    setActiveSubTab(subTab);
  }, []);

  // All backend write operations remain safely blocked until exact Railway routes & schemas are verified.
  const updateUser = useCallback(
    (_id: string, _patch: Partial<UserRecord>, _auditAction?: string) => {
      blockUnverifiedWrite('Update user');
    },
    [blockUnverifiedWrite]
  );

  const adjustUserCoins = useCallback(
    (_userId: string, _delta: number, _reason: string) => {
      blockUnverifiedWrite('Wallet coin adjustment');
    },
    [blockUnverifiedWrite]
  );

  const updateLiveStream = useCallback(
    (_id: string, _patch: Partial<LiveStreamRecord>, _auditAction?: string) => {
      blockUnverifiedWrite('Live stream moderation');
    },
    [blockUnverifiedWrite]
  );

  const updatePartyRoom = useCallback(
    (_id: string, _patch: Partial<PartyRoomRecord>, _auditAction?: string) => {
      blockUnverifiedWrite('Party room update');
    },
    [blockUnverifiedWrite]
  );

  const updateGuest = useCallback(
    (_id: string, _patch: Partial<GuestRecord>) => {
      blockUnverifiedWrite('Guest permission update');
    },
    [blockUnverifiedWrite]
  );

  const upsertGift = useCallback(
    (_gift: GiftRecord) => {
      blockUnverifiedWrite('Save gift');
    },
    [blockUnverifiedWrite]
  );

  const deleteGift = useCallback(
    (_id: string) => {
      blockUnverifiedWrite('Delete gift');
    },
    [blockUnverifiedWrite]
  );

  const updateAgency = useCallback(
    (_id: string, _patch: Partial<AgencyRecord>, _auditAction?: string) => {
      blockUnverifiedWrite('Agency action');
    },
    [blockUnverifiedWrite]
  );

  const updateCpAccount = useCallback(
    (_id: string, _patch: Partial<CpAccountRecord>, _auditAction?: string) => {
      blockUnverifiedWrite('CP action');
    },
    [blockUnverifiedWrite]
  );

  const updateContentItem = useCallback(
    (_id: string, _patch: Partial<ContentItemRecord>) => {
      blockUnverifiedWrite('Content moderation');
    },
    [blockUnverifiedWrite]
  );

  const updateTicket = useCallback(
    (_id: string, _patch: Partial<SupportTicketRecord>) => {
      blockUnverifiedWrite('Report / ticket update');
    },
    [blockUnverifiedWrite]
  );

  const addNotification = useCallback(
    (_n: NotificationRecord) => {
      blockUnverifiedWrite('Notification dispatch');
    },
    [blockUnverifiedWrite]
  );

  const activateTheme = useCallback(
    (id: string) => {
      setThemes((prev) => prev.map((t) => ({ ...t, isActive: t.id === id })));
      const found = themes.find((t) => t.id === id);
      if (found) {
        applyThemeToRoot(found);
        pushToast({
          title: `Admin theme active: ${found.name}`,
          detail: 'Applied to this console locally. Global mobile app theme broadcast awaits Railway theme route.',
          tone: 'success',
        });
      }
    },
    [pushToast, themes]
  );

  const saveTheme = useCallback(
    (updated: ThemeConfig) => {
      setThemes((prev) => {
        const exists = prev.some((t) => t.id === updated.id);
        return exists ? prev.map((t) => (t.id === updated.id ? updated : t)) : [...prev, updated];
      });
      if (updated.isActive) applyThemeToRoot(updated);
      pushToast({
        title: 'Console theme saved locally',
        detail: `${updated.name} (mobile broadcast pending Railway theme endpoint).`,
        tone: 'success',
      });
    },
    [pushToast]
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
    pushToast({ title: 'Themes reset', detail: 'Restored 12 built-in themes (Crimson Obsidian active).', tone: 'info' });
  }, [pushToast]);

  const previewTheme = useCallback((theme: ThemeConfig) => {
    applyThemeToRoot(theme);
  }, []);

  const saveAppSettings = useCallback(
    (_settings: AppSettingsState) => {
      blockUnverifiedWrite('Save global app settings');
    },
    [blockUnverifiedWrite]
  );

  const updateDevice = useCallback(
    (_id: string, _patch: Partial<DeviceSessionRecord>) => {
      blockUnverifiedWrite('Revoke device session');
    },
    [blockUnverifiedWrite]
  );

  const updateAdmin = useCallback(
    (_id: string, _patch: Partial<AdminAccountRecord>) => {
      blockUnverifiedWrite('Update admin RBAC');
    },
    [blockUnverifiedWrite]
  );

  const addAdmin = useCallback(
    (_admin: AdminAccountRecord) => {
      blockUnverifiedWrite('Create admin account');
    },
    [blockUnverifiedWrite]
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
        liveSyncing,
        liveErrors,
        liveSyncedAt,
        liveDashboard,
        liveSettings,
        syncAllLiveData,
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
