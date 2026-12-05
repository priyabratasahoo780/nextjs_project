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

      {/* Top Banner & View Switcher */}
      <div className="bg-white/90 backdrop-blur-xs rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#6338E8] bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
            Schedule &amp; Conflict Matrix
          </span>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#171B35] tracking-tight mt-1.5">
            Campus Reservation Calendar
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] mt-0.5">
            Inspect month, week, and day equipment timelines, capacity conflicts, and approvals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3 self-start lg:self-center">
          <div className="bg-[#F5F6FC] p-1 rounded-2xl border border-[#E7E8F1] flex items-center gap-1">
            {(['month', 'week', 'day'] as const).map((view) => (
              <button
                key={view}
                type="button"
                onClick={() => setCalendarView(view)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold capitalize transition cursor-pointer ${
                  calendarView === view
                    ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/25'
                    : 'text-[#737995] hover:text-[#171B35]'
                }`}
              >
                {view} View
              </button>
            ))}
          </div>

          <Link
            href="/admin/bookings"
            className="px-3.5 py-2 bg-white hover:bg-[#F5F6FC] border border-[#E7E8F1] hover:border-[#6338E8]/40 rounded-xl text-xs font-semibold text-[#171B35] transition"
          >
            Bookings Queue &rarr;
          </Link>
        </div>
      </div>

      {/* Navigation + Legend + Filters Card */}
      <div className="bg-white p-5 rounded-3xl border border-[#E7E8F1] shadow-2xs space-y-4">
        <div className="flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => shiftDate(-1)}
              className="px-3 py-2 border border-[#E7E8F1] hover:border-[#6338E8]/40 hover:bg-[#F5F6FC] rounded-xl text-xs font-semibold text-[#171B35] transition cursor-pointer"
            >
              &larr; Prev
            </button>
            <button
              type="button"
              onClick={handleToday}
              className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer ${
                selectedDate === todayIso
                  ? 'bg-[#EDE9FE] text-[#6338E8] border border-[#DDD6FE]'
                  : 'bg-[#F5F6FC] hover:bg-[#EDE9FE]/60 text-[#171B35] border border-[#E7E8F1]'
              }`}
            >
              Today
            </button>
            <button
              type="button"
              onClick={() => shiftDate(1)}
              className="px-3 py-2 border border-[#E7E8F1] hover:border-[#6338E8]/40 hover:bg-[#F5F6FC] rounded-xl text-xs font-semibold text-[#171B35] transition cursor-pointer"
            >
              Next &rarr;
            </button>

            <div className="ml-0 sm:ml-1">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => e.target.value && setSelectedDate(e.target.value)}
                className="px-3.5 py-2 border border-[#E7E8F1] rounded-xl text-xs font-mono font-semibold text-[#171B35] bg-[#F5F6FC]/60 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
              />
            </div>
          </div>

          {/* Status Color Legend */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[#5A607F]">
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Approved
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Pending
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Completed
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Rejected
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Cancelled
            </span>
          </div>
        </div>

        {/* Category, Resource, and Status Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3.5 border-t border-slate-100 text-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#737995] mb-1.5">
              Filter Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as ResourceCategory | 'All')}
              className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl font-semibold text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
            >
              <option value="All">All Categories</option>
              {categoryOptions.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-[#737995] mb-1.5">
              Filter Individual Resource
            </label>
            <select
              value={selectedResourceId}
              onChange={(e) => setSelectedResourceId(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl font-semibold text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
            >
              <option value="All">All Resources</option>
              {resources.map((r) => (
                <option key={r.id} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-[10px] font-bold uppercase tracking-wider text-[#737995]">
                Filter Booking Status
              </label>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={handleResetFilters}
                  className="text-[10px] font-semibold text-[#6338E8] hover:underline cursor-pointer"
                >
                  Clear filters
                </button>
              )}
            </div>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as BookingStatus | 'All')}
              className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl font-semibold text-[#171B35] bg-[#F5F6FC]/50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
            >
              <option value="All">All Statuses</option>
              {BOOKING_STATUSES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* VIEW 1: MONTH VIEW */}
      {calendarView === 'month' && (
        <div className="space-y-5">
          <div className="bg-white rounded-3xl border border-[#E7E8F1] shadow-2xs p-5 sm:p-6 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-slate-100">
              <div className="flex items-center gap-2.5">
                <h2 className="text-base sm:text-lg font-bold text-[#171B35]">{activeMonthLabel}</h2>
                {monthConflictCount > 0 && (
                  <span className="px-2.5 py-0.5 rounded-full bg-rose-50 border border-rose-200 text-rose-700 text-[11px] font-semibold tabular-nums">
                    {monthConflictCount} conflict day(s)
                  </span>
                )}
              </div>
              <span className="text-xs font-semibold text-[#737995] tabular-nums">
                {monthBookingsCount} booking(s) this month
              </span>
            </div>

            <div className="overflow-x-auto pb-1">
              <div className="min-w-[680px]">
                <div className="grid grid-cols-7 gap-2 text-center font-bold text-[11px] text-[#737995] uppercase tracking-wider mb-2">
                  <span>Sun</span>
                  <span>Mon</span>
                  <span>Tue</span>
                  <span>Wed</span>
                  <span>Thu</span>
                  <span>Fri</span>
                  <span>Sat</span>
                </div>

                <div className="grid grid-cols-7 gap-2">
                  {Array.from({ length: firstDayOfWeek }).map((_, emptyIdx) => (
                    <div
                      key={`empty-${emptyIdx}`}
                      className="min-h-28 p-2 rounded-2xl bg-[#F5F6FC]/50 border border-dashed border-[#E7E8F1]"
                    />
                  ))}

                  {daysInActiveMonth.map((d) => {
                    const isSelected = selectedDate === d.dateStr;
                    const isToday = todayIso === d.dateStr;

                    return (
                      <div
                        key={d.dateStr}
                        onClick={() => setSelectedDate(d.dateStr)}
                        className={`min-h-28 p-2.5 rounded-2xl border text-left flex flex-col justify-between transition cursor-pointer ${
                          d.hasConflict
                            ? 'border-rose-300 bg-rose-50/35 ring-1 ring-rose-300/40'
                            : isSelected
                            ? 'border-[#6338E8] bg-[#EDE9FE]/35 ring-2 ring-[#6338E8]/15'
                            : 'border-[#E7E8F1] hover:border-[#6338E8]/40 bg-white'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span
                            className={`text-xs font-mono font-bold w-6 h-6 rounded-lg flex items-center justify-center ${
                              isSelected
                                ? 'bg-[#6338E8] text-white'
                                : isToday
                                ? 'bg-[#EDE9FE] text-[#6338E8]'
                                : 'text-[#171B35]'
                            }`}
                          >
                            {d.dayNum}
                          </span>
                          <div className="flex items-center gap-1">
                            {d.hasConflict && (
                              <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-bold uppercase">
                                Conflict
                              </span>
                            )}
                            {d.events.length > 0 && (
                              <span className="text-[10px] font-semibold text-[#737995] tabular-nums">
                                {d.events.length}
                              </span>
                            )}
                          </div>
                        </div>

                        <div className="space-y-1 mt-1.5 overflow-y-auto max-h-20">
                          {d.events.map((ev) => (
                            <button
                              key={ev.id}
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setInspectBooking(ev);
                              }}
                              className={`w-full text-left px-1.5 py-1 rounded-lg border text-[10px] truncate block transition cursor-pointer ${getEventBadgeClass(
                                ev.status
                              )}`}
                            >
                              {ev.startTime} &middot; {ev.resourceName}
                            </button>
                          ))}
                        </div>
                      </div>
                    );
                  })}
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
    </div>
  );
}
