'use client';

import React from 'react';
import { ResourceCategory, ResourceStatus } from '../../types/resource';
import { RESOURCE_CATEGORIES } from '../../lib/constants';
import { SearchIcon } from '../ui/icons';

interface ResourceFiltersProps {
  selectedCategory: ResourceCategory | 'All';
  selectedStatus: ResourceStatus | 'All';
  searchQuery: string;
  onCategoryChange: (cat: ResourceCategory | 'All') => void;
  onStatusChange: (status: ResourceStatus | 'All') => void;
  onSearchChange: (search: string) => void;
  onReset?: () => void;
}

export default function ResourceFilters({
  selectedCategory,
  selectedStatus,
  searchQuery,
  onCategoryChange,
  onStatusChange,
  onSearchChange,
  onReset,
}: ResourceFiltersProps) {
  return (
    <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm space-y-4">
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Search resources by name, lab, location or specs..."
            className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-lg text-sm text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          />
          <div className="absolute left-3 top-2.5 text-slate-400">
            <SearchIcon size={16} />
          </div>
        </div>

        <div className="flex items-center gap-2">
          <select
            value={selectedStatus}
            onChange={(e) => onStatusChange(e.target.value as ResourceStatus | 'All')}
            className="px-3 py-2 border border-slate-300 rounded-lg text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="All">All Statuses</option>
            <option value="Available">Available</option>
            <option value="Booked">Booked</option>
            <option value="Maintenance">Maintenance</option>
          </select>

          {onReset && (
            <button
              onClick={onReset}
              className="px-3 py-2 text-xs font-semibold text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 rounded-lg transition"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      <div className="flex items-center gap-1.5 overflow-x-auto pb-1 text-xs">
        <button
          onClick={() => onCategoryChange('All')}
          className={`px-3 py-1.5 rounded-full font-medium transition shrink-0 ${
            selectedCategory === 'All'
              ? 'bg-blue-600 text-white'
              : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
          }`}
        >
          All Categories
        </button>
        {RESOURCE_CATEGORIES.map((category) => (
          <button
            key={category}
            onClick={() => onCategoryChange(category)}
            className={`px-3 py-1.5 rounded-full font-medium transition shrink-0 ${
              selectedCategory === category
                ? 'bg-blue-600 text-white'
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

