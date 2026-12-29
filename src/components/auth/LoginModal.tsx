import React, { useState } from 'react';
import { AlertTriangle, Crown, Loader2, LogOut, ShieldCheck } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { formatFirebaseAuthError } from '../../services/firebaseClient';
import { FieldLabel, Modal } from '../ui/Primitives';
import { GoogleSignInButton } from './GoogleSignInButton';

export const LoginModal: React.FC = () => {
  const {
    loginModalOpen,
    setLoginModalOpen,
    authorizedEmail,
    firebaseConfig,
    firebaseUser,
    authStatus,
    authError,
    backendUrl,
    adminMe,
    loginWithEmail,
    loginWithGoogle,
    logout,
  } = useAuth();

  const [email, setEmail] = useState(authorizedEmail);
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [googleSubmitting, setGoogleSubmitting] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleEmailSubmit = async (e: React.FormEvent) => {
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
    <Modal
      open={loginModalOpen}
      onClose={() => setLoginModalOpen(false)}
      title="Super Admin Session"
      subtitle="Authenticated via Firebase Email/Password and verified by Railway GET /api/admin/me"
      width="sm"
    >
      <div className="space-y-4">
        <div className="p-3 rounded-lg bg-[var(--sp-bg)] border border-[var(--sp-border-subtle)] text-xs space-y-1">
          <div className="text-[var(--sp-muted)]">Production Backend</div>
          <div className="font-mono-tabular text-[var(--sp-text)] break-all">{backendUrl}</div>
        </div>

        {!firebaseConfig.configured && (
          <div className="p-3.5 rounded-lg bg-amber-950/30 border border-amber-700/50 text-xs text-amber-200 space-y-2">
            <div className="flex items-center gap-2 font-semibold text-amber-300">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>Firebase Web Config Not Set</span>
            </div>
            <p className="leading-relaxed">
              Add these public client environment variables (never Admin SDK secrets) to enable sign-in:
            </p>
            <div className="font-mono-tabular text-[11px] text-amber-100 space-y-0.5">
              {firebaseConfig.missingKeys.map((k) => (
                <div key={k}>• {k}</div>
              ))}
            </div>
          </div>
        )}

        {authStatus === 'authorized' && firebaseUser && (
          <div className="p-4 rounded-lg bg-emerald-950/25 border border-emerald-700/40 space-y-3">
            <div className="flex items-center gap-2 text-emerald-400 text-sm font-semibold">
              <ShieldCheck className="w-4 h-4" />
              <span>Super Admin Access Verified</span>
            </div>
            <div className="text-xs text-[var(--sp-muted)] space-y-1">
              <div>
                Account: <span className="text-[var(--sp-text)]">{firebaseUser.email}</span>
              </div>
              <div>
                Role: <span className="text-[var(--sp-accent)]">{String(adminMe?.role ?? 'Super Admin')}</span>
              </div>
              <div>
                Project: <span className="font-mono-tabular text-[var(--sp-text)]">{firebaseConfig.projectId}</span>
              </div>
            </div>
            <button
              type="button"
              onClick={async () => {
                setLoginModalOpen(false);
                await logout();
              }}
              className="sp-btn-ghost w-full inline-flex items-center justify-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-rose-400"
            >
              <LogOut className="w-3.5 h-3.5" />
              Sign Out
            </button>
          </div>
        )}

        {firebaseConfig.configured && authStatus !== 'authorized' && (
          <>
            {(localError || authError) && (
              <div className="p-3 rounded-lg bg-rose-950/35 border border-rose-700/50 text-xs text-rose-300">
                {localError || authError}
              </div>
            )}

            <form onSubmit={handleEmailSubmit} className="space-y-3.5">
              <div>
                <FieldLabel label="Admin Email" />
                <input
                  type="email"
                  required
                  autoComplete="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm"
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
                  className="sp-input w-full rounded-lg px-3 py-2 text-sm"
                  placeholder="Enter Firebase account password"
                />
              </div>
              <button
                type="submit"
                disabled={submitting || googleSubmitting || authStatus === 'verifying'}
                className="sp-btn-primary w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium min-h-[42px] disabled:opacity-60"
              >
                {submitting || authStatus === 'verifying' ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying Access...
                  </>
                ) : (
                  <>
                    <Crown className="w-4 h-4" />
                    Sign In &amp; Verify Admin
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
              disabled={submitting || authStatus === 'verifying'}
              loading={googleSubmitting}
            />
          </>
        )}
      </div>
    </Modal>
  );
};
