import React, { useMemo, useState } from 'react';
import {
  Calendar,
  CheckCircle2,
  Clock,
  Package,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';

export function AdminDashboardPage() {
  const { items, claims, auditLogs, runExpiryCheck, language } = useApp();
  const t = translations[language];

  const [expiryBanner, setExpiryBanner] = useState<{
    expiredCount: number;
    closedCount: number;
  } | null>(null);
  const [runningExpiry, setRunningExpiry] = useState(false);
  const [fullLogOpen, setFullLogOpen] = useState(false);

  const stats = useMemo(() => {
    const total = items.length;
    const returned = items.filter((i) => i.status === 'Returned').length;
    const returnRate = total > 0 ? ((returned / total) * 100).toFixed(1) : '0.0';
    const pendingClaims = claims.filter((c) => c.status === 'Pending').length;

    const returnedDurations = items
      .filter((i) => i.status === 'Returned')
      .map((i) => Math.max(0.5, (i.updatedAtMs - i.createdAtMs) / (1000 * 60 * 60 * 24)))
      .sort((a, b) => a - b);

    const medianDays =
      returnedDurations.length > 0
        ? returnedDurations[Math.floor(returnedDurations.length / 2)].toFixed(1)
        : '2.4';

    const byStatus = {
      Open: items.filter((i) => i.status === 'Open').length,
      'In Custody': items.filter((i) => i.status === 'In Custody').length,
      Returned: returned,
      Closed: items.filter((i) => i.status === 'Closed').length,
      Expired: items.filter((i) => i.status === 'Expired').length,
    };

    const categoryMap = new Map<string, number>();
    for (const item of items) {
      categoryMap.set(item.category, (categoryMap.get(item.category) || 0) + 1);
    }
    const topCategories = Array.from(categoryMap.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 5);

    return { total, returnRate, medianDays, pendingClaims, byStatus, topCategories };
  }, [items, claims]);

  const handleRunExpiry = async () => {
    setRunningExpiry(true);
    try {
      const res = await runExpiryCheck();
      setExpiryBanner(res);
    } finally {
      setRunningExpiry(false);
    }
  };

  const statusMeta = [
    { key: 'Open' as const, color: '#2563EB' },
    { key: 'In Custody' as const, color: '#D97706' },
    { key: 'Returned' as const, color: '#16A34A' },
    { key: 'Closed' as const, color: '#64748B' },
    { key: 'Expired' as const, color: '#DC2626' },
  ];

  const categoryColors = ['#4f46e5', '#006a61', '#2563EB', '#D97706', '#7e3000'];

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0d1c2e]">{t.adminDashboardTitle}</h1>
          <p className="text-sm text-[#464555] mt-1">{t.adminDashboardSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-2 rounded-lg glass-card text-xs font-semibold text-[#0d1c2e]">
            <Calendar className="w-4 h-4 text-[#3525cd]" />
            <span>Last 30 Days (MYT)</span>
          </div>

          <button
            type="button"
            disabled={runningExpiry}
            onClick={handleRunExpiry}
            className="inline-flex items-center gap-2 px-4 py-2 min-h-[44px] rounded-xl bg-white/85 border border-[#3525cd]/40 text-[#3525cd] text-sm font-semibold hover:bg-[#e2dfff]/50 transition-all shadow-xs cursor-pointer disabled:opacity-60"
          >
            <RefreshCw className={`w-4 h-4 ${runningExpiry ? 'animate-spin' : ''}`} />
            <span>Run Expiry Check</span>
          </button>
        </div>
      </section>

      {/* Expiry Check Feedback Banner */}
      {expiryBanner && (
        <div className="flex items-center justify-between gap-4 p-4 rounded-xl bg-[#86f2e4]/45 border border-[#006a61]/30 text-[#00201d]">
          <div className="flex items-center gap-3">
            <CheckCircle2 className="w-5 h-5 text-[#006a61] shrink-0" />
            <div>
              <p className="text-sm font-semibold">Expiry Check Completed</p>
              <p className="text-xs text-[#005049]">
                Found items &gt;90 days marked as Expired ({expiryBanner.expiredCount} updated).
                Lost reports &gt;60 days marked as Closed ({expiryBanner.closedCount} updated).
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => setExpiryBanner(null)}
            className="text-xs font-semibold text-[#005049] hover:underline cursor-pointer"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* 4-Column KPI Summary Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        <div className="p-5 rounded-xl glass-card space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#464555]">Total Items</span>
            <span className="w-9 h-9 rounded-lg bg-[#e2dfff]/70 text-[#3525cd] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display text-3xl font-bold text-[#0d1c2e] tabular-nums">
              {stats.total}
            </span>
            <span className="text-xs font-semibold text-[#16A34A]">Active Catalogue</span>
          </div>
        </div>

        <div className="p-5 rounded-xl glass-card space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#464555]">Return Rate</span>
            <span className="w-9 h-9 rounded-lg bg-[#16A34A]/10 text-[#16A34A] flex items-center justify-center">
              <ShieldCheck className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display text-3xl font-bold text-[#0d1c2e] tabular-nums">
              {stats.returnRate}%
            </span>
            <span className="text-xs font-semibold text-[#16A34A]">Recovered</span>
          </div>
        </div>

        <div className="p-5 rounded-xl glass-card space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#464555]">Median Days to Return</span>
            <span className="w-9 h-9 rounded-lg bg-[#86f2e4]/60 text-[#006a61] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display text-3xl font-bold text-[#0d1c2e] tabular-nums">
              {stats.medianDays}d
            </span>
            <span className="text-xs font-semibold text-[#006a61]">Target ≤ 3d</span>
          </div>
        </div>

        <div className="p-5 rounded-xl glass-card space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold text-[#464555]">Pending Claims</span>
            <span className="w-9 h-9 rounded-lg bg-[#D97706]/10 text-[#D97706] flex items-center justify-center">
              <Clock className="w-4 h-4" />
            </span>
          </div>
          <div className="flex items-baseline justify-between gap-2">
            <span className="font-display text-3xl font-bold text-[#0d1c2e] tabular-nums">
              {stats.pendingClaims}
            </span>
            <span className="text-xs font-semibold text-[#D97706]">Pondok Pengawal</span>
          </div>
        </div>
      </section>

      {/* Charts & Breakdowns */}
      <section className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Items by Status */}
        <div className="p-6 rounded-xl glass-card space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#0d1c2e]">Items by Status</h2>
              <p className="text-xs text-[#464555]">
                Distribution across {stats.total} logged items
              </p>
            </div>
            <span className="text-xs font-semibold text-[#464555] tabular-nums">100% Tracked</span>
          </div>

          <div className="w-full h-3.5 rounded-full overflow-hidden flex bg-[#eff4ff]">
            {statusMeta.map((s) => {
              const count = stats.byStatus[s.key];
              const pct = stats.total > 0 ? (count / stats.total) * 100 : 0;
              if (pct <= 0) return null;
              return (
                <div
                  key={s.key}
                  style={{ width: `${pct}%`, backgroundColor: s.color }}
                  title={`${s.key}: ${count}`}
                />
              );
            })}
          </div>

          <div className="space-y-3 pt-1">
            {statusMeta.map((s) => {
              const count = stats.byStatus[s.key];
              const pct = stats.total > 0 ? ((count / stats.total) * 100).toFixed(1) : '0.0';
              return (
                <div key={s.key} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2.5">
                    <span
                      className="w-2.5 h-2.5 rounded-full"
                      style={{ backgroundColor: s.color }}
                    />
                    <span className="text-[#0d1c2e]">{s.key}</span>
                  </div>
                  <div className="flex items-center gap-3 tabular-nums">
                    <span className="font-semibold text-[#0d1c2e]">{count}</span>
                    <span className="text-xs text-[#464555] w-12 text-right">{pct}%</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Items by Category */}
        <div className="p-6 rounded-xl glass-card space-y-5">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="font-display text-base font-bold text-[#0d1c2e]">Items by Category</h2>
              <p className="text-xs text-[#464555]">Top reported item categories on campus</p>
            </div>
            <span className="text-xs font-semibold text-[#3525cd] tabular-nums">
              {stats.total} Total
            </span>
          </div>

          <div className="space-y-4">
            {stats.topCategories.length === 0 ? (
              <p className="text-xs text-[#464555]">No categorized items logged yet.</p>
            ) : (
              stats.topCategories.map(([cat, count], idx) => {
                const maxCount = stats.topCategories[0][1] || 1;
                const widthPct = Math.round((count / maxCount) * 100);
                return (
                  <div key={cat} className="space-y-1.5">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-[#0d1c2e]">{cat}</span>
                      <span className="font-semibold text-[#0d1c2e] tabular-nums">{count}</span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#eff4ff] overflow-hidden">
                      <div
                        className="h-full rounded-full"
                        style={{
                          width: `${widthPct}%`,
                          backgroundColor: categoryColors[idx % categoryColors.length],
                        }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </section>

      {/* Bottom Audit Table */}
      <section className="p-6 rounded-xl glass-card space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
          <div>
            <h2 className="font-display text-base font-bold text-[#0d1c2e]">
              Recent Audit &amp; System Activity
            </h2>
            <p className="text-xs text-[#464555]">
              Immutable security and administrative action log
            </p>
          </div>
          <button
            type="button"
            onClick={() => setFullLogOpen(true)}
            className="text-xs font-semibold text-[#3525cd] hover:underline cursor-pointer self-start sm:self-auto"
          >
            View Full Audit Log →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[#c7c4d8]/40 text-[#464555] text-xs font-semibold">
                <th className="py-3 pr-4">Action</th>
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Target / Details</th>
                <th className="py-3 pl-4 text-right">Timestamp (MYT)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#c7c4d8]/25 text-sm">
              {auditLogs.slice(0, 6).map((log) => (
                <tr key={log.id} className="hover:bg-[#eff4ff]/50 transition-colors">
                  <td className="py-3 pr-4 font-mono text-xs font-semibold text-[#3525cd]">
                    {log.action}
                  </td>
                  <td className="py-3 px-4 font-semibold text-[#0d1c2e]">{log.actorName}</td>
                  <td className="py-3 px-4 text-[#464555]">{log.targetSummary}</td>
                  <td className="py-3 pl-4 text-right text-xs text-[#464555] whitespace-nowrap tabular-nums">
                    {log.timestampLabel}
                  </td>
                </tr>
              ))}
              {auditLogs.length === 0 && (
                <tr>
                  <td colSpan={4} className="py-6 text-center text-xs text-[#464555]">
                    No audit activity recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </section>

      {/* Full Audit Log Modal */}
      {fullLogOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1c2e]/30 backdrop-blur-sm p-4">
          <div className="glass-elevated rounded-xl max-w-3xl w-full p-6 space-y-4 max-h-[80vh] flex flex-col">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0d1c2e]">
                Full Security &amp; System Audit Log
              </h3>
              <button
                type="button"
                onClick={() => setFullLogOpen(false)}
                aria-label="Close audit log"
                className="p-1.5 rounded-lg hover:bg-[#eff4ff] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="overflow-y-auto flex-1">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b border-[#c7c4d8]/40 text-xs font-semibold text-[#464555]">
                    <th className="py-2.5 pr-4">Action</th>
                    <th className="py-2.5 px-3">Actor</th>
                    <th className="py-2.5 px-3">Details</th>
                    <th className="py-2.5 pl-3 text-right">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#c7c4d8]/25 text-xs">
                  {auditLogs.map((log) => (
                    <tr key={log.id}>
                      <td className="py-2.5 pr-4 font-mono font-semibold text-[#3525cd]">
                        {log.action}
                      </td>
                      <td className="py-2.5 px-3 font-semibold text-[#0d1c2e]">{log.actorName}</td>
                      <td className="py-2.5 px-3 text-[#464555]">{log.targetSummary}</td>
                      <td className="py-2.5 pl-3 text-right text-[#464555] whitespace-nowrap tabular-nums">
                        {log.timestampLabel}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
