'use client';

import React from 'react';
import { ResourceCategory, ResourceStatus } from '../../types/resource';
import { CAMPUS_LOCATIONS } from '../../lib/constants';
import { resourceStore } from '../../store/resource-store';

interface ResourceFiltersProps {
  selectedCategory: ResourceCategory | 'All';
  selectedStatus: ResourceStatus | 'All';
  selectedLocation: string;
  sortBy: string;
  searchQuery: string;
  onCategoryChange: (cat: ResourceCategory | 'All') => void;
  onStatusChange: (status: ResourceStatus | 'All') => void;
  onLocationChange: (loc: string) => void;
  onSortChange: (sort: 'name-asc' | 'name-desc' | 'availability' | 'quantity') => void;
  onSearchChange: (search: string) => void;
  onReset?: () => void;
}

export default function ResourceFilters({
  selectedCategory,
  selectedStatus,
  selectedLocation,
  sortBy,
  searchQuery,
  onCategoryChange,
  onStatusChange,
  onLocationChange,
  onSortChange,
  onSearchChange,
}: ResourceFiltersProps) {
  const resources = resourceStore.getAll();
  const allLocations = Array.from(
    new Set([...CAMPUS_LOCATIONS, ...resources.map((r) => r.location).filter(Boolean)])
  );

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl sm:rounded-3xl border border-[#E7E8F1] shadow-2xs space-y-4">
      {/* Search and 3 Dropdowns on 1 row (Exact Match to Image 2) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* 1. Search Box */}
        <div className="relative">
          <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, spec, or keyword..."
            className="w-full pl-9 pr-4 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] placeholder-[#737995] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
          />
        </div>

        {/* 2. Location Dropdown with SVG Pin (NO EMOJI) */}
        <div className="relative">
          <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
          </div>
          <input
            type="text"
            list="filter-locations-list"
            value={selectedLocation === 'All' ? '' : selectedLocation}
            onChange={(e) => onLocationChange(e.target.value ? e.target.value : 'All')}
            placeholder="All Campus Locations"
            className="w-full pl-9 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] placeholder-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium"
          />
          <div className="absolute right-3.5 top-3 text-[#737995] pointer-events-none">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
          <datalist id="filter-locations-list">
            <option value="All">All Campus Locations</option>
            {allLocations.map((loc) => (
              <option key={loc} value={loc} />
            ))}
          </datalist>
        </div>

        {/* 3. Availability Dropdown with SVG Layers Icon (NO EMOJI) */}
        <div className="relative">
          <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10" />
            </svg>
          </div>
          <select
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value as ResourceStatus | 'All')}
            className="w-full pl-9 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium appearance-none cursor-pointer"
          >
            <option value="All">All Availabilities</option>
            <option value="Available">Available</option>
            <option value="Partially Available">Partially Available</option>
            <option value="Unavailable">Unavailable</option>
            <option value="Maintenance">Maintenance</option>
          </select>
          <div className="absolute right-3.5 top-3 text-[#737995] pointer-events-none">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* 4. Sort Dropdown with SVG Up-Down Arrows (NO EMOJI) */}
        <div className="relative">
          <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
            </svg>
          </div>
          <select
            value={sortBy}
            onChange={(e) =>
              onSortChange(e.target.value as 'name-asc' | 'name-desc' | 'availability' | 'quantity')
            }
            className="w-full pl-9 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium appearance-none cursor-pointer"
          >
            <option value="name-asc">Sort: Name (A-Z)</option>
            <option value="name-desc">Sort: Name (Z-A)</option>
            <option value="availability">Sort: Most Available</option>
            <option value="quantity">Sort: Total Capacity</option>
          </select>
          <div className="absolute right-3.5 top-3 text-[#737995] pointer-events-none">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Category Pills (Pure Vector Line Icons - NO EMOJIS, Exact Match to Image 2) */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs pt-1 no-scrollbar">
        {/* Pill 1: All Categories */}
        <button
          type="button"
          onClick={() => onCategoryChange('All')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition shrink-0 cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          All Categories
        </button>

        {/* Pill 2: Cameras */}
        <button
          type="button"
          onClick={() => onCategoryChange('Cameras')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
            selectedCategory === 'Cameras'
              ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
          </svg>
          <span>Cameras</span>
        </button>

        {/* Pill 3: Laptops */}
        <button
          type="button"
          onClick={() => onCategoryChange('Laptops')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
            selectedCategory === 'Laptops'
              ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
          <span>Laptops</span>
        </button>

        {/* Pill 4: Projectors */}
        <button
          type="button"
          onClick={() => onCategoryChange('Projectors')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
            selectedCategory === 'Projectors'
              ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <rect x="2" y="6" width="14" height="12" rx="2" strokeLinecap="round" strokeLinejoin="round" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M22 8l-6 4 6 4V8z" />
            <circle cx="8" cy="12" r="2" />
          </svg>
          <span>Projectors</span>
        </button>

        {/* Pill 5: Meeting Rooms */}
        <button
          type="button"
          onClick={() => onCategoryChange('Meeting Rooms')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
            selectedCategory === 'Meeting Rooms'
              ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
          </svg>
          <span>Meeting Rooms</span>
        </button>

        {/* Pill 6: Laboratory Equipment */}
        <button
          type="button"
          onClick={() => onCategoryChange('Laboratory Equipment')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
            selectedCategory === 'Laboratory Equipment'
              ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
          </svg>
          <span>Laboratory Equipment</span>
        </button>

        {/* Pill 7: Sports Equipment */}
        <button
          type="button"
          onClick={() => onCategoryChange('Sports Equipment')}
          className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shrink-0 cursor-pointer ${
            selectedCategory === 'Sports Equipment'
              ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <circle cx="12" cy="12" r="9" />
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 3a14.996 14.996 0 000 18M12 3a14.996 14.996 0 010 18M3.6 9h16.8M3.6 15h16.8" />
          </svg>
          <span>Sports Equipment</span>
        </button>
      </div>
    </div>
  );
}
