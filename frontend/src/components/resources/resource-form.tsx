'use client';

import React, { useState } from 'react';
import { Resource, ResourceCategory, ResourceStatus } from '../../types/resource';
import { RESOURCE_CATEGORIES, CAMPUS_LOCATIONS } from '../../lib/constants';
import { resourceStore } from '../../store/resource-store';

interface ResourceFormProps {
  initialData?: Partial<Resource>;
  onSubmit: (data: Omit<Resource, 'id'> & { id?: string }) => void;
  isLoading?: boolean;
  onCancel?: () => void;
  title?: string;
}

export default function ResourceForm({
  initialData,
  onSubmit,
  isLoading,
  onCancel,
  title = 'Resource Information',
}: ResourceFormProps) {
  const existingResources = resourceStore.getAll();
  const dynamicCategories = Array.from(
    new Set([...RESOURCE_CATEGORIES, ...existingResources.map((r) => r.category).filter(Boolean)])
  );
  const dynamicLocations = Array.from(
    new Set([...CAMPUS_LOCATIONS, ...existingResources.map((r) => r.location).filter(Boolean)])
  );

  const [formData, setFormData] = useState({
    id: initialData?.id,
    name: initialData?.name || '',
    category: (initialData?.category as ResourceCategory) || 'Cameras',
    location: initialData?.location || CAMPUS_LOCATIONS[0],
    totalQuantity: initialData?.totalQuantity ?? 1,
    availableQuantity: initialData?.availableQuantity ?? (initialData?.totalQuantity ?? 1),
    status: (initialData?.status as ResourceStatus) || 'Available',
    description: initialData?.description || '',
    imageUrl:
      initialData?.imageUrl ||
      'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
    features: initialData?.features?.join(', ') || '',
    rules: initialData?.rules?.join(', ') || '',
    requiresApproval: initialData?.requiresApproval ?? true,
    maxDurationHours: initialData?.maxDurationHours || 4,
    contactEmail: initialData?.contactEmail || 'admin@resourcehub.edu',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const featuresArray = formData.features
      .split(',')
      .map((f) => f.trim())
      .filter(Boolean);

    const rulesArray = formData.rules
      .split(',')
      .map((r) => r.trim())
      .filter(Boolean);

    onSubmit({
      ...formData,
      features: featuresArray,
      rules: rulesArray,
      totalQuantity: Number(formData.totalQuantity),
      availableQuantity: Number(formData.availableQuantity),
      maxDurationHours: Number(formData.maxDurationHours),
    });
  };

  return (
    <form onSubmit={handleSubmit} className="bg-white p-6 sm:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
      <div className="border-b border-slate-100 pb-4">
        <h2 className="text-xl font-bold text-slate-900">{title}</h2>
        <p className="text-xs text-slate-500 mt-1">
          Specify equipment specifications, allocation rules, and catalog details.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div className="sm:col-span-2">
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Resource Name *
          </label>
          <input
            type="text"
            required
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="e.g. Sony FX3 Full-Frame Cinema Camera Kit"
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
          />
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Category *
            </label>
            <span className="text-[10px] text-blue-600 font-bold">Select preset or type custom</span>
          </div>
          <div className="relative">
            <input
              type="text"
              list="resource-categories-list"
              required
              value={formData.category}
              onChange={(e) => setFormData({ ...formData, category: e.target.value as ResourceCategory })}
              placeholder="e.g. Cameras, Robotics Kits, VR Headsets..."
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
            <datalist id="resource-categories-list">
              {dynamicCategories.map((cat) => (
                <option key={cat} value={cat} />
              ))}
            </datalist>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Status *
          </label>
          <select
            value={formData.status}
            onChange={(e) => setFormData({ ...formData, status: e.target.value as ResourceStatus })}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          >
            <option value="Available">Available</option>
            <option value="Partially Available">Partially Available</option>
            <option value="Unavailable">Unavailable</option>
            <option value="Maintenance">Maintenance</option>
          </select>
        </div>

        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider">
              Location *
            </label>
            <span className="text-[10px] text-blue-600 font-bold">Select preset or type custom</span>
          </div>
          <div className="relative">
            <input
              type="text"
              list="campus-locations-list"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g. Science Building - Optics Room 204 or Custom Hall"
              className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
            <datalist id="campus-locations-list">
              {dynamicLocations.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Image URL
          </label>
          <input
            type="url"
            value={formData.imageUrl}
            onChange={(e) => setFormData({ ...formData, imageUrl: e.target.value })}
            placeholder="https://images.unsplash.com/..."
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Total Inventory Units *
          </label>
          <input
            type="number"
            min={1}
            required
            value={formData.totalQuantity}
            onChange={(e) => {
              const total = parseInt(e.target.value) || 1;
              setFormData({
                ...formData,
                totalQuantity: total,
                availableQuantity: Math.min(formData.availableQuantity, total),
              });
            }}
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Available Units *
          </label>
          <input
            type="number"
            min={0}
            max={formData.totalQuantity}
            required
            value={formData.availableQuantity}
            onChange={(e) =>
              setFormData({
                ...formData,
                availableQuantity: Math.min(parseInt(e.target.value) || 0, formData.totalQuantity),
              })
            }
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      <div>
        <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
          Description *
        </label>
        <textarea
          rows={3}
          required
          value={formData.description}
          onChange={(e) => setFormData({ ...formData, description: e.target.value })}
          placeholder="Brief details about hardware capabilities, allowed activities, or guidelines..."
          className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Features (Comma separated)
          </label>
          <input
            type="text"
            value={formData.features}
            onChange={(e) => setFormData({ ...formData, features: e.target.value })}
            placeholder="e.g. 4K 120p, CFexpress Dual Slot, XLR Handle"
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 uppercase tracking-wider mb-1.5">
            Usage Rules (Comma separated)
          </label>
          <input
            type="text"
            value={formData.rules}
            onChange={(e) => setFormData({ ...formData, rules: e.target.value })}
            placeholder="e.g. Requires lab clearance, Pack cables securely"
            className="w-full px-3.5 py-2.5 border border-slate-300 rounded-lg text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-4 pt-2 border-t border-slate-100">
        <label className="flex items-center gap-2.5 cursor-pointer text-sm text-slate-700">
          <input
            type="checkbox"
            checked={formData.requiresApproval}
            onChange={(e) => setFormData({ ...formData, requiresApproval: e.target.checked })}
            className="rounded border-slate-300 text-blue-600 focus:ring-blue-500 h-4 w-4 cursor-pointer"
          />
          <span className="font-medium">Requires supervisor / lab staff sign-off</span>
        </label>

        <div className="flex items-center gap-3">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-medium text-xs rounded-lg transition cursor-pointer"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="px-5 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold text-xs rounded-lg shadow-sm transition cursor-pointer"
          >
            {isLoading ? 'Saving...' : 'Save Resource'}
          </button>
        </div>
      </div>
    </form>
  );
}
