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
}: BookingFiltersProps) {
  const resources = resourceStore.getAll();
  const allCategories = Array.from(
    new Set([...RESOURCE_CATEGORIES, ...resources.map((r) => r.category).filter(Boolean)])
  );

  return (
    <div className="bg-white p-5 rounded-2xl sm:rounded-3xl border border-[#E7E8F1] shadow-2xs space-y-4">
      {/* Row 1: Top Status Tabs with Counts (Image 2 style) */}
      {statusTabs && statusTabs.length > 0 && (
        <div className="flex items-center gap-1 sm:gap-2 overflow-x-auto pb-1 no-scrollbar">
          {statusTabs.map((tab) => {
            const isActive = statusFilter === tab.value;
            return (
              <button
                key={tab.value}
                type="button"
                onClick={() => onStatusChange(tab.value)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition cursor-pointer shrink-0 flex items-center gap-2 ${
                  isActive
                    ? 'bg-[#6338E8] text-white shadow-sm shadow-[#6338E8]/30'
                    : 'bg-transparent hover:bg-[#F5F6FC] text-[#171B35]'
                }`}
              >
                <span>{tab.label}</span>
                <span
                  className={`text-[11px] px-2 py-0.5 rounded-full font-bold transition ${
                    isActive ? 'bg-white/25 text-white' : 'bg-[#EDE9FE] text-[#6338E8]'
                  }`}
                >
                  {tab.count}
                </span>
              </button>
            );
          })}
        </div>
      )}

      {/* Row 2: Search, Category, Date Range, Sort (Exact Match to Image 2) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* 1. Search */}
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
            placeholder="Search by reference (e.g. RHB-2026) or equipment..."
            className="w-full pl-9 pr-4 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] placeholder-[#737995] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
          />
        </div>

        {/* 2. Category Dropdown with Vector Layers Icon (NO EMOJI) */}
        <div className="relative">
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
            className="w-full pl-9 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium appearance-none cursor-pointer"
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

        {/* 3. Date Range Selector with Vector Calendar Icons (NO EMOJI) */}
        <div className="relative">
          <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
          <input
            type="text"
            value={dateFilter}
            onChange={(e) => onDateChange(e.target.value)}
            placeholder="dd-mm-yyyy   –   dd-mm-yyyy"
            className="w-full pl-9 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] placeholder-[#737995] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium"
          />
          <div className="absolute right-3.5 top-2.5 text-[#737995] pointer-events-none">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
          </div>
        </div>

        {/* 4. Sort Dropdown with Vector Sort Icon (NO EMOJI) */}
        <div className="relative">
          <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
            </svg>
          </div>
          <select
            value={sortBy}
            onChange={(e) => onSortChange(e.target.value as 'newest' | 'oldest')}
            className="w-full pl-8 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition font-medium appearance-none cursor-pointer"
          >
            <option value="newest">Sort: Newest</option>
            <option value="oldest">Sort: Oldest</option>
          </select>
          <div className="absolute right-3.5 top-3 text-[#737995] pointer-events-none">
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
            </svg>
          </div>
        </div>
      </div>

      {/* Row 3: Secondary Status Pills with Vector Hollow Ring Circles (Exact Match to Image 2) */}
      <div className="flex items-center gap-2 overflow-x-auto text-xs pt-1 no-scrollbar">
        <button
          type="button"
          onClick={() => onStatusChange('All')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap ${
            statusFilter === 'All'
              ? 'bg-[#6338E8] text-white shadow-xs'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          All Statuses
        </button>

        <button
          type="button"
          onClick={() => onStatusChange('Pending')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            statusFilter === 'Pending'
              ? 'bg-[#6338E8] text-white shadow-xs'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full border-2 border-emerald-500 shrink-0 inline-block" />
          <span>Pending</span>
        </button>

        <button
          type="button"
          onClick={() => onStatusChange('Approved')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            statusFilter === 'Approved'
              ? 'bg-[#6338E8] text-white shadow-xs'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full border-2 border-blue-500 shrink-0 inline-block" />
          <span>Approved</span>
        </button>

        <button
          type="button"
          onClick={() => onStatusChange('Rejected')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            statusFilter === 'Rejected'
              ? 'bg-[#6338E8] text-white shadow-xs'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full border-2 border-rose-500 shrink-0 inline-block" />
          <span>Rejected</span>
        </button>

        <button
          type="button"
          onClick={() => onStatusChange('Cancelled')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            statusFilter === 'Cancelled'
              ? 'bg-[#6338E8] text-white shadow-xs'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full border-2 border-slate-400 shrink-0 inline-block" />
          <span>Cancelled</span>
        </button>

        <button
          type="button"
          onClick={() => onStatusChange('Completed')}
          className={`px-3.5 py-1.5 rounded-xl font-bold transition cursor-pointer whitespace-nowrap flex items-center gap-1.5 ${
            statusFilter === 'Completed'
              ? 'bg-[#6338E8] text-white shadow-xs'
              : 'bg-white hover:bg-slate-50 text-[#171B35] border border-[#E7E8F1]'
          }`}
        >
          <span className="w-2.5 h-2.5 rounded-full border-2 border-purple-500 shrink-0 inline-block" />
          <span>Completed</span>
        </button>
      </div>
    </div>
  );
}
