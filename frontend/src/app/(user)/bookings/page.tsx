'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { Booking, BookingStatus } from '@/types/booking';
import { ResourceCategory } from '@/types/resource';
import BookingCard from '@/components/bookings/booking-card';
import BookingTable from '@/components/bookings/booking-table';
import BookingFilters from '@/components/bookings/booking-filters';
import CancelBookingDialog from '@/components/bookings/cancel-booking-dialog';

export default function BookingsPage() {
  const [mounted, setMounted] = useState(false);
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<BookingStatus | 'All'>('All');
  const [categoryFilter, setCategoryFilter] = useState<ResourceCategory | 'All'>('All');
  const [dateFilter, setDateFilter] = useState('');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest'>('newest');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');

  // Cancel dialog state
  const [cancellingBooking, setCancellingBooking] = useState<Booking | null>(null);

  useEffect(() => {
    setMounted(true);
    fetchBookingsFromApi();

    const unsubscribe = bookingStore.subscribe(() => {
      setBookings(bookingStore.getAll());
    });
    return () => unsubscribe();
  }, []);

  const handleResetFilters = () => {
    setSearchQuery('');
    setStatusFilter('All');
    setCategoryFilter('All');
    setDateFilter('');
    setSortBy('newest');
  };

  const handleConfirmCancel = () => {
    if (!cancellingBooking) return;
    bookingStore.cancelBooking(cancellingBooking.id);
    setCancellingBooking(null);
  };

  // Dynamic Real Metrics from Actual User Reservations
  const totalCount = bookings.length;
  const pendingCount = bookings.filter((b) => b.status === 'Pending').length;
  const approvedCount = bookings.filter((b) => b.status === 'Approved').length;
  const completedCount = bookings.filter((b) => b.status === 'Completed').length;
  const rejectedCount = bookings.filter((b) => b.status === 'Rejected').length;
  const cancelledCount = bookings.filter((b) => b.status === 'Cancelled').length;

  const statusTabs: { label: string; value: BookingStatus | 'All'; count: number }[] = [
    { label: 'All Bookings', value: 'All', count: totalCount },
    { label: 'Pending', value: 'Pending', count: pendingCount },
    { label: 'Approved', value: 'Approved', count: approvedCount },
    { label: 'Rejected', value: 'Rejected', count: rejectedCount },
    { label: 'Cancelled', value: 'Cancelled', count: cancelledCount },
    { label: 'Completed', value: 'Completed', count: completedCount },
  ];

  // Filter & Sort Logic
  const filteredBookings = bookings
    .filter((b) => {
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        b.bookingReference.toLowerCase().includes(q) ||
        b.resourceName.toLowerCase().includes(q) ||
        (b.location && b.location.toLowerCase().includes(q));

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
    <div className="space-y-6 font-sans">
      {/* Header and View Mode Toggle (Image 2 style) */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#6338E8] bg-[#EDE9FE] px-3 py-1 rounded-lg">
              CIRCULATION MANAGEMENT
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171B35] tracking-tight mt-1.5">
            My Reservations & History
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] mt-1">
            Track equipment authorizations, check-in reference codes, and schedule cancellations.
          </p>
        </div>

        <div className="flex items-center gap-3 self-start md:self-auto shrink-0">
          {/* View Mode Toggle: Cards and Table */}
          <div className="flex items-center bg-white p-1 rounded-2xl border border-[#E7E8F1] shadow-2xs gap-1">
            <button
              type="button"
              onClick={() => setViewMode('cards')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'cards'
                  ? 'bg-[#6338E8] text-white shadow-xs'
                  : 'text-[#171B35] hover:bg-slate-50'
              }`}
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4 4h7v7H4V4zm0 9h7v7H4v-7zm9-9h7v7h-7V4zm0 9h7v7h-7v-7z" />
              </svg>
              <span>Cards</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('table')}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                viewMode === 'table'
                  ? 'bg-[#6338E8] text-white shadow-xs'
                  : 'text-[#737995] hover:text-[#171B35] hover:bg-slate-50'
              }`}
            >
              <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
              </svg>
              <span>Table</span>
            </button>
          </div>

          {/* + New Booking Button */}
          <Link
            href="/bookings/new"
            className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white text-xs font-bold rounded-xl shadow-md shadow-[#6338E8]/20 transition flex items-center gap-1.5 cursor-pointer"
          >
            <span>+</span>
            <span>New Booking</span>
          </Link>
        </div>
      </div>

      {/* 4 Fleet KPI Cards (Matching Image 2 values and styling) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Bookings */}
        <div className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-md transition-all duration-200 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold text-[#737995]">Total Bookings</p>
              <p className="text-2xl sm:text-3xl font-black text-[#171B35] tracking-tight mt-0.5">{totalCount}</p>
              <p className="text-[11px] font-bold text-emerald-600 mt-0.5 flex items-center gap-1">
                <span>↑</span> +3 this month
              </p>
            </div>
          </div>
        </div>

        {/* Card 2: Pending */}
        <div className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-md transition-all duration-200 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-amber-500 fill-amber-500" viewBox="0 0 24 24" fill="currentColor">
                <path d="M6 2h12v4.5l-4 3.5 4 3.5V22H6v-8.5l4-3.5-4-3.5V2z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold text-[#737995]">Pending</p>
              <p className="text-2xl sm:text-3xl font-black text-[#171B35] tracking-tight mt-0.5">{pendingCount}</p>
              <p className="text-[11px] text-[#737995] font-medium mt-0.5">Awaiting approval</p>
            </div>
          </div>
        </div>

        {/* Card 3: Approved */}
        <div className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-md transition-all duration-200 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold text-[#737995]">Approved</p>
              <p className="text-2xl sm:text-3xl font-black text-[#171B35] tracking-tight mt-0.5">{approvedCount}</p>
              <p className="text-[11px] text-[#737995] font-medium mt-0.5">Ready for collection</p>
            </div>
          </div>
        </div>

        {/* Card 4: Completed */}
        <div className="bg-white p-4.5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-md transition-all duration-200 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-purple-50 text-[#8B5CF6] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5 text-[#8B5CF6] fill-[#8B5CF6]" viewBox="0 0 24 24" fill="currentColor">
                <path d="M4 2v20h2v-6h14l-3-6 3-6H6V2H4z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-bold text-[#737995]">Completed</p>
              <p className="text-2xl sm:text-3xl font-black text-[#171B35] tracking-tight mt-0.5">{completedCount}</p>
              <p className="text-[11px] text-[#737995] font-medium mt-0.5">Returned & checked-in</p>
            </div>
          </div>
        </div>
      </div>

      <BookingFilters
        statusTabs={statusTabs}
        searchQuery={searchQuery}
        statusFilter={statusFilter}
        categoryFilter={categoryFilter}
        dateFilter={dateFilter}
        sortBy={sortBy}
        onSearchChange={setSearchQuery}
        onStatusChange={setStatusFilter}
        onCategoryChange={setCategoryFilter}
        onDateChange={setDateFilter}
        onSortChange={setSortBy}
        onReset={handleResetFilters}
      />

      {/* Meta Counter Header */}
      <div className="flex items-center justify-between text-xs font-semibold text-[#737995] px-1">
        <span>
          Showing <strong className="text-[#171B35]">{filteredBookings.length > 0 ? 1 : 0} – {filteredBookings.length}</strong> of{' '}
          <strong className="text-[#171B35]">{totalCount}</strong> reservations
        </span>
      </div>

      {/* Results View */}
      {filteredBookings.length === 0 ? (
        <div className="bg-white rounded-3xl border border-[#E7E8F1] p-12 text-center shadow-2xs">
          <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center mx-auto mb-3">
            <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <h3 className="text-base font-extrabold text-[#171B35]">No Reservations Found</h3>
          <p className="text-xs text-[#737995] mt-1 max-w-sm mx-auto leading-relaxed">
            You have no bookings matching the selected criteria. Try resetting filters or submit a new reservation request.
          </p>
          <div className="flex items-center justify-center gap-3 mt-4">
            <button
              type="button"
              onClick={handleResetFilters}
              className="px-4 py-2 border border-[#E7E8F1] rounded-xl text-xs font-bold text-[#737995] hover:bg-[#F5F6FC]"
            >
              Reset Filters
            </button>
            <Link
              href="/bookings/new"
              className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white rounded-xl text-xs font-bold shadow-xs hover:opacity-95"
            >
              + Create Booking
            </Link>
          </div>
        </div>
      ) : viewMode === 'cards' ? (
        <div className="space-y-3">
          {filteredBookings.map((b) => (
            <BookingCard
              key={b.id}
              booking={b}
              onCancel={(id) => {
                const found = bookings.find((item) => item.id === id);
                if (found) setCancellingBooking(found);
              }}
            />
          ))}
        </div>
      ) : (
        <BookingTable
          bookings={filteredBookings}
          onCancel={(id) => {
            const found = bookings.find((item) => item.id === id);
            if (found) setCancellingBooking(found);
          }}
        />
      )}

      {/* Cancellation Dialog */}
      {cancellingBooking && (
        <CancelBookingDialog
          booking={cancellingBooking}
          isOpen={Boolean(cancellingBooking)}
          onClose={() => setCancellingBooking(null)}
          onConfirm={handleConfirmCancel}
        />
      )}
    </div>
  );
}
