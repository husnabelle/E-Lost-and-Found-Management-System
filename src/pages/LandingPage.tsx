import React, { useState } from 'react';
import {
  Camera,
  Compass,
  GraduationCap,
  Handshake,
  LogIn,
  Mail,
  ShieldCheck,
  ShieldAlert,
  X,
  Zap,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { translations } from '../i18n';
import { DEMO_USERS } from '../data/seedData';

export function LandingPage() {
  const { language, setLanguage, signInWithGoogle, signInDemo } = useApp();
  const t = translations[language];
  const [demoModalOpen, setDemoModalOpen] = useState(false);
  const [demoEmail, setDemoEmail] = useState('aiman@kuh.edu.my');
  const [signingInGoogle, setSigningInGoogle] = useState(false);

  const handleGoogleClick = async () => {
    setSigningInGoogle(true);
    try {
      await signInWithGoogle();
    } finally {
      setSigningInGoogle(false);
    }
  };

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!demoEmail.trim()) return;
    setDemoModalOpen(false);
    signInDemo(demoEmail);
  };

  return (
    <div className="min-h-screen bg-[#f8f9ff] text-[#0d1c2e] relative overflow-x-hidden flex flex-col justify-between">
      {/* Ambient Indigo & Teal Gradient Orbs */}
      <div className="fixed inset-0 -z-10 pointer-events-none overflow-hidden">
        <div className="absolute -top-32 -left-32 w-[520px] h-[520px] rounded-full bg-[#e2dfff]/65 blur-3xl opacity-70" />
        <div className="absolute top-1/3 -right-24 w-[460px] h-[460px] rounded-full bg-[#89f5e7]/50 blur-3xl opacity-70" />
        <div className="absolute -bottom-32 left-1/3 w-[480px] h-[480px] rounded-full bg-[#dce9ff]/60 blur-3xl opacity-60" />
      </div>

      {/* Top Header */}
      <header className="sticky top-0 z-30 glass-header border-b border-white/60 shadow-sm">
        <div className="max-w-7xl mx-auto px-6 py-3 flex items-center justify-between gap-8">
          <div className="flex items-center gap-3 shrink-0">
            <div className="w-10 h-10 rounded-xl bg-[#4f46e5] flex items-center justify-center text-white shadow-sm">
              <Compass className="w-5 h-5" />
            </div>
            <span className="font-display text-xl text-[#3525cd] font-bold tracking-tight whitespace-nowrap">
              CampusFind
            </span>
          </div>

          {/* EN | BM Language Toggle */}
          <div
            aria-label="Language Toggle"
            role="group"
            className="flex items-center p-1 rounded-full bg-white/80 border border-[#c7c4d8]/60 shadow-sm shrink-0"
          >
            <button
              type="button"
              onClick={() => setLanguage('en')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer ${
                language === 'en' ? 'bg-[#4f46e5] text-white' : 'text-[#464555] hover:text-[#3525cd]'
              }`}
            >
              EN
            </button>
            <button
              type="button"
              onClick={() => setLanguage('bm')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all duration-150 cursor-pointer ${
                language === 'bm' ? 'bg-[#4f46e5] text-white' : 'text-[#464555] hover:text-[#3525cd]'
              }`}
            >
              BM
            </button>
          </div>
        </div>
      </header>

      {/* Main Hero Section */}
      <main className="flex-1 flex items-center py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-6 w-full grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          {/* Left Column */}
          <div className="lg:col-span-7 flex flex-col items-start">
            <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#3525cd] mb-5">
              <GraduationCap className="w-4 h-4" />
              <span>{t.campusName} · {t.brandSubtitle}</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl font-bold text-[#0d1c2e] tracking-tight leading-tight mb-4 max-w-xl [text-wrap:balance]">
              {t.heroTitle}
            </h1>

            <p className="text-base sm:text-lg text-[#464555] max-w-xl mb-8 leading-relaxed">
              {t.heroSubtitle}
            </p>

            {/* Primary & Secondary Sign-In Actions */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto">
              <button
                type="button"
                disabled={signingInGoogle}
                onClick={handleGoogleClick}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3 min-h-[44px] rounded-xl bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold shadow-sm transition-all duration-150 active:scale-95 disabled:opacity-60 whitespace-nowrap cursor-pointer"
              >
                <LogIn className="w-4 h-4" />
                <span>{signingInGoogle ? 'Signing in...' : t.btnGoogle}</span>
              </button>

              <button
                type="button"
                onClick={() => setDemoModalOpen(true)}
                className="inline-flex items-center justify-center gap-2.5 px-6 py-3 min-h-[44px] rounded-xl glass-card hover:bg-white text-[#3525cd] text-sm font-semibold transition-all duration-150 active:scale-95 whitespace-nowrap cursor-pointer"
              >
                <Mail className="w-4 h-4" />
                <span>{t.btnDemo}</span>
              </button>
            </div>

            {/* Trust Indicators */}
            <div className="mt-8 flex flex-wrap items-center gap-6 text-[#464555]">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#006a61]" />
                <span className="text-xs font-medium">{t.trustSecurity}</span>
              </div>
              <div className="flex items-center gap-2">
                <Zap className="w-4 h-4 text-[#3525cd]" />
                <span className="text-xs font-medium">{t.trustAlerts}</span>
              </div>
            </div>
          </div>

          {/* Right Column: 3-Step Glassmorphic Card */}
          <div className="lg:col-span-5">
            <div className="glass-card rounded-xl p-6 sm:p-8">
              <div className="flex items-center justify-between mb-6">
                <h2 className="font-display text-xl font-bold text-[#0d1c2e]">{t.howTitle}</h2>
                <span className="text-xs font-semibold text-[#006f66]">{t.howBadge}</span>
              </div>

              <div className="flex flex-col gap-4">
                <div className="flex items-start gap-4 p-4 rounded-xl bg-white/75 border border-white/80">
                  <div className="w-11 h-11 rounded-xl bg-[#e2dfff] flex items-center justify-center text-[#3525cd] shrink-0">
                    <Camera className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-[#3525cd]">01</span>
                    <h3 className="font-display text-base font-semibold text-[#0d1c2e] mt-0.5">
                      {t.step1Title}
                    </h3>
                    <p className="text-sm text-[#464555] mt-1">{t.step1Desc}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-xl bg-white/75 border border-white/80">
                  <div className="w-11 h-11 rounded-xl bg-[#86f2e4] flex items-center justify-center text-[#006f66] shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-[#006a61]">02</span>
                    <h3 className="font-display text-base font-semibold text-[#0d1c2e] mt-0.5">
                      {t.step2Title}
                    </h3>
                    <p className="text-sm text-[#464555] mt-1">{t.step2Desc}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4 p-4 rounded-xl bg-white/75 border border-white/80">
                  <div className="w-11 h-11 rounded-xl bg-[#e2dfff] flex items-center justify-center text-[#3525cd] shrink-0">
                    <Handshake className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-[11px] font-semibold text-[#3525cd]">03</span>
                    <h3 className="font-display text-base font-semibold text-[#0d1c2e] mt-0.5">
                      {t.step3Title}
                    </h3>
                    <p className="text-sm text-[#464555] mt-1">{t.step3Desc}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* PDPA 2010 Privacy Notice Footer */}
      <footer className="w-full px-6 pb-6 pt-2">
        <div className="max-w-7xl mx-auto glass-card rounded-xl px-6 py-4 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="w-9 h-9 rounded-lg bg-[#86f2e4]/80 text-[#006f66] flex items-center justify-center shrink-0">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div>
              <p className="text-sm font-semibold text-[#0d1c2e]">{t.pdpaTitle}</p>
              <p className="text-xs text-[#464555] mt-0.5">{t.pdpaDesc}</p>
            </div>
          </div>
          <span className="text-xs font-semibold text-[#464555] shrink-0">
            © 2026 Kolej Universiti Harapan
          </span>
        </div>
      </footer>

      {/* Demo Mode Email Sign-In Modal */}
      {demoModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#0d1c2e]/30 backdrop-blur-sm px-4">
          <div className="glass-elevated rounded-xl max-w-md w-full p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-bold text-[#0d1c2e]">
                Demo Mode: Email Sign-In
              </h3>
              <button
                type="button"
                onClick={() => setDemoModalOpen(false)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-full hover:bg-[#eff4ff] flex items-center justify-center text-[#464555] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-sm text-[#464555]">
              Select a pre-configured KUH role account or enter your campus email to preview CampusFind.
            </p>

            {/* Quick Role Selector */}
            <div className="grid grid-cols-1 gap-2">
              {Object.values(DEMO_USERS).map((demoUser) => (
                <button
                  key={demoUser.email}
                  type="button"
                  onClick={() => setDemoEmail(demoUser.email)}
                  className={`flex items-center justify-between p-3 rounded-lg border text-left transition-all cursor-pointer ${
                    demoEmail === demoUser.email
                      ? 'bg-[#eff4ff] border-[#4f46e5] text-[#0d1c2e]'
                      : 'bg-white/70 border-[#c7c4d8]/60 hover:bg-[#eff4ff]/60'
                  }`}
                >
                  <div>
                    <p className="text-sm font-semibold text-[#0d1c2e]">{demoUser.displayName}</p>
                    <p className="text-xs text-[#464555]">{demoUser.email}</p>
                  </div>
                  <span className="text-xs font-semibold text-[#3525cd] capitalize">
                    {demoUser.role}
                  </span>
                </button>
              ))}
            </div>

            <form onSubmit={handleDemoSubmit} className="space-y-4 pt-1">
              <div>
                <label htmlFor="demo-email" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
                  Campus Email
                </label>
                <input
                  id="demo-email"
                  type="email"
                  required
                  value={demoEmail}
                  onChange={(e) => setDemoEmail(e.target.value)}
                  placeholder="student@kuh.edu.my"
                  className="w-full min-h-[44px] px-3.5 rounded-lg bg-white border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
                />
              </div>
              <button
                type="submit"
                className="w-full min-h-[44px] rounded-xl bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold transition-all cursor-pointer"
              >
                Continue to CampusFind
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
