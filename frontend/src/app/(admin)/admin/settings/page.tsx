'use client';

import React, { useState, useEffect } from 'react';
import { authStore } from '@/store/auth-store';

interface PolicySettings {
  institutionName: string;
  portalEmail: string;
  campusCode: string;
  maxConcurrentActiveBookings: number;
  maxAdvanceBookingDays: number;
  autoApproveStudentTier1: boolean;
  enableOverdueAlerts: boolean;
  requireApprovalForLaptops: boolean;
}

const DEFAULT_POLICY_RULES = {
  maxConcurrentActiveBookings: 3,
  maxAdvanceBookingDays: 30,
  autoApproveStudentTier1: true,
  enableOverdueAlerts: true,
  requireApprovalForLaptops: true,
};

const DEFAULT_SETTINGS: PolicySettings = {
  institutionName: '',
  portalEmail: '',
  campusCode: '',
  ...DEFAULT_POLICY_RULES,
};

export default function AdminSettingsPage() {
  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState<PolicySettings>(DEFAULT_SETTINGS);
  const [baseline, setBaseline] = useState<PolicySettings>(DEFAULT_SETTINGS);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [copiedPartition, setCopiedPartition] = useState(false);

  useEffect(() => {
    setMounted(true);
    const user = authStore.getState().user;

    let stored: any = null;
    try {
      const raw = localStorage.getItem('resourcehub_campus_settings');
      if (raw) stored = JSON.parse(raw);
    } catch (e) {
      console.warn('Failed to parse stored settings', e);
    }

    const hydrated: PolicySettings = {
      institutionName: user?.universityName || stored?.institutionName || '',
      portalEmail: user?.email || stored?.portalEmail || '',
      campusCode: user?.universityCode || stored?.campusCode || '',
      maxConcurrentActiveBookings:
        stored?.maxConcurrentActiveBookings ?? DEFAULT_POLICY_RULES.maxConcurrentActiveBookings,
      maxAdvanceBookingDays:
        stored?.maxAdvanceBookingDays ?? DEFAULT_POLICY_RULES.maxAdvanceBookingDays,
      autoApproveStudentTier1:
        stored?.autoApproveStudentTier1 ?? DEFAULT_POLICY_RULES.autoApproveStudentTier1,
      enableOverdueAlerts:
        stored?.enableOverdueAlerts ?? DEFAULT_POLICY_RULES.enableOverdueAlerts,
      requireApprovalForLaptops:
        stored?.requireApprovalForLaptops ?? DEFAULT_POLICY_RULES.requireApprovalForLaptops,
    };

    setSettings(hydrated);
    setBaseline(hydrated);
  }, []);

  const hasUnsavedChanges = JSON.stringify(settings) !== JSON.stringify(baseline);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3000);
  };

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const cleaned: PolicySettings = {
      ...settings,
      institutionName: settings.institutionName.trim(),
      portalEmail: settings.portalEmail.trim(),
      maxConcurrentActiveBookings: Math.max(1, Math.min(10, Number(settings.maxConcurrentActiveBookings) || 1)),
      maxAdvanceBookingDays: Math.max(1, Math.min(90, Number(settings.maxAdvanceBookingDays) || 1)),
    };
    setSettings(cleaned);
    setBaseline(cleaned);

    try {
      localStorage.setItem('resourcehub_campus_settings', JSON.stringify(cleaned));
      authStore.updateUserProfile({
        universityName: cleaned.institutionName,
        universityCode: cleaned.campusCode,
      });
    } catch (err) {
      console.warn('Could not persist settings', err);
    }
    showToast('Policy settings updated and synced.');
  };

  const handleReset = () => {
    const resetValues: PolicySettings = {
      ...settings,
      ...DEFAULT_POLICY_RULES,
    };
    setSettings(resetValues);
    setBaseline(resetValues);
    try {
      localStorage.setItem('resourcehub_campus_settings', JSON.stringify(resetValues));
    } catch {
      // ignore
    }
    showToast('Booking quotas and rules restored to defaults.');
  };

  const handleCopyPartition = () => {
    if (!settings.campusCode) return;
    navigator.clipboard.writeText(settings.campusCode);
    setCopiedPartition(true);
    setTimeout(() => setCopiedPartition(false), 1800);
  };

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-20 bg-white rounded-2xl border border-[#E7E8F1]" />
        <div className="h-52 bg-white rounded-2xl border border-[#E7E8F1]" />
        <div className="h-56 bg-white rounded-2xl border border-[#E7E8F1]" />
      </div>
    );
  }

  const automationRules = [
    {
      key: 'autoApproveStudentTier1' as const,
      title: 'Auto-Approval for Tier-1 General Inventory',
      desc: 'Automatically clears booking requests for low-contention items (projectors, adapters, sports kits) without supervisor review.',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
    {
      key: 'enableOverdueAlerts' as const,
      title: 'Automated Overdue Check-in Alerts',
      desc: 'Flags borrower accounts and highlights overdue items on the circulation audit desk when due deadlines pass.',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
      ),
    },
    {
      key: 'requireApprovalForLaptops' as const,
      title: 'High-Value Computing Clearance Check',
      desc: 'Require verified student ID and supervisor digital sign-off before dispatching cinema cameras or high-compute workstations.',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" />
        </svg>
      ),
    },
  ];

  return (
    <form onSubmit={handleSave} className="space-y-6 pb-12 antialiased text-[#171B35]">
      {/* Toast Notification */}
      {toastMessage && (
        <div className="fixed top-6 right-6 z-50 bg-[#171B35] text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 text-xs font-semibold animate-in fade-in slide-in-from-top-4 duration-200 flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{toastMessage}</span>
        </div>
      )}

      {/* 1. Header Card */}
      <div className="bg-white/90 backdrop-blur-xs rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1.5">
            <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#6338E8] text-[10px] font-bold uppercase tracking-widest">
              Institutional Governance
            </span>
            {hasUnsavedChanges ? (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                Unsaved changes
              </span>
            ) : (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                Rules Synced
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#171B35] tracking-tight">
            System Configuration &amp; Booking Rules
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] mt-0.5">
            Fine-tune institutional profile credentials, student reservation quotas, and approval automation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center shrink-0">
          <button
            type="button"
            onClick={handleReset}
            className="px-3.5 py-2.5 bg-white hover:bg-[#F5F6FC] border border-[#E7E8F1] text-[#5A607F] hover:text-[#171B35] text-xs font-semibold rounded-xl transition cursor-pointer inline-flex items-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Reset Defaults</span>
          </button>

          <button
            type="submit"
            className="px-5 py-2.5 bg-[#6338E8] hover:bg-[#5228D0] text-white text-xs font-semibold rounded-xl shadow-md shadow-[#6338E8]/25 transition cursor-pointer inline-flex items-center gap-1.5"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Save Policy Settings</span>
          </button>
        </div>
      </div>

      {/* 2. Card 1: General Campus Profile */}
      <div className="bg-white rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-[#171B35] leading-tight">General Campus Profile</h2>
              <p className="text-xs text-[#737995] mt-0.5">Official institutional partition credentials and contact points.</p>
            </div>
          </div>

          {settings.campusCode && (
            <button
              type="button"
              onClick={handleCopyPartition}
              title="Click to copy partition code"
              className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl text-xs font-mono font-semibold bg-[#FFFBEB] hover:bg-[#FEF3C7] text-[#92400E] border border-[#FDE68A] shrink-0 self-start sm:self-center transition cursor-pointer"
            >
              <svg className="w-3.5 h-3.5 text-[#B45309]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
              <span>Partition: {settings.campusCode}</span>
              <span className="font-sans text-[10px] font-bold text-[#B45309]">
                {copiedPartition ? 'Copied' : 'Copy'}
              </span>
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label className="block text-xs font-semibold text-[#171B35] mb-2" htmlFor="set-uni-name">
              Institution Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3.5 top-3 text-[#737995] pointer-events-none">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <input
                id="set-uni-name"
                type="text"
                required
                value={settings.institutionName}
                onChange={(e) => setSettings({ ...settings, institutionName: e.target.value })}
                placeholder="Enter your university or campus name"
                className="w-full pl-10 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm font-medium text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#171B35] mb-2" htmlFor="set-email">
              Administrative / Support Email <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3.5 top-3 text-[#737995] pointer-events-none">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <input
                id="set-email"
                type="email"
                required
                value={settings.portalEmail}
                onChange={(e) => setSettings({ ...settings, portalEmail: e.target.value })}
                placeholder="admin@university.edu"
                className="w-full pl-10 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm font-medium text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Card 2: Borrower Quota & Reservation Guardrails */}
      <div className="bg-white rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs space-y-5">
        <div className="flex items-center gap-3 pb-3.5 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-bold text-[#171B35] leading-tight">
              Borrower Quota &amp; Reservation Guardrails
            </h2>
            <p className="text-xs text-[#737995] mt-0.5">
              Prevent equipment hoarding, control schedule contention, and ensure fair student access.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          {/* Quota Card 1 */}
          <div className="bg-[#F5F6FC]/70 rounded-2xl border border-[#E7E8F1] p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center shrink-0 shadow-2xs">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#171B35]">Max Concurrent Loans per Student</p>
                  <p className="text-[11px] text-[#737995]">Limits active items held simultaneously (1–10).</p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6338E8] font-mono font-bold text-xs tabular-nums shrink-0">
                {settings.maxConcurrentActiveBookings} max
              </span>
            </div>

            <input
              type="number"
              min={1}
              max={10}
              value={settings.maxConcurrentActiveBookings}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  maxConcurrentActiveBookings: Math.max(1, Math.min(10, parseInt(e.target.value) || 1)),
                })
              }
              className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-sm font-mono font-semibold tabular-nums text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {[1, 3, 5, 10].map((preset) => (
                <button
                  key={preset}
                  type="button"
                  onClick={() => setSettings({ ...settings, maxConcurrentActiveBookings: preset })}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold tabular-nums transition cursor-pointer ${
                    settings.maxConcurrentActiveBookings === preset
                      ? 'bg-[#6338E8] text-white shadow-2xs'
                      : 'bg-white text-[#5A607F] border border-[#E7E8F1] hover:border-[#6338E8]/40'
                  }`}
                >
                  {preset} {preset === 1 ? 'loan' : 'loans'}
                </button>
              ))}
            </div>
          </div>

          {/* Quota Card 2 */}
          <div className="bg-[#F5F6FC]/70 rounded-2xl border border-[#E7E8F1] p-5 space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-white border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center shrink-0 shadow-2xs">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <p className="text-xs font-bold text-[#171B35]">Advance Booking Horizon (Days)</p>
                  <p className="text-[11px] text-[#737995]">Furthest ahead a booking can be scheduled (1–90d).</p>
                </div>
              </div>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6338E8] font-mono font-bold text-xs tabular-nums shrink-0">
                {settings.maxAdvanceBookingDays}d
              </span>
            </div>

            <input
              type="number"
              min={1}
              max={90}
              value={settings.maxAdvanceBookingDays}
              onChange={(e) =>
                setSettings({
                  ...settings,
                  maxAdvanceBookingDays: Math.max(1, Math.min(90, parseInt(e.target.value) || 1)),
                })
              }
              className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-sm font-mono font-semibold tabular-nums text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
            />

            <div className="flex flex-wrap items-center gap-1.5">
              {[7, 14, 30, 60, 90].map((days) => (
                <button
                  key={days}
                  type="button"
                  onClick={() => setSettings({ ...settings, maxAdvanceBookingDays: days })}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold tabular-nums transition cursor-pointer ${
                    settings.maxAdvanceBookingDays === days
                      ? 'bg-[#6338E8] text-white shadow-2xs'
                      : 'bg-white text-[#5A607F] border border-[#E7E8F1] hover:border-[#6338E8]/40'
                  }`}
                >
                  {days} days
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* 4. Card 3: Automation & Notification Rules */}
      <div className="bg-white rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs space-y-4">
        <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-bold text-[#171B35] leading-tight">
                Automation &amp; Notification Rules
              </h2>
              <p className="text-xs text-[#737995] mt-0.5">
                Configure background workflows and automated approval clearance.
              </p>
            </div>
          </div>

          <span className="hidden sm:inline-block px-2.5 py-1 rounded-xl bg-[#F5F6FC] border border-[#E7E8F1] text-[11px] font-semibold text-[#5A607F] tabular-nums">
            {[settings.autoApproveStudentTier1, settings.enableOverdueAlerts, settings.requireApprovalForLaptops].filter(Boolean).length} / 3 Enabled
          </span>
        </div>

        <div className="space-y-3 pt-1">
          {automationRules.map((rule) => {
            const isEnabled = settings[rule.key];
            return (
              <div
                key={rule.key}
                onClick={() => setSettings({ ...settings, [rule.key]: !isEnabled })}
                className={`p-4 rounded-2xl border transition flex items-center justify-between gap-4 cursor-pointer group ${
                  isEnabled
                    ? 'bg-[#F5F6FC]/80 border-[#DDD6FE] hover:border-[#6338E8]/50'
                    : 'bg-white border-[#E7E8F1] hover:border-slate-300'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-9 h-9 rounded-xl border flex items-center justify-center shrink-0 shadow-2xs transition ${
                      isEnabled
                        ? 'bg-white border-[#DDD6FE] text-[#6338E8]'
                        : 'bg-[#F5F6FC] border-[#E7E8F1] text-[#737995]'
                    }`}
                  >
                    {rule.icon}
                  </div>
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-xs sm:text-sm font-semibold text-[#171B35] group-hover:text-[#6338E8] transition-colors">
                        {rule.title}
                      </p>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-semibold ${
                          isEnabled
                            ? 'bg-[#EDE9FE] text-[#6338E8]'
                            : 'bg-slate-100 text-[#737995]'
                        }`}
                      >
                        {isEnabled ? 'Enabled' : 'Paused'}
                      </span>
                    </div>
                    <p className="text-[11px] text-[#737995] mt-0.5 leading-snug">{rule.desc}</p>
                  </div>
                </div>

                {/* Accessible Switch Button */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={isEnabled}
                  aria-label={rule.title}
                  onClick={(e) => {
                    e.stopPropagation();
                    setSettings({ ...settings, [rule.key]: !isEnabled });
                  }}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none focus:ring-2 focus:ring-[#6338E8]/30 ${
                    isEnabled ? 'bg-[#6338E8]' : 'bg-slate-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                      isEnabled ? 'translate-x-5' : 'translate-x-0'
                    }`}
                  />
                </button>
              </div>
            );
          })}
        </div>

        <div className="p-3.5 bg-[#F5F6FC] border border-[#E7E8F1] rounded-2xl flex items-start gap-2.5 text-xs text-[#737995]">
          <div className="w-5 h-5 rounded-full bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0 mt-0.5">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
          </div>
          <div>
            <span className="font-bold text-[#171B35] block leading-tight">Policy Enforcement Note</span>
            <span className="text-[11px] text-[#737995] mt-0.5 block">
              Changes take effect immediately across all booking requests and checkout terminals in your institution.
            </span>
          </div>
        </div>
      </div>

      {/* Sticky-feel Bottom Action Footer */}
      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <span className="text-xs text-[#737995]">
          {hasUnsavedChanges ? 'You have unsaved policy updates.' : 'All institutional settings are up to date.'}
        </span>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleReset}
            className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-[#E7E8F1] text-[#171B35] text-xs font-semibold rounded-xl transition cursor-pointer inline-flex items-center gap-2 shadow-2xs"
          >
            <svg className="w-4 h-4 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
            </svg>
            <span>Reset Defaults</span>
          </button>

          <button
            type="submit"
            className="px-5 py-2.5 bg-[#6338E8] hover:bg-[#5228D0] text-white text-xs font-semibold rounded-xl shadow-md shadow-[#6338E8]/25 transition cursor-pointer inline-flex items-center gap-2"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <polyline points="20 6 9 17 4 12" />
            </svg>
            <span>Save Policy Settings</span>
          </button>
        </div>
      </div>
    </form>
  );
}
