'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { Booking, BookingStatus } from '@/types/booking';
import { ResourceCategory } from '@/types/resource';
import { RESOURCE_CATEGORIES } from '@/lib/constants';
import { SearchIcon, CalendarIcon, ClockIcon } from '@/components/ui/icons';

export default function AdminBookingsPage() {
  const [mounted, setMounted] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());
  const [resources, setResources] = useState(() => resourceStore.getAll());

  // Filter States
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<ResourceCategory | 'All'>('All');
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Decision Modal
  const [selectedBookingForAction, setSelectedBookingForAction] = useState<{
    booking: Booking;
    action: 'approve' | 'reject';
  } | null>(null);
  const [actionNotes, setActionNotes] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [successToast, setSuccessToast] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    fetchBookingsFromApi();
    fetchResourcesFromApi();

    const unsubBooking = bookingStore.subscribe(() => setBookings(bookingStore.getAll()));
    const unsubResource = resourceStore.subscribe((state) => setResources(state.resources));

    return () => {
      unsubBooking();
      unsubResource();
    };
  }, []);

  const showToast = (msg: string) => {
    setSuccessToast(msg);
    setTimeout(() => setSuccessToast(null), 3500);
  };

  const handleConfirmAction = () => {
    if (!selectedBookingForAction) return;
    setActionError(null);

    const { booking, action } = selectedBookingForAction;

    if (action === 'approve') {
      const ok = bookingStore.approveBooking(booking.id, actionNotes);
      if (!ok) {
        setActionError('Cannot approve reservation: overlapping time window has insufficient remaining stock.');
        return;
      }
      showToast(`Booking ${booking.bookingReference} approved successfully!`);
    } else {
      if (!actionNotes.trim()) {
        setActionError('A rejection reason is required to inform the user.');
        return;
      }
      bookingStore.rejectBooking(booking.id, actionNotes);
      showToast(`Booking ${booking.bookingReference} was rejected.`);
    }

    setSelectedBookingForAction(null);
    setActionNotes('');
  };

  const getResourceImage = (resourceId?: string, resourceName?: string) => {
    if (resourceId) {
      const r = resources.find((res) => res.id === resourceId);
      if (r?.imageUrl) return r.imageUrl;
    }
    if (resourceName) {
      const r = resources.find((res) => res.name.toLowerCase() === resourceName.toLowerCase());
      if (r?.imageUrl) return r.imageUrl;
      const lower = resourceName.toLowerCase();
      if (lower.includes('macbook') || lower.includes('laptop')) {
        return 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=400&q=80';
      }
      if (lower.includes('camera') || lower.includes('sony') || lower.includes('fx3')) {
        return 'https://images.unsplash.com/photo-1502920917128-1aa500764cbd?auto=format&fit=crop&w=400&q=80';
      }
      if (lower.includes('projector')) {
        return 'https://images.unsplash.com/photo-1517604931442-7e0c8ed2963c?auto=format&fit=crop&w=400&q=80';
      }
    }
    return 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=400&q=80';
  };

  const formatDateDisplay = (dateStr: string) => {
    if (!dateStr) return '';
    try {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`;
      }
      const d = new Date(dateStr);
      if (!isNaN(d.getTime())) {
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`;
      }
      return dateStr;
    } catch {
      return dateStr;
    }
  };

  // Calculate Metrics for 5 KPI Cards
  const totalRequests = bookings.length;
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const approvedCount = bookings.filter((b) => b.status === 'Approved').length;
  const rejectedCount = bookings.filter((b) => b.status === 'Rejected').length;
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;
  const cancelledCount = bookings.filter((b) => b.status === 'Cancelled').length;

  const pendingPercent = totalRequests > 0 ? Math.round((pendingCount / totalRequests) * 100) : 0;
  const approvedPercent = totalRequests > 0 ? Math.round((approvedCount / totalRequests) * 100) : 0;
  const rejectedPercent = totalRequests > 0 ? Math.round((rejectedCount / totalRequests) * 100) : 0;
  const completedPercent = totalRequests > 0 ? Math.round((completedCount / totalRequests) * 100) : 0;

  // Filter and sort computation
  const filteredBookings = useMemo(() => {
    return bookings
      .filter((b) => {
        const q = search.toLowerCase().trim();
        const matchesSearch =
          !q ||
          b.bookingReference.toLowerCase().includes(q) ||
          b.userName.toLowerCase().includes(q) ||
          (b.userEmail && b.userEmail.toLowerCase().includes(q)) ||
          b.resourceName.toLowerCase().includes(q);

        const matchesStatus = statusFilter === 'All' || b.status === statusFilter;
        const matchesCategory = categoryFilter === 'All' || b.category === categoryFilter;
        const matchesDate = !dateFilter || b.date === dateFilter;

        return matchesSearch && matchesStatus && matchesCategory && matchesDate;
      })
      .sort((a, b) => {
        if (sortBy === 'newest') {
          return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
        }
        return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      });
  }, [bookings, search, statusFilter, categoryFilter, dateFilter, sortBy]);

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setDateFilter('');
    setSortBy('newest');
    setCurrentPage(1);
  };

  // Paginated bookings
  const paginatedBookings = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    return filteredBookings.slice(startIndex, startIndex + itemsPerPage);
  }, [filteredBookings, currentPage, itemsPerPage]);

  const totalPages = Math.max(1, Math.ceil(filteredBookings.length / itemsPerPage));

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
    <div className="space-y-6 font-sans antialiased text-[#171B35]">
      {/* Toast Notification */}
      {successToast && (
        <div className="fixed top-6 right-6 z-50 bg-[#171B35] text-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-700 text-xs font-bold animate-in fade-in slide-in-from-top-4 duration-200 flex items-center gap-2">
          <svg className="w-4 h-4 text-emerald-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <polyline points="20 6 9 17 4 12" />
          </svg>
          <span>{successToast}</span>
        </div>
      )}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6338E8] text-[10px] sm:text-[11px] font-black uppercase tracking-wider mb-1.5">
            ADMINISTRATIVE QUEUE
          </span>
          <h1 className="text-2xl sm:text-3xl font-black text-[#171B35] tracking-tight">
            Booking Requests
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] font-normal mt-1">
            Review user requests, evaluate inventory contention, and authorize equipment checkouts.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        <div className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#EDE9FE] text-[#6338E8]">
              All Time
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-[#171B35]">Total Requests</p>
            <p className="text-2xl font-black text-[#171B35] mt-0.5">{totalRequests}</p>
          </div>
        </div>

        {/* Card 2: Pending */}
        <div className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#FEF3C7] text-[#D97706] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FEF3C7] text-[#D97706]">
              {pendingPercent}%
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-[#171B35]">Pending</p>
            <p className="text-2xl font-black text-[#171B35] mt-0.5">{pendingCount}</p>
          </div>
        </div>

        {/* Card 3: Approved */}
        <div className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#DCFCE7] text-[#16A34A] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#DCFCE7] text-[#16A34A]">
              {approvedPercent}%
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-[#171B35]">Approved</p>
            <p className="text-2xl font-black text-[#171B35] mt-0.5">{approvedCount}</p>
          </div>
        </div>

        {/* Card 4: Rejected */}
        <div className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#FFE4E6] text-[#E11D48] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#FFE4E6] text-[#E11D48]">
              {rejectedPercent}%
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-[#171B35]">Rejected</p>
            <p className="text-2xl font-black text-[#171B35] mt-0.5">{rejectedCount}</p>
          </div>
        </div>

        {/* Card 5: Completed */}
        <div className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs">
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-[#DBEAFE] text-[#2563EB] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-[#DBEAFE] text-[#2563EB]">
              {completedPercent}%
            </span>
          </div>
          <div className="mt-3">
            <p className="text-xs font-bold text-[#171B35]">Completed</p>
            <p className="text-2xl font-black text-[#171B35] mt-0.5">{completedCount}</p>
          </div>
        </div>
      </div>

      <div className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 text-xs">
          <div className="relative lg:col-span-5">
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by reference (RHB-...), student name, or email..."
              className="w-full pl-9 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl font-medium text-[#171B35] placeholder-[#737995] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
            />
            <div className="absolute left-3 top-3 text-[#737995] pointer-events-none">
              <SearchIcon size={15} />
            </div>
          </div>

          <div className="relative lg:col-span-3">
            <select
              value={categoryFilter}
              onChange={(e) => {
                setCategoryFilter(e.target.value as ResourceCategory | 'All');
                setCurrentPage(1);
              }}
              className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl font-medium text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition appearance-none cursor-pointer"
            >
              <option value="All">All Categories</option>
              {RESOURCE_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
            <div className="absolute right-3 top-3.5 text-[#737995] pointer-events-none">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          <div className="relative lg:col-span-2">
            <input
              type="date"
              value={dateFilter}
              onChange={(e) => {
                setDateFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="w-full pl-9 pr-3 py-2.5 border border-[#E7E8F1] rounded-xl font-medium text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition cursor-pointer"
            />
            <div className="absolute left-3 top-3 text-[#737995] pointer-events-none">
              <CalendarIcon size={14} />
            </div>
          </div>

          <div className="relative lg:col-span-2">
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'oldest')}
              className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl font-medium text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition appearance-none cursor-pointer"
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
            </select>
            <div className="absolute right-3 top-3.5 text-[#737995] pointer-events-none">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto text-xs pt-2 border-t border-slate-100 no-scrollbar">
          {/* All Statuses */}
          <button
            type="button"
            onClick={() => {
              setStatusFilter('All');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              statusFilter === 'All'
                ? 'bg-[#6338E8] text-white shadow-xs'
                : 'bg-white hover:bg-[#F5F6FC] text-[#171B35] border border-[#E7E8F1]'
            }`}
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <line x1="8" y1="6" x2="21" y2="6" />
              <line x1="8" y1="12" x2="21" y2="12" />
              <line x1="8" y1="18" x2="21" y2="18" />
              <line x1="3" y1="6" x2="3.01" y2="6" />
              <line x1="3" y1="12" x2="3.01" y2="12" />
              <line x1="3" y1="18" x2="3.01" y2="18" />
            </svg>
            <span>All Statuses ({totalRequests})</span>
          </button>

          {/* Pending */}
          <button
            type="button"
            onClick={() => {
              setStatusFilter('Pending');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              statusFilter === 'Pending'
                ? 'bg-[#6338E8] text-white shadow-xs'
                : 'bg-white hover:bg-[#F5F6FC] text-[#171B35] border border-[#E7E8F1]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#EAB308]" />
            <span>Pending ({pendingCount})</span>
          </button>

          {/* Approved */}
          <button
            type="button"
            onClick={() => {
              setStatusFilter('Approved');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              statusFilter === 'Approved'
                ? 'bg-[#6338E8] text-white shadow-xs'
                : 'bg-white hover:bg-[#F5F6FC] text-[#171B35] border border-[#E7E8F1]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#22C55E]" />
            <span>Approved ({approvedCount})</span>
          </button>

          {/* Rejected */}
          <button
            type="button"
            onClick={() => {
              setStatusFilter('Rejected');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              statusFilter === 'Rejected'
                ? 'bg-[#6338E8] text-white shadow-xs'
                : 'bg-white hover:bg-[#F5F6FC] text-[#171B35] border border-[#E7E8F1]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#EF4444]" />
            <span>Rejected ({rejectedCount})</span>
          </button>

          {/* Cancelled */}
          <button
            type="button"
            onClick={() => {
              setStatusFilter('Cancelled');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              statusFilter === 'Cancelled'
                ? 'bg-[#6338E8] text-white shadow-xs'
                : 'bg-white hover:bg-[#F5F6FC] text-[#171B35] border border-[#E7E8F1]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#64748B]" />
            <span>Cancelled ({cancelledCount})</span>
          </button>

          {/* Completed */}
          <button
            type="button"
            onClick={() => {
              setStatusFilter('Completed');
              setCurrentPage(1);
            }}
            className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
              statusFilter === 'Completed'
                ? 'bg-[#6338E8] text-white shadow-xs'
                : 'bg-white hover:bg-[#F5F6FC] text-[#171B35] border border-[#E7E8F1]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#8B5CF6]" />
            <span>Completed ({completedCount})</span>
          </button>

          {(search || statusFilter !== 'All' || categoryFilter !== 'All' || dateFilter) && (
            <button
              type="button"
              onClick={handleResetFilters}
              className="ml-auto text-xs text-[#6338E8] font-bold hover:underline shrink-0"
            >
              Reset Filters
            </button>
          )}
        </div>
      </div>

      <div className="bg-white rounded-2xl border border-[#E7E8F1] shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#FAFBFD] text-[#737995] uppercase font-bold text-[11px] border-b border-[#E7E8F1] tracking-wider">
              <tr>
                <th className="px-5 py-3.5">REFERENCE</th>
                <th className="px-5 py-3.5">STUDENT / USER</th>
                <th className="px-5 py-3.5">RESOURCE &amp; CATEGORY</th>
                <th className="px-5 py-3.5">DATE &amp; TIME</th>
                <th className="px-5 py-3.5">QTY</th>
                <th className="px-5 py-3.5">PURPOSE</th>
                <th className="px-5 py-3.5">STATUS</th>
                <th className="px-5 py-3.5 text-right">ACTIONS</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#E7E8F1] text-[#171B35]">
              {paginatedBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-12 text-center text-[#737995]">
                    <div className="max-w-md mx-auto space-y-2">
                      <div className="w-12 h-12 rounded-full bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center mx-auto mb-2 font-black text-base">
                        <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <p className="font-bold text-[#171B35] text-sm">No Booking Requests Found</p>
                      <p className="text-xs">No reservations match the specified filter criteria.</p>
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-2 px-4 py-2 bg-[#6338E8] text-white rounded-xl text-xs font-bold transition hover:bg-[#5228D3]"
                      >
                        Reset Filters
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedBookings.map((b) => {
                  const resourceImg = b.resourceImageUrl || getResourceImage(b.resourceId, b.resourceName);
                  const formattedDate = formatDateDisplay(b.date);
                  const createdDate = b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-GB') : '19/11/2026';
                  const conflictInfo =
                    b.status === 'Pending' || b.status === 'Approved'
                      ? bookingStore.getSchedulingConflicts(b)
                      : null;

                  return (
                    <tr key={b.id} className="hover:bg-[#F5F6FC]/60 transition-colors">
                      {/* Reference */}
                      <td className="px-5 py-4 font-mono font-bold text-[#2563EB]">
                        <Link href={`/admin/bookings/${b.id}`} className="hover:underline">
                          {b.bookingReference}
                        </Link>
                        <span className="block text-[11px] text-[#737995] font-normal font-sans mt-0.5">
                          {createdDate}
                        </span>
                      </td>

                      {/* Student / User */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center font-bold text-xs shrink-0">
                            {b.userName ? b.userName.charAt(0).toUpperCase() : 'R'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-extrabold text-[#171B35] leading-tight truncate">{b.userName}</p>
                            <p className="text-[11px] text-[#737995] truncate max-w-[140px] mt-0.5">{b.userEmail}</p>
                          </div>
                        </div>
                      </td>

                      {/* Resource & Category */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div className="w-11 h-9 rounded-xl bg-slate-100 border border-[#E7E8F1] p-1 flex items-center justify-center shrink-0 overflow-hidden">
                            <img
                              src={resourceImg}
                              alt={b.resourceName}
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div>
                            <p className="font-extrabold text-[#171B35] leading-tight">{b.resourceName}</p>
                            <span className="inline-block mt-1 px-2 py-0.5 rounded-md text-[10px] font-bold bg-[#EDE9FE] text-[#6338E8]">
                              {b.category || 'General'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-1.5 font-bold text-xs text-[#171B35]">
                          <CalendarIcon size={13} className="text-[#737995] shrink-0" />
                          <span>{formattedDate}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#737995] mt-1 font-medium">
                          <ClockIcon size={13} className="text-[#737995] shrink-0" />
                          <span>{b.startTime} - {b.endTime}</span>
                        </div>
                        {conflictInfo?.exceedsCapacity ? (
                          <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            <svg className="w-3 h-3 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
                            </svg>
                            <span>Conflict: {conflictInfo.peakConcurrentDemand}/{conflictInfo.totalCapacity} Units</span>
                          </span>
                        ) : conflictInfo?.hasOverlap ? (
                          <span className="inline-flex items-center gap-1 mt-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            <span>Overlaps {conflictInfo.conflictingBookings.length} booking(s)</span>
                          </span>
                        ) : null}
                      </td>

                      {/* Quantity */}
                      <td className="px-5 py-4">
                        <span className="px-2.5 py-1 rounded-xl bg-[#EDE9FE] text-[#6338E8] font-bold text-xs inline-block">
                          {b.quantity} Unit(s)
                        </span>
                      </td>

                      {/* Purpose */}
                      <td className="px-5 py-4">
                        <span className="truncate max-w-[160px] block text-[#171B35] font-medium" title={b.purpose}>
                          {b.purpose}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        {b.status === 'Approved' ? (
                          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <svg className="w-3.5 h-3.5 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                            <span>Approved</span>
                          </span>
                        ) : b.status === 'Pending' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            <span>Pending</span>
                          </span>
                        ) : b.status === 'Rejected' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            <span>Rejected</span>
                          </span>
                        ) : b.status === 'Completed' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-purple-50 text-purple-700 border border-purple-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                            <span>Completed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            <span>{b.status}</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/bookings/${b.id}`}
                            className="px-3.5 py-1.5 border border-[#E7E8F1] hover:bg-slate-50 text-[#171B35] text-xs font-bold rounded-xl transition shadow-2xs"
                          >
                            Details
                          </Link>

                          {b.status === 'Pending' && (
                            <>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedBookingForAction({ booking: b, action: 'approve' });
                                  setActionNotes('Approved by administrator.');
                                  setActionError(null);
                                }}
                                className="px-3 py-1.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-xs font-bold rounded-xl shadow-xs transition cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedBookingForAction({ booking: b, action: 'reject' });
                                  setActionNotes('Slot unavailable due to schedule collision.');
                                  setActionError(null);
                                }}
                                className="px-3 py-1.5 border border-[#FECDD3] text-[#EF4444] hover:bg-rose-50 text-xs font-bold rounded-xl transition cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs text-[#737995] pt-1">
        <p className="font-medium">
          Showing 1 – {paginatedBookings.length} of {filteredBookings.length} booking requests
        </p>

        <div className="flex items-center gap-3">
          {/* Pagination Controls */}
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              className="w-8 h-8 rounded-xl border border-[#E7E8F1] bg-white hover:bg-slate-50 text-[#737995] disabled:opacity-40 font-bold flex items-center justify-center transition cursor-pointer"
            >
              &lt;
            </button>
            <button
              type="button"
              className="w-8 h-8 rounded-xl bg-[#6338E8] text-white font-black flex items-center justify-center shadow-xs cursor-pointer"
            >
              {currentPage}
            </button>
            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              className="w-8 h-8 rounded-xl border border-[#E7E8F1] bg-white hover:bg-slate-50 text-[#737995] disabled:opacity-40 font-bold flex items-center justify-center transition cursor-pointer"
            >
              &gt;
            </button>
          </div>

          {/* Items Per Page */}
          <div className="relative">
            <select
              value={itemsPerPage}
              onChange={(e) => {
                setItemsPerPage(Number(e.target.value));
                setCurrentPage(1);
              }}
              className="px-3 py-1.5 border border-[#E7E8F1] rounded-xl text-xs font-bold text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 transition cursor-pointer pr-6 appearance-none"
            >
              <option value={10}>10 per page</option>
              <option value={20}>20 per page</option>
              <option value={50}>50 per page</option>
            </select>
            <div className="absolute right-2 top-2.5 text-[#737995] pointer-events-none">
              <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>
      </div>

      {selectedBookingForAction && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150">
            <div>
              <span
                className={`text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded border ${
                  selectedBookingForAction.action === 'approve'
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                    : 'bg-rose-50 text-rose-700 border-rose-200'
                }`}
              >
                {selectedBookingForAction.action === 'approve' ? 'Approve Reservation' : 'Decline Request'}
              </span>
              <h3 className="text-lg font-extrabold text-slate-900 mt-1.5">
                {selectedBookingForAction.booking.resourceName}
              </h3>
              <p className="text-xs text-slate-500">
                User: {selectedBookingForAction.booking.userName} &bull; Date: {selectedBookingForAction.booking.date}
              </p>
            </div>

            {actionError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 text-xs font-semibold">
                {actionError}
              </div>
            )}

            {(() => {
              const modalConflict = bookingStore.getSchedulingConflicts(selectedBookingForAction.booking);
              if (!modalConflict.hasOverlap) return null;
              return (
                <div
                  className={`p-3 rounded-xl border text-xs space-y-1 ${
                    modalConflict.exceedsCapacity
                      ? 'bg-rose-50 border-rose-200 text-rose-800'
                      : 'bg-amber-50 border-amber-200 text-amber-800'
                  }`}
                >
                  <p className="font-bold">
                    {modalConflict.exceedsCapacity
                      ? `Inventory Conflict Detected (${modalConflict.peakConcurrentDemand} of ${modalConflict.totalCapacity} units demanded)`
                      : `Overlapping Window (${modalConflict.conflictingBookings.length} concurrent request(s), stock sufficient)`}
                  </p>
                  <div className="text-[11px] space-y-0.5 opacity-90">
                    {modalConflict.conflictingBookings.slice(0, 3).map((cb) => (
                      <p key={cb.id}>
                        &bull; {cb.bookingReference} ({cb.userName}, {cb.startTime}-{cb.endTime}, {cb.quantity} unit(s), {cb.status})
                      </p>
                    ))}
                  </div>
                </div>
              );
            })()}

            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-1.5">
                {selectedBookingForAction.action === 'approve' ? 'Administrative Notes (Optional)' : 'Rejection Reason *'}
              </label>
              <textarea
                rows={3}
                required={selectedBookingForAction.action === 'reject'}
                value={actionNotes}
                onChange={(e) => setActionNotes(e.target.value)}
                placeholder={
                  selectedBookingForAction.action === 'approve'
                    ? 'e.g. Cleared for checkout at Media desk...'
                    : 'e.g. Schedule contention with planned department demonstration...'
                }
                className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
              />
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setSelectedBookingForAction(null)}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-xl cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmAction}
                className={`px-5 py-2 text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer ${
                  selectedBookingForAction.action === 'approve'
                    ? 'bg-emerald-600 hover:bg-emerald-700'
                    : 'bg-rose-600 hover:bg-rose-700'
                }`}
              >
                Confirm {selectedBookingForAction.action === 'approve' ? 'Approval' : 'Rejection'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
