'use client';

import React, { useState } from 'react';
import { Booking } from '@/types/booking';
import { issueReturnStore } from '@/store/issue-return-store';
import { IssueReturnIcon, CheckCircleIcon, AlertTriangleIcon } from '@/components/ui/icons';

interface IssueModalProps {
  booking: Booking | null;
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (issueRef: string) => void;
}

export default function IssueModal({ booking, isOpen, onClose, onSuccess }: IssueModalProps) {
  const todayStr = new Date().toISOString().split('T')[0];

  const [issueDate, setIssueDate] = useState(todayStr);
  const [expectedReturnDate, setExpectedReturnDate] = useState(booking?.date || todayStr);
  const [issuedBy, setIssuedBy] = useState('Admin (Sarah Jenkins)');
  const [issueNotes, setIssueNotes] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Sync state if booking changes
  React.useEffect(() => {
    if (booking) {
      setIssueDate(todayStr);
      setExpectedReturnDate(booking.date >= todayStr ? booking.date : todayStr);
      setError(null);
    }
  }, [booking, todayStr]);

  if (!isOpen || !booking) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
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

      onSuccess(res.issue?.id || 'ISS-RECORD');
      onClose();
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'An error occurred during issue dispatch.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-xs p-4 overflow-y-auto">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-6 flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 text-blue-400 text-xs font-bold uppercase tracking-wider">
              <IssueReturnIcon size={16} />
              <span>Equipment Dispatch Desk</span>
            </div>
            <h2 className="text-xl font-bold mt-1 text-white">Issue Resource to Student</h2>
            <p className="text-xs text-slate-400 mt-0.5">
              Ref: <span className="font-mono text-blue-300 font-bold">{booking.bookingReference}</span>
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-white rounded-lg p-1.5 transition cursor-pointer"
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
          {/* Readonly Booking Summary Details */}
          <div className="p-4 bg-slate-50 border border-slate-200/80 rounded-xl space-y-2 text-xs">
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Recipient / Student:</span>
              <span className="font-bold text-slate-900">{booking.userName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Email:</span>
              <span className="font-mono text-slate-700">{booking.userEmail}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Department:</span>
              <span className="text-slate-700">{booking.department || 'General Academic'}</span>
            </div>
            <div className="flex justify-between border-t border-slate-200/60 pt-2">
              <span className="text-slate-500 font-medium">Resource:</span>
              <span className="font-bold text-blue-700">{booking.resourceName}</span>
            </div>
            <div className="flex justify-between">
              <span className="text-slate-500 font-medium">Approved Quantity:</span>
              <span className="font-mono font-bold text-emerald-700">{booking.quantity} Unit(s)</span>
            </div>
          </div>

          {/* Form Editable Fields */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Dispatch / Issue Date *
              </label>
              <input
                type="date"
                required
                value={issueDate}
                onChange={(e) => setIssueDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
                Expected Return Date *
              </label>
              <input
                type="date"
                required
                min={issueDate}
                value={expectedReturnDate}
                onChange={(e) => setExpectedReturnDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Dispatching Staff / Admin *
            </label>
            <input
              type="text"
              required
              value={issuedBy}
              onChange={(e) => setIssuedBy(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1">
              Inspection Notes / Serial Numbers (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="e.g. SN: SONY-FX3-992, includes charger and lens hood..."
              value={issueNotes}
              onChange={(e) => setIssueNotes(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-hidden resize-none"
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
              className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-bold text-xs shadow-md shadow-blue-500/20 transition flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
            >
              <CheckCircleIcon size={14} />
              <span>Confirm & Issue Equipment</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
