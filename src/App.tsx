import React from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { ErrorBoundary } from './components/ErrorBoundary';
import { AppShell } from './components/AppShell';
import { LandingPage } from './pages/LandingPage';
import { CampusFeedPage } from './pages/CampusFeedPage';
import { ReportItemPage } from './pages/ReportItemPage';
import { ItemDetailPage } from './pages/ItemDetailPage';
import { MyReportsPage } from './pages/MyReportsPage';
import { ProfilePage } from './pages/ProfilePage';
import { StaffClaimsQueuePage } from './pages/StaffClaimsQueuePage';
import { StaffCustodyListPage } from './pages/StaffCustodyListPage';
import { StaffWalkInPage } from './pages/StaffWalkInPage';
import { AdminDashboardPage } from './pages/AdminDashboardPage';
import { AdminSeedPage } from './pages/AdminSeedPage';

function CampusFindRouter() {
  const { user, authReady, route } = useApp();

  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#f8f9ff] flex items-center justify-center p-6">
        <div className="glass-card rounded-xl px-8 py-6 text-center space-y-2">
          <p className="font-display text-lg font-bold text-[#3525cd]">CampusFind</p>
          <p className="text-xs text-[#464555]">Loading Kolej Universiti Harapan portal...</p>
        </div>
      </div>
    );
  }

  if (!user || route === 'landing') {
    return <LandingPage />;
  }

  const isStaff = user.role === 'security' || user.role === 'admin';

  const renderPage = () => {
    switch (route) {
      case 'feed':
        return <CampusFeedPage />;
      case 'report':
        return <ReportItemPage />;
      case 'item-detail':
        return <ItemDetailPage />;
      case 'my-reports':
        return <MyReportsPage />;
      case 'profile':
        return <ProfilePage />;
      case 'staff-claims':
        return isStaff ? <StaffClaimsQueuePage /> : <CampusFeedPage />;
      case 'staff-custody':
        return isStaff ? <StaffCustodyListPage /> : <CampusFeedPage />;
      case 'staff-walkin':
        return isStaff ? <StaffWalkInPage /> : <CampusFeedPage />;
      case 'admin-dashboard':
        return isStaff ? <AdminDashboardPage /> : <CampusFeedPage />;
      case 'admin-seed':
        return isStaff ? <AdminSeedPage /> : <CampusFeedPage />;
      default:
        return <CampusFeedPage />;
    }
  };

  return <AppShell>{renderPage()}</AppShell>;
}

export default function App() {
  return (
    <ErrorBoundary>
      <AppProvider>
        <CampusFindRouter />
      </AppProvider>
    </ErrorBoundary>
  );
}
