export type ModuleId =
  | 'dashboard'
  | 'users'
  | 'live-streams'
  | 'party-rooms'
  | 'pk-battles'
  | 'guests'
  | 'gifts'
  | 'wallet'
  | 'vip-levels'
  | 'agencies'
  | 'cp'
  | 'store'
  | 'content'
  | 'support'
  | 'notifications'
  | 'themes'
  | 'settings'
  | 'devices'
  | 'security'
  | 'system-health';

export type Timeframe = 'daily' | 'weekly' | 'monthly';

export type AccountStatus = 'Active' | 'Inactive' | 'Suspended' | 'Banned' | 'Frozen';

export interface UserDeviceSummary {
  deviceId: string;
  type: 'iOS' | 'Android' | 'Web';
  model: string;
  appVersion: string;
  lastActive: string;
  location: string;
  trusted: boolean;
}

export interface UserRecord {
  id: string;
  username: string;
  displayName: string;
  email: string;
  avatar: string;
  role: 'Host' | 'Listener' | 'Agency Rep' | 'VIP Patron';
  status: AccountStatus;
  online: boolean;
  verified: boolean; // Account KYC / identity verified
  blueBadge: boolean; // Independently controllable Blue Verified Badge
  level: number;
  xp: number;
  vipTier: number; // 0 = None, 1..8
  vipExpiry: string | null;
  coins: number;
  diamonds: number;
  totalSpentCoins: number;
  giftsSentCount: number;
  giftsReceivedCount: number;
  pkWins: number;
  pkLosses: number;
  agencyName: string | null;
  agencyId: string | null;
  cpPartnerName: string | null;
  cpLevel: number | null;
  country: string;
  phone?: string | null;
  joinedAt: string;
  lastLogin: string;
  notes: string;
  banReason?: string | null;
  banExpiresAt?: string | null;
  suspensionReason?: string | null;
  suspensionStartedAt?: string | null;
  suspensionExpiresAt?: string | null;
  verifiedBy?: string | null;
  verifiedAt?: string | null;
  devices: UserDeviceSummary[];
}

export interface LiveStreamRecord {
  id: string;
  title: string;
  hostId: string;
  hostName: string;
  hostHandle: string;
  hostAvatar: string;
  category: 'Music' | 'Talk Show' | 'Talent' | 'Acoustic' | 'Late Night';
  viewers: number;
  peakViewers: number;
  durationMinutes: number;
  coinsEarned: number;
  status: 'Live' | 'Warning Issued' | 'Ended';
  reportsCount: number;
  resolution: '1080p60' | '720p60' | '1080p30';
  commentsEnabled: boolean;
  giftingEnabled: boolean;
  pkAllowed: boolean;
  coverImage: string;
  startedAt: string;
}

export interface PartyRoomSeat {
  seatIndex: number;
  occupied: boolean;
  userName: string | null;
  micMuted: boolean;
  locked: boolean;
  role: 'Owner' | 'Co-Host' | 'Guest' | 'Empty';
}

export interface PartyRoomRecord {
  id: string;
  name: string;
  type: 'Audio' | 'Party' | 'Music' | 'Gaming';
  visibility: 'Public' | 'Private';
  ownerId: string;
  ownerName: string;
  membersCount: number;
  maxMembers: number;
  themeName: string;
  reportsCount: number;
  restricted: boolean;
  active: boolean;
  seats: PartyRoomSeat[];
  createdAt: string;
}

export interface PkBattleRecord {
  id: string;
  status: 'Ongoing' | 'Completed' | 'Cancelled';
  teamAName: string;
  teamAScore: number;
  teamAGuests: string[];
  teamBName: string;
  teamBScore: number;
  teamBGuests: string[];
  durationSeconds: number;
  remainingSeconds: number;
  doubleTapMultiplier: number;
  giftScoreMultiplier: number;
  winner: 'Team A' | 'Team B' | 'Draw' | 'Pending';
  startedAt: string;
  reportsCount: number;
}

export interface PkSettings {
  enabled: boolean;
  defaultDurationMinutes: number;
  doubleTapPoints: number;
  doubleTapWindowSeconds: number;
  giftCoinToScoreRatio: number;
  winCounterEnabled: boolean;
  streakBonusEnabled: boolean;
  allowGuestJoin: boolean;
}

export interface GuestRecord {
  id: string;
  userId: string;
  userName: string;
  avatar: string;
  roomName: string;
  roomType: 'Live' | 'Party';
  seatNumber: number | null;
  status: 'Active' | 'Pending Request' | 'Accepted Invite' | 'Removed';
  micPermission: boolean;
  cameraPermission: boolean;
  connectionQuality: 'Strong' | 'Fair' | 'Weak';
  joinedAt: string;
  lastEvent: string;
}

export interface GiftRecord {
  id: string;
  name: string;
  category: 'Normal' | 'Premium' | 'Full-Screen';
  priceCoins: number;
  animationFormat: 'SVGA' | 'WebM' | 'Lottie';
  assetPath: string;
  available: boolean;
  featured: boolean;
  sentCount: number;
  revenueCoins: number;
  iconKey: 'crown' | 'flame' | 'gem' | 'heart' | 'music' | 'star' | 'trophy' | 'sparkles';
}

export interface CoinPackage {
  id: string;
  name: string;
  coins: number;
  bonusCoins: number;
  priceUsd: number;
  active: boolean;
  popular: boolean;
}

export interface TransactionRecord {
  id: string;
  userId: string;
  userName: string;
  type: 'Purchase' | 'Gift Sent' | 'Gift Received' | 'Admin Credit' | 'Admin Deduction' | 'Refund';
  amountCoins: number;
  usdEquivalent: number;
  status: 'Completed' | 'Pending' | 'Refunded';
  reference: string;
  createdAt: string;
  note: string;
}

export interface VipLevelConfig {
  tier: number;
  name: string;
  monthlyCoins: number;
  expiryDays: number;
  frameStyle: string;
  entryAnimation: string;
  benefits: string[];
  activeMembers: number;
  enabled: boolean;
}

export interface UserLevelConfig {
  level: number;
  title: string;
  requiredXp: number;
  rewardCoins: number;
  badgeColor: string;
}

export interface AgencyRecord {
  id: string;
  name: string;
  repName: string;
  repEmail: string;
  membersCount: number;
  monthlyDiamonds: number;
  commissionRate: number;
  rewardTier: 'Platinum' | 'Gold' | 'Silver';
  rank: number;
  status: 'Active' | 'Pending' | 'Suspended';
  region: string;
  joinedAt: string;
}

export interface CpAccountRecord {
  id: string;
  partnerA: string;
  partnerB: string;
  cpLevel: number;
  affinityPoints: number;
  rewardEarnedCoins: number;
  status: 'Active' | 'Pending Approval' | 'Dissolved';
  startedAt: string;
  tierName: string;
}

export interface StoreItemRecord {
  id: string;
  name: string;
  category: 'Coin Packages' | 'VIP Packages' | 'Frames' | 'Entry Effects' | 'Profile Decorations';
  priceCoins: number;
  durationDays: number | null;
  available: boolean;
  featured: boolean;
  salesCount: number;
  bannerTag: string;
}

export interface ContentItemRecord {
  id: string;
  title: string;
  creatorName: string;
  type: 'Video' | 'Reel' | 'Post';
  category: 'Music' | 'Dance' | 'Lifestyle' | 'Comedy' | 'Events';
  views: number;
  likes: number;
  reportsCount: number;
  featured: boolean;
  visibility: 'Public' | 'Unlisted' | 'Removed';
  status: 'Approved' | 'Flagged' | 'Removed';
  uploadedAt: string;
}

export interface ModeratorRecord {
  id: string;
  name: string;
  email: string;
  assignedArea: 'Live Streams' | 'Party Rooms' | 'Reels & Posts' | 'PK Battles' | 'Support Desk';
  permissions: string[];
  casesResolved: number;
  active: boolean;
}

export interface SupportTicketRecord {
  id: string;
  userName: string;
  userId: string;
  category: 'Complaint' | 'Appeal' | 'Billing' | 'Report' | 'Technical';
  subject: string;
  priority: 'High' | 'Normal' | 'Low';
  status: 'Open' | 'In Review' | 'Resolved';
  assignedTo: string;
  createdAt: string;
  lastMessage: string;
}

export interface NotificationRecord {
  id: string;
  title: string;
  message: string;
  channel: 'Push' | 'In-App' | 'Banner' | 'Maintenance';
  targetAudience: 'All Users' | 'Specific Users' | 'Agencies' | 'VIP Members';
  targetDetail: string;
  sentAt: string;
  recipientsCount: number;
  status: 'Sent' | 'Scheduled' | 'Draft';
}

export interface ScreenThemeOverrides {
  appHeader: string;
  bottomNav: string;
  liveScreen: string;
  partyRoom: string;
  pkBattle: string;
  store: string;
  profile: string;
  vip: string;
}

export interface ThemeConfig {
  id: string;
  name: string;
  description: string;
  isBuiltIn: boolean;
  isActive: boolean;
  scheduledFor: string | null;
  primary: string;
  secondary: string;
  accent: string;
  bg: string;
  surface: string;
  card: string;
  border: string;
  text: string;
  muted: string;
  navBg: string;
  btnBg: string;
  btnText: string;
  gradFrom: string;
  gradTo: string;
  screens: ScreenThemeOverrides;
}

export interface AppSettingsState {
  appName: string;
  tagline: string;
  maintenanceMode: boolean;
  maintenanceMessage: string;
  registrationOpen: boolean;
  inviteOnlyMode: boolean;
  loginPhone: boolean;
  loginGoogle: boolean;
  loginApple: boolean;
  loginEmail: boolean;
  liveMaxHours: number;
  liveRequireVerification: boolean;
  partyMaxSeats: number;
  partyAllowPrivate: boolean;
  pkDefaultMinutes: number;
  giftComboEnabled: boolean;
  coinTransferEnabled: boolean;
  minWithdrawalDiamonds: number;
  vipAutoRenewDefault: boolean;
  pushNotificationsEnabled: boolean;
  emailAlertsEnabled: boolean;
  twoFactorRequiredAdmins: boolean;
  sessionTimeoutMinutes: number;
  privacyStrictMode: boolean;
}

export interface DeviceSessionRecord {
  id: string;
  userId: string;
  userName: string;
  deviceType: 'iOS' | 'Android' | 'Web';
  model: string;
  osVersion: string;
  appVersion: string;
  ipMasked: string;
  location: string;
  lastActive: string;
  authorized: boolean;
  sessionState: 'Active' | 'Idle' | 'Revoked';
}

export type AdminRole = 'Super Admin' | 'Admin' | 'Staff' | 'Moderator';

export interface AdminAccountRecord {
  id: string;
  name: string;
  email: string;
  role: AdminRole;
  lastLogin: string;
  active: boolean;
  permissions: Record<string, boolean>;
}

export interface AuditLogRecord {
  id: string;
  actor: string;
  role: AdminRole;
  module: string;
  action: string;
  target: string;
  timestamp: string;
  severity: 'Info' | 'Warning' | 'Critical';
}

export interface IntegrationCardRecord {
  id: string;
  name: string;
  provider: string;
  status: 'Connected' | 'Pending Schema' | 'Unavailable';
  lastChecked: string;
  endpointLabel: string;
  description: string;
  errorLogs: string[];
  configFields: { key: string; label: string; value: string; masked?: boolean }[];
}

export interface ToastMessage {
  id: string;
  title: string;
  detail?: string;
  tone: 'success' | 'info' | 'warning' | 'danger';
}
