'use client';

import React, { useState, useEffect, useMemo } from 'react';
import Link from 'next/link';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { authStore } from '@/store/auth-store';
import { Resource } from '@/types/resource';
import { getCategoryFallbackImage, getTodayIsoDate } from '@/lib/utils';

interface MatrixSlot {
  slotId: string;
  startTime: string;
  endTime: string;
  label: string;
}

const MATRIX_SLOTS: MatrixSlot[] = [
  { slotId: 'slot-1', startTime: '08:00 AM', endTime: '09:00 AM', label: '08:00 AM – 09:00 AM' },
  { slotId: 'slot-2', startTime: '09:00 AM', endTime: '10:00 AM', label: '09:00 AM – 10:00 AM' },
  { slotId: 'slot-3', startTime: '10:00 AM', endTime: '11:00 AM', label: '10:00 AM – 11:00 AM' },
  { slotId: 'slot-4', startTime: '11:00 AM', endTime: '12:00 PM', label: '11:00 AM – 12:00 PM' },
  { slotId: 'slot-5', startTime: '12:00 PM', endTime: '01:00 PM', label: '12:00 PM – 01:00 PM' },
  { slotId: 'slot-6', startTime: '02:00 PM', endTime: '03:00 PM', label: '02:00 PM – 03:00 PM' },
  { slotId: 'slot-7', startTime: '03:00 PM', endTime: '04:00 PM', label: '03:00 PM – 04:00 PM' },
  { slotId: 'slot-8', startTime: '04:00 PM', endTime: '05:00 PM', label: '04:00 PM – 05:00 PM' },
  { slotId: 'slot-9', startTime: '05:00 PM', endTime: '06:00 PM', label: '05:00 PM – 06:00 PM' },
  { slotId: 'slot-10', startTime: '06:00 PM', endTime: '07:00 PM', label: '06:00 PM – 07:00 PM' },
];

function getCategoryIcon(catName: string) {
  const c = (catName || '').toLowerCase();
  if (c.includes('camera')) {
    return (
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    );
  }
  if (c.includes('laptop')) {
    return (
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
      </svg>
    );
  }
  if (c.includes('projector')) {
    return (
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <rect x="2" y="7" width="20" height="10" rx="2" />
        <circle cx="16" cy="12" r="3" />
        <path d="M5 12h2M5 15h1M18 15h1" />
      </svg>
    );
  }
  if (c.includes('meeting') || c.includes('room')) {
    return (
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
      </svg>
    );
  }
  if (c.includes('lab') || c.includes('science')) {
    return (
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.414 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
      </svg>
    );
  }
  if (c.includes('sport')) {
    return (
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a14.5 14.5 0 000 20M12 2a14.5 14.5 0 010 20M2 12h20" />
      </svg>
    );
  }
  return (
    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
      <polygon points="12 2 2 7 12 12 22 7 12 2" />
      <polyline points="2 17 12 22 22 17" />
      <polyline points="2 12 12 17 22 12" />
    </svg>
  );
}

function getAssetCode(resource: Resource): string {
  const id = String(resource.id || '').trim();
  if (!id) return '#ASSET';
  return id.length <= 10 ? `#${id.toUpperCase()}` : `#${id.slice(-6).toUpperCase()}`;
}

function getSingularCategory(category: string): string {
  const c = category.toLowerCase();
  if (c.includes('camera')) return 'Camera';
  if (c.includes('laptop')) return 'Laptop';
  if (c.includes('projector')) return 'Projector';
  if (c.includes('meeting') || c.includes('room')) return 'Meeting Room';
  if (c.includes('lab')) return 'Lab Equipment';
  if (c.includes('sport')) return 'Sports Equipment';
  return category;
}

export default function AvailabilityPage() {
  const [mounted, setMounted] = useState(false);
  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const [selectedDate, setSelectedDate] = useState(() => getTodayIsoDate());
  const [bookingsTick, setBookingsTick] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'name' | 'available' | 'newest'>('name');
  const [resources, setResources] = useState<Resource[]>(() => resourceStore.getAll());

  const [activeSlotModal, setActiveSlotModal] = useState<{
    resource: Resource;
    startTime: string;
    endTime: string;
    slotLabel: string;
    remaining: number;
  } | null>(null);
  const [bookQty, setBookQty] = useState(1);
  const [bookPurpose, setBookPurpose] = useState('Coursework & Academic Project');
  const [submittingSlot, setSubmittingSlot] = useState(false);
  const [bookingStatus, setBookingStatus] = useState<{ success?: string; error?: string } | null>(null);

  useEffect(() => {
    setMounted(true);
    fetchResourcesFromApi();
    fetchBookingsFromApi();

    const unsubscribe = resourceStore.subscribe(() => {
      setResources(resourceStore.getAll());
    });
    const unsubBookings = bookingStore.subscribe(() => {
      setBookingsTick((t) => t + 1);
    });
    return () => {
      unsubscribe();
      unsubBookings();
    };
  }, []);

  const standardCategories = [
    'Cameras',
    'Laptops',
    'Projectors',
    'Meeting Rooms',
    'Laboratory Equipment',
    'Sports Equipment',
  ];

  const allLocations = useMemo(() => {
    return Array.from(new Set(resources.map((r) => r.location).filter(Boolean)));
  }, [resources]);

  const formattedDate = useMemo(() => {
    try {
      const d = new Date(`${selectedDate}T00:00:00`);
      if (isNaN(d.getTime())) return selectedDate;
      const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
      return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`;
    } catch {
      return selectedDate;
    }
  }, [selectedDate]);

  // Filter & Sort Resources
  const filteredResources = useMemo(() => {
    let list = [...resources];

    list.sort((a, b) => {
      if (sortBy === 'name') return a.name.localeCompare(b.name);
      if (sortBy === 'available') return b.availableQuantity - a.availableQuantity;
      return 0;
    });

    // Category filter
    if (selectedCategory !== 'All') {
      list = list.filter((r) =>
        r.category.toLowerCase().includes(selectedCategory.toLowerCase().trim())
      );
    }

    // Location filter
    if (selectedLocation !== 'All') {
      list = list.filter((r) => r.location === selectedLocation);
    }

    // Search query filter
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q)
      );
    }

    return list;
  }, [resources, selectedCategory, selectedLocation, searchQuery, sortBy]);

  const getResourceSlotData = (resource: Resource, slot: MatrixSlot) => {
    const check = bookingStore.checkAvailability(
      resource.id,
      selectedDate,
      slot.startTime,
      slot.endTime,
      1
    );

    if (!check.isAvailable || check.remainingQuantity === 0) {
      return { status: 'booked' as const, remaining: 0, label: 'Fully Booked' };
    }
    if (check.remainingQuantity < resource.totalQuantity) {
      return {
        status: 'partial' as const,
        remaining: check.remainingQuantity,
        label: 'Partially Reserved',
      };
    }
    return {
      status: 'available' as const,
      remaining: check.remainingQuantity,
      label: 'Available',
    };
  };

  const kpiStats = useMemo(() => {
    let free = 0;
    let partial = 0;
    let booked = 0;

    filteredResources.forEach((res) => {
      MATRIX_SLOTS.forEach((slot) => {
        const slotData = getResourceSlotData(res, slot);
        if (slotData.status === 'available') free++;
        else if (slotData.status === 'partial') partial++;
        else if (slotData.status === 'booked') booked++;
      });
    });

    return { free, partial, booked };
  }, [filteredResources, selectedDate, resources, bookingsTick]);

  // Instant booking submission
  const handleSlotBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeSlotModal || submittingSlot) return;
    setBookingStatus(null);
    setSubmittingSlot(true);

    const currentUser = authStore.getState().user;
    const result = await bookingStore.createBookingAsync({
      resourceId: activeSlotModal.resource.id,
      resourceName: activeSlotModal.resource.name,
      userId: currentUser?.id,
      userName: currentUser?.name || 'Student Member',
      userEmail: currentUser?.email || '',
      department: currentUser?.department || 'General Academic',
      date: selectedDate,
      startTime: activeSlotModal.startTime,
      endTime: activeSlotModal.endTime,
      quantity: Number(bookQty),
      purpose: bookPurpose,
    });

    setSubmittingSlot(false);

    if (result.success && result.booking) {
      setBookingStatus({ success: result.booking.bookingReference });
      setTimeout(() => {
        setActiveSlotModal(null);
        setBookingStatus(null);
      }, 1600);
    } else {
      setBookingStatus({ error: result.error || 'Failed to confirm reservation.' });
    }
  };

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-16 bg-white rounded-2xl w-1/3 border border-[#E7E8F1]" />
        <div className="h-28 bg-white rounded-3xl border border-[#E7E8F1]" />
        <div className="h-64 bg-white rounded-3xl border border-[#E7E8F1]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <span className="inline-block px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6338E8] text-[11px] font-bold uppercase tracking-wider mb-2">
            Resource Availability
          </span>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#171B35] tracking-tight">
            Check Availability
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] font-normal mt-1">
            View real-time availability, explore time slots, and reserve equipment instantly.
          </p>
        </div>

        <div className="flex items-center gap-2.5 sm:gap-3 flex-wrap">
          {/* Card 1: Free Slots (Green) */}
          <div className="bg-white border border-[#E7E8F1] rounded-2xl px-4 py-2.5 shadow-2xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p className="text-xl font-bold text-[#171B35] tabular-nums leading-none">{kpiStats.free}</p>
              <p className="text-[11px] font-medium text-[#737995] mt-1">Free Slots</p>
            </div>
          </div>

          {/* Card 2: Partially Reserved (Amber) */}
          <div className="bg-white border border-[#E7E8F1] rounded-2xl px-4 py-2.5 shadow-2xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p className="text-xl font-bold text-[#171B35] tabular-nums leading-none">{kpiStats.partial}</p>
              <p className="text-[11px] font-medium text-[#737995] mt-1">Partially Reserved</p>
            </div>
          </div>

          {/* Card 3: Fully Booked (Rose) */}
          <div className="bg-white border border-[#E7E8F1] rounded-2xl px-4 py-2.5 shadow-2xs flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-rose-50 text-rose-600 flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <p className="text-xl font-bold text-[#171B35] tabular-nums leading-none">{kpiStats.booked}</p>
              <p className="text-[11px] font-medium text-[#737995] mt-1">Fully Booked</p>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-[#E7E8F1] shadow-2xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* 1. Search input */}
          <div className="relative">
            <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search equipment or room..."
              className="w-full pl-9 pr-4 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] placeholder-[#737995] bg-[#F8F9FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
            />
          </div>

          <div>
            <input
              type="date"
              aria-label="Reservation date"
              min={todayIso}
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-3.5 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm font-semibold text-[#171B35] bg-[#F8F9FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition cursor-pointer"
            />
          </div>

          <div className="relative">
            <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
            </div>
            <select
              value={selectedLocation}
              onChange={(e) => setSelectedLocation(e.target.value)}
              className="w-full pl-9 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium appearance-none cursor-pointer"
            >
              <option value="All">All Locations</option>
              {allLocations.map((loc) => (
                <option key={loc} value={loc}>
                  {loc}
                </option>
              ))}
            </select>
            <div className="absolute right-3.5 top-3 text-[#737995] pointer-events-none">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>

          <div className="relative">
            <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
              </svg>
            </div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full pl-9 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium appearance-none cursor-pointer"
            >
              <option value="name">Sort: Name (A–Z)</option>
              <option value="available">Sort: Most Available</option>
              <option value="newest">Sort: Newest</option>
            </select>
            <div className="absolute right-3.5 top-3 text-[#737995] pointer-events-none">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1">
          {/* All Spaces & Kits */}
          <button
            type="button"
            onClick={() => setSelectedCategory('All')}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 ${
              selectedCategory === 'All'
                ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
                : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
            }`}
          >
            All Spaces & Kits
          </button>

          {/* Standard Category Pills with Vector Line Icons */}
          {standardCategories.map((cat) => {
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
                    : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
                }`}
              >
                <span className={isActive ? 'text-white' : 'text-[#737995]'}>
                  {getCategoryIcon(cat)}
                </span>
                <span>{cat}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 3. Resource Availability Cards List */}
      <div className="space-y-4">
        {filteredResources.length === 0 ? (
          <div className="bg-white rounded-3xl border border-[#E7E8F1] p-12 text-center shadow-2xs">
            <div className="w-14 h-14 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center mx-auto mb-3.5">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <h3 className="text-base font-bold text-[#171B35]">
              {resources.length === 0 ? 'No Campus Equipment Available Yet' : 'No Matching Equipment Found'}
            </h3>
            <p className="text-xs text-[#737995] mt-1.5 max-w-md mx-auto leading-relaxed">
              {resources.length === 0
                ? 'Your university has not enrolled any equipment kits or rooms yet. Once your campus administrator adds inventory, live hourly time slots will appear here.'
                : `No campus resources match the selected category, location, or search query for ${formattedDate}.`}
            </p>
            <div className="flex items-center justify-center gap-3 mt-5 flex-wrap">
              {resources.length === 0 ? (
                <>
                  <Link
                    href="/bookings/new"
                    className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white rounded-xl text-xs font-bold shadow-xs transition"
                  >
                    + Request Custom Booking
                  </Link>
                  <Link
                    href="/resources"
                    className="px-4 py-2 border border-[#E7E8F1] hover:bg-[#F5F6FC] text-[#171B35] rounded-xl text-xs font-bold transition"
                  >
                    Browse Catalog
                  </Link>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    setSelectedCategory('All');
                    setSelectedLocation('All');
                  }}
                  className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white rounded-xl text-xs font-bold transition cursor-pointer"
                >
                  Reset Availability Filters
                </button>
              )}
            </div>
          </div>
        ) : (
          filteredResources.map((res) => {
            const assetCode = getAssetCode(res);
            const singularCat = getSingularCategory(res.category);

            // Real inventory numbers
            const freeCount = res.availableQuantity;
            const totalCount = res.totalQuantity;

            return (
              <div
                key={res.id}
                className="bg-white rounded-3xl border border-[#E7E8F1] p-5 shadow-2xs hover:shadow-md transition-all duration-200 space-y-4"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  {/* Left side details */}
                  <div className="flex items-center gap-3.5 min-w-0">
                    {/* Thumbnail */}
                    <Link
                      href={`/resources/${res.id}`}
                      className="w-14 h-14 rounded-2xl bg-[#F8F9FD] border border-[#E7E8F1] overflow-hidden flex items-center justify-center shrink-0"
                    >
                      <img
                        src={res.imageUrl || getCategoryFallbackImage(res.category, res.name)}
                        alt={res.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>

                    {/* Metadata & Title */}
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="px-2.5 py-0.5 rounded-lg bg-[#EDE9FE] text-[#6338E8] text-[11px] font-bold">
                          {singularCat}
                        </span>
                        <span className="text-[11px] font-mono font-medium text-[#737995]">
                          {assetCode}
                        </span>
                        <div className="flex items-center gap-1 text-xs text-[#737995]">
                          <svg className="w-3.5 h-3.5 text-[#737995] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>{res.location}</span>
                        </div>
                      </div>

                      <Link
                        href={`/resources/${res.id}`}
                        className="block text-base sm:text-lg font-bold text-[#171B35] hover:text-[#6338E8] tracking-tight mt-1 truncate transition"
                      >
                        {res.name}
                      </Link>
                    </div>
                  </div>

                  {/* Right side controls */}
                  <div className="flex items-center gap-3 self-end md:self-center shrink-0">
                    {/* Inventory counter */}
                    <div className="flex items-center gap-2 pr-1">
                      <div className="w-7 h-7 rounded-lg bg-[#EDE9FE] text-[#8B5CF6] flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <polygon points="12 2 2 7 12 12 22 7 12 2" />
                          <polyline points="2 17 12 22 22 17" />
                          <polyline points="2 12 12 17 22 12" />
                        </svg>
                      </div>
                      <div className="text-right">
                        <p className="text-[10px] text-[#737995] font-medium leading-tight">Inventory</p>
                        <p className="text-xs font-bold text-[#171B35] tabular-nums">
                          <span className="text-emerald-600 font-bold">{freeCount}</span> / {totalCount} Free
                        </p>
                      </div>
                    </div>

                    {/* Book Now Button */}
                    <Link
                      href={`/bookings/new?resourceId=${res.id}&date=${selectedDate}`}
                      className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white text-xs font-bold rounded-xl shadow-sm shadow-[#6338E8]/20 transition flex items-center gap-1.5 cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                      <span>Book Now</span>
                    </Link>

                    {/* Resource Specifications Link */}
                    <Link
                      href={`/resources/${res.id}`}
                      title="Inspect specifications & booking rules"
                      className="w-8 h-8 rounded-xl border border-[#E7E8F1] text-[#737995] hover:text-[#6338E8] hover:border-[#6338E8]/30 hover:bg-[#F5F6FC] flex items-center justify-center transition"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                    </Link>
                  </div>
                </div>

                <div className="flex items-center justify-between text-xs pt-2 border-t border-[#E7E8F1]">
                  <div className="flex items-center gap-1.5 font-semibold text-[#171B35]">
                    <svg className="w-3.5 h-3.5 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <span>Available Time Slots &ndash; {formattedDate}</span>
                  </div>

                  <div className="hidden sm:flex items-center gap-1.5 text-[#737995] text-[11px] font-medium">
                    <span>Click any available time slot to book instantly</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
                  {MATRIX_SLOTS.map((slot) => {
                    const slotData = getResourceSlotData(res, slot);
                    const isAvailable = slotData.status === 'available';
                    const isPartial = slotData.status === 'partial';
                    const isBooked = slotData.status === 'booked';

                    return (
                      <button
                        key={slot.slotId}
                        type="button"
                        disabled={isBooked}
                        onClick={() => {
                          if (!isBooked) {
                            setActiveSlotModal({
                              resource: res,
                              startTime: slot.startTime,
                              endTime: slot.endTime,
                              slotLabel: slot.label,
                              remaining: slotData.remaining,
                            });
                          }
                        }}
                        className={`rounded-2xl p-3 text-left transition-all duration-150 flex flex-col justify-between ${
                          isAvailable
                            ? 'bg-[#ECFDF5]/80 border border-[#A7F3D0] hover:border-[#34D399] hover:shadow-xs cursor-pointer'
                            : isPartial
                            ? 'bg-[#FFFBEB]/90 border border-[#FDE68A] hover:border-[#FBBF24] hover:shadow-xs cursor-pointer'
                            : 'bg-[#FEF2F2]/80 border border-[#FECACA] cursor-not-allowed opacity-90'
                        }`}
                      >
                        {/* Slot Time Range */}
                        <span className="text-xs font-bold text-[#171B35] tabular-nums leading-tight">
                          {slot.label}
                        </span>

                        {/* Status Row with Dot Indicator */}
                        <div className="flex items-center gap-1.5 mt-2">
                          <span
                            className={`w-2 h-2 rounded-full shrink-0 ${
                              isAvailable
                                ? 'bg-[#10B981]'
                                : isPartial
                                ? 'bg-[#F59E0B]'
                                : 'bg-[#EF4444]'
                            }`}
                          />
                          <span
                            className={`text-[11px] font-semibold ${
                              isAvailable
                                ? 'text-[#047857]'
                                : isPartial
                                ? 'text-[#D97706]'
                                : 'text-[#DC2626]'
                            }`}
                          >
                            {slotData.label}
                          </span>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            );
          })
        )}
      </div>

      {activeSlotModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E7E8F1] relative animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-[#E7E8F1]">
              <div>
                <span className="text-[11px] font-mono font-bold text-[#6338E8] bg-[#EDE9FE] px-2.5 py-0.5 rounded-lg">
                  {getAssetCode(activeSlotModal.resource)}
                </span>
                <h3 className="text-lg font-bold text-[#171B35] mt-1.5">
                  Reserve {activeSlotModal.resource.name}
                </h3>
                <p className="text-xs text-[#737995] font-medium mt-0.5">
                  {formattedDate} &bull; {activeSlotModal.slotLabel}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveSlotModal(null)}
                className="w-8 h-8 rounded-xl border border-[#E7E8F1] text-[#737995] hover:text-[#171B35] hover:bg-slate-50 flex items-center justify-center transition cursor-pointer"
              >
                ✕
              </button>
            </div>

            {bookingStatus?.success ? (
              <div className="py-8 text-center space-y-2">
                <div className="w-12 h-12 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto text-xl font-bold">
                  ✓
                </div>
                <h4 className="font-black text-[#171B35] text-base">Slot Reserved Successfully!</h4>
                <p className="text-xs text-[#737995]">
                  Reservation reference:{' '}
                  <span className="font-mono font-bold text-[#6338E8]">
                    {bookingStatus.success}
                  </span>
                </p>
              </div>
            ) : (
              <form onSubmit={handleSlotBookingSubmit} className="space-y-4 pt-4 text-xs">
                {bookingStatus?.error && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 font-medium">
                    {bookingStatus.error}
                  </div>
                )}

                <div>
                  <label className="font-bold text-[#171B35] block mb-1.5">
                    Quantity Needed (Max: {activeSlotModal.remaining})
                  </label>
                  <input
                    type="number"
                    min={1}
                    max={activeSlotModal.remaining}
                    required
                    value={bookQty}
                    onChange={(e) => setBookQty(Number(e.target.value))}
                    className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] font-bold"
                  />
                  <p className="text-[11px] text-[#737995] mt-1 font-medium">
                    Up to {activeSlotModal.remaining} units can be checked out during this slot.
                  </p>
                </div>

                <div>
                  <label className="font-bold text-[#171B35] block mb-1.5">
                    Booking Purpose / Coursework
                  </label>
                  <input
                    type="text"
                    required
                    value={bookPurpose}
                    onChange={(e) => setBookPurpose(e.target.value)}
                    placeholder="e.g. Capstone Cinematography or AI Lab Training"
                    className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] font-medium"
                  />
                </div>

                <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E7E8F1]">
                  <button
                    type="button"
                    onClick={() => setActiveSlotModal(null)}
                    className="px-4 py-2 border border-[#E7E8F1] rounded-xl text-xs font-bold text-[#737995] hover:bg-[#F5F6FC] cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    disabled={submittingSlot}
                    className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] disabled:opacity-50 text-white text-xs font-bold rounded-xl shadow-sm shadow-[#6338E8]/20 transition cursor-pointer"
                  >
                    {submittingSlot ? 'Confirming...' : 'Confirm Slot'}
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
