import React, { useState } from 'react';
import {
  Camera,
  EyeOff,
  Lock,
  Package,
  Send,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { CAMPUS_LOCATIONS, ITEM_CATEGORIES } from '../data/seedData';
import { ItemType } from '../types';

async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxDim = 720;
        let { width, height } = img;
        if (width > maxDim || height > maxDim) {
          if (width > height) {
            height = Math.round((height * maxDim) / width);
            width = maxDim;
          } else {
            width = Math.round((width * maxDim) / height);
            height = maxDim;
          }
        }
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          resolve(String(reader.result));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', 0.78));
      };
      img.onerror = () => reject(new Error('Invalid image file.'));
      img.src = String(reader.result);
    };
    reader.onerror = () => reject(new Error('Could not read file.'));
    reader.readAsDataURL(file);
  });
}

function getDefaultMytDate(): string {
  const now = new Date();
  const dd = String(now.getDate()).padStart(2, '0');
  const mm = String(now.getMonth() + 1).padStart(2, '0');
  const yyyy = now.getFullYear();
  const hh = String(now.getHours()).padStart(2, '0');
  const min = String(now.getMinutes()).padStart(2, '0');
  return `${dd}/${mm}/${yyyy} ${hh}:${min} MYT`;
}

export function ReportItemPage() {
  const { initialReportType, language, createItem, navigate, showToast } = useApp();
  const t = translations[language];

  const [reportType, setReportType] = useState<ItemType>(initialReportType);
  const [photoDataUrl, setPhotoDataUrl] = useState<string>('');
  const [isSensitive, setIsSensitive] = useState(false);
  const [aiLoading, setAiLoading] = useState(false);
  const [aiStatusMsg, setAiStatusMsg] = useState('');

  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('');
  const [dateTimeLabel, setDateTimeLabel] = useState(getDefaultMytDate);
  const [location, setLocation] = useState('');
  const [locationDetail, setLocationDetail] = useState('');
  const [colour, setColour] = useState('');
  const [brand, setBrand] = useState('');
  const [description, setDescription] = useState('');
  const [verificationQuestion, setVerificationQuestion] = useState('');
  const [privateAnswer, setPrivateAnswer] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      showToast('Photo exceeds 5MB limit.', 'error');
      return;
    }
    try {
      const compressed = await compressImageToDataUrl(file);
      setPhotoDataUrl(compressed);
      setAiStatusMsg('');
    } catch {
      showToast('Unable to process selected image.', 'error');
    }
  };

  const handleTogglePdpa = (checked: boolean) => {
    setIsSensitive(checked);
    if (checked) {
      setAiStatusMsg('AI auto-fill disabled for PDPA sensitive item protection.');
    } else {
      setAiStatusMsg('');
    }
  };

  const handleAiAutofill = async () => {
    if (isSensitive) return;
    if (!photoDataUrl) {
      setAiStatusMsg('Please upload an item photo first so Gemini can analyze it.');
      showToast('Upload a photo first for AI Photo Auto-fill.', 'info');
      return;
    }

    setAiLoading(true);
    setAiStatusMsg('Analyzing photo with Gemini...');
    try {
      const res = await fetch('/api/ai-autofill', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ imageDataUrl: photoDataUrl }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'AI analysis failed');
      }
      if (data.title) setTitle(String(data.title));
      if (data.category && ITEM_CATEGORIES.includes(String(data.category))) {
        setCategory(String(data.category));
      } else if (data.category) {
        setCategory('Other');
      }
      if (data.colour) setColour(String(data.colour));
      if (data.brand) setBrand(String(data.brand));
      if (data.description) setDescription(String(data.description));
      if (data.suggestedQuestion && !verificationQuestion) {
        setVerificationQuestion(String(data.suggestedQuestion));
      }
      setAiStatusMsg('Fields auto-filled from photo!');
      showToast('AI Photo Auto-fill completed.');
    } catch (error) {
      const msg = error instanceof Error ? error.message : 'Unable to analyze photo.';
      setAiStatusMsg(msg);
      showToast(msg, 'error');
    } finally {
      setAiLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !category || !location || !verificationQuestion.trim() || !privateAnswer.trim()) {
      showToast('Please complete all required fields.', 'warning');
      return;
    }
    setSubmitting(true);
    try {
      const created = await createItem({
        type: reportType,
        title,
        category,
        location,
        locationDetail,
        dateTimeLabel,
        colour,
        brand,
        description,
        photoUrl: isSensitive ? '' : photoDataUrl,
        isSensitive,
        verificationQuestion,
        privateAnswer,
      });
      navigate('item-detail', { itemId: created.id });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header & Segmented Toggle */}
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <div>
          <h1 className="font-display text-3xl font-bold text-[#0d1c2e]">{t.reportTitle}</h1>
          <p className="text-sm text-[#464555] mt-1">{t.reportSubtitle}</p>
        </div>

        <div
          role="tablist"
          aria-label="Report type"
          className="inline-flex p-1 rounded-xl glass-card self-start md:self-auto"
        >
          <button
            type="button"
            role="tab"
            aria-selected={reportType === 'Lost'}
            onClick={() => setReportType('Lost')}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
              reportType === 'Lost'
                ? 'bg-[#4f46e5] text-white shadow-xs'
                : 'text-[#464555] hover:text-[#0d1c2e]'
            }`}
          >
            {t.tabReportLost}
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={reportType === 'Found'}
            onClick={() => setReportType('Found')}
            className={`px-5 py-2 rounded-lg text-sm font-semibold transition-all duration-150 cursor-pointer whitespace-nowrap ${
              reportType === 'Found'
                ? 'bg-[#4f46e5] text-white shadow-xs'
                : 'text-[#464555] hover:text-[#0d1c2e]'
            }`}
          >
            {t.tabReportFound}
          </button>
        </div>
      </div>

      {/* Teal Custody Reminder Banner (shown when Report Found is selected) */}
      {reportType === 'Found' && (
        <div className="rounded-xl bg-[#86f2e4]/70 border border-[#006a61]/20 px-5 py-3.5 flex items-center gap-3 shadow-xs">
          <div className="w-9 h-9 rounded-lg bg-[#006a61] text-white flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <p className="text-sm font-semibold text-[#006f66]">{t.custodyReminder}</p>
        </div>
      )}

      {/* Two-Column Desktop Form */}
      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (5 cols) */}
        <div className="lg:col-span-5 flex flex-col gap-6">
          {/* Frosted-Glass Photo Uploader */}
          <div className="glass-card rounded-xl p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-display text-base font-bold text-[#0d1c2e]">Item Photo</h2>
              <span className="text-xs font-medium text-[#464555]">JPG / PNG · max 5MB</span>
            </div>

            <label
              htmlFor="photo-upload"
              className="group relative flex flex-col items-center justify-center w-full h-64 rounded-xl border-2 border-dashed border-[#c7c4d8] hover:border-[#4f46e5] bg-[#eff4ff]/50 hover:bg-[#eff4ff] transition-all cursor-pointer overflow-hidden"
            >
              {isSensitive ? (
                <div className="flex flex-col items-center justify-center text-center px-6">
                  <Lock className="w-9 h-9 text-[#3525cd] mb-2" />
                  <p className="text-sm font-semibold text-[#0d1c2e]">Photo hidden under PDPA 2010</p>
                  <p className="text-xs text-[#464555] mt-1">
                    Sensitive IDs and wallets do not publish public thumbnails.
                  </p>
                </div>
              ) : photoDataUrl ? (
                <img
                  src={photoDataUrl}
                  alt="Uploaded item preview"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center text-center px-4">
                  <div className="w-14 h-14 rounded-full bg-[#e2dfff]/80 text-[#3525cd] flex items-center justify-center mb-3 group-hover:scale-105 transition-transform">
                    <Camera className="w-7 h-7" />
                  </div>
                  <p className="text-sm font-semibold text-[#0d1c2e]">Tap or drag photo here</p>
                  <p className="text-xs text-[#464555] mt-1">
                    Clear photo helps owners identify their item faster
                  </p>
                </div>
              )}
              <input
                id="photo-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handlePhotoSelect}
                className="hidden"
              />
            </label>

            {/* AI Photo Auto-fill (Gemini) */}
            <button
              type="button"
              disabled={isSensitive || aiLoading}
              onClick={handleAiAutofill}
              className="mt-4 w-full min-h-[44px] px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#4f46e5] to-[#006a61] text-white text-sm font-semibold flex items-center justify-center gap-2 shadow-sm hover:opacity-95 transition-all disabled:opacity-45 disabled:cursor-not-allowed cursor-pointer"
            >
              <Sparkles className="w-4 h-4" />
              <span>{aiLoading ? 'Analyzing Photo...' : 'AI Photo Auto-fill (Gemini)'}</span>
            </button>

            {aiStatusMsg && (
              <p className="mt-2 text-xs text-[#006a61] text-center font-medium">{aiStatusMsg}</p>
            )}
          </div>

          {/* Sensitive Item PDPA Privacy Toggle Card */}
          <div className="glass-card rounded-xl p-6">
            <div className="flex items-start justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#ffdbcc] text-[#7e3000] flex items-center justify-center shrink-0 mt-0.5">
                  <ShieldAlert className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-display text-sm font-bold text-[#0d1c2e]">
                    Sensitive Item (MyKad / Matric Card / Wallet)
                  </h3>
                  <p className="text-xs text-[#464555] mt-1 leading-relaxed">
                    PDPA Privacy Protection: Enabling this disables AI auto-fill and hides public
                    photo &amp; personal details from the campus feed.
                  </p>
                </div>
              </div>

              <label className="relative inline-flex items-center cursor-pointer shrink-0 mt-1">
                <input
                  type="checkbox"
                  checked={isSensitive}
                  onChange={(e) => handleTogglePdpa(e.target.checked)}
                  aria-label="Toggle PDPA sensitive item protection"
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-[#c7c4d8] peer-focus:outline-none peer-focus:ring-2 peer-focus:ring-[#4f46e5] rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#4f46e5]" />
              </label>
            </div>
          </div>
        </div>

        {/* Right Column (7 cols) */}
        <div className="lg:col-span-7 flex flex-col gap-6">
          {/* Item Details Card */}
          <div className="glass-card rounded-xl p-6">
            <div className="flex items-center gap-2.5 mb-5">
              <Package className="w-5 h-5 text-[#3525cd]" />
              <h2 className="font-display text-base font-bold text-[#0d1c2e]">Item Details</h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <label htmlFor="item-title" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
                  Title <span className="text-[#ba1a1a]">*</span>
                </label>
                <input
                  id="item-title"
                  type="text"
                  required
                  maxLength={140}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Black Sony WH-1000XM4 Headphones"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>

              <div>
                <label htmlFor="item-category" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
                  Category <span className="text-[#ba1a1a]">*</span>
                </label>
                <select
                  id="item-category"
                  required
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                >
                  <option value="" disabled>
                    Select category
                  </option>
                  {ITEM_CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="item-datetime" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
                  Date/Time (DD/MM/YYYY MYT) <span className="text-[#ba1a1a]">*</span>
                </label>
                <input
                  id="item-datetime"
                  type="text"
                  required
                  maxLength={60}
                  value={dateTimeLabel}
                  onChange={(e) => setDateTimeLabel(e.target.value)}
                  placeholder="12/12/2026 14:30 MYT"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] tabular-nums focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>

              <div>
                <label htmlFor="item-location" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
                  Location <span className="text-[#ba1a1a]">*</span>
                </label>
                <select
                  id="item-location"
                  required
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                >
                  <option value="" disabled>
                    Select campus zone
                  </option>
                  {CAMPUS_LOCATIONS.map((loc) => (
                    <option key={loc} value={loc}>
                      {loc}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="item-location-detail" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
                  Location Detail
                </label>
                <input
                  id="item-location-detail"
                  type="text"
                  maxLength={160}
                  value={locationDetail}
                  onChange={(e) => setLocationDetail(e.target.value)}
                  placeholder="e.g. Level 2, Quiet Study Desk 14"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>

              <div>
                <label htmlFor="item-colour" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
                  Colour
                </label>
                <input
                  id="item-colour"
                  type="text"
                  maxLength={60}
                  value={colour}
                  onChange={(e) => setColour(e.target.value)}
                  placeholder="e.g. Matte Black"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>

              <div>
                <label htmlFor="item-brand" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
                  Brand
                </label>
                <input
                  id="item-brand"
                  type="text"
                  maxLength={60}
                  value={brand}
                  onChange={(e) => setBrand(e.target.value)}
                  placeholder="e.g. Sony"
                  className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>

              <div className="md:col-span-2">
                <label htmlFor="item-description" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
                  Description
                </label>
                <textarea
                  id="item-description"
                  rows={3}
                  maxLength={800}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Any distinguishing marks, stickers, or condition notes..."
                  className="w-full px-3.5 py-2.5 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5] resize-none"
                />
              </div>
            </div>
          </div>

          {/* Ownership Verification Card */}
          <div className="glass-card rounded-xl p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <Lock className="w-5 h-5 text-[#3525cd]" />
                <h2 className="font-display text-base font-bold text-[#0d1c2e]">
                  Ownership Verification
                </h2>
              </div>
              <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#3525cd]">
                <EyeOff className="w-3.5 h-3.5" />
                Hidden from public view
              </span>
            </div>

            <div>
              <label htmlFor="verify-question" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
                Verification Question <span className="text-[#ba1a1a]">*</span>
              </label>
              <input
                id="verify-question"
                type="text"
                required
                maxLength={240}
                value={verificationQuestion}
                onChange={(e) => setVerificationQuestion(e.target.value)}
                placeholder="e.g. What sticker is on the inside of the headphone case?"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
            </div>

            <div>
              <label htmlFor="verify-answer" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
                Private Answer <span className="text-[#ba1a1a]">*</span>
              </label>
              <input
                id="verify-answer"
                type="text"
                required
                maxLength={300}
                value={privateAnswer}
                onChange={(e) => setPrivateAnswer(e.target.value)}
                placeholder="e.g. Blue KUH Robotics Club sticker"
                className="w-full min-h-[44px] px-3.5 py-2 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
              />
              <p className="text-xs text-[#464555] mt-1.5">
                Only visible to KUH Security (Pondok Pengawal) to verify the rightful owner.
              </p>
            </div>
          </div>

          {/* Submit Actions */}
          <div className="flex items-center justify-end gap-4">
            <button
              type="button"
              onClick={() => navigate('feed')}
              className="min-h-[44px] px-6 py-2.5 rounded-xl glass-card text-[#3525cd] text-sm font-semibold hover:bg-white transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="min-h-[44px] px-8 py-2.5 rounded-xl bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold shadow-sm transition-all flex items-center gap-2 disabled:opacity-60 cursor-pointer"
            >
              <Send className="w-4 h-4" />
              <span>
                {submitting
                  ? 'Submitting...'
                  : reportType === 'Lost'
                  ? 'Submit Lost Report'
                  : 'Submit Found Report'}
              </span>
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
