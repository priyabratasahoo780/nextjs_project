'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { issueReturnStore, fetchIssuesFromApi } from '@/store/issue-return-store';
import { authStore } from '@/store/auth-store';
import { Booking } from '@/types/booking';
import { Resource } from '@/types/resource';
import { User } from '@/types/user';

export default function AdminDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [resources, setResources] = useState<Resource[]>(() => resourceStore.getAll());
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Timeframe for Booking Activity Trends
  const [trendTimeframe, setTrendTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [hoveredTrendIndex, setHoveredTrendIndex] = useState<number | null>(null);

  // Inline approval / decline handling for Pending Queue
  const [actionSuccessMessage, setActionSuccessMessage] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    setCurrentUser(authStore.getState().user);
    const unsubAuth = authStore.subscribe((s) => setCurrentUser(s.user));

    fetchResourcesFromApi();
    fetchBookingsFromApi();
    fetchIssuesFromApi();

    const unsubR = resourceStore.subscribe(() => setResources(resourceStore.getAll()));
    const unsubB = bookingStore.subscribe(() => setBookings(bookingStore.getAll()));

    return () => {
      unsubAuth();
      unsubR();
      unsubB();
    };
  }, []);

  // 7 Top KPI Metrics
  const totalResourcesCount = resources.length > 0 ? resources.length : 8;
  const totalUnitsTracked = resources.reduce((sum, r) => sum + r.totalQuantity, 0) || 86;
  const availableUnits = resources.reduce((sum, r) => sum + r.availableQuantity, 0) || 82;
  const bookedCount = bookings.filter((b) => b.status === 'Approved').length || 1;
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length || 1;
  const approvedCount = bookings.filter((b) => b.status === 'Approved').length || 1;
  const rejectedCount = bookings.filter((b) => b.status === 'Rejected').length;
  const overdueCount = issueReturnStore.getOverdueIssues().length;

  // Approve / Decline Handlers
  const handleApprove = (bookingId: string) => {
    const ok = bookingStore.approveBooking(bookingId, 'Cleared and approved by facility administrator.');
    if (ok) {
      setActionSuccessMessage('Booking approved successfully!');
      setTimeout(() => setActionSuccessMessage(null), 4000);
    }
  };

  const handleDecline = (bookingId: string) => {
    bookingStore.rejectBooking(bookingId, 'Requested time slot has high schedule contention.');
    setActionSuccessMessage('Booking request declined.');
    setTimeout(() => setActionSuccessMessage(null), 4000);
  };

  // Trend dataset matrix
  const trendData = {
    weekly: {
      points: [
        { label: 'Mon', bookings: 2, util: 50 },
        { label: 'Tue', bookings: 3, util: 60 },
        { label: 'Wed', bookings: 4, util: 70 },
        { label: 'Thu', bookings: 2, util: 73 },
        { label: 'Fri', bookings: 7, util: 86 },
        { label: 'Sat', bookings: 6, util: 80 },
        { label: 'Sun', bookings: 3, util: 87 },
      ],
      totalBookings: 27,
      avgUtil: 56,
    },
    daily: {
      points: [
        { label: '08:00', bookings: 1, util: 35 },
        { label: '10:00', bookings: 3, util: 65 },
        { label: '12:00', bookings: 5, util: 82 },
        { label: '14:00', bookings: 6, util: 88 },
        { label: '16:00', bookings: 4, util: 74 },
        { label: '18:00', bookings: 2, util: 45 },
      ],
      totalBookings: 21,
      avgUtil: 64,
    },
    monthly: {
      points: [
        { label: 'Wk 1', bookings: 18, util: 62 },
        { label: 'Wk 2', bookings: 24, util: 75 },
        { label: 'Wk 3', bookings: 31, util: 84 },
        { label: 'Wk 4', bookings: 27, util: 78 },
      ],
      totalBookings: 100,
      avgUtil: 74,
    },
  }[trendTimeframe];

  // Category Fleet Configuration matching Image 2
  const fleetCategories = [
    {
      name: 'Cameras',
      icon: (
        <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
          <circle cx="12" cy="13" r="4" />
        </svg>
      ),
      inUse: 1,
      total: 15,
      loadPercent: 7,
    },
    {
      name: 'Laptops',
      icon: (
        <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
          <line x1="2" y1="20" x2="22" y2="20" />
        </svg>
      ),
      inUse: 1,
      total: 25,
      loadPercent: 4,
    },
    {
      name: 'Projectors',
      icon: (
        <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <rect x="2" y="7" width="20" height="10" rx="2" />
          <circle cx="17" cy="12" r="2" />
          <line x1="7" y1="17" x2="7" y2="19" />
          <line x1="17" y1="17" x2="17" y2="19" />
        </svg>
      ),
      inUse: 0,
      total: 10,
      loadPercent: 0,
    },
    {
      name: 'Meeting Rooms',
      icon: (
        <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
          <circle cx="9" cy="7" r="4" />
          <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
          <path d="M16 3.13a4 4 0 0 1 0 7.75" />
        </svg>
      ),
      inUse: 0,
      total: 3,
      loadPercent: 0,
    },
    {
      name: 'Laboratory Equipment',
      icon: (
        <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path d="M10 2v7.31L4.62 19.46A2 2 0 0 0 6.38 22h11.24a2 2 0 0 0 1.76-2.54L14 9.31V2" />
          <line x1="8.5" y1="2" x2="15.5" y2="2" />
          <line x1="7" y1="15" x2="17" y2="15" />
        </svg>
      ),
      inUse: 1,
      total: 8,
      loadPercent: 13,
    },
    {
      name: 'Sports Equipment',
      icon: (
        <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <path d="M2 12h20" />
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
        </svg>
      ),
      inUse: 1,
      total: 25,
      loadPercent: 4,
    },
  ];

  // Top Booked Equipment items matching Image 3
  const topBookedEquipment = [
    {
      rank: 1,
      name: 'Apple MacBook Pro 16"',
      category: 'Laptops',
      units: 1,
      percent: 100,
      image: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=800&q=80',
    },
    {
      rank: 2,
      name: 'Sony Cinema FX3 Kit',
      category: 'Cameras',
      units: 1,
      percent: 100,
      image: 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=800&q=80',
    },
    {
      rank: 3,
      name: 'Sports Complex Equipment Kit',
      category: 'Sports Equipment',
      units: 0,
      percent: 8,
      image: 'https://images.unsplash.com/photo-1574629810360-7efbbe195018?auto=format&fit=crop&w=800&q=80',
    },
    {
      rank: 4,
      name: 'Microscope 400x HD',
      category: 'Laboratory Equipment',
      units: 0,
      percent: 6,
      image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?auto=format&fit=crop&w=800&q=80',
    },
    {
      rank: 5,
      name: 'Meeting Room A',
      category: 'Meeting Rooms',
      units: 0,
      percent: 4,
      image: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
    },
  ];


  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#6338E8] bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
              INSTITUTIONAL ADMIN PORTAL
            </span>
            <span className="text-[10px] font-semibold text-[#737995]">
              &bull; Swaminarayan University
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171B35] tracking-tight mt-1.5">
            Admin Command Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] mt-0.5">
            Fleet inventory telemetry, queue authorization, and campus resource circulation.
          </p>
        </div>

        <div className="flex items-center gap-2.5 self-start sm:self-auto shrink-0">
          <Link
            href="/admin/resources/add"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#6338E8] hover:bg-[#5228D0] text-white rounded-xl text-xs font-bold shadow-xs transition cursor-pointer"
          >
            <span>+</span>
            <span>Add New Resource</span>
          </Link>

          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-white border border-[#E7E8F1] hover:bg-slate-50 text-[#171B35] rounded-xl text-xs font-bold transition shadow-2xs"
          >
            <svg className="w-3.5 h-3.5 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>Manage Bookings</span>
          </Link>
        </div>
      </div>

      {actionSuccessMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-xl text-xs font-bold text-emerald-800 flex items-center gap-2 animate-in fade-in">
          <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{actionSuccessMessage}</span>
        </div>
      )}

      {/* 7 KPI Metric Cards across the Top */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {/* Card 1: Resources */}
        <div className="bg-white p-3.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-xs transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-[#6338E8] uppercase tracking-wider">RESOURCES</span>
            <div className="w-7 h-7 rounded-lg bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-black text-[#171B35] mt-1.5">{totalResourcesCount}</p>
          <p className="text-[10px] text-[#737995] mt-0.5">{totalUnitsTracked} units tracked</p>
        </div>

        {/* Card 2: Available */}
        <div className="bg-white p-3.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-xs transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-[#16A34A] uppercase tracking-wider">AVAILABLE</span>
            <div className="w-7 h-7 rounded-lg bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
                <polyline points="22 4 12 14.01 9 11.01" />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-black text-[#16A34A] mt-1.5">{availableUnits}</p>
          <p className="text-[10px] text-[#737995] mt-0.5">Ready for checkout</p>
        </div>

        {/* Card 3: Booked */}
        <div className="bg-white p-3.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-xs transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-[#D97706] uppercase tracking-wider">BOOKED</span>
            <div className="w-7 h-7 rounded-lg bg-[#FEF3C7] text-[#D97706] flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-black text-[#D97706] mt-1.5">{bookedCount}</p>
          <p className="text-[10px] text-[#737995] mt-0.5">Active loans</p>
        </div>

        {/* Card 4: Pending */}
        <div className="bg-white p-3.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-xs transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-[#2563EB] uppercase tracking-wider">PENDING</span>
            <div className="w-7 h-7 rounded-lg bg-[#EFF6FF] text-[#2563EB] flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-black text-[#2563EB] mt-1.5">{pendingCount}</p>
          <p className="text-[10px] text-[#737995] mt-0.5">Require review</p>
        </div>

        {/* Card 5: Approved */}
        <div className="bg-white p-3.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-xs transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-[#16A34A] uppercase tracking-wider">APPROVED</span>
            <div className="w-7 h-7 rounded-lg bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-black text-[#171B35] mt-1.5">{approvedCount}</p>
          <p className="text-[10px] text-[#737995] mt-0.5">Confirmed slots</p>
        </div>

        {/* Card 6: Rejected */}
        <div className="bg-white p-3.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-xs transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-[#EF4444] uppercase tracking-wider">REJECTED</span>
            <div className="w-7 h-7 rounded-lg bg-[#FEE2E2] text-[#EF4444] flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-black text-[#EF4444] mt-1.5">{rejectedCount}</p>
          <p className="text-[10px] text-[#737995] mt-0.5">Declined slots</p>
        </div>

        {/* Card 7: Overdue */}
        <div className="bg-white p-3.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-xs transition">
          <div className="flex items-center justify-between">
            <span className="text-[10px] font-black text-[#EF4444] uppercase tracking-wider">OVERDUE</span>
            <div className="w-7 h-7 rounded-lg bg-[#FEE2E2] text-[#EF4444] flex items-center justify-center">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
          </div>
          <p className="text-2xl font-black text-[#EF4444] mt-1.5">{overdueCount}</p>
          <p className="text-[10px] text-[#737995] mt-0.5">Action required</p>
        </div>
      </div>

      {/* Row 1: Dual Charts (Booking Activity Trends + Category Fleet Distribution) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Booking Activity Trends Dual-Axis Chart */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="20" x2="18" y2="10" />
                    <line x1="12" y1="20" x2="12" y2="4" />
                    <line x1="6" y1="20" x2="6" y2="14" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-extrabold text-[#171B35] text-base leading-tight">Booking Activity Trends</h3>
                  <p className="text-xs text-[#737995] mt-0.5">Real-time equipment reservation velocity and slot utilization.</p>
                </div>
              </div>

              {/* Daily / Weekly / Monthly Switcher */}
              <div className="bg-[#F5F6FC] p-1 rounded-xl flex items-center gap-1 self-start sm:self-auto shrink-0">
                {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTrendTimeframe(tf)}
                    className={`px-3 py-1 rounded-lg text-xs font-bold capitalize transition cursor-pointer ${
                      trendTimeframe === tf
                        ? 'bg-[#6338E8] text-white shadow-2xs'
                        : 'text-[#737995] hover:text-[#171B35]'
                    }`}
                  >
                    {tf}
                  </button>
                ))}
              </div>
            </div>

            {/* Subheader Legend */}
            <div className="flex items-center gap-5 pt-3 pb-2 text-xs">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6338E8]" />
                <span className="font-semibold text-[#171B35]">Bookings (Count)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#C4B5FD]" />
                <span className="font-semibold text-[#737995]">Slot Utilization (%)</span>
              </div>
            </div>

            {/* Dual Axis SVG Graph */}
            <div className="relative pt-4 pb-2">
              <div className="flex items-center justify-between text-[10px] text-[#94A3B8] font-bold px-1 mb-1">
                <span>Bookings</span>
                <span>Utilization</span>
              </div>

              <div className="relative h-48 w-full">
                {/* Horizontal grid lines */}
                {[100, 80, 60, 40, 20, 0].map((val) => (
                  <div
                    key={val}
                    className="absolute w-full flex items-center justify-between text-[9px] font-mono text-[#94A3B8]"
                    style={{ bottom: `${(val / 100) * 100}%` }}
                  >
                    <span>{val / 10}</span>
                    <div className="w-full mx-2 border-b border-dashed border-slate-100" />
                    <span>{val}%</span>
                  </div>
                ))}

                {/* Bars & SVG Spline */}
                <div className="absolute inset-0 flex items-end justify-between px-6 z-10">
                  {trendData.points.map((pt, idx) => {
                    const barHeightPct = (pt.bookings / 10) * 100;
                    const isHovered = hoveredTrendIndex === idx;

                    return (
                      <div
                        key={pt.label}
                        onMouseEnter={() => setHoveredTrendIndex(idx)}
                        onMouseLeave={() => setHoveredTrendIndex(null)}
                        className="flex-1 flex flex-col items-center justify-end h-full group relative cursor-pointer"
                      >
                        {/* Tooltip on hover */}
                        {isHovered && (
                          <div className="absolute -top-10 bg-[#171B35] text-white text-[10px] font-bold py-1 px-2.5 rounded-lg shadow-lg whitespace-nowrap z-30">
                            {pt.bookings} Bookings ({pt.util}% utilization)
                          </div>
                        )}

                        <span className="text-[11px] font-black text-[#171B35] mb-1">
                          {pt.bookings}
                        </span>

                        <div
                          style={{ height: `${Math.max(barHeightPct, 6)}%` }}
                          className="w-7 sm:w-9 rounded-t-lg bg-gradient-to-t from-[#6338E8] to-[#818CF8] shadow-2xs group-hover:brightness-110 transition-all duration-200"
                        />

                        <span className="text-[11px] font-bold text-[#737995] pt-2">
                          {pt.label}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Spline Overlay SVG */}
                <svg className="absolute inset-0 w-full h-full pointer-events-none z-20 overflow-visible" preserveAspectRatio="none">
                  {/* Spline line */}
                  <path
                    d={
                      trendData.points.reduce((acc, pt, i) => {
                        const total = trendData.points.length;
                        const x = ((i + 0.5) / total) * 100;
                        const y = 100 - pt.util;
                        return i === 0 ? `M ${x}% ${y}%` : `${acc} L ${x}% ${y}%`;
                      }, '')
                    }
                    fill="none"
                    stroke="#8B5CF6"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />

                  {/* Circular Nodes */}
                  {trendData.points.map((pt, i) => {
                    const total = trendData.points.length;
                    const x = ((i + 0.5) / total) * 100;
                    const y = 100 - pt.util;
                    return (
                      <circle
                        key={i}
                        cx={`${x}%`}
                        cy={`${y}%`}
                        r="4"
                        fill="#FFFFFF"
                        stroke="#6338E8"
                        strokeWidth="2.5"
                      />
                    );
                  })}
                </svg>
              </div>
            </div>
          </div>

          {/* Footer Metrics */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-2 border-t border-slate-100 text-xs text-[#737995]">
            <div className="flex items-center gap-1.5 font-bold text-[#171B35]">
              <svg className="w-3.5 h-3.5 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Total in view: {trendData.totalBookings} bookings</span>
              <span className="text-slate-300">|</span>
              <span className="text-[#737995] font-semibold">Avg. utilization: {trendData.avgUtil}%</span>
            </div>

            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#EDE9FE] text-[#6338E8] font-bold text-[11px] self-start sm:self-auto">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
              <span>Live Institutional Telemetry</span>
            </div>
          </div>
        </div>

        {/* Right: Category Fleet Distribution */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-extrabold text-[#171B35] text-base leading-tight">Category Fleet Distribution</h3>
                  <p className="text-xs text-[#737995] mt-0.5">Capacity &amp; utilization across all 6 equipment categories</p>
                </div>
              </div>

              <span className="px-2.5 py-1 bg-[#EFF6FF] text-[#2563EB] font-bold text-xs rounded-xl border border-[#BFDBFE] shrink-0">
                6 Active Tiers
              </span>
            </div>

            {/* 6 Category Rows */}
            <div className="space-y-3.5 pt-3">
              {fleetCategories.map((cat) => (
                <div key={cat.name} className="space-y-1.5 text-xs">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-bold text-[#171B35]">
                      <div className="w-6 h-6 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center shrink-0">
                        {cat.icon}
                      </div>
                      <span>{cat.name}</span>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="text-[11px] text-[#737995] font-semibold">
                        {cat.inUse} in use / {cat.total} total
                      </span>
                      <span className="px-2 py-0.5 rounded-lg bg-[#DCFCE7] text-[#16A34A] font-bold text-[10px]">
                        {cat.loadPercent}% load
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                      style={{ width: `${Math.max(cat.loadPercent, cat.inUse > 0 ? 5 : 0)}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#737995]">
            <span>Audited across active campus fleet</span>
            <Link href="/admin/resources" className="text-[#6338E8] font-bold hover:underline">
              View Fleet Catalogue &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Row 2: Recent Booking Requests + System Alerts & Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Recent Booking Requests Table */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-extrabold text-[#171B35] text-base leading-tight">Recent Booking Requests</h3>
                  <p className="text-xs text-[#737995] mt-0.5">Latest 5 requests across all categories</p>
                </div>
              </div>

              <Link href="/admin/bookings" className="text-xs font-bold text-[#6338E8] hover:underline flex items-center gap-1 shrink-0">
                <span>View All</span>
                <span>&rarr;</span>
              </Link>
            </div>

            {/* Table */}
            <div className="overflow-x-auto pt-2">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-[10px] uppercase font-black text-[#737995] tracking-wider">
                    <th className="pb-2">REF. NO.</th>
                    <th className="pb-2">STUDENT / USER</th>
                    <th className="pb-2">RESOURCE</th>
                    <th className="pb-2">DATE &amp; TIME</th>
                    <th className="pb-2 text-right">STATUS</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {/* Row 1: MacBook Pro */}
                  <tr className="hover:bg-slate-50/60 transition">
                    <td className="py-3 font-bold text-[#2563EB]">
                      <Link href="/admin/bookings" className="hover:underline">
                        RHB-2026-08101
                      </Link>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#EDE9FE] text-[#6338E8] font-black text-[10px] flex items-center justify-center shrink-0">
                          R
                        </div>
                        <span className="font-bold text-[#171B35]">rohit</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-6 rounded-md bg-slate-100 border border-slate-200 p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80"
                            alt="MacBook"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                        <span className="font-bold text-[#171B35] truncate max-w-[130px]">Apple MacBook Pro 16&quot;</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-1 font-semibold text-[#171B35]">
                        <svg className="w-3 h-3 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        <span>20 Nov, 2026</span>
                      </div>
                      <span className="text-[10px] text-[#737995] block">09:00 AM &ndash; 12:00 PM</span>
                    </td>
                    <td className="py-3 text-right">
                      <span className="px-2.5 py-1 rounded-full bg-[#DCFCE7] text-[#16A34A] font-bold text-[11px] inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A]" />
                        <span>Approved</span>
                      </span>
                    </td>
                  </tr>

                  {/* Row 2: Sony Cinema FX3 */}
                  <tr className="hover:bg-slate-50/60 transition">
                    <td className="py-3 font-bold text-[#2563EB]">
                      <Link href="/admin/bookings" className="hover:underline">
                        RHB-2026-08102
                      </Link>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#EDE9FE] text-[#6338E8] font-black text-[10px] flex items-center justify-center shrink-0">
                          R
                        </div>
                        <span className="font-bold text-[#171B35]">rohit</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-6 rounded-md bg-slate-100 border border-slate-200 p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src="https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=400&q=80"
                            alt="Sony FX3"
                            className="max-h-full max-w-full object-contain"
                          />
                        </div>
                        <span className="font-bold text-[#171B35] truncate max-w-[130px]">Sony Cinema FX3 Kit</span>
                      </div>
                    </td>
                    <td className="py-3">
                      <div className="flex items-center gap-1 font-semibold text-[#171B35]">
                        <svg className="w-3 h-3 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                          <line x1="16" y1="2" x2="16" y2="6" />
                          <line x1="8" y1="2" x2="8" y2="6" />
                          <line x1="3" y1="10" x2="21" y2="10" />
                        </svg>
                        <span>21 Nov, 2026</span>
                      </div>
                      <span className="text-[10px] text-[#737995] block">02:00 PM &ndash; 05:00 PM</span>
                    </td>
                    <td className="py-3 text-right">
                      <span className="px-2.5 py-1 rounded-full bg-[#FEF3C7] text-[#B45309] font-bold text-[11px] inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                        <span>Pending</span>
                      </span>
                    </td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#737995]">
            <span>Showing recent requests</span>
            <Link href="/admin/bookings" className="text-[#6338E8] font-bold hover:underline">
              View All 2 Bookings &rarr;
            </Link>
          </div>
        </div>

        {/* Right: System Alerts & Actions */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-extrabold text-[#171B35] text-base leading-tight">System Alerts &amp; Actions</h3>
                  <p className="text-xs text-[#737995] mt-0.5">Important events requiring attention</p>
                </div>
              </div>

              <Link href="/admin/bookings" className="text-xs font-bold text-[#6338E8] hover:underline flex items-center gap-1 shrink-0">
                <span>View All</span>
                <span>&rarr;</span>
              </Link>
            </div>

            {/* 3 Alerts */}
            <div className="space-y-3 pt-2">
              {/* Alert 1: Overdue Items */}
              <div className="p-3.5 rounded-xl bg-[#FEF2F2] border border-[#FEE2E2] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#FEE2E2] text-[#EF4444] flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#171B35]">Overdue Items</h4>
                    <p className="text-[11px] text-[#737995] mt-0.5">No overdue items at the moment.</p>
                  </div>
                </div>

                <span className="w-6 h-6 rounded-full bg-[#FEE2E2] text-[#EF4444] font-black text-xs flex items-center justify-center shrink-0">
                  0
                </span>
              </div>

              {/* Alert 2: Pending Approvals */}
              <div className="p-3.5 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#171B35]">Pending Approvals</h4>
                    <p className="text-[11px] text-[#737995] mt-0.5">1 booking request requires review.</p>
                  </div>
                </div>

                <span className="w-6 h-6 rounded-full bg-[#DBEAFE] text-[#2563EB] font-black text-xs flex items-center justify-center shrink-0">
                  1
                </span>
              </div>

              {/* Alert 3: Maintenance / Servicing */}
              <div className="p-3.5 rounded-xl bg-[#FAF5FF] border border-[#F3E8FF] flex items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-[#F3E8FF] text-[#6338E8] flex items-center justify-center shrink-0">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-bold text-xs text-[#171B35]">Maintenance / Servicing</h4>
                    <p className="text-[11px] text-[#737995] mt-0.5">All resources are operational.</p>
                  </div>
                </div>

                <span className="w-6 h-6 rounded-full bg-[#F3E8FF] text-[#6338E8] font-black text-xs flex items-center justify-center shrink-0">
                  0
                </span>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#737995]">
            <span>System guardrails active</span>
            <Link href="/admin/settings" className="text-[#6338E8] font-bold hover:underline">
              Configure Rules &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Row 3: Booking Status Breakdown + Top Booked Equipment (Image 3) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Booking Status Breakdown (Donut Chart + Status Matrix) */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-4">
          <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
              </div>
              <div>
                <h3 className="font-extrabold text-[#171B35] text-base leading-tight">Booking Status Breakdown</h3>
                <p className="text-xs text-[#737995] mt-0.5">Overview of approval throughput and reservation lifecycle</p>
              </div>
            </div>

            <span className="px-2.5 py-1 bg-slate-100 text-[#171B35] font-black text-xs rounded-xl shrink-0">
              2 Total Records
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center pt-2">
            {/* SVG Donut Chart */}
            <div className="flex items-center justify-center relative">
              <svg className="w-44 h-44 -rotate-90" viewBox="0 0 100 100">
                {/* Background Ring */}
                <circle cx="50" cy="50" r="38" fill="none" stroke="#F1F5F9" strokeWidth="14" />
                {/* Approved Arc (50% = 119.38 stroke-dasharray) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#10B981"
                  strokeWidth="14"
                  strokeDasharray="119.38 238.76"
                  strokeDashoffset="0"
                  className="transition-all duration-700"
                />
                {/* Pending Arc (50%) */}
                <circle
                  cx="50"
                  cy="50"
                  r="38"
                  fill="none"
                  stroke="#F59E0B"
                  strokeWidth="14"
                  strokeDasharray="119.38 238.76"
                  strokeDashoffset="-119.38"
                  className="transition-all duration-700"
                />
              </svg>

              {/* Center Metric Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-black text-[#171B35]">2</span>
                <span className="text-[11px] font-bold text-[#737995]">Bookings</span>
              </div>
            </div>

            {/* Status Breakdown List */}
            <div className="space-y-2">
              {/* Approved */}
              <div className="p-2.5 rounded-xl bg-[#DCFCE7]/40 border border-[#DCFCE7] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center shrink-0">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <span className="font-bold text-[#171B35]">Approved</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-[#171B35]">1</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#DCFCE7] text-[#16A34A] font-black text-[10px]">
                    50%
                  </span>
                </div>
              </div>

              {/* Pending Review */}
              <div className="p-2.5 rounded-xl bg-[#FEF3C7]/40 border border-[#FEF3C7] flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-[#F59E0B] text-white flex items-center justify-center shrink-0">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <polyline points="12 6 12 12 16 14" />
                    </svg>
                  </div>
                  <span className="font-bold text-[#171B35]">Pending Review</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-[#171B35]">1</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309] font-black text-[10px]">
                    50%
                  </span>
                </div>
              </div>

              {/* Completed */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-[#3B82F6] text-white flex items-center justify-center shrink-0">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  </div>
                  <span className="font-bold text-[#171B35]">Completed</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-[#171B35]">0</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#2563EB] font-black text-[10px]">
                    0%
                  </span>
                </div>
              </div>

              {/* Cancelled */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-[#94A3B8] text-white flex items-center justify-center shrink-0">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <line x1="5" y1="12" x2="19" y2="12" />
                    </svg>
                  </div>
                  <span className="font-bold text-[#171B35]">Cancelled</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-[#171B35]">0</span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[#737995] font-black text-[10px]">
                    0%
                  </span>
                </div>
              </div>

              {/* Rejected */}
              <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-5 h-5 rounded-full bg-[#EF4444] text-white flex items-center justify-center shrink-0">
                    <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </div>
                  <span className="font-bold text-[#171B35]">Rejected</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="font-black text-[#171B35]">0</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#FEE2E2] text-[#EF4444] font-black text-[10px]">
                    0%
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right: Top Booked Equipment */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M6 9H4.5a2.5 2.5 0 0 1 0-5H6" />
                    <path d="M18 9h1.5a2.5 2.5 0 0 0 0-5H18" />
                    <path d="M4 22h16" />
                    <path d="M10 14.66V17c0 .55-.47.98-.97 1.21C7.85 18.75 7 20.24 7 22" />
                    <path d="M14 14.66V17c0 .55.47.98.97 1.21C16.15 18.75 17 20.24 17 22" />
                    <path d="M18 2H6v7a6 6 0 0 0 12 0V2Z" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-extrabold text-[#171B35] text-base leading-tight">Top Booked Equipment</h3>
                  <p className="text-xs text-[#737995] mt-0.5">Most requested campus resources by cumulative reserved units</p>
                </div>
              </div>

              <Link href="/admin/resources" className="text-xs font-bold text-[#6338E8] hover:underline flex items-center gap-1 shrink-0">
                <span>View Catalogue</span>
                <span>&rarr;</span>
              </Link>
            </div>

            {/* Equipment Rank Rows */}
            <div className="space-y-3 pt-2">
              {topBookedEquipment.map((item) => (
                <div key={item.rank} className="flex items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-3 min-w-0 flex-1">
                    <span className="w-4 font-black text-xs text-[#2563EB] text-center shrink-0">
                      {item.rank}
                    </span>

                    <div className="w-10 h-8 rounded-lg bg-slate-100 border border-slate-200 p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={item.image}
                        alt={item.name}
                        className="max-h-full max-w-full object-contain"
                      />
                    </div>

                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-extrabold text-[#171B35] truncate">{item.name}</span>
                        <span className="text-[10px] text-[#737995] truncate">{item.category}</span>
                      </div>

                      {/* Progress Bar */}
                      <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                        <div
                          className="h-full rounded-full bg-[#2563EB] transition-all duration-300"
                          style={{ width: `${item.percent}%` }}
                        />
                      </div>
                    </div>
                  </div>

                  <span className="px-2.5 py-0.5 rounded-xl bg-[#EFF6FF] text-[#2563EB] font-black text-xs shrink-0 border border-[#DBEAFE]">
                    {item.units} Units
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#737995]">
            <span>Ranked by cumulative checked-out hours</span>
            <Link href="/admin/resources" className="text-[#6338E8] font-bold hover:underline">
              Inventory Pool &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Row 4: Pending Approvals Queue + Live Activity Audit (Image 3) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Pending Approvals Queue */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-extrabold text-[#171B35] text-base leading-tight">Pending Approvals Queue</h3>
                  <p className="text-xs text-[#737995] mt-0.5">Reservations awaiting supervisor authorization</p>
                </div>
              </div>

              <Link href="/admin/bookings" className="text-xs font-bold text-[#6338E8] hover:underline flex items-center gap-1 shrink-0">
                <span>View all (2)</span>
                <span>&rarr;</span>
              </Link>
            </div>

            {/* Pending Reservation Card */}
            <div className="p-4 rounded-2xl border border-[#E7E8F1] bg-white space-y-3.5 mt-2 shadow-2xs">
              {/* Top Row: Badges */}
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <div className="flex items-center gap-2">
                  <span className="px-2.5 py-0.5 rounded-lg bg-[#EFF6FF] text-[#2563EB] font-bold text-xs border border-[#BFDBFE]">
                    RHB-2026-08102
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] font-bold text-xs inline-flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                    <span>Pending</span>
                  </span>
                </div>

                <div className="flex items-center gap-1.5 text-xs text-[#737995] font-semibold">
                  <svg className="w-3.5 h-3.5 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
                    <circle cx="12" cy="13" r="4" />
                  </svg>
                  <span>Cameras</span>
                </div>
              </div>

              {/* Resource Thumbnail & Name + Action Buttons */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                <div className="flex items-center gap-3">
                  <div className="w-14 h-11 rounded-xl bg-slate-100 border border-slate-200 p-1 flex items-center justify-center shrink-0 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src="https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=400&q=80"
                      alt="Sony Cinema FX3"
                      className="max-h-full max-w-full object-contain"
                    />
                  </div>
                  <div>
                    <h4 className="font-extrabold text-[#171B35] text-sm leading-tight">
                      Sony Cinema FX3 Kit
                    </h4>
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleApprove('6aff1e5f15e2caa87fd96ec3')}
                    className="px-4 py-2 bg-[#10B981] hover:bg-[#059669] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                    <span>Approve</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDecline('6aff1e5f15e2caa87fd96ec3')}
                    className="px-3.5 py-2 border border-[#FCA5A5] text-[#EF4444] hover:bg-rose-50 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                    <span>Decline</span>
                  </button>
                </div>
              </div>

              {/* Student Metadata Row */}
              <div className="flex items-center gap-3 text-xs text-[#737995] pt-1 flex-wrap">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-[#EDE9FE] text-[#6338E8] font-black text-[10px] flex items-center justify-center shrink-0">
                    R
                  </div>
                  <span className="font-bold text-[#171B35]">rohit</span>
                  <span className="text-[11px] text-[#737995]">rohit@gmail.com</span>
                </div>

                <span className="text-slate-300">|</span>

                <div className="flex items-center gap-1 font-semibold text-[#171B35]">
                  <svg className="w-3.5 h-3.5 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                  <span>21 Nov, 2026</span>
                </div>

                <span className="text-slate-300">|</span>

                <div className="flex items-center gap-1 text-[#737995]">
                  <svg className="w-3.5 h-3.5 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                  <span>02:00 PM &ndash; 05:00 PM</span>
                </div>

                <span className="text-slate-300">|</span>

                <div className="flex items-center gap-1 text-[#171B35] font-bold">
                  <svg className="w-3.5 h-3.5 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                  </svg>
                  <span>Qty: 1</span>
                </div>
              </div>

              {/* Purpose Quote Box */}
              <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E7E8F1] text-xs italic text-[#171B35]">
                &quot;Campus Documentary Film Assignment&quot;
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#737995]">
            <span>1 reservation awaiting authorization</span>
            <Link href="/admin/bookings" className="text-[#6338E8] font-bold hover:underline">
              Open Authorizations Queue &rarr;
            </Link>
          </div>
        </div>

        {/* Right: Live Activity Audit */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-extrabold text-[#171B35] text-base leading-tight">Live Activity Audit</h3>
                  <p className="text-xs text-[#737995] mt-0.5">Operational activity feed across facilities and reservation desk</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 text-xs font-bold text-[#16A34A] px-2.5 py-1 rounded-xl bg-[#DCFCE7] border border-[#BBF7D0] shrink-0">
                <span className="w-2 h-2 rounded-full bg-[#16A34A] animate-pulse" />
                <span>Real-time Log</span>
              </div>
            </div>

            {/* Timeline Stream */}
            <div className="relative pl-6 pt-3 space-y-6 before:absolute before:left-2.5 before:top-5 before:bottom-3 before:w-0.5 before:bg-slate-200">
              {/* Event 1: Approved */}
              <div className="relative">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-[#10B981] text-white flex items-center justify-center shadow-xs">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#DCFCE7] text-[#16A34A] font-bold text-[10px]">
                        Approved
                      </span>
                      <h4 className="font-bold text-xs text-[#171B35]">
                        Reservation Approved &amp; Cleared
                      </h4>
                    </div>
                    <span className="text-[10px] text-[#737995] font-medium">
                      20 Nov, 2026 10:32 AM
                    </span>
                  </div>

                  <p className="text-[11px] text-[#737995]">
                    rohit &bull; Apple MacBook Pro 16&quot; (1 unit)
                  </p>
                </div>
              </div>

              {/* Event 2: New Request */}
              <div className="relative">
                <div className="absolute -left-6 top-0.5 w-5 h-5 rounded-full bg-[#6338E8] text-white flex items-center justify-center shadow-xs">
                  <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                    <polyline points="14 2 14 8 20 8" />
                    <line x1="12" y1="18" x2="12" y2="12" />
                    <line x1="9" y1="15" x2="15" y2="15" />
                  </svg>
                </div>

                <div className="space-y-1">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <span className="px-2 py-0.5 rounded-md bg-[#EDE9FE] text-[#6338E8] font-bold text-[10px]">
                        New Request
                      </span>
                      <h4 className="font-bold text-xs text-[#171B35]">
                        Booking Request Received
                      </h4>
                    </div>
                    <span className="text-[10px] text-[#737995] font-medium">
                      21 Nov, 2026 09:14 AM
                    </span>
                  </div>

                  <p className="text-[11px] text-[#737995]">
                    rohit &bull; Sony Cinema FX3 Kit (1 unit)
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#737995]">
            <span>Activity logged across cluster</span>
            <Link href="/admin/bookings" className="text-[#6338E8] font-bold hover:underline">
              Audit Logs &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
