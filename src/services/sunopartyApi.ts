/**
 * SUNOPARTY SUPER ADMIN — RAILWAY BACKEND API CLIENT (PHASE 2)
 *
 * Security rules:
 *  - Only reads VITE_BACKEND_URL (no service account keys, Admin SDK secrets, or passwords).
 *  - Every protected admin request requires a live Firebase Auth ID token sent as
 *    `Authorization: Bearer <token>`.
 *  - Never fakes success responses or silently falls back to demo data on API failure.
 *  - Only calls endpoints verified directly against the Railway backend; unverified
 *    routes are explicitly marked as 'pending' in ENDPOINT_REGISTRY instead of guessing.
 */

const DEFAULT_VERIFIED_BACKEND_URL = 'https://vidmate-production-f0bab62b.up.railway.app';

export function getBackendBaseUrl(): string {
  const raw = (import.meta.env.VITE_BACKEND_URL as string | undefined)?.trim();
  const base = raw || DEFAULT_VERIFIED_BACKEND_URL;
  return base.replace(/\/+$/, '');
}

export interface ApiResult<T> {
  ok: boolean;
  status: number;
  data: T | null;
  error: string | null;
  url: string;
}

export interface HealthResponse {
  ok: boolean;
  appName?: string;
  shortName?: string;
  adminBrand?: string;
  service?: string;
  timestamp?: string;
  firebaseAdminReady?: boolean;
  firebaseAdminCredentialSource?: string;
  firebaseInitWarning?: string | null;
  ownerAdminConfigured?: boolean;
  agoraConfigured?: boolean;
  persistenceConfigured?: boolean;
  uptimeSeconds?: number;
  nodeVersion?: string;
  appSettingsVersion?: string;
  capabilities?: string[];
}

export interface AdminMeResponse {
  ok?: boolean;
  uid?: string;
  email?: string;
  name?: string;
  displayName?: string;
  role?: string;
  isOwner?: boolean;
  isAdmin?: boolean;
  isSuperAdmin?: boolean;
  permissions?: string[];
  admin?: Record<string, unknown>;
  user?: Record<string, unknown>;
  [key: string]: unknown;
}

export type EndpointStatus = 'verified-public' | 'verified-protected' | 'pending-schema';

export interface EndpointMappingItem {
  module: string;
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE' | 'TBD';
  path: string;
  auth: 'Public' | 'Bearer Token';
  status: EndpointStatus;
  notes: string;
}

/**
 * Verified directly via read-only HTTP checks against
 * https://vidmate-production-f0bab62b.up.railway.app (2026-12-29).
 * Unverified endpoints are marked 'pending-schema' instead of inventing paths.
 */
export const ENDPOINT_REGISTRY: EndpointMappingItem[] = [
  { module: 'System Health', method: 'GET', path: '/api/health', auth: 'Public', status: 'verified-public', notes: 'Returns 200 with ok, firebaseAdminReady, ownerAdminConfigured, agoraConfigured, capabilities.' },
  { module: 'Auth / Owner Check', method: 'GET', path: '/api/admin/me', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. Verifies authenticated Super Admin / Owner access.' },
  { module: 'Dashboard', method: 'GET', path: '/api/admin/dashboard', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. Supplies live platform KPIs.' },
  { module: 'User Management', method: 'GET', path: '/api/admin/users', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. Lists registered user accounts.' },
  { module: 'User Detail', method: 'GET', path: '/api/admin/users/:id', auth: 'Bearer Token', status: 'verified-protected', notes: 'Verified single-user auth route (matches :id). Use for user profile lookup.' },
  { module: 'Gifts (Admin)', method: 'GET', path: '/api/admin/gifts', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. Admin gift catalogue.' },
  { module: 'Gifts (Public)', method: 'GET', path: '/api/gifts', auth: 'Public', status: 'verified-public', notes: 'Returns 200 with live gifts array (id, name, price, art, category, enabled).' },
  { module: 'Rooms (Admin)', method: 'GET', path: '/api/admin/rooms', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. Live & party rooms oversight.' },
  { module: 'Rooms (Public)', method: 'GET', path: '/api/rooms', auth: 'Public', status: 'verified-public', notes: 'Returns 200 with { rooms, closedIds }.' },
  { module: 'Videos (Public)', method: 'GET', path: '/api/videos', auth: 'Public', status: 'verified-public', notes: 'Returns 200 with { videos }.' },
  { module: 'Store Management', method: 'GET', path: '/api/admin/store', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. Storefront items & packages.' },
  { module: 'Wallet Transactions', method: 'GET', path: '/api/admin/wallet/transactions', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. Transaction history ledger.' },
  { module: 'GenC / Agencies', method: 'GET', path: '/api/admin/genc/applications', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. GenC agency applications queue.' },
  { module: 'CP Management', method: 'GET', path: '/api/admin/cp/applications', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. CP partnership applications queue.' },
  { module: 'Notifications (Admin)', method: 'GET', path: '/api/admin/notifications', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. Admin notification history.' },
  { module: 'Notifications (User)', method: 'GET', path: '/api/notifications', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. Authenticated user notifications feed.' },
  { module: 'Reports & Support', method: 'GET', path: '/api/admin/reports', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. Moderation reports queue.' },
  { module: 'App Settings', method: 'GET', path: '/api/admin/settings', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. Global app configuration.' },
  { module: 'Audit Logs', method: 'GET', path: '/api/admin/audit', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token. Admin audit trail.' },

  // Verified user write routes (route existence confirmed via HTTP 401; request payload schemas pending server.ts inspection)
  { module: 'User Update (Write)', method: 'PUT', path: '/api/admin/users/:id', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token (confirmed existing route). Exact request JSON schema pending server.ts verification.' },
  { module: 'User Status Moderation (Write)', method: 'POST', path: '/api/admin/users/:id/status', auth: 'Bearer Token', status: 'verified-protected', notes: 'Returns 401 without Bearer token (confirmed existing route). Exact ban/suspend/unban/unsuspend payload schema pending server.ts verification.' },
  { module: 'User Dedicated Sub-Routes', method: 'TBD', path: '/ban, /unban, /suspend, /verify returned 404', auth: 'Bearer Token', status: 'pending-schema', notes: 'Railway does not expose separate /ban, /suspend, or /verify sub-routes; moderation likely flows through /status and PUT /:id.' },
  { module: 'Wallet Adjustments (Write)', method: 'TBD', path: 'Pending server.ts route manifest', auth: 'Bearer Token', status: 'pending-schema', notes: 'Credit/deduct/refund writes blocked until exact path, idempotency, and payload are verified.' },
  { module: 'VIP & Levels', method: 'TBD', path: 'Not found at /api/admin/vip', auth: 'Bearer Token', status: 'pending-schema', notes: 'Verify exact VIP tier & XP routes from Railway server.ts.' },
  { module: 'Gift CRUD (Write)', method: 'TBD', path: 'Pending server.ts route manifest', auth: 'Bearer Token', status: 'pending-schema', notes: 'Create/update/delete gift routes disabled until verified.' },
  { module: 'Store CRUD (Write)', method: 'TBD', path: 'Pending server.ts route manifest', auth: 'Bearer Token', status: 'pending-schema', notes: 'Create/update/delete store item routes disabled until verified.' },
  { module: 'Live & Party Moderation (Write)', method: 'TBD', path: 'Not found at /api/admin/live', auth: 'Bearer Token', status: 'pending-schema', notes: 'Verify exact end-live, warn-host, seat lock/mute, and room restriction routes.' },
  { module: 'PK Settings & Battles', method: 'TBD', path: 'Not found at /api/admin/pk', auth: 'Bearer Token', status: 'pending-schema', notes: 'Verify exact PK battle list, settle, and config routes from Railway server.ts.' },
  { module: 'CP & GenC Actions (Write)', method: 'TBD', path: 'Pending server.ts route manifest', auth: 'Bearer Token', status: 'pending-schema', notes: 'Approve/reject/suspend write routes disabled until exact paths are verified.' },
  { module: 'Themes & Global Settings (Write)', method: 'TBD', path: 'Not found at /api/admin/themes', auth: 'Bearer Token', status: 'pending-schema', notes: 'Verify exact theme publish & settings PUT/PATCH routes from Railway server.ts.' },
];

export async function apiRequest<T>(
  path: string,
  options: {
    method?: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE';
    token?: string | null;
    body?: unknown;
    timeoutMs?: number;
    requireAuth?: boolean;
  } = {}
): Promise<ApiResult<T>> {
  const baseUrl = getBackendBaseUrl();
  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  const url = `${baseUrl}${normalizedPath}`;
  const method = options.method ?? 'GET';

  if (options.requireAuth && !options.token) {
    return {
      ok: false,
      status: 401,
      data: null,
      error: 'Authentication required: sign in with Firebase to obtain a Bearer ID token.',
      url,
    };
  }

  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (options.token) {
    headers.Authorization = `Bearer ${options.token}`;
  }

  if (options.body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  const controller = new AbortController();
  const timer = window.setTimeout(() => controller.abort(), options.timeoutMs ?? 12000);

  try {
    const res = await fetch(url, {
      method,
      headers,
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined,
      signal: controller.signal,
    });

    const contentType = res.headers.get('content-type') || '';
    const payload = contentType.includes('application/json')
      ? ((await res.json()) as unknown)
      : await res.text();

    if (!res.ok) {
      const serverMsg =
        payload && typeof payload === 'object' && 'error' in payload
          ? String((payload as { error: unknown }).error)
          : payload && typeof payload === 'object' && 'message' in payload
          ? String((payload as { message: unknown }).message)
          : typeof payload === 'string' && payload.trim()
          ? payload.slice(0, 200)
          : `Request failed with HTTP ${res.status}`;
      return {
        ok: false,
        status: res.status,
        data: null,
        error: serverMsg,
        url,
      };
    }

    return {
      ok: true,
      status: res.status,
      data: payload as T,
      error: null,
      url,
    };
  } catch (err) {
    const message =
      err instanceof DOMException && err.name === 'AbortError'
        ? 'Request timed out contacting Railway backend.'
        : err instanceof Error
        ? `Network or CORS error: ${err.message}`
        : 'Unexpected network error.';
    return {
      ok: false,
      status: 0,
      data: null,
      error: message,
      url,
    };
  } finally {
    window.clearTimeout(timer);
  }
}

export const sunopartyApi = {
  // Public verified endpoints
  getHealth: () => apiRequest<HealthResponse>('/api/health'),
  getPublicGifts: () => apiRequest<{ gifts: Record<string, unknown>[] }>('/api/gifts'),
  getPublicRooms: () => apiRequest<{ rooms: Record<string, unknown>[]; closedIds?: string[] }>('/api/rooms'),
  getPublicVideos: () => apiRequest<{ videos: Record<string, unknown>[] }>('/api/videos'),

  // Protected verified admin endpoints (Bearer Firebase ID token required)
  getAdminMe: (token: string | null) =>
    apiRequest<AdminMeResponse>('/api/admin/me', { token, requireAuth: true }),
  getDashboard: (token: string | null) =>
    apiRequest<Record<string, unknown>>('/api/admin/dashboard', { token, requireAuth: true }),
  getUsers: (token: string | null) =>
    apiRequest<Record<string, unknown>>('/api/admin/users', { token, requireAuth: true }),
  getUserById: (userId: string, token: string | null) =>
    apiRequest<Record<string, unknown>>(`/api/admin/users/${encodeURIComponent(userId)}`, {
      token,
      requireAuth: true,
    }),
  /**
   * Verified route paths (HTTP 401 without Bearer token):
   *   - PUT  /api/admin/users/:id
   *   - POST /api/admin/users/:id/status
   * Request body schemas are NOT yet verified from Railway server.ts; do NOT invoke
   * against production users until exact payload fields are confirmed.
   */
  USER_WRITE_SCHEMAS_VERIFIED: false as boolean,
  updateUserById: (userId: string, payload: Record<string, unknown>, token: string | null) =>
    apiRequest<Record<string, unknown>>(`/api/admin/users/${encodeURIComponent(userId)}`, {
      method: 'PUT',
      body: payload,
      token,
      requireAuth: true,
    }),
  updateUserStatus: (userId: string, payload: Record<string, unknown>, token: string | null) =>
    apiRequest<Record<string, unknown>>(`/api/admin/users/${encodeURIComponent(userId)}/status`, {
      method: 'POST',
      body: payload,
      token,
      requireAuth: true,
    }),
  getGifts: (token: string | null) =>
    apiRequest<Record<string, unknown>>('/api/admin/gifts', { token, requireAuth: true }),
  getRooms: (token: string | null) =>
    apiRequest<Record<string, unknown>>('/api/admin/rooms', { token, requireAuth: true }),
  getStore: (token: string | null) =>
    apiRequest<Record<string, unknown>>('/api/admin/store', { token, requireAuth: true }),
  getWalletTransactions: (token: string | null) =>
    apiRequest<Record<string, unknown>>('/api/admin/wallet/transactions', { token, requireAuth: true }),
  getGencApplications: (token: string | null) =>
    apiRequest<Record<string, unknown>>('/api/admin/genc/applications', { token, requireAuth: true }),
  getCpApplications: (token: string | null) =>
    apiRequest<Record<string, unknown>>('/api/admin/cp/applications', { token, requireAuth: true }),
  getNotifications: (token: string | null) =>
    apiRequest<Record<string, unknown>>('/api/admin/notifications', { token, requireAuth: true }),
  getReports: (token: string | null) =>
    apiRequest<Record<string, unknown>>('/api/admin/reports', { token, requireAuth: true }),
  getSettings: (token: string | null) =>
    apiRequest<Record<string, unknown>>('/api/admin/settings', { token, requireAuth: true }),
  getAuditLogs: (token: string | null) =>
    apiRequest<Record<string, unknown>>('/api/admin/audit', { token, requireAuth: true }),
};
