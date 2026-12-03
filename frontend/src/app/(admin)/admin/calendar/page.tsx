'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { bookingStore } from '@/store/booking-store';
import { resourceStore } from '@/store/resource-store';
import { Booking, BookingStatus } from '@/types/booking';
import { Resource, ResourceCategory } from '@/types/resource';
import { RESOURCE_CATEGORIES, BOOKING_STATUSES } from '@/lib/constants';
import BookingStatusBadge from '@/components/bookings/booking-status';
import { CalendarIcon, ClockIcon, MapPinIcon } from '@/components/ui/icons';
import { getTodayIsoDate } from '@/lib/utils';

export default function AdminCalendarPage() {
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());
  const [resources, setResources] = useState<Resource[]>(() => resourceStore.getAll());

  // Views: Monthly, Weekly, Daily
  const [calendarView, setCalendarView] = useState<'month' | 'week' | 'day'>('month');
  const [selectedDate, setSelectedDate] = useState(() => getTodayIsoDate());

  // Filters
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'All'>('All');
  const [selectedResourceId, setSelectedResourceId] = useState<string>('All');
  const [selectedStatus, setSelectedStatus] = useState<BookingStatus | 'All'>('All');

  // Modal Inspection
  const [inspectBooking, setInspectBooking] = useState<Booking | null>(null);

  useEffect(() => {
    const unsubB = bookingStore.subscribe(() => setBookings(bookingStore.getAll()));
    const unsubR = resourceStore.subscribe(() => setResources(resourceStore.getAll()));
    return () => {
      unsubB();
      unsubR();
    };
  }, []);

  const handlePrev = () => {
    const d = new Date(`${selectedDate}T00:00:00`);
    if (calendarView === 'month') {
      d.setMonth(d.getMonth() - 1);
    } else if (calendarView === 'week') {
      d.setDate(d.getDate() - 7);
    } else {
      d.setDate(d.getDate() - 1);
    }
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleNext = () => {
    const d = new Date(`${selectedDate}T00:00:00`);
    if (calendarView === 'month') {
      d.setMonth(d.getMonth() + 1);
    } else if (calendarView === 'week') {
      d.setDate(d.getDate() + 7);
    } else {
      d.setDate(d.getDate() + 1);
    }
    setSelectedDate(d.toISOString().split('T')[0]);
  };

  const handleToday = () => {
    setSelectedDate(getTodayIsoDate());
  };

  // Filter Bookings
  const filteredBookings = bookings.filter((b) => {
    const matchesCat = selectedCategory === 'All' || b.category === selectedCategory;
    const matchesRes = selectedResourceId === 'All' || b.resourceId === selectedResourceId;
    const matchesStat = selectedStatus === 'All' || b.status === selectedStatus;
    return matchesCat && matchesRes && matchesStat;
  });

  // Dynamic calendar month days for whatever month/year selectedDate is in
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
      (ev) => (ev.status === 'Pending' || ev.status === 'Approved') && bookingStore.getSchedulingConflicts(ev).exceedsCapacity
    );
    return { dayNum, dateStr, events: dayEvents, hasConflict };
  });

  const getWeekDates = () => {
    const curr = new Date(selectedDate);
    const dayOfWeek = curr.getDay(); // 0 for Sunday
    const week = [];
    for (let i = 0; i < 7; i++) {
      const d = new Date(curr);
      d.setDate(curr.getDate() - dayOfWeek + i);
      const dateStr = d.toISOString().split('T')[0];
      const dayEvents = filteredBookings.filter((b) => b.date === dateStr);
      week.push({
        dayName: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][i],
        dayNum: d.getDate(),
        dateStr,
        events: dayEvents,
      });
    }
    return week;
  };

  const weekDays = getWeekDates();
  const dayEventsList = filteredBookings.filter((b) => b.date === selectedDate);

  const getEventBadgeClass = (status: BookingStatus) => {
    switch (status) {
      case 'Approved':
        return 'bg-emerald-50 text-emerald-800 border-emerald-300 font-bold';
      case 'Pending':
        return 'bg-amber-50 text-amber-800 border-amber-300 font-bold';
      case 'Rejected':
        return 'bg-rose-50 text-rose-800 border-rose-300 line-through opacity-75';
      case 'Cancelled':
        return 'bg-slate-100 text-slate-500 border-slate-300 line-through opacity-70';
      case 'Completed':
        return 'bg-blue-50 text-blue-800 border-blue-300 font-semibold';
      default:
        return 'bg-slate-50 text-slate-700 border-slate-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Campus Reservation Calendar
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Visual month, week, and day schedule contention matrix across all campus facilities.
          </p>
        </div>

        <div className="bg-white p-1 rounded-2xl border border-slate-200/90 shadow-2xs flex items-center gap-1 self-start sm:self-auto">
          {(['month', 'week', 'day'] as const).map((view) => (
            <button
              key={view}
              type="button"
              onClick={() => setCalendarView(view)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold capitalize transition cursor-pointer ${
                calendarView === view
                  ? 'bg-gradient-to-r from-[#6338E8] to-[#8B5CF6] text-white shadow-2xs'
                  : 'text-[#737995] hover:text-[#171B35] hover:bg-[#F5F6FC]'
              }`}
            >
              {view} View
            </button>
          ))}
        </div>
      </div>

      <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
        {/* Date Navigator */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrev}
              className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition"
            >
              &larr; Prev
            </button>
            <button
              type="button"
              onClick={handleToday}
              className="px-3.5 py-1.5 bg-slate-100 hover:bg-slate-200 rounded-xl text-xs font-bold text-slate-800 transition"
            >
              Today
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="px-3 py-1.5 border border-slate-200 hover:bg-slate-50 rounded-xl text-xs font-bold text-slate-700 transition"
            >
              Next &rarr;
            </button>

            <div className="relative ml-2">
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                className="px-3 py-1.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 bg-white"
              />
            </div>
          </div>

          {/* Status Color Legend */}
          <div className="flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Approved
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500" /> Pending
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-blue-600" /> Completed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> Rejected
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-2.5 h-2.5 rounded-full bg-slate-400" /> Cancelled
            </span>
          </div>
        </div>

        {/* Category, Resource, and Status Filters */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3 border-t border-slate-100 text-xs">
          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Filter Category
            </label>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value as ResourceCategory | 'All')}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="All">All Categories</option>
              {RESOURCE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Filter Individual Resource
            </label>
            <select
              value={selectedResourceId}
              onChange={(e) => setSelectedResourceId(e.target.value)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
            <label className="block text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-1">
              Filter Booking Status
            </label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as BookingStatus | 'All')}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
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
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 space-y-3">
          <div className="flex items-center justify-between pb-2 border-b border-slate-100">
            <h2 className="text-base font-extrabold text-[#171B35]">{activeMonthLabel}</h2>
            <span className="text-xs font-semibold text-[#737995]">
              {daysInActiveMonth.reduce((acc, d) => acc + d.events.length, 0)} booking(s) this month
            </span>
          </div>

          <div className="grid grid-cols-7 gap-1 text-center font-bold text-xs text-slate-400 uppercase tracking-wider mb-2">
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
              <div key={`empty-${emptyIdx}`} className="min-h-28 p-2 rounded-2xl bg-slate-50/40 border border-dashed border-slate-100" />
            ))}

            {daysInActiveMonth.map((d) => {
              const isSelected = selectedDate === d.dateStr;

              return (
                <div
                  key={d.dateStr}
                  onClick={() => setSelectedDate(d.dateStr)}
                  className={`min-h-28 p-2 rounded-2xl border text-left flex flex-col justify-between transition cursor-pointer ${
                    d.hasConflict
                      ? 'border-rose-300 bg-rose-50/30 ring-1 ring-rose-300/40'
                      : isSelected
                      ? 'border-blue-600 bg-blue-50/40 ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className={`text-xs font-black ${
                        isSelected ? 'text-blue-700' : 'text-slate-800'
                      }`}
                    >
                      {d.dayNum}
                    </span>
                    <div className="flex items-center gap-1">
                      {d.hasConflict && (
                        <span className="px-1.5 py-0.5 rounded bg-rose-100 text-rose-700 text-[9px] font-black uppercase">
                          Conflict
                        </span>
                      )}
                      {d.events.length > 0 && (
                        <span className="text-[10px] font-bold text-slate-400">
                          {d.events.length} slot{d.events.length > 1 ? 's' : ''}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="space-y-1 mt-1 overflow-y-auto max-h-20">
                    {d.events.map((ev) => (
                      <button
                        key={ev.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setInspectBooking(ev);
                        }}
                        className={`w-full text-left p-1 rounded border text-[10px] truncate block transition ${getEventBadgeClass(
                          ev.status
                        )}`}
                      >
                        {ev.startTime} - {ev.resourceName}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* VIEW 2: WEEK VIEW */}
      {calendarView === 'week' && (
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 space-y-3">
          <div className="grid grid-cols-7 gap-3">
            {weekDays.map((w) => {
              const isSelected = selectedDate === w.dateStr;

              return (
                <div
                  key={w.dateStr}
                  onClick={() => setSelectedDate(w.dateStr)}
                  className={`min-h-[420px] p-3 rounded-2xl border flex flex-col justify-between cursor-pointer transition ${
                    isSelected
                      ? 'border-blue-600 bg-blue-50/30 ring-2 ring-blue-500/20'
                      : 'border-slate-200 hover:border-slate-300 bg-white'
                  }`}
                >
                  <div className="border-b border-slate-100 pb-2 text-center">
                    <p className="text-[11px] font-bold uppercase text-slate-400">{w.dayName}</p>
                    <p className={`text-lg font-black ${isSelected ? 'text-blue-600' : 'text-slate-900'}`}>
                      {w.dayNum}
                    </p>
                  </div>

                  <div className="flex-1 space-y-2 py-2 overflow-y-auto">
                    {w.events.length === 0 ? (
                      <p className="text-[10px] text-slate-300 text-center py-6">No Bookings</p>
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
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[9px] font-bold">{ev.startTime}</span>
                            <span className="text-[9px] font-bold">{ev.quantity} unit(s)</span>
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
        <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div>
              <h3 className="font-extrabold text-slate-900 text-base">Schedule for {selectedDate}</h3>
              <p className="text-xs text-slate-500">
                {dayEventsList.length} reservation(s) scheduled throughout the day
              </p>
            </div>
          </div>

          <div className="space-y-3">
            {dayEventsList.length === 0 ? (
              <p className="text-xs text-slate-400 text-center py-12">
                No reservations scheduled on {selectedDate}.
              </p>
            ) : (
              dayEventsList.map((ev) => (
                <div
                  key={ev.id}
                  onClick={() => setInspectBooking(ev)}
                  className="p-4 rounded-2xl border border-slate-200/80 hover:border-slate-300 hover:bg-slate-50/50 transition cursor-pointer flex flex-col sm:flex-row sm:items-center justify-between gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                        {ev.bookingReference}
                      </span>
                      <BookingStatusBadge status={ev.status} />
                      <span className="text-slate-400">&bull; {ev.category}</span>
                    </div>

                    <h4 className="font-extrabold text-slate-900 text-sm mt-0.5">{ev.resourceName}</h4>

                    <div className="flex items-center gap-3 text-slate-500 pt-0.5">
                      <span className="font-semibold text-slate-800">{ev.userName} ({ev.department})</span>
                      <span>&bull;</span>
                      <span className="flex items-center gap-1">
                        <ClockIcon size={12} className="text-slate-400" />
                        <span>{ev.startTime} - {ev.endTime}</span>
                      </span>
                      <span>&bull;</span>
                      <span className="font-bold text-slate-800">Quantity: {ev.quantity}</span>
                    </div>

                    <p className="text-slate-600 italic bg-slate-50 p-2 rounded-lg border border-slate-100 max-w-xl">
                      &quot;{ev.purpose}&quot;
                    </p>
                  </div>

                  <span className="text-blue-600 font-bold hover:underline shrink-0">
                    Inspect File &rarr;
                  </span>
                </div>
              ))
            )}
          </div>
        </div>
      )}

      {/* Booking Event Modal Drawer */}
      {inspectBooking && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150 text-xs">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {inspectBooking.bookingReference}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-1">
                  {inspectBooking.resourceName}
                </h3>
                <p className="text-slate-500">{inspectBooking.location}</p>
              </div>
              <button
                type="button"
                onClick={() => setInspectBooking(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-2xl">
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">User</span>
                <span className="font-bold text-slate-900">{inspectBooking.userName}</span>
                <p className="text-[11px] text-slate-500">{inspectBooking.department}</p>
              </div>
              <div>
                <span className="text-slate-400 block text-[10px] uppercase font-bold">Status & Qty</span>
                <span className="font-bold text-slate-900">{inspectBooking.quantity} Unit(s)</span>
                <div className="mt-1">
                  <BookingStatusBadge status={inspectBooking.status} />
                </div>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-2xl space-y-1">
              <span className="text-slate-400 block text-[10px] uppercase font-bold">Scheduled Window</span>
              <p className="font-extrabold text-slate-900">
                {inspectBooking.date} from {inspectBooking.startTime} to {inspectBooking.endTime}
              </p>
            </div>

            <div>
              <span className="text-slate-400 block text-[10px] uppercase font-bold mb-1">Stated Purpose</span>
              <p className="p-2.5 bg-slate-50 rounded-xl border border-slate-200 text-slate-700 leading-relaxed font-medium">
                {inspectBooking.purpose}
              </p>
            </div>

            <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
              <Link
                href={`/admin/bookings/${inspectBooking.id}`}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs"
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
