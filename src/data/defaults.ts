import type { AppSettingsState, PkSettings } from '../types/admin';

export const AUTHORIZED_SUPER_ADMIN_EMAIL = 'rayanyaqoob01@gmail.com';

export const PERMISSION_KEYS = [
  'dashboard',
  'users',
  'live',
  'party',
  'pk',
  'gifts',
  'wallet',
  'agencies',
  'cp',
  'themes',
  'settings',
  'security',
] as const;

export const EMPTY_PK_SETTINGS: PkSettings = {
  enabled: false,
  defaultDurationMinutes: 5,
  doubleTapPoints: 0,
  doubleTapWindowSeconds: 0,
  giftCoinToScoreRatio: 0,
  winCounterEnabled: false,
  streakBonusEnabled: false,
  allowGuestJoin: false,
};

export const EMPTY_APP_SETTINGS: AppSettingsState = {
  appName: 'SUNOPARTY',
  tagline: '',
  maintenanceMode: false,
  maintenanceMessage: '',
  registrationOpen: true,
  inviteOnlyMode: false,
  loginPhone: false,
  loginGoogle: false,
  loginApple: false,
  loginEmail: false,
  liveMaxHours: 0,
  liveRequireVerification: false,
  partyMaxSeats: 0,
  partyAllowPrivate: false,
  pkDefaultMinutes: 5,
  giftComboEnabled: false,
  coinTransferEnabled: false,
  minWithdrawalDiamonds: 0,
  vipAutoRenewDefault: false,
  pushNotificationsEnabled: false,
  emailAlertsEnabled: false,
  twoFactorRequiredAdmins: false,
  sessionTimeoutMinutes: 0,
  privacyStrictMode: false,
};
