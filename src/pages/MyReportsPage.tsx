import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  MapPin,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { ItemImage } from '../components/ItemImage';

export function MyReportsPage() {
  const { user, items, claims, language, navigate, markItemStatus } = useApp();
  const t = translations[language];

  const [activeTab, setActiveTab] = useState<'all' | 'claims' | 'reports'>('all');
  const [showArchive, setShowArchive] = useState(false);

  const myClaims = useMemo(
    () => claims.filter((c) => c.claimantUid === user?.uid),
    [claims, user?.uid]
  );

  const myLostReports = useMemo(() => {
    const mine = items.filter((i) => i.reporterUid === user?.uid && i.type === 'Lost');
    if (showArchive) return mine;
    return mine.filter((i) => i.status === 'Open');
  }, [items, user?.uid, showArchive]);

  // Compute smart match suggestions between user's open lost reports & open/in-custody found items
  const smartMatch = useMemo(() => {
    const openLost = items.filter(
      (i) => i.reporterUid === user?.uid && i.type === 'Lost' && i.status === 'Open'
    );
    const availableFound = items.filter(
      (i) => i.type === 'Found' && (i.status === 'Open' || i.status === 'In Custody')
    );

    let best: { lostCode: string; foundItem: (typeof availableFound)[0]; score: number } | null = null;

    for (const lost of openLost) {
      const lostWords = new Set(
        lost.title
          .toLowerCase()
          .split(/\W+/)
          .filter((w) => w.length > 2)
      );
      for (const found of availableFound) {
        let score = 40;
        if (lost.category === found.category) score += 22;
        if (lost.location === found.location) score += 15;
        const foundWords = found.title.toLowerCase().split(/\W+/);
        const overlap = foundWords.filter((w) => lostWords.has(w)).length;
        score += Math.min(20, overlap * 8);
        if (score >= 70 && (!best || score > best.score)) {
          best = { lostCode: lost.itemCode, foundItem: found, score: Math.min(96, score) };
        }
      }
    }
    return best;
  }, [items, user?.uid]);

  const activeCount =
    myClaims.filter((c) => c.status === 'Pending' || c.status === 'Approved').length +
    myLostReports.filter((r) => r.status === 'Open').length;

  return (
    <div className="space-y-6">
      {/* Page Header & Segmented Tabs */}
      <section className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div className="flex items-center gap-3">
          <h1 className="font-display text-3xl font-bold text-[#0d1c2e]">{t.myActivity}</h1>
          <span className="text-xs font-semibold text-[#3323cc] tabular-nums">
            · {activeCount} Active
          </span>
        </div>

        <div
          role="tablist"
          aria-label="Activity Filter"
          className="inline-flex p-1 rounded-xl glass-card self-start md:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'all'}
            onClick={() => setActiveTab('all')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              activeTab === 'all'
                ? 'bg-[#4f46e5] text-white shadow-xs'
                : 'text-[#464555] hover:text-[#3525cd]'
            }`}
          >
            All Activity
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'reports'}
            onClick={() => setActiveTab('reports')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer tabular-nums ${
              activeTab === 'reports'
                ? 'bg-[#4f46e5] text-white shadow-xs'
                : 'text-[#464555] hover:text-[#3525cd]'
            }`}
          >
            My Reports ({myLostReports.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'claims'}
            onClick={() => setActiveTab('claims')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all cursor-pointer tabular-nums ${
              activeTab === 'claims'
                ? 'bg-[#4f46e5] text-white shadow-xs'
                : 'text-[#464555] hover:text-[#3525cd]'
            }`}
          >
            My Claims ({myClaims.length})
          </button>
        </div>
      </section>

      {/* Top Full-Width Smart Match Suggestions Card */}
      {smartMatch && (
        <section
          aria-label="Smart Match Suggestions"
          className="glass-card rounded-xl p-5 md:p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        >
          <div className="flex items-start sm:items-center gap-4">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-xl overflow-hidden shrink-0 bg-[#eff4ff] border border-[#c7c4d8]/40">
              <ItemImage
                src={smartMatch.foundItem.photoUrl}
                alt={smartMatch.foundItem.title}
                isSensitive={smartMatch.foundItem.isSensitive}
                compact
              />
            </div>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2.5 text-xs font-semibold">
                <span className="inline-flex items-center gap-1 text-[#3525cd]">
                  <Sparkles className="w-4 h-4" />
                  Smart Match Suggestions
                </span>
                <span aria-hidden="true">·</span>
                <span className="text-[#006f66] tabular-nums">{smartMatch.score}% Match</span>
              </div>
              <h2 className="font-display text-base font-bold text-[#0d1c2e]">
                {smartMatch.foundItem.title} — Found at {smartMatch.foundItem.location}, matches your
                lost report {smartMatch.lostCode}
              </h2>
              <p className="text-xs text-[#464555]">
                Reported {smartMatch.foundItem.dateTimeLabel} · {smartMatch.foundItem.status}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('item-detail', { itemId: smartMatch.foundItem.id })}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 rounded-xl bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold shadow-sm transition-all whitespace-nowrap shrink-0 cursor-pointer"
          >
            View Match →
          </button>
        </section>
      )}

      {/* 2-Column Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Active Claims */}
        {(activeTab === 'all' || activeTab === 'claims') && (
          <section
            aria-label="Active Claims"
            className={`${activeTab === 'claims' ? 'lg:col-span-12' : 'lg:col-span-7'} space-y-4`}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0d1c2e]">
                Active Claims ({myClaims.length})
              </h2>
              <span className="text-xs text-[#464555]">MYT Timezone</span>
            </div>

            {myClaims.length === 0 ? (
              <div className="glass-card rounded-xl p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-[#0d1c2e]">No claims submitted yet</p>
                <p className="text-xs text-[#464555]">
                  Browse the Campus Feed to claim a found item belonging to you.
                </p>
                <button
                  type="button"
                  onClick={() => navigate('feed')}
                  className="px-4 py-2 rounded-lg bg-[#4f46e5] text-white text-xs font-semibold cursor-pointer"
                >
                  Browse Feed
                </button>
              </div>
            ) : (
              myClaims.map((claim) => {
                const statusColor =
                  claim.status === 'Approved' || claim.status === 'Collected'
                    ? 'text-[#16A34A]'
                    : claim.status === 'Rejected'
                    ? 'text-[#DC2626]'
                    : 'text-[#D97706]';

                return (
                  <article key={claim.id} className="glass-card rounded-xl p-5 space-y-4">
                    <div className="flex items-start justify-between gap-4">
                      <div className="flex items-start gap-4">
                        <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#eff4ff] border border-[#c7c4d8]/40">
                          <ItemImage
                            src={claim.itemPhotoUrl}
                            alt={claim.itemTitle}
                            compact
                          />
                        </div>
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="font-display text-base font-bold text-[#0d1c2e]">
                              {claim.itemTitle}
                            </h3>
                            <span className={`text-xs font-semibold ${statusColor}`}>
                              · {claim.status}
                            </span>
                          </div>
                          <p className="text-xs text-[#464555] flex items-center gap-1.5">
                            <MapPin className="w-3.5 h-3.5 text-[#4f46e5]" />
                            <span>
                              {claim.itemLocation} · Claim {claim.claimCode}
                            </span>
                          </p>
                        </div>
                      </div>
                    </div>

                    {claim.status === 'Approved' && (
                      <div className="rounded-lg bg-[#16A34A]/10 border border-[#16A34A]/25 px-4 py-3 flex items-center gap-3">
                        <CheckCircle2 className="w-5 h-5 text-[#16A34A] shrink-0" />
                        <p className="text-xs font-semibold text-[#16A34A]">
                          Ready for collection at Pondok Pengawal — bring your physical Matric Card
                        </p>
                      </div>
                    )}

                    {claim.status === 'Rejected' && (
                      <div className="rounded-lg bg-[#DC2626]/10 border border-[#DC2626]/25 px-4 py-3 text-xs font-medium text-[#DC2626]">
                        Verification details did not match custody records. Visit Pondok Pengawal if
                        you have additional proof.
                      </div>
                    )}

                    {claim.status === 'Pending' && (
                      <div className="pt-2 flex items-center justify-between w-full">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#16A34A] text-white flex items-center justify-center text-xs font-bold">
                            ✓
                          </div>
                          <span className="text-xs font-semibold text-[#0d1c2e]">Submitted</span>
                        </div>
                        <div className="flex-1 h-0.5 mx-3 bg-[#D97706]/40 rounded-full" />
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#D97706]/15 border border-[#D97706] text-[#D97706] flex items-center justify-center text-xs font-bold tabular-nums">
                            2
                          </div>
                          <span className="text-xs font-semibold text-[#D97706]">Approved</span>
                        </div>
                        <div className="flex-1 h-0.5 mx-3 bg-[#c7c4d8]/50 rounded-full" />
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#e6eeff] text-[#464555] flex items-center justify-center text-xs font-bold tabular-nums">
                            3
                          </div>
                          <span className="text-xs font-semibold text-[#464555]">Collected</span>
                        </div>
                      </div>
                    )}
                  </article>
                );
              })
            )}
          </section>
        )}

        {/* Right Column: My Lost Reports */}
        {(activeTab === 'all' || activeTab === 'reports') && (
          <section
            aria-label="My Lost Reports"
            className={`${activeTab === 'reports' ? 'lg:col-span-12' : 'lg:col-span-5'} space-y-4`}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-lg font-bold text-[#0d1c2e]">
                My Lost Reports ({myLostReports.length})
              </h2>
              <button
                type="button"
                onClick={() => setShowArchive((v) => !v)}
                className="text-xs font-semibold text-[#3525cd] hover:underline cursor-pointer"
              >
                {showArchive ? 'Active Only' : 'View Archive'}
              </button>
            </div>

            {myLostReports.length === 0 ? (
              <div className="glass-card rounded-xl p-8 text-center space-y-3">
                <p className="text-sm font-semibold text-[#0d1c2e]">No active lost reports</p>
                <button
                  type="button"
                  onClick={() => navigate('report', { reportType: 'Lost' })}
                  className="px-4 py-2 rounded-lg bg-[#3525cd] text-white text-xs font-semibold cursor-pointer"
                >
                  Report a Lost Item
                </button>
              </div>
            ) : (
              myLostReports.map((report) => (
                <article key={report.id} className="glass-card rounded-xl p-5 space-y-4">
                  <div className="flex items-start gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden shrink-0 bg-[#eff4ff] border border-[#c7c4d8]/40">
                      <ItemImage
                        src={report.photoUrl}
                        alt={report.title}
                        isSensitive={report.isSensitive}
                        compact
                      />
                    </div>
                    <div className="space-y-1 flex-1 min-w-0">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <h3 className="font-display text-base font-bold text-[#0d1c2e] truncate">
                          {report.title}
                        </h3>
                        <span
                          className={`text-xs font-semibold ${
                            report.status === 'Returned' ? 'text-[#16A34A]' : 'text-[#2563EB]'
                          }`}
                        >
                          {report.status}
                        </span>
                      </div>
                      <p className="text-xs font-mono font-semibold text-[#3525cd] tabular-nums">
                        Report {report.itemCode}
                      </p>
                      <p className="text-xs text-[#464555] flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-[#4f46e5]" />
                        <span>
                          {report.location} · {report.dateTimeLabel}
                        </span>
                      </p>
                    </div>
                  </div>

                  {report.description && (
                    <p className="text-xs text-[#464555] leading-relaxed">{report.description}</p>
                  )}

                  {report.status === 'Open' ? (
                    <button
                      type="button"
                      onClick={() => markItemStatus(report.id, 'Returned')}
                      className="w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-[#006a61] hover:bg-[#005049] text-white text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2 cursor-pointer"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Mark as Recovered</span>
                    </button>
                  ) : (
                    <div className="w-full py-2 rounded-xl bg-[#16A34A]/10 text-[#16A34A] text-xs font-semibold text-center">
                      Marked as Recovered ({report.status})
                    </div>
                  )}
                </article>
              ))
            )}
          </section>
        )}
      </div>
    </div>
  );
}
