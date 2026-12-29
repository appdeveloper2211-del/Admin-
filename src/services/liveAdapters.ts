import type {
  AgencyRecord,
  AuditLogRecord,
  CpAccountRecord,
  GiftRecord,
  NotificationRecord,
  PartyRoomRecord,
  StoreItemRecord,
  SupportTicketRecord,
  TransactionRecord,
  UserRecord,
} from '../types/admin';

function asArray(payload: unknown, keys: string[]): Record<string, unknown>[] {
  if (Array.isArray(payload)) return payload.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
  if (payload && typeof payload === 'object') {
    const obj = payload as Record<string, unknown>;
    for (const key of keys) {
      const val = obj[key];
      if (Array.isArray(val)) {
        return val.filter((x): x is Record<string, unknown> => Boolean(x && typeof x === 'object'));
      }
    }
  }
  return [];
}

function str(obj: Record<string, unknown>, keys: string[], fallback = ''): string {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === 'string' && v.trim()) return v.trim();
    if (typeof v === 'number') return String(v);
  }
  return fallback;
}

function num(obj: Record<string, unknown>, keys: string[], fallback = 0): number {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === 'number' && Number.isFinite(v)) return v;
    if (typeof v === 'string' && v.trim() && !Number.isNaN(Number(v))) return Number(v);
  }
  return fallback;
}

function bool(obj: Record<string, unknown>, keys: string[], fallback = false): boolean {
  for (const k of keys) {
    const v = obj[k];
    if (typeof v === 'boolean') return v;
  }
  return fallback;
}

export function adaptUserRecord(u: Record<string, unknown>, idx = 0): UserRecord {
  const rawStatus = str(u, ['status'], 'Active').toLowerCase();
  const status: UserRecord['status'] =
    bool(u, ['banned', 'isBanned'], false) || rawStatus.includes('ban')
      ? 'Banned'
      : bool(u, ['suspended', 'isSuspended'], false) || rawStatus.includes('suspend')
      ? 'Suspended'
      : bool(u, ['frozen', 'isFrozen'], false) || rawStatus.includes('freez')
      ? 'Frozen'
      : rawStatus.includes('inact')
      ? 'Inactive'
      : 'Active';

  return {
    id: str(u, ['id', 'uid', 'userId'], `USER-${idx + 1}`),
    username: str(u, ['username', 'handle', 'userName'], str(u, ['uid', 'id'], `user${idx + 1}`)),
    displayName: str(u, ['displayName', 'name', 'fullName'], 'Unnamed User'),
    email: str(u, ['email'], '—'),
    phone: str(u, ['phone', 'phoneNumber', 'mobile'], '') || null,
    avatar: str(u, ['avatar', 'photoURL', 'photoUrl', 'profileImage'], ''),
    role: (str(u, ['role'], 'Listener') as UserRecord['role']),
    status,
    online: bool(u, ['online', 'isOnline'], false),
    verified: bool(u, ['verified', 'isVerified'], false),
    blueBadge: bool(u, ['blueBadge', 'blueVerified', 'verifiedBadge', 'isBlueVerified'], false),
    level: num(u, ['level', 'userLevel'], 1),
    xp: num(u, ['xp', 'experience'], 0),
    vipTier: num(u, ['vipTier', 'vipLevel', 'vip'], 0),
    vipExpiry: str(u, ['vipExpiry', 'vipExpiresAt'], '') || null,
    coins: num(u, ['coins', 'coinBalance', 'balance'], 0),
    diamonds: num(u, ['diamonds', 'diamondBalance'], 0),
    totalSpentCoins: num(u, ['totalSpentCoins', 'coinsSpent'], 0),
    giftsSentCount: num(u, ['giftsSentCount', 'giftsSent'], 0),
    giftsReceivedCount: num(u, ['giftsReceivedCount', 'giftsReceived'], 0),
    pkWins: num(u, ['pkWins'], 0),
    pkLosses: num(u, ['pkLosses'], 0),
    agencyName: str(u, ['agencyName'], '') || null,
    agencyId: str(u, ['agencyId'], '') || null,
    cpPartnerName: str(u, ['cpPartnerName'], '') || null,
    cpLevel: num(u, ['cpLevel'], 0) || null,
    country: str(u, ['country', 'region'], '—'),
    joinedAt: str(u, ['joinedAt', 'createdAt'], '—'),
    lastLogin: str(u, ['lastLogin', 'lastActive', 'updatedAt'], '—'),
    notes: str(u, ['notes', 'adminNotes'], ''),
    banReason: str(u, ['banReason'], '') || null,
    banExpiresAt: str(u, ['banExpiresAt', 'banExpiry', 'bannedUntil'], '') || null,
    suspensionReason: str(u, ['suspensionReason', 'suspendReason'], '') || null,
    suspensionStartedAt: str(u, ['suspensionStartedAt', 'suspendedAt', 'suspensionStart'], '') || null,
    suspensionExpiresAt: str(u, ['suspensionExpiresAt', 'suspensionExpiry', 'suspendedUntil'], '') || null,
    verifiedBy: str(u, ['verifiedBy', 'verificationUpdatedBy', 'blueBadgeBy'], '') || null,
    verifiedAt: str(u, ['verifiedAt', 'verificationUpdatedAt', 'blueBadgeAt'], '') || null,
    devices: [],
  };
}

export function adaptSingleUser(payload: unknown): UserRecord | null {
  if (!payload || typeof payload !== 'object') return null;
  const obj = payload as Record<string, unknown>;
  const inner =
    obj.user && typeof obj.user === 'object'
      ? (obj.user as Record<string, unknown>)
      : obj.data && typeof obj.data === 'object'
      ? (obj.data as Record<string, unknown>)
      : obj;
  if (!inner.id && !inner.uid && !inner.userId && !inner.email) return null;
  return adaptUserRecord(inner, 0);
}

export function adaptUsers(payload: unknown): UserRecord[] {
  return asArray(payload, ['users', 'items', 'data', 'list']).map((u, idx) => adaptUserRecord(u, idx));
}

export function adaptGifts(payload: unknown): GiftRecord[] {
  return asArray(payload, ['gifts', 'items', 'data']).map((g, idx) => {
    const rawCat = str(g, ['category', 'type'], 'Normal').toLowerCase();
    const category: GiftRecord['category'] = rawCat.includes('full')
      ? 'Full-Screen'
      : rawCat.includes('frame') || rawCat.includes('prem')
      ? 'Premium'
      : 'Normal';
    return {
      id: str(g, ['id', 'giftId'], `GIFT-${idx + 1}`),
      name: str(g, ['name', 'title'], 'Gift'),
      category,
      priceCoins: num(g, ['priceCoins', 'price', 'coins'], 0),
      animationFormat: (str(g, ['animationFormat', 'format'], 'SVGA') as GiftRecord['animationFormat']),
      assetPath: str(g, ['assetPath', 'animationUrl', 'art'], '—'),
      available: bool(g, ['available', 'enabled', 'active'], true),
      featured: bool(g, ['featured'], false),
      sentCount: num(g, ['sentCount', 'count'], 0),
      revenueCoins: num(g, ['revenueCoins', 'volume'], 0),
      iconKey: 'gem',
    };
  });
}

export function adaptRooms(payload: unknown): PartyRoomRecord[] {
  return asArray(payload, ['rooms', 'items', 'data']).map((r, idx) => ({
    id: str(r, ['id', 'roomId'], `RM-${idx + 1}`),
    name: str(r, ['name', 'title'], 'Room'),
    type: (str(r, ['type', 'category'], 'Party') as PartyRoomRecord['type']),
    visibility: bool(r, ['isPrivate', 'private'], false) ? 'Private' : 'Public',
    ownerId: str(r, ['ownerId', 'hostId'], '—'),
    ownerName: str(r, ['ownerName', 'hostName'], '—'),
    membersCount: num(r, ['membersCount', 'viewerCount', 'viewers'], 0),
    maxMembers: num(r, ['maxMembers', 'capacity'], 100),
    themeName: str(r, ['themeName', 'theme'], 'Default'),
    reportsCount: num(r, ['reportsCount', 'reports'], 0),
    restricted: bool(r, ['restricted', 'isRestricted'], false),
    active: bool(r, ['active', 'isActive'], true),
    seats: [],
    createdAt: str(r, ['createdAt'], '—'),
  }));
}

export function adaptStoreItems(payload: unknown): StoreItemRecord[] {
  return asArray(payload, ['items', 'store', 'products', 'packages', 'data']).map((s, idx) => ({
    id: str(s, ['id', 'itemId'], `ST-${idx + 1}`),
    name: str(s, ['name', 'title'], 'Store Item'),
    category: (str(s, ['category'], 'Frames') as StoreItemRecord['category']),
    priceCoins: num(s, ['priceCoins', 'price', 'coins'], 0),
    durationDays: num(s, ['durationDays'], 0) || null,
    available: bool(s, ['available', 'enabled', 'active'], true),
    featured: bool(s, ['featured'], false),
    salesCount: num(s, ['salesCount', 'sales'], 0),
    bannerTag: str(s, ['tag', 'bannerTag', 'label'], 'Live'),
  }));
}

export function adaptTransactions(payload: unknown): TransactionRecord[] {
  return asArray(payload, ['transactions', 'ledger', 'items', 'data']).map((t, idx) => ({
    id: str(t, ['id', 'txId', 'transactionId'], `TX-${idx + 1}`),
    userId: str(t, ['userId', 'uid'], '—'),
    userName: str(t, ['userName', 'displayName'], str(t, ['userId'], '—')),
    type: (str(t, ['type', 'kind'], 'Purchase') as TransactionRecord['type']),
    amountCoins: num(t, ['amountCoins', 'amount', 'coins', 'delta'], 0),
    usdEquivalent: num(t, ['usdEquivalent', 'usd'], 0),
    status: (str(t, ['status'], 'Completed') as TransactionRecord['status']),
    reference: str(t, ['reference', 'ref'], '—'),
    createdAt: str(t, ['createdAt', 'timestamp'], '—'),
    note: str(t, ['note', 'reason', 'description'], ''),
  }));
}

export function adaptGencAgencies(payload: unknown): AgencyRecord[] {
  return asArray(payload, ['applications', 'agencies', 'items', 'data']).map((a, idx) => ({
    id: str(a, ['id', 'agencyId'], `AG-${idx + 1}`),
    name: str(a, ['name', 'agencyName', 'title'], 'GenC Application'),
    repName: str(a, ['repName', 'ownerName', 'applicantName', 'displayName'], '—'),
    repEmail: str(a, ['repEmail', 'email'], '—'),
    membersCount: num(a, ['membersCount', 'hostsCount'], 0),
    monthlyDiamonds: num(a, ['monthlyDiamonds', 'diamonds'], 0),
    commissionRate: num(a, ['commissionRate'], 0),
    rewardTier: (str(a, ['rewardTier', 'tier'], 'Silver') as AgencyRecord['rewardTier']),
    rank: num(a, ['rank'], 0),
    status: (str(a, ['status'], 'Pending') as AgencyRecord['status']),
    region: str(a, ['region', 'country'], '—'),
    joinedAt: str(a, ['createdAt', 'submittedAt', 'joinedAt'], '—'),
  }));
}

export function adaptCpAccounts(payload: unknown): CpAccountRecord[] {
  return asArray(payload, ['applications', 'pairs', 'cpAccounts', 'items', 'data']).map((c, idx) => ({
    id: str(c, ['id', 'cpId'], `CP-${idx + 1}`),
    partnerA: str(c, ['partnerA', 'userAName', 'fromUserName', 'applicantName'], 'Partner A'),
    partnerB: str(c, ['partnerB', 'userBName', 'toUserName', 'targetName'], 'Partner B'),
    cpLevel: num(c, ['cpLevel', 'level'], 1),
    affinityPoints: num(c, ['affinityPoints', 'points'], 0),
    rewardEarnedCoins: num(c, ['rewardEarnedCoins', 'rewards'], 0),
    status: (str(c, ['status'], 'Pending Approval') as CpAccountRecord['status']),
    startedAt: str(c, ['createdAt', 'startedAt', 'submittedAt'], '—'),
    tierName: str(c, ['tierName', 'tier'], 'CP Pair'),
  }));
}

export function adaptNotifications(payload: unknown): NotificationRecord[] {
  return asArray(payload, ['notifications', 'items', 'data']).map((n, idx) => ({
    id: str(n, ['id'], `NT-${idx + 1}`),
    title: str(n, ['title', 'subject'], 'Notification'),
    message: str(n, ['message', 'body'], ''),
    channel: (str(n, ['channel', 'type'], 'Push') as NotificationRecord['channel']),
    targetAudience: (str(n, ['targetAudience', 'audience'], 'All Users') as NotificationRecord['targetAudience']),
    targetDetail: str(n, ['targetDetail', 'target'], 'All'),
    sentAt: str(n, ['sentAt', 'createdAt'], '—'),
    recipientsCount: num(n, ['recipientsCount', 'count'], 0),
    status: (str(n, ['status'], 'Sent') as NotificationRecord['status']),
  }));
}

export function adaptReports(payload: unknown): SupportTicketRecord[] {
  return asArray(payload, ['reports', 'tickets', 'items', 'data']).map((r, idx) => ({
    id: str(r, ['id', 'reportId'], `RP-${idx + 1}`),
    userName: str(r, ['reporterName', 'userName', 'displayName'], 'Reporter'),
    userId: str(r, ['reporterId', 'userId'], '—'),
    category: (str(r, ['category', 'type'], 'Report') as SupportTicketRecord['category']),
    subject: str(r, ['reason', 'subject', 'title'], 'Moderation Report'),
    priority: (str(r, ['priority'], 'Normal') as SupportTicketRecord['priority']),
    status: (str(r, ['status'], 'Open') as SupportTicketRecord['status']),
    assignedTo: str(r, ['assignedTo'], 'Unassigned'),
    createdAt: str(r, ['createdAt', 'timestamp'], '—'),
    lastMessage: str(r, ['details', 'message', 'note'], ''),
  }));
}

export function adaptAuditLogs(payload: unknown): AuditLogRecord[] {
  return asArray(payload, ['logs', 'audit', 'items', 'data']).map((l, idx) => ({
    id: str(l, ['id'], `AUD-${idx + 1}`),
    actor: str(l, ['actor', 'adminEmail', 'adminName', 'by'], 'Admin'),
    role: (str(l, ['role'], 'Super Admin') as AuditLogRecord['role']),
    module: str(l, ['module', 'resource'], 'System'),
    action: str(l, ['action', 'event', 'type'], 'Event'),
    target: str(l, ['target', 'targetId', 'entityId'], '—'),
    timestamp: str(l, ['timestamp', 'createdAt'], '—'),
    severity: (str(l, ['severity', 'level'], 'Info') as AuditLogRecord['severity']),
  }));
}

export function adaptSettingsPatch(payload: unknown): Record<string, unknown> {
  if (!payload || typeof payload !== 'object') return {};
  const obj = payload as Record<string, unknown>;
  const nested =
    obj.settings && typeof obj.settings === 'object'
      ? (obj.settings as Record<string, unknown>)
      : obj;
  return nested;
}

