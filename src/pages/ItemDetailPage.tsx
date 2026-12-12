import React, { useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Info,
  MapPin,
  Send,
  ShieldCheck,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { ItemImage } from '../components/ItemImage';

export function ItemDetailPage() {
  const { items, claims, user, selectedItemId, language, navigate, submitClaim } = useApp();
  const t = translations[language];

  const item = items.find((i) => i.id === selectedItemId) || items[0];
  const existingClaim = claims.find(
    (c) => item && c.itemId === item.id && c.claimantUid === user?.uid
  );

  const [claimAnswer, setClaimAnswer] = useState('');
  const [ownershipDescription, setOwnershipDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  if (!item) {
    return (
      <div className="glass-card rounded-xl p-10 text-center space-y-4">
        <p className="font-display text-lg font-bold text-[#0d1c2e]">Item not found</p>
        <button
          type="button"
          onClick={() => navigate('feed')}
          className="px-5 py-2.5 rounded-xl bg-[#4f46e5] text-white text-sm font-semibold cursor-pointer"
        >
          {t.backToFeed}
        </button>
      </div>
    );
  }

  const handleClaimSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimAnswer.trim() || !ownershipDescription.trim()) return;
    setSubmitting(true);
    try {
      await submitClaim({
        item,
        claimantAnswer: claimAnswer,
        ownershipDescription,
      });
      setSubmitted(true);
    } finally {
      setSubmitting(false);
    }
  };

  const statusTextColor =
    item.status === 'Returned'
      ? 'text-[#16A34A]'
      : item.status === 'In Custody'
      ? 'text-[#D97706]'
      : item.status === 'Expired'
      ? 'text-[#DC2626]'
      : 'text-[#2563EB]';

  return (
    <div className="space-y-6">
      {/* Back to Feed Bar */}
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={() => navigate('feed')}
          className="inline-flex items-center gap-2 text-sm font-semibold text-[#464555] hover:text-[#3525cd] transition-colors cursor-pointer"
        >
          <span>{t.backToFeed}</span>
        </button>
        <span className="text-xs text-[#464555] hidden sm:inline">
          Kolej Universiti Harapan · Smart Lost &amp; Found
        </span>
      </div>

      {/* Two-Column Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (7 cols) */}
        <div className="lg:col-span-7 space-y-6">
          <section className="glass-card rounded-xl p-4 sm:p-5">
            <div className="relative rounded-xl overflow-hidden bg-[#eff4ff] aspect-[4/3]">
              <ItemImage
                src={item.photoUrl}
                alt={item.title}
                isSensitive={item.isSensitive}
                className="w-full h-full object-cover"
              />
              <div className="absolute top-4 left-4">
                <span className="inline-flex items-center px-3 py-1.5 rounded-lg glass-elevated text-xs font-mono font-semibold text-[#0d1c2e] tabular-nums">
                  ID: {item.itemCode}
                </span>
              </div>
              <div className="absolute top-4 right-4">
                <span
                  className={`inline-flex items-center px-3 py-1.5 rounded-lg bg-white/95 text-xs font-semibold shadow-sm ${statusTextColor}`}
                >
                  {item.status}
                </span>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h1 className="font-display text-2xl font-bold text-[#0d1c2e]">{item.title}</h1>
                <p className="text-sm text-[#464555] mt-1">
                  {item.type === 'Found'
                    ? 'Found item logged in CampusFind'
                    : 'Lost item reported by KUH community member'}
                </p>
              </div>
              <span className="text-xs font-semibold text-[#3525cd]">{item.category}</span>
            </div>
            {item.description && (
              <p className="text-sm text-[#464555] mt-3 leading-relaxed border-t border-[#c7c4d8]/35 pt-3">
                {item.description}
              </p>
            )}
          </section>

          {/* Metadata Card */}
          <section className="glass-card rounded-xl p-6">
            <h2 className="font-display text-base font-bold text-[#0d1c2e] mb-4 flex items-center gap-2">
              <Info className="w-5 h-5 text-[#3525cd]" />
              <span>Item Details</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="p-3.5 rounded-xl bg-white/75 border border-[#c7c4d8]/45">
                <p className="text-[11px] font-semibold text-[#464555]">
                  {item.type === 'Found' ? 'Location Found' : 'Last Seen Location'}
                </p>
                <p className="text-sm font-medium text-[#0d1c2e] mt-1 flex items-start gap-1.5">
                  <MapPin className="w-4 h-4 text-[#3525cd] shrink-0 mt-0.5" />
                  <span>{item.locationDetail || item.location}</span>
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/75 border border-[#c7c4d8]/45">
                <p className="text-[11px] font-semibold text-[#464555]">Date &amp; Time</p>
                <p className="text-sm font-medium text-[#0d1c2e] mt-1 flex items-start gap-1.5 tabular-nums">
                  <Clock className="w-4 h-4 text-[#3525cd] shrink-0 mt-0.5" />
                  <span>{item.dateTimeLabel}</span>
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/75 border border-[#c7c4d8]/45">
                <p className="text-[11px] font-semibold text-[#464555]">Colour</p>
                <p className="text-sm font-medium text-[#0d1c2e] mt-1">
                  {item.colour || 'Not specified'}
                </p>
              </div>

              <div className="p-3.5 rounded-xl bg-white/75 border border-[#c7c4d8]/45">
                <p className="text-[11px] font-semibold text-[#464555]">Brand</p>
                <p className="text-sm font-medium text-[#0d1c2e] mt-1">
                  {item.brand || 'Unbranded'}
                </p>
              </div>

              <div className="sm:col-span-2 p-3.5 rounded-xl bg-white/75 border border-[#c7c4d8]/45 flex items-center justify-between">
                <div>
                  <p className="text-[11px] font-semibold text-[#464555]">Reporter</p>
                  <p className="text-sm font-medium text-[#0d1c2e] mt-0.5">{item.reporterName}</p>
                </div>
                <span className="text-xs font-semibold text-[#464555]">Verified KUH Member</span>
              </div>
            </div>
          </section>
        </div>

        {/* Right Column (5 cols) */}
        <div className="lg:col-span-5 space-y-6">
          {/* Teal Pondok Pengawal Custody Card */}
          <section className="rounded-xl p-5 bg-[#86f2e4]/60 backdrop-blur-md border border-[#006a61]/20 shadow-sm">
            <div className="flex items-start gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#006a61] text-white flex items-center justify-center shrink-0 shadow-xs">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <h2 className="font-display text-base font-bold text-[#006f66]">
                  Pondok Pengawal Custody
                </h2>
                <p className="text-sm text-[#005049] mt-1.5 leading-relaxed">
                  {item.status === 'In Custody'
                    ? `Held safely at Pondok Pengawal · ${item.shelfCode || 'Shelf A-01'} · Received by ${
                        item.custodyOfficer || 'Encik Razak'
                      } — Bring your KUH Student/Staff ID upon claim approval.`
                    : item.type === 'Found'
                    ? 'Awaiting physical handover to Pondok Pengawal. Submit a claim below to verify ownership.'
                    : 'If you have found this lost item, please hand it over to Pondok Pengawal Utama.'}
                </p>
              </div>
            </div>
          </section>

          {/* Claim This Item Card */}
          <section className="glass-card rounded-xl p-6">
            <div className="mb-5">
              <h2 className="font-display text-xl font-bold text-[#0d1c2e]">
                {item.type === 'Found' ? 'Claim This Item' : 'Report Found Match / Claim'}
              </h2>
              <p className="text-xs text-[#464555] mt-1">
                Answer the verification question below so Pondok Pengawal can confirm ownership.
              </p>
            </div>

            {item.status === 'Returned' || item.status === 'Closed' || item.status === 'Expired' ? (
              <div className="p-4 rounded-xl bg-[#eff4ff] border border-[#c7c4d8]/50 text-sm text-[#464555]">
                This record is marked as <strong className="text-[#0d1c2e]">{item.status}</strong> and is no longer accepting new claims.
              </div>
            ) : existingClaim || submitted ? (
              <div className="p-4 rounded-xl bg-[#16A34A]/10 border border-[#16A34A]/25 text-[#16A34A] flex items-start gap-2.5">
                <CheckCircle2 className="w-5 h-5 shrink-0 mt-0.5" />
                <div>
                  <p className="text-sm font-semibold">Claim submitted for verification</p>
                  <p className="text-xs mt-0.5 text-[#0d1c2e]">
                    Pondok Pengawal will review your response and notify you via CampusFind.
                  </p>
                  <button
                    type="button"
                    onClick={() => navigate('my-reports')}
                    className="mt-3 text-xs font-semibold text-[#3525cd] hover:underline cursor-pointer"
                  >
                    Track status in My Activity →
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleClaimSubmit} className="space-y-5">
                <div className="p-4 rounded-xl bg-[#e2dfff]/45 border border-[#3525cd]/15">
                  <p className="text-[11px] font-semibold text-[#3525cd]">Verification Question</p>
                  <p className="font-display text-base font-bold text-[#0d1c2e] mt-1">
                    {item.verificationQuestion}
                  </p>
                </div>

                <div>
                  <label htmlFor="claim-answer" className="block text-sm font-semibold text-[#0d1c2e] mb-1.5">
                    Your Answer <span className="text-[#ba1a1a]">*</span>
                  </label>
                  <input
                    id="claim-answer"
                    type="text"
                    required
                    maxLength={300}
                    value={claimAnswer}
                    onChange={(e) => setClaimAnswer(e.target.value)}
                    placeholder="e.g., Blue star sticker or KUH club logo"
                    className="w-full min-h-[44px] px-4 rounded-xl bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label htmlFor="claim-description" className="block text-sm font-semibold text-[#0d1c2e]">
                      Ownership Description <span className="text-[#ba1a1a]">*</span>
                    </label>
                    <span className="text-xs text-[#464555] tabular-nums">
                      {ownershipDescription.length}/500
                    </span>
                  </div>
                  <textarea
                    id="claim-description"
                    rows={4}
                    required
                    maxLength={500}
                    value={ownershipDescription}
                    onChange={(e) => setOwnershipDescription(e.target.value)}
                    placeholder="Describe any scratches, dents, or unique marks on the item..."
                    className="w-full p-4 rounded-xl bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5] resize-none"
                  />
                </div>

                <button
                  type="submit"
                  disabled={submitting}
                  className="w-full min-h-[44px] px-6 py-3 rounded-xl bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold shadow-sm transition-all flex items-center justify-center gap-2 disabled:opacity-60 cursor-pointer"
                >
                  <span>{submitting ? 'Submitting...' : 'Submit Claim'}</span>
                  <Send className="w-4 h-4" />
                </button>
              </form>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
