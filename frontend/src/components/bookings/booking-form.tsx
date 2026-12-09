'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { authStore } from '@/store/auth-store';
import { Resource } from '@/types/resource';
import { Booking, AvailabilityResult, AlternativeSlotSuggestion } from '@/types/booking';
import { getTodayIsoDate } from '@/lib/utils';
import { STANDARD_TIME_OPTIONS } from '@/lib/constants';

interface BookingFormProps {
  initialResourceId?: string;
  initialDate?: string;
  onSuccess?: (booking: Booking) => void;
  onCancel?: () => void;
}

const CATEGORY_ITEMS = [
  { id: 'all', name: 'All Categories' },
  { id: 'Cameras', name: 'Cameras' },
  { id: 'Laptops', name: 'Laptops' },
  { id: 'Projectors', name: 'Projectors' },
  { id: 'Meeting Rooms', name: 'Meeting Rooms' },
  { id: 'Laboratory Equipment', name: 'Laboratory Equipment' },
  { id: 'Sports Equipment', name: 'Sports Equipment' },
];

const STANDARD_TIMES = STANDARD_TIME_OPTIONS;

export default function BookingForm({
  initialResourceId = '',
  initialDate = '',
  onSuccess,
  onCancel,
}: BookingFormProps) {
  const [resources, setResources] = useState<Resource[]>(() => resourceStore.getAll());
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [categorySearchText, setCategorySearchText] = useState<string>('');
  const [selectedResourceId, setSelectedResourceId] = useState<string>(initialResourceId);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Custom Unlisted Resource Request State
  const [isCustomMode, setIsCustomMode] = useState(false);
  const [customItemName, setCustomItemName] = useState('');
  const [customItemCategory, setCustomItemCategory] = useState('Cameras');
  const [customItemImage, setCustomItemImage] = useState<string>('');
  const [customItemLocation, setCustomItemLocation] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleCustomImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      setFormError('Image size must be less than 5MB.');
      return;
    }
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        setCustomItemImage(event.target.result as string);
        setFormError(null);
      }
    };
    reader.readAsDataURL(file);
  };

  // Form Fields
  const todayIso = useMemo(() => getTodayIsoDate(), []);
  const [date, setDate] = useState(() => (initialDate && initialDate >= getTodayIsoDate() ? initialDate : getTodayIsoDate()));
  const [startTime, setStartTime] = useState('09:00 AM');
  const [endTime, setEndTime] = useState('12:00 PM');
  const [activeQuickSlot, setActiveQuickSlot] = useState<string>('morning');
  const [quantity, setQuantity] = useState(1);
  const [purpose, setPurpose] = useState('');
  const [notes, setNotes] = useState('');

  // Availability & Submission State
  const [availabilityResult, setAvailabilityResult] = useState<AvailabilityResult | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchResourcesFromApi();
    fetchBookingsFromApi();
    const unsub = resourceStore.subscribe(() => {
      const all = resourceStore.getAll();
      setResources(all);
    });
    return () => unsub();
  }, []);

  // Set default resource to MacBook Pro or first resource if none selected
  useEffect(() => {
    if (!selectedResourceId && resources.length > 0) {
      const mac = resources.find((r) => r.name.toLowerCase().includes('macbook'));
      if (mac) {
        setSelectedResourceId(mac.id);
      } else {
        setSelectedResourceId(resources[0].id);
      }
    }
  }, [resources, selectedResourceId]);

  const selectedResource = useMemo(() => {
    return resources.find((r) => r.id === selectedResourceId) || resources[0] || null;
  }, [resources, selectedResourceId]);

  // Filtered resources for category selection
  const filteredResources = useMemo(() => {
    return resources.filter((r) => {
      if (selectedCategory !== 'All' && !r.category.toLowerCase().includes(selectedCategory.toLowerCase().trim())) {
        return false;
      }
      if (categorySearchText.trim()) {
        const q = categorySearchText.toLowerCase().trim();
        return (
          r.name.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q)
        );
      }
      return true;
    });
  }, [resources, selectedCategory, categorySearchText]);

  // Recalculate availability & alternative slot suggestions
  const [alternativeSlots, setAlternativeSlots] = useState<AlternativeSlotSuggestion[]>([]);

  useEffect(() => {
    if (selectedResourceId && date && startTime && endTime && !isCustomMode) {
      const result = bookingStore.checkAvailability(
        selectedResourceId,
        date,
        startTime,
        endTime,
        quantity
      );
      setAvailabilityResult(result);

      if (!result.isAvailable) {
        const alts = bookingStore.getAlternativeSlots(
          selectedResourceId,
          date,
          quantity,
          startTime,
          endTime
        );
        setAlternativeSlots(alts);
      } else {
        setAlternativeSlots([]);
      }
    } else {
      setAvailabilityResult(null);
      setAlternativeSlots([]);
    }
  }, [selectedResourceId, date, startTime, endTime, quantity, isCustomMode]);

  // Format date display (e.g. "20 Nov, 2026")
  const formattedDate = useMemo(() => {
    try {
      const parts = date.split('-');
      if (parts.length === 3) {
        const d = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, parseInt(parts[2]));
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        return `${d.getDate()} ${months[d.getMonth()]}, ${d.getFullYear()}`;
      }
      return date;
    } catch {
      return '20 Nov, 2026';
    }
  }, [date]);

  // Handle Quick Slots
  const handleSelectQuickSlot = (slotType: string) => {
    setActiveQuickSlot(slotType);
    if (slotType === 'morning') {
      setStartTime('09:00 AM');
      setEndTime('12:00 PM');
    } else if (slotType === 'afternoon') {
      setStartTime('01:00 PM');
      setEndTime('04:00 PM');
    } else if (slotType === 'late') {
      setStartTime('03:00 PM');
      setEndTime('06:00 PM');
    } else if (slotType === 'full') {
      setStartTime('09:00 AM');
      setEndTime('05:00 PM');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    // Custom Unlisted Item Submission Flow
    if (isCustomMode) {
      if (!customItemName.trim()) {
        setFormError('Please enter the name of the equipment or item you need.');
        return;
      }
      if (!customItemImage) {
        setFormError('Please upload an image or photo of the requested item.');
        return;
      }
      if (!date) {
        setFormError('Please select a valid booking date.');
        return;
      }
      if (!startTime || !endTime) {
        setFormError('Please select both start and end times.');
        return;
      }
      if (!purpose.trim()) {
        setFormError('Please describe the purpose of this booking.');
        return;
      }

      setIsSubmitting(true);
      const currentUser = authStore.getState().user;

      // 1. Create custom resource entry in resourceStore
      const newCustomResource = resourceStore.addResource({
        name: customItemName.trim(),
        category: customItemCategory,
        location: customItemLocation.trim() || 'Custom Requested Asset',
        description: `Custom equipment requested by ${currentUser?.name || 'Student'}. Purpose: ${purpose.trim()}`,
        totalQuantity: Math.max(quantity, 1),
        availableQuantity: Math.max(quantity, 1),
        status: 'Available',
        imageUrl: customItemImage,
        features: ['Student Custom Requested Item', customItemCategory],
      });

      // 2. Submit the booking request
      const res = await bookingStore.createBookingAsync({
        resourceId: newCustomResource.id,
        resourceName: newCustomResource.name,
        resourceImageUrl: customItemImage,
        date,
        startTime,
        endTime,
        quantity,
        purpose,
        notes: notes.trim()
          ? `[Custom Requested Item] ${notes.trim()}`
          : '[Custom Requested Item: Unlisted in catalogue]',
        userId: currentUser?.id,
        userName: currentUser?.name || 'Student Member',
        userEmail: currentUser?.email || '',
        department: currentUser?.department || 'General Academic',
      });

      setIsSubmitting(false);

      if (res.success && res.booking) {
        if (onSuccess) {
          onSuccess(res.booking);
        }
      } else {
        setFormError(res.error || 'Failed to submit reservation. Please try again.');
      }
      return;
    }

    if (!selectedResourceId) {
      setFormError('Please select a resource to reserve.');
      return;
    }
    if (!date) {
      setFormError('Please select a valid booking date.');
      return;
    }
    if (!startTime || !endTime) {
      setFormError('Please select both start and end times.');
      return;
    }
    if (!purpose.trim()) {
      setFormError('Please describe the purpose of this booking.');
      return;
    }

    setIsSubmitting(true);

    const currentUser = authStore.getState().user;
    const res = await bookingStore.createBookingAsync({
      resourceId: selectedResourceId,
      resourceName: selectedResource?.name,
      date,
      startTime,
      endTime,
      quantity,
      purpose,
      notes,
      userId: currentUser?.id,
      userName: currentUser?.name || 'Student Member',
      userEmail: currentUser?.email || '',
      department: currentUser?.department || 'General Academic',
    });

    setIsSubmitting(false);

    if (res.success && res.booking) {
      if (onSuccess) {
        onSuccess(res.booking);
      }
    } else {
      setFormError(res.error || 'Failed to submit reservation. Please try another slot.');
    }
  };

  // Category Icon Renderer (Pure Vector Line SVGs, Zero Emojis)
  const renderCategoryIcon = (catName: string) => {
    const c = catName.toLowerCase();
    if (c === 'all') {
      return (
        <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <rect x="3" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="3" width="7" height="7" rx="1.5" />
          <rect x="14" y="14" width="7" height="7" rx="1.5" />
          <rect x="3" y="14" width="7" height="7" rx="1.5" />
        </svg>
      );
    }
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
    return (
      <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
        <circle cx="12" cy="12" r="10" />
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 2a14.5 14.5 0 000 20M12 2a14.5 14.5 0 010 20M2 12h20" />
      </svg>
    );
  };

  const totalCapacityDisplay = selectedResource?.totalQuantity ?? 1;
  const availableUnitsDisplay = availabilityResult
    ? availabilityResult.remainingQuantity
    : selectedResource?.availableQuantity ?? totalCapacityDisplay;
  const peakBookedDisplay = availabilityResult
    ? availabilityResult.maxConcurrentBooked
    : Math.max(0, totalCapacityDisplay - availableUnitsDisplay);

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {formError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-800 flex items-center gap-2 animate-in fade-in duration-150">
          <svg className="w-4 h-4 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{formError}</span>
        </div>
      )}

      {/* 1. Select Resource Category (Shown when browsing catalogue) */}
      {!isCustomMode && (
        <div className="space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                  <polyline points="2 17 12 22 22 17" />
                  <polyline points="2 12 12 17 22 12" />
                </svg>
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#171B35]">Select Resource Category</h3>
                <p className="text-xs text-[#737995]">Filter campus assets by category or keyword.</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setIsCustomMode(true)}
              className="px-3.5 py-1.5 rounded-xl border border-[#E7E8F1] hover:border-[#6338E8] text-[#6338E8] font-bold text-xs bg-white transition shadow-2xs cursor-pointer flex items-center gap-1.5"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
              </svg>
              <span>Request Custom Item</span>
            </button>
          </div>

          {/* Category search/type input */}
          <div className="relative">
            <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input
              type="text"
              value={categorySearchText}
              onChange={(e) => setCategorySearchText(e.target.value)}
              placeholder="Filter by category, equipment name, or room..."
              className="w-full pl-9 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] placeholder-[#737995] bg-[#F8F9FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
            />
          </div>

          {/* Category Filter Pills (Vector SVGs only, No Emojis) */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar pt-1">
            {CATEGORY_ITEMS.map((item) => {
              const isActive =
                item.id === 'all'
                  ? selectedCategory === 'All'
                  : selectedCategory.toLowerCase() === item.name.toLowerCase();

              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedCategory(item.id === 'all' ? 'All' : item.name)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
                      : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
                  }`}
                >
                  <span className={isActive ? 'text-white' : 'text-[#737995]'}>
                    {renderCategoryIcon(item.id === 'all' ? 'all' : item.name)}
                  </span>
                  <span>{item.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. Select Resource / Equipment Kit * (Matching Image 2 + Custom Item Option) */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <polygon points="12 2 2 7 12 12 22 7 12 2" />
                <polyline points="2 17 12 22 22 17" />
                <polyline points="2 12 12 17 22 12" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#171B35]">
                {isCustomMode ? 'Request Custom / Unlisted Resource *' : 'Select Resource / Equipment Kit *'}
              </h3>
              <p className="text-xs text-[#737995]">
                {isCustomMode
                  ? 'Item not in catalogue? Enter details & upload a photo to request authorization.'
                  : 'Choose a specific asset from the catalogue.'}
              </p>
            </div>
          </div>

          {/* Toggle between Catalogue and Custom Item */}
          <div className="flex items-center gap-1.5 bg-[#F5F6FC] p-1 rounded-xl border border-[#E7E8F1]">
            <button
              type="button"
              onClick={() => setIsCustomMode(false)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                !isCustomMode
                  ? 'bg-white text-[#6338E8] shadow-xs'
                  : 'text-[#737995] hover:text-[#171B35]'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <rect x="3" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="3" width="7" height="7" rx="1.5" />
                <rect x="14" y="14" width="7" height="7" rx="1.5" />
                <rect x="3" y="14" width="7" height="7" rx="1.5" />
              </svg>
              <span>From Catalogue ({filteredResources.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setIsCustomMode(true)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 cursor-pointer ${
                isCustomMode
                  ? 'bg-[#6338E8] text-white shadow-xs'
                  : 'text-[#6338E8] hover:bg-white/60'
              }`}
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
              </svg>
              <span>+ Request Custom Item</span>
            </button>
          </div>
        </div>

        {isCustomMode ? (
          /* Custom / Unlisted Resource Request Form */
          <div className="bg-[#FAF9FF] border-2 border-dashed border-[#8B5CF6]/40 rounded-2xl p-5 sm:p-6 space-y-4 animate-in fade-in duration-200">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E8F1]">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-[#6338E8] animate-pulse" />
                <span className="text-xs font-black uppercase tracking-wider text-[#6338E8]">
                  Unlisted Item Reservation Request
                </span>
              </div>
              <span className="text-[11px] text-[#737995] font-medium">
                Not found in list? Admin will review and authorize
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Custom Item Name */}
              <div>
                <label className="block text-xs font-bold text-[#171B35] mb-1">
                  Item Name / Model *
                </label>
                <input
                  type="text"
                  required
                  value={customItemName}
                  onChange={(e) => setCustomItemName(e.target.value)}
                  placeholder="e.g. Sony FX3 Cinema Kit, Canon EOS R5, Drone..."
                  className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium"
                />
              </div>

              {/* Custom Category */}
              <div>
                <label className="block text-xs font-bold text-[#171B35] mb-1">
                  Item Category *
                </label>
                <select
                  value={customItemCategory}
                  onChange={(e) => setCustomItemCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium cursor-pointer"
                >
                  <option value="Cameras">Cameras & Video Gear</option>
                  <option value="Laptops">Laptops & Workstations</option>
                  <option value="Projectors">Projectors & Displays</option>
                  <option value="Meeting Rooms">Meeting Rooms & Studios</option>
                  <option value="Laboratory Equipment">Laboratory Equipment & Sensors</option>
                  <option value="Sports Equipment">Sports Equipment</option>
                  <option value="Other">Specialized / Other Hardware</option>
                </select>
              </div>
            </div>

            {/* Custom Image Upload */}
            <div>
              <label className="block text-xs font-bold text-[#171B35] mb-1">
                Upload Item Image / Reference Photo *
              </label>
              <p className="text-[11px] text-[#737995] mb-2">
                Upload a clear photo or specification image of the requested item for supervisor verification.
              </p>

              <input
                type="file"
                ref={fileInputRef}
                onChange={handleCustomImageUpload}
                accept="image/*"
                className="hidden"
              />

              {customItemImage ? (
                <div className="flex items-center gap-4 p-3.5 bg-white border border-emerald-200 rounded-2xl shadow-2xs">
                  <img
                    src={customItemImage}
                    alt="Uploaded item"
                    className="w-20 h-20 rounded-xl object-contain border border-[#E7E8F1] bg-[#F8F9FD] p-1 shrink-0"
                  />
                  <div className="flex-1 min-w-0">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2.5 py-0.5 rounded-full border border-emerald-200">
                      <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                        <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                      </svg>
                      Image Uploaded & Ready
                    </span>
                    <p className="text-xs font-bold text-[#171B35] mt-1.5 truncate">
                      {customItemName || 'Custom Requested Asset'}
                    </p>
                    <div className="flex items-center gap-3 mt-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        className="text-xs text-[#6338E8] font-bold hover:underline cursor-pointer"
                      >
                        Change Photo
                      </button>
                      <span className="text-slate-300">&bull;</span>
                      <button
                        type="button"
                        onClick={() => setCustomItemImage('')}
                        className="text-xs text-rose-600 font-bold hover:underline cursor-pointer"
                      >
                        Remove Photo
                      </button>
                    </div>
                  </div>
                </div>
              ) : (
                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[#D8B4FE] hover:border-[#6338E8] bg-white rounded-2xl p-6 text-center cursor-pointer transition flex flex-col items-center justify-center gap-2 group"
                >
                  <div className="w-12 h-12 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center group-hover:scale-105 transition-transform duration-200">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <div>
                    <p className="text-xs sm:text-sm font-bold text-[#171B35]">
                      Click to upload item photo from device
                    </p>
                    <p className="text-[11px] text-[#737995] mt-0.5">
                      Supports JPG, PNG, WebP up to 5MB
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Custom Location / Lab */}
            <div>
              <label className="block text-xs font-bold text-[#171B35] mb-1">
                Preferred Campus Location / Lab (Optional)
              </label>
              <input
                type="text"
                value={customItemLocation}
                onChange={(e) => setCustomItemLocation(e.target.value)}
                placeholder="e.g. Media Lab, Innovation Studio, Block C Hardware Lab"
                className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium"
              />
            </div>
          </div>
        ) : (
          /* Standard Dropdown Trigger */
          <div className="relative">
            <div
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="w-full p-3 border border-[#E7E8F1] hover:border-[#6338E8] rounded-2xl bg-[#F5F6FC] transition flex items-center justify-between gap-3 cursor-pointer"
            >
              <div className="flex items-center gap-3 min-w-0">
                {/* Thumbnail */}
                <div className="w-12 h-10 rounded-xl bg-white border border-[#E7E8F1] p-1 flex items-center justify-center shrink-0">
                  {selectedResource?.imageUrl ? (
                    <img
                      src={selectedResource.imageUrl}
                      alt={selectedResource.name}
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <div className="w-5 h-5 text-slate-300">
                      <svg fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <polygon points="12 2 2 7 12 12 22 7 12 2" />
                      </svg>
                    </div>
                  )}
                </div>

                {/* Title & Metadata */}
                <div className="min-w-0">
                  <p className="text-sm font-extrabold text-[#171B35] truncate leading-tight">
                    {selectedResource?.name || 'Choose a resource from catalogue'}
                  </p>
                  <p className="text-xs text-[#737995] mt-0.5">
                    {selectedResource?.category || 'Category'} &bull; {selectedResource?.location || 'Campus Location'}
                  </p>
                </div>
              </div>

              <div className="text-[#737995] pr-2">
                <svg className={`w-4 h-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>

            {/* Expanded Dropdown Options */}
            {isDropdownOpen && (
              <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-[#E7E8F1] shadow-xl z-30 max-h-72 overflow-y-auto p-2 space-y-1 animate-in fade-in duration-150">
                {filteredResources.map((res) => (
                  <div
                    key={res.id}
                    onClick={() => {
                      setSelectedResourceId(res.id);
                      setIsDropdownOpen(false);
                    }}
                    className={`p-2.5 rounded-xl transition flex items-center justify-between gap-3 cursor-pointer ${
                      res.id === selectedResourceId ? 'bg-[#EDE9FE] text-[#6338E8]' : 'hover:bg-[#F5F6FC]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-9 rounded-lg bg-white border border-[#E7E8F1] p-1 flex items-center justify-center shrink-0">
                        {res.imageUrl ? (
                          <img src={res.imageUrl} alt={res.name} className="max-h-full max-w-full object-contain" />
                        ) : null}
                      </div>
                      <div>
                        <p className="text-xs font-bold text-[#171B35]">{res.name}</p>
                        <p className="text-[11px] text-[#737995]">{res.category} &bull; {res.location}</p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-emerald-600">{res.availableQuantity} Free</span>
                  </div>
                ))}

                {/* Option to request unlisted item right inside the dropdown */}
                <div
                  onClick={() => {
                    setIsCustomMode(true);
                    setIsDropdownOpen(false);
                  }}
                  className="p-3 border-t border-[#E7E8F1] bg-[#EDE9FE]/50 hover:bg-[#EDE9FE] text-[#6338E8] font-bold text-xs rounded-xl flex items-center justify-between cursor-pointer transition mt-1"
                >
                  <div className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#6338E8] text-white flex items-center justify-center text-xs font-bold">+</span>
                    <span>Can't find your item? Request custom unlisted asset</span>
                  </div>
                  <span>&rarr;</span>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* 3. Booking Date * & Live Availability Card (2 Columns Side-by-Side) */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5 pt-1 items-start">
        {/* Left: Booking Date Picker */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#171B35]">Booking Date *</h3>
              <p className="text-xs text-[#737995]">Select the date for your reservation.</p>
            </div>
          </div>

          <div className="relative pt-1">
            <div className="absolute left-3.5 top-3.5 text-[#737995] pointer-events-none">
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
            <input
              type="date"
              min={todayIso}
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full pl-9 pr-8 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm font-semibold text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition cursor-pointer"
            />
          </div>
          <p className="text-[11px] text-[#737995] flex items-center gap-1.5 pt-0.5">
            <svg className="w-3.5 h-3.5 text-[#737995] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="10" />
              <line x1="12" y1="16" x2="12" y2="12" />
              <line x1="12" y1="8" x2="12.01" y2="8" />
            </svg>
            <span>Past dates are disabled to prevent scheduling invalid reservations.</span>
          </p>
        </div>

        {/* Right: Availability on [Date] Card (Matching Image 2 + Custom notice) */}
        {isCustomMode ? (
          <div className="bg-[#FAF5FF] border border-[#DDD6FE] rounded-2xl p-4.5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#6338E8]">
              <svg className="w-4 h-4 text-[#6338E8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <path strokeLinecap="round" strokeLinejoin="round" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>Custom Request on {formattedDate}</span>
            </div>

            <p className="text-xs text-[#5B21B6] leading-relaxed">
              This unlisted equipment request will be submitted directly to the campus faculty queue with your uploaded photo & specifications for verification & loan approval.
            </p>

            <div className="flex items-center justify-between text-xs font-bold pt-1 border-t border-[#DDD6FE]/60">
              <span className="text-[#737995]">Approval Tier:</span>
              <span className="text-[#6338E8] bg-[#EDE9FE] px-2.5 py-0.5 rounded-full font-mono text-[11px]">Special Approval Queue</span>
            </div>
          </div>
        ) : (
          <div className="bg-[#ECFDF5]/70 border border-[#A7F3D0] rounded-2xl p-4.5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#065F46]">
              <svg className="w-4 h-4 text-emerald-600 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
              </svg>
              <span>Availability on {formattedDate}</span>
            </div>

            <div className="grid grid-cols-3 gap-2 pt-1 border-t border-[#A7F3D0]/60 text-center sm:text-left">
              <div>
                <p className="text-[11px] text-[#737995] font-medium">Available</p>
                <p className="text-base font-black text-emerald-600 mt-0.5">{availableUnitsDisplay} Units</p>
              </div>
              <div>
                <p className="text-[11px] text-[#737995] font-medium">Peak Booked</p>
                <p className="text-base font-black text-amber-600 mt-0.5">{peakBookedDisplay} Units</p>
              </div>
              <div>
                <p className="text-[11px] text-[#737995] font-medium">Total Capacity</p>
                <p className="text-base font-black text-[#171B35] mt-0.5">{totalCapacityDisplay} Units</p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* 4. Time Window * with Start / End Dropdowns and Quick Slots (Matching Image 2) */}
      <div className="space-y-3 pt-2">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
            <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#171B35]">Time Window *</h3>
            <p className="text-xs text-[#737995]">Choose your preferred start and end time.</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
          {/* Start Time */}
          <div className="md:col-span-3">
            <label className="block text-[11px] font-bold text-[#171B35] mb-1">Start Time *</label>
            <div className="relative">
              <div className="absolute left-3 top-2.5 text-[#737995] pointer-events-none">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <select
                value={startTime}
                onChange={(e) => setStartTime(e.target.value)}
                className="w-full pl-8 pr-7 py-2 border border-[#E7E8F1] rounded-xl text-xs font-semibold text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition appearance-none cursor-pointer"
              >
                {STANDARD_TIMES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <div className="absolute right-2.5 top-3 text-[#737995] pointer-events-none">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* End Time */}
          <div className="md:col-span-3">
            <label className="block text-[11px] font-bold text-[#171B35] mb-1">End Time *</label>
            <div className="relative">
              <div className="absolute left-3 top-2.5 text-[#737995] pointer-events-none">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <select
                value={endTime}
                onChange={(e) => setEndTime(e.target.value)}
                className="w-full pl-8 pr-7 py-2 border border-[#E7E8F1] rounded-xl text-xs font-semibold text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition appearance-none cursor-pointer"
              >
                {STANDARD_TIMES.map((t) => (
                  <option key={t} value={t}>{t}</option>
                ))}
              </select>
              <div className="absolute right-2.5 top-3 text-[#737995] pointer-events-none">
                <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </div>
            </div>
          </div>

          {/* Quick Slots */}
          <div className="md:col-span-6">
            <label className="block text-[11px] font-bold text-[#737995] mb-1">Quick Slots</label>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-1.5">
              <button
                type="button"
                onClick={() => handleSelectQuickSlot('morning')}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition cursor-pointer text-center ${
                  activeQuickSlot === 'morning'
                    ? 'bg-[#EDE9FE] text-[#6338E8] border border-[#6338E8]'
                    : 'bg-[#F5F6FC] text-[#171B35] border border-[#E7E8F1] hover:bg-slate-100'
                }`}
              >
                <span className="block leading-tight">Morning</span>
                <span className="text-[10px] opacity-80">09:00 - 12:00</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectQuickSlot('afternoon')}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition cursor-pointer text-center ${
                  activeQuickSlot === 'afternoon'
                    ? 'bg-[#EDE9FE] text-[#6338E8] border border-[#6338E8]'
                    : 'bg-[#F5F6FC] text-[#171B35] border border-[#E7E8F1] hover:bg-slate-100'
                }`}
              >
                <span className="block leading-tight">Afternoon</span>
                <span className="text-[10px] opacity-80">13:00 - 16:00</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectQuickSlot('late')}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition cursor-pointer text-center ${
                  activeQuickSlot === 'late'
                    ? 'bg-[#EDE9FE] text-[#6338E8] border border-[#6338E8]'
                    : 'bg-[#F5F6FC] text-[#171B35] border border-[#E7E8F1] hover:bg-slate-100'
                }`}
              >
                <span className="block leading-tight">Late Shift</span>
                <span className="text-[10px] opacity-80">15:00 - 18:00</span>
              </button>

              <button
                type="button"
                onClick={() => handleSelectQuickSlot('full')}
                className={`py-1.5 px-2 rounded-xl text-[11px] font-bold transition cursor-pointer text-center ${
                  activeQuickSlot === 'full'
                    ? 'bg-[#EDE9FE] text-[#6338E8] border border-[#6338E8]'
                    : 'bg-[#F5F6FC] text-[#171B35] border border-[#E7E8F1] hover:bg-slate-100'
                }`}
              >
                <span className="block leading-tight">Full Day</span>
                <span className="text-[10px] opacity-80">09:00 - 17:00</span>
              </button>
            </div>
          </div>
        </div>

        {/* Real-time Availability Callout Bar & Suggested Alternative Slots */}
        {!isCustomMode && availabilityResult ? (
          <div className="space-y-3">
            <div
              className={`rounded-2xl p-3.5 flex items-start sm:items-center justify-between gap-3 text-xs border ${
                availabilityResult.isAvailable
                  ? 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50/80 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-start sm:items-center gap-2.5">
                <div
                  className={`w-5 h-5 rounded-full flex items-center justify-center shrink-0 mt-0.5 sm:mt-0 ${
                    availabilityResult.isAvailable
                      ? 'bg-emerald-600 text-white'
                      : 'bg-rose-600 text-white'
                  }`}
                >
                  {availabilityResult.isAvailable ? (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <polyline points="20 6 9 17 4 12" />
                    </svg>
                  ) : (
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  )}
                </div>
                <div>
                  <p className="font-bold">
                    {availabilityResult.isAvailable
                      ? `Slot Available: ${availabilityResult.remainingQuantity} unit(s) free from ${startTime} to ${endTime}`
                      : `Slot Unavailable (${startTime} - ${endTime})`}
                  </p>
                  {!availabilityResult.isAvailable && availabilityResult.reason && (
                    <p className="text-[11px] text-rose-700 mt-0.5">{availabilityResult.reason}</p>
                  )}
                </div>
              </div>
              <span
                className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider shrink-0 ${
                  availabilityResult.isAvailable
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {availabilityResult.isAvailable ? 'Ready to Book' : 'Conflict'}
              </span>
            </div>

            {!availabilityResult.isAvailable && alternativeSlots.length > 0 && (
              <div className="bg-[#FAF5FF] border border-[#DDD6FE] rounded-2xl p-4 space-y-2.5 animate-in fade-in duration-150">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-[#6338E8]">
                    <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                    </svg>
                    <span>Suggested Alternative Available Time Slots</span>
                  </div>
                  <span className="text-[11px] text-[#737995]">Click any slot to apply</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {alternativeSlots.map((alt, idx) => (
                    <button
                      key={`${alt.date}-${alt.startTime}-${alt.endTime}-${idx}`}
                      type="button"
                      onClick={() => {
                        setDate(alt.date);
                        setStartTime(alt.startTime);
                        setEndTime(alt.endTime);
                        setActiveQuickSlot('');
                        setFormError(null);
                      }}
                      className="px-3 py-1.5 bg-white hover:bg-[#6338E8] hover:text-white border border-[#DDD6FE] hover:border-[#6338E8] text-[#171B35] rounded-xl text-xs font-bold transition shadow-2xs flex items-center gap-2 cursor-pointer group"
                    >
                      <span>
                        {!alt.isSameDate ? `${alt.date} • ` : ''}
                        {alt.startTime} - {alt.endTime}
                      </span>
                      <span className="px-1.5 py-0.5 rounded-md bg-emerald-50 text-emerald-700 group-hover:bg-white/20 group-hover:text-white text-[10px] font-bold">
                        {alt.remainingQuantity} free
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        ) : (
          <div className="bg-[#F5F6FC] border border-[#E7E8F1] rounded-2xl p-3.5 flex items-center gap-2.5 text-xs text-[#737995]">
            <div className="w-5 h-5 rounded-full bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                <circle cx="12" cy="12" r="10" />
                <line x1="12" y1="16" x2="12" y2="12" />
                <line x1="12" y1="8" x2="12.01" y2="8" />
              </svg>
            </div>
            <span>Select a resource, date, and time window above to evaluate real-time availability.</span>
          </div>
        )}
      </div>

      {/* 5. Required Quantity * & Booking Purpose / Coursework * (2 Columns Side-by-Side) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5 pt-1">
        {/* Required Quantity */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#171B35]">Required Quantity *</h3>
              <p className="text-xs text-[#737995]">Number of units you want to reserve.</p>
            </div>
          </div>

          <div className="pt-1">
            <input
              type="number"
              min={1}
              max={totalCapacityDisplay}
              value={quantity}
              onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
              className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm font-bold text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
            />
            <p className="text-[11px] text-[#737995] mt-1 font-medium">Total fleet capacity: {totalCapacityDisplay}</p>
          </div>
        </div>

        {/* Booking Purpose / Coursework */}
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
              </svg>
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#171B35]">Booking Purpose / Coursework *</h3>
              <p className="text-xs text-[#737995]">Briefly describe the purpose of this booking.</p>
            </div>
          </div>

          <div className="pt-1">
            <input
              type="text"
              required
              placeholder="e.g. Capstone Cinematography or AI Lab Training"
              value={purpose}
              onChange={(e) => setPurpose(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] font-medium bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
            />
          </div>
        </div>
      </div>

      {/* 6. Additional Notes (Optional) */}
      <div className="space-y-2 pt-1">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
            <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
          </div>
          <div>
            <h3 className="text-sm font-bold text-[#171B35]">Additional Notes (Optional)</h3>
            <p className="text-xs text-[#737995]">Any special requirements, accessories needed, or pickup handover requests...</p>
          </div>
        </div>

        <div className="pt-1">
          <textarea
            rows={3}
            placeholder="Special requirements, accessories needed, or pickup handover requests..."
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] font-medium bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
          />
        </div>
      </div>

      {/* 7. Action Buttons */}
      <div className="flex items-center justify-end gap-3 pt-3 border-t border-[#E7E8F1]">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-5 py-2.5 border border-[#E7E8F1] hover:bg-slate-50 text-[#171B35] text-xs sm:text-sm font-bold rounded-xl transition cursor-pointer"
          >
            Cancel
          </button>
        )}
        <button
          type="submit"
          disabled={isSubmitting}
          className="px-6 py-2.5 bg-[#6338E8] hover:bg-[#5228D3] disabled:opacity-50 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-[#6338E8]/20 transition flex items-center gap-2 cursor-pointer"
        >
          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
          </svg>
          <span>{isSubmitting ? 'Submitting Reservation...' : 'Confirm & Submit Booking Request'}</span>
        </button>
      </div>
    </form>
  );
}
