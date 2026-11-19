'use client';

import React, { useState, useEffect } from 'react';
import { Resource } from '@/types/resource';
import { RESOURCE_CATEGORIES } from '@/lib/constants';
import { MapPinIcon } from '@/components/ui/icons';

interface ResourceSelectorProps {
  resources: Resource[];
  selectedResourceId: string;
  onSelectResource: (resourceId: string) => void;
  disabled?: boolean;
}

export default function ResourceSelector({
  resources,
  selectedResourceId,
  onSelectResource,
  disabled = false,
}: ResourceSelectorProps) {
  const [typedCategory, setTypedCategory] = useState<string>('All');
  const selectedResource = resources.find((r) => r.id === selectedResourceId);

  // Dynamic unique categories from defaults + actual resources
  const allCategories = Array.from(
    new Set([...RESOURCE_CATEGORIES, ...resources.map((r) => r.category).filter(Boolean)])
  );

  // When a resource is selected externally, sync the category field
  useEffect(() => {
    if (selectedResource && selectedResource.category) {
      setTypedCategory(selectedResource.category);
    }
  }, [selectedResourceId]);

  const handleCategoryChange = (cat: string) => {
    setTypedCategory(cat);
    // If the currently selected resource doesn't match the new category, clear selection
    if (cat && cat !== 'All' && selectedResource && selectedResource.category.toLowerCase() !== cat.toLowerCase()) {
      onSelectResource('');
    }
  };

  // Filter resources based on typed or selected category
  const filteredResources = resources.filter((res) => {
    if (!typedCategory || typedCategory === 'All') return true;
    return res.category.toLowerCase().includes(typedCategory.toLowerCase().trim());
  });

  return (
    <div className="space-y-4">
      {/* 1. Category Input (User can type custom category or choose from presets) */}
      <div className="p-4 bg-slate-50/80 rounded-2xl border border-slate-200/90 space-y-2.5">
        <div className="flex items-center justify-between">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-800">
            Resource Category (Type Custom or Select)
          </label>
          <span className="text-[10px] text-blue-700 bg-blue-100/70 border border-blue-200 px-2 py-0.5 rounded-full font-bold">
            Write or Select
          </span>
        </div>

        <div className="relative">
          <input
            type="text"
            list="booking-category-datalist"
            value={typedCategory === 'All' ? '' : typedCategory}
            onChange={(e) => handleCategoryChange(e.target.value ? e.target.value : 'All')}
            placeholder="Type your category (e.g. Cameras, Laptops, Drones, Audio) or pick from list..."
            disabled={disabled}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 bg-white placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 transition"
          />
          <datalist id="booking-category-datalist">
            <option value="All">All Categories</option>
            {allCategories.map((cat) => (
              <option key={cat} value={cat} />
            ))}
          </datalist>
        </div>

        {/* Quick Category Chips */}
        <div className="flex items-center gap-1.5 overflow-x-auto pt-1 pb-1 text-xs no-scrollbar">
          <button
            type="button"
            onClick={() => handleCategoryChange('All')}
            className={`px-3 py-1 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
              typedCategory === 'All' || !typedCategory
                ? 'bg-blue-600 text-white shadow-xs'
                : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
            }`}
          >
            All Categories
          </button>
          {allCategories.map((cat) => {
            const isSelected = typedCategory.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                onClick={() => handleCategoryChange(cat)}
                className={`px-3 py-1 rounded-full text-xs font-bold transition shrink-0 cursor-pointer ${
                  isSelected
                    ? 'bg-blue-600 text-white shadow-xs'
                    : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. Select Resource / Equipment Kit */}
      <div>
        <div className="flex items-center justify-between mb-1.5">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
            Select Resource / Equipment Kit *
          </label>
          <span className="text-[11px] font-semibold text-slate-500">
            {filteredResources.length} asset{filteredResources.length === 1 ? '' : 's'} available
          </span>
        </div>

        <select
          value={selectedResourceId}
          onChange={(e) => onSelectResource(e.target.value)}
          disabled={disabled}
          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-sm font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600 disabled:bg-slate-100 disabled:cursor-not-allowed"
        >
          <option value="">-- Choose a resource from catalogue --</option>
          {filteredResources.map((res) => (
            <option key={res.id} value={res.id}>
              [{res.category}] {res.name} — {res.availableQuantity}/{res.totalQuantity} available ({res.location})
            </option>
          ))}
        </select>

        {filteredResources.length === 0 && (
          <p className="mt-2 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-2.5">
            ⚠️ No catalogue resources currently match category &quot;<strong>{typedCategory}</strong>&quot;. Choose &quot;All Categories&quot; above to see all available inventory.
          </p>
        )}
      </div>

      {/* 3. Selected Resource Preview Card */}
      {selectedResource && (
        <div className="p-4 bg-slate-50/90 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-in fade-in duration-200">
          <div className="flex items-center gap-3.5">
            {selectedResource.imageUrl && (
              <img
                src={selectedResource.imageUrl}
                alt={selectedResource.name}
                className="w-14 h-14 rounded-xl object-cover border border-slate-200 shrink-0 shadow-2xs"
              />
            )}
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  {selectedResource.category}
                </span>
                <span className="text-[10px] font-mono text-slate-500">#{selectedResource.id}</span>
              </div>
              <h4 className="font-bold text-slate-900 text-sm mt-0.5 leading-snug">
                {selectedResource.name}
              </h4>
              <div className="flex items-center gap-1.5 text-xs text-slate-500 mt-1">
                <MapPinIcon size={12} className="text-slate-400 shrink-0" />
                <span>{selectedResource.location}</span>
              </div>
            </div>
          </div>

          <div className="text-left sm:text-right shrink-0 border-t sm:border-t-0 sm:border-l border-slate-200 pt-2 sm:pt-0 sm:pl-4">
            <span className="text-[11px] text-slate-400 block font-medium">Inventory Capacity</span>
            <span className="text-sm font-extrabold text-slate-900">
              <span className={selectedResource.availableQuantity > 0 ? 'text-emerald-600' : 'text-rose-600'}>
                {selectedResource.availableQuantity}
              </span>
              <span className="text-slate-400 font-normal"> / {selectedResource.totalQuantity} Units Free</span>
            </span>
            {selectedResource.maxDurationHours && (
              <span className="text-[10px] text-slate-500 block mt-0.5">
                Max {selectedResource.maxDurationHours}h booking
              </span>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
