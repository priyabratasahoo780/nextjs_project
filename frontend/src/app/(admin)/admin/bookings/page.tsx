'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import Link from 'next/link';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { authStore } from '@/store/auth-store';
import { Booking, BookingStatus } from '@/types/booking';
import { ResourceCategory } from '@/types/resource';
import { RESOURCE_CATEGORIES, STANDARD_TIME_OPTIONS } from '@/lib/constants';
import { getTodayIsoDate } from '@/lib/utils';
import { SearchIcon, CalendarIcon, ClockIcon } from '@/components/ui/icons';

type SortField = 'createdAt' | 'bookingReference' | 'userName' | 'resourceName' | 'date' | 'quantity' | 'purpose' | 'status';

export default function AdminBookingsPage() {
  const [mounted, setMounted] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());
  const [resources, setResources] = useState(() => resourceStore.getAll());
  const searchInputRef = useRef<HTMLInputElement>(null);

  // Filter States
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<ResourceCategory | 'All'>('All');
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [sortField, setSortField] = useState<SortField>('createdAt');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');

  // Pagination State
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Create Booking Modal State
  const [createModalOpen, setCreateModalOpen] = useState(false);
  const [newBookingResourceId, setNewBookingResourceId] = useState('');
  const [newBookingDate, setNewBookingDate] = useState(getTodayIsoDate());
  const [newBookingStart, setNewBookingStart] = useState('09:00 AM');
  const [newBookingEnd, setNewBookingEnd] = useState('12:00 PM');
  const [newBookingQty, setNewBookingQty] = useState(1);
  const [newBookingPurpose, setNewBookingPurpose] = useState('');
  const [newBookingNotes, setNewBookingNotes] = useState('');
  const [newBookingError, setNewBookingError] = useState<string | null>(null);
  const [isCreatingBooking, setIsCreatingBooking] = useState(false);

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

    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        searchInputRef.current?.focus();
      }
    };
    window.addEventListener('keydown', handleKeyDown);

    return () => {
      unsubBooking();
      unsubResource();
      window.removeEventListener('keydown', handleKeyDown);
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
        const dir = sortDirection === 'asc' ? 1 : -1;
        switch (sortField) {
          case 'bookingReference':
            return a.bookingReference.localeCompare(b.bookingReference) * dir;
          case 'userName':
            return (a.userName || '').localeCompare(b.userName || '') * dir;
          case 'resourceName':
            return (a.resourceName || '').localeCompare(b.resourceName || '') * dir;
          case 'date':
            return (a.date || '').localeCompare(b.date || '') * dir;
          case 'quantity':
            return (a.quantity - b.quantity) * dir;
          case 'purpose':
            return (a.purpose || '').localeCompare(b.purpose || '') * dir;
          case 'status':
            return (a.status || '').localeCompare(b.status || '') * dir;
          case 'createdAt':
          default:
            return (new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()) * dir;
        }
      });
  }, [bookings, search, statusFilter, categoryFilter, dateFilter, sortField, sortDirection]);

  const handleSortColumn = (field: SortField) => {
    if (sortField === field) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    const headers = ['Reference', 'Student / User', 'Email', 'Resource', 'Category', 'Date', 'Start Time', 'End Time', 'Quantity', 'Purpose', 'Status'];
    const escapeCsv = (val: string | number | undefined) => {
      const str = String(val ?? '');
      return `"${str.replace(/"/g, '""')}"`;
    };
    const rows = filteredBookings.map((b) =>
      [
        b.bookingReference,
        b.userName,
        b.userEmail,
        b.resourceName,
        b.category,
        b.date,
        b.startTime,
        b.endTime,
        b.quantity,
        b.purpose,
        b.status,
      ]
        .map(escapeCsv)
        .join(',')
    );
    const csvContent = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `booking-requests-${getTodayIsoDate()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast(`Exported ${filteredBookings.length} booking request(s) to CSV.`);
  };

  const handleOpenCreateModal = () => {
    const firstActive = resources.find((r) => r.status === 'Available') || resources[0];
    setNewBookingResourceId(firstActive?.id || '');
    setNewBookingDate(getTodayIsoDate());
    setNewBookingStart('09:00 AM');
    setNewBookingEnd('12:00 PM');
    setNewBookingQty(1);
    setNewBookingPurpose('');
    setNewBookingNotes('');
    setNewBookingError(null);
    setCreateModalOpen(true);
  };

  const handleCreateBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewBookingError(null);
    if (!newBookingResourceId) {
      setNewBookingError('Please select a campus resource first.');
      return;
    }
    if (!newBookingPurpose.trim()) {
      setNewBookingError('Please enter a brief booking purpose.');
      return;
    }
    setIsCreatingBooking(true);
    const user = authStore.getState().user;
    const res = await bookingStore.createBookingAsync({
      resourceId: newBookingResourceId,
      date: newBookingDate,
      startTime: newBookingStart,
      endTime: newBookingEnd,
      quantity: newBookingQty,
      purpose: newBookingPurpose.trim(),
      notes: newBookingNotes.trim() || undefined,
      userId: user?.id,
      userName: user?.name,
      userEmail: user?.email,
      department: user?.department,
    });
    setIsCreatingBooking(false);
    if (!res.success) {
      setNewBookingError(res.error || 'Unable to submit booking request.');
      return;
    }
    setCreateModalOpen(false);
    showToast(`Booking ${res.booking?.bookingReference || ''} created successfully!`);
  };

  const handleResetFilters = () => {
    setSearch('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setDateFilter('');
    setSortBy('newest');
    setSortField('createdAt');
    setSortDirection('desc');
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

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6338E8] text-[10px] sm:text-[11px] font-bold uppercase tracking-wider mb-2">
            ADMINISTRATIVE QUEUE
          </span>
          <h1 className="text-2xl sm:text-[32px] font-bold text-[#171B35] tracking-tight leading-tight">
            Booking{' '}
            <span className="bg-gradient-to-r from-[#5B32E8] to-[#8B5CF6] bg-clip-text text-transparent">
              Requests
            </span>
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] font-normal mt-1">
            Review user requests, evaluate inventory contention, and authorize equipment checkouts.
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0 self-start sm:self-end">
          <button
            type="button"
            onClick={handleOpenCreateModal}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#6338E8] hover:bg-[#5228D0] text-white text-xs font-semibold shadow-sm shadow-[#6338E8]/25 transition cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>New Booking</span>
          </button>

          <button
            type="button"
            onClick={handleExportCsv}
            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-white hover:bg-[#F5F6FC] border border-[#E7E8F1] text-[#171B35] text-xs font-semibold shadow-2xs transition cursor-pointer"
          >
            <svg className="w-3.5 h-3.5 text-[#5A607F]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <span>Export</span>
          </button>
        </div>
      </div>

      {/* 5 Gradient-Tinted KPI Cards (Interactive Click-to-Filter) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        {/* Card 1: Total Requests */}
        <button
          type="button"
          onClick={() => {
            setStatusFilter('All');
            setCurrentPage(1);
          }}
          className={`text-left p-4.5 rounded-2xl border bg-gradient-to-br from-[#F4F0FF] via-white to-white transition shadow-2xs hover:shadow-sm cursor-pointer ${
            statusFilter === 'All' ? 'border-[#C4B5FD] ring-1 ring-[#6338E8]/15' : 'border-[#E7E5F8]'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#5B32E8] text-white flex items-center justify-center shrink-0 shadow-sm shadow-[#6338E8]/25">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-[#EDE9FE] text-[#6338E8]">
              All Time
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#171B35]">Total Requests</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{totalRequests}</p>
          </div>
        </button>

        {/* Card 2: Pending */}
        <button
          type="button"
          onClick={() => {
            setStatusFilter('Pending');
            setCurrentPage(1);
          }}
          className={`text-left p-4.5 rounded-2xl border bg-gradient-to-br from-[#FFF9EB] via-white to-white transition shadow-2xs hover:shadow-sm cursor-pointer ${
            statusFilter === 'Pending' ? 'border-[#FCD34D] ring-1 ring-amber-400/30' : 'border-[#FBEAD0]'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FBBF24] to-[#D97706] text-white flex items-center justify-center shrink-0 shadow-sm shadow-amber-500/25">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="10" />
                <polyline points="12 6 12 12 16 14" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums bg-[#FEF3C7] text-[#B45309]">
              {pendingPercent}%
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#171B35]">Pending</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{pendingCount}</p>
          </div>
        </button>

        {/* Card 3: Approved */}
        <button
          type="button"
          onClick={() => {
            setStatusFilter('Approved');
            setCurrentPage(1);
          }}
          className={`text-left p-4.5 rounded-2xl border bg-gradient-to-br from-[#ECFDF5] via-white to-white transition shadow-2xs hover:shadow-sm cursor-pointer ${
            statusFilter === 'Approved' ? 'border-[#6EE7B7] ring-1 ring-emerald-400/30' : 'border-[#D1FADF]'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#34D399] to-[#059669] text-white flex items-center justify-center shrink-0 shadow-sm shadow-emerald-500/25">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <polyline points="20 6 9 17 4 12" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums bg-[#DCFCE7] text-[#15803D]">
              {approvedPercent}%
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#171B35]">Approved</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{approvedCount}</p>
          </div>
        </button>

        {/* Card 4: Rejected */}
        <button
          type="button"
          onClick={() => {
            setStatusFilter('Rejected');
            setCurrentPage(1);
          }}
          className={`text-left p-4.5 rounded-2xl border bg-gradient-to-br from-[#FFF1F2] via-white to-white transition shadow-2xs hover:shadow-sm cursor-pointer ${
            statusFilter === 'Rejected' ? 'border-[#FDA4AF] ring-1 ring-rose-400/30' : 'border-[#FECDD3]'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#FB7185] to-[#E11D48] text-white flex items-center justify-center shrink-0 shadow-sm shadow-rose-500/25">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <line x1="18" y1="6" x2="6" y2="18" />
                <line x1="6" y1="6" x2="18" y2="18" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums bg-[#FFE4E6] text-[#BE123C]">
              {rejectedPercent}%
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#171B35]">Rejected</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{rejectedCount}</p>
          </div>
        </button>

        {/* Card 5: Completed */}
        <button
          type="button"
          onClick={() => {
            setStatusFilter('Completed');
            setCurrentPage(1);
          }}
          className={`text-left p-4.5 rounded-2xl border bg-gradient-to-br from-[#EFF6FF] via-white to-white transition shadow-2xs hover:shadow-sm cursor-pointer ${
            statusFilter === 'Completed' ? 'border-[#93C5FD] ring-1 ring-blue-400/30' : 'border-[#DBEAFE]'
          }`}
        >
          <div className="flex items-center justify-between">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#60A5FA] to-[#2563EB] text-white flex items-center justify-center shrink-0 shadow-sm shadow-blue-500/25">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-semibold tabular-nums bg-[#DBEAFE] text-[#1D4ED8]">
              {completedPercent}%
            </span>
          </div>
          <div className="mt-3.5">
            <p className="text-xs font-semibold text-[#171B35]">Completed</p>
            <p className="text-2xl font-bold tabular-nums text-[#171B35] mt-0.5">{completedCount}</p>
          </div>
        </button>
      </div>

      <div className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-3.5">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 text-xs">
          <div className="relative lg:col-span-5">
            <input
              ref={searchInputRef}
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="Search by reference (RHB-...), student name, or email..."
              className="w-full pl-9 pr-12 py-2.5 border border-[#E7E8F1] rounded-xl font-medium text-[#171B35] placeholder-[#737995] bg-[#F8F9FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
            />
            <div className="absolute left-3 top-3 text-[#737995] pointer-events-none">
              <SearchIcon size={15} />
            </div>
            <kbd className="hidden sm:inline-flex items-center px-1.5 py-0.5 text-[10px] font-semibold text-[#737995] bg-white border border-[#E7E8F1] rounded-md absolute right-2.5 top-2.5 pointer-events-none">
              ⌘K
            </kbd>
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
              onChange={(e) => {
                const next = e.target.value as 'newest' | 'oldest';
                setSortBy(next);
                setSortField('createdAt');
                setSortDirection(next === 'newest' ? 'desc' : 'asc');
                setCurrentPage(1);
              }}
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

      <div className="bg-white/95 backdrop-blur-md rounded-2xl border border-[#E2DCFD] shadow-[0_10px_30px_rgba(99,56,232,0.06)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead className="bg-gradient-to-r from-[#F7F5FF] via-[#FAF9FF] to-[#F4F0FF] text-[#5A607F] uppercase font-bold text-[10px] border-b border-[#E2DCFD] tracking-wider">
              <tr className="divide-x divide-[#ECE9FA]">
                {[
                  { key: 'bookingReference' as SortField, label: 'REFERENCE' },
                  { key: 'userName' as SortField, label: 'STUDENT / USER' },
                  { key: 'resourceName' as SortField, label: 'RESOURCE' },
                  { key: 'date' as SortField, label: 'DATE & TIME' },
                  { key: 'quantity' as SortField, label: 'QTY' },
                  { key: 'purpose' as SortField, label: 'PURPOSE' },
                  { key: 'status' as SortField, label: 'STATUS' },
                ].map((col) => {
                  const isActive = sortField === col.key;
                  return (
                    <th key={col.key} className="px-3 py-3 whitespace-nowrap">
                      <button
                        type="button"
                        onClick={() => handleSortColumn(col.key)}
                        className={`inline-flex items-center gap-1 uppercase tracking-wider font-bold text-[10px] transition cursor-pointer whitespace-nowrap ${
                          isActive ? 'text-[#6338E8]' : 'text-[#5A607F] hover:text-[#171B35]'
                        }`}
                      >
                        <span>{col.label}</span>
                        <svg className="w-3 h-3 opacity-70 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M7 15l5 5 5-5M7 9l5-5 5 5" />
                        </svg>
                      </button>
                    </th>
                  );
                })}
                <th className="px-3 py-3 text-right whitespace-nowrap">ACTIONS</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#ECE9FA] text-[#171B35]">
              {paginatedBookings.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-16 px-6 text-center text-[#737995]">
                    <div className="max-w-md mx-auto space-y-2.5 flex flex-col items-center">
                      {/* Soft Lavender Calendar + Magnifying Glass Illustration matching Reference UI */}
                      <div className="mb-1">
                        <svg width="72" height="72" viewBox="0 0 72 72" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <circle cx="36" cy="36" r="30" fill="#F4F0FF" />
                          <rect x="17" y="20" width="32" height="30" rx="5" fill="#FFFFFF" stroke="#A78BFA" strokeWidth="2" />
                          <path d="M17 28H49" stroke="#C4B5FD" strokeWidth="2" />
                          <rect x="24" y="16" width="3" height="6" rx="1.5" fill="#8B5CF6" />
                          <rect x="39" y="16" width="3" height="6" rx="1.5" fill="#8B5CF6" />
                          <circle cx="25" cy="34" r="1.5" fill="#C4B5FD" />
                          <circle cx="31" cy="34" r="1.5" fill="#C4B5FD" />
                          <circle cx="37" cy="34" r="1.5" fill="#C4B5FD" />
                          <circle cx="25" cy="40" r="1.5" fill="#C4B5FD" />
                          <circle cx="31" cy="40" r="1.5" fill="#C4B5FD" />
                          <circle cx="44" cy="42" r="9" fill="#EDE9FE" stroke="#6338E8" strokeWidth="2.2" />
                          <path d="M50.5 48.5L56 54" stroke="#6338E8" strokeWidth="2.5" strokeLinecap="round" />
                          <path d="M55 18L56.2 20.8L59 22L56.2 23.2L55 26L53.8 23.2L51 22L53.8 20.8L55 18Z" fill="#C4B5FD" />
                          <circle cx="15" cy="49" r="2" fill="#DDD6FE" />
                        </svg>
                      </div>
                      <p className="font-bold text-[#171B35] text-sm">No Booking Requests Found</p>
                      <p className="text-xs text-[#737995] leading-relaxed">
                        No reservations match the specified filter criteria.
                        <br />
                        Try adjusting your filters or search terms.
                      </p>
                      <button
                        type="button"
                        onClick={handleResetFilters}
                        className="mt-2 inline-flex items-center gap-1.5 px-5 py-2.5 bg-[#6338E8] hover:bg-[#5228D0] text-white rounded-xl text-xs font-semibold shadow-sm shadow-[#6338E8]/25 transition cursor-pointer"
                      >
                        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                        <span>Reset Filters</span>
                      </button>
                    </div>
                  </td>
                </tr>
              ) : (
                paginatedBookings.map((b, rowIdx) => {
                  const resourceImg = b.resourceImageUrl || getResourceImage(b.resourceId, b.resourceName);
                  const formattedDate = formatDateDisplay(b.date);
                  const createdDate = b.createdAt ? new Date(b.createdAt).toLocaleDateString('en-GB') : '19/11/2026';
                  const conflictInfo =
                    b.status === 'Pending' || b.status === 'Approved'
                      ? bookingStore.getSchedulingConflicts(b)
                      : null;

                  return (
                    <tr
                      key={b.id}
                      className={`divide-x divide-[#ECE9FA] transition-colors ${
                        rowIdx % 2 === 1 ? 'bg-[#FCFBFF]' : 'bg-white'
                      } hover:bg-[#F5F3FF]`}
                    >
                      {/* Reference */}
                      <td className="px-3 py-3 whitespace-nowrap align-middle">
                        <Link
                          href={`/admin/bookings/${b.id}`}
                          className="font-mono font-bold text-[11px] text-[#4F46E5] hover:underline block"
                        >
                          {b.bookingReference}
                        </Link>
                        <span className="block text-[10px] text-[#737995] font-medium mt-0.5 tabular-nums">
                          {createdDate}
                        </span>
                      </td>

                      {/* Student / User */}
                      <td className="px-3 py-3 whitespace-nowrap align-middle">
                        <div className="flex items-center gap-2">
                          <div className="w-7 h-7 rounded-full bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center font-bold text-[11px] shrink-0">
                            {b.userName ? b.userName.charAt(0).toUpperCase() : 'U'}
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-xs text-[#171B35] leading-tight truncate max-w-[130px]">
                              {b.userName}
                            </p>
                            <p className="text-[10px] text-[#737995] truncate max-w-[130px] mt-0.5">
                              {b.userEmail}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Resource & Category */}
                      <td className="px-3 py-3 whitespace-nowrap align-middle">
                        <div className="flex items-center gap-2.5">
                          <div className="w-9 h-9 rounded-xl bg-[#F5F6FC] border border-[#E7E8F1] flex items-center justify-center shrink-0 overflow-hidden">
                            <img
                              src={resourceImg}
                              alt={b.resourceName}
                              className="w-9 h-9 object-cover block"
                            />
                          </div>
                          <div className="min-w-0">
                            <p className="font-semibold text-xs text-[#171B35] leading-tight truncate max-w-[125px]">
                              {b.resourceName}
                            </p>
                            <span className="inline-block mt-0.5 px-1.5 py-0.5 rounded-md text-[10px] font-medium bg-[#EDE9FE] text-[#6338E8] truncate max-w-[125px]">
                              {b.category || 'General'}
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="px-3 py-3 whitespace-nowrap align-middle">
                        <div className="flex items-center gap-1.5 font-semibold text-xs text-[#171B35] tabular-nums">
                          <CalendarIcon size={12} className="text-[#6338E8] shrink-0" />
                          <span>{formattedDate}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[11px] text-[#737995] mt-0.5 font-medium tabular-nums">
                          <ClockIcon size={12} className="text-[#8B93B0] shrink-0" />
                          <span>{b.startTime} - {b.endTime}</span>
                        </div>
                        {conflictInfo?.exceedsCapacity ? (
                          <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                            Conflict: {conflictInfo.peakConcurrentDemand}/{conflictInfo.totalCapacity}
                          </span>
                        ) : conflictInfo?.hasOverlap ? (
                          <span className="inline-flex items-center gap-1 mt-1 px-1.5 py-0.5 rounded text-[10px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            Overlaps {conflictInfo.conflictingBookings.length}
                          </span>
                        ) : null}
                      </td>

                      {/* Quantity */}
                      <td className="px-2.5 py-3 text-center whitespace-nowrap align-middle">
                        <span className="px-2 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6338E8] font-semibold text-[11px] inline-block tabular-nums">
                          {b.quantity} {b.quantity === 1 ? 'Unit' : 'Units'}
                        </span>
                      </td>

                      {/* Purpose */}
                      <td className="px-3 py-3 align-middle">
                        <span className="truncate max-w-[115px] block text-xs text-[#334155] font-medium" title={b.purpose}>
                          {b.purpose}
                        </span>
                      </td>

                      {/* Status */}
                      <td className="px-3 py-3 whitespace-nowrap align-middle">
                        {b.status === 'Approved' ? (
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <svg className="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                            <span>Approved</span>
                          </span>
                        ) : b.status === 'Pending' ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-amber-50 text-amber-700 border border-amber-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                            <span>Pending</span>
                          </span>
                        ) : b.status === 'Rejected' ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-rose-50 text-rose-700 border border-rose-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                            <span>Rejected</span>
                          </span>
                        ) : b.status === 'Completed' ? (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-purple-50 text-purple-700 border border-purple-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                            <span>Completed</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-slate-400" />
                            <span>{b.status}</span>
                          </span>
                        )}
                      </td>

                      {/* Actions */}
                      <td className="px-3 py-3 text-right whitespace-nowrap align-middle">
                        <div className="inline-flex items-center justify-end gap-1.5">
                          <Link
                            href={`/admin/bookings/${b.id}`}
                            className="px-2.5 py-1.5 border border-[#E7E8F1] bg-white hover:bg-[#F5F6FC] text-[#171B35] text-[11px] font-semibold rounded-lg transition"
                          >
                            View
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
                                className="px-2.5 py-1.5 bg-[#16A34A] hover:bg-[#15803D] text-white text-[11px] font-semibold rounded-lg shadow-2xs transition cursor-pointer"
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
                                className="px-2.5 py-1.5 border border-[#FECDD3] bg-white text-[#E11D48] hover:bg-rose-50 text-[11px] font-semibold rounded-lg transition cursor-pointer"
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
      {/* New Booking Modal */}
      {createModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <form
            onSubmit={handleCreateBookingSubmit}
            className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-[#E7E8F1] space-y-4 animate-in zoom-in-95 duration-150"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#6338E8] text-[10px] font-bold uppercase tracking-wider">
                  New Reservation
                </span>
                <h3 className="text-lg font-bold text-[#171B35] mt-1">
                  Create Booking Request
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="p-1.5 rounded-xl text-[#737995] hover:text-[#171B35] hover:bg-[#F5F6FC] transition cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {newBookingError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-semibold">
                {newBookingError}
              </div>
            )}

            <div className="space-y-3 text-xs">
              <div>
                <label className="block font-semibold text-[#171B35] mb-1">Campus Resource *</label>
                <select
                  value={newBookingResourceId}
                  onChange={(e) => setNewBookingResourceId(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl font-medium text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                >
                  {resources.length === 0 ? (
                    <option value="">No campus resources available yet</option>
                  ) : (
                    resources.map((r) => (
                      <option key={r.id} value={r.id}>
                        {r.name} ({r.category} • {r.availableQuantity}/{r.totalQuantity} avail)
                      </option>
                    ))
                  )}
                </select>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#171B35] mb-1">Booking Date *</label>
                  <input
                    type="date"
                    min={getTodayIsoDate()}
                    value={newBookingDate}
                    onChange={(e) => setNewBookingDate(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl font-medium text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-[#171B35] mb-1">Quantity *</label>
                  <input
                    type="number"
                    min={1}
                    max={25}
                    value={newBookingQty}
                    onChange={(e) => setNewBookingQty(Math.max(1, Number(e.target.value) || 1))}
                    className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl font-medium text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-[#171B35] mb-1">Start Time *</label>
                  <select
                    value={newBookingStart}
                    onChange={(e) => setNewBookingStart(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl font-medium text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                  >
                    {STANDARD_TIME_OPTIONS.slice(0, -1).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-[#171B35] mb-1">End Time *</label>
                  <select
                    value={newBookingEnd}
                    onChange={(e) => setNewBookingEnd(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl font-medium text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                  >
                    {STANDARD_TIME_OPTIONS.slice(1).map((t) => (
                      <option key={t} value={t}>
                        {t}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-[#171B35] mb-1">Booking Purpose *</label>
                <input
                  type="text"
                  value={newBookingPurpose}
                  onChange={(e) => setNewBookingPurpose(e.target.value)}
                  placeholder="e.g. Department Workshop or Lab Session"
                  className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl font-medium text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                />
              </div>

              <div>
                <label className="block font-semibold text-[#171B35] mb-1">Notes (Optional)</label>
                <input
                  type="text"
                  value={newBookingNotes}
                  onChange={(e) => setNewBookingNotes(e.target.value)}
                  placeholder="Pickup desk or accessory instructions"
                  className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl font-medium text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                />
              </div>
            </div>

            <div className="flex items-center justify-end gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setCreateModalOpen(false)}
                className="px-4 py-2 border border-[#E7E8F1] hover:bg-[#F5F6FC] text-[#171B35] text-xs font-semibold rounded-xl cursor-pointer transition"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isCreatingBooking || resources.length === 0}
                className="px-5 py-2 bg-[#6338E8] hover:bg-[#5228D0] disabled:opacity-50 text-white text-xs font-semibold rounded-xl shadow-xs cursor-pointer transition"
              >
                {isCreatingBooking ? 'Creating...' : 'Create Booking'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
