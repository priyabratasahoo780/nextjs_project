'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import BookingChart from '@/components/dashboard/booking-chart';
import { analyticsApiService, ApiDashboardStats } from '@/services/analytics-api-service';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { issueReturnStore, fetchIssuesFromApi } from '@/store/issue-return-store';
import { Booking } from '@/types/booking';
import { Resource } from '@/types/resource';
import { RESOURCE_CATEGORIES } from '@/lib/constants';
import { getTodayIsoDate } from '@/lib/utils';

export default function AdminAnalyticsPage() {
  const [mounted, setMounted] = useState(false);
  const [dashboardStats, setDashboardStats] = useState<ApiDashboardStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());
  const [resources, setResources] = useState<Resource[]>(() => resourceStore.getAll());
  const [overdueLocalCount, setOverdueLocalCount] = useState(0);
  const [exportSuccessMsg, setExportSuccessMsg] = useState<string | null>(null);
  const [resourceAnalytics, setResourceAnalytics] = useState<{
    categoryDistribution: { _id: string; count: number; totalQuantity: number }[];
    mostBooked: { _id: string; resourceName: string; category: string; bookingCount: number }[];
    bookingByCategory: { _id: string; count: number }[];
  } | null>(null);

  useEffect(() => {
    setMounted(true);
    fetchBookingsFromApi();
    fetchResourcesFromApi();
    fetchIssuesFromApi();

    setOverdueLocalCount(issueReturnStore.getOverdueIssues().length);

    analyticsApiService.getDashboard().then((res) => setDashboardStats(res)).catch(() => {});
    analyticsApiService.getResources().then((res) => setResourceAnalytics(res)).catch(() => {});

    const unsubB = bookingStore.subscribe(() => setBookings(bookingStore.getAll()));
    const unsubR = resourceStore.subscribe(() => setResources(resourceStore.getAll()));
    const unsubI = issueReturnStore.subscribe(() => {
      setOverdueLocalCount(issueReturnStore.getOverdueIssues().length);
    });

    return () => {
      unsubB();
      unsubR();
      unsubI();
    };
  }, []);

  const totalCompleted = dashboardStats?.bookings.completed ?? bookings.filter((b) => b.status === 'Completed').length;
  const totalApproved = dashboardStats?.bookings.approved ?? bookings.filter((b) => b.status === 'Approved').length;
  const totalPending = dashboardStats?.bookings.pending ?? bookings.filter((b) => b.status === 'Pending').length;
  const totalResources = dashboardStats?.resources.total ?? resources.length;
  const totalUnits = resources.reduce((sum, r) => sum + r.totalQuantity, 0);
  const availableUnits = resources.reduce((sum, r) => sum + r.availableQuantity, 0);
  const currentlyBooked =
    dashboardStats?.resources.currentlyBooked ??
    bookings.filter((b) => b.status === 'Approved').length;
  const overdueCount = dashboardStats?.issues.overdue ?? overdueLocalCount;

  const utilizationRate =
    totalUnits > 0
      ? Math.min(100, Math.round(((totalUnits - availableUnits) / totalUnits) * 100))
      : totalResources > 0
      ? Math.min(100, Math.round((currentlyBooked / totalResources) * 100))
      : 0;
  const totalIssues = totalCompleted + overdueCount || 1;
  const onTimeRate = Math.max(0, Math.min(100, Math.round((totalCompleted / totalIssues) * 100)));

  // Categories distribution - dynamically computed from real bookings
  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    RESOURCE_CATEGORIES.forEach((cat) => {
      counts[cat] = 0;
    });
    bookings.forEach((b) => {
      if (b.status === 'Cancelled' || b.status === 'Rejected') return;
      counts[b.category] = (counts[b.category] || 0) + b.quantity;
    });
    return counts;
  }, [bookings]);

  const allCategories = useMemo(() => {
    return Array.from(new Set([...RESOURCE_CATEGORIES, ...Object.keys(categoryCounts)]));
  }, [categoryCounts]);

  const totalBookingsQty = Object.values(categoryCounts).reduce((a, b) => a + b, 0);

  const categoryData = allCategories.map((cat) => {
    const qty = categoryCounts[cat] || 0;
    const pct = totalBookingsQty > 0 ? Math.round((qty / totalBookingsQty) * 100) : 0;
    return {
      category: cat,
      bookings: qty,
      percentage: pct,
    };
  });

  // Per-resource utilization matrix & frequently booked ranking
  const resourceUtilizationRows = useMemo(() => {
    return resources.map((res) => {
      const resBookings = bookings.filter(
        (b) => b.resourceId === res.id || b.resourceName.toLowerCase() === res.name.toLowerCase()
      );
      const validBookings = resBookings.filter((b) => b.status !== 'Cancelled' && b.status !== 'Rejected');
      const activeBookings = resBookings.filter((b) => b.status === 'Approved' || b.status === 'Pending');
      const completedLoans = resBookings.filter((b) => b.status === 'Completed').length;
      const unitsBooked = validBookings.reduce((s, b) => s + b.quantity, 0);
      const inUseNow = Math.max(0, res.totalQuantity - res.availableQuantity);
      const utilPercent =
        res.totalQuantity > 0
          ? Math.min(100, Math.round(((inUseNow + activeBookings.length * 0.5) / res.totalQuantity) * 100))
          : 0;

      return {
        id: res.id,
        name: res.name,
        category: res.category,
        location: res.location,
        totalQuantity: res.totalQuantity,
        availableQuantity: res.availableQuantity,
        bookingCount: validBookings.length,
        unitsBooked,
        completedLoans,
        utilPercent,
      };
    });
  }, [resources, bookings]);

  const frequentlyBookedResources = useMemo(() => {
    const sorted = [...resourceUtilizationRows].sort((a, b) => b.bookingCount - a.bookingCount || b.unitsBooked - a.unitsBooked);
    if (sorted.some((r) => r.bookingCount > 0)) {
      return sorted.slice(0, 6);
    }
    if (resourceAnalytics?.mostBooked && resourceAnalytics.mostBooked.length > 0) {
      return resourceAnalytics.mostBooked.map((m) => ({
        id: m._id,
        name: m.resourceName,
        category: m.category,
        location: 'Campus Facilities',
        totalQuantity: 1,
        availableQuantity: 1,
        bookingCount: m.bookingCount,
        unitsBooked: m.bookingCount,
        completedLoans: m.bookingCount,
        utilPercent: 50,
      }));
    }
    return sorted.slice(0, 6);
  }, [resourceUtilizationRows, resourceAnalytics]);

  // Generate and download Resource Utilization Report (CSV)
  const handleExportCsvReport = () => {
    const today = getTodayIsoDate();
    const escapeCsv = (val: string | number) => `"${String(val).replace(/"/g, '""')}"`;

    const lines: string[] = [
      'ResourceHub Campus Resource Utilization Report',
      `Generated Date,${today}`,
      `Total Resources,${totalResources}`,
      `Total Fleet Units,${totalUnits}`,
      `Available Units,${availableUnits}`,
      `Pending Requests,${totalPending}`,
      `Approved Bookings,${totalApproved}`,
      `Completed Loans,${totalCompleted}`,
      `Overdue Active Returns,${overdueCount}`,
      `Overall Fleet Utilization,${utilizationRate}%`,
      '',
      'Resource Name,Category,Location,Total Quantity,Available Quantity,Total Bookings,Units Reserved,Completed Loans,Estimated Utilization (%)',
    ];

    resourceUtilizationRows.forEach((row) => {
      lines.push(
        [
          escapeCsv(row.name),
          escapeCsv(row.category),
          escapeCsv(row.location),
          row.totalQuantity,
          row.availableQuantity,
          row.bookingCount,
          row.unitsBooked,
          row.completedLoans,
          `${row.utilPercent}%`,
        ].join(',')
      );
    });

    const blob = new Blob([lines.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `resourcehub-utilization-report-${today}.csv`;
    a.click();
    URL.revokeObjectURL(url);

    setExportSuccessMsg('Utilization CSV report exported successfully.');
    setTimeout(() => setExportSuccessMsg(null), 3500);
  };

  const handlePrintReport = () => {
    window.print();
  };

  if (!mounted) {
    return (
      <div className="space-y-8 animate-pulse">
        <div className="h-14 bg-slate-200/60 rounded-2xl w-1/3" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-slate-200/60 rounded-3xl" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10">
      {exportSuccessMsg && (
        <div className="fixed top-6 right-6 z-50 bg-[#171B35] text-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-700 text-xs font-bold animate-modal-panel flex items-center gap-2 print:hidden">
          <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{exportSuccessMsg}</span>
        </div>
      )}

      {/* Frosted Header Card */}
      <div className="bg-white/88 backdrop-blur-xl rounded-3xl border border-[#E2DCFD] p-5 sm:p-6 shadow-[0_14px_36px_rgba(99,56,232,0.07)] animate-modal-panel">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="space-y-1.5">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#6338E8] border border-[#DDD6FE] text-[10px] font-bold uppercase tracking-wider">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6338E8] animate-pulse" />
              <span>Institutional Intelligence</span>
            </div>
            <h1 className="text-2xl sm:text-[28px] font-bold text-[#171B35] tracking-tight leading-tight">
              Campus Fleet Telemetry &amp; Utilization Analytics
            </h1>
            <p className="text-xs sm:text-sm text-[#5A607F] max-w-2xl">
              Historical booking density, category distribution, frequently booked assets, and utilization reports.
            </p>
          </div>

          <div className="grid grid-cols-2 sm:flex sm:flex-wrap items-center gap-2.5 w-full xl:w-auto shrink-0 print:hidden">
            <button
              type="button"
              onClick={handleExportCsvReport}
              className="justify-center px-3.5 py-2.5 bg-white border border-[#E2DCFD] text-[#171B35] hover:border-[#6338E8] hover:text-[#6338E8] text-xs font-semibold rounded-xl shadow-2xs transition inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handlePrintReport}
              className="justify-center px-3.5 py-2.5 bg-white border border-[#E2DCFD] text-[#171B35] hover:bg-[#FAF8FF] hover:border-[#6338E8] text-xs font-semibold rounded-xl shadow-2xs transition inline-flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
              <span>Print Report</span>
            </button>

            <Link
              href="/admin/bookings"
              className="col-span-2 sm:col-span-1 text-center px-4 py-2.5 bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] hover:from-[#4C24D0] hover:to-[#6338E8] hover:-translate-y-0.5 text-white text-xs font-semibold rounded-xl shadow-md shadow-[#6338E8]/25 transition-all whitespace-nowrap cursor-pointer"
            >
              Audit Queue ({totalPending} Pending)
            </Link>
          </div>
        </div>
      </div>

      {/* 4 Unified Frosted KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 animate-stagger-1">
        {/* Fulfilled Loans */}
        <div className="bg-white/90 backdrop-blur-xl p-5 rounded-2xl border border-[#E7E5F8] shadow-[0_8px_24px_rgba(99,56,232,0.04)] hover:shadow-[0_12px_28px_rgba(99,56,232,0.08)] hover:-translate-y-0.5 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#5A607F] uppercase tracking-wider">
                Fulfilled Loans
              </span>
              <div className="w-8 h-8 rounded-xl bg-slate-100 border border-slate-200/70 text-[#171B35] flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-extrabold tabular-nums text-[#171B35] tracking-tight mt-2">{totalCompleted}</p>
          </div>
          <p className="text-[11px] font-medium text-[#737995] mt-3 pt-2.5 border-t border-[#ECE9FA]">
            Successfully returned reservations
          </p>
        </div>

        {/* Fleet Utilization */}
        <div className="bg-white/90 backdrop-blur-xl p-5 rounded-2xl border border-[#E7E5F8] shadow-[0_8px_24px_rgba(99,56,232,0.04)] hover:shadow-[0_12px_28px_rgba(99,56,232,0.08)] hover:-translate-y-0.5 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-sky-700 uppercase tracking-wider">
                Fleet Utilization
              </span>
              <div className="w-8 h-8 rounded-xl bg-sky-50 border border-sky-200/70 text-sky-600 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-extrabold tabular-nums text-sky-600 tracking-tight mt-2">{utilizationRate}%</p>
          </div>
          <p className="text-[11px] font-medium text-[#737995] mt-3 pt-2.5 border-t border-[#ECE9FA]">
            {availableUnits} of {totalUnits} units free ({totalResources} {totalResources === 1 ? 'asset' : 'assets'})
          </p>
        </div>

        {/* On-Time Return Rate */}
        <div className="bg-white/90 backdrop-blur-xl p-5 rounded-2xl border border-[#E7E5F8] shadow-[0_8px_24px_rgba(99,56,232,0.04)] hover:shadow-[0_12px_28px_rgba(99,56,232,0.08)] hover:-translate-y-0.5 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-emerald-700 uppercase tracking-wider">
                On-Time Return Rate
              </span>
              <div className="w-8 h-8 rounded-xl bg-emerald-50 border border-emerald-200/70 text-emerald-600 flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-extrabold tabular-nums text-emerald-600 tracking-tight mt-2">{onTimeRate}%</p>
          </div>
          <p className="text-[11px] font-medium text-[#737995] mt-3 pt-2.5 border-t border-[#ECE9FA]">
            {overdueCount} overdue active {overdueCount === 1 ? 'item' : 'items'}
          </p>
        </div>

        {/* Approved Queue */}
        <div className="bg-white/90 backdrop-blur-xl p-5 rounded-2xl border border-[#E7E5F8] shadow-[0_8px_24px_rgba(99,56,232,0.04)] hover:shadow-[0_12px_28px_rgba(99,56,232,0.08)] hover:-translate-y-0.5 transition-all flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] font-bold text-[#5B32E8] uppercase tracking-wider">
                Approved Queue
              </span>
              <div className="w-8 h-8 rounded-xl bg-[#F3EEFF] border border-[#DDD6FE] text-[#6338E8] flex items-center justify-center shrink-0">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-extrabold tabular-nums text-[#5B32E8] tracking-tight mt-2">{totalApproved}</p>
          </div>
          <p className="text-[11px] font-medium text-[#737995] mt-3 pt-2.5 border-t border-[#ECE9FA]">
            {totalPending} pending {totalPending === 1 ? 'request' : 'requests'} awaiting review
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 animate-stagger-2">
        <BookingChart bookings={bookings} title="Weekly Reservation Volume" />

        <div className="bg-white/92 backdrop-blur-xl p-6 rounded-3xl border border-[#E2DCFD] shadow-[0_12px_32px_rgba(99,56,232,0.06)] flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between border-b border-[#ECE9FA] pb-3.5">
              <div>
                <h3 className="font-bold text-[#171B35] text-base">Bookings by Category</h3>
                <p className="text-xs text-[#737995] mt-0.5">Distribution across active campus resources</p>
              </div>
              <span className="text-xs font-mono font-bold text-[#5B32E8] bg-[#F3EEFF] border border-[#DDD6FE] px-2.5 py-1 rounded-xl">
                {totalBookingsQty} Reserved Units
              </span>
            </div>

            <div className="space-y-3.5 pt-4">
              {totalBookingsQty === 0 ? (
                <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                  <div className="w-12 h-12 rounded-2xl bg-[#F3EEFF] border border-[#DDD6FE] text-[#6338E8] flex items-center justify-center mb-2.5">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <p className="text-xs font-extrabold text-[#171B35]">No Category Reservations Yet</p>
                  <p className="text-[11px] text-[#737995] mt-1 max-w-xs leading-relaxed">
                    When students reserve equipment, category volume and share distribution will graph here automatically.
                  </p>
                </div>
              ) : (
                categoryData
                  .slice()
                  .sort((a, b) => b.bookings - a.bookings)
                  .map((cat) => (
                    <div key={cat.category} className="space-y-1.5 group">
                      <div className="flex justify-between text-xs font-semibold">
                        <span className="text-[#171B35] group-hover:text-[#6338E8] transition font-bold">{cat.category}</span>
                        <span className="text-[#5A607F] font-mono tabular-nums">
                          {cat.bookings} {cat.bookings === 1 ? 'unit' : 'units'} ({cat.percentage}%)
                        </span>
                      </div>
                      <div className="w-full bg-[#F1EEFC] h-2 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-gradient-to-r from-[#5B32E8] to-[#8B5CF6] rounded-full transition-all duration-500"
                          style={{ width: `${cat.bookings > 0 ? Math.max(cat.percentage, 4) : 0}%` }}
                        />
                      </div>
                    </div>
                  ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-[#ECE9FA] text-[11px] text-[#737995] flex items-center justify-between">
            <span>Aggregated across {allCategories.length} equipment categories</span>
            <Link href="/admin/resources" className="text-[#5B32E8] font-bold hover:underline">
              Inspect Inventory &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Frequently Booked Resources & Resource Utilization Report Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-stagger-3">
        {/* Frequently Booked Resources */}
        <div className="bg-white/92 backdrop-blur-xl p-6 rounded-3xl border border-[#E2DCFD] shadow-[0_12px_32px_rgba(99,56,232,0.06)] space-y-4">
          <div className="flex items-center justify-between border-b border-[#ECE9FA] pb-3.5">
            <div>
              <h3 className="font-bold text-[#171B35] text-base">Frequently Booked</h3>
              <p className="text-xs text-[#737995] mt-0.5">Top requested campus assets</p>
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#5B32E8]">
              Top Demand
            </span>
          </div>

          <div className="space-y-2.5">
            {frequentlyBookedResources.length === 0 ? (
              <p className="text-xs text-[#737995] text-center py-8">No resources enrolled yet.</p>
            ) : (
              frequentlyBookedResources.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl border border-[#ECE9FA] bg-[#FAF9FF] hover:bg-[#F3EEFF]/60 transition flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-gradient-to-br from-[#5B32E8] to-[#7C4DFF] text-white font-extrabold text-xs flex items-center justify-center shrink-0 shadow-2xs">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#171B35] truncate">{item.name}</p>
                      <p className="text-[11px] text-[#737995] truncate">{item.category}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 tabular-nums">
                    <span className="text-xs font-mono font-extrabold text-[#5B32E8] block">
                      {item.bookingCount} req
                    </span>
                    <span className="text-[10px] text-[#737995]">{item.unitsBooked} units</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Full Resource Utilization Breakdown Report */}
        <div className="lg:col-span-2 bg-white/92 backdrop-blur-xl rounded-3xl border border-[#E2DCFD] shadow-[0_12px_32px_rgba(99,56,232,0.06)] overflow-hidden flex flex-col">
          <div className="p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#ECE9FA] bg-gradient-to-r from-[#FAF8FF] via-white to-[#F7F5FF]">
            <div>
              <h3 className="font-bold text-[#171B35] text-base">Resource Utilization Report</h3>
              <p className="text-xs text-[#737995] mt-0.5">
                Unit inventory capacity, active reservations, and completion breakdown
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportCsvReport}
              className="px-3.5 py-1.5 rounded-xl bg-[#F3EEFF] hover:bg-[#EDE9FE] text-xs font-bold text-[#5B32E8] cursor-pointer self-start sm:self-center transition print:hidden"
            >
              Download CSV &rarr;
            </button>
          </div>

          <div className="overflow-x-auto flex-1">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-[#FAF9FF] border-b border-[#E2DCFD] divide-x divide-[#ECE9FA] text-[#5A607F] uppercase font-bold text-[10px] tracking-wider">
                  <th className="py-3 px-4 whitespace-nowrap">Resource</th>
                  <th className="py-3 px-3 whitespace-nowrap">Category</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">Stock (Free / Tot)</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">Bookings</th>
                  <th className="py-3 px-3 text-center whitespace-nowrap">Completed</th>
                  <th className="py-3 px-4 text-right whitespace-nowrap">Load %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#ECE9FA]">
                {resourceUtilizationRows.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-10 text-center text-xs text-[#737995]">
                      No resource inventory rows available yet.
                    </td>
                  </tr>
                ) : (
                  resourceUtilizationRows.map((row, rowIdx) => (
                    <tr
                      key={row.id}
                      className={`divide-x divide-[#ECE9FA] transition-colors ${
                        rowIdx % 2 === 1 ? 'bg-[#FCFBFF]' : 'bg-white'
                      } hover:bg-[#F5F3FF]`}
                    >
                      <td className="py-3 px-4 font-bold text-[#171B35] max-w-[180px] truncate whitespace-nowrap">
                        {row.name}
                      </td>
                      <td className="py-3 px-3 whitespace-nowrap">
                        <span className="px-2 py-0.5 rounded-md bg-[#EDE9FE] text-[#6338E8] text-[10px] font-semibold">
                          {row.category}
                        </span>
                      </td>
                      <td className="py-3 px-3 text-center font-mono whitespace-nowrap tabular-nums">
                        <span className="text-emerald-600 font-bold">{row.availableQuantity}</span>
                        <span className="text-slate-300"> / </span>
                        <span className="text-[#171B35] font-semibold">{row.totalQuantity}</span>
                      </td>
                      <td className="py-3 px-3 text-center font-mono font-bold text-[#171B35] whitespace-nowrap tabular-nums">
                        {row.bookingCount}
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-[#5A607F] whitespace-nowrap tabular-nums">
                        {row.completedLoans}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap tabular-nums">
                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#EDE9FE] text-[#5B32E8]">
                          {row.utilPercent}%
                        </span>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
