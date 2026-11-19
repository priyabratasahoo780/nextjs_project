'use client';

import React from 'react';
import Link from 'next/link';
import { Resource } from '../../types/resource';
import ResourceCard from './resource-card';
import { SearchIcon, MapPinIcon } from '../ui/icons';

interface ResourceGridProps {
  resources: Resource[];
  isLoading?: boolean;
  viewMode?: 'grid' | 'table';
  isAdmin?: boolean;
  onEdit?: (resource: Resource) => void;
  onDelete?: (resource: Resource) => void;
  onQuickBook?: (resource: Resource) => void;
}

export default function ResourceGrid({
  resources,
  isLoading,
  viewMode = 'grid',
  isAdmin = false,
  onEdit,
  onDelete,
  onQuickBook,
}: ResourceGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
        {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
          <div
            key={i}
            className="bg-white rounded-2xl border border-slate-200 p-5 h-72 animate-pulse space-y-4"
          >
            <div className="h-32 bg-slate-200 rounded-xl" />
            <div className="h-5 bg-slate-200 rounded w-2/3" />
            <div className="h-4 bg-slate-100 rounded w-full" />
            <div className="h-8 bg-slate-200 rounded mt-auto" />
          </div>
        ))}
      </div>
    );
  }

  if (resources.length === 0) {
    return (
      <div className="bg-white rounded-3xl border border-slate-200/90 p-12 text-center shadow-2xs">
        <div className="w-16 h-16 rounded-3xl bg-linear-to-br from-blue-500 to-indigo-600 text-white flex items-center justify-center mx-auto shadow-lg shadow-blue-500/25 mb-3">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
        </div>
        <h4 className="font-black text-slate-900 text-lg">No Matching Campus Resources Found</h4>
        <p className="text-xs text-slate-500 mt-1.5 max-w-sm mx-auto leading-relaxed">
          No equipment or rooms match your current search query. Try resetting your category pills, clearing location filters, or check back later as resources get returned.
        </p>
      </div>
    );
  }

  // Cheqroom Enterprise Table View
  if (viewMode === 'table') {
    return (
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-slate-500 font-bold uppercase tracking-wider">
                <th className="py-3.5 px-4">Asset Tag</th>
                <th className="py-3.5 px-4">Equipment & Model</th>
                <th className="py-3.5 px-4">Category</th>
                <th className="py-3.5 px-4">Location</th>
                <th className="py-3.5 px-4">Stock Availability</th>
                <th className="py-3.5 px-4">Status</th>
                <th className="py-3.5 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {resources.map((res) => {
                const isBookable = res.status === 'Available' || res.status === 'Partially Available';
                const stockPercent = Math.round((res.availableQuantity / res.totalQuantity) * 100);

                return (
                  <tr key={res.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3.5 px-4">
                      <span className="font-mono font-bold text-slate-900 bg-slate-100 px-2 py-0.5 rounded border border-slate-200">
                        #{res.id}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        {res.imageUrl && (
                          <img
                            src={res.imageUrl}
                            alt={res.name}
                            className="w-10 h-10 rounded-lg object-cover border border-slate-200 shrink-0"
                          />
                        )}
                        <div>
                          <p className="font-bold text-slate-900 hover:text-blue-600 transition">
                            <Link href={isAdmin ? `/admin/resources/${res.id}` : `/resources/${res.id}`}>
                              {res.name}
                            </Link>
                          </p>
                          <p className="text-[11px] text-slate-400 line-clamp-1">{res.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="font-medium text-slate-800">{res.category}</span>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-1 text-slate-600">
                        <MapPinIcon size={12} className="text-slate-400" />
                        <span className="truncate max-w-[140px]">{res.location}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 min-w-[150px]">
                      <div className="space-y-1">
                        <div className="flex justify-between text-[11px] font-medium">
                          <span className={res.availableQuantity > 0 ? 'text-emerald-700 font-bold' : 'text-rose-600 font-bold'}>
                            {res.availableQuantity} Free
                          </span>
                          <span className="text-slate-400">{res.totalQuantity} Total</span>
                        </div>
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div
                            className={`h-full rounded-full ${
                              stockPercent === 0
                                ? 'bg-rose-500'
                                : stockPercent < 40
                                ? 'bg-amber-500'
                                : 'bg-emerald-500'
                            }`}
                            style={{ width: `${Math.max(stockPercent, 5)}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                          res.status === 'Available'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : res.status === 'Partially Available'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : res.status === 'Maintenance'
                            ? 'bg-slate-100 text-slate-600 border-slate-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            res.status === 'Available'
                              ? 'bg-emerald-500 animate-pulse'
                              : res.status === 'Partially Available'
                              ? 'bg-amber-500'
                              : res.status === 'Maintenance'
                              ? 'bg-slate-400'
                              : 'bg-rose-500'
                          }`}
                        />
                        {res.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      {isAdmin ? (
                        <div className="flex items-center justify-end gap-1.5">
                          {onEdit && (
                            <button
                              onClick={() => onEdit(res)}
                              className="px-2 py-1 text-xs border border-slate-200 rounded-lg hover:bg-slate-100 font-medium"
                            >
                              Edit
                            </button>
                          )}
                          {onDelete && (
                            <button
                              onClick={() => onDelete(res)}
                              className="px-2 py-1 text-xs border border-rose-200 text-rose-600 rounded-lg hover:bg-rose-50 font-medium"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      ) : (
                        <div className="flex items-center justify-end gap-1.5">
                          {onQuickBook && isBookable && (
                            <button
                              onClick={() => onQuickBook(res)}
                              className="px-2.5 py-1 text-xs border border-blue-600 text-blue-600 hover:bg-blue-50 rounded-lg font-semibold cursor-pointer"
                            >
                              Quick Book
                            </button>
                          )}
                          <Link
                            href={`/bookings/new?resourceId=${res.id}`}
                            className={`px-3 py-1 rounded-lg text-xs font-semibold shadow-xs ${
                              isBookable
                                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                                : 'bg-slate-100 text-slate-400 cursor-not-allowed pointer-events-none'
                            }`}
                          >
                            Reserve
                          </Link>
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    );
  }

  // Cheqroom Cards Grid
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-5">
      {resources.map((resource) => (
        <ResourceCard
          key={resource.id}
          resource={resource}
          isAdmin={isAdmin}
          onEdit={onEdit}
          onDelete={onDelete}
          onQuickBook={onQuickBook}
        />
      ))}
    </div>
  );
}

