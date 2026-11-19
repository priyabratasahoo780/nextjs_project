'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { Resource, ResourceCategory, ResourceStatus } from '@/types/resource';
import ResourceCard from '@/components/resources/resource-card';
import ResourceFilters from '@/components/resources/resource-filters';
import ResourceForm from '@/components/resources/resource-form';

export default function AdminResourcesPage() {
  const [mounted, setMounted] = useState(false);
  const [resources, setResources] = useState<Resource[]>(() => resourceStore.getAll());
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<ResourceStatus | 'All'>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'name-asc' | 'name-desc' | 'availability' | 'quantity'>('name-asc');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals for Edit and Delete Confirmation
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [deletingResource, setDeletingResource] = useState<Resource | null>(null);

  useEffect(() => {
    setMounted(true);
    fetchResourcesFromApi();
    const unsub = resourceStore.subscribe(() => {
      applyFilters();
    });
    return () => unsub();
  }, [selectedCategory, selectedStatus, selectedLocation, sortBy, searchQuery]);

  const applyFilters = () => {
    const filtered = resourceStore.filterResources({
      category: selectedCategory,
      status: selectedStatus,
      location: selectedLocation,
      searchQuery,
      sortBy,
    });
    setResources(filtered);
  };

  useEffect(() => {
    applyFilters();
  }, [selectedCategory, selectedStatus, selectedLocation, sortBy, searchQuery]);

  const handleReset = () => {
    setSelectedCategory('All');
    setSelectedStatus('All');
    setSelectedLocation('All');
    setSortBy('name-asc');
    setSearchQuery('');
  };

  const handleUpdateResource = (data: Omit<Resource, 'id'> & { id?: string }) => {
    if (!editingResource) return;
    resourceStore.updateResource(editingResource.id, data);
    setEditingResource(null);
  };

  const handleConfirmDelete = () => {
    if (!deletingResource) return;
    resourceStore.deleteResource(deletingResource.id);
    setDeletingResource(null);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-black uppercase tracking-widest text-[#6338E8] bg-[#6338E8]/10 px-2.5 py-0.5 rounded-full border border-[#6338E8]/20">
              Fleet Catalog
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-[#171B35] tracking-tight mt-1">
            Equipment & Facility Catalog Management
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] mt-0.5">
            Maintain hardware specifications, stock capacities, locations, and clearance rules.
          </p>
        </div>

        <Link
          href="/admin/resources/add"
          className="px-4 py-2.5 bg-gradient-to-r from-[#6338E8] to-[#8B5CF6] hover:from-[#5228D3] hover:to-[#7C3AED] text-white rounded-xl text-xs font-bold shadow-md shadow-[#6338E8]/20 transition self-start sm:self-auto cursor-pointer flex items-center gap-1.5"
        >
          <span>+</span>
          <span>Add New Resource</span>
        </Link>
      </div>

      {/* Filters Toolbar */}
      <ResourceFilters
        selectedCategory={selectedCategory}
        selectedStatus={selectedStatus}
        selectedLocation={selectedLocation}
        sortBy={sortBy}
        searchQuery={searchQuery}
        onCategoryChange={setSelectedCategory}
        onStatusChange={setSelectedStatus}
        onLocationChange={setSelectedLocation}
        onSortChange={setSortBy}
        onSearchChange={setSearchQuery}
        onReset={handleReset}
      />

      {/* Resource Count Meta */}
      <div className="flex items-center justify-between text-xs font-medium text-slate-500 px-1">
        <span>Managing {resources.length} resources</span>
        <span className="text-slate-400">Click &apos;Edit&apos; or &apos;Delete&apos; on any card to update specifications</span>
      </div>

      {/* Grid of Resource Cards or Onboarding Card */}
      {resources.length === 0 ? (
        <div className="bg-white rounded-3xl border border-slate-200/90 p-8 sm:p-12 text-center shadow-xs">
          <div className="max-w-xl mx-auto space-y-4">
            <div className="w-16 h-16 rounded-3xl bg-linear-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-blue-500/25 text-2xl font-black">
              📦
            </div>
            
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-widest text-blue-700 bg-blue-50 px-2.5 py-1 rounded-full border border-blue-200">
                Fresh Institutional Partition
              </span>
              <h3 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight mt-2">
                Your Campus Catalog is Ready
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 mt-1.5 leading-relaxed">
                No equipment has been added to your university workspace yet. Start by enrolling laptops, cameras, lab equipment, or project kits so students and faculty can discover and reserve them.
              </p>
            </div>

            {/* Quick 3-Step Guide */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
                <div>
                  <span className="w-6 h-6 rounded-lg bg-blue-100 text-blue-700 font-black text-xs flex items-center justify-center mb-1.5">
                    1
                  </span>
                  <h4 className="font-bold text-slate-900 text-xs">Add Hardware</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                    Enter specs, total inventory stock, and campus location.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
                <div>
                  <span className="w-6 h-6 rounded-lg bg-emerald-100 text-emerald-700 font-black text-xs flex items-center justify-center mb-1.5">
                    2
                  </span>
                  <h4 className="font-bold text-slate-900 text-xs">Students Reserve</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                    Students browse your catalog and request date/time slots.
                  </p>
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col justify-between">
                <div>
                  <span className="w-6 h-6 rounded-lg bg-purple-100 text-purple-700 font-black text-xs flex items-center justify-center mb-1.5">
                    3
                  </span>
                  <h4 className="font-bold text-slate-900 text-xs">Authorize & Issue</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5 leading-normal">
                    One-click approval and physical handover at circulation desk.
                  </p>
                </div>
              </div>
            </div>

            <div className="flex items-center justify-center gap-3 pt-3">
              <button
                type="button"
                onClick={handleReset}
                className="px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-xs font-bold transition cursor-pointer"
              >
                Reset Filters
              </button>
              <Link
                href="/admin/resources/add"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/25 hover:shadow-lg hover:shadow-blue-500/35 transition cursor-pointer"
              >
                <span>+</span>
                <span>Add Your First Equipment</span>
              </Link>
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.map((res) => (
            <ResourceCard
              key={res.id}
              resource={res}
              isAdmin={true}
              onEdit={setEditingResource}
              onDelete={setDeletingResource}
            />
          ))}
        </div>
      )}

      {/* Edit Resource Modal */}
      {editingResource && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-2xl w-full my-8">
            <ResourceForm
              title={`Edit: ${editingResource.name}`}
              initialData={editingResource}
              onSubmit={handleUpdateResource}
              onCancel={() => setEditingResource(null)}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingResource && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="h-10 w-10 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center text-lg font-bold">
              !
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-900">Delete Resource</h3>
              <p className="text-xs text-slate-500 mt-1">
                Are you sure you want to permanently delete <strong>{deletingResource.name}</strong> ({deletingResource.id}) from the catalog? This will remove all associated stock allocations.
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingResource(null)}
                className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-semibold rounded-lg cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-lg shadow-xs cursor-pointer"
              >
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
