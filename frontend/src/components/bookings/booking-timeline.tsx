'use client';

import React from 'react';
import { Booking } from '@/types/booking';

interface BookingTimelineProps {
  booking: Booking;
}

export default function BookingTimeline({ booking }: BookingTimelineProps) {
  const isCancelled = booking.status === 'Cancelled';
  const isRejected = booking.status === 'Rejected';
  const isApproved = booking.status === 'Approved' || booking.status === 'Completed' || Boolean(booking.issuedAt);
  const isIssued = Boolean(booking.issuedAt);
  const isCompleted = booking.status === 'Completed';

  const steps = [
    {
      title: 'Request Submitted',
      description: `Created on ${new Date(booking.createdAt).toLocaleDateString()}`,
      status: 'complete',
    },
    {
      title: isRejected ? 'Request Declined' : isCancelled ? 'Request Cancelled' : 'Supervisor Authorization',
      description: isRejected
        ? booking.adminNotes || 'Declined by administrator'
        : isCancelled
        ? 'Cancelled by user prior to issue'
        : isApproved
        ? 'Approved & inventory reserved'
        : 'Awaiting supervisor approval',
      status: isRejected || isCancelled ? 'failed' : isApproved ? 'complete' : 'current',
    },
    {
      title: 'Equipment Dispatch',
      description: isIssued
        ? `Issued to user on ${booking.issuedAt?.split('T')[0]}`
        : isCancelled || isRejected
        ? 'Handover cancelled'
        : 'Pending checkout at facility desk',
      status: isIssued ? 'complete' : isCancelled || isRejected ? 'inactive' : isApproved ? 'current' : 'upcoming',
    },
    {
      title: 'Return Inspection',
      description: isCompleted
        ? `Returned on ${booking.actualReturnDate} (${booking.returnedCondition || 'Good'} condition)`
        : isCancelled || isRejected
        ? 'N/A'
        : 'Expected return after session',
      status: isCompleted ? 'complete' : 'upcoming',
    },
  ];

  return (
    <div className="space-y-4">
      <h3 className="text-[11px] font-bold uppercase tracking-wider text-[#6338E8]">
        Reservation Progress Timeline
      </h3>

      <div className="relative pl-6 space-y-6 before:absolute before:left-2.5 before:top-2 before:bottom-2 before:w-0.5 before:bg-[#E7E5F8]">
        {steps.map((step, idx) => {
          let dotColor = 'bg-slate-300 border-white';
          if (step.status === 'complete') {
            dotColor = 'bg-[#6338E8] border-white ring-2 ring-[#6338E8]/20';
          } else if (step.status === 'current') {
            dotColor = 'bg-amber-500 border-white ring-2 ring-amber-500/20 animate-pulse';
          } else if (step.status === 'failed') {
            dotColor = 'bg-rose-500 border-white ring-2 ring-rose-500/20';
          }

          return (
            <div key={idx} className="relative">
              <span
                className={`absolute -left-6 top-1 w-3 h-3 rounded-full border-2 ${dotColor}`}
              />
              <div>
                <p className="text-xs font-bold text-[#171B35]">{step.title}</p>
                <p className="text-[11px] text-[#737995] mt-0.5 leading-relaxed">
                  {step.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
