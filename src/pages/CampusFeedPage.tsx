import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  GraduationCap,
  HeartHandshake,
  MapPin,
  Search,
  SearchX,
  Clock,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { CAMPUS_LOCATIONS } from '../data/seedData';
import { ItemImage } from '../components/ItemImage';

const FILTER_TABS = ['All', 'Lost', 'Found', 'In Custody', 'Electronics', 'ID Card', 'Personal'];
const PAGE_SIZE = 6;

export function CampusFeedPage() {
  const { items, language, navigate } = useApp();
  const t = translations[language];

  const [searchQuery, setSearchQuery] = useState('');
  const [locationFilter, setLocationFilter] = useState('all');
  const [activeTab, setActiveTab] = useState('All');
  const [page, setPage] = useState(1);

  const filteredItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return items.filter((item) => {
      const matchesSearch =
        !q ||
        item.title.toLowerCase().includes(q) ||
        item.itemCode.toLowerCase().includes(q) ||
        (item.brand || '').toLowerCase().includes(q) ||
        (item.colour || '').toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q);

      const matchesLoc =
        locationFilter === 'all' ||
        item.location.toLowerCase().includes(locationFilter.toLowerCase());

      const matchesTab =
        activeTab === 'All' ||
        item.type === activeTab ||
        item.status === activeTab ||
        item.category === activeTab;

      return matchesSearch && matchesLoc && matchesTab;
    });
  }, [items, searchQuery, locationFilter, activeTab]);

  const totalPages = Math.max(1, Math.ceil(filteredItems.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredItems.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  const startIdx = filteredItems.length === 0 ? 0 : (safePage - 1) * PAGE_SIZE + 1;
  const endIdx = Math.min(safePage * PAGE_SIZE, filteredItems.length);

  const handleTabClick = (tab: string) => {
    setActiveTab(tab);
    setPage(1);
  };

  return (
    <div className="space-y-8">
      {/* Hero / Action Header */}
      <section className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-6">
        <div>
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#3323cc] mb-2">
            <GraduationCap className="w-4 h-4" />
            <span>{t.campusName}</span>
          </div>
          <h1 className="font-display text-2xl sm:text-3xl font-bold text-[#0d1c2e] [text-wrap:balance]">
            {t.feedTitle}
          </h1>
          <p className="text-sm text-[#464555] mt-1">{t.feedSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => navigate('report', { reportType: 'Lost' })}
            className="inline-flex items-center gap-2.5 px-5 py-3 min-h-[44px] rounded-xl bg-[#3525cd] hover:bg-[#4f46e5] text-white text-sm font-semibold shadow-sm transition-all duration-150 active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <SearchX className="w-4 h-4" />
            <span>{t.btnLostSomething}</span>
          </button>

          <button
            type="button"
            onClick={() => navigate('report', { reportType: 'Found' })}
            className="inline-flex items-center gap-2.5 px-5 py-3 min-h-[44px] rounded-xl bg-[#006a61] hover:bg-[#005049] text-white text-sm font-semibold shadow-sm transition-all duration-150 active:scale-95 whitespace-nowrap cursor-pointer"
          >
            <HeartHandshake className="w-4 h-4" />
            <span>{t.btnFoundSomething}</span>
          </button>
        </div>
      </section>

      {/* Search & Filter Bar */}
      <section className="glass-card rounded-xl p-4 space-y-4">
        <div className="flex flex-col md:flex-row gap-4 items-stretch md:items-center">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-[#464555] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              placeholder={t.searchPlaceholder}
              className="w-full h-11 pl-10 pr-4 rounded-lg bg-white/90 border border-[#c7c4d8]/80 text-sm text-[#0d1c2e] placeholder:text-[#777587] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>

          <div className="relative w-full md:w-64">
            <MapPin className="w-4 h-4 text-[#464555] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <select
              value={locationFilter}
              onChange={(e) => {
                setLocationFilter(e.target.value);
                setPage(1);
              }}
              aria-label="Filter by campus location"
              className="w-full h-11 pl-10 pr-8 rounded-lg bg-white/90 border border-[#c7c4d8]/80 text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            >
              <option value="all">{t.allLocations}</option>
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-3 border-t border-[#c7c4d8]/35">
          <span className="text-xs font-semibold text-[#464555] mr-1">Filter:</span>
          {FILTER_TABS.map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => handleTabClick(tab)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all duration-150 whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-[#3525cd] text-white shadow-xs'
                    : 'bg-[#eff4ff] text-[#464555] hover:bg-[#e6eeff] hover:text-[#3525cd]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>
      </section>

      {/* Item Cards Grid */}
      {pageItems.length === 0 ? (
        <div className="glass-card rounded-xl p-12 text-center space-y-4">
          <p className="font-display text-lg font-bold text-[#0d1c2e]">
            No items match your current filter
          </p>
          <p className="text-sm text-[#464555] max-w-md mx-auto">
            Try clearing your search filter or report a lost or found item at Kolej Universiti Harapan.
          </p>
          <div className="flex justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                setSearchQuery('');
                setLocationFilter('all');
                setActiveTab('All');
              }}
              className="px-4 py-2 rounded-lg bg-[#eff4ff] text-[#3525cd] text-sm font-semibold hover:bg-[#e6eeff] cursor-pointer"
            >
              Clear Filters
            </button>
            <button
              type="button"
              onClick={() => navigate('report', { reportType: 'Found' })}
              className="px-4 py-2 rounded-lg bg-[#4f46e5] text-white text-sm font-semibold hover:bg-[#3525cd] cursor-pointer"
            >
              Report an Item
            </button>
          </div>
        </div>
      ) : (
        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {pageItems.map((item) => {
            const statusColor =
              item.status === 'Returned'
                ? 'text-[#16A34A]'
                : item.status === 'In Custody'
                ? 'text-[#D97706]'
                : item.status === 'Expired'
                ? 'text-[#DC2626]'
                : item.status === 'Closed'
                ? 'text-[#64748B]'
                : 'text-[#2563EB]';

            return (
              <article
                key={item.id}
                onClick={() => navigate('item-detail', { itemId: item.id })}
                className="group glass-card rounded-xl overflow-hidden hover:bg-white/90 transition-all duration-150 flex flex-col cursor-pointer"
              >
                <div className="relative h-48 overflow-hidden bg-[#eff4ff]">
                  <ItemImage
                    src={item.photoUrl}
                    alt={item.title}
                    isSensitive={item.isSensitive}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  {/* Measured contrast scrim for overlaid labels */}
                  {!item.isSensitive && item.photoUrl && (
                    <div className="absolute inset-x-0 top-0 h-16 bg-gradient-to-b from-black/45 to-transparent pointer-events-none" />
                  )}
                  <div className="absolute top-3 left-3">
                    <span
                      className={`px-2.5 py-1 rounded-md text-xs font-semibold shadow-sm ${
                        item.type === 'Found'
                          ? 'bg-[#006a61] text-white'
                          : 'bg-[#3525cd] text-white'
                      }`}
                    >
                      {item.type}
                    </span>
                  </div>
                  <div className="absolute top-3 right-3">
                    <span
                      className={`px-2.5 py-1 rounded-md bg-white/95 text-xs font-semibold shadow-sm ${statusColor}`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>

                <div className="p-4 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-center gap-2 text-xs text-[#464555] mb-1.5">
                      <span className="font-medium">{item.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono tabular-nums">{item.itemCode}</span>
                    </div>
                    <h2 className="font-display text-base font-bold text-[#0d1c2e] mb-2 line-clamp-1">
                      {item.title}
                    </h2>
                    <div className="space-y-1.5 text-xs text-[#464555]">
                      <div className="flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 shrink-0 text-[#4f46e5]" />
                        <span className="truncate">{item.locationDetail || item.location}</span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <Clock className="w-3.5 h-3.5 shrink-0 text-[#4f46e5]" />
                        <span className="tabular-nums">{item.dateTimeLabel}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-4 pt-3 border-t border-[#c7c4d8]/35 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#3525cd]">{t.viewDetails}</span>
                    <ArrowRight className="w-4 h-4 text-[#3525cd] group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}

      {/* Pagination Footer */}
      <footer className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-card rounded-xl px-5 py-3.5">
        <p className="text-sm text-[#464555] tabular-nums">
          Showing {startIdx}–{endIdx} of {filteredItems.length} items
        </p>
        <div className="flex items-center gap-1.5">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="px-3 py-1.5 rounded-lg border border-[#c7c4d8]/60 text-xs font-semibold text-[#464555] hover:bg-[#eff4ff] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
          >
            Previous
          </button>
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((p) => (
            <button
              key={p}
              type="button"
              onClick={() => setPage(p)}
              className={`w-9 h-9 rounded-lg text-xs font-semibold tabular-nums cursor-pointer ${
                p === safePage
                  ? 'bg-[#3525cd] text-white shadow-xs'
                  : 'text-[#464555] hover:bg-[#eff4ff]'
              }`}
            >
              {p}
            </button>
          ))}
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="px-3 py-1.5 rounded-lg border border-[#c7c4d8]/60 text-xs font-semibold text-[#464555] hover:bg-[#eff4ff] disabled:opacity-45 cursor-pointer disabled:cursor-not-allowed"
          >
            Next
          </button>
        </div>
      </footer>
    </div>
  );
}
