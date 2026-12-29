/**
 * PHASE 2 READY — SUNOPARTY BACKEND SERVICE INTERFACES
 *
 * Phase 1 uses the local demo state inside AdminContext.
 * Do NOT connect production Firebase, Firestore, or Railway directly in Phase 1.
 *
 * In Phase 2, implement these interfaces against:
 *  - Existing Firebase Authentication (ID tokens verified on Railway backend)
 *  - Existing Firestore Database (reusing existing user/room/gift collections)
 *  - Existing Railway Backend & Sunoparty APIs (server-side RBAC enforcement)
 *
 * SECURITY RULE:
 *  Never perform wallet credits/deductions, bans, verified badge grants, or
 *  role updates from client-only checks. Every mutating method must pass a
 *  Firebase Auth Bearer token to the Railway API for server-side authorization.
 */

import type {
  AgencyRecord,
  AppSettingsState,
  CpAccountRecord,
  GiftRecord,
  LiveStreamRecord,
  PartyRoomRecord,
  PkBattleRecord,
  PkSettings,
  ThemeConfig,
  TransactionRecord,
  UserRecord,
} from '../types/admin';

export interface ApiResponse<T> {
  ok: boolean;
  data: T;
  source: 'demo-local' | 'railway-api' | 'firestore';
  message?: string;
  requestId?: string;
}

export interface SunopartyServiceConfig {
  mode: 'phase-1-demo' | 'phase-2-production';
  railwayApiBaseUrl?: string;
  firebaseProjectId?: string;
  firestoreDatabaseId?: string;
}

export interface IAuthService {
  getCurrentAdminToken(): Promise<string | null>;
  verifyAdminRole(): Promise<{ uid: string; role: string; permissions: string[] } | null>;
  signOut(): Promise<void>;
}

export interface IUserService {
  listUsers(query?: string): Promise<ApiResponse<UserRecord[]>>;
  updateUser(userId: string, patch: Partial<UserRecord>): Promise<ApiResponse<UserRecord>>;
  toggleBlueVerifiedBadge(userId: string, enabled: boolean): Promise<ApiResponse<UserRecord>>;
  setRestriction(
    userId: string,
    action: 'suspend' | 'unsuspend' | 'ban' | 'unban' | 'freeze' | 'unfreeze',
    reason: string
  ): Promise<ApiResponse<UserRecord>>;
}

export interface ILiveService {
  listActiveStreams(): Promise<ApiResponse<LiveStreamRecord[]>>;
  endLiveSession(streamId: string, reason: string): Promise<ApiResponse<{ ended: boolean }>>;
}

export interface IPartyRoomService {
  listRooms(): Promise<ApiResponse<PartyRoomRecord[]>>;
  toggleRestriction(roomId: string, restricted: boolean): Promise<ApiResponse<PartyRoomRecord>>;
}

export interface IPkService {
  listBattles(): Promise<ApiResponse<PkBattleRecord[]>>;
  updateSettings(settings: PkSettings): Promise<ApiResponse<PkSettings>>;
}

export interface IGiftService {
  listGifts(): Promise<ApiResponse<GiftRecord[]>>;
  upsertGift(gift: GiftRecord): Promise<ApiResponse<GiftRecord>>;
  deleteGift(giftId: string): Promise<ApiResponse<{ deleted: boolean }>>;
}

export interface IWalletService {
  listTransactions(): Promise<ApiResponse<TransactionRecord[]>>;
  adjustUserCoins(
    userId: string,
    deltaCoins: number,
    reason: string
  ): Promise<ApiResponse<TransactionRecord>>;
}

export interface IAgencyService {
  listAgencies(): Promise<ApiResponse<AgencyRecord[]>>;
  reviewApplication(agencyId: string, approved: boolean): Promise<ApiResponse<AgencyRecord>>;
}

export interface ICpService {
  listCpAccounts(): Promise<ApiResponse<CpAccountRecord[]>>;
  reviewCpApplication(cpId: string, approved: boolean): Promise<ApiResponse<CpAccountRecord>>;
}

export interface IThemeService {
  listThemes(): Promise<ApiResponse<ThemeConfig[]>>;
  publishActiveTheme(themeId: string): Promise<ApiResponse<ThemeConfig>>;
}

export interface ISettingsService {
  getSettings(): Promise<ApiResponse<AppSettingsState>>;
  saveSettings(settings: AppSettingsState): Promise<ApiResponse<AppSettingsState>>;
}

export const PHASE_1_SERVICE_CONFIG: SunopartyServiceConfig = {
  mode: 'phase-1-demo',
  railwayApiBaseUrl: undefined,
  firebaseProjectId: undefined,
  firestoreDatabaseId: undefined,
};
