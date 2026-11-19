'use client';

import React, { useState, useEffect } from 'react';
import BookingChart from '@/components/dashboard/booking-chart';
import { analyticsApiService, ApiDashboardStats } from '@/services/analytics-api-service';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { Booking } from '@/types/booking';
import { RESOURCE_CATEGORIES } from '@/lib/constants';
import Link from 'next/link';

export default function AdminAnalyticsPage() {
  const [mounted, setMounted] = useState(false);
  const [dashboardStats, setDashboardStats] = useState<ApiDashboardStats | null>(null);
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());
  const [resourceAnalytics, setResourceAnalytics] = useState<{
    categoryDistribution: { _id: string; count: number; totalQuantity: number }[];
    mostBooked: { _id: string; resourceName: string; category: string; bookingCount: number }[];
    bookingByCategory: { _id: string; count: number }[];
  } | null>(null);

  useEffect(() => {
    setMounted(true);
    fetchBookingsFromApi();
    fetchResourcesFromApi();

    analyticsApiService.getDashboard().then((res) => setDashboardStats(res)).catch(() => {});
    analyticsApiService.getResources().then((res) => setResourceAnalytics(res)).catch(() => {});

    const unsubB = bookingStore.subscribe(() => setBookings(bookingStore.getAll()));
    return () => unsubB();
  }, []);

  const totalCompleted = dashboardStats?.bookings.completed ?? bookings.filter((b) => b.status === 'Completed').length;
  const totalApproved = dashboardStats?.bookings.approved ?? bookings.filter((b) => b.status === 'Approved').length;
  const totalResources = dashboardStats?.resources.total ?? resourceStore.getAll().length;
  const currentlyBooked = dashboardStats?.resources.currentlyBooked ?? 0;
  const overdueCount = dashboardStats?.issues.overdue ?? 0;

  const utilizationRate = totalResources > 0 ? Math.min(100, Math.round((currentlyBooked / totalResources) * 100)) : 0;
  const totalIssues = (totalCompleted + overdueCount) || 1;
  const onTimeRate = Math.max(0, Math.min(100, Math.round(((totalCompleted) / totalIssues) * 100)));

  // Categories distribution - dynamically computed from real bookings
  const categoryCounts: Record<string, number> = {};
  RESOURCE_CATEGORIES.forEach((cat) => {
    categoryCounts[cat] = 0;
  });

  bookings.forEach((b) => {
    if (categoryCounts[b.category] !== undefined) {
      categoryCounts[b.category] += b.quantity;
    }
  });

  const totalBookingsQty = Object.values(categoryCounts).reduce((a, b) => a + b, 0);

  const categoryData = RESOURCE_CATEGORIES.map((cat) => {
    const qty = categoryCounts[cat];
    const pct = totalBookingsQty > 0 ? Math.round((qty / totalBookingsQty) * 100) : 0;
    return {
      category: cat,
      bookings: qty,
      percentage: pct,
    };
  });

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
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#6338E8] bg-[#6338E8]/10 px-2.5 py-0.5 rounded-full border border-[#6338E8]/20">
              Institutional Intelligence
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171B35] tracking-tight mt-1.5">
            Campus Fleet Telemetry & Utilization Analytics
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] mt-0.5">
            Historical booking density, category distribution, and peak hour contention reports.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Link
            href="/admin/resources"
            className="px-4 py-2 bg-white border border-[#E7E8F1] text-[#171B35] hover:bg-slate-50 text-xs font-bold rounded-xl shadow-2xs transition"
          >
            Manage Catalog
          </Link>
          <Link
            href="/admin/bookings"
            className="px-4 py-2 bg-gradient-to-r from-[#6338E8] to-[#8B5CF6] hover:from-[#5228D3] hover:to-[#7C3AED] text-white text-xs font-bold rounded-xl shadow-md shadow-[#6338E8]/20 transition cursor-pointer"
          >
            Audit Queue
          </Link>
        </div>
      </div>

      
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Fulfilled Loans
              </span>
              <div className="p-2 rounded-xl bg-slate-100 text-slate-700 font-bold text-xs">
                ✓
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
                ⚡
              </div>
            </div>
            <p className="text-3xl font-black text-blue-600 tracking-tight mt-1">{utilizationRate}%</p>
          </div>
          <p className="text-[11px] font-medium text-slate-500 mt-3 pt-3 border-t border-slate-100">
            {currentlyBooked} of {totalResources} campus resources active
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-emerald-600 uppercase tracking-widest">
                On-Time Return Rate
              </span>
              <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 font-bold text-xs">
                🛡️
              </div>
            </div>
            <p className="text-3xl font-black text-emerald-600 tracking-tight mt-1">{onTimeRate}%</p>
          </div>
          <p className="text-[11px] font-medium text-slate-500 mt-3 pt-3 border-t border-slate-100">
            {overdueCount} overdue active items
          </p>
        </div>

        <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-black text-purple-600 uppercase tracking-widest">
                Approved Approvals
              </span>
              <div className="p-2 rounded-xl bg-purple-50 text-purple-600 font-bold text-xs">
                📑
              </div>
            </div>
            <p className="text-3xl font-black text-purple-600 tracking-tight mt-1">{totalApproved}</p>
          </div>
          <p className="text-[11px] font-medium text-slate-500 mt-3 pt-3 border-t border-slate-100">
            Confirmed for equipment checkout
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
                  <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 flex items-center justify-center mb-2.5 text-2xl font-black shadow-inner border border-indigo-100/60">
                    📊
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
            <span>Aggregated across 6 campus equipment categories</span>
            <Link href="/admin/resources" className="text-blue-600 font-bold hover:underline">
              Inspect Inventory &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
