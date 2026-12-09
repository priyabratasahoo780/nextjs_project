'use client';

import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { IssueRecord, ReturnCondition } from '@/types/issue-return';
import { issueReturnStore } from '@/store/issue-return-store';
import { authStore } from '@/store/auth-store';
import { RotateCcwIcon, CheckCircleIcon, AlertTriangleIcon } from '@/components/ui/icons';

interface ReturnModalProps {
  issue: IssueRecord | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (returnId: string) => void;
}

export default function ReturnModal({ issue, isOpen, onClose, onSuccess }: ReturnModalProps) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [returningQuantity, setReturningQuantity] = useState(issue?.outstandingQuantity || 1);
  const [actualReturnDate, setActualReturnDate] = useState(todayStr);
  const [condition, setCondition] = useState<ReturnCondition>('Good');
  const [damageDescription, setDamageDescription] = useState('');
  const [missingReason, setMissingReason] = useState('');
  const [adminNotes, setAdminNotes] = useState('');
  const [receivedBy, setReceivedBy] = useState(
    () => authStore.getState().user?.name || 'Campus Administrator'
  );
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [completedReturnId, setCompletedReturnId] = useState<string | null>(null);
  const closeTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const syncAdminName = () => {
      const currentName = authStore.getState().user?.name;
      if (currentName) setReceivedBy(currentName);
    };
    syncAdminName();
    const unsub = authStore.subscribe(syncAdminName);
    return () => unsub();
  }, []);

  useEffect(() => {
    if (isOpen && issue) {
      setReturningQuantity(issue.outstandingQuantity);
      setActualReturnDate(todayStr);
      setCondition('Good');
      setDamageDescription('');
      setMissingReason('');
      setAdminNotes('');
      setReceivedBy(authStore.getState().user?.name || 'Campus Administrator');
      setError(null);
      setIsSubmitting(false);
      setCompletedReturnId(null);
    }
    return () => {
      if (closeTimerRef.current) {
        clearTimeout(closeTimerRef.current);
        closeTimerRef.current = null;
      }
    };
  }, [isOpen, issue, todayStr]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isSubmitting && !completedReturnId) {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, isSubmitting, completedReturnId, onClose]);

  if (!isOpen || !issue || typeof document === 'undefined') return null;

  const isFullReturn = returningQuantity === issue.outstandingQuantity;
  const remainingAfterReturn = Math.max(0, issue.outstandingQuantity - returningQuantity);
  const borrowerInitial = (issue.studentName || 'S').trim().charAt(0).toUpperCase();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || completedReturnId) return;
    setError(null);
    setIsSubmitting(true);

    try {
      const res = issueReturnStore.receiveReturn({
        issueId: issue.id,
        returningQuantity: Number(returningQuantity),
        actualReturnDate,
        condition,
        damageDescription: condition === 'Damaged' ? damageDescription : undefined,
        missingReason: condition === 'Missing' ? missingReason : undefined,
        adminNotes,
        receivedBy,
      });

      if (!res.success) {
        setError(res.error || 'Failed to process return.');
        setIsSubmitting(false);
        return;
      }

      const retId = res.returnEntry?.id || 'RET-AUDIT';
      setCompletedReturnId(retId);
      setIsSubmitting(false);

      closeTimerRef.current = setTimeout(() => {
        onSuccess(retId);
        onClose();
      }, 650);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred while receiving return.');
      setIsSubmitting(false);
    }
  };

  return createPortal(
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#0F1226]/60 backdrop-blur-sm p-3 sm:p-5 animate-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting && !completedReturnId) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-xl w-full max-h-[90vh] flex flex-col shadow-[0_24px_70px_rgba(23,26,53,0.32)] border border-[#DDD6FE]/80 overflow-hidden animate-modal-panel">
        {/* Pinned Modal Header */}
        <div className="relative bg-gradient-to-r from-[#171A35] via-[#2B2058] to-[#5B32E8] text-white px-6 py-4.5 flex items-start justify-between shrink-0 overflow-hidden">
          <div className="pointer-events-none absolute -right-10 -top-10 w-36 h-36 rounded-full bg-white/10 blur-2xl" />
          <div className="relative z-10">
            <div className="inline-flex items-center gap-2 px-2.5 py-0.5 rounded-full bg-white/10 border border-white/15 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
              <span className="relative flex h-2 w-2">
                <span className="animate-pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400" />
              </span>
              <RotateCcwIcon size={12} />
              <span>Equipment Check-in &amp; Return Desk</span>
            </div>
            <h2 className="text-lg sm:text-xl font-extrabold mt-1.5 text-white tracking-tight">
              Receive Equipment Return
            </h2>
            <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-indigo-100/85">
              <span>Issue Ref:</span>
              <span className="px-2 py-0.5 rounded-md bg-white/12 border border-white/15 font-mono text-emerald-300 font-bold">
                {issue.id}
              </span>
              <span className="text-white/50">&bull;</span>
              <span className="font-mono text-indigo-200">{issue.bookingReference}</span>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting || Boolean(completedReturnId)}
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
        {completedReturnId ? (
          <div className="p-10 text-center space-y-4 animate-modal-panel">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-center text-emerald-600 shadow-lg shadow-emerald-500/15 animate-success-pop">
              <CheckCircleIcon size={32} />
            </div>
            <div>
              <h3 className="text-lg font-extrabold text-[#171B35]">Return Checked In!</h3>
              <p className="text-xs text-[#737995] mt-1">
                {returningQuantity} unit(s) audited as{' '}
                <span className="font-bold text-[#171B35]">{condition}</span> from{' '}
                <span className="font-bold text-[#171B35]">{issue.studentName}</span>.
              </p>
            </div>
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#ECFDF5] border border-emerald-200 text-xs font-bold text-emerald-700 font-mono">
              <span>Audit ID:</span>
              <span>{completedReturnId}</span>
            </div>
            <p className="text-[11px] text-[#737995]">Syncing reservation progress &amp; stock...</p>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="flex-1 flex flex-col min-h-0">
            {/* Scrollable Body */}
            <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-4">
              {error && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2 animate-modal-panel">
                  <AlertTriangleIcon size={16} className="shrink-0 text-rose-600" />
                  <span className="font-medium">{error}</span>
                </div>
              )}

              {/* Borrower & Balance Passport Card */}
              <div className="p-4 bg-gradient-to-br from-[#FAF8FF] to-[#F4F5FC] border border-[#E5DFFB] rounded-2xl space-y-3 animate-stagger-1">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#5B32E8] to-[#8B5CF6] text-white font-extrabold text-sm flex items-center justify-center shrink-0 shadow-xs">
                      {borrowerInitial}
                    </div>
                    <div className="min-w-0">
                      <p className="text-sm font-extrabold text-[#171B35] truncate">{issue.studentName}</p>
                      <p className="text-[11px] font-semibold text-[#5B32E8] truncate">{issue.resourceName}</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-lg bg-white border border-[#E5DFFB] text-[10px] font-bold text-[#5A607F] shrink-0">
                    {issue.category}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2.5 border-t border-[#E5DFFB]/80 text-xs">
                  <div className="bg-white/90 rounded-xl px-3 py-2 border border-[#ECE9FA]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#737995]">Total Issued</p>
                    <p className="font-mono font-extrabold text-[#171B35] mt-0.5 tabular-nums">
                      {issue.issuedQuantity} Units
                    </p>
                  </div>
                  <div className="bg-white/90 rounded-xl px-3 py-2 border border-[#ECE9FA]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#737995]">Returned</p>
                    <p className="font-mono font-extrabold text-emerald-700 mt-0.5 tabular-nums">
                      {issue.returnedQuantity} Units
                    </p>
                  </div>
                  <div className="bg-white/90 rounded-xl px-3 py-2 border border-[#ECE9FA]">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#737995]">Outstanding</p>
                    <p className="font-mono font-extrabold text-amber-700 mt-0.5 tabular-nums">
                      {issue.outstandingQuantity} Units
                    </p>
                  </div>
                </div>
              </div>

              {/* Returning Quantity Stepper & Check-in Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 animate-stagger-2">
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] font-bold text-[#5A607F] uppercase tracking-wider">
                      Returning Quantity *
                    </label>
                    <button
                      type="button"
                      onClick={() => setReturningQuantity(issue.outstandingQuantity)}
                      className="text-[10px] font-bold text-[#5B32E8] hover:underline cursor-pointer"
                    >
                      Max ({issue.outstandingQuantity})
                    </button>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setReturningQuantity((q) => Math.max(1, q - 1))}
                      className="w-9 h-9 rounded-xl border border-[#E2E4F0] bg-[#FAF9FF] hover:bg-[#EDE9FE] text-[#171B35] font-bold text-sm flex items-center justify-center transition cursor-pointer"
                    >
                      &minus;
                    </button>
                    <input
                      type="number"
                      min={1}
                      max={issue.outstandingQuantity}
                      required
                      value={returningQuantity}
                      onChange={(e) =>
                        setReturningQuantity(
                          Math.max(1, Math.min(issue.outstandingQuantity, Number(e.target.value) || 1))
                        )
                      }
                      className="flex-1 px-3 py-2 bg-white border border-[#E2E4F0] rounded-xl text-xs font-mono font-extrabold text-center text-[#171B35] focus:border-[#6338E8] focus:ring-2 focus:ring-[#6338E8]/20 focus:outline-hidden tabular-nums"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setReturningQuantity((q) => Math.min(issue.outstandingQuantity, q + 1))
                      }
                      className="w-9 h-9 rounded-xl border border-[#E2E4F0] bg-[#FAF9FF] hover:bg-[#EDE9FE] text-[#171B35] font-bold text-sm flex items-center justify-center transition cursor-pointer"
                    >
                      +
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#5A607F] uppercase tracking-wider mb-1.5">
                    Check-in Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={actualReturnDate}
                    onChange={(e) => setActualReturnDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E4F0] rounded-xl text-xs font-semibold text-[#171B35] focus:border-[#6338E8] focus:ring-2 focus:ring-[#6338E8]/20 focus:outline-hidden transition"
                  />
                </div>
              </div>

              {/* Partial vs Full Return Notice */}
              <div
                className={`p-3 rounded-xl border text-xs font-medium transition-all animate-stagger-2 ${
                  isFullReturn
                    ? 'bg-emerald-50/90 border-emerald-200 text-emerald-800'
                    : 'bg-[#F5F2FF] border-[#DDD6FE] text-[#4C24D0]'
                }`}
              >
                {isFullReturn ? (
                  <p className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>Full Return: All {issue.outstandingQuantity} units returned. Reservation will be marked Completed.</span>
                  </p>
                ) : (
                  <p className="flex items-center gap-2">
                    <svg className="w-4 h-4 text-[#6338E8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                    <span>Partial Return: Checking in {returningQuantity} unit(s). {remainingAfterReturn} unit(s) remain outstanding.</span>
                  </p>
                )}
              </div>

              {/* Condition Assessment Selector */}
              <div className="animate-stagger-3">
                <label className="block text-[11px] font-bold text-[#5A607F] uppercase tracking-wider mb-1.5">
                  Physical Hardware Condition *
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {(['Excellent', 'Good', 'Damaged', 'Missing'] as ReturnCondition[]).map((cond) => {
                    const isSelected = condition === cond;
                    return (
                      <button
                        key={cond}
                        type="button"
                        onClick={() => setCondition(cond)}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-bold transition-all active:scale-[0.97] flex items-center justify-center gap-1.5 cursor-pointer ${
                          isSelected
                            ? cond === 'Excellent'
                              ? 'bg-emerald-600 text-white border-emerald-600 shadow-sm shadow-emerald-500/25'
                              : cond === 'Good'
                              ? 'bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] text-white border-[#5B32E8] shadow-sm shadow-[#6338E8]/25'
                              : cond === 'Damaged'
                              ? 'bg-amber-600 text-white border-amber-600 shadow-sm shadow-amber-500/25'
                              : 'bg-rose-600 text-white border-rose-600 shadow-sm shadow-rose-500/25'
                            : 'bg-white border-[#E2E4F0] text-[#5A607F] hover:border-[#C4B5FD] hover:bg-[#FAF8FF]'
                        }`}
                      >
                        <span>{cond}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Condition Specific Explanations */}
              {condition === 'Damaged' && (
                <div className="p-3.5 bg-amber-50 border border-amber-200 rounded-xl space-y-1.5 animate-modal-panel">
                  <label className="block text-[11px] font-bold text-amber-900 uppercase tracking-wider">
                    Damage Inspection Report *
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="Describe damage in detail (cracked lens, faulty HDMI port, stripped threads)..."
                    value={damageDescription}
                    onChange={(e) => setDamageDescription(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-amber-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-hidden resize-none"
                  />
                  <p className="text-[10px] text-amber-800 flex items-center gap-1">
                    <AlertTriangleIcon size={13} className="text-amber-600 shrink-0" />
                    <span>Damaged units will be quarantined for maintenance and not restored to usable inventory.</span>
                  </p>
                </div>
              )}

              {condition === 'Missing' && (
                <div className="p-3.5 bg-rose-50 border border-rose-200 rounded-xl space-y-1.5 animate-modal-panel">
                  <label className="block text-[11px] font-bold text-rose-900 uppercase tracking-wider">
                    Missing Hardware / Incident Report *
                  </label>
                  <textarea
                    required
                    rows={2}
                    placeholder="State borrower explanation or lost incident reference..."
                    value={missingReason}
                    onChange={(e) => setMissingReason(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-rose-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-rose-500 focus:outline-hidden resize-none"
                  />
                  <p className="text-[10px] text-rose-800 flex items-center gap-1">
                    <AlertTriangleIcon size={13} className="text-rose-600 shrink-0" />
                    <span>Missing units will be logged as an incident and excluded from usable inventory.</span>
                  </p>
                </div>
              )}

              {/* Audit Remarks & Staff */}
              <div className="space-y-3 animate-stagger-4">
                <div>
                  <label className="block text-[11px] font-bold text-[#5A607F] uppercase tracking-wider mb-1.5">
                    Audit Remarks (Optional)
                  </label>
                  <textarea
                    rows={2}
                    placeholder="e.g. Cables neatly wrapped, lens cap present, battery tested..."
                    value={adminNotes}
                    onChange={(e) => setAdminNotes(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E4F0] rounded-xl text-xs font-medium text-[#171B35] placeholder:text-[#9CA3AF] focus:border-[#6338E8] focus:ring-2 focus:ring-[#6338E8]/20 focus:outline-hidden resize-none transition"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-[11px] font-bold text-[#5A607F] uppercase tracking-wider">
                      Audited &amp; Received By *
                    </label>
                    <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full">
                      Signed-in Admin
                    </span>
                  </div>
                  <input
                    type="text"
                    required
                    value={receivedBy}
                    onChange={(e) => setReceivedBy(e.target.value)}
                    className="w-full px-3.5 py-2.5 bg-white border border-[#E2E4F0] rounded-xl text-xs font-semibold text-[#171B35] focus:border-[#6338E8] focus:ring-2 focus:ring-[#6338E8]/20 focus:outline-hidden transition"
                  />
                </div>
              </div>
            </div>

            {/* Pinned Modal Footer */}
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
                className="px-5 py-2.5 bg-gradient-to-r from-[#059669] to-[#10B981] hover:from-[#047857] hover:to-[#059669] hover:-translate-y-0.5 active:scale-[0.98] text-white rounded-xl font-bold text-xs shadow-lg shadow-emerald-500/25 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-60 disabled:pointer-events-none"
              >
                {isSubmitting ? (
                  <>
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-white/40 border-t-white animate-spin" />
                    <span>Recording Return...</span>
                  </>
                ) : (
                  <>
                    <CheckCircleIcon size={15} />
                    <span>Confirm &amp; Receive Return</span>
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
