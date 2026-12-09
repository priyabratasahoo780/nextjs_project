'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { Booking } from '@/types/booking';
import { issueReturnStore } from '@/store/issue-return-store';
import { authStore } from '@/store/auth-store';
import { IssueReturnIcon, CheckCircleIcon, AlertTriangleIcon } from '@/components/ui/icons';

interface IssueModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (issueRef: string) => void;
}

const CHECKLIST_ITEMS = [
  { id: 'id_card', label: 'Student ID Verified' },
  { id: 'condition', label: 'Hardware Condition OK' },
  { id: 'accessories', label: 'Cables & Tags Checked' },
] as const;

function addDaysToIso(isoDate: string, days: number): string {
  const base = isoDate ? new Date(`${isoDate}T00:00:00`) : new Date();
  if (Number.isNaN(base.getTime())) return isoDate;
  base.setDate(base.getDate() + days);
  return base.toISOString().split('T')[0];
}

export default function IssueModal({ booking, isOpen, onClose, onSuccess }: IssueModalProps) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [issueDate, setIssueDate] = useState(todayStr);
  const [expectedReturnDate, setExpectedReturnDate] = useState(booking?.date || todayStr);
  const [issuedBy, setIssuedBy] = useState(
    () => authStore.getState().user?.name || 'Campus Administrator'
  );
  const [issueNotes, setIssueNotes] = useState('');
  const [checkedSteps, setCheckedSteps] = useState<Record<string, boolean>>({
    id_card: true,
    condition: false,
    accessories: false,
  });
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [dispatchedRef, setDispatchedRef] = useState<string | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Sync modal fields and signed-in admin whenever modal opens or booking changes
  useEffect(() => {
    const syncAdminName = () => {
      const currentName = authStore.getState().user?.name;
      if (currentName) setIssuedBy(currentName);
    };
    syncAdminName();
    const unsub = authStore.subscribe(syncAdminName);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (isOpen && booking) {
      const latestAdmin = authStore.getState().user?.name || 'Campus Administrator';
      setIssueDate(todayStr);
      setExpectedReturnDate(booking.date >= todayStr ? booking.date : todayStr);
      setIssuedBy(latestAdmin);
      setIssueNotes('');
      setCheckedSteps({ id_card: true, condition: false, accessories: false });
      setError(null);
      setIsSubmitting(false);
      setDispatchedRef(null);
    }
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [isOpen, booking, todayStr]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting && !dispatchedRef) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, dispatchedRef, onClose]);

  if (!isOpen || !booking || typeof document === 'undefined') return null;

  const verifiedCount = Object.values(checkedSteps).filter(Boolean).length;

  const toggleCheck = (id: string) => {
    setCheckedSteps((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || dispatchedRef) return;
    setError(null);
    setIsSubmitting(true);

    try {
      const res = issueReturnStore.issueResource({
        bookingId: booking.id,
        issueDate,
        expectedReturnDate,
        issuedBy,
        issueNotes,
      });

      if (!res.success) {
        setError(res.error || 'Failed to dispatch equipment.');
        setIsSubmitting(false);
        return;
      }

      const mintedRef = res.issue?.id || 'ISS-RECORD';
      setDispatchedRef(mintedRef);
      setIsSubmitting(false);

      closeTimerRef.current = setTimeout(() => {
        onSuccess(mintedRef);
        onClose();
      }, 650);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred during issue dispatch.');
      setIsSubmitting(false);
    }
  };

  const recipientInitial = (booking.userName || 'S').trim().charAt(0).toUpperCase();

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F1226]/60 backdrop-blur-sm p-3 sm:p-5 animate-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting && !dispatchedRef) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-[0_24px_70px_rgba(23,26,53,0.32)] border border-[#DDD6FE]/80 overflow-hidden animate-modal-panel">
        {/* Pinned Modal Header */}
        <div className="relative bg-gradient-to-r from-[#171A35] via-[#2B2058] to-[#5B32E8] text-white px-6 py-4.5 flex items-start justify-between shrink-0 overflow-hidden">
          <div className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-white/10 border border-white/15 text-[#E9D5FF] text-[10px] font-bold uppercase tracking-wider">
              <span className="relative flex h-2 w-2">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <IssueReturnIcon size={13} />
              <span>Equipment Dispatch Desk</span>
            </div>
            <h2 className="text-xl font-extrabold mt-2 text-white tracking-tight">
              Issue Resource to Student
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-1.5 text-xs text-indigo-100/85">
              <span>Booking Ref:</span>
              <span className="px-2 py-0.5 rounded-md bg-white/12 border border-white/15 font-mono text-[#E9D5FF] font-bold">
                {booking.bookingReference}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting || Boolean(dispatchedRef)}
            aria-label="Close modal"
            className="relative z-10 text-indigo-200 hover:text-white hover:bg-white/10 rounded-xl p-2 transition-all duration-200 hover:rotate-90 cursor-pointer disabled:opacity-40"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {/* Success Confirmation View */}
        {dispatchedRef ? (
          <div className="p-10 text-center space-y-4 animate-modal-panel">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-lg shadow-emerald-500/15 animate-success-pop">
              <CheckCircleIcon size={32} />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#171B35]">Equipment Dispatched!</h3>
              <p className="text-xs text-[#737995] mt-1">
                Handover recorded for <span className="font-bold text-[#171B35]">{booking.userName}</span>.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#F5F2FF] border border-[#DDD6FE] text-xs font-bold text-[#5B32E8] font-mono">
              <span>Issue ID:</span>
              <span>{dispatchedRef}</span>
            </div>
            <p className="text-[11px] text-[#737995]">Updating return ledger...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
            <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-4">
              {error && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2 animate-modal-panel">
                  <AlertTriangleIcon size={16} className="shrink-0 text-rose-600" />
                  <span className="font-medium">{error}</span>
                </div>
              )}
              {/* Recipient & Equipment Passport Card */}
              <div className="p-4 bg-gradient-to-br from-[#FAF8FF] to-[#F4F5FC] border border-[#E5DFFB] rounded-2xl space-y-3 animate-stagger-1">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#5B32E8] to-[#8B5CF6] text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-sm shadow-[#5B32E8]/25">
                      {recipientInitial}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#171B35] truncate">{booking.userName}</p>
                      <p className="text-[11px] font-mono text-[#737995] truncate">{booking.userEmail}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#E5DFFB] text-[11px] font-bold text-[#5B32E8] capitalize shrink-0">
                    {booking.department || 'General Academic'}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2.5 pt-3 border-t border-[#E5DFFB]/80 text-xs">
                  <div className="bg-white/85 rounded-xl px-3 py-2 border border-[#ECE9FA]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#737995]">Resource</p>
                    <p className="font-extrabold text-[#5B32E8] truncate mt-0.5" title={booking.resourceName}>
                      {booking.resourceName}
                    </p>
                  </div>
                  <div className="bg-white/85 rounded-xl px-3 py-2 border border-[#ECE9FA]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#737995]">Approved Qty</p>
                    <p className="font-mono font-extrabold text-emerald-700 mt-0.5">
                      {booking.quantity} Unit(s)
                    </p>
                  </div>
                  <div className="bg-white/85 rounded-xl px-3 py-2 border border-[#ECE9FA]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#737995]">Time Slot</p>
                    <p className="font-bold text-[#171B35] truncate mt-0.5">
                      {booking.startTime} - {booking.endTime}
                    </p>
                  </div>
                </div>
              </div>

              {/* Interactive Pre-Handover Checklist */}
              <div className="space-y-2 animate-stagger-2">
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-[#5A607F] uppercase tracking-wider">
                    Quick Handover Verification
                  </span>
                  <span className="text-[11px] font-bold text-[#6338E8]">
                    {verifiedCount}/{CHECKLIST_ITEMS.length} Verified
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {CHECKLIST_ITEMS.map((item) => {
                    const checked = Boolean(checkedSteps[item.id]);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleCheck(item.id)}
                        className={`px-3 py-2 rounded-xl border text-[11px] font-semibold flex items-center gap-2 transition-all duration-150 active:scale-[0.97] cursor-pointer ${
                          checked
                            ? 'bg-[#F3EEFF] border-[#8B5CF6]/50 text-[#4C24D0] shadow-xs'
                            : 'bg-white border-[#E7E8F1] text-[#5A607F] hover:border-[#C4B5FD] hover:bg-[#FAF8FF]'
                        }`}
                      >
                        <span
                          className={`w-4 h-4 rounded-md flex items-center justify-center shrink-0 transition-all duration-150 ${
                            checked
                              ? 'bg-[#6338E8] text-white scale-105'
                              : 'bg-slate-100 border border-slate-300 text-transparent'
                          }`}
                        >
                          <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                            <polyline points="20 6 9 17 4 12" />
                          </svg>
                        </span>
                        <span className="truncate">{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Dispatch & Return Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-stagger-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#5A607F] uppercase tracking-wider mb-1.5">
                    Dispatch / Issue Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={issueDate}
                    onChange={(e) => {
                      const next = e.target.value;
                      setIssueDate(next);
                      if (expectedReturnDate < next) setExpectedReturnDate(next);
                    }}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E4F0] rounded-xl text-xs font-semibold text-[#171B35] focus:border-[#6338E8] focus:ring-2 focus:ring-[#6338E8]/20 focus:outline-hidden transition"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] font-bold text-[#5A607F] uppercase tracking-wider">
                      Expected Return *
                    </label>
                    <div className="flex items-center gap-1">
                      {[
                        { label: 'Today', days: 0 },
                        { label: '+1d', days: 1 },
                        { label: '+3d', days: 3 },
                      ].map((preset) => {
                        const target = addDaysToIso(issueDate, preset.days);
                        const isActive = expectedReturnDate === target;
                        return (
                          <button
                            key={preset.label}
                            type="button"
                            onClick={() => setExpectedReturnDate(target)}
                            className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold transition cursor-pointer ${
                              isActive
                                ? 'bg-[#6338E8] text-white'
                                : 'bg-[#F3F4FA] text-[#5A607F] hover:bg-[#ECE8FC] hover:text-[#5B32E8]'
                            }`}
                          >
                            {preset.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                  <input
                    type="date"
                    required
                    min={issueDate}
                    value={expectedReturnDate}
                    onChange={(e) => setExpectedReturnDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E4F0] rounded-xl text-xs font-semibold text-[#171B35] focus:border-[#6338E8] focus:ring-2 focus:ring-[#6338E8]/20 focus:outline-hidden transition"
                  />
                </div>
              </div>

              {/* Staff + Inspection Notes */}
              <div className="space-y-3 animate-stagger-4">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] font-bold text-[#5A607F] uppercase tracking-wider">
                      Dispatching Staff / Admin *
                    </label>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Signed-in Admin
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    value={issuedBy}
                    onChange={(e) => setIssuedBy(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E4F0] rounded-xl text-xs font-semibold text-[#171B35] focus:border-[#6338E8] focus:ring-2 focus:ring-[#6338E8]/20 focus:outline-hidden transition"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#5A607F] uppercase tracking-wider mb-1.5">
                    Inspection Notes / Serial Numbers (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. SN: SONY-FX3-992, includes charger and lens hood..."
                    value={issueNotes}
                    onChange={(e) => setIssueNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E4F0] rounded-xl text-xs font-medium text-[#171B35] placeholder:text-[#9CA3AF] focus:border-[#6338E8] focus:ring-2 focus:ring-[#6338E8]/20 focus:outline-hidden resize-none transition"
                  />
                </div>
              </div>
            </div>

            {/* Pinned Action Buttons */}
            <div className="flex items-center justify-end gap-3 px-6 py-4 bg-[#FAF9FF] border-t border-[#ECE9FA] shrink-0">
              <button
                type="button"
                onClick={onClose}
                disabled={isSubmitting}
                className="px-4 py-2.5 border border-[#E2E4F0] bg-white text-[#5A607F] rounded-xl font-bold text-xs hover:bg-[#F5F6FC] hover:text-[#171B35] transition-all active:scale-[0.98] cursor-pointer disabled:opacity-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isSubmitting}
                className="px-5 py-2.5 bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] hover:from-[#4C24D0] hover:to-[#6338E8] hover:-translate-y-0.5 active:scale-[0.98] text-white rounded-xl font-bold text-xs shadow-lg shadow-[#6338E8]/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                    <span>Dispatching...</span>
                  </>
                ) : (
                  <>
                    <CheckCircleIcon size={15} />
                    <span>Confirm &amp; Issue Equipment</span>
                  </>
                )}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>,
    document.body
  );
}
