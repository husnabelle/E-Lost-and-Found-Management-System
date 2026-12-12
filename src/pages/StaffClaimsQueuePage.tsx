import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Handshake,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { ClaimStatus } from '../types';
import { ItemImage } from '../components/ItemImage';

export function StaffClaimsQueuePage() {
  const { claims, privateVerifications, loadPrivateVerification, updateClaimStatus, language } =
    useApp();
  const t = translations[language];

  const [statusFilter, setStatusFilter] = useState<ClaimStatus>('Pending');

  const counts = useMemo(
    () => ({
      Pending: claims.filter((c) => c.status === 'Pending').length,
      Approved: claims.filter((c) => c.status === 'Approved').length,
      Collected: claims.filter((c) => c.status === 'Collected').length,
      Rejected: claims.filter((c) => c.status === 'Rejected').length,
    }),
    [claims]
  );

  const visibleClaims = useMemo(
    () => claims.filter((c) => c.status === statusFilter),
    [claims, statusFilter]
  );

  // Load private verification answers for visible claims
  useEffect(() => {
    visibleClaims.forEach((c) => {
      if (!privateVerifications[c.itemId]) {
        loadPrivateVerification(c.itemId);
      }
    });
  }, [visibleClaims, privateVerifications, loadPrivateVerification]);

  return (
    <div className="space-y-6">
      {/* Page Header & Filter Tabs */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-bold text-[#0d1c2e]">{t.claimsQueueTitle}</h1>
          <p className="text-sm text-[#464555] mt-1">{t.claimsQueueSubtitle}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div
            role="tablist"
            aria-label="Claims queue status"
            className="inline-flex items-center p-1 rounded-xl bg-[#eff4ff] border border-[#c7c4d8]/50"
          >
            {(['Pending', 'Approved', 'Collected', 'Rejected'] as ClaimStatus[]).map((status) => (
              <button
                key={status}
                type="button"
                role="tab"
                aria-selected={statusFilter === status}
                onClick={() => setStatusFilter(status)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold tabular-nums transition-all cursor-pointer whitespace-nowrap ${
                  statusFilter === status
                    ? 'bg-[#4f46e5] text-white shadow-xs'
                    : 'text-[#464555] hover:text-[#3525cd]'
                }`}
              >
                {status} ({counts[status]})
              </button>
            ))}
          </div>

          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#464555]">
            <Clock className="w-4 h-4 text-[#3525cd]" />
            <span>MYT</span>
          </span>
        </div>
      </div>

      {/* Claims List */}
      {visibleClaims.length === 0 ? (
        <div className="glass-card rounded-xl p-10 text-center space-y-2">
          <p className="font-display text-base font-bold text-[#0d1c2e]">
            No {statusFilter.toLowerCase()} claims in queue
          </p>
          <p className="text-xs text-[#464555]">
            Switch tabs above or wait for new student ownership claims.
          </p>
        </div>
      ) : (
        <section aria-label="Claim Reviews" className="space-y-5">
          {visibleClaims.map((claim) => {
            const privateRecord = privateVerifications[claim.itemId];
            const statusColor =
              claim.status === 'Approved' || claim.status === 'Collected'
                ? 'text-[#16A34A]'
                : claim.status === 'Rejected'
                ? 'text-[#DC2626]'
                : 'text-[#D97706]';

            return (
              <article key={claim.id} className="glass-card rounded-xl p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[#c7c4d8]/40">
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 rounded-xl overflow-hidden border border-[#c7c4d8]/50 shrink-0 bg-[#eff4ff]">
                      <ItemImage
                        src={claim.itemPhotoUrl}
                        alt={claim.itemTitle}
                        compact
                      />
                    </div>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <h2 className="font-display text-base font-bold text-[#0d1c2e]">
                          {claim.itemTitle}
                        </h2>
                        <span className={`text-xs font-semibold ${statusColor}`}>
                          · {claim.status === 'Pending' ? 'Pending Review' : claim.status}
                        </span>
                      </div>
                      <p className="text-xs text-[#464555] mt-1">
                        Claimed by <strong className="text-[#0d1c2e]">{claim.claimantName}</strong>{' '}
                        · <span className="font-mono tabular-nums">{claim.claimCode}</span> ·{' '}
                        {claim.itemLocation}
                      </p>
                    </div>
                  </div>

                  {/* Decision Buttons */}
                  <div className="flex items-center gap-2.5 shrink-0">
                    {claim.status === 'Pending' && (
                      <>
                        <button
                          type="button"
                          onClick={() => updateClaimStatus(claim.id, 'Approved')}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#16A34A] hover:opacity-90 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
                        >
                          <CheckCircle2 className="w-4 h-4" />
                          <span>Approve</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => updateClaimStatus(claim.id, 'Rejected')}
                          className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#DC2626] hover:opacity-90 text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
                        >
                          <XCircle className="w-4 h-4" />
                          <span>Reject</span>
                        </button>
                      </>
                    )}
                    {claim.status === 'Approved' && (
                      <button
                        type="button"
                        onClick={() => updateClaimStatus(claim.id, 'Collected')}
                        className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg bg-[#4f46e5] hover:bg-[#3525cd] text-white text-xs font-semibold shadow-xs transition-all cursor-pointer"
                      >
                        <Handshake className="w-4 h-4" />
                        <span>Mark Collected</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* Side-by-Side Answer Comparison */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="p-4 rounded-xl bg-[#eff4ff]/85 border border-[#c7c4d8]/50 space-y-1.5">
                    <p className="text-[11px] font-semibold text-[#464555]">Claimant Answer</p>
                    <p className="text-sm text-[#0d1c2e]">"{claim.claimantAnswer}"</p>
                    <p className="text-xs text-[#464555] pt-1 border-t border-[#c7c4d8]/40">
                      Notes: {claim.ownershipDescription}
                    </p>
                  </div>

                  <div className="p-4 rounded-xl bg-[#86f2e4]/40 border border-[#006a61]/25 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-[#006f66]">
                      <ShieldCheck className="w-4 h-4" />
                      <p className="text-[11px] font-semibold">Private Verification Answer</p>
                    </div>
                    <p className="text-sm text-[#0d1c2e]">
                      {privateRecord
                        ? `"${privateRecord.privateAnswer}"`
                        : 'Private security record unavailable for this item.'}
                    </p>
                    {privateRecord?.custodyNotes && (
                      <p className="text-xs text-[#005049] pt-1 border-t border-[#006a61]/20">
                        Custody Note: {privateRecord.custodyNotes}
                      </p>
                    )}
                  </div>
                </div>
              </article>
            );
          })}
        </section>
      )}
    </div>
  );
}
