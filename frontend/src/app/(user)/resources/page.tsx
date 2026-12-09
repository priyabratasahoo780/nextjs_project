'use client';

import React, { useState, useEffect } from 'react';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { authStore } from '@/store/auth-store';
import { Resource, ResourceCategory, ResourceStatus } from '@/types/resource';
import ResourceGrid from '@/components/resources/resource-grid';
import ResourceFilters from '@/components/resources/resource-filters';
import { STANDARD_TIME_OPTIONS } from '@/lib/constants';
import { getTodayIsoDate, getTomorrowIsoDate } from '@/lib/utils';

export default function ResourcesPage() {
  const [mounted, setMounted] = useState(false);
  const [resources, setResources] = useState<Resource[]>(() => resourceStore.getAll());
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<ResourceStatus | 'All'>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'name-asc' | 'name-desc' | 'availability' | 'quantity'>('name-asc');
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [currentPage, setCurrentPage] = useState(1);
  const [storeTick, setStoreTick] = useState(0);
  const itemsPerPage = 8;

  // Quick Reserve Modal State
  const [quickBookResource, setQuickBookResource] = useState<Resource | null>(null);
  const [quickDate, setQuickDate] = useState(() => getTomorrowIsoDate());
  const [quickStartTime, setQuickStartTime] = useState('09:00 AM');
  const [quickEndTime, setQuickEndTime] = useState('12:00 PM');
  const [quickQty, setQuickQty] = useState(1);
  const [quickPurpose, setQuickPurpose] = useState('Academic Project & Lab Session');
  const [quickSubmitting, setQuickSubmitting] = useState(false);
  const [quickBookingSuccess, setQuickBookingSuccess] = useState<string | null>(null);
  const [quickBookingError, setQuickBookingError] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    fetchResourcesFromApi();
    fetchBookingsFromApi();

    if (typeof window !== 'undefined') {
      const urlParams = new URLSearchParams(window.location.search);
      const q = urlParams.get('search');
      if (q) setSearchQuery(q);
      const cat = urlParams.get('category');
      if (cat) setSelectedCategory(cat as any);
    }

    const unsubscribe = resourceStore.subscribe(() => {
      setStoreTick((t) => t + 1);
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const filtered = resourceStore.filterResources({
      category: selectedCategory,
      status: selectedStatus,
      location: selectedLocation,
      searchQuery,
      sortBy,
    });
    setResources(filtered);
  }, [selectedCategory, selectedStatus, selectedLocation, sortBy, searchQuery, storeTick]);

  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedStatus, selectedLocation, sortBy, searchQuery]);

  const handleResetFilters = () => {
    setSelectedCategory('All');
    setSelectedStatus('All');
    setSelectedLocation('All');
    setSortBy('name-asc');
    setSearchQuery('');
    setCurrentPage(1);
  };

  // Dynamic Fleet Metrics from Real Inventory
  const allStoreResources = resourceStore.getAll();
  const totalAssetsCount = allStoreResources.reduce((sum, r) => sum + (r.totalQuantity || 1), 0);
  const availableNowCount = allStoreResources.reduce((sum, r) => sum + (r.availableQuantity || 0), 0);
  const inUseCount = Math.max(0, totalAssetsCount - availableNowCount);
  const maintenanceCount = allStoreResources.filter((r) => r.status === 'Maintenance').length;

  const handleQuickBookSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickBookResource || quickSubmitting) return;
    setQuickBookingError(null);
    setQuickSubmitting(true);

    const currentUser = authStore.getState().user;

    const result = await bookingStore.createBookingAsync({
      resourceId: quickBookResource.id,
      resourceName: quickBookResource.name,
      userId: currentUser?.id,
      userName: currentUser?.name || 'Student Member',
      userEmail: currentUser?.email || '',
      department: currentUser?.department || 'General Academic',
      date: quickDate,
      startTime: quickStartTime,
      endTime: quickEndTime,
      quantity: Number(quickQty),
      purpose: quickPurpose,
    });

    setQuickSubmitting(false);

    if (result.success && result.booking) {
      setQuickBookingSuccess(result.booking.bookingReference);
      setTimeout(() => {
        setQuickBookingSuccess(null);
        setQuickBookResource(null);
      }, 2000);
    } else {
      setQuickBookingError(result.error || 'Failed to reserve resource.');
    }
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

  const totalPages = Math.max(1, Math.ceil(resources.length / itemsPerPage));
  const safePage = Math.min(currentPage, totalPages);
  const startIdx = (safePage - 1) * itemsPerPage;
  const paginatedResources = resources.slice(startIdx, startIdx + itemsPerPage);

  return (
    <div className="space-y-6 font-sans">
      {/* Header & View Mode Toggle */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6338E8] bg-[#EDE9FE] px-3 py-1 rounded-full">
              Campus Inventory
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#171B35] tracking-tight mt-2">
            Browse Resources
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] mt-1">
            Discover and reserve lab spaces, media equipment kits, and computing assets in real-time.
          </p>
        </div>

        {/* View Switchers: Grid View and Table View */}
        <div className="flex items-center bg-white p-1 rounded-2xl border border-[#E7E8F1] self-start md:self-auto shrink-0 shadow-2xs gap-1">
          <button
            type="button"
            onClick={() => setViewMode('grid')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'grid'
                ? 'bg-[#6338E8] text-white shadow-xs'
                : 'text-[#171B35] hover:bg-slate-50'
            }`}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="currentColor">
              <path d="M4 4h7v7H4V4zm0 9h7v7H4v-7zm9-9h7v7h-7V4zm0 9h7v7h-7v-7z" />
            </svg>
            <span>Grid View</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('table')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
              viewMode === 'table'
                ? 'bg-[#6338E8] text-white shadow-xs'
                : 'text-[#737995] hover:text-[#171B35] hover:bg-slate-50'
            }`}
          >
            <svg className="w-3.5 h-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
            </svg>
            <span>Table View</span>
          </button>
        </div>
      </div>

      {/* Fleet Metric Strip (Image 2 style) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Total Assets */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-md transition-all duration-200 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737995]">Total Units</p>
              <p className="text-2xl sm:text-3xl font-bold text-[#171B35] tracking-tight tabular-nums mt-0.5">{totalAssetsCount}</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#EDE9FE] text-[#6338E8] font-semibold text-[11px] self-start mt-0.5 tabular-nums">
            {allStoreResources.length} Kits
          </span>
        </div>

        {/* Card 2: Available Now */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-md transition-all duration-200 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737995]">Available Now</p>
              <p className="text-2xl sm:text-3xl font-bold text-emerald-600 tracking-tight tabular-nums mt-0.5">{availableNowCount}</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 font-semibold text-[11px] border border-emerald-200 self-start mt-0.5">
            Ready
          </span>
        </div>

        {/* Card 3: In Active Use */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-md transition-all duration-200 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737995]">In Active Use</p>
              <p className="text-2xl sm:text-3xl font-bold text-amber-600 tracking-tight tabular-nums mt-0.5">{inUseCount}</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-amber-50 text-amber-700 font-semibold text-[11px] border border-amber-200 self-start mt-0.5">
            Checked Out
          </span>
        </div>

        {/* Card 4: Reserved / Maint. */}
        <div className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-md transition-all duration-200 flex items-center justify-between">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-purple-50 text-[#7C3AED] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-[#737995]">Maintenance</p>
              <p className="text-2xl sm:text-3xl font-bold text-[#171B35] tracking-tight tabular-nums mt-0.5">{maintenanceCount}</p>
            </div>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-purple-50 text-[#7C3AED] font-semibold text-[11px] border border-purple-200 self-start mt-0.5">
            Hold
          </span>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <ResourceFilters
        selectedCategory={selectedCategory}
        selectedStatus={selectedStatus}
        selectedLocation={selectedLocation}
        sortBy={sortBy}
        searchQuery={searchQuery}
        onCategoryChange={setSelectedCategory}
        onStatusChange={setSelectedStatus}
        onLocationChange={setSelectedLocation}
        onSortChange={setSortBy}
        onSearchChange={setSearchQuery}
        onReset={handleResetFilters}
      />

      {/* Results Header */}
      <div className="flex items-center justify-between text-xs text-[#737995] font-semibold px-1">
        <span>
          Showing{' '}
          <strong className="text-[#171B35] tabular-nums">
            {resources.length > 0 ? startIdx + 1 : 0} &ndash; {startIdx + paginatedResources.length}
          </strong>{' '}
          of <strong className="text-[#171B35] tabular-nums">{resources.length}</strong> resources
        </span>
      </div>

      {/* Main Grid View */}
      {viewMode === 'grid' ? (
        <ResourceGrid
          resources={paginatedResources}
          onQuickBook={(res) => setQuickBookResource(res)}
        />
      ) : (
        /* Table View */
        <div className="bg-white rounded-2xl border border-[#E7E8F1] shadow-2xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-[#F5F6FC] border-b border-[#E7E8F1] text-[10px] uppercase tracking-wider font-extrabold text-[#737995]">
                  <th className="py-3 px-4">Asset Details</th>
                  <th className="py-3 px-4">Category</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4">Availability</th>
                  <th className="py-3 px-4">Stock</th>
                  <th className="py-3 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E7E8F1]">
                {paginatedResources.map((res) => (
                  <tr key={res.id} className="hover:bg-[#F5F6FC]/60 transition">
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        {res.imageUrl ? (
                          <img
                            src={res.imageUrl}
                            alt={res.name}
                            className="w-10 h-10 rounded-xl object-contain bg-slate-50 p-1 border border-[#E7E8F1] shrink-0"
                          />
                        ) : (
                          <div className="w-10 h-10 rounded-xl bg-slate-100 flex items-center justify-center text-slate-400">
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                              <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                            </svg>
                          </div>
                        )}
                        <div>
                          <p className="font-extrabold text-[#171B35]">{res.name}</p>
                          <p className="text-[10px] text-[#737995] font-mono">#{res.id}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-bold text-[#6338E8] bg-[#EDE9FE] px-2.5 py-0.5 rounded-lg text-[10px]">
                        {res.category}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-[#737995] font-medium">{res.location}</td>
                    <td className="py-3 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          res.status === 'Available'
                            ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            : res.status === 'Partially Available'
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            res.status === 'Available' ? 'bg-emerald-500' : 'bg-rose-500'
                          }`}
                        />
                        {res.status}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-[#171B35]">
                      <span className="text-emerald-600">{res.availableQuantity}</span> / {res.totalQuantity}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setQuickBookResource(res)}
                        className="px-3.5 py-1.5 border border-[#6338E8] text-[#6338E8] hover:bg-[#6338E8] hover:text-white rounded-xl font-bold text-xs transition cursor-pointer"
                      >
                        Book Now
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {totalPages > 1 && (
        <div className="pt-6 pb-2 flex items-center justify-end gap-1.5 text-xs font-bold select-none">
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
            disabled={safePage === 1}
            className="w-8 h-8 rounded-xl border border-[#E7E8F1] bg-white text-[#737995] hover:text-[#171B35] hover:border-slate-300 flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-2xs"
            title="Previous page"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
            <button
              key={pageNum}
              type="button"
              onClick={() => setCurrentPage(pageNum)}
              className={`w-8 h-8 rounded-xl flex items-center justify-center transition font-bold tabular-nums cursor-pointer ${
                safePage === pageNum
                  ? 'bg-[#6338E8] text-white shadow-xs shadow-[#6338E8]/30'
                  : 'bg-white border border-[#E7E8F1] hover:bg-slate-50 text-[#171B35]'
              }`}
            >
              {pageNum}
            </button>
          ))}
          <button
            type="button"
            onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
            disabled={safePage === totalPages}
            className="w-8 h-8 rounded-xl border border-[#E7E8F1] bg-white text-[#737995] hover:text-[#171B35] hover:border-slate-300 flex items-center justify-center transition disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer shadow-2xs"
            title="Next page"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 5l7 7-7 7" />
            </svg>
          </button>
        </div>
      )}

      {/* Quick Reserve Modal */}
      {quickBookResource && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#171A35]/60 backdrop-blur-xs animate-in fade-in">
          <div className="bg-white rounded-3xl border border-[#E7E8F1] shadow-2xl max-w-lg w-full p-6 sm:p-7 space-y-5 animate-in zoom-in-95">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="text-[10px] font-mono text-[#6338E8] font-bold bg-[#EDE9FE] px-2 py-0.5 rounded">
                  #{quickBookResource.id}
                </span>
                <h3 className="text-base font-extrabold text-[#171B35] mt-1.5">
                  Reserve {quickBookResource.name}
                </h3>
                <p className="text-xs text-[#737995] mt-0.5">
                  Available in {quickBookResource.location} ({quickBookResource.availableQuantity} units free)
                </p>
              </div>
              <button
                type="button"
                onClick={() => setQuickBookResource(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-600 transition"
              >
                ✕
              </button>
            </div>

            {quickBookingSuccess ? (
              <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-center space-y-1">
                <p className="font-extrabold text-sm">Booking Reserved Successfully!</p>
                <p className="text-xs font-mono">Reference: {quickBookingSuccess}</p>
              </div>
            ) : (
              <form onSubmit={handleQuickBookSubmit} className="space-y-4 text-xs">
                {quickBookingError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-medium">
                    {quickBookingError}
                  </div>
                )}

                <div>
                  <label className="block text-[11px] font-bold text-[#171B35] uppercase tracking-wider mb-1">
                    Booking Date
                  </label>
                  <input
                    type="date"
                    required
                    value={quickDate}
                    onChange={(e) => setQuickDate(e.target.value)}
                    min={new Date().toISOString().split('T')[0]}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7E8F1] bg-[#F5F6FC] font-medium text-[#171B35] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#171B35] uppercase tracking-wider mb-1">
                      Start Time
                    </label>
                    <select
                      value={quickStartTime}
                      onChange={(e) => setQuickStartTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E7E8F1] bg-[#F5F6FC] font-medium text-[#171B35] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                    >
                      {STANDARD_TIME_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#171B35] uppercase tracking-wider mb-1">
                      End Time
                    </label>
                    <select
                      value={quickEndTime}
                      onChange={(e) => setQuickEndTime(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-[#E7E8F1] bg-[#F5F6FC] font-medium text-[#171B35] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                    >
                      {STANDARD_TIME_OPTIONS.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#171B35] uppercase tracking-wider mb-1">
                    Quantity Needed (Max {quickBookResource.availableQuantity})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={quickBookResource.availableQuantity}
                    required
                    value={quickQty}
                    onChange={(e) => setQuickQty(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7E8F1] bg-[#F5F6FC] font-medium text-[#171B35] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#171B35] uppercase tracking-wider mb-1">
                    Purpose / Coursework
                  </label>
                  <input
                    type="text"
                    required
                    value={quickPurpose}
                    onChange={(e) => setQuickPurpose(e.target.value)}
                    placeholder="e.g. Capstone Cinematography or AI Lab Training"
                    className="w-full px-3.5 py-2 rounded-xl border border-[#E7E8F1] bg-[#F5F6FC] font-medium text-[#171B35] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                  <button
                    type="button"
                    onClick={() => setQuickBookResource(null)}
                    className="px-4 py-2 rounded-xl border border-[#E7E8F1] text-[#737995] font-bold hover:bg-slate-50 transition"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={quickSubmitting}
                    className="px-5 py-2 bg-[#6338E8] hover:bg-[#5228D3] disabled:opacity-50 text-white font-bold rounded-xl shadow-md shadow-[#6338E8]/25 transition cursor-pointer"
                  >
                    {quickSubmitting ? 'Confirming...' : 'Confirm Booking'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
