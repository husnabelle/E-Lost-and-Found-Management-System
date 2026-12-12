import React, { useState } from 'react';
import {
  AlertTriangle,
  CloudUpload,
  Copy,
  FileCheck2,
  MapPin,
  Package,
  Play,
  RotateCcw,
  Trash2,
  Users,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { CAMPUS_LOCATIONS, DEMO_USERS } from '../data/seedData';

export function AdminSeedPage() {
  const {
    items,
    claims,
    isDemoSession,
    seedDemoData,
    resetDemoData,
    switchDemoRole,
    showToast,
    language,
  } = useApp();
  const t = translations[language];

  const [busy, setBusy] = useState(false);
  const [copiedEmail, setCopiedEmail] = useState<string | null>(null);

  const handleSeed = async () => {
    setBusy(true);
    try {
      await seedDemoData();
    } finally {
      setBusy(false);
    }
  };

  const handleReset = async () => {
    setBusy(true);
    try {
      await resetDemoData();
    } finally {
      setBusy(false);
    }
  };

  const handleCopy = (email: string) => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(email).catch(() => {});
    }
    setCopiedEmail(email);
    showToast(`Copied ${email}`, 'info');
    window.setTimeout(() => setCopiedEmail(null), 1600);
  };

  return (
    <div className="space-y-6 max-w-5xl">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="font-display text-3xl font-bold text-[#0d1c2e]">{t.adminSeedTitle}</h1>
            <span className="text-xs font-mono font-semibold text-[#D97706]">
              DEMO_MODE = {isDemoSession ? 'true' : 'connected'}
            </span>
          </div>
          <p className="text-sm text-[#464555] mt-1">{t.adminSeedSubtitle}</p>
        </div>
      </div>

      {/* Environment Notice */}
      <div
        role="alert"
        className="glass-card rounded-xl p-4 border border-[#D97706]/30 bg-[#D97706]/10 flex items-start gap-3.5"
      >
        <AlertTriangle className="w-5 h-5 text-[#D97706] mt-0.5 shrink-0" />
        <div>
          <h2 className="font-display text-sm font-bold text-[#0d1c2e]">
            Environment Notice: Demo &amp; Seed Controls
          </h2>
          <p className="text-xs text-[#464555] mt-0.5 leading-relaxed">
            Seeding or resetting data affects only records tagged with{' '}
            <code className="px-1.5 py-0.5 rounded bg-[#e6eeff] text-[#3525cd] font-mono">
              isSeed: true
            </code>{' '}
            without removing user-submitted reports.
          </p>
        </div>
      </div>

      {/* Seed / Reset Action Cards */}
      <section className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="glass-card rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="w-11 h-11 rounded-xl bg-[#e2dfff] flex items-center justify-center text-[#3525cd]">
              <CloudUpload className="w-6 h-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#0d1c2e]">Seed Demo Data</h2>
            <p className="text-sm text-[#464555]">
              Idempotent operation that loads sample lost and found items, active custody claims,
              and demo user accounts across Kolej Universiti Harapan locations.
            </p>
          </div>
          <div>
            <button
              type="button"
              disabled={busy}
              onClick={handleSeed}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold inline-flex items-center justify-center gap-2 shadow-xs cursor-pointer disabled:opacity-60"
            >
              <Play className="w-4 h-4" />
              <span>Seed Demo Data</span>
            </button>
          </div>
        </div>

        <div className="glass-card rounded-xl p-6 flex flex-col justify-between gap-5">
          <div className="space-y-2.5">
            <div className="w-11 h-11 rounded-xl bg-[#ffdad6] flex items-center justify-center text-[#ba1a1a]">
              <RotateCcw className="w-6 h-6" />
            </div>
            <h2 className="font-display text-lg font-bold text-[#0d1c2e]">Reset Demo Data</h2>
            <p className="text-sm text-[#464555]">
              Clears all{' '}
              <code className="px-1 py-0.5 rounded bg-[#e6eeff] text-[#0d1c2e] font-mono text-xs">
                isSeed
              </code>{' '}
              records and restores a clean baseline state without affecting production-tagged
              entries.
            </p>
          </div>
          <div>
            <button
              type="button"
              disabled={busy}
              onClick={handleReset}
              className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl border border-[#ba1a1a] text-[#ba1a1a] bg-white/70 hover:bg-[#ffdad6]/40 text-sm font-semibold inline-flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
            >
              <Trash2 className="w-4 h-4" />
              <span>Reset Demo Data</span>
            </button>
          </div>
        </div>
      </section>

      {/* Seeded Dataset Summary */}
      <section className="space-y-3">
        <h2 className="font-display text-lg font-bold text-[#0d1c2e]">Seeded Dataset Summary</h2>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="glass-card rounded-xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#e2dfff] text-[#3525cd] flex items-center justify-center shrink-0">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#0d1c2e] tabular-nums">
                {items.length}
              </p>
              <p className="text-xs font-semibold text-[#464555]">Items</p>
            </div>
          </div>

          <div className="glass-card rounded-xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#86f2e4]/70 text-[#006a61] flex items-center justify-center shrink-0">
              <FileCheck2 className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#0d1c2e] tabular-nums">
                {claims.length}
              </p>
              <p className="text-xs font-semibold text-[#464555]">Claims</p>
            </div>
          </div>

          <div className="glass-card rounded-xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#2563EB]/15 text-[#2563EB] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#0d1c2e] tabular-nums">
                {Object.keys(DEMO_USERS).length}
              </p>
              <p className="text-xs font-semibold text-[#464555]">Demo Users</p>
            </div>
          </div>

          <div className="glass-card rounded-xl p-4 flex items-center gap-3.5">
            <div className="w-10 h-10 rounded-lg bg-[#D97706]/15 text-[#D97706] flex items-center justify-center shrink-0">
              <MapPin className="w-5 h-5" />
            </div>
            <div>
              <p className="font-display text-2xl font-bold text-[#0d1c2e] tabular-nums">
                {CAMPUS_LOCATIONS.length}
              </p>
              <p className="text-xs font-semibold text-[#464555]">Campus Zones</p>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Accounts Table */}
      <section className="glass-card rounded-xl overflow-hidden">
        <div className="px-6 py-4 border-b border-[#c7c4d8]/40 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="font-display text-lg font-bold text-[#0d1c2e]">
              Demo Accounts (Email Sign-In)
            </h2>
            <p className="text-xs text-[#464555] mt-0.5">
              Use these pre-configured credentials to test role-based access across CampusFind.
            </p>
          </div>
          <span className="text-xs font-semibold text-[#464555]">
            Passcode: <code className="font-mono text-[#3525cd]">Demo@KUH2025</code>
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#eff4ff]/70 border-b border-[#c7c4d8]/40 text-xs font-semibold text-[#464555]">
                <th className="px-6 py-3.5">Role</th>
                <th className="px-6 py-3.5">Account Email</th>
                <th className="px-6 py-3.5">Access Scope</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c7c4d8]/30 text-sm">
              {[
                {
                  role: 'Student',
                  email: 'aiman@kuh.edu.my',
                  scope: 'Feed, Report Lost/Found, My Reports, Claim Item',
                  color: 'text-[#2563EB]',
                },
                {
                  role: 'Security Officer',
                  email: 'razak.security@kuh.edu.my',
                  scope: 'Claims Queue, Custody List, Walk-In Registration',
                  color: 'text-[#006a61]',
                },
                {
                  role: 'Admin',
                  email: 'admin@kuh.edu.my',
                  scope: 'Full Staff Portal, Admin Dashboard, Demo & Seed Data',
                  color: 'text-[#3525cd]',
                },
              ].map((acc) => (
                <tr key={acc.email} className="hover:bg-[#eff4ff]/50 transition-colors">
                  <td className={`px-6 py-4 text-xs font-bold ${acc.color}`}>{acc.role}</td>
                  <td className="px-6 py-4 font-medium text-[#0d1c2e]">{acc.email}</td>
                  <td className="px-6 py-4 text-xs text-[#464555]">{acc.scope}</td>
                  <td className="px-6 py-4 text-right space-x-2 whitespace-nowrap">
                    <button
                      type="button"
                      onClick={() => handleCopy(acc.email)}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-white/85 border border-[#c7c4d8]/70 text-[#3525cd] text-xs font-semibold hover:bg-[#e2dfff]/50 cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      <span>{copiedEmail === acc.email ? 'Copied!' : 'Copy Email'}</span>
                    </button>
                    {isDemoSession && (
                      <button
                        type="button"
                        onClick={() => switchDemoRole(acc.email)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-[#4f46e5] text-white text-xs font-semibold hover:bg-[#3525cd] cursor-pointer"
                      >
                        Switch
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
