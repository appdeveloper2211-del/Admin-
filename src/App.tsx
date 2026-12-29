/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { AdminProvider, useAdmin } from './context/AdminContext';
import { AuthGateScreen } from './components/auth/AuthGateScreen';
import { Sidebar } from './components/layout/Sidebar';
import { TopHeader } from './components/layout/TopHeader';
import { QuickSearchModal } from './components/layout/QuickSearchModal';
import { LoginModal } from './components/auth/LoginModal';
import { LiveStatusBanner } from './components/auth/LiveStatusBanner';
import { ToastStack } from './components/ui/Primitives';
import { DashboardPage } from './components/pages/DashboardPage';
import { UsersPage } from './components/pages/UsersPage';
import { LiveStreamsPage } from './components/pages/LiveStreamsPage';
import { PartyRoomsPage } from './components/pages/PartyRoomsPage';
import { PkBattlesPage } from './components/pages/PkBattlesPage';
import { GuestManagementPage } from './components/pages/GuestManagementPage';
import { GiftsPage } from './components/pages/GiftsPage';
import { WalletPage } from './components/pages/WalletPage';
import { VipLevelsPage } from './components/pages/VipLevelsPage';
import { AgenciesPage } from './components/pages/AgenciesPage';
import { CpManagementPage } from './components/pages/CpManagementPage';
import { StorePage } from './components/pages/StorePage';
import { ContentPage } from './components/pages/ContentPage';
import { SupportPage } from './components/pages/SupportPage';
import { NotificationsPage } from './components/pages/NotificationsPage';
import { ThemeCenterPage } from './components/pages/ThemeCenterPage';
import { AppSettingsPage } from './components/pages/AppSettingsPage';
import { DevicesPage } from './components/pages/DevicesPage';
import { SecurityRbacPage } from './components/pages/SecurityRbacPage';
import { SystemHealthPage } from './components/pages/SystemHealthPage';

const AdminShell: React.FC = () => {
  const { authStatus } = useAuth();
  const { activeModule, activeSubTab, setGlobalSearchOpen, toasts, dismissToast } = useAdmin();
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (authStatus !== 'authorized') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setGlobalSearchOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [authStatus, setGlobalSearchOpen]);

  if (authStatus !== 'authorized') {
    return <AuthGateScreen />;
  }

  const renderPage = () => {
    switch (activeModule) {
      case 'dashboard':
        return <DashboardPage />;
      case 'users':
        return <UsersPage />;
      case 'live-streams':
        return <LiveStreamsPage />;
      case 'party-rooms':
        return <PartyRoomsPage />;
      case 'pk-battles':
        return <PkBattlesPage />;
      case 'guests':
        return <GuestManagementPage />;
      case 'gifts':
        return <GiftsPage />;
      case 'wallet':
        return <WalletPage />;
      case 'vip-levels':
        return <VipLevelsPage />;
      case 'agencies':
        return <AgenciesPage />;
      case 'cp':
        return <CpManagementPage />;
      case 'store':
        return <StorePage />;
      case 'content':
        return <ContentPage />;
      case 'support':
        return <SupportPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'themes':
        return <ThemeCenterPage />;
      case 'settings':
        return <AppSettingsPage />;
      case 'devices':
        return <DevicesPage />;
      case 'security':
        return <SecurityRbacPage />;
      case 'system-health':
        return <SystemHealthPage />;
      default:
        return <DashboardPage />;
    }
  };

  return (
    <div
      className="min-h-screen flex relative"
      style={{
        background: `radial-gradient(ellipse 90% 420px at 50% -120px, color-mix(in srgb, var(--sp-grad-from) 42%, transparent), transparent 72%), var(--sp-bg)`,
      }}
    >
      <Sidebar
        collapsed={sidebarCollapsed}
        onToggleCollapse={() => setSidebarCollapsed((c) => !c)}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
      />

      <div className="flex-1 min-w-0 flex flex-col">
        <TopHeader onOpenMobileMenu={() => setMobileMenuOpen(true)} />

        <main className="flex-1 w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
          <LiveStatusBanner />
          <div key={`${activeModule}-${activeSubTab ?? 'root'}`}>{renderPage()}</div>
        </main>
      </div>

      <QuickSearchModal />
      <LoginModal />
      <ToastStack toasts={toasts} onDismiss={dismissToast} />
    </div>
  );
};

export default function App() {
  return (
    <AuthProvider>
      <AdminProvider>
        <AdminShell />
      </AdminProvider>
    </AuthProvider>
  );
}
