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
    <div className="space-y-8">
      {exportSuccessMsg && (
        <div className="fixed top-6 right-6 z-50 bg-[#171B35] text-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-700 text-xs font-bold animate-in fade-in duration-200 flex items-center gap-2 print:hidden">
          <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{exportSuccessMsg}</span>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#6338E8] bg-[#6338E8]/10 px-2.5 py-0.5 rounded-full border border-[#6338E8]/20">
              Institutional Intelligence
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171B35] tracking-tight mt-1.5">
            Campus Fleet Telemetry &amp; Utilization Analytics
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] mt-0.5">
            Historical booking density, category distribution, frequently booked assets, and utilization reports.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2 print:hidden">
          <button
            type="button"
            onClick={handleExportCsvReport}
            className="px-4 py-2 bg-white border border-[#E7E8F1] text-[#171B35] hover:border-[#6338E8] hover:text-[#6338E8] text-xs font-bold rounded-xl shadow-2xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Export CSV Report</span>
          </button>

          <button
            type="button"
            onClick={handlePrintReport}
            className="px-4 py-2 bg-white border border-[#E7E8F1] text-[#171B35] hover:bg-slate-50 text-xs font-bold rounded-xl shadow-2xs transition flex items-center gap-1.5 cursor-pointer"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
            </svg>
            <span>Print Report</span>
          </button>

          <Link
            href="/admin/bookings"
            className="px-4 py-2 bg-gradient-to-r from-[#6338E8] to-[#8B5CF6] hover:from-[#5228D3] hover:to-[#7C3AED] text-white text-xs font-bold rounded-xl shadow-md shadow-[#6338E8]/20 transition cursor-pointer"
          >
            Audit Queue ({totalPending} Pending)
          </Link>
        </div>
      </div>

      {/* KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Fulfilled Loans
              </span>
              <div className="p-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <polyline points="20 6 9 17 4 12" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-black text-slate-900 tracking-tight mt-1">{totalCompleted}</p>
          </div>
          <p className="text-[11px] font-medium text-slate-500 mt-3 pt-3 border-t border-slate-100">
            Successfully returned reservations
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-blue-600 uppercase tracking-widest">
                Fleet Utilization
              </span>
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600 font-bold text-xs">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-black text-blue-600 tracking-tight mt-1">{utilizationRate}%</p>
          </div>
          <p className="text-[11px] font-medium text-slate-500 mt-3 pt-3 border-t border-slate-100">
            {availableUnits} of {totalUnits} units free ({totalResources} assets)
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                On-Time Return Rate
              </span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 font-bold text-xs">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-black text-emerald-600 tracking-tight mt-1">{onTimeRate}%</p>
          </div>
          <p className="text-[11px] font-medium text-slate-500 mt-3 pt-3 border-t border-slate-100">
            {overdueCount} overdue active item(s)
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest">
                Approved Queue
              </span>
              <div className="p-2 rounded-xl bg-purple-50 text-purple-600 font-bold text-xs">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                </svg>
              </div>
            </div>
            <p className="text-3xl font-black text-purple-600 tracking-tight mt-1">{totalApproved}</p>
          </div>
          <p className="text-[11px] font-medium text-slate-500 mt-3 pt-3 border-t border-slate-100">
            {totalPending} pending request(s) awaiting review
          </p>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <BookingChart bookings={bookings} title="Weekly Reservation Volume" />

        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-black text-slate-900 text-base">Bookings by Category</h3>
                <p className="text-xs text-slate-500 mt-0.5">Distribution across active campus resources</p>
              </div>
              <span className="text-xs font-mono font-bold text-slate-700 bg-slate-100 px-2.5 py-1 rounded-xl">
                {totalBookingsQty} Reserved Units
              </span>
            </div>

            <div className="space-y-4 pt-3">
              {totalBookingsQty === 0 ? (
                <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2.5 shadow-inner border border-indigo-100/60">
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                    </svg>
                  </div>
                  <p className="text-xs font-black text-slate-800">No Category Reservations Yet</p>
                  <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-relaxed">
                    When students reserve cameras, laptops, or lab kits, category volume and share distribution will graph here automatically.
                  </p>
                </div>
              ) : (
                categoryData.map((cat) => (
                  <div key={cat.category} className="space-y-1.5 group">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-800 group-hover:text-blue-600 transition font-bold">{cat.category}</span>
                      <span className="text-slate-500 font-mono">
                        {cat.bookings} units ({cat.percentage}%)
                      </span>
                    </div>
                    <div className="w-full bg-slate-100 h-2.5 rounded-full overflow-hidden">
                      <div
                        className="h-full bg-linear-to-r from-blue-500 to-indigo-600 rounded-full transition-all duration-300"
                        style={{ width: `${Math.max(cat.percentage, 2)}%` }}
                      />
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 text-[11px] text-slate-400 flex items-center justify-between">
            <span>Aggregated across {allCategories.length} campus equipment categories</span>
            <Link href="/admin/resources" className="text-blue-600 font-bold hover:underline">
              Inspect Inventory &rarr;
            </Link>
          </div>
        </div>
      </div>

      {/* Frequently Booked Resources & Resource Utilization Report Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Frequently Booked Resources */}
        <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-black text-slate-900 text-base">Frequently Booked</h3>
              <p className="text-xs text-slate-500 mt-0.5">Top requested campus assets</p>
            </div>
            <span className="text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#6338E8]">
              Top Demand
            </span>
          </div>

          <div className="space-y-3">
            {frequentlyBookedResources.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-8">No resources enrolled yet.</p>
            ) : (
              frequentlyBookedResources.map((item, idx) => (
                <div
                  key={item.id}
                  className="p-3 rounded-2xl border border-slate-100 bg-slate-50/70 flex items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="w-7 h-7 rounded-xl bg-[#6338E8]/10 text-[#6338E8] font-black text-xs flex items-center justify-center shrink-0">
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-900 truncate">{item.name}</p>
                      <p className="text-[11px] text-slate-500 truncate">{item.category}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="text-xs font-mono font-black text-[#6338E8] block">
                      {item.bookingCount} req
                    </span>
                    <span className="text-[10px] text-slate-400">{item.unitsBooked} units</span>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Full Resource Utilization Breakdown Report */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-black text-slate-900 text-base">Resource Utilization Report</h3>
              <p className="text-xs text-slate-500 mt-0.5">
                Unit inventory capacity, active reservations, and completion breakdown
              </p>
            </div>
            <button
              type="button"
              onClick={handleExportCsvReport}
              className="text-xs font-bold text-[#6338E8] hover:underline cursor-pointer self-start sm:self-center print:hidden"
            >
              Download CSV &rarr;
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-400 uppercase font-bold text-[10px] tracking-wider">
                  <th className="py-2.5 pr-3">Resource</th>
                  <th className="py-2.5 px-2">Category</th>
                  <th className="py-2.5 px-2 text-center">Stock (Free/Tot)</th>
                  <th className="py-2.5 px-2 text-center">Bookings</th>
                  <th className="py-2.5 px-2 text-center">Completed</th>
                  <th className="py-2.5 pl-2 text-right">Load %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {resourceUtilizationRows.map((row) => (
                  <tr key={row.id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 pr-3 font-bold text-slate-900 max-w-[180px] truncate">
                      {row.name}
                    </td>
                    <td className="py-3 px-2 text-slate-600">{row.category}</td>
                    <td className="py-3 px-2 text-center font-mono">
                      <span className="text-emerald-600 font-bold">{row.availableQuantity}</span>
                      <span className="text-slate-300"> / </span>
                      <span className="text-slate-700 font-semibold">{row.totalQuantity}</span>
                    </td>
                    <td className="py-3 px-2 text-center font-mono font-bold text-slate-800">
                      {row.bookingCount}
                    </td>
                    <td className="py-3 px-2 text-center font-mono text-slate-600">
                      {row.completedLoans}
                    </td>
                    <td className="py-3 pl-2 text-right">
                      <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-mono font-bold bg-[#EDE9FE] text-[#6338E8]">
                        {row.utilPercent}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
