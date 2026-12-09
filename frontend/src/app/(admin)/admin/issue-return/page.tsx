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
  const [activeQueueTab, setActiveQueueTab] = useState<'toIssue' | 'active' | 'returns'>('toIssue');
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

  const queueLists = useMemo(() => {
    const bookings = bookingStore.getAll();
    const issues = issueReturnStore.getAllIssues();
    const returns = issueReturnStore.getAllReturns();

    const readyToIssue = bookings
      .filter((b) => b.status === 'Approved' && !b.issuedAt)
      .slice(0, 6);

    const activeCheckouts = issues
      .filter((i) => i.outstandingQuantity > 0)
      .slice(0, 6);

    const recentReturns = [...returns].slice(0, 6);

    return { readyToIssue, activeCheckouts, recentReturns };
  }, [storeTick]);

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
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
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

      {/* 2. Top 4 KPI Cards Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Ready to Issue */}
        <Link
          href="/admin/issue-return/issue"
          className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-sm hover:border-[#6338E8]/40 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-[#EDE9FE] text-[#6338E8]">
              Pickup Ready
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#737995]">Ready to Issue</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{currentConfig.kpi.toIssue}</p>
          </div>
        </Link>

        {/* Card 2: Active Checkouts */}
        <Link
          href="/admin/issue-return/returns"
          className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-sm hover:border-emerald-300 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#ECFDF5] text-emerald-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-600 border border-emerald-200">
              In Use
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#737995]">Active Checkouts</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{currentConfig.kpi.issued}</p>
          </div>
        </Link>

        {/* Card 3: Returned & Audited */}
        <Link
          href="/admin/issue-return/history"
          className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-sm hover:border-blue-300 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#EFF6FF] text-blue-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-600 border border-blue-200">
              Audited
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#737995]">Returned &amp; Audited</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{currentConfig.kpi.returns}</p>
          </div>
        </Link>

        {/* Card 4: Overdue Loans */}
        <Link
          href="/admin/issue-return/overdue"
          className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-sm hover:border-rose-300 transition group cursor-pointer"
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <span
              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                currentConfig.kpi.overdue > 0
                  ? 'bg-rose-50 text-rose-600 border-rose-200'
                  : 'bg-[#F5F6FC] text-[#737995] border-[#E7E8F1]'
              }`}
            >
              {currentConfig.kpi.overdue > 0 ? 'Action Needed' : 'All On Time'}
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#737995]">Overdue Loans</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{currentConfig.kpi.overdue}</p>
          </div>
        </Link>
      </div>

      {/* 3. Main Operations Workspace: Circulation Queue (Left) & Velocity Chart (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* Left: Interactive Circulation Desk Queue */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
              <div>
                <h2 className="font-bold text-[#171B35] text-base leading-tight">
                  Circulation Operations Queue
                </h2>
                <p className="text-xs text-[#737995] mt-0.5">
                  Process equipment handovers, check-ins, and verified return audits.
                </p>
              </div>

              <div className="flex items-center gap-1 bg-[#F5F6FC] p-1 rounded-xl border border-[#E7E8F1] shrink-0 self-start sm:self-center">
                <button
                  type="button"
                  onClick={() => setActiveQueueTab('toIssue')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                    activeQueueTab === 'toIssue'
                      ? 'bg-[#6338E8] text-white shadow-xs'
                      : 'text-[#737995] hover:text-[#171B35]'
                  }`}
                >
                  <span>Ready to Issue</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                      activeQueueTab === 'toIssue' ? 'bg-white/20 text-white' : 'bg-white text-[#171B35]'
                    }`}
                  >
                    {queueLists.readyToIssue.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveQueueTab('active')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                    activeQueueTab === 'active'
                      ? 'bg-[#6338E8] text-white shadow-xs'
                      : 'text-[#737995] hover:text-[#171B35]'
                  }`}
                >
                  <span>Checked Out</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                      activeQueueTab === 'active' ? 'bg-white/20 text-white' : 'bg-white text-[#171B35]'
                    }`}
                  >
                    {queueLists.activeCheckouts.length}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setActiveQueueTab('returns')}
                  className={`px-2.5 py-1.5 rounded-lg text-xs font-semibold transition cursor-pointer flex items-center gap-1.5 ${
                    activeQueueTab === 'returns'
                      ? 'bg-[#6338E8] text-white shadow-xs'
                      : 'text-[#737995] hover:text-[#171B35]'
                  }`}
                >
                  <span>Returns</span>
                  <span
                    className={`px-1.5 py-0.2 rounded-full text-[10px] tabular-nums ${
                      activeQueueTab === 'returns' ? 'bg-white/20 text-white' : 'bg-white text-[#171B35]'
                    }`}
                  >
                    {queueLists.recentReturns.length}
                  </span>
                </button>
              </div>
            </div>

            {/* Queue Content */}
            <div className="mt-4 space-y-2.5">
              {activeQueueTab === 'toIssue' && (
                queueLists.readyToIssue.length === 0 ? (
                  <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                    <div className="w-11 h-11 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center mb-2.5">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                        <polygon points="12 2 2 7 12 12 22 7 12 2" />
                        <polyline points="2 17 12 22 22 17" />
                        <polyline points="2 12 12 17 22 12" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-[#171B35]">No Bookings Pending Handover</p>
                    <p className="text-xs text-[#737995] mt-1 max-w-sm">
                      Approved student and faculty reservations awaiting physical pickup will appear here.
                    </p>
                    <Link
                      href="/admin/bookings"
                      className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5F6FC] hover:bg-[#EDE9FE] text-xs font-semibold text-[#6338E8] transition"
                    >
                      <span>Review Booking Requests</span>
                      <span>&rarr;</span>
                    </Link>
                  </div>
                ) : (
                  queueLists.readyToIssue.map((b) => (
                    <div
                      key={b.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E7E8F1] bg-[#FAFBFD] hover:border-[#6338E8]/35 transition"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-[#171B35] truncate">{b.resourceName}</p>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-[#EDE9FE] text-[#6338E8] tabular-nums">
                            {b.quantity} {b.quantity === 1 ? 'Unit' : 'Units'}
                          </span>
                        </div>
                        <p className="text-xs text-[#737995] mt-0.5 truncate">
                          {b.userName} &bull; {b.date} ({b.startTime} - {b.endTime})
                        </p>
                      </div>
                      <Link
                        href="/admin/issue-return/issue"
                        className="px-3 py-1.5 rounded-xl bg-[#6338E8] hover:bg-[#5228D0] text-white text-xs font-semibold shrink-0 transition"
                      >
                        Hand Over &rarr;
                      </Link>
                    </div>
                  ))
                )
              )}

              {activeQueueTab === 'active' && (
                queueLists.activeCheckouts.length === 0 ? (
                  <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                    <div className="w-11 h-11 rounded-2xl bg-[#ECFDF5] border border-emerald-200 text-emerald-600 flex items-center justify-center mb-2.5">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-[#171B35]">No Active Equipment Checkouts</p>
                    <p className="text-xs text-[#737995] mt-1 max-w-sm">
                      All checked-out equipment loans currently held by students or faculty will appear here.
                    </p>
                    <Link
                      href="/admin/issue-return/issue"
                      className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5F6FC] hover:bg-[#EDE9FE] text-xs font-semibold text-[#6338E8] transition"
                    >
                      <span>Open Issue Desk</span>
                      <span>&rarr;</span>
                    </Link>
                  </div>
                ) : (
                  queueLists.activeCheckouts.map((issue) => (
                    <div
                      key={issue.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E7E8F1] bg-[#FAFBFD] hover:border-emerald-300 transition"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-[#171B35] truncate">{issue.resourceName}</p>
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-semibold tabular-nums ${
                              issue.status === 'Overdue'
                                ? 'bg-rose-50 text-rose-600 border border-rose-200'
                                : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}
                          >
                            {issue.outstandingQuantity} Out
                          </span>
                        </div>
                        <p className="text-xs text-[#737995] mt-0.5 truncate">
                          {issue.studentName} &bull; Due {issue.expectedReturnDate}
                        </p>
                      </div>
                      <Link
                        href="/admin/issue-return/returns"
                        className="px-3 py-1.5 rounded-xl bg-white hover:bg-[#F5F6FC] border border-[#E7E8F1] hover:border-[#6338E8]/40 text-[#171B35] text-xs font-semibold shrink-0 transition"
                      >
                        Log Return &rarr;
                      </Link>
                    </div>
                  ))
                )
              )}

              {activeQueueTab === 'returns' && (
                queueLists.recentReturns.length === 0 ? (
                  <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                    <div className="w-11 h-11 rounded-2xl bg-[#EFF6FF] border border-blue-200 text-blue-600 flex items-center justify-center mb-2.5">
                      <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                      </svg>
                    </div>
                    <p className="text-sm font-semibold text-[#171B35]">No Return Audits Recorded Yet</p>
                    <p className="text-xs text-[#737995] mt-1 max-w-sm">
                      Verified check-ins and hardware inspection conditions will appear here once loans are returned.
                    </p>
                    <Link
                      href="/admin/issue-return/returns"
                      className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#F5F6FC] hover:bg-[#EDE9FE] text-xs font-semibold text-[#6338E8] transition"
                    >
                      <span>Open Return Desk</span>
                      <span>&rarr;</span>
                    </Link>
                  </div>
                ) : (
                  queueLists.recentReturns.map((ret) => (
                    <div
                      key={ret.id}
                      className="flex items-center justify-between gap-3 p-3.5 rounded-xl border border-[#E7E8F1] bg-[#FAFBFD]"
                    >
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="text-sm font-semibold text-[#171B35] truncate">{ret.resourceName}</p>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-blue-50 text-blue-700 border border-blue-200 tabular-nums">
                            {ret.returningQuantity} Returned
                          </span>
                        </div>
                        <p className="text-xs text-[#737995] mt-0.5 truncate">
                          {ret.studentName} &bull; {ret.actualReturnDate} &bull; Audited by {ret.receivedBy}
                        </p>
                      </div>
                      <span
                        className={`px-2.5 py-1 rounded-xl text-[11px] font-semibold shrink-0 border ${
                          ret.condition === 'Excellent' || ret.condition === 'Good'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {ret.condition}
                      </span>
                    </div>
                  ))
                )
              )}
            </div>
          </div>

          <div className="pt-3 mt-4 border-t border-slate-100 flex items-center justify-between text-xs text-[#737995]">
            <span>Real-time campus circulation ledger</span>
            <Link href="/admin/issue-return/history" className="text-[#6338E8] font-semibold hover:underline">
              Full Audit Ledger &rarr;
            </Link>
          </div>
        </div>

        {/* Right: Single Focused Chart (Issue & Return Velocity Trends) */}
        <div className="lg:col-span-5 bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs flex flex-col justify-between">
          <div>
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-bold text-[#171B35] text-base leading-tight">
                  Velocity Trends
                </h2>
                <p className="text-xs text-[#737995] mt-0.5">
                  Equipment issued versus returned over time.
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

          <div className="pt-3 mt-2 border-t border-slate-100 flex items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="text-[#737995]">Compliance:</span>
              {currentConfig.compliance.onTimeCount + currentConfig.compliance.overdueCount === 0 ? (
                <span className="px-2.5 py-0.5 rounded-full bg-[#F5F6FC] text-[#737995] border border-[#E7E8F1] font-semibold">
                  Awaiting Loans
                </span>
              ) : (
                <span
                  className={`px-2.5 py-0.5 rounded-full font-semibold tabular-nums border ${
                    currentConfig.compliance.overdueCount > 0
                      ? 'bg-amber-50 text-amber-700 border-amber-200'
                      : 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  }`}
                >
                  {currentConfig.compliance.onTimePercent}% On-Time
                </span>
              )}
            </div>
            <Link href="/admin/issue-return/overdue" className="text-[#6338E8] font-semibold hover:underline shrink-0">
              Overdue Alerts &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
