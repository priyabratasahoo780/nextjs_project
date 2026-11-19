'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { issueReturnStore } from '@/store/issue-return-store';
import { IssueRecord } from '@/types/issue-return';
import IssueStatusBadge from '@/components/issue-return/issue-status-badge';
import ConditionBadge from '@/components/issue-return/condition-badge';
import QRCodeBadge from '@/components/issue-return/qr-code-badge';
import ReturnModal from '@/components/issue-return/return-modal';
import {
  RotateCcwIcon,
  CheckCircleIcon,
  ClockIcon,
  MapPinIcon,
  UserIcon,
  AlertTriangleIcon,
  FileTextIcon,
} from '@/components/ui/icons';

export default function IssueDetailPage() {
  const params = useParams();
  const router = useRouter();
  const issueId = params.issueId as string;

  const [issue, setIssue] = useState<IssueRecord | null>(() => issueReturnStore.getIssueById(issueId) || null);
  const [isReturnModalOpen, setIsReturnModalOpen] = useState(false);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    const unsub = issueReturnStore.subscribe(() => {
      setIssue(issueReturnStore.getIssueById(issueId) || null);
    });
    return () => unsub();
  }, [issueId]);

  if (!issue) {
    return (
      <div className="max-w-2xl mx-auto py-16 text-center space-y-4">
        <h2 className="text-xl font-bold text-slate-800">Issue Record Not Found</h2>
        <p className="text-sm text-slate-500">
          The requested issue file <code className="font-mono font-bold text-slate-700">{issueId}</code> does not exist or has been archived.
        </p>
        <Link
          href="/admin/issue-return"
          className="inline-block px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-bold hover:bg-slate-800 transition"
        >
          &larr; Back to Issue & Return Desk
        </Link>
      </div>
    );
  }

  const isOverdue = issue.status === 'Overdue';

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      {/* Breadcrumb Navigation */}
      <div className="flex items-center gap-2 text-xs font-semibold text-slate-500">
        <Link href="/admin/issue-return" className="hover:text-blue-600 transition">
          Issue & Return Desk
        </Link>
        <span>/</span>
        <Link href="/admin/issue-return/returns" className="hover:text-blue-600 transition">
          Active Loans
        </Link>
        <span>/</span>
        <span className="font-mono text-slate-900">{issue.id}</span>
      </div>

      {successMessage && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <CheckCircleIcon size={16} className="text-emerald-600 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      {/* Main Card Header */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-sm p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="flex flex-col sm:flex-row items-start sm:items-center gap-5">
          <QRCodeBadge reference={issue.id} size={110} />
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="font-mono font-bold text-sm text-blue-600">{issue.id}</span>
              <IssueStatusBadge status={issue.status} />
              {isOverdue && (
                <span className="px-2 py-0.5 bg-rose-600 text-white text-[10px] font-bold rounded-md animate-pulse">
                  Action Required
                </span>
              )}
            </div>
            <h1 className="text-2xl font-extrabold text-slate-900 tracking-tight">
              {issue.resourceName}
            </h1>
            <p className="text-xs text-slate-500 mt-1">
              Associated Booking File:{' '}
              <Link href={`/admin/bookings/${issue.bookingId}`} className="font-mono text-blue-600 font-bold hover:underline">
                {issue.bookingReference}
              </Link>
            </p>
          </div>
        </div>

        {issue.outstandingQuantity > 0 ? (
          <button
            type="button"
            onClick={() => setIsReturnModalOpen(true)}
            className="w-full sm:w-auto px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold text-xs shadow-md shadow-emerald-500/20 transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <RotateCcwIcon size={15} />
            <span>Receive Return ({issue.outstandingQuantity} outstanding)</span>
          </button>
        ) : (
          <div className="px-4 py-2 bg-emerald-50 border border-emerald-200 rounded-xl text-emerald-800 text-xs font-bold flex items-center gap-2">
            <CheckCircleIcon size={16} className="text-emerald-600" />
            <span>Equipment Fully Returned & Audited</span>
          </div>
        )}
      </div>

      {/* Grid: Borrower Info & Equipment Status */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {/* Borrower Card */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">
            <UserIcon size={16} className="text-blue-600" />
            <span>Borrower Dossier</span>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Full Name</span>
              <span className="font-bold text-slate-800 text-sm">{issue.studentName}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">University Email</span>
              <span className="font-mono text-slate-700">{issue.studentEmail}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Academic Department</span>
              <span className="text-slate-700 font-medium">{issue.department}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Dispatching Officer</span>
              <span className="text-slate-700">{issue.issuedBy}</span>
            </div>
          </div>
        </div>

        {/* Quantities & Timeline */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">
            <ClockIcon size={16} className="text-emerald-600" />
            <span>Loan Lifecycle & Units</span>
          </div>
          <div className="space-y-3 text-xs">
            <div className="flex justify-between items-center py-1 border-b border-slate-50">
              <span className="text-slate-500">Total Issued Units:</span>
              <span className="font-mono font-bold text-slate-900">{issue.issuedQuantity} unit(s)</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-50">
              <span className="text-slate-500">Returned to Date:</span>
              <span className="font-mono font-bold text-emerald-600">{issue.returnedQuantity} unit(s)</span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-50">
              <span className="text-slate-500">Outstanding Balance:</span>
              <span className={`font-mono font-bold ${issue.outstandingQuantity > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                {issue.outstandingQuantity} unit(s)
              </span>
            </div>
            <div className="flex justify-between items-center py-1 border-b border-slate-50">
              <span className="text-slate-500">Dispatch Date:</span>
              <span className="font-medium text-slate-800">{issue.issueDate}</span>
            </div>
            <div className="flex justify-between items-center py-1">
              <span className="text-slate-500">Return Deadline:</span>
              <span className={`font-bold ${isOverdue ? 'text-rose-600' : 'text-slate-800'}`}>
                {issue.expectedReturnDate}
              </span>
            </div>
          </div>
        </div>

        {/* Equipment Spec & Dispatch Notes */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-6 space-y-4">
          <div className="flex items-center gap-2 text-xs font-bold text-slate-900 uppercase tracking-wider border-b border-slate-100 pb-3">
            <MapPinIcon size={16} className="text-purple-600" />
            <span>Asset Storage & Notes</span>
          </div>
          <div className="space-y-3 text-xs">
            <div>
              <span className="text-slate-400 block text-[11px]">Category</span>
              <span className="font-semibold text-slate-800">{issue.category}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Primary Location</span>
              <span className="font-medium text-slate-700">{issue.location || 'Central Depot'}</span>
            </div>
            <div>
              <span className="text-slate-400 block text-[11px]">Dispatch Notes / Serial Numbers</span>
              <p className="text-slate-600 mt-0.5 bg-slate-50 p-2.5 rounded-lg border border-slate-100 italic">
                {issue.issueNotes || 'No serial numbers or specific notes recorded at dispatch.'}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Partial Returns Audit Log */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs p-6 space-y-4">
        <div className="flex items-center justify-between border-b border-slate-100 pb-4">
          <div>
            <h3 className="text-base font-bold text-slate-900">Check-in Audit Trail & Partial Returns</h3>
            <p className="text-xs text-slate-500">Verified condition logs recorded at physical equipment return desk</p>
          </div>
          <span className="font-mono text-xs font-bold px-2.5 py-1 bg-slate-100 text-slate-700 rounded-xl">
            {issue.returns.length} Return Event(s)
          </span>
        </div>

        {issue.returns.length === 0 ? (
          <div className="py-8 text-center text-slate-400 text-xs">
            No partial or full return events recorded yet. All {issue.issuedQuantity} units remain in borrower custody.
          </div>
        ) : (
          <div className="space-y-3">
            {issue.returns.map((ret, idx) => (
              <div
                key={ret.id}
                className="p-4 bg-slate-50/70 border border-slate-200/80 rounded-xl space-y-2 text-xs"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-200/60 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-emerald-700">{ret.id}</span>
                    <span className="text-slate-400">&bull;</span>
                    <span className="font-semibold text-slate-700">Check-in Batch #{issue.returns.length - idx}</span>
                    <ConditionBadge condition={ret.condition as any} />
                  </div>
                  <div className="flex items-center gap-3 text-slate-500">
                    <span className="font-mono font-bold text-slate-900">+{ret.returnedQuantity} Unit(s)</span>
                    <span>{ret.actualReturnDate}</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <div>
                    <span className="text-[11px] text-slate-400 block">Received By:</span>
                    <span className="font-medium text-slate-800">{ret.receivedBy}</span>
                  </div>
                  <div>
                    <span className="text-[11px] text-slate-400 block">Inspection Notes:</span>
                    <span className="text-slate-700">{ret.adminNotes || 'Equipment passed routine inspection.'}</span>
                  </div>
                </div>

                {ret.condition === 'Damaged' && (
                  <div className="p-2.5 bg-amber-50 border border-amber-200 rounded-lg text-amber-900 text-xs font-medium">
                    <strong>Damage Report:</strong> {ret.damageDescription} (Quarantined from usable inventory)
                  </div>
                )}

                {ret.condition === 'Missing' && (
                  <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-lg text-rose-900 text-xs font-medium">
                    <strong>Missing Hardware:</strong> {ret.missingReason} (Incident recorded)
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Return Modal */}
      <ReturnModal
        issue={issue}
        isOpen={isReturnModalOpen}
        onClose={() => setIsReturnModalOpen(false)}
        onSuccess={(returnId) => {
          setSuccessMessage(`Return batch successfully recorded! Audit ID: ${returnId}`);
          setTimeout(() => setSuccessMessage(null), 5000);
        }}
      />
    </div>
  );
}
