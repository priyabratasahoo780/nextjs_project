'use client';

import React, { useState } from 'react';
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

  React.useEffect(() => {
    const syncAdminName = () => {
      const currentName = authStore.getState().user?.name;
      if (currentName) setReceivedBy(currentName);
    };
    syncAdminName();
    const unsub = authStore.subscribe(syncAdminName);
    return () => unsub();
  }, []);

  React.useEffect(() => {
    if (isOpen && issue) {
      setReturningQuantity(issue.outstandingQuantity);
      setActualReturnDate(todayStr);
      setCondition('Good');
      setDamageDescription('');
      setMissingReason('');
      setAdminNotes('');
      setReceivedBy(authStore.getState().user?.name || 'Campus Administrator');
      setError(null);
    }
  }, [isOpen, issue, todayStr]);

  if (!isOpen || !issue) return null;

  const isFullReturn = returningQuantity === issue.outstandingQuantity;
  const remainingAfterReturn = Math.max(0, issue.outstandingQuantity - returningQuantity);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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

      onSuccess(res.returnEntry?.id || 'RET-AUDIT');
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred while receiving return.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#0F1226]/55 backdrop-blur-sm p-4 overflow-y-auto animate-modal-backdrop"
      onClick={(e) => {
        if (e.target === e.currentTarget && !isSubmitting) onClose();
      }}
    >
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-[0_24px_70px_rgba(23,26,53,0.28)] border border-[#DDD6FE]/80 overflow-hidden animate-modal-panel my-8">
        {/* Modal Header */}
        <div className="bg-gradient-to-r from-[#171A35] via-[#2B2058] to-[#5B32E8] text-white p-6 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider">
              <RotateCcwIcon size={16} />
              <span>Equipment Check-in &amp; Return Desk</span>
            </div>
            <h2 className="text-xl font-bold mt-1 text-white">Receive Equipment Return</h2>
            <p className="text-xs text-indigo-100/80 mt-0.5">
              Issue Ref: <span className="font-mono text-emerald-300 font-bold">{issue.id}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-indigo-200 hover:text-white hover:bg-white/10 rounded-xl p-1.5 transition-all duration-200 hover:rotate-90 cursor-pointer"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>
        </div>

        {error && (
          <div className="mx-6 mt-6 p-4 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs flex items-center gap-2">
            <AlertTriangleIcon size={16} className="shrink-0 text-rose-600" />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {/* Readonly Summary Info */}
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Borrower:</span>
              <span className="font-bold text-slate-900">{issue.studentName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Equipment:</span>
              <span className="font-bold text-blue-700">{issue.resourceName}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200/60 pt-1.5">
              <span className="text-slate-500 font-medium">Total Issued:</span>
              <span className="font-mono font-bold text-slate-800">{issue.issuedQuantity} Units</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Previously Returned:</span>
              <span className="font-mono font-bold text-emerald-700">{issue.returnedQuantity} Units</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Outstanding Current Balance:</span>
              <span className="font-mono font-bold text-amber-700">{issue.outstandingQuantity} Units</span>
            </div>
          </div>

          {/* Return Quantity & Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Returning Quantity *
              </label>
              <input
                type="number"
                min={1}
                max={issue.outstandingQuantity}
                required
                value={returningQuantity}
                onChange={(e) => setReturningQuantity(Math.max(1, Math.min(issue.outstandingQuantity, Number(e.target.value))))}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-mono font-bold focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
              <span className="text-[10px] text-slate-500 mt-0.5 block">
                Max returnable: {issue.outstandingQuantity} units
              </span>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Check-in Date *
              </label>
              <input
                type="date"
                required
                value={actualReturnDate}
                onChange={(e) => setActualReturnDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Partial vs Full Return Notice */}
          <div
            className={`p-3 rounded-xl border text-xs font-medium ${
              isFullReturn
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : 'bg-purple-50 border-purple-200 text-purple-800'
            }`}
          >
            {isFullReturn ? (
              <p className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
                <span>Full Return: All {issue.outstandingQuantity} units returned. Booking record will be marked Completed.</span>
              </p>
            ) : (
              <p className="flex items-center gap-1.5">
                <svg className="w-3.5 h-3.5 text-purple-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <circle cx="12" cy="12" r="10" />
                  <line x1="12" y1="16" x2="12" y2="12" />
                  <line x1="12" y1="8" x2="12.01" y2="8" />
                </svg>
                <span>Partial Return: Checking in {returningQuantity} unit(s). {remainingAfterReturn} unit(s) remain outstanding with the borrower.</span>
              </p>
            )}
          </div>

          {/* Condition Assessment Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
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
                    className={`py-2 px-3 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer ${
                      isSelected
                        ? cond === 'Excellent'
                          ? 'bg-emerald-600 text-white border-emerald-600'
                          : cond === 'Good'
                          ? 'bg-blue-600 text-white border-blue-600'
                          : cond === 'Damaged'
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-rose-600 text-white border-rose-600'
                        : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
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
            <div className="p-3 bg-amber-50 border border-amber-200 rounded-xl space-y-1">
              <label className="block text-xs font-bold text-amber-900 uppercase tracking-wider">
                Damage Inspection Report *
              </label>
              <textarea
                required
                rows={2}
                placeholder="Describe damage in detail (cracked lens, faulty HDMI port, stripped threads)..."
                value={damageDescription}
                onChange={(e) => setDamageDescription(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-amber-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-amber-500 focus:outline-hidden resize-none"
              />
              <p className="text-[10px] text-amber-800 flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-amber-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>Damaged units will NOT be restored to usable inventory. They will be quarantined for maintenance.</span>
              </p>
            </div>
          )}

          {condition === 'Missing' && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl space-y-1">
              <label className="block text-xs font-bold text-rose-900 uppercase tracking-wider">
                Missing Hardware / Incident Report *
              </label>
              <textarea
                required
                rows={2}
                placeholder="State borrower explanation or lost incident reference..."
                value={missingReason}
                onChange={(e) => setMissingReason(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-rose-300 rounded-lg text-xs font-medium focus:ring-2 focus:ring-rose-500 focus:outline-hidden resize-none"
              />
              <p className="text-[10px] text-rose-800 flex items-center gap-1">
                <svg className="w-3.5 h-3.5 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>Missing units will NOT be added to usable inventory. Incident recorded for faculty dean.</span>
              </p>
            </div>
          )}

          {/* Admin Notes */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Audit Remarks (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. Cables neatly wrapped, lens cap present, battery tested..."
              value={adminNotes}
              onChange={(e) => setAdminNotes(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden resize-none"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Audited & Received By *
            </label>
            <input
              type="text"
              required
              value={receivedBy}
              onChange={(e) => setReceivedBy(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
            />
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 border border-slate-200 text-slate-600 rounded-xl font-bold text-xs hover:bg-slate-50 transition cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-500/20 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <CheckCircleIcon size={14} />
              <span>Confirm & Receive Return</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
