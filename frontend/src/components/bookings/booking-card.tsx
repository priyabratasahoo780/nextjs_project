'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Booking } from '../../types/booking';

interface BookingCardProps {
  booking: Booking;
  onCancel?: (id: string) => void;
  isAdmin?: boolean;
}

export function getCategoryBadgeLabel(category: string): string {
  const cat = (category || '').toLowerCase();
  if (cat.includes('camera')) return 'Camera';
  if (cat.includes('laptop')) return 'Laptop';
  if (cat.includes('projector')) return 'Projector';
  if (cat.includes('meeting') || cat.includes('room')) return 'Meeting Room';
  if (cat.includes('lab') || cat.includes('science')) return 'Lab Equipment';
  if (cat.includes('sport')) return 'Sports Equipment';
  return category || 'Resource';
}

export function formatDateDisplay(dateStr: string): string {
  try {
    const d = new Date(dateStr);
    if (isNaN(d.getTime())) return dateStr;
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
    return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`;
  } catch {
    return dateStr;
  }
}

export default function BookingCard({ booking, onCancel, isAdmin }: BookingCardProps) {
  const [menuOpen, setMenuOpen] = useState(false);
  const canCancel = (booking.status === 'Pending' || booking.status === 'Approved') && !booking.issuedAt;

  // Status Badge Styling matching Image 2
  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'Approved':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span>Approved</span>
          </span>
        );
      case 'Pending':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>Pending</span>
          </span>
        );
      case 'Completed':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-blue-50 text-blue-700 border border-blue-200">
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
            <span>Completed</span>
          </span>
        );
      case 'Rejected':
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
            <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
            <span>Rejected</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-200">
            <span>{status}</span>
          </span>
        );
    }
  };

  return (
    <div className="bg-white p-4 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-md hover:border-[#6338E8]/30 transition-all flex flex-col md:flex-row md:items-center justify-between gap-4">
      {/* Left Item Details */}
      <div className="flex items-center gap-4 flex-1 min-w-0">
        {/* Equipment Thumbnail with studio background */}
        <div className="w-16 h-16 rounded-xl bg-[#F8F9FD] border border-[#E7E8F1] p-1.5 flex items-center justify-center shrink-0">
          {booking.resourceImageUrl ? (
            <img
              src={booking.resourceImageUrl}
              alt={booking.resourceName}
              className="max-h-full max-w-full object-contain"
            />
          ) : (
            <div className="w-10 h-10 text-slate-300 flex items-center justify-center">
              <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
          )}
        </div>

        {/* Title and Reference */}
        <div className="min-w-0 w-44 shrink-0">
          <h3 className="font-extrabold text-[#171B35] text-sm sm:text-base truncate leading-snug">
            {booking.resourceName}
          </h3>
          <p className="font-mono text-xs text-[#737995] mt-0.5">
            {booking.bookingReference}
          </p>
        </div>

        {/* Category Badge */}
        <div className="hidden lg:block shrink-0">
          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6338E8] text-[11px] font-bold">
            {getCategoryBadgeLabel(booking.category)}
          </span>
        </div>

        {/* Booking Date */}
        <div className="hidden sm:flex items-center gap-1.5 text-xs text-[#171B35] font-medium shrink-0 min-w-[110px]">
          <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{formatDateDisplay(booking.date)}</span>
        </div>

        {/* Time Slot */}
        <div className="hidden md:flex items-center gap-1.5 text-xs text-[#171B35] font-medium shrink-0 min-w-[150px]">
          <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{booking.startTime} – {booking.endTime}</span>
        </div>

        {/* Quantity */}
        <div className="hidden xl:flex items-center gap-1.5 text-xs text-[#171B35] font-bold shrink-0">
          <svg className="w-3.5 h-3.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
          </svg>
          <span>Qty: {booking.quantity}</span>
        </div>
      </div>

      {/* Right: Status Badge & Actions (Matching Image 2) */}
      <div className="flex items-center justify-between md:justify-end gap-3 shrink-0 pt-2 md:pt-0 border-t md:border-t-0 border-slate-100">
        {/* Status Badge */}
        <div className="shrink-0">
          {getStatusBadge(booking.status)}
        </div>

        {/* Action: View Details button */}
        <Link
          href={isAdmin ? `/admin/bookings/${booking.id}` : `/bookings/${booking.id}`}
          className="px-3.5 py-1.5 rounded-xl border border-[#E7E8F1] hover:border-[#6338E8] text-[#171B35] hover:text-[#6338E8] font-bold text-xs transition flex items-center gap-1.5 bg-white shadow-2xs cursor-pointer"
        >
          <svg className="w-3.5 h-3.5 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
          </svg>
          <span>View Details</span>
        </Link>

        {/* 3-dots Menu Dropdown */}
        <div className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            className="w-8 h-8 rounded-xl border border-[#E7E8F1] hover:border-slate-300 flex items-center justify-center text-[#737995] hover:text-[#171B35] transition bg-white shadow-2xs cursor-pointer"
            title="More actions"
          >
            <svg className="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
              <path d="M10 6a2 2 0 110-4 2 2 0 010 4zM10 12a2 2 0 110-4 2 2 0 010 4zM10 18a2 2 0 110-4 2 2 0 010 4z" />
            </svg>
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-44 bg-white rounded-2xl shadow-xl border border-[#E7E8F1] py-1.5 z-30 animate-in fade-in">
              <Link
                href={`/bookings/${booking.id}`}
                className="block px-3.5 py-1.5 text-xs text-[#171B35] hover:bg-slate-50 font-medium"
              >
                Inspect Timeline
              </Link>
              {canCancel && onCancel && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    onCancel(booking.id);
                  }}
                  className="w-full text-left px-3.5 py-1.5 text-xs text-rose-600 hover:bg-rose-50 font-medium transition cursor-pointer"
                >
                  Cancel Reservation
                </button>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
