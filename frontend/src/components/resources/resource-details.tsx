'use client';

import React from 'react';
import Link from 'next/link';
import { Resource } from '../../types/resource';
import { MapPinIcon, UsersIcon, ClockIcon } from '../ui/icons';

interface ResourceDetailsProps {
  resource: Resource;
  isAdmin?: boolean;
  onEdit?: (resource: Resource) => void;
  onDelete?: (resource: Resource) => void;
}

export default function ResourceDetails({
  resource,
  isAdmin = false,
  onEdit,
  onDelete,
}: ResourceDetailsProps) {
  const statusColors: Record<string, string> = {
    Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    'Partially Available': 'bg-amber-50 text-amber-700 border-amber-200',
    Unavailable: 'bg-rose-50 text-rose-700 border-rose-200',
    Maintenance: 'bg-slate-100 text-slate-600 border-slate-200',
  };

  const isBookable = resource.status === 'Available' || resource.status === 'Partially Available';

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Hero Banner with Image */}
      <div className="relative h-64 sm:h-80 w-full bg-slate-900">
        {resource.imageUrl && (
          <img
            src={resource.imageUrl}
            alt={resource.name}
            className="w-full h-full object-cover opacity-85"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent" />

        <div className="absolute bottom-6 left-6 right-6 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold px-2.5 py-1 rounded bg-blue-600 text-white shadow-xs">
                {resource.category}
              </span>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-black/60 text-slate-200 border border-white/20">
                TAG #{resource.id}
              </span>
              <span
                className={`text-xs font-semibold px-3 py-1 rounded-full border shadow-xs ${
                  statusColors[resource.status] || statusColors.Available
                }`}
              >
                {resource.status}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-white drop-shadow-sm">
              {resource.name}
            </h1>
            <p className="text-xs text-slate-200 flex items-center gap-2">
              <MapPinIcon size={14} className="text-blue-400" />
              <span>{resource.location}</span>
            </p>
          </div>

          <div className="bg-white/10 backdrop-blur-md px-4 py-3 rounded-xl border border-white/20 text-right shrink-0">
            <span className="text-[11px] text-slate-300 block uppercase tracking-wider">Stock In Hub</span>
            <span className="text-xl font-black text-white">
              {resource.availableQuantity} / {resource.totalQuantity}
            </span>
            <span className="text-[10px] text-slate-300 block">Units Available</span>
          </div>
        </div>
      </div>

      <div className="p-6 sm:p-8 space-y-8">
        <div>
          <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider mb-2">
            Overview & Description
          </h3>
          <p className="text-sm text-slate-600 leading-relaxed">{resource.description}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-6 border-t border-slate-100">
          {/* Features and Specifications */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Features & Inclusions
            </h3>
            <div className="flex flex-wrap gap-2">
              {resource.features?.map((f, i) => (
                <span
                  key={i}
                  className="text-xs bg-slate-50 text-slate-700 px-3 py-1.5 rounded-lg border border-slate-200 font-medium"
                >
                  ✓ {f}
                </span>
              ))}
            </div>

            {resource.specifications && resource.specifications.length > 0 && (
              <div className="space-y-2 pt-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Technical Specifications
                </h4>
                <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-2 text-xs">
                  {resource.specifications.map((spec, i) => (
                    <div key={i} className="flex justify-between py-1 border-b border-slate-200/60 last:border-0">
                      <span className="text-slate-500">{spec.key}</span>
                      <span className="font-semibold text-slate-800">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Allocation Rules & Conditions */}
          <div className="space-y-4">
            <h3 className="text-sm font-bold text-slate-900 uppercase tracking-wider">
              Booking Policy & Guidelines
            </h3>

            <div className="bg-slate-50 rounded-xl p-4 border border-slate-100 space-y-3 text-xs">
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                <span className="text-slate-500">Maximum Duration:</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1">
                  <ClockIcon size={13} className="text-slate-400" />
                  {resource.maxDurationHours || 4} Hours per session
                </span>
              </div>
              <div className="flex items-center justify-between pb-2 border-b border-slate-200/60">
                <span className="text-slate-500">Faculty/Admin Clearance:</span>
                <span className="font-semibold text-slate-800">
                  {resource.requiresApproval ? 'Required (Pending Review)' : 'Instant Auto-Approval'}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-slate-500">Support Desk:</span>
                <span className="font-mono text-blue-600">{resource.contactEmail || 'help@resourcehub.edu'}</span>
              </div>
            </div>

            {resource.rules && resource.rules.length > 0 && (
              <div className="space-y-1.5 pt-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">
                  Borrower Rules & Precautions
                </h4>
                <ul className="text-xs text-slate-500 space-y-1.5 list-disc list-inside">
                  {resource.rules.map((rule, idx) => (
                    <li key={idx}>{rule}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Footer Navigation & CTAs */}
      <div className="p-6 bg-slate-50/80 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <Link
          href={isAdmin ? '/admin/resources' : '/resources'}
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          &larr; Back to Catalog
        </Link>

        {isAdmin ? (
          <div className="flex items-center gap-2">
            {onEdit && (
              <button
                onClick={() => onEdit(resource)}
                className="px-4 py-2 bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-semibold rounded-lg shadow-xs transition cursor-pointer"
              >
                Edit Resource
              </button>
            )}
            {onDelete && (
              <button
                onClick={() => onDelete(resource)}
                className="px-4 py-2 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-lg transition cursor-pointer"
              >
                Delete Resource
              </button>
            )}
          </div>
        ) : (
          <Link
            href={`/bookings/new?resourceId=${resource.id}`}
            className={`px-6 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition ${
              isBookable
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : 'bg-slate-200 text-slate-400 pointer-events-none'
            }`}
          >
            {isBookable ? 'Reserve This Resource' : 'Currently Unavailable'}
          </Link>
        )}
      </div>
    </div>
  );
}
