import React, { useState } from 'react';
import { ShieldCheck, UserCheck } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { DEMO_USERS, IMAGES } from '../data/seedData';

export function ProfilePage() {
  const { user, isDemoSession, language, setLanguage, updateProfileDisplay, switchDemoRole, navigate } =
    useApp();

  const [displayName, setDisplayName] = useState(user?.displayName || '');
  const [faculty, setFaculty] = useState(user?.faculty || 'Kolej Universiti Harapan');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await updateProfileDisplay(displayName, faculty);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="font-display text-3xl font-bold text-[#0d1c2e]">Profile &amp; Preferences</h1>
        <p className="text-sm text-[#464555] mt-1">
          Manage your Kolej Universiti Harapan (KUH) CampusFind account details.
        </p>
      </div>

      {/* Identity Card */}
      <section className="glass-card rounded-xl p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <img
            src={user.avatarUrl || IMAGES.studentAvatar}
            alt={user.displayName}
            referrerPolicy="no-referrer"
            className="w-16 h-16 rounded-full object-cover border-2 border-[#e2dfff]"
          />
          <div>
            <h2 className="font-display text-xl font-bold text-[#0d1c2e]">{user.displayName}</h2>
            <p className="text-sm text-[#464555]">{user.email}</p>
            <div className="flex items-center gap-2 text-xs font-semibold text-[#3525cd] mt-1 capitalize">
              <ShieldCheck className="w-4 h-4" />
              <span>{user.role} Account</span>
              {isDemoSession && <span>· Demo Mode</span>}
            </div>
          </div>
        </div>

        {(user.role === 'security' || user.role === 'admin') && (
          <button
            type="button"
            onClick={() => navigate('staff-claims')}
            className="px-4 py-2.5 rounded-xl bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold cursor-pointer whitespace-nowrap"
          >
            Open Staff Portal
          </button>
        )}
      </section>

      {/* Edit Profile Form */}
      <form onSubmit={handleSave} className="glass-card rounded-xl p-6 space-y-4">
        <h3 className="font-display text-base font-bold text-[#0d1c2e]">Account Details</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="profile-name" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
              Display Name
            </label>
            <input
              id="profile-name"
              type="text"
              required
              maxLength={80}
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>
          <div>
            <label htmlFor="profile-faculty" className="block text-xs font-semibold text-[#0d1c2e] mb-1.5">
              Faculty / Department
            </label>
            <input
              id="profile-faculty"
              type="text"
              maxLength={120}
              value={faculty}
              onChange={(e) => setFaculty(e.target.value)}
              className="w-full min-h-[44px] px-3.5 rounded-lg bg-white/85 border border-[#c7c4d8] text-sm text-[#0d1c2e] focus:outline-none focus:ring-2 focus:ring-[#4f46e5]"
            />
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-[#c7c4d8]/35">
          <div className="flex items-center gap-3">
            <span className="text-xs font-semibold text-[#464555]">Language:</span>
            <div className="inline-flex p-1 rounded-lg bg-[#eff4ff]">
              <button
                type="button"
                onClick={() => setLanguage('en')}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  language === 'en' ? 'bg-white text-[#3525cd] shadow-xs' : 'text-[#464555]'
                }`}
              >
                English
              </button>
              <button
                type="button"
                onClick={() => setLanguage('bm')}
                className={`px-3 py-1 rounded-md text-xs font-semibold cursor-pointer ${
                  language === 'bm' ? 'bg-white text-[#3525cd] shadow-xs' : 'text-[#464555]'
                }`}
              >
                Bahasa Melayu
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="min-h-[44px] px-6 py-2 rounded-xl bg-[#4f46e5] hover:bg-[#3525cd] text-white text-sm font-semibold cursor-pointer disabled:opacity-60"
          >
            {saving ? 'Saving...' : 'Save Preferences'}
          </button>
        </div>
      </form>

      {/* Demo Role Switcher when in Demo Mode */}
      {isDemoSession && (
        <section className="glass-card rounded-xl p-6 space-y-4">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#3525cd]" />
            <h3 className="font-display text-base font-bold text-[#0d1c2e]">
              Switch Demo Role Account
            </h3>
          </div>
          <p className="text-xs text-[#464555]">
            Preview CampusFind as a Student, Security Officer (Pondok Pengawal), or Admin.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            {Object.values(DEMO_USERS).map((demo) => {
              const active = user.email === demo.email;
              return (
                <button
                  key={demo.email}
                  type="button"
                  onClick={() => switchDemoRole(demo.email)}
                  className={`p-3.5 rounded-xl border text-left transition-all cursor-pointer ${
                    active
                      ? 'bg-[#eff4ff] border-[#4f46e5]'
                      : 'bg-white/75 border-[#c7c4d8]/50 hover:bg-[#eff4ff]/70'
                  }`}
                >
                  <p className="text-sm font-bold text-[#0d1c2e] capitalize">{demo.role}</p>
                  <p className="text-xs text-[#464555] mt-0.5 truncate">{demo.email}</p>
                </button>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
