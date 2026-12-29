import React from 'react';
import { Loader2 } from 'lucide-react';

interface GoogleSignInButtonProps {
  onClick: () => void;
  disabled?: boolean;
  loading?: boolean;
}

export const GoogleSignInButton: React.FC<GoogleSignInButtonProps> = ({
  onClick,
  disabled = false,
  loading = false,
}) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled || loading}
    className="w-full inline-flex items-center justify-center gap-3 px-4 py-2.5 rounded-lg text-sm font-medium min-h-[44px] bg-white/[0.04] hover:bg-white/[0.08] text-[var(--sp-text)] border border-[var(--sp-border)] hover:border-[var(--sp-accent)]/60 transition-all shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
  >
    {loading ? (
      <>
        <Loader2 className="w-4 h-4 animate-spin text-[var(--sp-accent)] shrink-0" />
        <span>Connecting Google...</span>
      </>
    ) : (
      <>
        <svg className="w-4 h-4 shrink-0" viewBox="0 0 24 24" aria-hidden="true">
          <path
            fill="#4285F4"
            d="M23.52 12.27c0-.85-.08-1.68-.22-2.48H12v4.69h6.46a5.52 5.52 0 0 1-2.4 3.62v3h3.88c2.27-2.09 3.58-5.17 3.58-8.83Z"
          />
          <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3c-1.08.72-2.45 1.15-4.06 1.15-3.12 0-5.77-2.11-6.72-4.95H1.27v3.1A12 12 0 0 0 12 24Z"
          />
          <path
            fill="#FBBC05"
            d="M5.28 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.27a12 12 0 0 0 0 10.8l4.01-3.1Z"
          />
          <path
            fill="#EA4335"
            d="M12 4.75c1.76 0 3.34.61 4.58 1.8l3.44-3.44C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.27 6.6l4.01 3.1C6.23 6.86 8.88 4.75 12 4.75Z"
          />
        </svg>
        <span>Continue with Google</span>
      </>
    )}
  </button>
);
