'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { Booking, BookingStatus } from '@/types/booking';
import { Resource, ResourceCategory } from '@/types/resource';
import { RESOURCE_CATEGORIES, BOOKING_STATUSES } from '@/lib/constants';
import BookingStatusBadge from '@/components/bookings/booking-status';
import { ClockIcon, MapPinIcon } from '@/components/ui/icons';
import { getTodayIsoDate } from '@/lib/utils';

function formatLocalIsoDate(d: Date): string {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export default function AdminCalendarPage() {
  const [mounted, setMounted] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);

  // Views: Monthly, Weekly, Daily
  const [calendarView, setCalendarView] = useState<'month' | 'week' | 'day'>('month');
  const [selectedDate, setSelectedDate] = useState(() => getTodayIsoDate());
  const [todayIso, setTodayIso] = useState(() => getTodayIsoDate());

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'All'>('All');
  const [selectedResourceId, setSelectedResourceId] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<BookingStatus | 'All'>('All');
  const [monthPickerOpen, setMonthPickerOpen] = useState(false);

  // Modal Inspection & inline quick feedback
  const [inspectBooking, setInspectBooking] = useState<Booking | null>(null);
  const [actionToast, setActionToast] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    setTodayIso(getTodayIsoDate());
    setBookings(bookingStore.getAll());
    setResources(resourceStore.getAll());
    fetchBookingsFromApi();
    fetchResourcesFromApi();

    const unsubB = bookingStore.subscribe(() => setBookings(bookingStore.getAll()));
    const unsubR = resourceStore.subscribe(() => setResources(resourceStore.getAll()));
    return () => {
      unsubB();
      unsubR();
    };
  }, []);

  const showToast = (msg: string) => {
    setActionToast(msg);
    setTimeout(() => setActionToast(null), 3200);
  };

  const handleQuickApprove = (booking: Booking) => {
    const ok = bookingStore.approveBooking(booking.id, 'Approved from facility schedule calendar.');
    if (ok) {
      setInspectBooking((prev) => (prev && prev.id === booking.id ? { ...prev, status: 'Approved' } : prev));
      showToast(`Approved ${booking.bookingReference}`);
    }
  };

  const handleQuickDecline = (booking: Booking) => {
    bookingStore.rejectBooking(booking.id, 'Schedule conflict detected on facility calendar.');
    setInspectBooking((prev) => (prev && prev.id === booking.id ? { ...prev, status: 'Rejected' } : prev));
    showToast(`Declined ${booking.bookingReference}`);
  };

  const shiftDate = (direction: -1 | 1) => {
    const d = new Date(`${selectedDate}T00:00:00`);
    if (isNaN(d.getTime())) return;

    if (calendarView === 'month') {
      const targetDay = d.getDate();
      d.setDate(1);
      d.setMonth(d.getMonth() + direction);
      const maxDayInTarget = new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
      d.setDate(Math.min(targetDay, maxDayInTarget));
    } else if (calendarView === 'week') {
      d.setDate(d.getDate() + direction * 7);
    } else {
      d.setDate(d.getDate() + direction);
    }
    setSelectedDate(formatLocalIsoDate(d));
  };

  const handleToday = () => {
    const today = getTodayIsoDate();
    setTodayIso(today);
    setSelectedDate(today);
  };

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSelectedResourceId('All');
    setSelectedStatus('All');
  };

  const hasActiveFilters =
    selectedCategory !== 'All' || selectedResourceId !== 'All' || selectedStatus !== 'All';

  const categoryOptions = useMemo(
    () =>
      Array.from(
        new Set([...RESOURCE_CATEGORIES, ...resources.map((r) => r.category).filter(Boolean)])
      ),
    [resources]
  );

  // Filter Bookings
  const filteredBookings = useMemo(
    () =>
      bookings.filter((b) => {
        const matchesCat = selectedCategory === 'All' || b.category === selectedCategory;
        const matchesRes = selectedResourceId === 'All' || b.resourceId === selectedResourceId;
        const matchesStat = selectedStatus === 'All' || b.status === selectedStatus;
        return matchesCat && matchesRes && matchesStat;
      }),
    [bookings, selectedCategory, selectedResourceId, selectedStatus]
  );

  // Month View Geometry
  const selectedDateObj = new Date(`${selectedDate}T00:00:00`);
  const activeYear = !isNaN(selectedDateObj.getTime()) ? selectedDateObj.getFullYear() : new Date().getFullYear();
  const activeMonth = !isNaN(selectedDateObj.getTime()) ? selectedDateObj.getMonth() : new Date().getMonth();
  const activeMonthLabel = new Date(activeYear, activeMonth, 1).toLocaleDateString('en-US', {
    month: 'long',
    year: 'numeric',
  });
  const firstDayOfWeek = new Date(activeYear, activeMonth, 1).getDay();
  const totalDaysInMonth = new Date(activeYear, activeMonth + 1, 0).getDate();
  const prevMonthDaysCount = new Date(activeYear, activeMonth, 0).getDate();

  const leadingPrevMonthDays = Array.from({ length: firstDayOfWeek }, (_, idx) => ({
    dayNum: prevMonthDaysCount - firstDayOfWeek + 1 + idx,
    key: `prev-${idx}`,
  }));

  const daysInActiveMonth = Array.from({ length: totalDaysInMonth }, (_, i) => {
    const dayNum = i + 1;
    const dateStr = `${activeYear}-${String(activeMonth + 1).padStart(2, '0')}-${String(dayNum).padStart(2, '0')}`;
    const dayEvents = filteredBookings.filter((b) => b.date === dateStr);
    const hasConflict = dayEvents.some(
      (ev) =>
        (ev.status === 'Pending' || ev.status === 'Approved') &&
        bookingStore.getSchedulingConflicts(ev).exceedsCapacity
    );
    return { dayNum, dateStr, events: dayEvents, hasConflict };
  });

  const totalRenderedCells = leadingPrevMonthDays.length + daysInActiveMonth.length;
  const trailingNextDaysCount = (7 - (totalRenderedCells % 7)) % 7;
  const trailingNextMonthDays = Array.from({ length: trailingNextDaysCount }, (_, idx) => ({
    dayNum: idx + 1,
    key: `next-${idx}`,
  }));

  const getWeekDates = () => {
    const curr = new Date(`${selectedDate}T00:00:00`);
    const dayOfWeek = curr.getDay();
    const week = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(curr);
      d.setDate(curr.getDate() - dayOfWeek + i);
      const dateStr = formatLocalIsoDate(d);
      const dayEvents = filteredBookings.filter((b) => b.date === dateStr);
      const hasConflict = dayEvents.some(
        (ev) =>
          (ev.status === 'Pending' || ev.status === 'Approved') &&
          bookingStore.getSchedulingConflicts(ev).exceedsCapacity
      );
      week.push({
        dayName: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i],
        dayNum: d.getDate(),
        dateStr,
        events: dayEvents,
        hasConflict,
      });
    }
    return week;
  };

  const weekDays = getWeekDates();
  const dayEventsList = filteredBookings.filter((b) => b.date === selectedDate);
  const monthBookingsCount = daysInActiveMonth.reduce((acc, d) => acc + d.events.length, 0);
  const monthConflictCount = daysInActiveMonth.filter((d) => d.hasConflict).length;

  const formattedSelectedLabel = !isNaN(selectedDateObj.getTime())
    ? selectedDateObj.toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
        year: 'numeric',
      })
    : selectedDate;

  const getEventBadgeClass = (status: BookingStatus) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-800 border-emerald-200 font-semibold';
      case 'Pending':
        return 'bg-amber-50 text-amber-800 border-amber-200 font-semibold';
      case 'Rejected':
        return 'bg-rose-50 text-rose-700 border-rose-200 line-through opacity-75';
      case 'Cancelled':
        return 'bg-slate-100 text-slate-500 border-slate-200 line-through opacity-70';
      case 'Completed':
        return 'bg-blue-50 text-blue-800 border-blue-200 font-semibold';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  const getDayDotColor = (events: Booking[], isSelected: boolean, hasConflict: boolean) => {
    if (hasConflict) return 'bg-rose-500';
    if (isSelected) return 'bg-[#6338E8]';
    if (events.some((e) => e.status === 'Approved')) return 'bg-emerald-500';
    if (events.some((e) => e.status === 'Pending')) return 'bg-amber-500';
    if (events.some((e) => e.status === 'Completed')) return 'bg-blue-600';
    if (events.some((e) => e.status === 'Rejected')) return 'bg-rose-500';
    return 'bg-slate-400';
  };

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 bg-white rounded-2xl border border-[#E7E8F1]" />
        <div className="h-32 bg-white rounded-3xl border border-[#E7E8F1]" />
        <div className="h-96 bg-white rounded-3xl border border-[#E7E8F1]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10 antialiased text-[#171B35]">
      {actionToast && (
        <div className="fixed top-6 right-6 z-50 bg-[#171B35] text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 text-xs font-semibold flex items-center gap-2 animate-in fade-in">
          <svg className="w-4 h-4 text-emerald-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{actionToast}</span>
        </div>
      )}

      {/* 1. Campus Reservation Hero Banner (with generated campus illustration & purple wave swoosh) */}
      <div className="relative overflow-hidden rounded-2xl border border-[#E5E2FA] bg-[#ECE8FE] shadow-xs min-h-[126px] flex items-center">
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-y-0 right-0 w-[68%] bg-cover bg-right bg-no-repeat"
          style={{ backgroundImage: "url('/images/calendar-campus-banner.jpg')" }}
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#ECE8FE] via-[#EFEBFD]/94 to-transparent"
        />
        {/* Decorative Purple Wave Swoosh matching Banner Reference */}
        <svg
          aria-hidden="true"
          viewBox="0 0 280 140"
          fill="none"
          className="hidden sm:block absolute inset-y-0 left-[38%] h-full w-48 pointer-events-none"
          preserveAspectRatio="none"
        >
          <path
            d="M40 140 C 75 85, 110 25, 185 0 L 210 0 C 135 30, 108 90, 82 140 Z"
            fill="#A78BFA"
            opacity="0.28"
          />
          <path
            d="M20 140 C 55 110, 85 115, 112 140 Z"
            fill="#6338E8"
            opacity="0.85"
          />
        </svg>

        <div className="relative z-10 px-6 py-6 sm:px-7 sm:py-7 max-w-xl">
          <span className="inline-block text-[11px] font-semibold text-[#5B32E8] bg-[#E3DCFE]/95 px-3 py-0.5 rounded-full">
            Schedule &bull; Book &bull; Manage
          </span>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#171B35] tracking-tight mt-2 leading-tight">
            Campus Reservation Calendar
          </h1>
          <p className="text-xs sm:text-sm text-[#5A607F] mt-1">
            Check availability and book your preferred resources easily.
          </p>
        </div>
      </div>

      {/* 2. View Switcher Pills & Month Stepper Row */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {(['month', 'week', 'day'] as const).map((view) => {
            const active = calendarView === view;
            return (
              <button
                key={view}
                type="button"
                onClick={() => setCalendarView(view)}
                className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-semibold capitalize transition cursor-pointer ${
                  active
                    ? 'bg-[#6338E8] text-white shadow-md shadow-[#6338E8]/25'
                    : 'bg-white text-[#171B35] border border-[#E7E8F1] hover:border-[#6338E8]/40 hover:bg-[#FAFBFD]'
                }`}
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                </svg>
                <span>{view} View</span>
              </button>
            );
          })}

          <Link
            href="/admin/bookings"
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white hover:bg-[#FAFBFD] border border-[#E7E8F1] hover:border-[#6338E8]/40 text-xs font-semibold text-[#171B35] transition"
          >
            <svg className="w-3.5 h-3.5 text-[#5A607F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            <span>Bookings Queue &rarr;</span>
          </Link>
        </div>

        {/* Right: Month Pill Selector + Today + < > Arrows */}
        <div className="flex items-center gap-2 relative">
          <button
            type="button"
            onClick={handleToday}
            className={`px-3 py-2 rounded-full text-xs font-semibold border transition cursor-pointer ${
              selectedDate === todayIso
                ? 'bg-[#EDE9FE] text-[#6338E8] border-[#DDD6FE]'
                : 'bg-white text-[#5A607F] border-[#E7E8F1] hover:border-[#6338E8]/40 hover:text-[#171B35]'
            }`}
          >
            Today
          </button>

          <button
            type="button"
            onClick={() => setMonthPickerOpen((prev) => !prev)}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-[#E7E8F1] hover:border-[#6338E8]/40 text-xs font-semibold text-[#171B35] shadow-2xs transition cursor-pointer"
          >
            <svg className="w-3.5 h-3.5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <span>{activeMonthLabel}</span>
            <svg className="w-3.5 h-3.5 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </button>

          {monthPickerOpen && (
            <div className="absolute right-0 top-11 z-30 bg-white border border-[#E7E8F1] rounded-2xl shadow-xl p-3 flex items-center gap-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  if (e.target.value) {
                    setSelectedDate(e.target.value);
                    setMonthPickerOpen(false);
                  }
                }}
                className="px-3 py-1.5 border border-[#E7E8F1] rounded-xl text-xs font-semibold text-[#171B35] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20"
              />
            </div>
          )}

          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              aria-label="Previous period"
              className="w-8 h-8 rounded-full bg-white border border-[#E7E8F1] hover:border-[#6338E8]/40 hover:bg-[#FAFBFD] text-[#5A607F] flex items-center justify-center transition cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
              </svg>
            </button>
            <button
              type="button"
              onClick={() => shiftDate(1)}
              aria-label="Next period"
              className="w-8 h-8 rounded-full bg-white border border-[#E7E8F1] hover:border-[#6338E8]/40 hover:bg-[#FAFBFD] text-[#5A607F] flex items-center justify-center transition cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* 3. Filter Strip Card */}
      <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-3.5 items-end text-xs">
          <div className="md:col-span-3">
            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A607F] mb-1.5">
              <svg className="w-3.5 h-3.5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
              </svg>
              <span>Filter Category</span>
            </label>
            <div className="relative">
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value as ResourceCategory | 'All')}
                className="w-full pl-3.5 pr-9 py-2.5 border border-[#E7E8F1] rounded-xl font-semibold text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] appearance-none cursor-pointer"
              >
                <option value="All">All Categories</option>
                {categoryOptions.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
              <svg className="w-3.5 h-3.5 text-[#737995] absolute right-3 top-3 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          <div className="md:col-span-3">
            <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A607F] mb-1.5">
              <svg className="w-3.5 h-3.5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <span>Filter Resource</span>
            </label>
            <div className="relative">
              <select
                value={selectedResourceId}
                onChange={(e) => setSelectedResourceId(e.target.value)}
                className="w-full pl-3.5 pr-9 py-2.5 border border-[#E7E8F1] rounded-xl font-semibold text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] appearance-none cursor-pointer"
              >
                <option value="All">All Resources</option>
                {resources.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>
              <svg className="w-3.5 h-3.5 text-[#737995] absolute right-3 top-3 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          <div className="md:col-span-4">
            <div className="flex items-center justify-between mb-1.5">
              <label className="flex items-center gap-1.5 text-[11px] font-semibold text-[#5A607F]">
                <svg className="w-3.5 h-3.5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
                </svg>
                <span>Filter Status</span>
              </label>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[11px] font-semibold text-[#6338E8] hover:underline cursor-pointer"
                >
                  Reset Filters
                </button>
              )}
            </div>
            <div className="relative">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value as BookingStatus | 'All')}
                className="w-full pl-3.5 pr-9 py-2.5 border border-[#E7E8F1] rounded-xl font-semibold text-[#171B35] bg-[#FAFBFD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] appearance-none cursor-pointer"
              >
                <option value="All">All Statuses</option>
                {BOOKING_STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <svg className="w-3.5 h-3.5 text-[#737995] absolute right-3 top-3 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          <div className="md:col-span-2 flex justify-end">
            <button
              type="button"
              onClick={() => {
                fetchBookingsFromApi();
                showToast(hasActiveFilters ? 'Calendar filters updated.' : 'Showing all campus bookings.');
              }}
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-gradient-to-r from-[#6338E8] to-[#7C4DFF] hover:from-[#5228D0] hover:to-[#6338E8] text-white text-xs font-semibold shadow-sm shadow-[#6338E8]/25 transition cursor-pointer"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
              </svg>
              <span>Apply Filters</span>
            </button>
          </div>
        </div>
      </div>

      {/* VIEW 1: MONTH VIEW */}
      {calendarView === 'month' && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl border border-[#E7E8F1] shadow-2xs p-5 sm:p-6 space-y-4">
            {/* Calendar Header + Inline Status Legend */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h2 className="text-base sm:text-lg font-bold text-[#171B35] leading-tight">{activeMonthLabel}</h2>
                    {monthConflictCount > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[10px] font-semibold tabular-nums">
                        {monthConflictCount} conflict day(s)
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-[#737995] mt-0.5">
                    Select a date to view available bookings &bull; {monthBookingsCount} total this month
                  </p>
                </div>
              </div>

              {/* Status Color Legend */}
              <div className="flex flex-wrap items-center gap-3.5 text-xs font-medium text-[#5A607F]">
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" /> Approved
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-amber-500" /> Pending
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-blue-600" /> Completed
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-rose-500" /> Rejected
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-slate-400" /> Cancelled
                </span>
              </div>
            </div>

            <div className="overflow-x-auto pb-1">
              <div className="min-w-[680px]">
                <div className="grid grid-cols-7 gap-2 text-center font-semibold text-[11px] text-[#737995] uppercase tracking-wider mb-2.5">
                  <span>Sun</span>
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {/* Leading previous month muted cells */}
                  {leadingPrevMonthDays.map((prevDay) => (
                    <div
                      key={prevDay.key}
                      className="min-h-24 p-3 rounded-2xl bg-[#F8F9FD] border border-[#EFF0F7] text-xs font-medium text-[#94A3B8]"
                    >
                      {prevDay.dayNum}
                    </div>
                  ))}

                  {/* Current month active day cells */}
                  {daysInActiveMonth.map((d) => {
                    const isSelected = selectedDate === d.dateStr;
                    const isToday = todayIso === d.dateStr;
                    const dotColor = getDayDotColor(d.events, isSelected, d.hasConflict);

                    return (
                      <div
                        key={d.dateStr}
                        onClick={() => setSelectedDate(d.dateStr)}
                        className={`min-h-24 p-3 rounded-2xl border text-left flex flex-col justify-between transition cursor-pointer ${
                          d.hasConflict
                            ? 'border-rose-300 bg-rose-50/35 ring-1 ring-rose-300/40'
                            : isSelected
                            ? 'border-[#A78BFA] bg-[#F5F3FF] ring-1 ring-[#6338E8]/20 shadow-xs'
                            : 'border-[#EFF0F7] hover:border-[#6338E8]/35 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-xs font-semibold tabular-nums w-6 h-6 rounded-full flex items-center justify-center ${
                              isSelected
                                ? 'bg-[#6338E8] text-white shadow-xs'
                                : isToday
                                ? 'bg-[#EDE9FE] text-[#6338E8]'
                                : 'text-[#171B35]'
                            }`}
                          >
                            {d.dayNum}
                          </span>
                          {d.hasConflict && (
                            <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-bold uppercase">
                              Conflict
                            </span>
                          )}
                        </div>

                        {d.events.length > 0 && (
                          <div className="mt-2 space-y-1">
                            <div className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-[#171B35] tabular-nums">
                              <span className={`w-2 h-2 rounded-full shrink-0 ${dotColor}`} />
                              <span>
                                {d.events.length} {d.events.length === 1 ? 'Booking' : 'Bookings'}
                              </span>
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })}

                  {/* Trailing next month muted cells */}
                  {trailingNextMonthDays.map((nextDay) => (
                    <div
                      key={nextDay.key}
                      className="min-h-24 p-3 rounded-2xl bg-[#F8F9FD] border border-[#EFF0F7] text-xs font-medium text-[#94A3B8]"
                    >
                      {nextDay.dayNum}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Selected Day Agenda Drawer Card */}
          <div className="bg-white rounded-3xl border border-[#E7E8F1] shadow-2xs p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#6338E8]">
                  Selected Date Agenda
                </span>
                <h3 className="text-base font-bold text-[#171B35]">{formattedSelectedLabel}</h3>
              </div>
              <button
                type="button"
                onClick={() => setCalendarView('day')}
                className="text-xs font-semibold text-[#6338E8] hover:underline cursor-pointer"
              >
                Expand Day Timeline &rarr;
              </button>
            </div>

            {dayEventsList.length === 0 ? (
              <div className="py-6 text-center text-xs text-[#737995]">
                No reservations scheduled for {formattedSelectedLabel}.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {dayEventsList.map((ev) => (
                  <button
                    key={ev.id}
                    type="button"
                    onClick={() => setInspectBooking(ev)}
                    className="text-left p-3.5 rounded-2xl bg-[#F5F6FC]/70 hover:bg-[#EDE9FE]/40 border border-[#E7E8F1] hover:border-[#6338E8]/40 transition flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-mono text-[11px] font-bold text-[#6338E8]">
                          {ev.bookingReference}
                        </span>
                        <BookingStatusBadge status={ev.status} />
                      </div>
                      <p className="font-bold text-xs text-[#171B35] truncate mt-1">
                        {ev.resourceName}
                      </p>
                      <p className="text-[11px] text-[#737995] truncate">
                        {ev.userName} &middot; {ev.startTime} - {ev.endTime} &middot; Qty {ev.quantity}
                      </p>
                    </div>
                    <span className="text-xs font-semibold text-[#6338E8] shrink-0">&rarr;</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* VIEW 2: WEEK VIEW */}
      {calendarView === 'week' && (
        <div className="bg-white rounded-3xl border border-[#E7E8F1] shadow-2xs p-5 sm:p-6 overflow-x-auto">
          <div className="grid grid-cols-7 gap-3 min-w-[760px]">
            {weekDays.map((w) => {
              const isSelected = selectedDate === w.dateStr;
              const isToday = todayIso === w.dateStr;

              return (
                <div
                  key={w.dateStr}
                  onClick={() => setSelectedDate(w.dateStr)}
                  className={`min-h-[400px] p-3 rounded-2xl border flex flex-col justify-between cursor-pointer transition ${
                    w.hasConflict
                      ? 'border-rose-300 bg-rose-50/25'
                      : isSelected
                      ? 'border-[#6338E8] bg-[#EDE9FE]/25 ring-2 ring-[#6338E8]/15'
                      : 'border-[#E7E8F1] hover:border-[#6338E8]/40 bg-white'
                  }`}
                >
                  <div className="border-b border-slate-100 pb-2 text-center">
                    <p className="text-[11px] font-bold uppercase text-[#737995]">{w.dayName}</p>
                    <p
                      className={`text-lg font-mono font-bold mt-0.5 inline-flex items-center justify-center w-8 h-8 rounded-xl ${
                        isSelected
                          ? 'bg-[#6338E8] text-white'
                          : isToday
                          ? 'bg-[#EDE9FE] text-[#6338E8]'
                          : 'text-[#171B35]'
                      }`}
                    >
                      {w.dayNum}
                    </p>
                    {w.hasConflict && (
                      <span className="block mt-1 text-[9px] font-bold uppercase text-rose-600">
                        Conflict
                      </span>
                    )}
                  </div>

                  <div className="flex-1 space-y-2 py-2 overflow-y-auto">
                    {w.events.length === 0 ? (
                      <p className="text-[11px] text-[#94A3B8] text-center py-8">No bookings</p>
                    ) : (
                      w.events.map((ev) => (
                        <div
                          key={ev.id}
                          onClick={(e) => {
                            e.stopPropagation();
                            setInspectBooking(ev);
                          }}
                          className={`p-2 rounded-xl border text-[11px] space-y-0.5 hover:shadow-xs transition ${getEventBadgeClass(
                            ev.status
                          )}`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className="font-mono text-[9px] font-bold">{ev.startTime}</span>
                            <span className="text-[9px] font-semibold">Qty {ev.quantity}</span>
                          </div>
                          <p className="font-bold truncate">{ev.resourceName}</p>
                          <p className="text-[10px] opacity-80 truncate">{ev.userName}</p>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 3: DAY VIEW */}
      {calendarView === 'day' && (
        <div className="bg-white rounded-3xl border border-[#E7E8F1] shadow-2xs p-5 sm:p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3.5">
            <div>
              <h3 className="font-bold text-[#171B35] text-base sm:text-lg">
                Schedule for {formattedSelectedLabel}
              </h3>
              <p className="text-xs text-[#737995] tabular-nums">
                {dayEventsList.length} reservation(s) scheduled throughout the day
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {dayEventsList.length === 0 ? (
              <div className="py-12 text-center space-y-2">
                <div className="w-11 h-11 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] text-[#6338E8] flex items-center justify-center mx-auto">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <p className="text-xs font-semibold text-[#171B35]">No Bookings on {formattedSelectedLabel}</p>
                <p className="text-[11px] text-[#737995]">Use Prev / Next or pick another date to inspect facility traffic.</p>
              </div>
            ) : (
              dayEventsList.map((ev) => {
                const conflict =
                  (ev.status === 'Pending' || ev.status === 'Approved') &&
                  bookingStore.getSchedulingConflicts(ev).exceedsCapacity;
                return (
                  <div
                    key={ev.id}
                    onClick={() => setInspectBooking(ev)}
                    className={`p-4 rounded-2xl border transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs ${
                      conflict
                        ? 'border-rose-300 bg-rose-50/25 hover:bg-rose-50/40'
                        : 'border-[#E7E8F1] hover:border-[#6338E8]/40 hover:bg-[#F5F6FC]/60'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-mono font-bold text-[#6338E8] bg-[#EDE9FE] px-2.5 py-0.5 rounded-lg">
                          {ev.bookingReference}
                        </span>
                        <BookingStatusBadge status={ev.status} />
                        {conflict && (
                          <span className="px-2 py-0.5 rounded-full bg-rose-100 text-rose-700 font-bold text-[10px]">
                            Capacity Conflict
                          </span>
                        )}
                        <span className="text-[#737995]">&bull; {ev.category}</span>
                      </div>

                      <h4 className="font-bold text-[#171B35] text-sm">{ev.resourceName}</h4>

                      <div className="flex flex-wrap items-center gap-3 text-[#737995]">
                        <span className="font-semibold text-[#171B35]">
                          {ev.userName} ({ev.department})
                        </span>
                        <span>&bull;</span>
                        <span className="flex items-center gap-1">
                          <ClockIcon size={12} className="text-[#6338E8]" />
                          <span>
                            {ev.startTime} - {ev.endTime}
                          </span>
                        </span>
                        <span>&bull;</span>
                        <span className="font-semibold text-[#171B35] tabular-nums">Quantity: {ev.quantity}</span>
                      </div>

                      <p className="text-[#5A607F] italic bg-[#F5F6FC] p-2.5 rounded-xl border border-[#E7E8F1] max-w-xl">
                        &quot;{ev.purpose}&quot;
                      </p>
                    </div>

                    <span className="text-[#6338E8] font-semibold hover:underline shrink-0">
                      Inspect Record &rarr;
                    </span>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* Booking Event Modal Drawer */}
      {inspectBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#171A35]/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#E7E8F1] space-y-4 animate-in zoom-in-95 duration-150 text-xs">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="font-mono font-bold text-[#6338E8] bg-[#EDE9FE] px-2.5 py-0.5 rounded-lg">
                  {inspectBooking.bookingReference}
                </span>
                <h3 className="text-base font-bold text-[#171B35] mt-1.5">
                  {inspectBooking.resourceName}
                </h3>
                <p className="text-[#737995] flex items-center gap-1 mt-0.5">
                  <MapPinIcon size={12} className="text-[#6338E8]" />
                  <span>{inspectBooking.location}</span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInspectBooking(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-xl border border-[#E7E8F1] text-[#737995] hover:text-[#171B35] hover:bg-[#F5F6FC] flex items-center justify-center cursor-pointer transition"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3.5 bg-[#F5F6FC] rounded-2xl border border-[#E7E8F1]">
              <div>
                <span className="text-[#737995] block text-[10px] uppercase font-bold">Borrower</span>
                <span className="font-bold text-[#171B35]">{inspectBooking.userName}</span>
                <p className="text-[11px] text-[#737995]">{inspectBooking.department}</p>
              </div>
              <div>
                <span className="text-[#737995] block text-[10px] uppercase font-bold">Status &amp; Qty</span>
                <span className="font-bold text-[#171B35] tabular-nums">{inspectBooking.quantity} Unit(s)</span>
                <div className="mt-1">
                  <BookingStatusBadge status={inspectBooking.status} />
                </div>
              </div>
            </div>

            <div className="p-3.5 bg-[#F5F6FC] rounded-2xl border border-[#E7E8F1] space-y-1">
              <span className="text-[#737995] block text-[10px] uppercase font-bold">Scheduled Window</span>
              <p className="font-bold text-[#171B35] font-mono">
                {inspectBooking.date} &bull; {inspectBooking.startTime} &ndash; {inspectBooking.endTime}
              </p>
            </div>

            <div>
              <span className="text-[#737995] block text-[10px] uppercase font-bold mb-1">Stated Purpose</span>
              <p className="p-3 bg-[#F5F6FC] rounded-xl border border-[#E7E8F1] text-[#4A5068] leading-relaxed font-medium">
                {inspectBooking.purpose}
              </p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t border-slate-100">
              {inspectBooking.status === 'Pending' ? (
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleQuickApprove(inspectBooking)}
                    className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-semibold rounded-xl transition cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    onClick={() => handleQuickDecline(inspectBooking)}
                    className="px-3.5 py-2 border border-rose-200 text-rose-600 hover:bg-rose-50 font-semibold rounded-xl transition cursor-pointer"
                  >
                    Decline
                  </button>
                </div>
              ) : (
                <span />
              )}

              <Link
                href={`/admin/bookings/${inspectBooking.id}`}
                className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D0] text-white font-semibold rounded-xl shadow-xs transition"
              >
                Open Full Record &rarr;
              </Link>
            </div>
          </div>
        </div>
      )}
      {/* Floating Quick Booking Action Button */}
      <Link
        href="/admin/bookings"
        title="Manage & Create Bookings"
        className="fixed bottom-6 right-6 z-30 w-12 h-12 rounded-full bg-gradient-to-br from-[#7C4DFF] to-[#5B32E8] hover:from-[#6338E8] hover:to-[#4C24D0] text-white shadow-lg shadow-[#6338E8]/35 flex items-center justify-center transition hover:scale-105"
      >
        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 13v4m-2-2h4" />
        </svg>
      </Link>
    </div>
  );
}
