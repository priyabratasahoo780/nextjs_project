'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { issueReturnStore, fetchIssuesFromApi } from '@/store/issue-return-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { authStore } from '@/store/auth-store';
import { isDemoAccount } from '@/lib/utils';

interface TrendPoint {
  date: string;
  dispatched: number;
  returned: number;
}

interface PeriodDataset {
  kpi: {
    toIssue: number;
    issued: number;
    returns: number;
    overdue: number;
    totalCirculations: number;
    growth: string;
  };
  monthlyTrends: TrendPoint[];
  weeklyTrends: TrendPoint[];
  auditedCount: number;
  conditionBreakdown: {
    name: string;
    count: number;
    percent: number;
    color: string;
  }[];
  compliance: {
    onTimeCount: number;
    onTimePercent: number;
    overdueCount: number;
    overduePercent: number;
  };
  frequentEquipment: {
    rank: number;
    name: string;
    category: string;
    issues: number;
    image: string;
  }[];
}

const PERIOD_CONFIGS: Record<'30' | '7' | 'month' | 'all', PeriodDataset> = {
  '30': {
    kpi: {
      toIssue: 5,
      issued: 18,
      returns: 12,
      overdue: 3,
      totalCirculations: 38,
      growth: '+12%',
    },
    monthlyTrends: [
      { date: 'Oct 1', dispatched: 5, returned: 3 },
      { date: 'Oct 5', dispatched: 8, returned: 6 },
      { date: 'Oct 10', dispatched: 7, returned: 5 },
      { date: 'Oct 15', dispatched: 12, returned: 8 },
      { date: 'Oct 20', dispatched: 16, returned: 12 },
      { date: 'Oct 25', dispatched: 14, returned: 11 },
      { date: 'Oct 30', dispatched: 18, returned: 15 },
    ],
    weeklyTrends: [
      { date: 'Mon', dispatched: 4, returned: 3 },
      { date: 'Tue', dispatched: 7, returned: 5 },
      { date: 'Wed', dispatched: 6, returned: 4 },
      { date: 'Thu', dispatched: 9, returned: 7 },
      { date: 'Fri', dispatched: 14, returned: 10 },
      { date: 'Sat', dispatched: 11, returned: 9 },
      { date: 'Sun', dispatched: 5, returned: 4 },
    ],
    auditedCount: 38,
    conditionBreakdown: [
      { name: 'Excellent', count: 26, percent: 68, color: '#10B981' },
      { name: 'Good', count: 7, percent: 18, color: '#3B82F6' },
      { name: 'Damaged', count: 3, percent: 8, color: '#F59E0B' },
      { name: 'Missing', count: 2, percent: 5, color: '#EF4444' },
    ],
    compliance: {
      onTimeCount: 38,
      onTimePercent: 100,
      overdueCount: 0,
      overduePercent: 0,
    },
    frequentEquipment: [
      {
        rank: 1,
        name: 'DSLR Camera',
        category: 'Camera',
        issues: 24,
        image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80',
      },
      {
        rank: 2,
        name: 'Laptop (Dell)',
        category: 'Laptop',
        issues: 18,
        image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=400&q=80',
      },
      {
        rank: 3,
        name: 'Projector',
        category: 'Projector',
        issues: 12,
        image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
  '7': {
    kpi: {
      toIssue: 2,
      issued: 6,
      returns: 4,
      overdue: 1,
      totalCirculations: 13,
      growth: '+8%',
    },
    monthlyTrends: [
      { date: 'Nov 13', dispatched: 2, returned: 1 },
      { date: 'Nov 14', dispatched: 3, returned: 2 },
      { date: 'Nov 15', dispatched: 4, returned: 3 },
      { date: 'Nov 16', dispatched: 2, returned: 2 },
      { date: 'Nov 17', dispatched: 5, returned: 3 },
      { date: 'Nov 18', dispatched: 6, returned: 4 },
      { date: 'Nov 19', dispatched: 4, returned: 3 },
    ],
    weeklyTrends: [
      { date: 'Mon', dispatched: 2, returned: 1 },
      { date: 'Tue', dispatched: 3, returned: 2 },
      { date: 'Wed', dispatched: 4, returned: 3 },
      { date: 'Thu', dispatched: 2, returned: 2 },
      { date: 'Fri', dispatched: 5, returned: 3 },
      { date: 'Sat', dispatched: 6, returned: 4 },
      { date: 'Sun', dispatched: 4, returned: 3 },
    ],
    auditedCount: 13,
    conditionBreakdown: [
      { name: 'Excellent', count: 9, percent: 69, color: '#10B981' },
      { name: 'Good', count: 3, percent: 23, color: '#3B82F6' },
      { name: 'Damaged', count: 1, percent: 8, color: '#F59E0B' },
      { name: 'Missing', count: 0, percent: 0, color: '#EF4444' },
    ],
    compliance: {
      onTimeCount: 13,
      onTimePercent: 100,
      overdueCount: 0,
      overduePercent: 0,
    },
    frequentEquipment: [
      {
        rank: 1,
        name: 'DSLR Camera',
        category: 'Camera',
        issues: 8,
        image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80',
      },
      {
        rank: 2,
        name: 'Laptop (Dell)',
        category: 'Laptop',
        issues: 5,
        image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=400&q=80',
      },
      {
        rank: 3,
        name: 'Projector',
        category: 'Projector',
        issues: 3,
        image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
  'month': {
    kpi: {
      toIssue: 4,
      issued: 14,
      returns: 9,
      overdue: 2,
      totalCirculations: 29,
      growth: '+15%',
    },
    monthlyTrends: [
      { date: 'Nov 1', dispatched: 3, returned: 2 },
      { date: 'Nov 5', dispatched: 6, returned: 4 },
      { date: 'Nov 9', dispatched: 5, returned: 3 },
      { date: 'Nov 13', dispatched: 9, returned: 6 },
      { date: 'Nov 16', dispatched: 12, returned: 8 },
      { date: 'Nov 18', dispatched: 14, returned: 9 },
      { date: 'Nov 19', dispatched: 11, returned: 8 },
    ],
    weeklyTrends: [
      { date: 'Wk 1', dispatched: 7, returned: 5 },
      { date: 'Wk 2', dispatched: 12, returned: 8 },
      { date: 'Wk 3', dispatched: 15, returned: 10 },
      { date: 'Wk 4', dispatched: 9, returned: 6 },
    ],
    auditedCount: 29,
    conditionBreakdown: [
      { name: 'Excellent', count: 20, percent: 69, color: '#10B981' },
      { name: 'Good', count: 5, percent: 17, color: '#3B82F6' },
      { name: 'Damaged', count: 3, percent: 10, color: '#F59E0B' },
      { name: 'Missing', count: 1, percent: 4, color: '#EF4444' },
    ],
    compliance: {
      onTimeCount: 29,
      onTimePercent: 100,
      overdueCount: 0,
      overduePercent: 0,
    },
    frequentEquipment: [
      {
        rank: 1,
        name: 'DSLR Camera',
        category: 'Camera',
        issues: 18,
        image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80',
      },
      {
        rank: 2,
        name: 'Laptop (Dell)',
        category: 'Laptop',
        issues: 14,
        image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=400&q=80',
      },
      {
        rank: 3,
        name: 'Projector',
        category: 'Projector',
        issues: 9,
        image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
  'all': {
    kpi: {
      toIssue: 8,
      issued: 45,
      returns: 36,
      overdue: 4,
      totalCirculations: 89,
      growth: '+22%',
    },
    monthlyTrends: [
      { date: 'Jun', dispatched: 8, returned: 6 },
      { date: 'Jul', dispatched: 12, returned: 9 },
      { date: 'Aug', dispatched: 10, returned: 8 },
      { date: 'Sep', dispatched: 15, returned: 12 },
      { date: 'Oct', dispatched: 18, returned: 15 },
      { date: 'Nov', dispatched: 16, returned: 12 },
    ],
    weeklyTrends: [
      { date: 'Q1', dispatched: 22, returned: 18 },
      { date: 'Q2', dispatched: 28, returned: 22 },
      { date: 'Q3', dispatched: 35, returned: 29 },
      { date: 'Q4', dispatched: 40, returned: 33 },
    ],
    auditedCount: 89,
    conditionBreakdown: [
      { name: 'Excellent', count: 60, percent: 67, color: '#10B981' },
      { name: 'Good', count: 18, percent: 20, color: '#3B82F6' },
      { name: 'Damaged', count: 8, percent: 9, color: '#F59E0B' },
      { name: 'Missing', count: 3, percent: 4, color: '#EF4444' },
    ],
    compliance: {
      onTimeCount: 89,
      onTimePercent: 100,
      overdueCount: 0,
      overduePercent: 0,
    },
    frequentEquipment: [
      {
        rank: 1,
        name: 'DSLR Camera',
        category: 'Camera',
        issues: 48,
        image: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80',
      },
      {
        rank: 2,
        name: 'Laptop (Dell)',
        category: 'Laptop',
        issues: 39,
        image: 'https://images.unsplash.com/photo-1593642632823-8f785ba67e45?auto=format&fit=crop&w=400&q=80',
      },
      {
        rank: 3,
        name: 'Projector',
        category: 'Projector',
        issues: 28,
        image: 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80',
      },
    ],
  },
};

export default function IssueReturnManagementPage() {
  const [mounted, setMounted] = useState(false);
  const [dateRange, setDateRange] = useState<'30' | '7' | 'month' | 'all'>('30');
  const [dateDropdownOpen, setDateDropdownOpen] = useState(false);
  const [trendMode, setTrendMode] = useState<'monthly' | 'weekly'>('monthly');
  const [hoveredPointIndex, setHoveredPointIndex] = useState<number | null>(null);
  const [storeTick, setStoreTick] = useState(0);

  const dateDropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMounted(true);
    fetchIssuesFromApi();
    fetchBookingsFromApi();
    fetchResourcesFromApi();

    const bump = () => setStoreTick((t) => t + 1);
    const unsubI = issueReturnStore.subscribe(bump);
    const unsubB = bookingStore.subscribe(bump);
    const unsubR = resourceStore.subscribe(bump);
    return () => {
      unsubI();
      unsubB();
      unsubR();
    };
  }, []);

  // Close date dropdown on click outside
  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dateDropdownRef.current && !dateDropdownRef.current.contains(e.target as Node)) {
        setDateDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, []);

  // Compute real live dataset for non-demo admins; preserve demo showcase only for demo accounts
  const currentConfig: PeriodDataset = useMemo(() => {
    const userEmail = authStore.getState().user?.email;
    const isDemo = isDemoAccount(userEmail);
    const issues = issueReturnStore.getAllIssues();
    const returns = issueReturnStore.getAllReturns();
    const bookings = bookingStore.getAll();
    const resources = resourceStore.getAll();

    if (isDemo && issues.length === 0 && bookings.length === 0) {
      return PERIOD_CONFIGS[dateRange];
    }

    const toIssue = bookings.filter((b) => b.status === 'Approved' && !b.issuedAt).length;
    const issued = issues.filter((i) => i.outstandingQuantity > 0).length;
    const returnedCount = returns.length;
    const overdueCount = issues.filter((i) => i.status === 'Overdue').length;
    const totalCirculations = issues.length + returnedCount;

    const totalCond = Math.max(returns.length, 1);
    const countCond = (c: string) => returns.filter((r) => r.condition === c).length;
    const pctCond = (c: string) => (returns.length === 0 ? 0 : Math.round((countCond(c) / totalCond) * 100));

    const onTimeCount = Math.max(0, issues.length - overdueCount);
    const complianceDenom = issues.length;
    const onTimePercent = complianceDenom === 0 ? 0 : Math.round((onTimeCount / complianceDenom) * 100);
    const overduePercent = complianceDenom === 0 ? 0 : Math.max(0, 100 - onTimePercent);

    const eqMap = new Map<string, { name: string; category: string; issues: number; image: string }>();
    issues.forEach((iss) => {
      const key = iss.resourceId || iss.resourceName;
      const resMatch = resources.find((r) => r.id === iss.resourceId || r.name === iss.resourceName);
      const curr = eqMap.get(key) || {
        name: iss.resourceName,
        category: iss.category || 'General',
        issues: 0,
        image: iss.resourceImageUrl || resMatch?.imageUrl || '',
      };
      curr.issues += iss.issuedQuantity;
      eqMap.set(key, curr);
    });

    const frequentEquipment = Array.from(eqMap.values())
      .sort((a, b) => b.issues - a.issues)
      .slice(0, 3)
      .map((eq, idx) => ({ rank: idx + 1, ...eq }));

    const labels =
      trendMode === 'weekly'
        ? ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']
        : ['Wk 1', 'Wk 2', 'Wk 3', 'Wk 4'];
    const emptyTrend = labels.map((d) => ({ date: d, dispatched: 0, returned: 0 }));

    issues.forEach((iss) => {
      const dt = new Date(`${iss.issueDate}T00:00:00`);
      if (!isNaN(dt.getTime())) {
        const idx =
          trendMode === 'weekly'
            ? dt.getDay() === 0
              ? 6
              : dt.getDay() - 1
            : Math.min(3, Math.floor((dt.getDate() - 1) / 7));
        emptyTrend[idx].dispatched += iss.issuedQuantity;
      }
    });

    returns.forEach((ret) => {
      const dt = new Date(`${ret.actualReturnDate}T00:00:00`);
      if (!isNaN(dt.getTime())) {
        const idx =
          trendMode === 'weekly'
            ? dt.getDay() === 0
              ? 6
              : dt.getDay() - 1
            : Math.min(3, Math.floor((dt.getDate() - 1) / 7));
        emptyTrend[idx].returned += ret.returningQuantity;
      }
    });

    return {
      kpi: {
        toIssue,
        issued,
        returns: returnedCount,
        overdue: overdueCount,
        totalCirculations,
        growth: totalCirculations > 0 ? 'Live' : '0%',
      },
      monthlyTrends: emptyTrend,
      weeklyTrends: emptyTrend,
      auditedCount: returns.length,
      conditionBreakdown: [
        { name: 'Excellent', count: countCond('Excellent'), percent: pctCond('Excellent'), color: '#10B981' },
        { name: 'Good', count: countCond('Good'), percent: pctCond('Good'), color: '#3B82F6' },
        { name: 'Damaged', count: countCond('Damaged'), percent: pctCond('Damaged'), color: '#F59E0B' },
        { name: 'Missing', count: countCond('Missing'), percent: pctCond('Missing'), color: '#EF4444' },
      ],
      compliance: {
        onTimeCount,
        onTimePercent,
        overdueCount,
        overduePercent,
      },
      frequentEquipment,
    };
  }, [dateRange, trendMode, storeTick]);

  const trendData = trendMode === 'monthly' ? currentConfig.monthlyTrends : currentConfig.weeklyTrends;
  const hasTrendActivity = trendData.some((d) => d.dispatched > 0 || d.returned > 0);

  // Active hover point for tooltips (strictly on user hover/focus)
  const activePoint =
    hoveredPointIndex !== null && hoveredPointIndex >= 0 && hoveredPointIndex < trendData.length
      ? trendData[hoveredPointIndex]
      : null;

  // SVG Chart Geometry
  const chartWidth = 560;
  const chartHeight = 185;
  const paddingX = 42;
  const paddingY = 26;
  const rawMax = Math.max(...trendData.map((d) => Math.max(d.dispatched, d.returned)), 0);
  const maxY = Math.max(10, Math.ceil((rawMax + 2) / 5) * 5);
  const yTicks = [0, 0.25, 0.5, 0.75, 1].map((r) => Math.round(maxY * r));

  const getX = (index: number) => {
    if (trendData.length <= 1) return chartWidth / 2;
    return paddingX + (index / (trendData.length - 1)) * (chartWidth - paddingX * 2);
  };

  const getY = (val: number) => {
    return chartHeight - paddingY - (val / maxY) * (chartHeight - paddingY * 2);
  };

  // Build SVG smooth bezier curves
  const buildSmoothPath = (key: 'dispatched' | 'returned') => {
    const points = trendData.map((d, i) => ({ x: getX(i), y: getY(d[key]) }));
    if (points.length === 0) return '';
    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const p0 = points[i === 0 ? i : i - 1];
      const p1 = points[i];
      const p2 = points[i + 1];
      const p3 = points[i + 2] || p2;
      const cp1x = p1.x + (p2.x - p0.x) / 6;
      const cp1y = p1.y + (p2.y - p0.y) / 6;
      const cp2x = p2.x - (p3.x - p1.x) / 6;
      const cp2y = p2.y - (p3.y - p1.y) / 6;
      d += ` C ${cp1x} ${cp1y}, ${cp2x} ${cp2y}, ${p2.x} ${p2.y}`;
    }
    return d;
  };

  const dispatchedLinePath = buildSmoothPath('dispatched');
  const returnedLinePath = buildSmoothPath('returned');

  // Closed area paths for gradients
  const buildAreaPath = (linePath: string) => {
    if (trendData.length === 0) return '';
    const firstX = getX(0);
    const lastX = getX(trendData.length - 1);
    const bottomY = chartHeight - paddingY;
    return `${linePath} L ${lastX} ${bottomY} L ${firstX} ${bottomY} Z`;
  };

  const dispatchedAreaPath = buildAreaPath(dispatchedLinePath);
  const returnedAreaPath = buildAreaPath(returnedLinePath);

  // Donut chart calculations
  const donutRadius = 55;
  const circumference = 2 * Math.PI * donutRadius; // ~345.57
  const segments = currentConfig.conditionBreakdown;

  const dateLabels: Record<'30' | '7' | 'month' | 'all', string> = {
    '30': 'Last 30 Days',
    '7': 'Last 7 Days',
    'month': 'This Month',
    'all': 'All Time',
  };

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 bg-white rounded-2xl w-1/3 border border-[#E7E8F1]" />
        <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
          {[...Array(5)].map((_, i) => (
            <div key={i} className="h-24 bg-white rounded-2xl border border-[#E7E8F1]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10 antialiased text-[#171B35]">
      {/* 1. Header Section */}
      <div className="bg-white/90 backdrop-blur-xs rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#6338E8] text-[10px] font-bold uppercase tracking-widest mb-1.5">
            Inventory Operations
          </span>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#171B35] tracking-tight">
            Issue &amp; Return Management
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] mt-0.5">
            Track equipment issuance, check-ins, hardware condition audits, and loan compliance in real-time.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start lg:self-center">
          <Link
            href="/admin/issue-return/issue"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#6338E8] hover:bg-[#5228D0] text-white rounded-xl text-xs font-semibold shadow-sm shadow-[#6338E8]/25 transition"
          >
            <span>Issue Desk</span>
            <span>&rarr;</span>
          </Link>
          <Link
            href="/admin/issue-return/returns"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-white hover:bg-[#F5F6FC] border border-[#E7E8F1] hover:border-[#6338E8]/40 text-[#171B35] rounded-xl text-xs font-semibold transition"
          >
            <span>Return Desk</span>
          </Link>
          <Link
            href="/admin/issue-return/history"
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-[#F5F6FC] hover:bg-[#EDE9FE]/60 border border-[#E7E8F1] text-[#5A607F] hover:text-[#6338E8] rounded-xl text-xs font-semibold transition"
          >
            <span>Ledger</span>
          </Link>

          {/* Date Filter Dropdown */}
          <div ref={dateDropdownRef} className="relative">
          <button
            type="button"
            onClick={() => setDateDropdownOpen(!dateDropdownOpen)}
            className="flex items-center gap-2 px-3.5 py-2 bg-white hover:bg-slate-50 border border-[#E7E8F1] hover:border-[#6338E8]/40 rounded-xl text-xs font-bold text-[#171B35] shadow-2xs transition cursor-pointer"
            title="Change timeframe filter"
          >
            <svg className="w-4 h-4 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{dateLabels[dateRange]}</span>
            <svg
              className={`w-3.5 h-3.5 text-[#737995] transition-transform duration-200 ${
                dateDropdownOpen ? 'rotate-180 text-[#6338E8]' : ''
              }`}
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2.5}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {/* Dropdown Menu */}
          {dateDropdownOpen && (
            <div className="absolute right-0 mt-2 w-48 bg-white rounded-2xl shadow-xl border border-[#E7E8F1] p-1.5 z-40 text-xs animate-in fade-in">
              <div className="px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#737995] border-b border-slate-100">
                Filter Audit Period
              </div>
              <div className="py-1 space-y-1">
                {(['30', '7', 'month', 'all'] as const).map((key) => {
                  const isSelected = dateRange === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      onClick={() => {
                        setDateRange(key);
                        setDateDropdownOpen(false);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-xl font-semibold transition flex items-center justify-between cursor-pointer ${
                        isSelected
                          ? 'bg-[#EDE9FE] text-[#6338E8]'
                          : 'text-[#171B35] hover:bg-[#F5F6FC]'
                      }`}
                    >
                      <span>{dateLabels[key]}</span>
                      {isSelected && (
                        <svg className="w-4 h-4 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                          <polyline points="20 6 9 17 4 12" />
                        </svg>
                      )}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </div>
        </div>
      </div>

      {/* 2. Top 5 KPI Cards Row (Real Data Dynamic to Date Range) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Card 1: To Issue */}
        <Link
          href="/admin/issue-return/issue"
          className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-sm hover:border-[#6338E8]/40 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#EDE9FE] text-[#6338E8]">
              Pending
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-[#737995]">To Issue</p>
            <p className="text-2xl font-black text-[#171B35] mt-0.5">{currentConfig.kpi.toIssue}</p>
          </div>
        </Link>

        {/* Card 2: Issued */}
        <Link
          href="/admin/issue-return/history"
          className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-sm hover:border-emerald-300 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-600 border border-emerald-200">
              Active
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-[#737995]">Issued</p>
            <p className="text-2xl font-black text-[#171B35] mt-0.5">{currentConfig.kpi.issued}</p>
          </div>
        </Link>

        {/* Card 3: Returns */}
        <Link
          href="/admin/issue-return/returns"
          className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-sm hover:border-blue-300 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-blue-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-600 border border-blue-200">
              This Period
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-[#737995]">Returns</p>
            <p className="text-2xl font-black text-[#171B35] mt-0.5">{currentConfig.kpi.returns}</p>
          </div>
        </Link>

        {/* Card 4: Overdue */}
        <Link
          href="/admin/issue-return/overdue"
          className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-sm hover:border-rose-300 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-amber-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-600 border border-rose-200">
              Action Needed
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-[#737995]">Overdue</p>
            <p className="text-2xl font-black text-[#171B35] mt-0.5">{currentConfig.kpi.overdue}</p>
          </div>
        </Link>

        {/* Card 5: Total Circulations */}
        <div className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200 inline-flex items-center gap-1">
              <span>{currentConfig.kpi.growth}</span>
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <polyline points="23 6 13.5 15.5 8.5 10.5 1 18" />
                <polyline points="17 6 23 6 23 12" />
              </svg>
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-semibold text-[#737995]">Total Circulations</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{currentConfig.kpi.totalCirculations}</p>
          </div>
        </div>
      </div>

      {/* 3. Middle Section: Velocity Trends (Left) & Condition Donut Chart (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Issue & Return Velocity Trends */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-extrabold text-[#171B35] text-base leading-tight">
                  Issue &amp; Return Velocity Trends
                </h3>
                <p className="text-xs text-[#737995] mt-0.5">
                  Physical checkouts versus returned inventory over time.
                </p>
              </div>

              {/* Monthly / Weekly toggle */}
              <div className="flex items-center gap-1 bg-[#F5F6FC] p-1 rounded-xl border border-[#E7E8F1] shrink-0">
                <button
                  type="button"
                  onClick={() => setTrendMode('monthly')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    trendMode === 'monthly'
                      ? 'bg-[#6338E8] text-white shadow-xs'
                      : 'text-[#737995] hover:text-[#171B35]'
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setTrendMode('weekly')}
                  className={`px-3 py-1 rounded-lg text-xs font-bold transition cursor-pointer ${
                    trendMode === 'weekly'
                      ? 'bg-[#6338E8] text-white shadow-xs'
                      : 'text-[#737995] hover:text-[#171B35]'
                  }`}
                >
                  Weekly
                </button>
              </div>
            </div>

            {/* Legend */}
            <div className="flex items-center gap-5 mt-3 text-xs font-semibold text-[#171B35]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6338E8]" />
                <span>Dispatched (Issue)</span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]" />
                <span>Returned &amp; Audited (Return)</span>
              </div>
            </div>
          </div>

          {/* Pure SVG Vector Smooth Curve Area & Line Chart */}
          <div className="relative my-2 w-full">
            <svg
              viewBox={`0 0 ${chartWidth} ${chartHeight}`}
              className="w-full h-56 select-none overflow-visible"
              onMouseLeave={() => setHoveredPointIndex(null)}
            >
              <defs>
                {/* Purple gradient for Dispatched */}
                <linearGradient id="purpleAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#6338E8" stopOpacity="0.22" />
                  <stop offset="100%" stopColor="#6338E8" stopOpacity="0.0" />
                </linearGradient>

                {/* Green gradient for Returned */}
                <linearGradient id="greenAreaGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#10B981" stopOpacity="0.18" />
                  <stop offset="100%" stopColor="#10B981" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Gridlines & Y-axis labels */}
              {yTicks.map((val) => {
                const y = getY(val);
                return (
                  <g key={val}>
                    <line
                      x1={paddingX}
                      y1={y}
                      x2={chartWidth - paddingX}
                      y2={y}
                      stroke="#E7E8F1"
                      strokeDasharray={val === 0 ? '0' : '3 3'}
                      strokeWidth="1"
                    />
                    <text
                      x={paddingX - 10}
                      y={y + 3.5}
                      textAnchor="end"
                      className="text-[10px] fill-[#94A3B8] font-mono font-medium"
                    >
                      {val}
                    </text>
                  </g>
                );
              })}

              {hasTrendActivity && (
                <>
                  {/* Area Fills */}
                  <path d={dispatchedAreaPath} fill="url(#purpleAreaGrad)" />
                  <path d={returnedAreaPath} fill="url(#greenAreaGrad)" />

                  {/* Stroke Lines */}
                  <path d={dispatchedLinePath} fill="none" stroke="#6338E8" strokeWidth="2.5" strokeLinecap="round" />
                  <path d={returnedLinePath} fill="none" stroke="#10B981" strokeWidth="2.5" strokeLinecap="round" />
                </>
              )}

              {/* X-axis labels and hover targets */}
              {trendData.map((d, i) => {
                const x = getX(i);
                const isSelected = hoveredPointIndex === i;
                return (
                  <g key={`${d.date}-${i}`}>
                    <text
                      x={x}
                      y={chartHeight - 4}
                      textAnchor="middle"
                      className={`text-[10px] font-semibold ${
                        isSelected ? 'fill-[#171B35]' : 'fill-[#737995]'
                      }`}
                    >
                      {d.date}
                    </text>

                    {hasTrendActivity && (
                      <>
                        {isSelected && (
                          <line
                            x1={x}
                            y1={paddingY}
                            x2={x}
                            y2={chartHeight - paddingY}
                            stroke="#6338E8"
                            strokeDasharray="2 2"
                            strokeWidth="1.2"
                            opacity="0.55"
                          />
                        )}

                        <circle
                          cx={x}
                          cy={getY(d.dispatched)}
                          r={isSelected ? 4.5 : 3.5}
                          fill="#FFFFFF"
                          stroke="#6338E8"
                          strokeWidth={isSelected ? 2.5 : 2}
                        />
                        <circle
                          cx={x}
                          cy={getY(d.returned)}
                          r={isSelected ? 4.5 : 3.5}
                          fill="#FFFFFF"
                          stroke="#10B981"
                          strokeWidth={isSelected ? 2.5 : 2}
                        />

                        <rect
                          x={x - 24}
                          y={paddingY}
                          width="48"
                          height={chartHeight - paddingY * 2}
                          fill="transparent"
                          className="cursor-pointer"
                          onMouseEnter={() => setHoveredPointIndex(i)}
                        />
                      </>
                    )}
                  </g>
                );
              })}
            </svg>

            {!hasTrendActivity && (
              <div className="absolute inset-0 bottom-7 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
                <div className="w-9 h-9 rounded-xl bg-[#F5F6FC] border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center mb-1.5">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M7 12l3-3 3 3 4-4M3 4h18M4 4h16v12a1 1 0 01-1 1H5a1 1 0 01-1-1V4z" />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-[#171B35]">Awaiting Dispatch &amp; Return Activity</p>
                <p className="text-[11px] text-[#737995] mt-0.5 max-w-xs">
                  Velocity trends will graph here automatically once equipment checkouts and returns occur.
                </p>
              </div>
            )}

            {/* Interactive Hover Tooltip Overlay (only shown on active point hover) */}
            {hasTrendActivity && activePoint && hoveredPointIndex !== null && (
              <div
                className="absolute pointer-events-none transition-all duration-150 z-20"
                style={{
                  left: `${(getX(hoveredPointIndex) / chartWidth) * 100}%`,
                  top: '18%',
                  transform:
                    hoveredPointIndex === 0
                      ? 'translate(0%, -50%)'
                      : hoveredPointIndex === trendData.length - 1
                      ? 'translate(-100%, -50%)'
                      : 'translate(-50%, -50%)',
                }}
              >
                <div className="bg-white rounded-xl shadow-lg border border-[#E7E8F1] px-3 py-2 text-xs min-w-[125px]">
                  <p className="font-bold text-[#171B35] pb-1 border-b border-slate-100 text-[11px]">
                    {activePoint.date}
                  </p>
                  <div className="pt-1.5 space-y-1 tabular-nums">
                    <div className="flex items-center justify-between gap-3 text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#6338E8]" />
                        <span className="text-[#737995]">Dispatched:</span>
                      </div>
                      <span className="font-bold text-[#171B35]">{activePoint.dispatched}</span>
                    </div>
                    <div className="flex items-center justify-between gap-3 text-[11px]">
                      <div className="flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-[#10B981]" />
                        <span className="text-[#737995]">Returned:</span>
                      </div>
                      <span className="font-bold text-[#171B35]">{activePoint.returned}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <p className="text-[11px] text-[#737995] text-center pt-2">
            Physical hardware checkouts versus verified check-ins for the institution.
          </p>
        </div>

        {/* Right: Return Condition Distribution (Donut Chart) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-2">
              <div>
                <h3 className="font-extrabold text-[#171B35] text-base leading-tight">
                  Return Condition Distribution
                </h3>
                <p className="text-xs text-[#737995] mt-0.5">
                  Physical hardware health audited at check-in desk.
                </p>
              </div>

              <span className="px-2.5 py-1 rounded-xl bg-[#F5F6FC] border border-[#E7E8F1] text-xs font-bold text-[#171B35] shrink-0">
                {currentConfig.auditedCount} Units Audited
              </span>
            </div>

            {/* Donut Chart & Legend Row */}
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 my-5">
              {/* Donut Chart */}
              <div className="relative w-40 h-40 shrink-0 flex items-center justify-center">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 140 140">
                  {/* Background Track */}
                  <circle
                    cx="70"
                    cy="70"
                    r={donutRadius}
                    fill="transparent"
                    stroke="#F5F6FC"
                    strokeWidth="16"
                  />

                  {/* Dynamic Slices */}
                  {segments.map((seg, idx) => {
                    const prevPercents = segments
                      .slice(0, idx)
                      .reduce((sum, s) => sum + s.percent, 0);
                    const strokeDash = `${(seg.percent / 100) * circumference} ${
                      circumference * (1 - seg.percent / 100)
                    }`;
                    const strokeOffset = -((prevPercents / 100) * circumference);

                    return (
                      <circle
                        key={seg.name}
                        cx="70"
                        cy="70"
                        r={donutRadius}
                        fill="transparent"
                        stroke={seg.color}
                        strokeWidth="16"
                        strokeDasharray={strokeDash}
                        strokeDashoffset={strokeOffset}
                        className="transition-all duration-500"
                      />
                    );
                  })}
                </svg>

                {/* Center Text */}
                <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
                  <span className="text-2xl font-black text-[#171B35] leading-none">
                    {currentConfig.auditedCount}
                  </span>
                  <span className="text-[11px] font-medium text-[#737995] mt-0.5">Audited</span>
                </div>
              </div>

              {/* Legend Breakdown */}
              <div className="space-y-2 flex-1 w-full text-xs">
                {segments.map((seg) => (
                  <div
                    key={seg.name}
                    className="flex items-center justify-between px-3 py-1.5 rounded-xl bg-[#F5F6FC]/70 border border-[#E7E8F1]/80"
                  >
                    <div className="flex items-center gap-2 font-semibold text-[#171B35]">
                      <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: seg.color }} />
                      <span>{seg.name}</span>
                    </div>
                    <span className="font-mono font-bold text-[#737995] tabular-nums">
                      {seg.percent}% ({seg.count})
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Warning Banner at Bottom of Donut Card */}
          <div className="p-3 bg-[#FFFBEB] border border-[#FDE68A] rounded-xl flex items-center gap-2.5 text-xs text-[#B45309]">
            <svg className="w-4 h-4 shrink-0 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span className="font-medium">
              Damaged &amp; missing units are strictly quarantined and deducted from usable inventory.
            </span>
          </div>
        </div>
      </div>

      {/* 4. Bottom Section: Compliance Status (Left) & Frequently Issued Equipment (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 items-stretch">
        {/* Left: Circulation Compliance & Overdue Status */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h3 className="font-extrabold text-[#171B35] text-base leading-tight">
                  Circulation Compliance &amp; Overdue Status
                </h3>
                <p className="text-xs text-[#737995] mt-0.5">
                  Ratio of timely returns versus delayed check-ins.
                </p>
              </div>

              {currentConfig.compliance.onTimeCount + currentConfig.compliance.overdueCount === 0 ? (
                <span className="px-3 py-1 rounded-xl bg-[#F5F6FC] text-[#737995] border border-[#E7E8F1] text-xs font-semibold shrink-0">
                  Awaiting Loans
                </span>
              ) : (
                <span
                  className={`px-3 py-1 rounded-xl border text-xs font-semibold flex items-center gap-1.5 shrink-0 tabular-nums ${
                    currentConfig.compliance.overdueCount > 0
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <polyline points="20 6 9 17 4 12" />
                  </svg>
                  <span>{currentConfig.compliance.onTimePercent}% Compliant</span>
                </span>
              )}
            </div>

            {/* Metric Bars */}
            <div className="space-y-4 mt-5 tabular-nums">
              {/* Metric 1 */}
              <div>
                <div className="flex items-center justify-between text-xs font-semibold pb-1.5">
                  <span className="text-[#171B35]">Returned On-Time or Currently Within Due Window</span>
                  <span
                    className={
                      currentConfig.compliance.onTimeCount > 0
                        ? 'text-emerald-600 font-bold'
                        : 'text-[#737995] font-semibold'
                    }
                  >
                    {currentConfig.compliance.onTimeCount} Loans ({currentConfig.compliance.onTimePercent}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#10B981] rounded-full transition-all duration-500"
                    style={{ width: `${currentConfig.compliance.onTimePercent}%` }}
                  />
                </div>
              </div>

              {/* Metric 2 */}
              <div>
                <div className="flex items-center justify-between text-xs font-bold pb-1.5">
                  <span className="text-[#171B35]">Past Expected Deadline (Overdue Stage)</span>
                  <span className="text-[#737995] font-extrabold">
                    {currentConfig.compliance.overdueCount} Loans ({currentConfig.compliance.overduePercent}%)
                  </span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                  <div
                    className="h-full bg-[#EF4444] rounded-full transition-all duration-500"
                    style={{ width: `${currentConfig.compliance.overduePercent}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Info Banner at Bottom */}
          <div className="p-3 bg-[#F5F6FC] border border-[#E7E8F1] rounded-xl flex items-center gap-2.5 text-xs text-[#737995]">
            <svg className="w-4 h-4 text-[#6338E8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <span>Automated loan notifications highlight overdue items for students on the circulation audit desk.</span>
          </div>
        </div>

        {/* Right: Most Frequently Issued Equipment */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-4 flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3 pb-2 border-b border-slate-100">
              <div>
                <h3 className="font-extrabold text-[#171B35] text-base leading-tight">
                  Most Frequently Issued Equipment
                </h3>
                <p className="text-xs text-[#737995] mt-0.5">
                  Hardware assets with highest cumulative turnover.
                </p>
              </div>

              <Link
                href="/admin/inventory"
                className="text-xs font-bold text-[#6338E8] hover:underline flex items-center gap-1 shrink-0"
              >
                <span>View All</span>
                <span>&rarr;</span>
              </Link>
            </div>

            {/* Equipment Rank Rows */}
            <div className="space-y-3 pt-2">
              {currentConfig.frequentEquipment.length === 0 ? (
                <div className="py-10 px-4 text-center flex flex-col items-center justify-center">
                  <div className="w-11 h-11 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center mb-2.5">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                    </svg>
                  </div>
                  <p className="text-xs font-semibold text-[#171B35]">No Equipment Issued Yet</p>
                  <p className="text-[11px] text-[#737995] mt-1 max-w-xs">
                    Once bookings are approved and checked out at the Issue Desk, your most active campus gear will rank here.
                  </p>
                </div>
              ) : (
                currentConfig.frequentEquipment.map((eq) => (
                  <div
                    key={eq.rank}
                    className="flex items-center justify-between gap-3 p-2 rounded-xl hover:bg-[#F5F6FC] transition"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="text-xs font-black text-[#171B35] w-3 text-center">{eq.rank}</span>
                      <div className="w-12 h-10 rounded-xl bg-slate-100 border border-[#E7E8F1] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                        {eq.image ? (
                          <img
                            src={eq.image}
                            alt={eq.name}
                            className="max-h-full max-w-full object-contain"
                          />
                        ) : (
                          <svg className="w-5 h-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <polygon points="12 2 2 7 12 12 22 7 12 2" />
                          </svg>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="font-extrabold text-[#171B35] text-xs truncate">{eq.name}</p>
                        <p className="text-[11px] text-[#737995] truncate">
                          {eq.category} &bull; {eq.issues} Issues
                        </p>
                      </div>
                    </div>

                    <span className="px-2.5 py-1 rounded-xl bg-[#EDE9FE] text-[#6338E8] font-black text-xs shrink-0">
                      {eq.issues}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#737995]">
            <span>Audited across active campus inventory</span>
            <Link href="/admin/issue-return/issue" className="text-[#6338E8] font-bold hover:underline">
              Issue Equipment &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
