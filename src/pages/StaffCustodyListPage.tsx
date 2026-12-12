import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Search,
  ShieldAlert,
  User,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { CAMPUS_LOCATIONS } from '../data/seedData';
import { ItemImage } from '../components/ItemImage';

export function StaffCustodyListPage() {
  const { items, confirmCustody, language } = useApp();
  const t = translations[language];

  const [tab, setTab] = useState<'awaiting' | 'custody' | 'all'>('awaiting');
  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [shelfDrafts, setShelfDrafts] = useState<Record<string, string>>({});
  const [noteDrafts, setNoteDrafts] = useState<Record<string, string>>({});

  const foundItems = useMemo(() => items.filter((i) => i.type === 'Found'), [items]);

  const counts = useMemo(
    () => ({
      awaiting: foundItems.filter((i) => i.status === 'Open').length,
      custody: foundItems.filter((i) => i.status === 'In Custody').length,
      all: foundItems.length,
    }),
    [foundItems]
  );

  const visibleItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return foundItems.filter((item) => {
      const matchesTab =
        tab === 'all' ||
        (tab === 'awaiting' && item.status === 'Open') ||
        (tab === 'custody' && item.status === 'In Custody');

      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.itemCode.toLowerCase().includes(q) ||
        item.reporterName.toLowerCase().includes(q);

      const matchesLoc =
        locationFilter === 'all' ||
        item.location.toLowerCase().includes(locationFilter.toLowerCase());

      return matchesTab && matchesSearch && matchesLoc;
    });
  }, [foundItems, tab, searchQuery, locationFilter]);

  return (
    <div className="space-y-6">
      {/* Page Header & Segmented Filter Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0d1c2e]">{t.custodyListTitle}</h1>
          <p className="text-sm text-[#464555] mt-1">{t.custodyListSubtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label="Custody status filter"
          className="inline-flex items-center p-1 rounded-xl glass-card self-start lg:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'awaiting'}
            onClick={() => setTab('awaiting')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold tabular-nums cursor-pointer whitespace-nowrap ${
              tab === 'awaiting'
                ? 'bg-[#4f46e5] text-white shadow-xs'
                : 'text-[#464555] hover:text-[#3525cd]'
            }`}
          >
            Awaiting Custody ({counts.awaiting})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'custody'}
            onClick={() => setTab('custody')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold tabular-nums cursor-pointer whitespace-nowrap ${
              tab === 'custody'
                ? 'bg-[#4f46e5] text-white shadow-xs'
                : 'text-[#464555] hover:text-[#3525cd]'
            }`}
          >
            In Custody ({counts.custody})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            onClick={() => setTab('all')}
            className={`px-4 py-2 rounded-lg text-xs font-semibold tabular-nums cursor-pointer whitespace-nowrap ${
              tab === 'all'
                ? 'bg-[#4f46e5] text-white shadow-xs'
                : 'text-[#464555] hover:text-[#3525cd]'
            }`}
          >
            All Found ({counts.all})
          </button>
        </div>
      </div>

      {/* Search & Location Filter */}
      <section className="glass-card rounded-xl p-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#464555] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by item title, ID (e.g. #KUH-2026-0842), or reporter name..."
            className="w-full h-11 pl-10 pr-4 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
          />
        </div>

        <div className="relative sm:w-64">
          <MapPin className="w-4 h-4 text-[#464555] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <select
            value={locationFilter}
            onChange={(e) => setLocationFilter(e.target.value)}
            aria-label="Filter by location"
            className="w-full h-11 pl-10 pr-8 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
          >
            <option value="all">All Campus Locations</option>
            {CAMPUS_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>
      </section>

      {/* Custody Queue Cards */}
      {visibleItems.length === 0 ? (
        <div className="glass-card rounded-xl p-10 text-center space-y-2">
          <p className="font-display text-base font-bold text-[#0d1c2e]">No items in this view</p>
          <p className="text-xs text-[#464555]">Try another custody filter tab or search query.</p>
        </div>
      ) : (
        <section className="flex flex-col gap-4">
          {visibleItems.map((item) => {
            const isConfirmed = item.status === 'In Custody' || item.status === 'Returned';
            return (
              <article
                key={item.id}
                className="glass-card rounded-xl p-5 flex flex-col xl:flex-row xl:items-center justify-between gap-5"
              >
                <div className="flex items-start gap-4">
                  <div className="w-20 h-20 rounded-xl overflow-hidden shrink-0 border border-[#c7c4d8]/50 bg-[#eff4ff]">
                    <ItemImage
                      src={item.photoUrl}
                      alt={item.title}
                      isSensitive={item.isSensitive}
                      compact
                    />
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
                      <span className="font-mono text-[#3525cd] tabular-nums">{item.itemCode}</span>
                      {item.isSensitive && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="inline-flex items-center gap-1 text-[#D97706]">
                            <ShieldAlert className="w-3.5 h-3.5" />
                            PDPA Sensitive
                          </span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span
                        className={
                          isConfirmed
                            ? 'text-[#16A34A]'
                            : item.status === 'Expired'
                            ? 'text-[#DC2626]'
                            : 'text-[#2563EB]'
                        }
                      >
                        {item.status === 'Open' ? 'Open · Awaiting Handover' : item.status}
                      </span>
                    </div>

                    <h2 className="font-display text-base font-bold text-[#0d1c2e]">{item.title}</h2>

                    <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-[#464555]">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5" />
                        {item.location}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3.5 h-3.5" />
                        Found by {item.reporterName}
                      </span>
                      <span className="inline-flex items-center gap-1 tabular-nums">
                        <Clock className="w-3.5 h-3.5" />
                        {item.dateTimeLabel}
                      </span>
                    </div>
                  </div>
                </div>

                {isConfirmed ? (
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="text-right">
                      <p className="text-xs font-semibold text-[#006f66]">
                        {item.shelfCode || 'Shelf Assigned'}
                      </p>
                      <p className="text-[11px] text-[#464555]">
                        Officer: {item.custodyOfficer || 'Encik Razak'}
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#006a61] text-white text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirmed</span>
                    </span>
                  </div>
                ) : (
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 xl:w-auto">
                    <input
                      type="text"
                      aria-label="Shelf Code"
                      placeholder={item.isSensitive ? 'Vault V-02' : 'Shelf B-04'}
                      value={shelfDrafts[item.id] ?? ''}
                      onChange={(e) =>
                        setShelfDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      className="h-11 sm:w-32 px-3.5 rounded-lg bg-white/90 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                    />
                    <input
                      type="text"
                      aria-label="Custody Notes"
                      placeholder="Private note..."
                      value={noteDrafts[item.id] ?? ''}
                      onChange={(e) =>
                        setNoteDrafts((prev) => ({ ...prev, [item.id]: e.target.value }))
                      }
                      className="h-11 sm:w-44 px-3.5 rounded-lg bg-white/90 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        confirmCustody(
                          item.id,
                          shelfDrafts[item.id] || (item.isSensitive ? 'Vault V-02' : 'Shelf B-04'),
                          noteDrafts[item.id]
                        )
                      }
                      className="h-11 px-5 rounded-lg bg-[#4f46e5] hover:bg-[#3525cd] text-white text-xs font-semibold inline-flex items-center justify-center gap-2 shadow-xs transition-all cursor-pointer shrink-0"
                    >
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Confirm Custody</span>
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
