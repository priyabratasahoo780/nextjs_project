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

  const bookedCount = isDemo ? (approvedList.length || 1) : approvedList.length;
  const pendingCount = isDemo ? (pendingList.length || 1) : pendingList.length;
  const approvedCount = isDemo ? (approvedList.length || 1) : approvedList.length;
  const rejectedCount = rejectedList.length;
  const completedCount = completedList.length;
  const cancelledCount = cancelledList.length;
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

  // Top Booked Equipment computed from real university bookings & resources
  const topBookedEquipment = (() => {
    if (isDemo && bookings.length === 0) {
      return [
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
      ];
    }

    const statsMap = new Map<string, { name: string; category: string; units: number; image: string }>();
    bookings
      .filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected')
      .forEach((b) => {
        const key = b.resourceId || b.resourceName;
        const matchedRes = resources.find((r) => r.id === b.resourceId || r.name === b.resourceName);
        const existing = statsMap.get(key) || {
          name: b.resourceName,
          category: b.category || 'General',
          units: 0,
          image: b.resourceImageUrl || matchedRes?.imageUrl || '',
        };
        existing.units += b.quantity;
        statsMap.set(key, existing);
      });

    const sorted = Array.from(statsMap.values()).sort((a, b) => b.units - a.units).slice(0, 5);
    const maxUnits = sorted[0]?.units || 1;
    return sorted.map((item, idx) => ({
      rank: idx + 1,
      ...item,
      percent: Math.round((item.units / maxUnits) * 100),
    }));
  })();

  const recentBookingsList = bookings.slice(0, 5);
  const totalStatusRecords = bookings.length;
  const pct = (count: number) => (totalStatusRecords > 0 ? Math.round((count / totalStatusRecords) * 100) : 0);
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
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
          {Array.from({ length: 7 }).map((_, idx) => (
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
      label: 'RESOURCES',
      value: totalResourcesCount,
      sub: `${totalUnitsTracked} units tracked`,
      href: '/admin/resources',
      accent: 'text-[#6338E8]',
      iconBg: 'bg-[#EDE9FE] text-[#6338E8]',
      borderHover: 'hover:border-[#6338E8]/40',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <polygon points="12 2 2 7 12 12 22 7 12 2" />
          <polyline points="2 17 12 22 22 17" />
          <polyline points="2 12 12 17 22 12" />
        </svg>
      ),
    },
    {
      label: 'AVAILABLE',
      value: availableUnits,
      sub: 'Ready for checkout',
      href: '/admin/inventory',
      accent: 'text-emerald-600',
      iconBg: 'bg-emerald-50 text-emerald-600',
      borderHover: 'hover:border-emerald-300',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
          <path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" />
          <polyline points="22 4 12 14.01 9 11.01" />
        </svg>
      ),
    },
    {
      label: 'BOOKED',
      value: bookedCount,
      sub: 'Active loans',
      href: '/admin/issue-return',
      accent: 'text-amber-600',
      iconBg: 'bg-amber-50 text-amber-600',
      borderHover: 'hover:border-amber-300',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
    },
    {
      label: 'PENDING',
      value: pendingCount,
      sub: 'Require review',
      href: '/admin/bookings',
      accent: 'text-blue-600',
      iconBg: 'bg-blue-50 text-blue-600',
      borderHover: 'hover:border-blue-300',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
          <line x1="16" y1="2" x2="16" y2="6" />
          <line x1="8" y1="2" x2="8" y2="6" />
          <line x1="3" y1="10" x2="21" y2="10" />
        </svg>
      ),
    },
    {
      label: 'APPROVED',
      value: approvedCount,
      sub: 'Confirmed slots',
      href: '/admin/bookings',
      accent: 'text-[#171B35]',
      iconBg: 'bg-emerald-50 text-emerald-600',
      borderHover: 'hover:border-emerald-300',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
          <polyline points="20 6 9 17 4 12" />
        </svg>
      ),
    },
    {
      label: 'REJECTED',
      value: rejectedCount,
      sub: 'Declined slots',
      href: '/admin/bookings',
      accent: rejectedCount > 0 ? 'text-rose-600' : 'text-[#5A607F]',
      iconBg: rejectedCount > 0 ? 'bg-rose-50 text-rose-600' : 'bg-[#F5F6FC] text-[#737995]',
      borderHover: 'hover:border-rose-300',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
          <line x1="18" y1="6" x2="6" y2="18" />
          <line x1="6" y1="6" x2="18" y2="18" />
        </svg>
      ),
    },
    {
      label: 'OVERDUE',
      value: overdueCount,
      sub: overdueCount > 0 ? 'Action required' : 'All returns on time',
      href: '/admin/issue-return/overdue',
      accent: overdueCount > 0 ? 'text-rose-600' : 'text-emerald-600',
      iconBg: overdueCount > 0 ? 'bg-rose-50 text-rose-600' : 'bg-emerald-50 text-emerald-600',
      borderHover: overdueCount > 0 ? 'hover:border-rose-300' : 'hover:border-emerald-300',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
    },
  ];

  return (
    <div className="space-y-6 pb-12">
      {/* Top Banner & Header */}
      <div className="bg-white/90 backdrop-blur-xs rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-[10px] font-bold uppercase tracking-widest text-[#6338E8] bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
              Institutional Admin Portal
            </span>
            <span className="text-xs font-medium text-[#737995] capitalize">
              &bull; {currentUser?.universityName || 'Registered Institution'}
            </span>
          </div>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#171B35] tracking-tight mt-1.5">
            Admin Command Dashboard
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] mt-0.5">
            Fleet inventory telemetry, queue authorization, and campus resource circulation.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto shrink-0">
          <Link
            href="/admin/resources/add"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#6338E8] hover:bg-[#5228D0] text-white rounded-xl text-xs font-semibold shadow-sm shadow-[#6338E8]/25 transition cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Add New Resource</span>
          </Link>

          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-[#E7E8F1] hover:border-[#6338E8]/40 hover:bg-[#F5F6FC] text-[#171B35] rounded-xl text-xs font-semibold transition shadow-2xs"
          >
            <svg className="w-3.5 h-3.5 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <rect x="3" y="4" width="18" height="18" rx="2" ry="2" />
              <line x1="16" y1="2" x2="16" y2="6" />
              <line x1="8" y1="2" x2="8" y2="6" />
              <line x1="3" y1="10" x2="21" y2="10" />
            </svg>
            <span>Manage Bookings</span>
          </Link>

          <Link
            href="/admin/issue-return"
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 bg-[#F5F6FC] border border-[#E7E8F1] hover:border-[#6338E8]/40 text-[#171B35] rounded-xl text-xs font-semibold transition"
          >
            <svg className="w-3.5 h-3.5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7h12m0 0l-4-4m4 4l-4 4m0 6H4m0 0l4 4m-4-4l4-4" />
            </svg>
            <span>Issue &amp; Return</span>
          </Link>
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
        <div className="rounded-2xl bg-gradient-to-r from-[#171A35] via-[#21254A] to-[#2F2464] text-white p-5 sm:p-6 shadow-md border border-[#2B325F] flex flex-col lg:flex-row lg:items-center justify-between gap-5">
          <div className="space-y-1.5 max-w-xl">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#6338E8]/30 border border-[#8B5CF6]/40 text-[#C4B5FD] text-[10px] font-bold uppercase tracking-widest">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
              Campus Setup Launchpad
            </span>
            <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
              Welcome! Let&apos;s launch your university equipment pool.
            </h2>
            <p className="text-xs text-slate-300 leading-relaxed">
              Enroll your first cameras, laptops, or lab facilities, then share your campus code below so students can sign up and reserve them.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 shrink-0">
            {currentUser?.universityCode && (
              <button
                type="button"
                onClick={handleCopyUniversityCode}
                className="px-3.5 py-2.5 rounded-xl bg-white/10 hover:bg-white/15 border border-white/20 text-xs font-mono font-semibold text-white flex items-center gap-2 transition cursor-pointer"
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
              className="px-4 py-2.5 rounded-xl bg-[#6338E8] hover:bg-[#5228D0] text-white text-xs font-semibold shadow-md shadow-[#6338E8]/30 transition inline-flex items-center gap-1.5"
            >
              <span>+ Enroll First Resource</span>
            </Link>
          </div>
        </div>
      )}

      {/* 7 Interactive KPI Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-3">
        {kpiCards.map((kpi) => (
          <Link
            key={kpi.label}
            href={kpi.href}
            className={`group bg-white p-4 rounded-2xl border border-[#E7E8F1] ${kpi.borderHover} shadow-2xs hover:shadow-sm hover:-translate-y-0.5 transition-all`}
          >
            <div className="flex items-center justify-between gap-2">
              <span className={`text-[10px] font-bold uppercase tracking-wider ${kpi.accent}`}>
                {kpi.label}
              </span>
              <div className={`w-7 h-7 rounded-lg ${kpi.iconBg} flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform`}>
                {kpi.icon}
              </div>
            </div>
            <p className={`text-2xl font-bold tabular-nums mt-2 ${kpi.accent}`}>{kpi.value}</p>
            <p className="text-[11px] text-[#737995] mt-0.5 truncate">{kpi.sub}</p>
          </Link>
        ))}
      </div>

      {/* Row 1: Dual Charts (Booking Activity Trends + Category Fleet Distribution) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left: Booking Activity Trends Dual-Axis Chart */}
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E7E8F1] shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="20" x2="18" y2="10" />
                    <line x1="12" y1="20" x2="12" y2="4" />
                    <line x1="6" y1="20" x2="6" y2="14" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-[#171B35] text-base leading-tight">Booking Activity Trends</h3>
                  <p className="text-xs text-[#737995] mt-0.5">Reservation velocity &amp; slot utilization</p>
                </div>
              </div>

              {/* Daily / Weekly / Monthly Switcher */}
              <div className="bg-[#F5F6FC] p-1 rounded-xl flex items-center gap-1 self-start sm:self-auto shrink-0 border border-[#E7E8F1]">
                {(['daily', 'weekly', 'monthly'] as const).map((tf) => (
                  <button
                    key={tf}
                    type="button"
                    onClick={() => setTrendTimeframe(tf)}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold capitalize transition cursor-pointer ${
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

                      {/* Utilization Polyline SVG (ViewBox 0..100 so lines scale crisply without oval dots) */}
                      <svg
                        viewBox="0 0 100 100"
                        preserveAspectRatio="none"
                        className="absolute inset-0 w-full h-full pointer-events-none z-20"
                      >
                        <polyline
                          fill="none"
                          stroke="#8B5CF6"
                          strokeWidth="1.8"
                          vectorEffect="non-scaling-stroke"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          points={trendData.points
                            .map((pt, i) => {
                              const x = ((i + 0.5) / trendData.points.length) * 100;
                              const y = Math.min(96, Math.max(4, 100 - pt.util));
                              return `${x},${y}`;
                            })
                            .join(' ')}
                        />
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
        <div className="bg-white p-5 sm:p-6 rounded-2xl border border-[#E7E8F1] shadow-2xs flex flex-col justify-between space-y-4">
          <div>
            <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                    <line x1="12" y1="22.08" x2="12" y2="12" />
                  </svg>
                </div>
                <div>
                  <h3 className="font-bold text-[#171B35] text-base leading-tight">Category Fleet Distribution</h3>
                  <p className="text-xs text-[#737995] mt-0.5">Capacity &amp; utilization across equipment tiers</p>
                </div>
              </div>

              <span className="px-2.5 py-1 bg-[#EFF6FF] text-[#2563EB] font-semibold text-xs rounded-xl border border-[#BFDBFE] shrink-0 tabular-nums">
                {activeCategoryTiersCount}/{fleetCategories.length} Populated
              </span>
            </div>

            {/* Category Rows */}
            <div className="space-y-3.5 pt-3.5">
              {fleetCategories.map((cat) => (
                <Link
                  key={cat.name}
                  href={`/admin/resources?category=${encodeURIComponent(cat.name)}`}
                  className="block space-y-1.5 text-xs group rounded-xl p-1 -mx-1 hover:bg-[#F5F6FC]/70 transition"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2 font-semibold text-[#171B35] group-hover:text-[#6338E8] transition">
                      <div className="w-7 h-7 rounded-lg bg-[#F5F6FC] border border-[#E7E8F1] flex items-center justify-center shrink-0">
                        {cat.icon}
                      </div>
                      <span>{cat.name}</span>
                    </div>

                    <div className="flex items-center gap-2.5 tabular-nums">
                      <span className="text-[11px] text-[#737995] font-medium">
                        {cat.inUse} in use / {cat.total} total
                      </span>
                      <span
                        className={`px-2 py-0.5 rounded-lg font-semibold text-[10px] ${
                          cat.total === 0
                            ? 'bg-slate-100 text-[#737995]'
                            : cat.loadPercent >= 70
                            ? 'bg-amber-50 text-amber-700'
                            : 'bg-[#DCFCE7] text-[#16A34A]'
                        }`}
                      >
                        {cat.loadPercent}% load
                      </span>
                    </div>
                  </div>

                  {/* Progress Bar */}
                  <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all duration-300 ${
                        cat.loadPercent >= 70 ? 'bg-amber-500' : 'bg-[#6338E8]'
                      }`}
                      style={{ width: `${Math.max(cat.loadPercent, cat.inUse > 0 ? 5 : 0)}%` }}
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

            {/* Table or Clean Empty State */}
            {recentBookingsList.length === 0 ? (
              <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                <div className="w-11 h-11 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center mb-2.5">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-[#171B35]">No Booking Requests Yet</p>
                <p className="text-[11px] text-[#737995] mt-1 max-w-xs">
                  Incoming reservation requests from your students and faculty will appear here for review.
                </p>
              </div>
            ) : (
              <div className="overflow-x-auto pt-2">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-100 text-[10px] uppercase font-bold text-[#737995] tracking-wider">
                      <th className="pb-2">REF. NO.</th>
                      <th className="pb-2">STUDENT / USER</th>
                      <th className="pb-2">RESOURCE</th>
                      <th className="pb-2">DATE &amp; TIME</th>
                      <th className="pb-2 text-right">STATUS</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {recentBookingsList.map((b) => (
                      <tr key={b.id} className="hover:bg-slate-50/60 transition">
                        <td className="py-3 font-mono font-bold text-[#6338E8]">
                          <Link href={`/admin/bookings/${b.id}`} className="hover:underline">
                            {b.bookingReference}
                          </Link>
                        </td>
                        <td className="py-3">
                          <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded-full bg-[#EDE9FE] text-[#6338E8] font-bold text-[10px] flex items-center justify-center shrink-0">
                              {(b.userName || 'U').charAt(0).toUpperCase()}
                            </div>
                            <span className="font-semibold text-[#171B35] truncate max-w-[110px]">{b.userName}</span>
                          </div>
                        </td>
                        <td className="py-3">
                          <span className="font-semibold text-[#171B35] truncate max-w-[140px] block">
                            {b.resourceName}
                          </span>
                        </td>
                        <td className="py-3 tabular-nums">
                          <span className="font-semibold text-[#171B35] block">{b.date}</span>
                          <span className="text-[10px] text-[#737995] block">
                            {b.startTime} &ndash; {b.endTime}
                          </span>
                        </td>
                        <td className="py-3 text-right">
                          <span
                            className={`px-2.5 py-1 rounded-full font-semibold text-[11px] inline-flex items-center gap-1 ${
                              b.status === 'Approved'
                                ? 'bg-[#DCFCE7] text-[#16A34A]'
                                : b.status === 'Pending'
                                ? 'bg-[#FEF3C7] text-[#B45309]'
                                : b.status === 'Rejected'
                                ? 'bg-[#FEE2E2] text-[#EF4444]'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {b.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#737995]">
            <span>Showing recent requests</span>
            <Link href="/admin/bookings" className="text-[#6338E8] font-bold hover:underline">
              View All {bookings.length} Bookings &rarr;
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

            {/* 3 Clickable Alert Cards (Calm when 0, highlighted only when action required) */}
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
                    <h4 className="font-semibold text-xs text-[#171B35]">Overdue Items</h4>
                    <p className="text-[11px] text-[#737995] mt-0.5">
                      {overdueCount === 0
                        ? 'No overdue items at the moment.'
                        : `${overdueCount} overdue loan(s) require immediate follow-up.`}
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
                        : `${pendingCount} booking request(s) require review.`}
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
                    <h4 className="font-semibold text-xs text-[#171B35]">Maintenance / Servicing</h4>
                    <p className="text-[11px] text-[#737995] mt-0.5">
                      {maintenanceCount === 0
                        ? 'All resources are operational.'
                        : `${maintenanceCount} resource(s) flagged for maintenance.`}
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
              {totalStatusRecords} Total Records
            </span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 items-center pt-2">
            {/* SVG Donut Chart */}
            <div className="flex items-center justify-center relative">
              <svg className="w-44 h-44 -rotate-90" viewBox="0 0 100 100">
                <circle cx="50" cy="50" r="38" fill="none" stroke="#F1F5F9" strokeWidth="14" />
                {totalStatusRecords > 0 && (() => {
                  const circ = 2 * Math.PI * 38;
                  const segments = [
                    { count: approvedList.length, color: '#10B981' },
                    { count: pendingList.length, color: '#F59E0B' },
                    { count: completedCount, color: '#3B82F6' },
                    { count: cancelledCount, color: '#94A3B8' },
                    { count: rejectedCount, color: '#EF4444' },
                  ];
                  let offset = 0;
                  return segments.map((seg, i) => {
                    if (seg.count === 0) return null;
                    const len = (seg.count / totalStatusRecords) * circ;
                    const currOffset = -offset;
                    offset += len;
                    return (
                      <circle
                        key={i}
                        cx="50"
                        cy="50"
                        r="38"
                        fill="none"
                        stroke={seg.color}
                        strokeWidth="14"
                        strokeDasharray={`${len} ${circ - len}`}
                        strokeDashoffset={currOffset}
                        className="transition-all duration-700"
                      />
                    );
                  });
                })()}
              </svg>

              {/* Center Metric Text */}
              <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                <span className="text-3xl font-black text-[#171B35]">{totalStatusRecords}</span>
                <span className="text-[11px] font-bold text-[#737995]">Bookings</span>
              </div>
            </div>

            {/* Status Breakdown List */}
            <div className="space-y-2">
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
                  <span className="font-black text-[#171B35]">{approvedList.length}</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#DCFCE7] text-[#16A34A] font-black text-[10px]">
                    {pct(approvedList.length)}%
                  </span>
                </div>
              </div>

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
                  <span className="font-black text-[#171B35]">{pendingList.length}</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#FEF3C7] text-[#B45309] font-black text-[10px]">
                    {pct(pendingList.length)}%
                  </span>
                </div>
              </div>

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
                  <span className="font-black text-[#171B35]">{completedCount}</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#EFF6FF] text-[#2563EB] font-black text-[10px]">
                    {pct(completedCount)}%
                  </span>
                </div>
              </div>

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
                  <span className="font-black text-[#171B35]">{cancelledCount}</span>
                  <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[#737995] font-black text-[10px]">
                    {pct(cancelledCount)}%
                  </span>
                </div>
              </div>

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
                  <span className="font-black text-[#171B35]">{rejectedCount}</span>
                  <span className="px-2 py-0.5 rounded-md bg-[#FEE2E2] text-[#EF4444] font-black text-[10px]">
                    {pct(rejectedCount)}%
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
              {topBookedEquipment.length === 0 ? (
                <div className="py-10 px-4 text-center flex flex-col items-center justify-center">
                  <div className="w-11 h-11 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center mb-2.5">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <p className="text-xs font-semibold text-[#171B35]">No Equipment Bookings Yet</p>
                  <p className="text-[11px] text-[#737995] mt-1 max-w-xs">
                    Most requested campus hardware will rank here automatically once students begin booking.
                  </p>
                </div>
              ) : (
                topBookedEquipment.map((item) => (
                  <div key={item.rank} className="flex items-center justify-between gap-3 text-xs">
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <span className="w-5 h-5 rounded-md bg-[#EDE9FE] font-mono font-bold text-[11px] text-[#6338E8] flex items-center justify-center shrink-0">
                        {item.rank}
                      </span>

                      <div className="w-10 h-8 rounded-lg bg-slate-100 border border-[#E7E8F1] p-0.5 flex items-center justify-center shrink-0 overflow-hidden">
                        {item.image ? (
                          <img
                            src={item.image}
                            alt={item.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <svg className="w-4 h-4 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <polygon points="12 2 2 7 12 12 22 7 12 2" />
                          </svg>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[#171B35] truncate">{item.name}</span>
                          <span className="text-[10px] text-[#737995] truncate">{item.category}</span>
                        </div>

                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden mt-1">
                          <div
                            className="h-full rounded-full bg-[#6338E8] transition-all duration-300"
                            style={{ width: `${item.percent}%` }}
                          />
                        </div>
                      </div>
                    </div>

                    <span className="px-2.5 py-0.5 rounded-xl bg-[#EDE9FE]/70 text-[#6338E8] font-bold tabular-nums text-xs shrink-0 border border-[#DDD6FE]">
                      {item.units} Units
                    </span>
                  </div>
                ))
              )}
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

      {/* Row 4: Pending Approvals Queue + Live Activity Audit */}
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
                <span>View all ({pendingList.length})</span>
                <span>&rarr;</span>
              </Link>
            </div>

            {pendingList.length === 0 ? (
              <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                <div className="w-11 h-11 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-600 flex items-center justify-center mb-2.5">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-[#171B35]">All Caught Up!</p>
                <p className="text-[11px] text-[#737995] mt-1 max-w-xs">
                  No pending booking requests awaiting supervisor review.
                </p>
              </div>
            ) : (
              pendingList.slice(0, 2).map((pb) => (
                <div key={pb.id} className="p-4 rounded-2xl border border-[#E7E8F1] bg-white space-y-3.5 mt-3 shadow-2xs">
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2">
                      <Link
                        href={`/admin/bookings/${pb.id}`}
                        className="px-2.5 py-0.5 rounded-lg bg-[#EFF6FF] text-[#2563EB] font-mono font-bold text-xs border border-[#BFDBFE] hover:underline"
                      >
                        {pb.bookingReference}
                      </Link>
                      <span className="px-2.5 py-0.5 rounded-full bg-[#FEF3C7] text-[#B45309] font-semibold text-xs inline-flex items-center gap-1">
                        <span className="w-1.5 h-1.5 rounded-full bg-[#F59E0B]" />
                        <span>Pending</span>
                      </span>
                    </div>
                    <span className="text-xs text-[#737995] font-semibold">{pb.category}</span>
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-1">
                    <div className="min-w-0">
                      <h4 className="font-extrabold text-[#171B35] text-sm leading-tight truncate">
                        {pb.resourceName}
                      </h4>
                      <p className="text-xs text-[#737995] mt-0.5">
                        {pb.userName} ({pb.userEmail}) &bull; {pb.date} ({pb.startTime} - {pb.endTime}) &bull; Qty: {pb.quantity}
                      </p>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleApprove(pb.id)}
                        className="px-4 py-2 bg-[#10B981] hover:bg-[#059669] text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs cursor-pointer"
                      >
                        <span>Approve</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleDecline(pb.id)}
                        className="px-3.5 py-2 border border-[#FCA5A5] text-[#EF4444] hover:bg-rose-50 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer"
                      >
                        <span>Decline</span>
                      </button>
                    </div>
                  </div>

                  <div className="p-2.5 rounded-xl bg-[#F8FAFC] border border-[#E7E8F1] text-xs italic text-[#171B35]">
                    &quot;{pb.purpose}&quot;
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-xs text-[#737995]">
            <span>{pendingList.length} reservation(s) awaiting authorization</span>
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

            {bookings.length === 0 ? (
              <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                <div className="w-11 h-11 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center mb-2.5">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-[#171B35]">No Activity Logged Yet</p>
                <p className="text-[11px] text-[#737995] mt-1 max-w-xs">
                  Real-time approvals, rejections, and checkouts for your university will stream here.
                </p>
              </div>
            ) : (
              <div className="relative pl-6 pt-3 space-y-5 before:absolute before:left-2.5 before:top-5 before:bottom-3 before:w-0.5 before:bg-slate-200">
                {bookings.slice(0, 4).map((ev) => (
                  <div key={ev.id} className="relative">
                    <div
                      className={`absolute -left-6 top-0.5 w-5 h-5 rounded-full text-white flex items-center justify-center shadow-xs ${
                        ev.status === 'Approved'
                          ? 'bg-[#10B981]'
                          : ev.status === 'Rejected'
                          ? 'bg-[#EF4444]'
                          : 'bg-[#6338E8]'
                      }`}
                    >
                      <span className="w-2 h-2 rounded-full bg-white" />
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <div className="flex items-center gap-2">
                          <span className="px-2 py-0.5 rounded-md bg-slate-100 text-[#171B35] font-bold text-[10px]">
                            {ev.status}
                          </span>
                          <h4 className="font-bold text-xs text-[#171B35]">{ev.bookingReference}</h4>
                        </div>
                        <span className="text-[10px] text-[#737995] font-medium">{ev.date}</span>
                      </div>
                      <p className="text-[11px] text-[#737995]">
                        {ev.userName} &bull; {ev.resourceName} ({ev.quantity} unit(s))
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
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
