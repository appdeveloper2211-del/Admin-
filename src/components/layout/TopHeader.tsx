import React from 'react';
import { Menu, Palette, Search, ShieldCheck } from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import { useAuth } from '../../context/AuthContext';
import { NAV_GROUPS } from './Sidebar';
import { AvatarImage } from '../ui/Primitives';

export const TopHeader: React.FC<{
  onOpenMobileMenu: () => void;
}> = ({ onOpenMobileMenu }) => {
  const { activeModule, navigate, setGlobalSearchOpen } = useAdmin();
  const { firebaseUser, adminMe, setLoginModalOpen } = useAuth();

  const currentItem = NAV_GROUPS.flatMap((g) => g.items).find((i) => i.id === activeModule);

  const authLabel = String(
    adminMe?.name ?? adminMe?.displayName ?? firebaseUser?.displayName ?? firebaseUser?.email ?? 'Super Admin'
  );
  const authSub = String(adminMe?.role ?? 'Super Admin');

  return (
    <header
      className="sticky top-0 z-30 h-16 px-4 sm:px-6 flex items-center justify-between gap-4 border-b border-[var(--sp-border)] backdrop-blur-md"
      style={{ backgroundColor: 'color-mix(in srgb, var(--sp-bg) 86%, transparent)' }}
    >
      <div className="flex items-center gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden p-2 rounded-lg text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-white/5 shrink-0 min-h-[40px] min-w-[40px] flex items-center justify-center"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-sm min-w-0">
          <span className="hidden sm:inline text-[var(--sp-muted)] whitespace-nowrap">
            SUNOPARTY
          </span>
          <span className="hidden sm:inline text-[var(--sp-border)]" aria-hidden="true">
            /
          </span>
          <span className="font-medium text-[var(--sp-text)] truncate whitespace-nowrap">
            {currentItem?.label ?? 'Dashboard'}
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
        <button
          type="button"
          onClick={() => setGlobalSearchOpen(true)}
          className="sp-btn-ghost inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-[var(--sp-muted)] hover:text-[var(--sp-text)] min-h-[38px] whitespace-nowrap shrink-0"
        >
          <Search className="w-3.5 h-3.5" />
          <span className="hidden lg:inline">Quick Jump</span>
        </button>

        <button
          type="button"
          onClick={() => navigate('themes')}
          className="sp-btn-ghost hidden sm:inline-flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium text-[var(--sp-accent)] min-h-[38px] whitespace-nowrap shrink-0"
        >
          <Palette className="w-3.5 h-3.5" />
          <span className="hidden xl:inline">Themes</span>
        </button>

        <button
          type="button"
          onClick={() => setLoginModalOpen(true)}
          className="flex items-center gap-2.5 pl-1 pr-2 py-1 rounded-lg hover:bg-white/5 transition-colors shrink-0"
          title="Super Admin Session"
        >
          <AvatarImage
            src={firebaseUser?.photoURL ?? ''}
            name={authLabel}
            size="sm"
            goldRing
          />
          <div className="hidden md:block text-left leading-tight">
            <div className="text-xs font-medium text-[var(--sp-text)] whitespace-nowrap flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-emerald-400 shrink-0" />
              <span className="max-w-[140px] truncate">{authLabel}</span>
            </div>
            <div className="text-[11px] text-[var(--sp-accent)] whitespace-nowrap">
              {authSub}
            </div>
          </div>
        </button>
      </div>
    </header>
  );
};
