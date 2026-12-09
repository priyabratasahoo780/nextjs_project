'use client';

import React, { useEffect, useState } from 'react';
import { Booking } from '@/types/booking';
import { issueReturnStore } from '@/store/issue-return-store';
import { IssueRecord } from '@/types/issue-return';

interface BookingTimelineProps {
  booking: Booking;
}

type StepStatus = 'complete' | 'current' | 'upcoming' | 'failed' | 'warning' | 'inactive';

interface TimelineStep {
  title: string;
  description: string;
  badge?: string;
  status: StepStatus;
}

function formatDateLabel(dateStr?: string): string {
  if (!dateStr) return '';
  const clean = dateStr.split('T')[0];
  const parsed = new Date(`${clean}T00:00:00`);
  if (Number.isNaN(parsed.getTime())) return clean;
  return parsed.toLocaleDateString('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function BookingTimeline({ booking }: BookingTimelineProps) {
  const [linkedIssue, setLinkedIssue] = useState<IssueRecord | undefined>(() =>
    issueReturnStore
      .getAllIssues()
      .find((iss) => iss.bookingId === booking.id || iss.bookingReference === booking.bookingReference)
  );

  useEffect(() => {
    const syncIssue = () => {
      const match = issueReturnStore
        .getAllIssues()
        .find((iss) => iss.bookingId === booking.id || iss.bookingReference === booking.bookingReference);
      setLinkedIssue(match);
    };
    syncIssue();
    return issueReturnStore.subscribe(syncIssue);
  }, [booking.id, booking.bookingReference]);

  const effectiveIssuedAt = booking.issuedAt || linkedIssue?.issueDate || linkedIssue?.createdAt;
  const effectiveIssueRef = booking.issueReference || linkedIssue?.id;
  const effectiveExpectedReturn = booking.expectedReturnDate || linkedIssue?.expectedReturnDate || booking.date;
  const effectiveActualReturn = booking.actualReturnDate || linkedIssue?.actualReturnDate;
  const effectiveReturnedCondition = booking.returnedCondition || linkedIssue?.conditionAtReturn;
  const effectiveIssuedQty = booking.issuedQuantity ?? linkedIssue?.issuedQuantity ?? booking.quantity;
  const effectiveReturnedQty = booking.returnedQuantity ?? linkedIssue?.returnedQuantity ?? 0;
  const effectiveOutstandingQty =
    booking.outstandingQuantity ??
    linkedIssue?.outstandingQuantity ??
    Math.max(0, effectiveIssuedQty - effectiveReturnedQty);

  const isCancelled = booking.status === 'Cancelled';
  const isRejected = booking.status === 'Rejected';
  const isCompleted =
    booking.status === 'Completed' ||
    Boolean(effectiveActualReturn && effectiveOutstandingQty === 0) ||
    linkedIssue?.status === 'Returned' ||
    linkedIssue?.status === 'Damaged' ||
    linkedIssue?.status === 'Missing';
  const isIssued = Boolean(effectiveIssuedAt) || isCompleted;
  const isApproved = booking.status === 'Approved' || isIssued || isCompleted;

  const todayIso = new Date().toISOString().split('T')[0];
  const isOverdue = Boolean(isIssued && !isCompleted && effectiveExpectedReturn && effectiveExpectedReturn < todayIso);
  const isPartialReturn = Boolean(isIssued && !isCompleted && effectiveReturnedQty > 0 && effectiveOutstandingQty > 0);
  const isIncidentReturn = effectiveReturnedCondition === 'Damaged' || effectiveReturnedCondition === 'Missing';

  const steps: TimelineStep[] = [
    {
      title: 'Request Submitted',
      description: `Created on ${formatDateLabel(booking.createdAt) || new Date(booking.createdAt).toLocaleDateString()}`,
      status: 'complete',
    },
    {
      title: isRejected
        ? 'Request Declined'
        : isCancelled
        ? 'Request Cancelled'
        : 'Supervisor Authorization',
      description: isRejected
        ? booking.adminNotes || 'Declined by administrator'
        : isCancelled
        ? 'Cancelled prior to equipment dispatch'
        : isApproved
        ? 'Approved & inventory reserved'
        : 'Awaiting supervisor approval',
      badge: isApproved && !isRejected && !isCancelled ? 'Verified' : undefined,
      status: isRejected || isCancelled ? 'failed' : isApproved ? 'complete' : 'current',
    },
    {
      title: 'Equipment Dispatch',
      description: isIssued
        ? `Issued ${effectiveIssuedQty} unit(s) on ${formatDateLabel(effectiveIssuedAt) || effectiveIssuedAt?.split('T')[0]}`
        : isCancelled || isRejected
        ? 'Handover cancelled'
        : isApproved
        ? 'Ready for checkout — present QR pass at facility desk'
        : 'Waiting for supervisor clearance',
      badge: effectiveIssueRef,
      status: isIssued
        ? 'complete'
        : isCancelled || isRejected
        ? 'inactive'
        : isApproved
        ? 'current'
        : 'upcoming',
    },
    {
      title: 'Return Inspection',
      description: isCompleted
        ? `Returned on ${formatDateLabel(effectiveActualReturn) || 'schedule'} (${effectiveReturnedCondition || 'Good'} condition)`
        : isCancelled || isRejected
        ? 'Not applicable'
        : isPartialReturn
        ? `Partially checked in (${effectiveReturnedQty}/${effectiveIssuedQty} units) — ${effectiveOutstandingQty} remaining`
        : isOverdue
        ? `Overdue for return — was due ${formatDateLabel(effectiveExpectedReturn)}`
        : isIssued
        ? `In active use — due back by ${formatDateLabel(effectiveExpectedReturn)}`
        : `Expected return after ${formatDateLabel(booking.date) || 'session'}`,
      badge: isOverdue
        ? 'Overdue'
        : isCompleted
        ? effectiveReturnedCondition || 'Completed'
        : isPartialReturn
        ? `${effectiveReturnedQty}/${effectiveIssuedQty} Returned`
        : undefined,
      status: isCompleted
        ? isIncidentReturn
          ? 'warning'
          : 'complete'
        : isCancelled || isRejected
        ? 'inactive'
        : isOverdue
        ? 'warning'
        : isIssued
        ? 'current'
        : 'upcoming',
    },
  ];

  const completedStepsCount = steps.filter((s) => s.status === 'complete' || s.status === 'warning').length;
  const progressPercentage = isRejected || isCancelled
    ? 25
    : isCompleted
    ? 100
    : isIssued
    ? isPartialReturn
      ? 85
      : 75
    : isApproved
    ? 50
    : 25;

  const connectorFillPct = isRejected || isCancelled
    ? 28
    : isCompleted
    ? 100
    : isIssued
    ? 72
    : isApproved
    ? 38
    : 8;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between gap-2">
        <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6338E8]">
          Reservation Progress Timeline
        </h3>
        <span
          className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
            isRejected || isCancelled
              ? 'bg-rose-50 text-rose-700 border border-rose-200'
              : isCompleted
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : isOverdue
              ? 'bg-amber-50 text-amber-700 border border-amber-200'
              : 'bg-[#F3EEFF] text-[#5B32E8] border border-[#DDD6FE]'
          }`}
        >
          {isRejected
            ? 'Declined'
            : isCancelled
            ? 'Cancelled'
            : isCompleted
            ? '100% Complete'
            : `Step ${completedStepsCount} of 4 • ${progressPercentage}%`}
        </span>
      </div>

      {/* Slim Horizontal Progress Bar */}
      <div className="h-1.5 w-full rounded-full bg-[#ECE9FA] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ease-out ${
            isRejected || isCancelled
              ? 'bg-rose-500'
              : isCompleted
              ? 'bg-gradient-to-r from-[#6338E8] to-emerald-500'
              : 'bg-gradient-to-r from-[#5B32E8] to-[#8B5CF6]'
          }`}
          style={{ width: `${progressPercentage}%` }}
        />
      </div>

      <div className="relative pl-7 space-y-5 pt-1">
        {/* Background Track */}
        <div className="absolute left-[11px] top-3 bottom-3 w-0.5 rounded-full bg-[#E7E5F8]" />
        {/* Animated Active Progress Track */}
        <div
          className={`absolute left-[11px] top-3 w-0.5 rounded-full transition-all duration-700 ease-out ${
            isRejected || isCancelled
              ? 'bg-rose-400'
              : isCompleted
              ? 'bg-gradient-to-b from-[#6338E8] to-emerald-500'
              : 'bg-[#6338E8]'
          }`}
          style={{ height: `calc(${connectorFillPct}% - 12px)` }}
        />

        {steps.map((step, idx) => {
          let circleClasses = 'bg-slate-200 border-white text-transparent';
          if (step.status === 'complete') {
            circleClasses = 'bg-[#6338E8] border-white text-white ring-4 ring-[#6338E8]/15';
          } else if (step.status === 'current') {
            circleClasses = 'bg-amber-500 border-white text-white ring-4 ring-amber-500/20';
          } else if (step.status === 'warning') {
            circleClasses = 'bg-amber-500 border-white text-white ring-4 ring-amber-500/25';
          } else if (step.status === 'failed') {
            circleClasses = 'bg-rose-500 border-white text-white ring-4 ring-rose-500/20';
          } else if (step.status === 'inactive') {
            circleClasses = 'bg-slate-200 border-white text-slate-400';
          }

          return (
            <div key={idx} className="relative group">
              {step.status === 'current' && (
                <span className="absolute -left-7 top-0.5 w-5 h-5 rounded-full bg-amber-400/40 animate-ping" />
              )}
              <span
                className={`absolute -left-7 top-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all duration-300 ${circleClasses}`}
              >
                {step.status === 'complete' && (
                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                )}
                {step.status === 'current' && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                {step.status === 'warning' && <span className="text-[10px] font-black leading-none">!</span>}
                {step.status === 'failed' && (
                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="3">
                    <line x1="18" y1="6" x2="6" y2="18" />
                    <line x1="6" y1="6" x2="18" y2="18" />
                  </svg>
                )}
              </span>

              <div className={step.status === 'upcoming' || step.status === 'inactive' ? 'opacity-65' : ''}>
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-xs font-bold text-[#171B35]">{step.title}</p>
                  {step.badge && (
                    <span
                      className={`px-2 py-0.5 rounded-md text-[10px] font-bold font-mono ${
                        step.status === 'warning'
                          ? 'bg-amber-50 text-amber-700 border border-amber-200'
                          : step.status === 'complete' && idx === 3
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-[#F5F2FF] text-[#5B32E8] border border-[#DDD6FE]'
                      }`}
                    >
                      {step.badge}
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-[#737995] mt-0.5 leading-relaxed">{step.description}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
