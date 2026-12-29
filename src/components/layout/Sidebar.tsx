import React, { useState } from 'react';
import {
  Activity,
  Bell,
  Building2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Crown,
  Film,
  Flame,
  Gift,
  HeartHandshake,
  LayoutDashboard,
  Mic2,
  Palette,
  Radio,
  Settings,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Swords,
  UserCheck,
  Users,
  Wallet,
  X,
} from 'lucide-react';
import { useAdmin } from '../../context/AdminContext';
import type { ModuleId } from '../../types/admin';

export interface NavItem {
  id: ModuleId;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  gold?: boolean;
  subItems?: { label: string; subTab: string }[];
}

export interface NavGroup {
  title: string;
  items: NavItem[];
}

export const NAV_GROUPS: NavGroup[] = [
  {
    title: 'Overview',
    items: [
      { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    ],
  },
  {
    title: 'People & Broadcast',
    items: [
      {
        id: 'users',
        label: 'User Management',
        icon: Users,
        subItems: [
          { label: 'All Users', subTab: 'all' },
          { label: 'Blue Verified', subTab: 'verified' },
          { label: 'VIP Members', subTab: 'vip' },
          { label: 'Restricted', subTab: 'restricted' },
        ],
      },
      {
        id: 'live-streams',
        label: 'Live Streams',
        icon: Radio,
        subItems: [
          { label: 'Active Streams', subTab: 'active' },
          { label: 'Reports & Alerts', subTab: 'reports' },
          { label: 'Live Settings', subTab: 'settings' },
        ],
      },
      {
        id: 'party-rooms',
        label: 'Party Rooms',
        icon: Mic2,
        subItems: [
          { label: 'All Rooms', subTab: 'all' },
          { label: 'Seat Manager', subTab: 'seats' },
          { label: 'Restrictions', subTab: 'restricted' },
        ],
      },
      {
        id: 'pk-battles',
        label: 'PK Battles',
        icon: Swords,
        subItems: [
          { label: 'Active Battles', subTab: 'active' },
          { label: 'Battle History', subTab: 'history' },
          { label: 'PK Configuration', subTab: 'settings' },
        ],
      },
      {
        id: 'guests',
        label: 'Guest Management',
        icon: UserCheck,
        subItems: [
          { label: 'Active Guests', subTab: 'active' },
          { label: 'Requests & Invites', subTab: 'requests' },
          { label: 'Seat Capacity', subTab: 'settings' },
        ],
      },
    ],
  },
  {
    title: 'Economy & Growth',
    items: [
      {
        id: 'gifts',
        label: 'Gift Management',
        icon: Gift,
        subItems: [
          { label: 'Gift Catalogue', subTab: 'catalogue' },
          { label: 'Gift Ranking', subTab: 'ranking' },
        ],
      },
      {
        id: 'wallet',
        label: 'Coins & Wallet',
        icon: Wallet,
        subItems: [
          { label: 'Transactions', subTab: 'transactions' },
          { label: 'Coin Packages', subTab: 'packages' },
          { label: 'Manual Adjustment', subTab: 'adjust' },
          { label: 'Refunds', subTab: 'refunds' },
        ],
      },
      {
        id: 'vip-levels',
        label: 'VIP & Levels',
        icon: Crown,
        gold: true,
        subItems: [
          { label: 'VIP Levels', subTab: 'vip' },
          { label: 'User Levels & XP', subTab: 'levels' },
        ],
      },
      {
        id: 'agencies',
        label: 'Agencies',
        icon: Building2,
        subItems: [
          { label: 'All Agencies', subTab: 'all' },
          { label: 'Applications', subTab: 'pending' },
          { label: 'Rankings', subTab: 'rankings' },
        ],
      },
      {
        id: 'cp',
        label: 'CP Management',
        icon: HeartHandshake,
        gold: true,
        subItems: [
          { label: 'CP Partners', subTab: 'active' },
          { label: 'CP Applications', subTab: 'pending' },
          { label: 'Levels & Rewards', subTab: 'settings' },
        ],
      },
      {
        id: 'store',
        label: 'Store Management',
        icon: ShoppingBag,
      },
    ],
  },
  {
    title: 'Content & Trust',
    items: [
      { id: 'content', label: 'Content & Reels', icon: Film },
      { id: 'support', label: 'Moderators & Support', icon: Flame },
      { id: 'notifications', label: 'Notifications', icon: Bell },
    ],
  },
  {
    title: 'Customization & System',
    items: [
      { id: 'themes', label: 'Theme Center', icon: Palette, gold: true },
      { id: 'settings', label: 'App Settings', icon: Settings },
      { id: 'devices', label: 'Device Management', icon: Smartphone },
      { id: 'security', label: 'Security & RBAC', icon: ShieldCheck },
      { id: 'system-health', label: 'System & Integrations', icon: Activity },
    ],
  },
];

export const Sidebar: React.FC<{
  collapsed: boolean;
  onToggleCollapse: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}> = ({ collapsed, onToggleCollapse, mobileOpen, onCloseMobile }) => {
  const { activeModule, activeSubTab, navigate } = useAdmin();
  const [expanded, setExpanded] = useState<Record<string, boolean>>({
    users: true,
  });

  const handleItemClick = (item: NavItem) => {
    if (item.subItems && !collapsed) {
      setExpanded((prev) => ({ ...prev, [item.id]: !prev[item.id] }));
    }
    navigate(item.id, item.subItems?.[0]?.subTab ?? null);
    onCloseMobile();
  };

  const renderContent = (isMobile: boolean) => {
    const isNarrow = collapsed && !isMobile;
    return (
      <div className="flex flex-col h-full">
        <div className="h-16 px-4 flex items-center justify-between border-b border-[var(--sp-border-subtle)] shrink-0">
          <button
            type="button"
            onClick={() => {
              navigate('dashboard');
              onCloseMobile();
            }}
            className="flex items-center gap-2.5 min-w-0 text-left"
          >
            <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[var(--sp-primary)] to-[var(--sp-secondary)] flex items-center justify-center shrink-0 shadow-lg border border-white/15">
              <Crown className="w-4 h-4 text-[var(--sp-accent)]" />
            </div>
            {!isNarrow && (
              <div className="min-w-0">
                <div className="font-display font-bold text-sm tracking-wide text-[var(--sp-text)] whitespace-nowrap truncate">
                  SUNOPARTY
                </div>
                <div className="text-[10px] font-medium tracking-wider text-[var(--sp-accent)] whitespace-nowrap">
                  SUPER ADMIN
                </div>
              </div>
            )}
          </button>

          {isMobile ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="p-2 rounded-lg text-[var(--sp-muted)] hover:text-[var(--sp-text)]"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
              className="p-1.5 rounded-lg text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-white/5 transition-colors shrink-0"
            >
              {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          )}
        </div>

        <nav
          aria-label="Main admin navigation"
          className="flex-1 overflow-y-auto sp-scrollbar px-2.5 py-4 space-y-5"
        >
          {NAV_GROUPS.map((group) => (
            <div key={group.title}>
              {!isNarrow && (
                <p className="px-2.5 mb-2 text-[11px] font-medium text-[var(--sp-muted)]/75 tracking-wide">
                  {group.title}
                </p>
              )}
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const isActive = activeModule === item.id;
                  const isOpen = expanded[item.id] || isActive;
                  return (
                    <div key={item.id}>
                      <button
                        type="button"
                        onClick={() => handleItemClick(item)}
                        title={isNarrow ? item.label : undefined}
                        className={`w-full flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-all min-h-[40px] ${
                          isActive
                            ? 'sp-nav-active'
                            : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)] hover:bg-white/[0.04] border border-transparent'
                        } ${isNarrow ? 'justify-center' : ''}`}
                      >
                        <Icon
                          className={`w-4 h-4 shrink-0 ${
                            isActive
                              ? 'text-[var(--sp-accent)]'
                              : item.gold
                              ? 'text-[var(--sp-accent)]/85'
                              : ''
                          }`}
                        />
                        {!isNarrow && (
                          <>
                            <span className="truncate flex-1 text-left whitespace-nowrap">
                              {item.label}
                            </span>
                            {item.subItems && (
                              <ChevronDown
                                className={`w-3.5 h-3.5 shrink-0 transition-transform ${
                                  isOpen ? 'rotate-180' : ''
                                }`}
                              />
                            )}
                          </>
                        )}
                      </button>

                      {!isNarrow && item.subItems && isOpen && (
                        <div className="mt-1 ml-6 pl-2.5 border-l border-[var(--sp-border-subtle)] space-y-0.5">
                          {item.subItems.map((sub) => {
                            const subActive = isActive && activeSubTab === sub.subTab;
                            return (
                              <button
                                key={sub.subTab}
                                type="button"
                                onClick={() => {
                                  navigate(item.id, sub.subTab);
                                  onCloseMobile();
                                }}
                                className={`w-full text-left px-2.5 py-1.5 rounded-md text-xs transition-colors whitespace-nowrap truncate ${
                                  subActive
                                    ? 'text-[var(--sp-text)] font-medium bg-white/[0.06]'
                                    : 'text-[var(--sp-muted)] hover:text-[var(--sp-text)]'
                                }`}
                              >
                                {sub.label}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        {!isNarrow && (
          <div className="px-4 py-3 border-t border-[var(--sp-border-subtle)] shrink-0">
            <p className="text-[11px] font-medium text-[var(--sp-accent)]">Phase 1 · Design Demo</p>
            <p className="text-[11px] text-[var(--sp-muted)] mt-0.5 leading-snug">
              Local sample data. No live Firebase or Railway connection.
            </p>
          </div>
        )}
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:flex flex-col shrink-0 h-screen sticky top-0 border-r border-[var(--sp-border)] transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[260px]'
        }`}
        style={{ backgroundColor: 'var(--sp-nav-bg)' }}
      >
        {renderContent(false)}
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-black/75 backdrop-blur-sm" onClick={onCloseMobile} />
          <aside
            className="relative z-10 w-[272px] max-w-[85vw] h-full border-r border-[var(--sp-border)] shadow-2xl"
            style={{ backgroundColor: 'var(--sp-nav-bg)' }}
          >
            {renderContent(true)}
          </aside>
        </div>
      )}
    </>
  );
};
