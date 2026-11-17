'use client';

import React from 'react';
import { ResourceCategory, ResourceStatus } from '../../types/resource';
import { RESOURCE_CATEGORIES, CAMPUS_LOCATIONS } from '../../lib/constants';
import { SearchIcon } from '../ui/icons';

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
  onReset,
}: ResourceFiltersProps) {
  return (
    <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
      {/* Top search & dropdown bar */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="relative lg:col-span-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search by name, spec, or keyword..."
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          />
          <div className="absolute left-3 top-2.5 text-slate-400">
            <SearchIcon size={16} />
          </div>
        </div>

        <div>
          <select
            value={selectedLocation}
            onChange={(e) => onLocationChange(e.target.value)}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="All">All Campus Locations</option>
            {CAMPUS_LOCATIONS.map((loc) => (
              <option key={loc} value={loc}>
                {loc}
              </option>
            ))}
          </select>
        </div>

        <div>
          <select
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value as ResourceStatus | 'All')}
            className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="All">All Availabilities</option>
            <option value="Available">Available</option>
            <option value="Partially Available">Partially Available</option>
            <option value="Unavailable">Unavailable</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={sortBy}
            onChange={(e) =>
              onSortChange(e.target.value as 'name-asc' | 'name-desc' | 'availability' | 'quantity')
            }
            className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="name-asc">Sort: Name (A-Z)</option>
            <option value="name-desc">Sort: Name (Z-A)</option>
            <option value="availability">Sort: Most Available</option>
            <option value="quantity">Sort: Total Capacity</option>
          </select>

          {onReset && (
            <button
              onClick={onReset}
              className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 rounded-lg transition shrink-0 cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Category Pills Bar */}
      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs pt-1 border-t border-slate-100">
        <button
          onClick={() => onCategoryChange('All')}
          className={`px-3 py-1.5 rounded-full font-medium transition shrink-0 cursor-pointer ${
            selectedCategory === 'All'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          All Categories
        </button>
        {RESOURCE_CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => onCategoryChange(category)}
            className={`px-3 py-1.5 rounded-full font-medium transition shrink-0 cursor-pointer ${
              selectedCategory === category
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            {category}
          </button>
        ))}
      </div>
    </div>
  );
}
