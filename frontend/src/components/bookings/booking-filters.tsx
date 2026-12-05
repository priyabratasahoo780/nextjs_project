'use client';

import React from 'react';
import { BookingStatus } from '@/types/booking';
import { ResourceCategory } from '@/types/resource';
import { RESOURCE_CATEGORIES } from '@/lib/constants';
import { resourceStore } from '@/store/resource-store';

export interface StatusTabItem {
  label: string;
  value: BookingStatus | 'All';
  count: number;
}

interface BookingFiltersProps {
  statusTabs?: StatusTabItem[];
  searchQuery: string;
  statusFilter: BookingStatus | 'All';
  categoryFilter: ResourceCategory | 'All';
  dateFilter: string;
  sortBy: 'newest' | 'oldest';
  onSearchChange: (q: string) => void;
  onStatusChange: (s: BookingStatus | 'All') => void;
  onCategoryChange: (c: ResourceCategory | 'All') => void;
  onDateChange: (d: string) => void;
  onSortChange: (sort: 'newest' | 'oldest') => void;
  onReset: () => void;
}

export default function BookingFilters({
  statusTabs,
  searchQuery,
  statusFilter,
  categoryFilter,
  dateFilter,
  sortBy,
  onSearchChange,
  onStatusChange,
  onCategoryChange,
  onDateChange,
  onSortChange,
  onReset,
}: BookingFiltersProps) {
  const resources = resourceStore.getAll();
  const allCategories = Array.from(
    new Set([...RESOURCE_CATEGORIES, ...resources.map((r) => r.category).filter(Boolean)])
  );

  const hasActiveFilters =
    Boolean(searchQuery.trim()) ||
    statusFilter !== 'All' ||
    categoryFilter !== 'All' ||
    Boolean(dateFilter) ||
    sortBy !== 'newest';

  return (
    <div className="bg-white p-4 sm:p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs space-y-4">
      {/* Row 1: Unified Status Filter Tabs with Counts */}
      {statusTabs && statusTabs.length > 0 && (
        <div className="flex items-center justify-between gap-3 border-b border-slate-100 pb-3.5">
          <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar">
            {statusTabs.map((tab) => {
              const isActive = statusFilter === tab.value;
              return (
                <button
                  key={tab.value}
                  type="button"
                  onClick={() => onStatusChange(tab.value)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition cursor-pointer shrink-0 flex items-center gap-2 ${
                    isActive
                      ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/25'
                      : 'bg-[#F8F9FD] hover:bg-[#EDE9FE]/60 text-[#475569] hover:text-[#171B35] border border-[#E7E8F1]/80'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-bold tabular-nums transition ${
                      isActive ? 'bg-white/20 text-white' : 'bg-white text-[#6338E8] border border-[#E7E8F1]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>

          {hasActiveFilters && (
            <button
              type="button"
              onClick={onReset}
              className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold text-[#6338E8] bg-[#EDE9FE]/60 hover:bg-[#EDE9FE] transition cursor-pointer shrink-0"
            >
              Reset
            </button>
          )}
        </div>
      )}

      {/* Row 2: Search, Category, Date, Sort */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3">
        {/* 1. Search */}
        <div className="relative lg:col-span-5">
          <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by reference (e.g. RHB-2026) or equipment..."
            className="w-full pl-9 pr-4 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] placeholder-[#737995] bg-[#F8F9FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
          />
        </div>

        {/* 2. Category Dropdown */}
        <div className="relative lg:col-span-3">
          <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <polygon points="12 2 2 7 12 12 22 7 12 2" />
              <polyline points="2 17 12 22 22 17" />
              <polyline points="2 12 12 17 22 12" />
            </svg>
          </div>
          <select
            value={categoryFilter}
            onChange={(e) => onCategoryChange(e.target.value as ResourceCategory | 'All')}
            className="w-full pl-9 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F8F9FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium appearance-none cursor-pointer"
          >
            <option value="All">All Categories</option>
            {allCategories.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
          <div className="absolute right-3.5 top-3 text-[#737995] pointer-events-none">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>

        {/* 3. Date Selector */}
        <div className="relative lg:col-span-2">
          <div className="absolute left-3 top-2.5 text-[#737995] pointer-events-none">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <input
            type="date"
            aria-label="Filter by reservation date"
            value={dateFilter}
            onChange={(e) => onDateChange(e.target.value)}
            className="w-full pl-9 pr-3 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F8F9FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium cursor-pointer"
          />
        </div>

        {/* 4. Sort Dropdown */}
        <div className="relative lg:col-span-2">
          <div className="absolute left-3 top-2.5 text-[#737995] pointer-events-none">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
            </svg>
          </div>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as 'newest' | 'oldest')}
            className="w-full pl-8 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F8F9FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium appearance-none cursor-pointer"
          >
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
          </select>
          <div className="absolute right-3 top-3 text-[#737995] pointer-events-none">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>
    </div>
  );
}
