'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { Resource, ResourceCategory } from '@/types/resource';
import { RESOURCE_CATEGORIES, CAMPUS_LOCATIONS } from '@/lib/constants';
import { SearchIcon, MapPinIcon } from '@/components/ui/icons';

export default function AdminInventoryPage() {
  const [mounted, setMounted] = useState(false);
  const [resources, setResources] = useState<Resource[]>(() => resourceStore.getAll());
  const [bookings, setBookings] = useState(() => bookingStore.getAll());

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<ResourceCategory | 'All'>('All');
  const [locationFilter, setLocationFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [sortBy, setSortBy] = useState<'name' | 'quantity-desc' | 'quantity-asc'>('name');

  const dynamicCategories = Array.from(
    new Set([...RESOURCE_CATEGORIES, ...resources.map((r) => r.category).filter(Boolean)])
  );
  const dynamicLocations = Array.from(
    new Set([...CAMPUS_LOCATIONS, ...resources.map((r) => r.location).filter(Boolean)])
  );

  const [editingResource, setEditingResource] = useState<Resource | null>(null);
  const [editTotalQty, setEditTotalQty] = useState(1);
  const [editLocation, setEditLocation] = useState('');
  const [editCategory, setEditCategory] = useState<string>('Cameras');
  const [editStatus, setEditStatus] = useState<Resource['status']>('Available');
  const [editError, setEditError] = useState<string | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  useEffect(() => {
    setMounted(true);
    fetchResourcesFromApi();
    fetchBookingsFromApi();
    const unsubR = resourceStore.subscribe(() => setResources(resourceStore.getAll()));
    const unsubB = bookingStore.subscribe(() => setBookings(bookingStore.getAll()));
    return () => {
      unsubR();
      unsubB();
    };
  }, []);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3000);
  };

  const getResourceStats = (resId: string) => {
    const activeResBookings = bookings.filter(
      (b) => b.resourceId === resId && b.status !== 'Cancelled' && b.status !== 'Rejected' && b.status !== 'Completed'
    );

    const issuedCount = activeResBookings
      .filter((b) => Boolean(b.issuedAt && !b.actualReturnDate))
      .reduce((sum, b) => sum + b.quantity, 0);

    const reservedCount = activeResBookings
      .filter((b) => !b.issuedAt)
      .reduce((sum, b) => sum + b.quantity, 0);

    return { issuedCount, reservedCount };
  };

  const getDynamicStatus = (res: Resource, reserved: number, issued: number) => {
    if (res.status === 'Maintenance') return 'Unavailable';
    const activeCommitted = reserved + issued;
    if (activeCommitted >= res.totalQuantity || res.availableQuantity <= 0) {
      return 'Fully Booked';
    }
    if (activeCommitted > 0 || res.availableQuantity < res.totalQuantity) {
      return 'Partially Available';
    }
    return 'Available';
  };

  // Open Edit Modal
  const openEditModal = (res: Resource) => {
    setEditingResource(res);
    setEditTotalQty(res.totalQuantity);
    setEditLocation(res.location);
    setEditCategory(res.category);
    setEditStatus(res.status);
    setEditError(null);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingResource) return;
    setEditError(null);

    const { reservedCount, issuedCount } = getResourceStats(editingResource.id);
    const minRequiredTotal = reservedCount + issuedCount;

    if (editTotalQty < minRequiredTotal) {
      setEditError(
        `Cannot reduce total inventory to ${editTotalQty}. A minimum of ${minRequiredTotal} units are currently committed (${reservedCount} reserved, ${issuedCount} issued).`
      );
      return;
    }

    const delta = editTotalQty - editingResource.totalQuantity;
    const newAvailable = Math.max(0, editingResource.availableQuantity + delta);

    resourceStore.updateResource(editingResource.id, {
      totalQuantity: editTotalQty,
      availableQuantity: newAvailable,
      location: editLocation,
      category: editCategory as any,
      status: editStatus,
    });

    showToast(`Inventory for ${editingResource.name} updated successfully.`);
    setEditingResource(null);
  };

  // Filtered & Sorted Resource List
  const filteredList = resources
    .filter((r) => {
      const q = search.toLowerCase().trim();
      const matchesSearch =
        !q || r.name.toLowerCase().includes(q) || r.category.toLowerCase().includes(q) || r.location.toLowerCase().includes(q);

      const matchesCat = categoryFilter === 'All' || r.category === categoryFilter;
      const matchesLoc = locationFilter === 'All' || r.location === locationFilter;

      const { reservedCount, issuedCount } = getResourceStats(r.id);
      const dynStatus = getDynamicStatus(r, reservedCount, issuedCount);
      const matchesStatus = statusFilter === 'All' || dynStatus === statusFilter;

      return matchesSearch && matchesCat && matchesLoc && matchesStatus;
    })
    .sort((a, b) => {
      if (sortBy === 'quantity-desc') return b.totalQuantity - a.totalQuantity;
      if (sortBy === 'quantity-asc') return a.totalQuantity - b.totalQuantity;
      return a.name.localeCompare(b.name);
    });

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 bg-slate-900 text-white px-4 py-2.5 rounded-2xl shadow-xl border border-slate-700 text-xs font-bold animate-in fade-in duration-200">
          ✓ {toastMsg}
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Inventory & Asset Stock Control
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            Audit physical inventory levels, committed reservations, active dispatches, and warehouse thresholds.
          </p>
        </div>

        <Link
          href="/admin/resources/add"
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-xs transition"
        >
          + Enroll New Equipment
        </Link>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-5 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 text-xs">
          {/* Search */}
          <div className="relative lg:col-span-2">
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search by equipment model or location..."
              className="w-full pl-9 pr-4 py-2 border border-slate-300 rounded-xl font-semibold text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-600"
            />
            <div className="absolute left-3 top-2.5 text-slate-400 pointer-events-none">
              <SearchIcon size={15} />
            </div>
          </div>

          {/* Category */}
          <div>
            <input
              type="text"
              list="inventory-filter-category"
              value={categoryFilter === 'All' ? '' : categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value ? (e.target.value as any) : 'All')}
              placeholder="All Categories (or type)"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-xs"
            />
            <datalist id="inventory-filter-category">
              <option value="All">All Categories</option>
              {dynamicCategories.map((c) => (
                <option key={c} value={c} />
              ))}
            </datalist>
          </div>

          {/* Location */}
          <div>
            <input
              type="text"
              list="inventory-filter-location"
              value={locationFilter === 'All' ? '' : locationFilter}
              onChange={(e) => setLocationFilter(e.target.value ? e.target.value : 'All')}
              placeholder="All Locations (or type)"
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20 text-xs"
            />
            <datalist id="inventory-filter-location">
              <option value="All">All Locations</option>
              {dynamicLocations.map((loc) => (
                <option key={loc} value={loc} />
              ))}
            </datalist>
          </div>

          <div>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="w-full px-3 py-2 border border-slate-300 rounded-xl font-semibold text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
            >
              <option value="name">Sort by Name</option>
              <option value="quantity-desc">Highest Quantity</option>
              <option value="quantity-asc">Lowest Quantity</option>
            </select>
          </div>
        </div>

        {/* Dynamic Status Filter Bar */}
        <div className="flex items-center gap-1.5 overflow-x-auto text-xs pt-2 border-t border-slate-100">
          <button
            type="button"
            onClick={() => setStatusFilter('All')}
            className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer whitespace-nowrap ${
              statusFilter === 'All'
                ? 'bg-blue-600 text-white shadow-2xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All Inventory
          </button>
          {['Available', 'Partially Available', 'Fully Booked', 'Unavailable'].map((st) => (
            <button
              key={st}
              type="button"
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1 rounded-lg font-bold transition cursor-pointer whitespace-nowrap ${
                statusFilter === st
                  ? 'bg-blue-600 text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Inventory Table */}
      <div className="bg-white rounded-3xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 text-slate-500 uppercase font-bold text-[11px] border-b border-slate-200 tracking-wider">
              <tr>
                <th className="px-5 py-3.5">Equipment / Model</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Location</th>
                <th className="px-5 py-3.5 text-center">Total</th>
                <th className="px-5 py-3.5 text-center">Available</th>
                <th className="px-5 py-3.5 text-center">Reserved</th>
                <th className="px-5 py-3.5 text-center">Issued</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {filteredList.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-16 text-center">
                    <div className="w-14 h-14 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3 text-2xl font-bold shadow-2xs">
                      📊
                    </div>
                    <p className="text-sm font-extrabold text-slate-900">No Inventory Assets Tracked</p>
                    <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                      There are no equipment records in your university warehouse. Enroll your campus hardware assets to audit stock quantities, reservation holds, and active checkouts.
                    </p>
                    <div className="mt-5">
                      <Link
                        href="/admin/resources/add"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-xl text-xs font-bold shadow-md shadow-blue-500/20 transition cursor-pointer"
                      >
                        + Enroll New Equipment
                      </Link>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredList.map((item) => {
                const { reservedCount, issuedCount } = getResourceStats(item.id);
                const dynamicStatus = getDynamicStatus(item, reservedCount, issuedCount);

                return (
                  <tr key={item.id} className="hover:bg-slate-50/60 transition-colors">
                    <td className="px-5 py-4">
                      <div className="flex items-center gap-3">
                        {item.imageUrl && (
                          <img
                            src={item.imageUrl}
                            alt={item.name}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0 shadow-2xs hidden md:block"
                          />
                        )}
                        <div>
                          <p className="font-bold text-slate-900 leading-snug">{item.name}</p>
                          <span className="font-mono text-[10px] text-slate-400">#{item.id}</span>
                        </div>
                      </div>
                    </td>

                    <td className="px-5 py-4 font-semibold text-slate-800">{item.category}</td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-1.5 text-slate-600">
                        <MapPinIcon size={12} className="text-slate-400 shrink-0" />
                        <span className="truncate max-w-[140px]">{item.location}</span>
                      </div>
                    </td>

                    <td className="px-5 py-4 text-center font-extrabold text-slate-900 font-mono">
                      {item.totalQuantity}
                    </td>

                    <td className="px-5 py-4 text-center font-extrabold text-emerald-600 font-mono">
                      {item.availableQuantity}
                    </td>

                    <td className="px-5 py-4 text-center font-extrabold text-amber-600 font-mono">
                      {reservedCount}
                    </td>

                    <td className="px-5 py-4 text-center font-extrabold text-blue-600 font-mono">
                      {issuedCount}
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[11px] font-bold border ${
                          dynamicStatus === 'Available'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : dynamicStatus === 'Partially Available'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : dynamicStatus === 'Fully Booked'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : 'bg-slate-100 text-slate-600 border-slate-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            dynamicStatus === 'Available'
                              ? 'bg-emerald-500'
                              : dynamicStatus === 'Partially Available'
                              ? 'bg-amber-500'
                              : dynamicStatus === 'Fully Booked'
                              ? 'bg-rose-500'
                              : 'bg-slate-400'
                          }`}
                        />
                        {dynamicStatus}
                      </span>
                    </td>

                    <td className="px-5 py-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEditModal(item)}
                          className="px-2.5 py-1.5 border border-slate-300 hover:bg-slate-50 text-slate-700 text-xs font-bold rounded-lg transition shadow-2xs cursor-pointer"
                        >
                          Edit Stock
                        </button>
                        <Link
                          href={`/admin/resources/${item.id}`}
                          className="px-2.5 py-1.5 border border-blue-200 text-blue-600 hover:bg-blue-50 text-xs font-bold rounded-lg transition shadow-2xs"
                        >
                          Specs
                        </Link>
                      </div>
                    </td>
                  </tr>
                );
              }))}
            </tbody>
          </table>
        </div>
      </div>

      {editingResource && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-150 text-xs">
            <div className="flex items-start justify-between pb-3 border-b border-slate-100">
              <div>
                <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                  #{editingResource.id}
                </span>
                <h3 className="text-base font-extrabold text-slate-900 mt-1">
                  Adjust Inventory: {editingResource.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setEditingResource(null)}
                className="text-slate-400 hover:text-slate-600 text-lg font-bold p-1 cursor-pointer"
              >
                ✕
              </button>
            </div>

            {editError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-800 font-semibold leading-relaxed">
                {editError}
              </div>
            )}

            <form onSubmit={handleSaveEdit} className="space-y-4">
              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Total Physical Units *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={editTotalQty}
                  onChange={(e) => setEditTotalQty(parseInt(e.target.value) || 1)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl font-extrabold text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <p className="text-[11px] text-slate-400 mt-1">
                  Safety rule: Cannot be reduced below active committed reservations ({getResourceStats(editingResource.id).reservedCount + getResourceStats(editingResource.id).issuedCount} units currently committed).
                </p>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700 uppercase tracking-wider">
                    Equipment Category
                  </label>
                  <span className="text-[10px] text-blue-600 font-bold">Select preset or type custom</span>
                </div>
                <input
                  type="text"
                  list="inventory-categories-list"
                  required
                  value={editCategory}
                  onChange={(e) => setEditCategory(e.target.value)}
                  placeholder="Select preset or write custom category..."
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <datalist id="inventory-categories-list">
                  {dynamicCategories.map((cat) => (
                    <option key={cat} value={cat} />
                  ))}
                </datalist>
              </div>

              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="block font-bold text-slate-700 uppercase tracking-wider">
                    Warehouse Location
                  </label>
                  <span className="text-[10px] text-blue-600 font-bold">Select or type custom</span>
                </div>
                <input
                  type="text"
                  list="inventory-locations-list"
                  required
                  value={editLocation}
                  onChange={(e) => setEditLocation(e.target.value)}
                  placeholder="Select preset or write custom room..."
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl font-semibold text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                />
                <datalist id="inventory-locations-list">
                  {dynamicLocations.map((loc) => (
                    <option key={loc} value={loc} />
                  ))}
                </datalist>
              </div>

              <div>
                <label className="block font-bold text-slate-700 uppercase tracking-wider mb-1">
                  Facility Operating Status
                </label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value as any)}
                  className="w-full px-3.5 py-2 border border-slate-300 rounded-xl font-semibold text-slate-900 bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
                >
                  <option value="Available">Operational (Available)</option>
                  <option value="Maintenance">Maintenance Hold (Unavailable)</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditingResource(null)}
                  className="px-4 py-2 border border-slate-300 hover:bg-slate-50 text-slate-700 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-xs cursor-pointer"
                >
                  Save Stock Allocation
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
