'use client';

import React from 'react';
import Link from 'next/link';
import { Resource } from '../../types/resource';
import { MapPinIcon, ClockIcon } from '../ui/icons';

interface ResourceCardProps {
  resource: Resource;
  isAdmin?: boolean;
  onEdit?: (resource: Resource) => void;
  onDelete?: (resource: Resource) => void;
  onQuickBook?: (resource: Resource) => void;
}

export default function ResourceCard({
  resource,
  isAdmin = false,
  onEdit,
  onDelete,
  onQuickBook,
}: ResourceCardProps) {
  const isAvailable = resource.status === 'Available' || resource.status === 'Partially Available';
  const stockPercentage = Math.round((resource.availableQuantity / resource.totalQuantity) * 100);

  return (
    <div className="bg-white rounded-2xl border border-slate-200/90 shadow-xs hover:shadow-lg hover:border-slate-300 transition-all duration-200 flex flex-col justify-between overflow-hidden group">
      {/* Asset Image & Floating Badges */}
      <div className="relative h-48 w-full bg-slate-900 overflow-hidden">
        {resource.imageUrl ? (
          <img
            src={resource.imageUrl}
            alt={resource.name}
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300 opacity-95 group-hover:opacity-100"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400 text-xs font-semibold bg-slate-100">
            No Equipment Photo
          </div>
        )}

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-black/30 pointer-events-none" />

        {/* Top Badges: Category & Cheqroom Tag */}
        <div className="absolute top-3 left-3 flex items-center gap-2">
          <span className="text-[11px] font-bold text-blue-700 bg-white/95 backdrop-blur-md px-2.5 py-1 rounded-lg shadow-sm border border-white/40">
            {resource.category}
          </span>
          <span className="text-[10px] font-mono tracking-wider font-semibold text-slate-200 bg-black/60 backdrop-blur-md px-2 py-1 rounded-lg border border-white/20">
            #{resource.id}
          </span>
        </div>

        {/* Status Pill with Pulsing Dot */}
        <div className="absolute top-3 right-3">
          <span
            className={`inline-flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1 rounded-full backdrop-blur-md shadow-sm border ${
              resource.status === 'Available'
                ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/30'
                : resource.status === 'Partially Available'
                ? 'bg-amber-950/80 text-amber-300 border-amber-500/30'
                : resource.status === 'Maintenance'
                ? 'bg-slate-900/80 text-slate-300 border-slate-500/30'
                : 'bg-rose-950/80 text-rose-300 border-rose-500/30'
            }`}
          >
            <span
              className={`h-2 w-2 rounded-full ${
                resource.status === 'Available'
                  ? 'bg-emerald-400 animate-pulse'
                  : resource.status === 'Partially Available'
                  ? 'bg-amber-400'
                  : resource.status === 'Maintenance'
                  ? 'bg-slate-400'
                  : 'bg-rose-400'
              }`}
            />
            {resource.status}
          </span>
        </div>

        {/* Bottom Image Strip: Max Duration Badge */}
        {resource.maxDurationHours && (
          <div className="absolute bottom-2.5 left-3 flex items-center gap-1.5 text-[11px] font-medium text-white/90 bg-black/50 backdrop-blur-sm px-2 py-0.5 rounded-md">
            <ClockIcon size={12} className="text-blue-300" />
            <span>Max {resource.maxDurationHours}h loan</span>
          </div>
        )}
      </div>

      {/* Card Content */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-3">
        <div>
          <h3 className="font-bold text-slate-900 text-base leading-snug group-hover:text-blue-600 transition-colors line-clamp-1">
            {resource.name}
          </h3>

          <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed mt-1.5">
            {resource.description}
          </p>

          {/* Feature Chips (Cheqroom Kit Specs) */}
          {resource.features && resource.features.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {resource.features.slice(0, 3).map((feat, idx) => (
                <span
                  key={idx}
                  className="text-[10px] font-medium bg-slate-100 text-slate-600 px-2 py-0.5 rounded-md border border-slate-200/60 truncate max-w-[150px]"
                >
                  {feat}
                </span>
              ))}
              {resource.features.length > 3 && (
                <span className="text-[10px] font-medium text-slate-400 self-center">
                  +{resource.features.length - 3} more
                </span>
              )}
            </div>
          )}
        </div>

        {/* Location & Stock Meter */}
        <div className="space-y-2.5 pt-3 border-t border-slate-100">
          <div className="flex items-center gap-1.5 text-xs text-slate-600">
            <MapPinIcon size={13} className="text-slate-400 shrink-0" />
            <span className="truncate font-medium">{resource.location}</span>
          </div>

          <div className="space-y-1.5">
            <div className="flex items-center justify-between text-xs">
              <span className="text-slate-500 font-medium">Inventory Stock:</span>
              <span className="font-bold text-slate-800">
                <span
                  className={
                    resource.availableQuantity > 0 ? 'text-emerald-600' : 'text-rose-600 font-bold'
                  }
                >
                  {resource.availableQuantity}
                </span>
                <span className="text-slate-400 font-normal"> / {resource.totalQuantity} Units Available</span>
              </span>
            </div>

            {/* Skedda/Cheqroom Smooth Stock Progress Bar */}
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden p-0.5 border border-slate-200/50">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  stockPercentage === 0
                    ? 'bg-rose-500'
                    : stockPercentage < 40
                    ? 'bg-amber-500'
                    : 'bg-emerald-500'
                }`}
                style={{ width: `${Math.max(stockPercentage, 4)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Card Actions Footer */}
      <div className="px-5 py-3.5 bg-slate-50/80 border-t border-slate-100 flex items-center justify-between gap-2">
        <Link
          href={isAdmin ? `/admin/resources/${resource.id}` : `/resources/${resource.id}`}
          className="text-xs text-slate-600 hover:text-slate-900 font-semibold transition"
        >
          View Specs &rarr;
        </Link>

        {isAdmin ? (
          <div className="flex items-center gap-1.5">
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(resource)}
                className="px-2.5 py-1.5 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg transition shadow-2xs cursor-pointer"
              >
                Edit
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(resource)}
                className="px-2.5 py-1.5 border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-lg transition cursor-pointer"
              >
                Delete
              </button>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-1.5">
            {onQuickBook && isAvailable && (
              <button
                type="button"
                onClick={() => onQuickBook(resource)}
                className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50 transition cursor-pointer"
              >
                Quick Reserve
              </button>
            )}
            <Link
              href={`/bookings/new?resourceId=${resource.id}`}
              className={`text-xs font-semibold px-3.5 py-1.5 rounded-lg shadow-xs transition ${
                isAvailable
                  ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-blue-500/20'
                  : 'bg-slate-200 text-slate-400 cursor-not-allowed pointer-events-none'
              }`}
            >
              {isAvailable ? 'Book Slot' : 'Out of Stock'}
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
