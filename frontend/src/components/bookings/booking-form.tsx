'use client';

import React, { useState, useEffect, useMemo, useRef } from 'react';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { authStore } from '@/store/auth-store';
import { Resource } from '@/types/resource';
import { Booking, AvailabilityResult, AlternativeSlotSuggestion } from '@/types/booking';
import { getCategoryFallbackImage, getTodayIsoDate, isDemoAccount } from '@/lib/utils';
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
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setIsDropdownOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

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
  const [showOptionalNotes, setShowOptionalNotes] = useState(false);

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
      if (purpose.trim().length < 3) {
        setFormError('Please describe the purpose of this booking (at least 3 characters).');
        return;
      }

      setIsSubmitting(true);
      const currentUser = authStore.getState().user;
      const isDemo = isDemoAccount(currentUser?.email);

      let targetResourceId = 'CUSTOM';
      let customPayload: { name: string; category: string; location?: string; imageUrl?: string } | undefined = {
        name: customItemName.trim(),
        category: customItemCategory,
        location: customItemLocation.trim() || 'Custom Requested Asset',
        imageUrl: customItemImage,
      };

      if (isDemo) {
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
        targetResourceId = newCustomResource.id;
        customPayload = undefined;
      }

      const res = await bookingStore.createBookingAsync({
        resourceId: targetResourceId,
        resourceName: customItemName.trim(),
        resourceImageUrl: customItemImage,
        customResource: customPayload,
        date,
        startTime,
        endTime,
        quantity,
        purpose: purpose.trim(),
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
    if (purpose.trim().length < 3) {
      setFormError('Please describe the purpose of this booking (at least 3 characters).');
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

  const totalCapacityDisplay = selectedResource ? selectedResource.totalQuantity : 0;
  const availableUnitsDisplay = availabilityResult
    ? availabilityResult.remainingQuantity
    : selectedResource?.availableQuantity ?? 0;
  const peakBookedDisplay = availabilityResult
    ? availabilityResult.maxConcurrentBooked
    : Math.max(0, totalCapacityDisplay - availableUnitsDisplay);

  return (
    <form onSubmit={handleSubmit} className="space-y-6 font-sans">
      {formError && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-800 flex items-center gap-2.5 animate-in fade-in duration-150">
          <svg className="w-4 h-4 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{formError}</span>
        </div>
      )}

      {/* Mode Switcher Bar: Catalogue vs Custom Request */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[#E7E5F8]">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-base sm:text-lg font-bold text-[#171B35] tracking-tight">Reservation Details</h2>
            {authStore.getState().user?.universityName && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#EDE9FE] text-[#5B32E8] text-[10px] font-semibold">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                {authStore.getState().user?.universityName}
              </span>
            )}
          </div>
          <p className="text-xs text-[#5A607F] mt-0.5">Complete the 3 quick steps below to reserve your equipment or room.</p>
        </div>
        <div className="inline-flex items-center p-1 bg-white/75 backdrop-blur-md rounded-2xl border border-[#E5E2FA] shadow-2xs self-start sm:self-auto shrink-0">
          <button
            type="button"
            onClick={() => setIsCustomMode(false)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              !isCustomMode
                ? 'bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] text-white shadow-sm shadow-[#6338E8]/25'
                : 'text-[#5A607F] hover:text-[#171B35]'
            }`}
          >
            <span>Campus Catalogue</span>
            <span
              className={`px-1.5 py-0.5 rounded-full text-[10px] tabular-nums ${
                !isCustomMode ? 'bg-white/20 text-white' : 'bg-[#EDE9FE] text-[#6338E8]'
              }`}
            >
              {resources.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setIsCustomMode(true)}
            className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
              isCustomMode
                ? 'bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] text-white shadow-sm shadow-[#6338E8]/25'
                : 'text-[#5A607F] hover:text-[#171B35]'
            }`}
          >
            <span>+ Custom Request</span>
          </button>
        </div>
      </div>

      {/* Main 2-Column Glassmorphic Flow */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column (7 cols): 3 Frosted Step Cards */}
        <div className="lg:col-span-7 space-y-4">
          {/* Step 1 Glass Card */}
          <div className={`relative bg-white/85 backdrop-blur-md border border-[#EAE7FA] rounded-2xl p-5 shadow-[0_6px_24px_rgba(99,56,232,0.05)] space-y-3.5 ${isDropdownOpen ? 'z-40' : 'z-10'}`}>
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#7C4DFF] to-[#5B32E8] text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs shadow-[#6338E8]/25">
                1
              </span>
              <h3 className="text-sm font-bold text-[#171B35]">
                {isCustomMode ? 'Describe Custom Unlisted Item' : 'Choose Equipment or Space *'}
              </h3>
            </div>

            {isCustomMode ? (
              <div className="bg-[#FAF9FF] border border-[#DDD6FE] rounded-2xl p-4 sm:p-5 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-xs font-bold text-[#171B35] mb-1">
                      Item Name / Model *
                    </label>
                    <input
                      type="text"
                      required
                      value={customItemName}
                      onChange={(e) => setCustomItemName(e.target.value)}
                      placeholder="e.g. Sony FX3 Cinema Kit, Oscilloscope..."
                      className="w-full px-3.5 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#171B35] mb-1">
                      Item Category *
                    </label>
                    <select
                      value={customItemCategory}
                      onChange={(e) => setCustomItemCategory(e.target.value)}
                      className="w-full px-3.5 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium cursor-pointer"
                    >
                      <option value="Cameras">Cameras &amp; Video Gear</option>
                      <option value="Laptops">Laptops &amp; Workstations</option>
                      <option value="Projectors">Projectors &amp; Displays</option>
                      <option value="Meeting Rooms">Meeting Rooms &amp; Studios</option>
                      <option value="Laboratory Equipment">Laboratory Equipment</option>
                      <option value="Sports Equipment">Sports Equipment</option>
                      <option value="Other">Specialized / Other Hardware</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#171B35] mb-1">
                    Reference Photo *
                  </label>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleCustomImageUpload}
                    accept="image/*"
                    className="hidden"
                  />

                  {customItemImage ? (
                    <div className="flex items-center gap-3.5 p-3 bg-white border border-emerald-200 rounded-xl">
                      <img
                        src={customItemImage}
                        alt="Uploaded item"
                        className="w-14 h-14 rounded-lg object-cover border border-[#E7E8F1] shrink-0"
                      />
                      <div className="flex-1 min-w-0">
                        <p className="text-xs font-bold text-emerald-700">Photo attached</p>
                        <div className="flex items-center gap-3 mt-1">
                          <button
                            type="button"
                            onClick={() => fileInputRef.current?.click()}
                            className="text-xs text-[#6338E8] font-bold hover:underline cursor-pointer"
                          >
                            Replace
                          </button>
                          <button
                            type="button"
                            onClick={() => setCustomItemImage('')}
                            className="text-xs text-rose-600 font-bold hover:underline cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      className="w-full border-2 border-dashed border-[#D8B4FE] hover:border-[#6338E8] bg-white rounded-xl p-4 text-center cursor-pointer transition flex items-center justify-center gap-3"
                    >
                      <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                        <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                      <div className="text-left">
                        <p className="text-xs font-bold text-[#171B35]">Upload reference photo</p>
                        <p className="text-[11px] text-[#737995]">JPG, PNG, or WebP up to 5MB</p>
                      </div>
                    </button>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#171B35] mb-1">
                    Preferred Campus Location (Optional)
                  </label>
                  <input
                    type="text"
                    value={customItemLocation}
                    onChange={(e) => setCustomItemLocation(e.target.value)}
                    placeholder="e.g. Media Lab, Block C"
                    className="w-full px-3.5 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium"
                  />
                </div>
              </div>
            ) : resources.length === 0 ? (
              <div className="p-5 rounded-2xl border border-dashed border-[#D8B4FE] bg-[#FAF9FF] text-center space-y-2.5">
                <p className="text-xs font-bold text-[#171B35]">No Equipment in Campus Catalogue Yet</p>
                <p className="text-xs text-[#737995] max-w-sm mx-auto leading-relaxed">
                  Your university administrator hasn&apos;t added catalog items yet. You can still submit a custom unlisted item request for review.
                </p>
                <button
                  type="button"
                  onClick={() => setIsCustomMode(true)}
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white text-xs font-bold rounded-xl transition cursor-pointer"
                >
                  <span>+ Switch to Custom Request</span>
                </button>
              </div>
            ) : (
              <div className="space-y-3">
                {/* Clean Wrapped Category Filter Pills (Zero Scrollbar) */}
                <div className="flex flex-wrap items-center gap-1.5">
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
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold transition cursor-pointer shrink-0 flex items-center gap-1.5 ${
                          isActive
                            ? 'bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] text-white shadow-sm shadow-[#6338E8]/25'
                            : 'bg-white/85 hover:bg-[#EDE9FE]/70 text-[#475569] border border-[#E7E5F8]'
                        }`}
                      >
                        <span className={isActive ? 'text-white' : 'text-[#6338E8]/80'}>
                          {renderCategoryIcon(item.id === 'all' ? 'all' : item.name)}
                        </span>
                        <span>{item.name}</span>
                      </button>
                    );
                  })}
                </div>

                {/* Search + Dropdown Selector */}
                <div ref={dropdownRef} className="relative z-40">
                  <div
                    onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                    className="w-full p-3 border border-[#DDD6FE] hover:border-[#6338E8] rounded-2xl bg-white/90 hover:bg-white shadow-2xs transition flex items-center justify-between gap-3 cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-11 h-11 rounded-xl bg-white border border-[#E7E8F1] overflow-hidden flex items-center justify-center shrink-0">
                        {selectedResource ? (
                          <img
                            src={selectedResource.imageUrl || getCategoryFallbackImage(selectedResource.category, selectedResource.name)}
                            alt={selectedResource.name}
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <svg className="w-5 h-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <polygon points="12 2 2 7 12 12 22 7 12 2" />
                          </svg>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-[#171B35] truncate leading-tight">
                          {selectedResource?.name || 'Choose a resource from catalogue'}
                        </p>
                        <p className="text-xs text-[#737995] mt-0.5 truncate">
                          {selectedResource
                            ? `${selectedResource.category} • ${selectedResource.location}`
                            : 'Select an asset to check availability'}
                        </p>
                      </div>
                    </div>
                    <div className="text-[#737995] pr-1 shrink-0">
                      <svg className={`w-4 h-4 transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                      </svg>
                    </div>
                  </div>

                  {isDropdownOpen && (
                    <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl border border-[#DDD6FE] shadow-2xl z-50 max-h-72 overflow-y-auto p-2 space-y-1.5 animate-in fade-in duration-150">
                      <input
                        type="text"
                        value={categorySearchText}
                        onChange={(e) => setCategorySearchText(e.target.value)}
                        placeholder="Search resource name or location..."
                        className="w-full px-3 py-2 border border-[#E7E8F1] rounded-xl text-xs text-[#171B35] bg-[#F8F9FD] focus:bg-white focus:outline-none focus:border-[#6338E8]"
                      />
                      {filteredResources.length === 0 ? (
                        <p className="text-xs text-[#737995] text-center py-4">No resources match your filter.</p>
                      ) : (
                        filteredResources.map((res) => (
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
                            <div className="flex items-center gap-3 min-w-0">
                              <img
                                src={res.imageUrl || getCategoryFallbackImage(res.category, res.name)}
                                alt={res.name}
                                className="w-9 h-9 rounded-lg object-cover border border-[#E7E8F1] shrink-0"
                              />
                              <div className="min-w-0">
                                <p className="text-xs font-bold text-[#171B35] truncate">{res.name}</p>
                                <p className="text-[11px] text-[#737995] truncate">{res.category} &bull; {res.location}</p>
                              </div>
                            </div>
                            <span className="text-xs font-bold text-emerald-600 tabular-nums shrink-0">
                              {res.availableQuantity} Free
                            </span>
                          </div>
                        ))
                      )}
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Step 2 Glass Card */}
          <div className="relative z-0 bg-white/85 backdrop-blur-md border border-[#EAE7FA] rounded-2xl p-5 shadow-[0_6px_24px_rgba(99,56,232,0.05)] space-y-3.5">
            <div className="flex items-center gap-2.5">
              <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#7C4DFF] to-[#5B32E8] text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs shadow-[#6338E8]/25">
                2
              </span>
              <h3 className="text-sm font-bold text-[#171B35]">Pick Date &amp; Time Window *</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-[11px] font-semibold text-[#5A607F] mb-1">Booking Date *</label>
                <input
                  type="date"
                  min={todayIso}
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="w-full px-3 py-2.5 border border-[#E7E5F8] rounded-xl text-xs font-semibold text-[#171B35] bg-white/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition cursor-pointer"
                />
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#5A607F] mb-1">Start Time *</label>
                <div className="relative">
                  <select
                    value={startTime}
                    onChange={(e) => {
                      setStartTime(e.target.value);
                      setActiveQuickSlot('');
                    }}
                    className="w-full pl-3 pr-8 py-2.5 border border-[#E7E5F8] rounded-xl text-xs font-semibold text-[#171B35] bg-white/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition appearance-none cursor-pointer"
                  >
                    {STANDARD_TIMES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <svg className="w-3.5 h-3.5 text-[#737995] absolute right-2.5 top-3 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-semibold text-[#5A607F] mb-1">End Time *</label>
                <div className="relative">
                  <select
                    value={endTime}
                    onChange={(e) => {
                      setEndTime(e.target.value);
                      setActiveQuickSlot('');
                    }}
                    className="w-full pl-3 pr-8 py-2.5 border border-[#E7E5F8] rounded-xl text-xs font-semibold text-[#171B35] bg-white/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition appearance-none cursor-pointer"
                  >
                    {STANDARD_TIMES.map((t) => (
                      <option key={t} value={t}>{t}</option>
                    ))}
                  </select>
                  <svg className="w-3.5 h-3.5 text-[#737995] absolute right-2.5 top-3 pointer-events-none" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                  </svg>
                </div>
              </div>
            </div>

            {/* Quick Presets */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {[
                { key: 'morning', label: 'Morning', range: '09:00 – 12:00' },
                { key: 'afternoon', label: 'Afternoon', range: '13:00 – 16:00' },
                { key: 'late', label: 'Late Shift', range: '15:00 – 18:00' },
                { key: 'full', label: 'Full Day', range: '09:00 – 17:00' },
              ].map((slot) => (
                <button
                  key={slot.key}
                  type="button"
                  onClick={() => handleSelectQuickSlot(slot.key)}
                  className={`py-2 px-2.5 rounded-xl text-[11px] font-semibold transition cursor-pointer text-center border ${
                    activeQuickSlot === slot.key
                      ? 'bg-gradient-to-br from-[#EDE9FE] to-white text-[#5B32E8] border-[#7C4DFF] shadow-2xs'
                      : 'bg-white/80 text-[#475569] border-[#E7E5F8] hover:bg-[#FAF8FF]'
                  }`}
                >
                  <span className="block leading-tight">{slot.label}</span>
                  <span className="text-[10px] opacity-75 tabular-nums">{slot.range}</span>
                </button>
              ))}
            </div>

            {/* Alternative Time Slots if Conflict */}
            {!isCustomMode && availabilityResult && !availabilityResult.isAvailable && alternativeSlots.length > 0 && (
              <div className="bg-[#FAF5FF] border border-[#DDD6FE] rounded-2xl p-3.5 space-y-2">
                <p className="text-xs font-bold text-[#6338E8]">Available Alternative Slots (Click to apply):</p>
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
                      className="px-3 py-1.5 bg-white hover:bg-[#6338E8] hover:text-white border border-[#DDD6FE] text-[#171B35] rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer group"
                    >
                      <span>{!alt.isSameDate ? `${alt.date} • ` : ''}{alt.startTime} - {alt.endTime}</span>
                      <span className="text-[10px] text-emerald-600 group-hover:text-white">({alt.remainingQuantity} free)</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Step 3 Glass Card */}
          <div className="bg-white/85 backdrop-blur-md border border-[#EAE7FA] rounded-2xl p-5 shadow-[0_6px_24px_rgba(99,56,232,0.05)] space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#7C4DFF] to-[#5B32E8] text-white text-xs font-bold flex items-center justify-center shrink-0 shadow-xs shadow-[#6338E8]/25">
                  3
                </span>
                <h3 className="text-sm font-bold text-[#171B35]">Quantity &amp; Purpose *</h3>
              </div>

              <button
                type="button"
                onClick={() => setShowOptionalNotes((prev) => !prev)}
                className="text-[11px] font-semibold text-[#6338E8] hover:underline cursor-pointer"
              >
                {showOptionalNotes ? 'Hide pickup notes' : '+ Add pickup notes'}
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-12 gap-3.5">
              <div className="sm:col-span-4">
                <label className="block text-[11px] font-semibold text-[#5A607F] mb-1">Quantity *</label>
                <div className="flex items-center border border-[#E7E5F8] rounded-xl bg-white/90 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="px-3 py-2 text-sm font-bold text-[#475569] hover:bg-[#EDE9FE]/50 hover:text-[#6338E8] transition cursor-pointer"
                  >
                    &minus;
                  </button>
                  <input
                    type="number"
                    min={1}
                    max={isCustomMode ? 25 : Math.max(1, totalCapacityDisplay)}
                    value={quantity}
                    onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                    className="w-full text-center py-2 text-xs sm:text-sm font-bold text-[#171B35] bg-transparent focus:outline-none tabular-nums"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      setQuantity((q) => Math.min(isCustomMode ? 25 : Math.max(1, totalCapacityDisplay), q + 1))
                    }
                    className="px-3 py-2 text-sm font-bold text-[#475569] hover:bg-[#EDE9FE]/50 hover:text-[#6338E8] transition cursor-pointer"
                  >
                    +
                  </button>
                </div>
              </div>

              <div className="sm:col-span-8">
                <label className="block text-[11px] font-semibold text-[#5A607F] mb-1">Booking Purpose / Coursework *</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Capstone Cinematography, Lab Experiment"
                  value={purpose}
                  onChange={(e) => setPurpose(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-[#E7E5F8] rounded-xl text-xs sm:text-sm text-[#171B35] font-medium bg-white/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                />
              </div>
            </div>

            {(showOptionalNotes || notes.trim().length > 0) && (
              <div>
                <label className="block text-[11px] font-semibold text-[#5A607F] mb-1">Additional Notes (Optional)</label>
                <textarea
                  rows={2}
                  placeholder="Any accessories needed, pickup instructions, or special setup notes..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="w-full px-3.5 py-2 border border-[#E7E5F8] rounded-xl text-xs sm:text-sm text-[#171B35] font-medium bg-white/90 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                />
              </div>
            )}
          </div>
        </div>

        {/* Right Column (5 cols): Sticky Glassmorphic Reservation Summary */}
        <div className="lg:col-span-5 lg:sticky lg:top-24 bg-gradient-to-b from-white/95 via-[#FAF8FF]/95 to-[#F1EEFE]/95 backdrop-blur-xl rounded-3xl border border-[#E2DCFD] shadow-[0_14px_36px_rgba(99,56,232,0.10)] p-5 sm:p-6 space-y-5">
          <div className="flex items-center justify-between border-b border-[#E7E5F8] pb-3.5">
            <div>
              <h3 className="text-sm font-bold text-[#171B35]">Booking Summary</h3>
              <p className="text-[11px] text-[#737995]">Live slot check before submission</p>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-white border border-[#DDD6FE] text-[10px] font-bold text-[#6338E8] uppercase tracking-wider shadow-2xs">
              {isCustomMode ? 'Custom Tier' : 'Catalogue'}
            </span>
          </div>

          {/* Selected Item Glass Tile */}
          <div className="bg-white/90 backdrop-blur-sm rounded-2xl border border-[#EAE7FA] p-3.5 flex items-center gap-3.5 shadow-2xs">
            <div className="w-14 h-14 rounded-xl bg-[#F5F6FC] border border-[#E7E5F8] overflow-hidden flex items-center justify-center shrink-0">
              {isCustomMode ? (
                customItemImage ? (
                  <img src={customItemImage} alt="Custom item" className="w-14 h-14 object-cover block" />
                ) : (
                  <svg className="w-5 h-5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                  </svg>
                )
              ) : selectedResource ? (
                <img
                  src={selectedResource.imageUrl || getCategoryFallbackImage(selectedResource.category, selectedResource.name)}
                  alt={selectedResource.name}
                  className="w-14 h-14 object-cover block"
                />
              ) : (
                <svg className="w-5 h-5 text-slate-300" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <polygon points="12 2 2 7 12 12 22 7 12 2" />
                </svg>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-xs font-bold text-[#171B35] truncate">
                {isCustomMode
                  ? customItemName.trim() || 'Custom Unlisted Equipment'
                  : selectedResource?.name || 'No Equipment Selected'}
              </p>
              <p className="text-[11px] text-[#737995] truncate mt-0.5">
                {isCustomMode
                  ? `${customItemCategory}${customItemLocation ? ` • ${customItemLocation}` : ''}`
                  : selectedResource
                  ? `${selectedResource.category} • ${selectedResource.location}`
                  : 'Select an asset or switch to Custom Request'}
              </p>
            </div>
          </div>

          {/* Glass Summary Rows */}
          <div className="bg-white/80 backdrop-blur-sm border border-[#EAE7FA] rounded-2xl p-3.5 space-y-2.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#5A607F] font-medium">Date</span>
              <span className="font-bold text-[#171B35] tabular-nums">{formattedDate}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#5A607F] font-medium">Time Window</span>
              <span className="font-bold text-[#171B35] tabular-nums">{startTime} &ndash; {endTime}</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-[#5A607F] font-medium">Quantity</span>
              <span className="font-bold text-[#171B35] tabular-nums">{quantity} Unit(s)</span>
            </div>
          </div>

          {/* Honest Live Availability Box */}
          {isCustomMode ? (
            <div className="bg-[#EDE9FE]/60 border border-[#DDD6FE] rounded-xl p-3.5 text-xs space-y-1">
              <p className="font-bold text-[#5B21B6]">Special Approval Queue</p>
              <p className="text-[11px] text-[#6D28D9] leading-relaxed">
                Unlisted item requests go directly to your campus administrator with your attached reference photo.
              </p>
            </div>
          ) : !selectedResource ? (
            <div className="bg-white border border-[#E7E8F1] rounded-xl p-3.5 text-xs text-[#737995]">
              Select a catalog resource to evaluate real-time unit availability.
            </div>
          ) : availabilityResult ? (
            <div
              className={`rounded-xl p-3.5 border text-xs space-y-2 ${
                availabilityResult.isAvailable
                  ? 'bg-emerald-50/80 border-emerald-200 text-emerald-900'
                  : 'bg-rose-50/80 border-rose-200 text-rose-900'
              }`}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold">
                  {availabilityResult.isAvailable ? 'Slot Available' : 'Time Conflict'}
                </span>
                <span
                  className={`px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                    availabilityResult.isAvailable
                      ? 'bg-emerald-100 text-emerald-700'
                      : 'bg-rose-100 text-rose-700'
                  }`}
                >
                  {availableUnitsDisplay} / {totalCapacityDisplay} Free
                </span>
              </div>
              <p className="text-[11px] leading-relaxed">
                {availabilityResult.isAvailable
                  ? `${availabilityResult.remainingQuantity} unit(s) cleared for checkout during ${startTime} – ${endTime}.`
                  : availabilityResult.reason || 'Insufficient units during this time window.'}
              </p>
              {peakBookedDisplay > 0 && (
                <p className="text-[10px] font-medium opacity-80 tabular-nums">
                  Concurrent bookings in slot: {peakBookedDisplay} unit(s)
                </p>
              )}
            </div>
          ) : null}

          {/* Action Buttons */}
          <div className="space-y-2.5 pt-2 border-t border-[#E7E5F8]">
            <button
              type="submit"
              disabled={isSubmitting || (!isCustomMode && !selectedResource)}
              className="w-full py-3 px-5 bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] hover:from-[#4C24D0] hover:to-[#6338E8] disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs sm:text-sm font-semibold rounded-xl shadow-lg shadow-[#6338E8]/25 transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
              <span>{isSubmitting ? 'Submitting Reservation...' : 'Confirm & Submit Booking'}</span>
            </button>

            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                className="w-full py-2.5 px-4 border border-[#E7E5F8] bg-white/90 hover:bg-white text-[#5A607F] hover:text-[#171B35] text-xs font-semibold rounded-xl transition cursor-pointer"
              >
                Cancel
              </button>
            )}
          </div>
        </div>
      </div>
    </form>
  );
}
