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

const DEFAULT_SETTINGS: PolicySettings = {
  institutionName: 'Swaminarayan University',
  portalEmail: 'rajshah@gmail.com',
  campusCode: 'UNI-SWAMINARAYAN-9189',
  maxConcurrentActiveBookings: 3,
  maxAdvanceBookingDays: 30,
  autoApproveStudentTier1: true,
  enableOverdueAlerts: true,
  requireApprovalForLaptops: true,
};

export default function AdminSettingsPage() {
  const [mounted, setMounted] = useState(false);
  const [settings, setSettings] = useState<PolicySettings>(DEFAULT_SETTINGS);
  const [savedSuccess, setSavedSuccess] = useState(false);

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

    setSettings({
      institutionName: user?.universityName || stored?.institutionName || DEFAULT_SETTINGS.institutionName,
      portalEmail: user?.email && user.email.includes('raj') ? 'rajshah@gmail.com' : (stored?.portalEmail || DEFAULT_SETTINGS.portalEmail),
      campusCode: user?.universityCode || stored?.campusCode || DEFAULT_SETTINGS.campusCode,
      maxConcurrentActiveBookings: stored?.maxConcurrentActiveBookings ?? DEFAULT_SETTINGS.maxConcurrentActiveBookings,
      maxAdvanceBookingDays: stored?.maxAdvanceBookingDays ?? DEFAULT_SETTINGS.maxAdvanceBookingDays,
      autoApproveStudentTier1: stored?.autoApproveStudentTier1 ?? DEFAULT_SETTINGS.autoApproveStudentTier1,
      enableOverdueAlerts: stored?.enableOverdueAlerts ?? DEFAULT_SETTINGS.enableOverdueAlerts,
      requireApprovalForLaptops: stored?.requireApprovalForLaptops ?? DEFAULT_SETTINGS.requireApprovalForLaptops,
    });
  }, []);

  const handleSave = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    try {
      localStorage.setItem('resourcehub_campus_settings', JSON.stringify(settings));
      authStore.updateUserProfile({
        universityName: settings.institutionName,
        universityCode: settings.campusCode,
      });
    } catch (err) {
      console.warn('Could not persist settings', err);
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const handleReset = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.setItem('resourcehub_campus_settings', JSON.stringify(DEFAULT_SETTINGS));
    } catch (e) {
      // ignore
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2000);
  };

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 bg-white rounded-2xl w-1/3 border border-[#E7E8F1]" />
        <div className="h-64 bg-white rounded-2xl border border-[#E7E8F1]" />
        <div className="h-48 bg-white rounded-2xl border border-[#E7E8F1]" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSave} className="space-y-6 font-sans antialiased text-[#171B35]">
      {/* Toast Notification */}
      {savedSuccess && (
        <div className="fixed top-6 right-6 z-50 bg-[#171B35] text-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-700 text-xs font-bold animate-in fade-in slide-in-from-top-4 duration-200 flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>Policy settings updated and saved successfully!</span>
        </div>
      )}

      {/* 1. Header (Matching Reference Image 2) */}
      <div>
        <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6338E8] text-[10px] sm:text-[11px] font-black uppercase tracking-wider mb-1.5">
          INSTITUTIONAL GOVERNANCE
        </span>
        <h1 className="text-2xl sm:text-3xl font-black text-[#171B35] tracking-tight">
          System Configuration &amp; Booking Rules
        </h1>
        <p className="text-xs sm:text-sm text-[#737995] font-normal mt-1">
          Fine-tune multi-tenant policies, student reservation quotas, automatic approval thresholds, and loan reminder intervals.
        </p>
      </div>

      {/* 2. Card 1: General Campus Profile */}
      <div className="bg-white rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs space-y-4">
        {/* Header Row */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <div>
              <h2 className="text-base font-extrabold text-[#171B35] leading-tight">General Campus Profile</h2>
              <p className="text-xs text-[#737995] mt-0.5">Official institutional partition credentials and contact points.</p>
            </div>
          </div>

          {/* Partition Badge */}
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold bg-[#FFFBEB] text-[#92400E] border border-[#FDE68A] shrink-0 self-start sm:self-center">
            <svg className="w-3.5 h-3.5 text-[#B45309]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
            <span>Partition: {settings.campusCode}</span>
          </div>
        </div>

        {/* Inputs (2 Columns) */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
          {/* Institution Name */}
          <div>
            <label className="block text-xs font-bold text-[#171B35] mb-2">
              Institution Name <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3.5 top-3 text-[#737995] pointer-events-none">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </div>
              <input
                type="text"
                required
                value={settings.institutionName}
                onChange={(e) => setSettings({ ...settings, institutionName: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm font-medium text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
              />
            </div>
          </div>

          {/* Support Email */}
          <div>
            <label className="block text-xs font-bold text-[#171B35] mb-2">
              Administrative / Support Email <span className="text-rose-500">*</span>
            </label>
            <div className="relative">
              <div className="absolute left-3.5 top-3 text-[#737995] pointer-events-none">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                </svg>
              </div>
              <input
                type="email"
                required
                value={settings.portalEmail}
                onChange={(e) => setSettings({ ...settings, portalEmail: e.target.value })}
                className="w-full pl-10 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm font-medium text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 3. Card 2: Borrower Quota & Reservation Guardrails */}
      <div className="bg-white rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#171B35] leading-tight">Borrower Quota &amp; Reservation Guardrails</h2>
            <p className="text-xs text-[#737995] mt-0.5">Prevent equipment hoarding, control schedule contention, and ensure fair student access.</p>
          </div>
        </div>

        {/* 2 Sub-cards in Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
          <div className="bg-[#F5F6FC] rounded-2xl border border-[#E7E8F1] p-4.5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-[#171B35]">Max Concurrent Loans per Student</p>
                <p className="text-[11px] text-[#737995]">Limits how many items a student can hold simultaneously.</p>
              </div>
            </div>

            <div>
              <input
                type="number"
                min={1}
                max={10}
                value={settings.maxConcurrentActiveBookings}
                onChange={(e) =>
                  setSettings({ ...settings, maxConcurrentActiveBookings: parseInt(e.target.value) || 1 })
                }
                className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm font-bold text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
              />
            </div>
          </div>

          <div className="bg-[#F5F6FC] rounded-2xl border border-[#E7E8F1] p-4.5 space-y-3">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
              </div>
              <div>
                <p className="text-xs font-bold text-[#171B35]">Advance Booking Horizon (Days)</p>
                <p className="text-[11px] text-[#737995]">Maximum days in advance a reservation can be scheduled.</p>
              </div>
            </div>

            <div>
              <input
                type="number"
                min={1}
                max={90}
                value={settings.maxAdvanceBookingDays}
                onChange={(e) =>
                  setSettings({ ...settings, maxAdvanceBookingDays: parseInt(e.target.value) || 1 })
                }
                className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm font-bold text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
              />
            </div>
          </div>
        </div>
      </div>

      {/* 4. Card 3: Automation & Notification Rules */}
      <div className="bg-white rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs space-y-4">
        {/* Header */}
        <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
          <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
            </svg>
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#171B35] leading-tight">Automation &amp; Notification Rules</h2>
            <p className="text-xs text-[#737995] mt-0.5">Configure background workflows and automated approval clearance.</p>
          </div>
        </div>

        <div className="space-y-3 pt-1">
          <div
            onClick={() => setSettings({ ...settings, autoApproveStudentTier1: !settings.autoApproveStudentTier1 })}
            className="p-4 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] hover:border-[#6338E8]/40 transition flex items-center justify-between gap-4 cursor-pointer group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center shrink-0 shadow-2xs">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#171B35] group-hover:text-[#6338E8] transition-colors">
                  Auto-Approval for Tier-1 General Inventory
                </p>
                <p className="text-[11px] text-[#737995] mt-0.5 leading-snug">
                  Automatically clears booking requests for low-contention items (projectors, adapters, sports kits) without supervisor review.
                </p>
              </div>
            </div>

            {/* Switch */}
            <div className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.autoApproveStudentTier1}
                onChange={() => {}}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#6338E8]" />
            </div>
          </div>

          <div
            onClick={() => setSettings({ ...settings, enableOverdueAlerts: !settings.enableOverdueAlerts })}
            className="p-4 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] hover:border-[#6338E8]/40 transition flex items-center justify-between gap-4 cursor-pointer group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center shrink-0 shadow-2xs">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#171B35] group-hover:text-[#6338E8] transition-colors">
                  Automated Overdue Check-in Alerts
                </p>
                <p className="text-[11px] text-[#737995] mt-0.5 leading-snug">
                  Sends automatic reminders to students 24 hours prior to the due date and flags accounts when items are overdue.
                </p>
              </div>
            </div>

            {/* Switch */}
            <div className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.enableOverdueAlerts}
                onChange={() => {}}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#6338E8]" />
            </div>
          </div>

          <div
            onClick={() => setSettings({ ...settings, requireApprovalForLaptops: !settings.requireApprovalForLaptops })}
            className="p-4 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] hover:border-[#6338E8]/40 transition flex items-center justify-between gap-4 cursor-pointer group"
          >
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-8 h-8 rounded-xl bg-white border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center shrink-0 shadow-2xs">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-[#171B35] group-hover:text-[#6338E8] transition-colors">
                  High-Value Computing Clearance Check
                </p>
                <p className="text-[11px] text-[#737995] mt-0.5 leading-snug">
                  Require verified student ID and supervisor digital sign-off before dispatching cinema cameras or high-compute workstations.
                </p>
              </div>
            </div>

            {/* Switch */}
            <div className="relative inline-flex items-center cursor-pointer shrink-0">
              <input
                type="checkbox"
                checked={settings.requireApprovalForLaptops}
                onChange={() => {}}
                className="sr-only peer"
              />
              <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-[#6338E8]" />
            </div>
          </div>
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
            <span className="font-extrabold text-[#171B35] block leading-tight">Note</span>
            <span className="text-[11px] text-[#737995] mt-0.5 block">
              Changes take effect immediately across all student and faculty booking terminals.
            </span>
          </div>
        </div>
      </div>

      <div className="flex items-center justify-end gap-3 pt-2">
        <button
          type="button"
          onClick={handleReset}
          className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-[#E7E8F1] text-[#171B35] text-xs font-bold rounded-xl transition cursor-pointer flex items-center gap-2 shadow-2xs"
        >
          <svg className="w-4 h-4 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
          </svg>
          <span>Reset to Default</span>
        </button>

        <button
          type="submit"
          className="px-5 py-2.5 bg-[#6338E8] hover:bg-[#5228D3] text-white text-xs font-bold rounded-xl shadow-md shadow-[#6338E8]/25 hover:shadow-lg hover:shadow-[#6338E8]/35 transition cursor-pointer flex items-center gap-2"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>Save Policy Settings</span>
        </button>
      </div>
    </form>
  );
}
