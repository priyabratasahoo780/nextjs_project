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
import { isDemoAccount } from '@/lib/utils';

export default function AdminDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [resources, setResources] = useState<Resource[]>(() => resourceStore.getAll());
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  // Timeframe for Booking Activity Trends
  const [trendTimeframe, setTrendTimeframe] = useState<'daily' | 'weekly' | 'monthly'>('weekly');
  const [hoveredTrendIndex, setHoveredTrendIndex] = useState<number | null>(null);

  // Inline approval / decline handling for Pending Queue
  const [actionBanner, setActionBanner] = useState<{ text: string; tone: 'approved' | 'declined' } | null>(null);
  const [copiedUniCode, setCopiedUniCode] = useState(false);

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

  const isDemo = isDemoAccount(currentUser?.email);

  // 7 Top KPI Metrics (Real values for real admins; demo fallbacks ONLY for demo account)
  const totalResourcesCount = isDemo ? (resources.length > 0 ? resources.length : 8) : resources.length;
  const totalUnitsTracked = isDemo ? (resources.reduce((sum, r) => sum + r.totalQuantity, 0) || 86) : resources.reduce((sum, r) => sum + r.totalQuantity, 0);
  const availableUnits = isDemo ? (resources.reduce((sum, r) => sum + r.availableQuantity, 0) || 82) : resources.reduce((sum, r) => sum + r.availableQuantity, 0);
  const approvedList = bookings.filter((b) => b.status === 'Approved');
  const pendingList = bookings.filter((b) => b.status === 'Pending');
  const completedList = bookings.filter((b) => b.status === 'Completed');
  const cancelledList = bookings.filter((b) => b.status === 'Cancelled');
  const rejectedList = bookings.filter((b) => b.status === 'Rejected');

  const pendingCount = isDemo ? (pendingList.length || 1) : pendingList.length;
  const approvedCount = isDemo ? (approvedList.length || 1) : approvedList.length;
  const overdueCount = issueReturnStore.getOverdueIssues().length;
  const maintenanceCount = resources.filter((r) => r.status === 'Maintenance').length;

  // Approve / Decline Handlers
  const handleApprove = (bookingId: string) => {
    const ok = bookingStore.approveBooking(bookingId, 'Cleared and approved by facility administrator.');
    if (ok) {
      setActionBanner({ text: 'Booking approved and cleared for pickup.', tone: 'approved' });
      setTimeout(() => setActionBanner(null), 4000);
    }
  };

  const handleDecline = (bookingId: string) => {
    bookingStore.rejectBooking(bookingId, 'Requested time slot has high schedule contention.');
    setActionBanner({ text: 'Booking request declined and logged.', tone: 'declined' });
    setTimeout(() => setActionBanner(null), 4000);
  };

  // Trend dataset matrix: dynamic from real bookings for real admins
  const demoTrendData = {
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

  const computeRealTrend = () => {
    const validBookings = bookings.filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected');
    if (trendTimeframe === 'weekly') {
      const labels = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const counts = [0, 0, 0, 0, 0, 0, 0];
      validBookings.forEach((b) => {
        const d = new Date(`${b.date}T00:00:00`);
        if (!isNaN(d.getTime())) {
          const jsDay = d.getDay(); // 0=Sun..6=Sat
          const idx = jsDay === 0 ? 6 : jsDay - 1;
          counts[idx] += 1;
        }
      });
      const maxC = Math.max(...counts, 1);
      const pts = labels.map((label, idx) => ({
        label,
        bookings: counts[idx],
        util: validBookings.length === 0 ? 0 : Math.round((counts[idx] / maxC) * 100),
      }));
      const avg = validBookings.length === 0 ? 0 : Math.round(pts.reduce((s, p) => s + p.util, 0) / pts.length);
      return { points: pts, totalBookings: validBookings.length, avgUtil: avg };
    }
    if (trendTimeframe === 'daily') {
      const slots = ['08:00', '10:00', '12:00', '14:00', '16:00', '18:00'];
      const counts = [0, 0, 0, 0, 0, 0];
      validBookings.forEach((b) => {
        const s = (b.startTime || '').toLowerCase();
        if (s.includes('08') || s.includes('09')) counts[0] += 1;
        else if (s.includes('10') || s.includes('11')) counts[1] += 1;
        else if (s.includes('12') || s.includes('01')) counts[2] += 1;
        else if (s.includes('02') || s.includes('03')) counts[3] += 1;
        else if (s.includes('04') || s.includes('05')) counts[4] += 1;
        else counts[5] += 1;
      });
      const maxC = Math.max(...counts, 1);
      const pts = slots.map((label, idx) => ({
        label,
        bookings: counts[idx],
        util: validBookings.length === 0 ? 0 : Math.round((counts[idx] / maxC) * 100),
      }));
      const avg = validBookings.length === 0 ? 0 : Math.round(pts.reduce((s, p) => s + p.util, 0) / pts.length);
      return { points: pts, totalBookings: validBookings.length, avgUtil: avg };
    }
    const weeks = ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'];
    const counts = [0, 0, 0, 0];
    validBookings.forEach((b) => {
      const d = new Date(`${b.date}T00:00:00`);
      if (!isNaN(d.getTime())) {
        const idx = Math.min(3, Math.floor((d.getDate() - 1) / 7));
        counts[idx] += 1;
      }
    });
    const maxC = Math.max(...counts, 1);
    const pts = weeks.map((label, idx) => ({
      label,
      bookings: counts[idx],
      util: validBookings.length === 0 ? 0 : Math.round((counts[idx] / maxC) * 100),
    }));
    const avg = validBookings.length === 0 ? 0 : Math.round(pts.reduce((s, p) => s + p.util, 0) / pts.length);
    return { points: pts, totalBookings: validBookings.length, avgUtil: avg };
  };

  const trendData = isDemo && bookings.length === 0 ? demoTrendData : computeRealTrend();

  // Category Fleet Distribution (computed dynamically from real university inventory)
  const categoryIconMap: Record<string, React.ReactNode> = {
    Cameras: (
      <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path d="M23 19a2 2 0 0 1-2 2H3a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4l2-3h6l2 3h4a2 2 0 0 1 2 2z" />
        <circle cx="12" cy="13" r="4" />
      </svg>
    ),
    Laptops: (
      <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
        <line x1="2" y1="20" x2="22" y2="20" />
      </svg>
    ),
    Projectors: (
      <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="7" width="20" height="10" rx="2" />
        <circle cx="17" cy="12" r="2" />
        <line x1="7" y1="17" x2="7" y2="19" />
        <line x1="17" y1="17" x2="17" y2="19" />
      </svg>
    ),
    'Meeting Rooms': (
      <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="9" cy="7" r="4" />
        <path d="M23 21v-2a4 4 0 0 0-3-3.87" />
        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
      </svg>
    ),
    'Laboratory Equipment': (
      <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path d="M10 2v7.31L4.62 19.46A2 2 0 0 0 6.38 22h11.24a2 2 0 0 0 1.76-2.54L14 9.31V2" />
        <line x1="8.5" y1="2" x2="15.5" y2="2" />
        <line x1="7" y1="15" x2="17" y2="15" />
      </svg>
    ),
    'Sports Equipment': (
      <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path d="M2 12h20" />
        <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
      </svg>
    ),
  };

  const baseCategoryNames = Array.from(
    new Set([
      'Cameras',
      'Laptops',
      'Projectors',
      'Meeting Rooms',
      'Laboratory Equipment',
      'Sports Equipment',
      ...resources.map((r) => r.category).filter(Boolean),
    ])
  );

  const fleetCategories = baseCategoryNames.map((catName) => {
    const matchingResources = resources.filter((r) => r.category === catName);
    const total = matchingResources.reduce((s, r) => s + r.totalQuantity, 0);
    const avail = matchingResources.reduce((s, r) => s + r.availableQuantity, 0);
    const inUse = Math.max(0, total - avail);
    const loadPercent = total > 0 ? Math.round((inUse / total) * 100) : 0;

    return {
      name: catName,
      icon: categoryIconMap[catName] || (
        <svg className="w-4 h-4 text-[#2563EB]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
        </svg>
      ),
      inUse: isDemo && resources.length === 0 ? 1 : inUse,
      total: isDemo && resources.length === 0 ? 10 : total,
      loadPercent: isDemo && resources.length === 0 ? 10 : loadPercent,
    };
  });

  const recentBookingsList = bookings.slice(0, 6);
  const activeCategoryTiersCount = fleetCategories.filter((c) => c.total > 0).length;
  const maxTrendBookings = Math.max(...trendData.points.map((p) => p.bookings), 0);
  const yAxisMax = Math.max(5, Math.ceil(maxTrendBookings / 5) * 5);
  const peakPoint = trendData.points.reduce(
    (best, pt) => (pt.bookings > best.bookings ? pt : best),
    trendData.points[0] || { label: '—', bookings: 0, util: 0 }
  );
  const fleetReadyPct =
    totalUnitsTracked > 0 ? Math.round((availableUnits / totalUnitsTracked) * 100) : 0;

  const handleCopyUniversityCode = () => {
    const code = currentUser?.universityCode;
    if (!code) return;
    navigator.clipboard.writeText(code);
    setCopiedUniCode(true);
    setTimeout(() => setCopiedUniCode(false), 1800);
  };

  if (!mounted) {
    return (
      <div className="space-y-6 pb-12 animate-pulse">
        <div className="h-16 bg-white/80 rounded-2xl border border-[#E7E8F1]" />
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="h-24 bg-white/80 rounded-2xl border border-[#E7E8F1]" />
          ))}
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="h-80 bg-white/80 rounded-2xl border border-[#E7E8F1]" />
          <div className="h-80 bg-white/80 rounded-2xl border border-[#E7E8F1]" />
        </div>
      </div>
    );
  }

  const kpiCards = [
    {
      label: 'Total Resources',
      value: totalResourcesCount,
      sub: `${totalUnitsTracked} units tracked`,
      href: '/admin/resources',
      valueClass: 'text-[#171B35]',
      subClass: 'text-emerald-600',
      iconBg: 'bg-[#EDE9FE] text-[#6338E8]',
      borderHover: 'hover:border-[#6338E8]/40',
      sparkStroke: '#6338E8',
      sparkId: 'sparkPurple',
      sparkPath: 'M0 24 C 14 22, 22 14, 34 16 C 46 18, 54 6, 72 4',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      ),
    },
    {
      label: 'Available Units',
      value: availableUnits,
      sub: `${fleetReadyPct}% ready`,
      href: '/admin/inventory',
      valueClass: 'text-[#171B35]',
      subClass: 'text-emerald-600',
      iconBg: 'bg-[#ECFDF5] text-emerald-600',
      borderHover: 'hover:border-emerald-300',
      sparkStroke: '#10B981',
      sparkId: 'sparkEmerald',
      sparkPath: 'M0 24 C 16 20, 26 22, 38 14 C 50 7, 60 12, 72 3',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      ),
    },
    {
      label: 'Pending Approvals',
      value: pendingCount,
      sub: pendingCount > 0 ? 'Needs review' : 'Queue clear',
      href: '/admin/bookings',
      valueClass: 'text-amber-600',
      subClass: 'text-amber-600',
      iconBg: 'bg-[#FEF3C7] text-amber-600',
      borderHover: 'hover:border-amber-300',
      sparkStroke: '#F59E0B',
      sparkId: 'sparkAmber',
      sparkPath: 'M0 24 C 16 23, 28 19, 40 13 C 52 8, 60 10, 72 4',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="10" />
          <polyline points="12 6 12 12 16 14" />
        </svg>
      ),
    },
    {
      label: 'Active & Overdue',
      value: approvedCount,
      sub: overdueCount > 0 ? `${overdueCount} overdue` : 'On schedule',
      href: overdueCount > 0 ? '/admin/issue-return/overdue' : '/admin/issue-return',
      valueClass: overdueCount > 0 ? 'text-rose-600' : 'text-[#171B35]',
      subClass: overdueCount > 0 ? 'text-rose-600' : 'text-emerald-600',
      iconBg: overdueCount > 0 ? 'bg-rose-50 text-rose-600' : 'bg-[#EFF6FF] text-blue-600',
      borderHover: overdueCount > 0 ? 'hover:border-rose-300' : 'hover:border-blue-300',
      sparkStroke: overdueCount > 0 ? '#EF4444' : '#3B82F6',
      sparkId: 'sparkBlue',
      sparkPath: 'M0 23 C 15 21, 25 14, 38 17 C 50 19, 60 11, 72 4',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <circle cx="12" cy="12" r="9" />
          <path d="M12 7v5l3 2" />
        </svg>
      ),
    },
  ];

  // Smooth SVG path for Booking Activity Trends Utilization curve (0..100 coordinates)
  const utilCurvePath = (() => {
    const pts = trendData.points.map((pt, i) => ({
      x: ((i + 0.5) / Math.max(trendData.points.length, 1)) * 100,
      y: Math.min(92, Math.max(6, 100 - pt.util)),
    }));
    if (pts.length === 0) return '';
    let d = `M ${pts[0].x} ${pts[0].y}`;
    for (let i = 0; i < pts.length - 1; i++) {
      const p0 = pts[i === 0 ? i : i - 1];
      const p1 = pts[i];
      const p2 = pts[i + 1];
      const p3 = pts[i + 2] || p2;
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return d;
  })();

  const utilAreaPath = utilCurvePath && trendData.points.length > 0
    ? `${utilCurvePath} L ${((trendData.points.length - 0.5) / trendData.points.length) * 100} 100 L ${(0.5 / trendData.points.length) * 100} 100 Z`
    : '';

  return (
    <div className="space-y-6 pb-12">
      {/* 1. Campus Hero Banner (Matching Reference Admin Command Dashboard) */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E5E2FA] bg-[#ECE8FE] shadow-2xs">
        <div
          aria-hidden="true"
          className="hidden md:block absolute inset-y-0 right-0 w-[62%] bg-cover bg-right bg-no-repeat"
          style={{ backgroundImage: "url('/images/calendar-campus-banner.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#ECE8FE] via-[#EFEBFD]/94 to-transparent"
        />

        <div className="relative z-10 p-6 sm:p-7 max-w-2xl space-y-3.5">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] sm:text-[11px] font-bold uppercase tracking-wider text-[#5B32E8] bg-[#DCD4FE]/90 px-3 py-1 rounded-full">
              Institutional Admin Portal
            </span>
          </div>

          <div>
            <h1 className="text-2xl sm:text-[30px] font-bold text-[#171B35] tracking-tight leading-tight">
              Admin Command Dashboard
            </h1>
            <p className="text-xs sm:text-sm text-[#5A607F] mt-1">
              Fleet inventory telemetry, queue authorization, and campus resource circulation.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              href="/admin/resources/add"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-gradient-to-r from-[#6338E8] to-[#7C4DFF] hover:from-[#5228D0] hover:to-[#6338E8] text-white rounded-xl text-xs font-semibold shadow-sm shadow-[#6338E8]/25 transition cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <line x1="12" y1="5" x2="12" y2="19" />
                <line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              <span>Add New Resource</span>
            </Link>

            <Link
              href="/admin/bookings"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/95 hover:bg-white border border-[#E5E2FA] hover:border-[#6338E8]/40 text-[#171B35] rounded-xl text-xs font-semibold transition shadow-2xs"
            >
              <svg className="w-3.5 h-3.5 text-[#5A607F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Manage Bookings</span>
            </Link>

            <Link
              href="/admin/issue-return"
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-white/95 hover:bg-white border border-[#E5E2FA] hover:border-[#6338E8]/40 text-[#171B35] rounded-xl text-xs font-semibold transition shadow-2xs"
            >
              <svg className="w-3.5 h-3.5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
              </svg>
              <span>Issue &amp; Return</span>
            </Link>
          </div>
        </div>
      </div>

      {actionBanner && (
        <div
          className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 border animate-in fade-in ${
            actionBanner.tone === 'approved'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            {actionBanner.tone === 'approved' ? (
              <polyline points="20 6 9 17 4 12" />
            ) : (
              <>
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </>
            )}
          </svg>
          <span>{actionBanner.text}</span>
        </div>
      )}

      {/* Fresh Institutional Onboarding Launchpad (only for new real campuses with 0 resources) */}
      {!isDemo && resources.length === 0 && (
        <div
          className="relative overflow-hidden rounded-2xl bg-[#171A35] text-white p-5 sm:p-7 shadow-md border border-[#2B325F] flex flex-col lg:flex-row lg:items-center justify-between gap-5"
        >
          {/* Painterly Ghibli Campus Pavilion Background */}
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-cover bg-right sm:bg-center bg-no-repeat"
            style={{ backgroundImage: "url('/images/admin-ghibli-launchpad.jpg')" }}
          />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-gradient-to-r from-[#141731]/95 via-[#191C3B]/80 to-[#191C3B]/45"
          />

          <div className="relative z-10 space-y-1.5 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#6338E8]/40 backdrop-blur-xs border border-[#A78BFA]/40 text-[#E9D5FF] text-[10px] font-bold uppercase tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Campus Setup Launchpad
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight drop-shadow-xs">
              Welcome! Let&apos;s launch your university equipment pool.
            </h2>
            <p className="text-xs text-slate-200/95 leading-relaxed">
              Enroll your first cameras, laptops, or lab facilities, then share your campus code below so students can sign up and reserve them.
            </p>
          </div>

          <div className="relative z-10 flex flex-wrap items-center gap-3 shrink-0">
            {currentUser?.universityCode && (
              <button
                type="button"
                onClick={handleCopyUniversityCode}
                className="px-3.5 py-2.5 rounded-xl bg-[#141731]/75 hover:bg-[#141731]/90 backdrop-blur-md border border-white/25 text-xs font-mono font-semibold text-white flex items-center gap-2 transition cursor-pointer shadow-sm"
                title="Copy Campus Code for students"
              >
                <span className="text-[#C4B5FD]">CODE:</span>
                <span>{currentUser.universityCode}</span>
                <span className="font-sans text-[10px] px-2 py-0.5 rounded-md bg-white/15 text-emerald-300 font-bold">
                  {copiedUniCode ? 'Copied' : 'Copy'}
                </span>
              </button>
            )}
            <Link
              href="/admin/resources/add"
              className="px-4 py-2.5 rounded-xl bg-[#6338E8] hover:bg-[#5228D0] text-white text-xs font-semibold shadow-md shadow-[#6338E8]/35 transition inline-flex items-center gap-1.5"
            >
              <span>+ Enroll First Resource</span>
            </Link>
          </div>
        </div>
      )}

      {/* 2. 4 Sparkline KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {kpiCards.map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className={`group relative overflow-hidden bg-white p-5 rounded-2xl border border-[#E7E8F1] ${kpi.borderHover} shadow-2xs hover:shadow-sm hover:-translate-y-0.5 transition-all flex flex-col justify-between min-h-[122px]`}
          >
            <div className="flex items-center gap-2.5 relative z-10">
              <div className={`w-8 h-8 rounded-full ${kpi.iconBg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                {kpi.icon}
              </div>
              <span className="text-xs font-semibold text-[#5A607F] truncate">
                {kpi.label}
              </span>
            </div>

            <div className="mt-2.5 relative z-10 pr-16">
              <p className={`text-2xl sm:text-[26px] font-bold tabular-nums leading-tight ${kpi.valueClass}`}>
                {kpi.value}
              </p>
              <p className={`text-[11px] font-semibold mt-1 flex items-center gap-1 ${kpi.subClass}`}>
                <span>&uarr;</span>
                <span className="truncate">{kpi.sub}</span>
              </p>
            </div>

            {/* Subtle Bottom-Right Mini Sparkline Wave */}
            <svg
              className="w-20 h-9 absolute right-2 bottom-2 pointer-events-none opacity-85"
              viewBox="0 0 74 28"
              fill="none"
            >
              <defs>
                <linearGradient id={kpi.sparkId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={kpi.sparkStroke} stopOpacity="0.22" />
                  <stop offset="100%" stopColor={kpi.sparkStroke} stopOpacity="0.0" />
                </linearGradient>
              </defs>
              <path d={`${kpi.sparkPath} L 72 28 L 0 28 Z`} fill={`url(#${kpi.sparkId})`} />
              <path
                d={kpi.sparkPath}
                stroke={kpi.sparkStroke}
                strokeWidth="2"
                strokeLinecap="round"
              />
            </svg>
          </Link>
        ))}
      </div>

      {/* Row 1: Booking Activity Trends (7 cols) + Category Fleet Distribution (5 cols) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Booking Activity Trends Dual-Axis Chart */}
        <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-2xl border border-[#E7E8F1] shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <rect x="3" y="4" width="18" height="18" rx="2" />
                    <line x1="16" y1="2" x2="16" y2="6" />
                    <line x1="8" y1="2" x2="8" y2="6" />
                    <line x1="3" y1="10" x2="21" y2="10" />
                  </svg>
                </div>
                <div>
                  <h2 className="font-bold text-[#171B35] text-base leading-tight">Booking Activity Trends</h2>
                  <p className="text-xs text-[#737995] mt-0.5">Recent booking activity and utilization</p>
                </div>
              </div>

              {/* Daily / Weekly / Monthly Switcher */}
              <div className="bg-[#F5F6FC] p-1 rounded-full flex items-center gap-1 self-start sm:self-auto shrink-0 border border-[#E7E8F1]">
                {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTrendTimeframe(tf)}
                    className={`px-3 py-1 rounded-full text-xs font-semibold capitalize transition cursor-pointer ${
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
            <div className="flex items-center justify-between pt-3.5 pb-2 text-xs">
              <div className="flex items-center gap-5">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-sm bg-[#6338E8]" />
                  <span className="font-semibold text-[#171B35]">Bookings (Count)</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full border-2 border-[#8B5CF6] bg-white" />
                  <span className="font-medium text-[#737995]">Utilization (%)</span>
                </div>
              </div>
              <div className="hidden sm:flex items-center gap-3 text-[10px] font-semibold uppercase tracking-wider text-[#94A3B8]">
                <span>Left: Count</span>
                <span>Right: %</span>
              </div>
            </div>

            {/* Clean Dual-Axis Chart Plot Area (zero label/dot collisions) */}
            <div className="pt-2 pb-1">
              <div className="flex items-stretch gap-2">
                {/* Left Y-Axis Scale */}
                <div className="w-7 h-52 flex flex-col justify-between items-end text-[10px] font-mono text-[#94A3B8] select-none py-0.5 shrink-0">
                  {[1, 0.8, 0.6, 0.4, 0.2, 0].map((ratio) => (
                    <span key={ratio} className="leading-none">
                      {Math.round(yAxisMax * ratio)}
                    </span>
                  ))}
                </div>

                {/* Inner Plot Box */}
                <div className="relative flex-1 h-52 border-b border-slate-200">
                  {/* Subtle Dashed Gridlines */}
                  <div className="absolute inset-0 flex flex-col justify-between pointer-events-none">
                    {[100, 80, 60, 40, 20, 0].map((pctTick) => (
                      <div
                        key={pctTick}
                        className={`w-full ${pctTick === 0 ? '' : 'border-t border-dashed border-slate-100'}`}
                      />
                    ))}
                  </div>

                  {trendData.totalBookings === 0 ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4">
                      <div className="w-10 h-10 rounded-xl bg-[#F5F6FC] border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center mb-2">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3-3 3 3 4-4M8 21l4-4 4 4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                        </svg>
                      </div>
                      <p className="text-xs font-semibold text-[#171B35]">
                        No Reservations Recorded Yet
                      </p>
                      <p className="text-[11px] text-[#737995] mt-0.5 max-w-xs">
                        Add campus equipment and share your institution code with students to populate live booking telemetry.
                      </p>
                    </div>
                  ) : (
                    <>
                      {/* Bars */}
                      <div className="absolute inset-0 flex items-end justify-between px-2 sm:px-4 z-10">
                        {trendData.points.map((pt, idx) => {
                          const barHeightPct = pt.bookings > 0 ? Math.max((pt.bookings / yAxisMax) * 100, 8) : 0;
                          const isHovered = hoveredTrendIndex === idx;

                          return (
                            <div
                              key={pt.label}
                              onMouseEnter={() => setHoveredTrendIndex(idx)}
                              onMouseLeave={() => setHoveredTrendIndex(null)}
                              className="flex-1 flex flex-col items-center justify-end h-full group relative cursor-pointer"
                            >
                              {isHovered && (
                                <div className="absolute -top-9 bg-[#171B35] text-white text-[10px] font-semibold py-1 px-2.5 rounded-lg shadow-lg whitespace-nowrap z-30">
                                  {pt.label}: {pt.bookings} booking(s) · {pt.util}%
                                </div>
                              )}

                              {pt.bookings > 0 && (
                                <span className="text-[10px] font-mono font-semibold text-[#171B35] mb-1">
                                  {pt.bookings}
                                </span>
                              )}

                              <div
                                style={{ height: `${barHeightPct}%` }}
                                className={`w-6 sm:w-8 rounded-t-lg transition-all duration-200 ${
                                  pt.bookings > 0
                                    ? 'bg-gradient-to-t from-[#6338E8] to-[#818CF8] shadow-2xs group-hover:brightness-110'
                                    : 'bg-slate-200/70 h-1'
                                }`}
                              />
                            </div>
                          );
                        })}
                      </div>

                      {/* Smooth Utilization Curve SVG + Lavender Area Fill */}
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="absolute inset-0 w-full h-full pointer-events-none z-20"
                      >
                        <defs>
                          <linearGradient id="utilAreaGrad" x1="0" y1="0" x2="0" y2="1">
                            <stop offset="0%" stopColor="#8B5CF6" stopOpacity="0.16" />
                            <stop offset="100%" stopColor="#8B5CF6" stopOpacity="0.0" />
                          </linearGradient>
                        </defs>
                        {utilAreaPath && <path d={utilAreaPath} fill="url(#utilAreaGrad)" />}
                        {utilCurvePath && (
                          <path
                            d={utilCurvePath}
                            fill="none"
                            stroke="#6338E8"
                            strokeWidth="2"
                            vectorEffect="non-scaling-stroke"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        )}
                      </svg>

                      {/* Crisp HTML Circular Nodes (never stretch with aspect ratio) */}
                      <div className="absolute inset-0 pointer-events-none z-20">
                        {trendData.points.map((pt, i) => {
                          const xPct = ((i + 0.5) / trendData.points.length) * 100;
                          const yPct = Math.min(96, Math.max(4, 100 - pt.util));
                          return (
                            <span
                              key={pt.label}
                              className="absolute w-2.5 h-2.5 -translate-x-1/2 -translate-y-1/2 rounded-full bg-white border-2 border-[#6338E8] shadow-2xs"
                              style={{ left: `${xPct}%`, top: `${yPct}%` }}
                            />
                          );
                        })}
                      </div>
                    </>
                  )}
                </div>

                {/* Right Y-Axis Scale (%) */}
                <div className="w-9 h-52 flex flex-col justify-between items-start text-[10px] font-mono text-[#94A3B8] select-none py-0.5 shrink-0">
                  {[100, 80, 60, 40, 20, 0].map((val) => (
                    <span key={val} className="leading-none">
                      {val}%
                    </span>
                  ))}
                </div>
              </div>

              {/* Clean Separated X-Axis Labels Row */}
              <div className="flex items-center pl-9 pr-11 mt-2">
                {trendData.points.map((pt) => (
                  <span
                    key={pt.label}
                    className="flex-1 text-center text-[11px] font-semibold text-[#737995]"
                  >
                    {pt.label}
                  </span>
                ))}
              </div>

              {/* 3-Metric Summary Strip to keep Telemetry Card balanced & informative */}
              <div className="grid grid-cols-3 gap-2.5 mt-4 pt-3 border-t border-slate-100">
                <div className="p-2.5 rounded-xl bg-[#F5F6FC] border border-[#E7E8F1]/80">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#737995] block">
                    Peak Window
                  </span>
                  <span className="text-xs font-bold text-[#171B35] tabular-nums mt-0.5 block truncate">
                    {peakPoint.bookings > 0 ? `${peakPoint.label} (${peakPoint.bookings})` : 'No peak yet'}
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#F5F6FC] border border-[#E7E8F1]/80">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#737995] block">
                    Pool Readiness
                  </span>
                  <span className="text-xs font-bold text-[#171B35] tabular-nums mt-0.5 block">
                    {fleetReadyPct}% Ready
                  </span>
                </div>
                <div className="p-2.5 rounded-xl bg-[#F5F6FC] border border-[#E7E8F1]/80">
                  <span className="text-[10px] font-semibold uppercase tracking-wider text-[#737995] block">
                    Approval Queue
                  </span>
                  <span className="text-xs font-bold text-[#171B35] tabular-nums mt-0.5 block">
                    {pendingCount} Pending
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Footer Metrics */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pt-3 border-t border-slate-100 text-xs text-[#737995]">
            <div className="flex items-center gap-2 font-semibold text-[#171B35] tabular-nums">
              <svg className="w-3.5 h-3.5 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
                <line x1="16" y1="2" x2="16" y2="6" />
                <line x1="8" y1="2" x2="8" y2="6" />
                <line x1="3" y1="10" x2="21" y2="10" />
              </svg>
              <span>Total in view: {trendData.totalBookings} bookings</span>
              <span className="text-slate-300">|</span>
              <span className="text-[#737995] font-medium">Avg. utilization: {trendData.avgUtil}%</span>
            </div>

            <Link
              href="/admin/analytics"
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-xl bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#6338E8] font-semibold text-[11px] self-start sm:self-auto transition"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
              <span>Full Analytics &rarr;</span>
            </Link>
          </div>
        </div>

        {/* Right: Category Fleet Distribution */}
        <div className="lg:col-span-5 bg-white p-5 sm:p-6 rounded-2xl border border-[#E7E8F1] shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M21.21 15.89A10 10 0 1 1 8 2.83" />
                    <path d="M22 12A10 10 0 0 0 12 2v10z" />
                  </svg>
                </div>
                <div>
                  <h2 className="font-bold text-[#171B35] text-base leading-tight">Category Fleet Distribution</h2>
                  <p className="text-xs text-[#737995] mt-0.5">Capacity &amp; utilization across equipment types</p>
                </div>
              </div>

              <span className="px-2.5 py-1 bg-[#EDE9FE] text-[#6338E8] font-semibold text-[11px] rounded-full shrink-0 tabular-nums">
                {activeCategoryTiersCount}/{fleetCategories.length} Populated
              </span>
            </div>

            {/* Category Rows */}
            <div className="space-y-4 pt-4">
              {fleetCategories.map((cat) => (
                <Link
                  key={cat.name}
                  href={`/admin/resources?category=${encodeURIComponent(cat.name)}`}
                  className="block space-y-2 text-xs group rounded-xl p-1 -mx-1 hover:bg-[#F5F6FC]/70 transition"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2.5 font-semibold text-[#171B35] group-hover:text-[#6338E8] transition min-w-0">
                      <div className="w-8 h-8 rounded-xl bg-[#EFF6FF] border border-[#DBEAFE] flex items-center justify-center shrink-0">
                        {cat.icon}
                      </div>
                      <span className="truncate">{cat.name}</span>
                    </div>

                    <div className="flex items-center gap-2 tabular-nums shrink-0">
                      <span className="text-[11px] text-[#737995] font-medium">
                        {cat.inUse} in use / {cat.total} total
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-full font-semibold text-[10px] ${
                          cat.total === 0
                            ? 'bg-slate-100 text-[#737995]'
                            : cat.loadPercent >= 70
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-[#DCFCE7] text-[#15803D]'
                        }`}
                      >
                        {cat.loadPercent}% load
                      </span>
                    </div>
                  </div>

                  {/* Gradient Progress Bar */}
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        cat.loadPercent >= 70
                          ? 'bg-amber-500'
                          : 'bg-gradient-to-r from-[#6338E8] to-[#8B5CF6]'
                      }`}
                      style={{ width: `${Math.max(cat.loadPercent, cat.inUse > 0 ? 8 : 0)}%` }}
                    />
                  </div>
                </Link>
              ))}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-[#737995]">
            <span>Audited across active campus fleet</span>
            <Link href="/admin/resources" className="text-[#6338E8] font-semibold hover:underline">
              View Fleet Catalogue &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Row 2: Unified Booking Queue (with Inline Actions) + System Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left (7 cols): Recent Booking Requests & Quick Approvals */}
        <div className="lg:col-span-7 bg-white p-5 sm:p-6 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <circle cx="12" cy="12" r="10" />
                    <polyline points="12 6 12 12 16 14" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-[#171B35] text-base leading-tight">Recent Booking Requests</h3>
                  <p className="text-xs text-[#737995] mt-0.5">Review incoming requests or approve pending slots directly</p>
                </div>
              </div>

              <Link href="/admin/bookings" className="text-xs font-bold text-[#6338E8] hover:underline flex items-center gap-1 shrink-0">
                <span>Manage All</span>
                <span>&rarr;</span>
              </Link>
            </div>

            {recentBookingsList.length === 0 ? (
              <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                <div className="w-11 h-11 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center mb-2.5">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-[#171B35]">No Booking Requests Yet</p>
                <p className="text-[11px] text-[#737995] mt-1 max-w-xs">
                  Incoming reservation requests from your students and faculty will appear here for one-click approval.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] uppercase font-bold text-[#737995] tracking-wider">
                      <th className="pb-2">Reference</th>
                      <th className="pb-2">Requester</th>
                      <th className="pb-2">Resource</th>
                      <th className="pb-2">Schedule</th>
                      <th className="pb-2 text-right">Status / Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentBookingsList.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/60 transition">
                        <td className="py-3 font-mono font-bold text-[#6338E8] whitespace-nowrap pr-2">
                          <Link href={`/admin/bookings/${b.id}`} className="hover:underline">
                            {b.bookingReference}
                          </Link>
                        </td>
                        <td className="py-3 pr-2">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-[#EDE9FE] text-[#6338E8] font-bold text-[10px] flex items-center justify-center shrink-0">
                              {(b.userName || 'U').charAt(0).toUpperCase()}
                            </div>
                            <span className="font-semibold text-[#171B35] truncate max-w-[110px]">{b.userName}</span>
                          </div>
                        </td>
                        <td className="py-3 pr-2">
                          <span className="font-semibold text-[#171B35] truncate max-w-[130px] block">
                            {b.resourceName}
                          </span>
                        </td>
                        <td className="py-3 tabular-nums whitespace-nowrap pr-2">
                          <span className="font-semibold text-[#171B35] block">{b.date}</span>
                          <span className="text-[10px] text-[#737995] block">
                            {b.startTime} &ndash; {b.endTime}
                          </span>
                        </td>
                        <td className="py-3 text-right whitespace-nowrap">
                          {b.status === 'Pending' ? (
                            <div className="inline-flex items-center gap-1.5">
                              <button
                                type="button"
                                onClick={() => handleApprove(b.id)}
                                className="px-2.5 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg font-bold text-[11px] transition cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDecline(b.id)}
                                className="px-2 py-1 border border-rose-200 text-rose-600 hover:bg-rose-50 rounded-lg font-bold text-[11px] transition cursor-pointer"
                              >
                                Decline
                              </button>
                            </div>
                          ) : (
                            <span
                              className={`px-2.5 py-1 rounded-full font-semibold text-[11px] inline-flex items-center gap-1 ${
                                b.status === 'Approved'
                                  ? 'bg-[#DCFCE7] text-[#16A34A]'
                                  : b.status === 'Rejected'
                                  ? 'bg-[#FEE2E2] text-[#EF4444]'
                                  : 'bg-slate-100 text-slate-700'
                              }`}
                            >
                              {b.status}
                            </span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#737995]">
            <span>Showing latest requests</span>
            <Link href="/admin/bookings" className="text-[#6338E8] font-bold hover:underline">
              View All {bookings.length} Bookings &rarr;
            </Link>
          </div>
        </div>

        {/* Right (5 cols): System Alerts & Quick Controls */}
        <div className="lg:col-span-5 bg-white p-5 sm:p-6 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
                    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-[#171B35] text-base leading-tight">Operational Alerts</h3>
                  <p className="text-xs text-[#737995] mt-0.5">Items requiring quick administrator action</p>
                </div>
              </div>
            </div>

            <div className="space-y-3 pt-2">
              <Link
                href="/admin/issue-return/overdue"
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition ${
                  overdueCount > 0
                    ? 'bg-[#FEF2F2] hover:bg-[#FEE2E2]/60 border-[#FEE2E2]'
                    : 'bg-[#F5F6FC]/70 hover:bg-[#F5F6FC] border-[#E7E8F1]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      overdueCount > 0 ? 'bg-[#FEE2E2] text-[#EF4444]' : 'bg-white border border-[#E7E8F1] text-emerald-600'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      {overdueCount > 0 ? (
                        <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                      ) : (
                        <polyline points="20 6 9 17 4 12" />
                      )}
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-[#171B35]">Overdue Returns</h4>
                    <p className="text-[11px] text-[#737995] mt-0.5">
                      {overdueCount === 0
                        ? 'No overdue items at the moment.'
                        : `${overdueCount} overdue loan(s) need follow-up.`}
                    </p>
                  </div>
                </div>
                <span
                  className={`w-7 h-7 rounded-full font-bold tabular-nums text-xs flex items-center justify-center shrink-0 ${
                    overdueCount > 0 ? 'bg-[#FEE2E2] text-[#EF4444]' : 'bg-white border border-[#E7E8F1] text-[#737995]'
                  }`}
                >
                  {overdueCount}
                </span>
              </Link>

              <Link
                href="/admin/bookings"
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition ${
                  pendingCount > 0
                    ? 'bg-[#EFF6FF] hover:bg-[#DBEAFE]/60 border-[#DBEAFE]'
                    : 'bg-[#F5F6FC]/70 hover:bg-[#F5F6FC] border-[#E7E8F1]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      pendingCount > 0 ? 'bg-[#DBEAFE] text-[#2563EB]' : 'bg-white border border-[#E7E8F1] text-[#6338E8]'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <circle cx="12" cy="12" r="10" />
                      <line x1="12" y1="16" x2="12" y2="12" />
                      <line x1="12" y1="8" x2="12.01" y2="8" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-[#171B35]">Pending Approvals</h4>
                    <p className="text-[11px] text-[#737995] mt-0.5">
                      {pendingCount === 0
                        ? 'All pending requests cleared.'
                        : `${pendingCount} booking request(s) awaiting decision.`}
                    </p>
                  </div>
                </div>
                <span
                  className={`w-7 h-7 rounded-full font-bold tabular-nums text-xs flex items-center justify-center shrink-0 ${
                    pendingCount > 0 ? 'bg-[#DBEAFE] text-[#2563EB]' : 'bg-white border border-[#E7E8F1] text-[#737995]'
                  }`}
                >
                  {pendingCount}
                </span>
              </Link>

              <Link
                href="/admin/inventory"
                className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 transition ${
                  maintenanceCount > 0
                    ? 'bg-[#FAF5FF] hover:bg-[#F3E8FF]/80 border-[#F3E8FF]'
                    : 'bg-[#F5F6FC]/70 hover:bg-[#F5F6FC] border-[#E7E8F1]'
                }`}
              >
                <div className="flex items-center gap-3">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                      maintenanceCount > 0 ? 'bg-[#F3E8FF] text-[#6338E8]' : 'bg-white border border-[#E7E8F1] text-[#6338E8]'
                    }`}
                  >
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
                    </svg>
                  </div>
                  <div>
                    <h4 className="font-semibold text-xs text-[#171B35]">Maintenance / Hold</h4>
                    <p className="text-[11px] text-[#737995] mt-0.5">
                      {maintenanceCount === 0
                        ? 'All resources are operational.'
                        : `${maintenanceCount} resource(s) flagged for servicing.`}
                    </p>
                  </div>
                </div>
                <span
                  className={`w-7 h-7 rounded-full font-bold tabular-nums text-xs flex items-center justify-center shrink-0 ${
                    maintenanceCount > 0 ? 'bg-[#F3E8FF] text-[#6338E8]' : 'bg-white border border-[#E7E8F1] text-[#737995]'
                  }`}
                >
                  {maintenanceCount}
                </span>
              </Link>
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#737995]">
            <span>Campus policies &amp; quotas</span>
            <Link href="/admin/settings" className="text-[#6338E8] font-bold hover:underline">
              Configure Rules &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
