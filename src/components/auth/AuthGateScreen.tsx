import React, { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Crown,
  Loader2,
  Lock,
  LogOut,
  RefreshCw,
  Server,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatFirebaseAuthError } from '../../services/firebaseClient';
import { FieldLabel } from '../ui/Primitives';
import { GoogleSignInButton } from './GoogleSignInButton';

export const AuthGateScreen: React.FC = () => {
  const {
    authorizedEmail,
    backendUrl,
    firebaseConfig,
    firebaseUser,
    authStatus,
    authError,
    health,
    healthLoading,
    healthError,
    healthCheckedAt,
    checkHealth,
    loginWithEmail,
    loginWithGoogle,
    verifyOwnerAccess,
    logout,
  } = useAuth();

  const [email, setEmail] = useState(authorizedEmail);
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLocalError(null);
    setSubmitting(true);
    try {
      await loginWithEmail(email, password);
      setPassword('');
    } catch (err) {
      setLocalError(formatFirebaseAuthError(err).message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setLocalError(null);
    setGoogleSubmitting(true);
    try {
      await loginWithGoogle();
    } catch (err) {
      setLocalError(formatFirebaseAuthError(err).message);
    } finally {
      setGoogleSubmitting(false);
    }
  };

  return (
    <div
      className="min-h-screen w-full flex flex-col items-center justify-center px-4 py-10"
      style={{
        background: `radial-gradient(ellipse 80% 420px at 50% -100px, color-mix(in srgb, var(--sp-grad-from) 50%, transparent), transparent 72%), var(--sp-bg)`,
      }}
    >
      <div className="w-full max-w-md space-y-5">
        <div className="text-center space-y-2">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-[var(--sp-primary)] to-[var(--sp-secondary)] border border-white/15 flex items-center justify-center mx-auto shadow-xl">
            <Crown className="w-6 h-6 text-[var(--sp-accent)]" />
          </div>
          <h1 className="font-display text-2xl font-bold tracking-wide text-[var(--sp-text)]">
            SUNOPARTY SUPER ADMIN
          </h1>
          <p className="text-xs text-[var(--sp-muted)] max-w-xs mx-auto">
            Production control panel. Sign in with your authorized Firebase account to verify access via the Railway backend.
          </p>
        </div>

        <div className="sp-card rounded-2xl p-6 space-y-5 shadow-2xl border border-[var(--sp-border)]">
          {!firebaseConfig.configured ? (
            <div className="p-4 rounded-xl bg-amber-950/30 border border-amber-700/50 text-xs text-amber-200 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-amber-300">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Firebase Web Config Missing</span>
              </div>
              <p className="leading-relaxed">
                Configure these public client environment variables in your host (Netlify / Vite) before signing in:
              </p>
              <div className="font-mono-tabular text-[11px] text-amber-100 space-y-0.5">
                {firebaseConfig.missingKeys.map((k) => (
                  <div key={k}>• {k}</div>
                ))}
              </div>
            </div>
          ) : authStatus === 'verifying' ? (
            <div className="py-6 text-center space-y-3">
              <Loader2 className="w-7 h-7 animate-spin text-[var(--sp-accent)] mx-auto" />
              <div className="text-sm font-medium text-[var(--sp-text)]">
                Verifying Super Admin Access...
              </div>
              <p className="text-xs text-[var(--sp-muted)]">
                Checking Firebase ID token against <span className="font-mono-tabular">GET /api/admin/me</span>
              </p>
            </div>
          ) : (
            <>
              {(localError || authError) && (
                <div className="p-3.5 rounded-xl bg-rose-950/40 border border-rose-700/50 text-xs text-rose-200 flex items-start gap-2.5">
                  <Lock className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span className="leading-relaxed">{localError || authError}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <FieldLabel label="Super Admin Email" />
                  <input
                    type="email"
                    required
                    autoComplete="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="sp-input w-full rounded-lg px-3.5 py-2.5 text-sm"
                    placeholder={authorizedEmail}
                  />
                </div>

                <div>
                  <FieldLabel label="Password" />
                  <input
                    type="password"
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="sp-input w-full rounded-lg px-3.5 py-2.5 text-sm"
                    placeholder="Enter your Firebase password"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting || googleSubmitting}
                  className="sp-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium min-h-[44px] disabled:opacity-60"
                >
                  {submitting ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Authenticating...
                    </>
                  ) : (
                    <>
                      <ShieldCheck className="w-4 h-4" />
                      Sign In to Production Panel
                    </>
                  )}
                </button>
              </form>

              <div className="relative flex items-center gap-3 py-0.5">
                <div className="flex-1 border-t border-[var(--sp-border-subtle)]" />
                <span className="text-[11px] uppercase tracking-wider text-[var(--sp-muted)]">or</span>
                <div className="flex-1 border-t border-[var(--sp-border-subtle)]" />
              </div>

              <GoogleSignInButton
                onClick={() => void handleGoogleSignIn()}
                disabled={submitting}
                loading={googleSubmitting}
              />

              {firebaseUser && (
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-[var(--sp-border-subtle)] text-xs">
                  <button
                    type="button"
                    onClick={() => void verifyOwnerAccess(null, firebaseUser.email)}
                    className="text-[var(--sp-accent)] hover:underline"
                  >
                    Retry /api/admin/me
                  </button>
                  <button
                    type="button"
                    onClick={() => void logout()}
                    className="inline-flex items-center gap-1 text-[var(--sp-muted)] hover:text-rose-400"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                    Sign out ({firebaseUser.email})
                  </button>
                </div>
              )}
            </>
          )}

          <div className="pt-4 border-t border-[var(--sp-border-subtle)] space-y-2.5 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-[var(--sp-muted)] font-medium">
                <Server className="w-3.5 h-3.5" />
                Railway Backend Status
              </span>
              <button
                type="button"
                disabled={healthLoading}
                onClick={() => void checkHealth()}
                className="inline-flex items-center gap-1 text-[var(--sp-accent)] hover:underline disabled:opacity-50"
              >
                <RefreshCw className={`w-3 h-3 ${healthLoading ? 'animate-spin' : ''}`} />
                Refresh
              </button>
            </div>

            <div className="p-3 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)] space-y-1.5">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--sp-muted)]">Health Endpoint</span>
                {healthLoading ? (
                  <span className="text-[var(--sp-muted)]">Checking...</span>
                ) : health?.ok ? (
                  <span className="inline-flex items-center gap-1 text-emerald-400 font-medium">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Online
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-rose-400 font-medium">
                    <XCircle className="w-3.5 h-3.5" />
                    Unreachable
                  </span>
                )}
              </div>
              <div className="font-mono-tabular text-[11px] text-[var(--sp-muted)] break-all">
                {backendUrl}
              </div>
              {firebaseConfig.projectId && (
                <div className="font-mono-tabular text-[11px] text-[var(--sp-muted)] break-all">
                  Firebase Project: {firebaseConfig.projectId}
                </div>
              )}
              {healthError && <div className="text-[11px] text-rose-300">{healthError}</div>}
              {health?.ok && (
                <div className="flex flex-wrap gap-x-3 gap-y-1 text-[11px] text-[var(--sp-muted)] pt-1">
                  <span>Firebase Admin: {health.firebaseAdminReady ? 'Ready' : 'Off'}</span>
                  <span>Owner Config: {health.ownerAdminConfigured ? 'Set' : 'Missing'}</span>
                  <span>Agora: {health.agoraConfigured ? 'Set' : 'Off'}</span>
                </div>
              )}
              {healthCheckedAt && (
                <div className="text-[10px] text-[var(--sp-muted)]/75">
                  Checked {healthCheckedAt}
                </div>
              )}
            </div>
          </div>
        </div>

        <p className="text-center text-[11px] text-[var(--sp-muted)]/80">
          Authorized access restricted to <span className="text-[var(--sp-text)]">{authorizedEmail}</span> and verified server-side.
        </p>
      </div>
    </div>
  );
};
