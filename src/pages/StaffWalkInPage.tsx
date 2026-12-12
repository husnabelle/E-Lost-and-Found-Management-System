import React, { useState } from 'react';
import { CheckCircle2, Lock, ShieldCheck, UserPlus } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES } from '../data/seedData';

export function StaffWalkInPage() {
  const { createItem, navigate, language } = useApp();
  const t = translations[language];

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Electronics');
  const [location, setLocation] = useState('Pondok Pengawal');
  const [shelfCode, setShelfCode] = useState('Shelf A-05');
  const [colour, setColour] = useState('');
  const [brand, setBrand] = useState('');
  const [isSensitive, setIsSensitive] = useState(false);
  const [verificationQuestion, setVerificationQuestion] = useState('');
  const [privateAnswer, setPrivateAnswer] = useState('');
  const [custodyNotes, setCustodyNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !verificationQuestion.trim() || !privateAnswer.trim()) return;
    setSubmitting(true);
    try {
      const now = new Date();
      const dd = String(now.getDate()).padStart(2, '0');
      const mm = String(now.getMonth() + 1).padStart(2, '0');
      const yyyy = now.getFullYear();
      await createItem({
        type: 'Found',
        title,
        category,
        location,
        dateTimeLabel: `${dd}/${mm}/${yyyy}, ${now.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
        })} MYT`,
        colour,
        brand,
        isSensitive,
        verificationQuestion,
        privateAnswer,
        shelfCode,
        custodyNotes,
        directCustody: true,
      });
      navigate('staff-custody');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-2xl font-bold text-[#0d1c2e]">{t.walkInTitle}</h1>
        <p className="text-sm text-[#464555] mt-1">{t.walkInSubtitle}</p>
      </div>

      <form onSubmit={handleSubmit} className="glass-card rounded-xl p-6 space-y-5">
        <div className="flex items-center justify-between pb-3 border-b border-[#c7c4d8]/35">
          <div className="flex items-center gap-2 text-[#0d1c2e]">
            <UserPlus className="w-5 h-5 text-[#3525cd]" />
            <h2 className="font-display text-base font-bold">Direct Counter Intake</h2>
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#006f66]">
            <ShieldCheck className="w-4 h-4" />
            Logs directly as In Custody
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="sm:col-span-2">
            <label htmlFor="walkin-title" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
              Item Title <span className="text-[#ba1a1a]">*</span>
            </label>
            <input
              id="walkin-title"
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Samsung Galaxy S24 Ultra (Black Case)"
              className="w-full min-h-[44px] px-3.5 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>

          <div>
            <label htmlFor="walkin-category" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
              Category
            </label>
            <select
              id="walkin-category"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            >
              {ITEM_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="walkin-location" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
              Found Location
            </label>
            <select
              id="walkin-location"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            >
              {CAMPUS_LOCATIONS.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label htmlFor="walkin-shelf" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
              Assigned Shelf / Vault Code <span className="text-[#ba1a1a]">*</span>
            </label>
            <input
              id="walkin-shelf"
              type="text"
              required
              value={shelfCode}
              onChange={(e) => setShelfCode(e.target.value)}
              placeholder="Shelf A-05 or Vault V-02"
              className="w-full min-h-[44px] px-3.5 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>

          <div>
            <label htmlFor="walkin-brand" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
              Brand &amp; Colour
            </label>
            <div className="flex gap-2">
              <input
                id="walkin-brand"
                type="text"
                value={brand}
                onChange={(e) => setBrand(e.target.value)}
                placeholder="Brand"
                className="w-1/2 min-h-[44px] px-3 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e]"
              />
              <input
                type="text"
                aria-label="Colour"
                value={colour}
                onChange={(e) => setColour(e.target.value)}
                placeholder="Colour"
                className="w-1/2 min-h-[44px] px-3 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e]"
              />
            </div>
          </div>

          <div className="sm:col-span-2 flex items-center justify-between p-3.5 rounded-xl bg-[#eff4ff] border border-[#c7c4d8]/50">
            <div className="flex items-center gap-2.5">
              <Lock className="w-4 h-4 text-[#3525cd]" />
              <div>
                <p className="text-xs font-semibold text-[#0d1c2e]">PDPA 2010 Sensitive Item</p>
                <p className="text-[11px] text-[#464555]">
                  Enable for MyKad, Matric Cards, Bank Cards, or Wallets.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={isSensitive}
              onChange={(e) => setIsSensitive(e.target.checked)}
              aria-label="Sensitive PDPA item"
              className="w-5 h-5 rounded text-[#4f46e5] focus:ring-[#4f46e5]"
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="walkin-question" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
              Verification Question <span className="text-[#ba1a1a]">*</span>
            </label>
            <input
              id="walkin-question"
              type="text"
              required
              value={verificationQuestion}
              onChange={(e) => setVerificationQuestion(e.target.value)}
              placeholder="e.g. What wallpaper appears on the lock screen?"
              className="w-full min-h-[44px] px-3.5 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>

          <div>
            <label htmlFor="walkin-answer" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
              Private Verification Answer <span className="text-[#ba1a1a]">*</span>
            </label>
            <input
              id="walkin-answer"
              type="text"
              required
              value={privateAnswer}
              onChange={(e) => setPrivateAnswer(e.target.value)}
              placeholder="Secret answer kept in security records"
              className="w-full min-h-[44px] px-3.5 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>

          <div>
            <label htmlFor="walkin-notes" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
              Internal Custody Notes
            </label>
            <input
              id="walkin-notes"
              type="text"
              value={custodyNotes}
              onChange={(e) => setCustodyNotes(e.target.value)}
              placeholder="Handed over by security patrol"
              className="w-full min-h-[44px] px-3.5 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>
        </div>

        <div className="flex justify-end gap-3 pt-2">
          <button
            type="button"
            onClick={() => navigate('staff-custody')}
            className="min-h-[44px] px-5 py-2 rounded-xl glass-card text-sm font-semibold text-[#3525cd] cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting}
            className="min-h-[44px] px-6 py-2 rounded-xl bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold flex items-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <CheckCircle2 className="w-4 h-4" />
            <span>{submitting ? 'Registering...' : 'Register Into Custody'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
