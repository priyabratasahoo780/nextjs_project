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
  const [storeTick, setStoreTick] = useState(0);
  const [selectedCategory, setSelectedCategory] = useState<ResourceCategory | 'All'>('All');
  const [selectedStatus, setSelectedStatus] = useState<ResourceStatus | 'All'>('All');
  const [selectedLocation, setSelectedLocation] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'name-asc' | 'name-desc' | 'availability' | 'quantity'>('name-asc');
  const [searchQuery, setSearchQuery] = useState('');

  // Modals for Edit and Delete Confirmation
  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [isUpdating, setIsUpdating] = useState(false);
  const [updateError, setUpdateError] = useState<string | null>(null);
  const [deletingResource, setDeletingResource] = useState<Resource | null>(null);

  useEffect(() => {
    setMounted(true);
    if (typeof window !== 'undefined') {
      const catParam = new URLSearchParams(window.location.search).get('category');
      if (catParam) setSelectedCategory(catParam as ResourceCategory);
    }
    fetchResourcesFromApi();
    const unsub = resourceStore.subscribe(() => {
      setStoreTick((t) => t + 1);
    });
    return () => unsub();
  }, []);

  const totalCatalogCount = mounted ? resourceStore.getAll().length : 0;
  const resources = mounted
    ? resourceStore.filterResources({
        category: selectedCategory,
        status: selectedStatus,
        location: selectedLocation,
        searchQuery,
        sortBy,
      })
    : [];

  const handleReset = () => {
    setSelectedCategory('All');
    setSelectedStatus('All');
    setSelectedLocation('All');
    setSortBy('name-asc');
    setSearchQuery('');
  };

  const hasActiveFilters =
    selectedCategory !== 'All' ||
    selectedStatus !== 'All' ||
    selectedLocation !== 'All' ||
    searchQuery.trim().length > 0;

  const handleUpdateResource = async (data: Omit<Resource, 'id'> & { id?: string }) => {
    if (!editingResource) return;
    setUpdateError(null);
    try {
      setIsUpdating(true);
      await resourceStore.updateResourceAsync(editingResource.id, data);
      setEditingResource(null);
    } catch (err: any) {
      setUpdateError(err?.message || 'Unable to update resource.');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleConfirmDelete = () => {
    if (!deletingResource) return;
    resourceStore.deleteResource(deletingResource.id);
    setDeletingResource(null);
  };

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-24 bg-white rounded-2xl border border-[#E7E8F1]" />
        <div className="h-28 bg-white rounded-3xl border border-[#E7E8F1]" />
        <div className="h-72 bg-white rounded-3xl border border-[#E7E8F1]" />
      </div>
    );
  }

  return (
    <div className="space-y-6 pb-10 antialiased text-[#171B35]">
      {/* Header Card */}
      <div className="bg-white/90 backdrop-blur-xs rounded-2xl border border-[#E7E8F1] p-5 sm:p-6 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#6338E8] bg-[#EDE9FE] px-2.5 py-0.5 rounded-full">
            Fleet Catalog
          </span>
          <h1 className="text-2xl sm:text-[28px] font-bold text-[#171B35] tracking-tight mt-1.5">
            Equipment &amp; Facility Catalog
          </h1>
          <p className="text-xs sm:text-sm text-[#737995] mt-0.5">
            Maintain hardware specifications, stock capacities, campus locations, and approval rules.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 self-start sm:self-auto shrink-0">
          <Link
            href="/admin/inventory"
            className="px-4 py-2.5 bg-white hover:bg-[#F5F6FC] border border-[#E7E8F1] hover:border-[#6338E8]/40 text-[#171B35] rounded-xl text-xs font-semibold transition"
          >
            Stock Ledger
          </Link>
          <Link
            href="/admin/resources/add"
            className="px-4 py-2.5 bg-[#6338E8] hover:bg-[#5228D0] text-white rounded-xl text-xs font-semibold shadow-md shadow-[#6338E8]/25 transition inline-flex items-center gap-1.5 cursor-pointer"
          >
            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <line x1="12" y1="5" x2="12" y2="19" />
              <line x1="5" y1="12" x2="19" y2="12" />
            </svg>
            <span>Add New Resource</span>
          </Link>
        </div>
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
      <div className="flex flex-wrap items-center justify-between gap-2 text-xs font-medium text-[#737995] px-1">
        <span className="tabular-nums font-semibold text-[#171B35]">
          {hasActiveFilters
            ? `Showing ${resources.length} of ${totalCatalogCount} campus resource(s)`
            : `${totalCatalogCount} resource(s) in catalog`}
        </span>
        {totalCatalogCount > 0 ? (
          <span className="text-[#737995]">Select a card to inspect specs, edit allocation, or retire stock</span>
        ) : (
          <span className="text-[#737995]">Scoped strictly to your institution partition</span>
        )}
      </div>

      {/* Grid of Resource Cards or Onboarding / Filtered Empty State */}
      {resources.length === 0 ? (
        totalCatalogCount > 0 ? (
          <div className="bg-white rounded-3xl border border-[#E7E8F1] p-10 text-center shadow-2xs">
            <div className="w-12 h-12 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center mx-auto mb-3">
              <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <h3 className="text-lg font-bold text-[#171B35]">No Matching Equipment Found</h3>
            <p className="text-xs sm:text-sm text-[#737995] mt-1 max-w-md mx-auto">
              None of your {totalCatalogCount} campus resource(s) matched the active category, location, or search filter.
            </p>
            <button
              type="button"
              onClick={handleReset}
              className="mt-5 px-5 py-2.5 bg-[#6338E8] hover:bg-[#5228D0] text-white rounded-xl text-xs font-semibold shadow-sm transition cursor-pointer"
            >
              Reset All Filters
            </button>
          </div>
        ) : (
          <div className="bg-white rounded-3xl border border-[#E7E8F1] p-8 sm:p-12 text-center shadow-2xs relative overflow-hidden">
            <div className="max-w-2xl mx-auto space-y-6 relative z-10">
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-[#6338E8] to-[#8B5CF6] text-white flex items-center justify-center mx-auto shadow-lg shadow-[#6338E8]/25">
                <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.8">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
              </div>

              <div>
                <span className="inline-block text-[10px] font-bold uppercase tracking-widest text-[#6338E8] bg-[#EDE9FE] px-3 py-1 rounded-full">
                  Fresh Institutional Partition
                </span>
                <h3 className="text-2xl sm:text-[26px] font-bold text-[#171B35] tracking-tight mt-2.5">
                  Your Campus Catalog is Ready
                </h3>
                <p className="text-xs sm:text-sm text-[#737995] mt-1.5 leading-relaxed max-w-lg mx-auto">
                  No equipment has been added to your university workspace yet. Enroll cameras, laptops, lab instruments, or meeting rooms so students can discover and book them.
                </p>
              </div>

              {/* Quick 3-Step Workflow Guide */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1 text-left">
                <div className="p-4 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] space-y-2">
                  <span className="w-7 h-7 rounded-xl bg-[#EDE9FE] text-[#6338E8] font-mono font-bold text-xs flex items-center justify-center">
                    01
                  </span>
                  <h4 className="font-bold text-[#171B35] text-xs sm:text-sm">Add Hardware</h4>
                  <p className="text-[11px] text-[#737995] leading-relaxed">
                    Enter equipment specs, stock quantities, photos, and campus room location.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] space-y-2">
                  <span className="w-7 h-7 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono font-bold text-xs flex items-center justify-center">
                    02
                  </span>
                  <h4 className="font-bold text-[#171B35] text-xs sm:text-sm">Students Reserve</h4>
                  <p className="text-[11px] text-[#737995] leading-relaxed">
                    Registered students browse availability calendars and submit slot requests.
                  </p>
                </div>

                <div className="p-4 rounded-2xl bg-[#F5F6FC] border border-[#E7E8F1] space-y-2">
                  <span className="w-7 h-7 rounded-xl bg-amber-50 text-amber-700 border border-amber-200 font-mono font-bold text-xs flex items-center justify-center">
                    03
                  </span>
                  <h4 className="font-bold text-[#171B35] text-xs sm:text-sm">Authorize &amp; Issue</h4>
                  <p className="text-[11px] text-[#737995] leading-relaxed">
                    Approve reservations and verify QR codes during checkout and return inspection.
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
                <Link
                  href="/admin/resources/add"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#6338E8] hover:bg-[#5228D0] text-white rounded-xl text-xs sm:text-sm font-semibold shadow-md shadow-[#6338E8]/25 hover:shadow-lg hover:shadow-[#6338E8]/30 transition cursor-pointer"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                    <line x1="12" y1="5" x2="12" y2="19" />
                    <line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  <span>Add Your First Equipment</span>
                </Link>
                <Link
                  href="/admin/dashboard"
                  className="px-4 py-3 bg-[#F5F6FC] hover:bg-[#EDE9FE]/60 border border-[#E7E8F1] text-[#5A607F] hover:text-[#6338E8] rounded-xl text-xs font-semibold transition"
                >
                  Back to Dashboard
                </Link>
              </div>
            </div>
          </div>
        )
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {resources.map((res) => (
            <ResourceCard
              key={res.id}
              resource={res}
              isAdmin={true}
              onEdit={(r) => {
                setUpdateError(null);
                setEditingResource(r);
              }}
              onDelete={setDeletingResource}
            />
          ))}
        </div>
      )}

      {/* Edit Resource Modal */}
      {editingResource && (
        <div className="fixed inset-0 z-50 bg-[#171A35]/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="max-w-3xl w-full my-8">
            <ResourceForm
              title={`Edit: ${editingResource.name}`}
              initialData={editingResource}
              onSubmit={handleUpdateResource}
              isLoading={isUpdating}
              serverError={updateError}
              onCancel={() => {
                setUpdateError(null);
                setEditingResource(null);
              }}
            />
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingResource && (
        <div className="fixed inset-0 z-50 bg-[#171A35]/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E7E8F1] space-y-4">
            <div className="h-11 w-11 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
              </svg>
            </div>
            <div>
              <h3 className="text-lg font-bold text-[#171B35]">Delete Resource</h3>
              <p className="text-xs text-[#737995] mt-1 leading-relaxed">
                Are you sure you want to remove <strong className="text-[#171B35]">{deletingResource.name}</strong> from your institutional catalog?
              </p>
            </div>

            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setDeletingResource(null)}
                className="px-4 py-2 border border-[#E7E8F1] hover:bg-[#F5F6FC] text-[#171B35] text-xs font-semibold rounded-xl cursor-pointer transition"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white text-xs font-semibold rounded-xl shadow-xs cursor-pointer transition"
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
