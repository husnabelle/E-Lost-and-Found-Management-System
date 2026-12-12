import React, { useState } from 'react';
import {
  Bell,
  CheckCircle2,
  Compass,
  Database,
  FileCheck2,
  LogOut,
  Menu,
  Package,
  Shield,
  ShieldCheck,
  UserPlus,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { PageRoute } from '../types';
import { IMAGES } from '../data/seedData';

const STAFF_ROUTES: PageRoute[] = [
  'staff-claims',
  'staff-custody',
  'staff-walkin',
  'admin-dashboard',
  'admin-seed',
];

export function AppShell({ children }: { children: React.ReactNode }) {
  const {
    user,
    language,
    toggleLanguage,
    route,
    navigate,
    notifications,
    markAllNotificationsRead,
    logout,
    toast,
    dismissToast,
  } = useApp();

  const t = translations[language];
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isStaffUser = user?.role === 'security' || user?.role === 'admin';
  const isStaffView = STAFF_ROUTES.includes(route);
  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems: { route: PageRoute; label: string }[] = [
    { route: 'feed', label: t.navFeed },
    { route: 'report', label: t.navReport },
    { route: 'my-reports', label: t.navMyReports },
    { route: 'profile', label: t.navProfile },
    ...(isStaffUser ? [{ route: 'staff-claims' as PageRoute, label: t.navStaffPortal }] : []),
  ];

  const staffNavItems: { route: PageRoute; label: string; icon: React.ReactNode }[] = [
    { route: 'staff-claims', label: 'Claims Queue', icon: <FileCheck2 className="w-5 h-5" /> },
    { route: 'staff-custody', label: 'Custody List', icon: <Package className="w-5 h-5" /> },
    { route: 'staff-walkin', label: 'Walk-In Registration', icon: <UserPlus className="w-5 h-5" /> },
    ...(user?.role === 'admin' || isStaffUser
      ? [
          { route: 'admin-dashboard' as PageRoute, label: 'Admin Dashboard', icon: <Shield className="w-5 h-5" /> },
          { route: 'admin-seed' as PageRoute, label: 'Demo Data / Seed', icon: <Database className="w-5 h-5" /> },
        ]
      : []),
  ];

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0d1c2e] relative overflow-x-hidden flex flex-col">
      {/* Ambient Glassmorphism Background Orbs */}
      <div className="fixed inset-0 pointer-events-none -z-10 overflow-hidden">
        <div className="absolute -top-32 -left-24 w-96 h-96 rounded-full bg-[#e2dfff]/55 blur-3xl" />
        <div className="absolute top-1/3 -right-24 w-96 h-96 rounded-full bg-[#89f5e7]/40 blur-3xl" />
        <div className="absolute -bottom-32 left-1/3 w-96 h-96 rounded-full bg-[#dce9ff]/60 blur-3xl" />
      </div>

      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-40 w-full glass-header border-b border-white/60 shadow-sm">
        <div className="flex justify-between items-center w-full max-w-7xl mx-auto px-4 sm:px-6 py-3 gap-6">
          {/* Brand Logo */}
          <button
            type="button"
            onClick={() => navigate('feed')}
            className="flex items-center gap-2.5 group whitespace-nowrap shrink-0 cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-[#4f46e5] flex items-center justify-center text-white shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <span className="font-display text-xl font-bold tracking-tight text-[#3525cd]">
              CampusFind
            </span>
          </button>

          {/* Center Navigation Links */}
          <nav aria-label="Primary Navigation" className="hidden md:flex items-center gap-7">
            {navItems.map((item) => {
              const isActive =
                item.route === route ||
                (item.route === 'staff-claims' && isStaffView) ||
                (item.route === 'feed' && route === 'item-detail');
              return (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigate(item.route)}
                  className={`text-sm font-semibold whitespace-nowrap shrink-0 transition-all duration-150 cursor-pointer ${
                    isActive
                      ? 'text-[#3525cd] border-b-2 border-[#3525cd] pb-1'
                      : 'text-[#464555] hover:text-[#3525cd] hover:bg-[#eff4ff] px-2.5 py-1.5 rounded-lg'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          {/* Trailing Actions */}
          <div className="flex items-center gap-3 shrink-0">
            {/* EN | BM Toggle */}
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label="Toggle language"
              className="flex items-center bg-[#eff4ff] border border-[#c7c4d8]/60 rounded-full p-1 text-xs font-semibold transition-all duration-150 cursor-pointer"
            >
              <span
                className={`px-2.5 py-1 rounded-full transition-colors ${
                  language === 'en' ? 'bg-[#4f46e5] text-white' : 'text-[#464555]'
                }`}
              >
                EN
              </span>
              <span
                className={`px-2.5 py-1 rounded-full transition-colors ${
                  language === 'bm' ? 'bg-[#4f46e5] text-white' : 'text-[#464555]'
                }`}
              >
                BM
              </span>
            </button>

            {/* Notifications */}
            <div className="relative">
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  setNotifOpen((o) => !o);
                  setProfileMenuOpen(false);
                }}
                className="relative p-2 rounded-full bg-[#eff4ff]/80 hover:bg-[#e6eeff] text-[#464555] hover:text-[#3525cd] transition-colors cursor-pointer"
              >
                <Bell className="w-5 h-5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#DC2626] text-white text-[11px] font-semibold flex items-center justify-center tabular-nums">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 rounded-xl glass-elevated p-4 z-50 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="font-display text-sm font-bold text-[#0d1c2e]">
                      Notifications
                    </span>
                    <button
                      type="button"
                      onClick={markAllNotificationsRead}
                      className="text-xs font-semibold text-[#3525cd] hover:underline cursor-pointer"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div className="space-y-2 max-h-72 overflow-y-auto">
                    {notifications.map((n) => (
                      <button
                        key={n.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          if (n.targetRoute) {
                            navigate(n.targetRoute, { itemId: n.targetItemId });
                          }
                        }}
                        className={`w-full text-left p-2.5 rounded-lg transition-colors cursor-pointer ${
                          n.read ? 'bg-[#f8f9ff]/60' : 'bg-[#eff4ff] border border-[#c3c0ff]/50'
                        } hover:bg-[#e6eeff]`}
                      >
                        <p className="text-xs font-semibold text-[#0d1c2e]">{n.title}</p>
                        <p className="text-xs text-[#464555] mt-0.5">{n.description}</p>
                        <p className="text-[11px] text-[#777587] mt-1">{n.timestamp}</p>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Avatar Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  setProfileMenuOpen((o) => !o);
                  setNotifOpen(false);
                }}
                aria-label="Account menu"
                className="flex items-center gap-2 rounded-full p-0.5 border border-[#c7c4d8]/70 hover:border-[#3525cd] transition-colors cursor-pointer"
              >
                <img
                  src={user?.avatarUrl || IMAGES.studentAvatar}
                  alt={user?.displayName || 'User avatar'}
                  referrerPolicy="no-referrer"
                  className="w-8 h-8 rounded-full object-cover"
                />
              </button>

              {profileMenuOpen && (
                <div className="absolute right-0 mt-2 w-60 rounded-xl glass-elevated p-3 z-50 space-y-2">
                  <div className="px-2 py-1.5 border-b border-[#c7c4d8]/40">
                    <p className="text-sm font-semibold text-[#0d1c2e] truncate">
                      {user?.displayName}
                    </p>
                    <p className="text-xs text-[#464555] truncate">{user?.email}</p>
                    <p className="text-[11px] font-semibold text-[#3525cd] capitalize mt-0.5">
                      {user?.role} {user?.isDemo ? '· Demo Mode' : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      navigate('profile');
                    }}
                    className="w-full text-left px-2.5 py-2 rounded-lg text-sm text-[#0d1c2e] hover:bg-[#eff4ff] transition-colors cursor-pointer"
                  >
                    Profile &amp; Preferences
                  </button>
                  {isStaffUser && (
                    <button
                      type="button"
                      onClick={() => {
                        setProfileMenuOpen(false);
                        navigate('staff-claims');
                      }}
                      className="w-full text-left px-2.5 py-2 rounded-lg text-sm text-[#3525cd] font-medium hover:bg-[#eff4ff] transition-colors cursor-pointer"
                    >
                      Open Staff Portal
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => {
                      setProfileMenuOpen(false);
                      logout();
                    }}
                    className="w-full flex items-center gap-2 px-2.5 py-2 rounded-lg text-sm text-[#ba1a1a] hover:bg-[#ffdad6]/50 transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              type="button"
              aria-label="Open navigation menu"
              onClick={() => setMobileMenuOpen((v) => !v)}
              className="md:hidden p-2 rounded-lg text-[#464555] hover:bg-[#eff4ff] cursor-pointer"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileMenuOpen && (
          <div className="md:hidden border-t border-[#c7c4d8]/40 bg-white/95 backdrop-blur-xl px-4 py-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.route}
                type="button"
                onClick={() => {
                  navigate(item.route);
                  setMobileMenuOpen(false);
                }}
                className="w-full text-left px-3 py-2.5 rounded-lg text-sm font-semibold text-[#0d1c2e] hover:bg-[#eff4ff]"
              >
                {item.label}
              </button>
            ))}
            {isStaffView && (
              <div className="pt-2 mt-2 border-t border-[#c7c4d8]/40 space-y-1">
                {staffNavItems.map((s) => (
                  <button
                    key={s.route}
                    type="button"
                    onClick={() => {
                      navigate(s.route);
                      setMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm text-[#464555] hover:bg-[#eff4ff]"
                  >
                    {s.icon}
                    <span>{s.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </header>

      {/* Main Workspace Container */}
      {isStaffView ? (
        <div className="flex-1 flex w-full max-w-7xl mx-auto">
          {/* Staff Portal SideNavBar */}
          <aside className="hidden lg:flex flex-col justify-between w-64 shrink-0 bg-white/75 backdrop-blur-xl border border-white/65 shadow-sm rounded-xl my-6 ml-6 p-4 self-start sticky top-20 min-h-[calc(100vh-112px)]">
            <div className="space-y-6">
              <div className="flex items-center gap-3 p-2.5 rounded-xl bg-[#eff4ff] border border-[#c7c4d8]/40">
                <img
                  src={IMAGES.securityAvatar}
                  alt="KUH Security Officer"
                  referrerPolicy="no-referrer"
                  className="w-10 h-10 rounded-full object-cover border border-[#3525cd]/20"
                />
                <div className="min-w-0">
                  <p className="font-display text-sm font-bold text-[#0d1c2e] truncate">
                    KUH Security
                  </p>
                  <p className="text-xs text-[#464555] truncate">Staff Portal</p>
                </div>
              </div>

              <nav aria-label="Staff Portal Navigation" className="space-y-1.5">
                {staffNavItems.map((item) => {
                  const active = route === item.route;
                  return (
                    <button
                      key={item.route}
                      type="button"
                      onClick={() => navigate(item.route)}
                      className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer ${
                        active
                          ? 'bg-[#e2dfff]/70 text-[#3525cd] shadow-xs'
                          : 'text-[#464555] hover:bg-[#eff4ff] hover:text-[#3525cd]'
                      }`}
                    >
                      {item.icon}
                      <span className="truncate">{item.label}</span>
                    </button>
                  );
                })}
              </nav>
            </div>

            <div className="mt-6 p-3.5 rounded-xl bg-[#86f2e4]/40 border border-[#006a61]/20">
              <div className="flex items-center gap-2 text-[#006f66] text-xs font-semibold">
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Counter A · Active</span>
              </div>
              <p className="text-xs text-[#464555] mt-1">Pondok Pengawal Utama, KUH</p>
            </div>
          </aside>

          {/* Staff Portal Mobile Subnav */}
          <div className="flex-1 flex flex-col min-w-0">
            <div className="lg:hidden px-4 sm:px-6 pt-4 flex gap-2 overflow-x-auto">
              {staffNavItems.map((item) => (
                <button
                  key={item.route}
                  type="button"
                  onClick={() => navigate(item.route)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 cursor-pointer ${
                    route === item.route
                      ? 'bg-[#4f46e5] text-white'
                      : 'bg-white/80 text-[#464555] border border-[#c7c4d8]/60'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
            <main className="flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
          </div>
        </div>
      ) : (
        <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 py-8">{children}</main>
      )}

      {/* Global Toast */}
      {toast && (
        <div
          role="status"
          className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 rounded-xl glass-elevated border border-[#c7c4d8]/70 text-[#0d1c2e] text-sm font-semibold shadow-lg max-w-md"
        >
          <CheckCircle2
            className={`w-5 h-5 shrink-0 ${
              toast.tone === 'error'
                ? 'text-[#DC2626]'
                : toast.tone === 'warning'
                ? 'text-[#D97706]'
                : toast.tone === 'info'
                ? 'text-[#4f46e5]'
                : 'text-[#16A34A]'
            }`}
          />
          <span className="flex-1">{toast.text}</span>
          <button
            type="button"
            onClick={dismissToast}
            aria-label="Dismiss notification"
            className="text-[#777587] hover:text-[#0d1c2e] cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
}
