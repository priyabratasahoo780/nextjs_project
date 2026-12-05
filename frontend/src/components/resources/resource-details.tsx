'use client';

import React from 'react';
import Link from 'next/link';
import { Resource } from '../../types/resource';
import { MapPinIcon, ClockIcon } from '../ui/icons';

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
  const statusStyles: Record<string, { badge: string; dot: string }> = {
    Available: {
      badge: 'bg-emerald-500/20 text-emerald-100 border-emerald-400/40',
      dot: 'bg-emerald-400',
    },
    'Partially Available': {
      badge: 'bg-amber-500/20 text-amber-100 border-amber-400/40',
      dot: 'bg-amber-400',
    },
    Unavailable: {
      badge: 'bg-rose-500/20 text-rose-100 border-rose-400/40',
      dot: 'bg-rose-400',
    },
    Maintenance: {
      badge: 'bg-slate-500/30 text-slate-200 border-slate-400/40',
      dot: 'bg-slate-300',
    },
  };

  const currentStatus = statusStyles[resource.status] || statusStyles.Available;
  const isBookable = resource.status === 'Available' || resource.status === 'Partially Available';
  const stockPercent =
    resource.totalQuantity > 0
      ? Math.round((resource.availableQuantity / resource.totalQuantity) * 100)
      : 0;
  const shortTag = resource.id.length > 10 ? resource.id.slice(-6).toUpperCase() : resource.id;

  return (
    <div className="bg-white rounded-3xl border border-[#E7E8F1] shadow-sm overflow-hidden">
      {/* Hero Banner with Photo & Scrim */}
      <div className="relative h-64 sm:h-80 w-full bg-[#171A35] overflow-hidden">
        {resource.imageUrl && (
          <img
            src={resource.imageUrl}
            alt={resource.name}
            className="w-full h-full object-cover opacity-80"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-[#141730] via-[#171A35]/45 to-black/20" />

        {/* Top Floating Badges */}
        <div className="absolute top-5 left-5 right-5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-semibold px-3 py-1 rounded-xl bg-[#6338E8] text-white shadow-md shadow-[#6338E8]/30">
              {resource.category}
            </span>
            <span
              title={`Asset ID: ${resource.id}`}
              className="text-[11px] font-mono font-semibold px-2.5 py-1 rounded-xl bg-black/50 backdrop-blur-md text-slate-200 border border-white/15"
            >
              TAG #{shortTag}
            </span>
          </div>

          <span
            className={`text-xs font-semibold px-3 py-1 rounded-full border backdrop-blur-md inline-flex items-center gap-1.5 ${currentStatus.badge}`}
          >
            <span className={`w-1.5 h-1.5 rounded-full ${currentStatus.dot}`} />
            <span>{resource.status}</span>
          </span>
        </div>

        {/* Bottom Hero Title & Stock Card */}
        <div className="absolute bottom-5 left-5 right-5 text-white flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1.5 min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-white drop-shadow-sm truncate">
              {resource.name}
            </h1>
            <p className="text-xs sm:text-sm text-slate-200 flex items-center gap-2">
              <MapPinIcon size={15} className="text-[#A5B4FC] shrink-0" />
              <span className="truncate">{resource.location}</span>
            </p>
          </div>

          <div className="bg-white/12 backdrop-blur-md px-4 py-3 rounded-2xl border border-white/20 min-w-[148px] shrink-0">
            <div className="flex items-center justify-between gap-3">
              <span className="text-[10px] text-slate-300 uppercase tracking-wider font-semibold">
                Stock in Hub
              </span>
              <span className="text-[10px] font-mono font-bold text-[#A5B4FC] tabular-nums">
                {stockPercent}%
              </span>
            </div>
            <div className="mt-1 flex items-baseline gap-1.5 tabular-nums">
              <span className="text-2xl font-bold text-white">{resource.availableQuantity}</span>
              <span className="text-xs text-slate-300 font-medium">/ {resource.totalQuantity} units</span>
            </div>
            <div className="w-full h-1.5 bg-white/15 rounded-full overflow-hidden mt-2">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  stockPercent === 0 ? 'bg-rose-400' : stockPercent < 50 ? 'bg-amber-400' : 'bg-emerald-400'
                }`}
                style={{ width: `${Math.max(stockPercent, resource.availableQuantity > 0 ? 8 : 0)}%` }}
              />
            </div>
          </div>
        </div>
      </div>

      {/* Quick Telemetry Summary Bar */}
      <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[#E7E8F1] bg-[#F5F6FC]/70 border-b border-[#E7E8F1]">
        <div className="px-6 py-3.5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
            <ClockIcon size={16} />
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#737995] block">
              Max Loan Window
            </span>
            <span className="text-xs font-bold text-[#171B35] tabular-nums">
              {resource.maxDurationHours || 8} Hours / Session
            </span>
          </div>
        </div>

        <div className="px-6 py-3.5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
          </div>
          <div>
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#737995] block">
              Clearance Policy
            </span>
            <span className="text-xs font-bold text-[#171B35]">
              {resource.requiresApproval ? 'Admin Sign-Off Required' : 'Instant Auto-Approval'}
            </span>
          </div>
        </div>

        <div className="px-6 py-3.5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          <div className="min-w-0">
            <span className="text-[10px] uppercase font-bold tracking-wider text-[#737995] block">
              Custodian Desk
            </span>
            <span className="text-xs font-mono font-semibold text-[#6338E8] truncate block">
              {resource.contactEmail || 'Campus Equipment Desk'}
            </span>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="p-6 sm:p-8 space-y-8">
        <div>
          <h3 className="text-xs font-bold text-[#6338E8] uppercase tracking-wider mb-2">
            Overview &amp; Description
          </h3>
          <p className="text-sm text-[#4A5068] leading-relaxed bg-[#F5F6FC]/50 border border-[#E7E8F1] rounded-2xl p-4">
            {resource.description}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Features & Technical Specs */}
          <div className="space-y-5">
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[#171B35] uppercase tracking-wider">
                Features &amp; Inclusions
              </h3>
              {resource.features && resource.features.length > 0 ? (
                <div className="flex flex-wrap gap-2">
                  {resource.features.map((f, i) => (
                    <span
                      key={i}
                      className="inline-flex items-center gap-1.5 text-xs bg-[#EDE9FE]/55 text-[#171B35] px-3 py-1.5 rounded-xl border border-[#DDD6FE] font-semibold"
                    >
                      <svg className="w-3.5 h-3.5 text-[#6338E8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <polyline points="20 6 9 17 4 12" />
                      </svg>
                      <span>{f}</span>
                    </span>
                  ))}
                </div>
              ) : (
                <p className="text-xs text-[#737995] italic">No specific feature tags listed.</p>
              )}
            </div>

            {resource.specifications && resource.specifications.length > 0 && (
              <div className="space-y-2.5 pt-2">
                <h4 className="text-xs font-bold text-[#171B35] uppercase tracking-wider">
                  Technical Specifications
                </h4>
                <div className="bg-[#F5F6FC] rounded-2xl p-4 border border-[#E7E8F1] divide-y divide-[#E7E8F1] text-xs">
                  {resource.specifications.map((spec, i) => (
                    <div key={i} className="flex items-center justify-between gap-4 py-2 first:pt-0 last:pb-0">
                      <span className="text-[#737995] font-medium">{spec.key}</span>
                      <span className="font-semibold text-[#171B35] text-right">{spec.value}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Booking Policy & Precautions */}
          <div className="space-y-5">
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-[#171B35] uppercase tracking-wider">
                Booking Policy &amp; Allocation
              </h3>
              <div className="bg-[#F5F6FC] rounded-2xl p-4 border border-[#E7E8F1] space-y-3 text-xs">
                <div className="flex items-center justify-between pb-2.5 border-b border-[#E7E8F1]">
                  <span className="text-[#737995] font-medium">Maximum Duration</span>
                  <span className="font-bold text-[#171B35] tabular-nums">
                    {resource.maxDurationHours || 8} Hours per session
                  </span>
                </div>
                <div className="flex items-center justify-between pb-2.5 border-b border-[#E7E8F1]">
                  <span className="text-[#737995] font-medium">Approval Workflow</span>
                  <span
                    className={`px-2.5 py-0.5 rounded-full font-semibold text-[11px] ${
                      resource.requiresApproval
                        ? 'bg-amber-50 text-amber-700 border border-amber-200'
                        : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    }`}
                  >
                    {resource.requiresApproval ? 'Pending Review' : 'Instant Approval'}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-[#737995] font-medium">Total Pool Stock</span>
                  <span className="font-mono font-bold text-[#171B35] tabular-nums">
                    {resource.availableQuantity} / {resource.totalQuantity} available
                  </span>
                </div>
              </div>
            </div>

            <div className="space-y-2.5">
              <h4 className="text-xs font-bold text-[#171B35] uppercase tracking-wider">
                Borrower Rules &amp; Precautions
              </h4>
              {resource.rules && resource.rules.length > 0 ? (
                <ul className="space-y-2">
                  {resource.rules.map((rule, idx) => (
                    <li
                      key={idx}
                      className="flex items-start gap-2.5 text-xs text-[#4A5068] bg-white p-2.5 rounded-xl border border-[#E7E8F1]"
                    >
                      <span className="w-5 h-5 rounded-lg bg-[#EDE9FE] text-[#6338E8] font-bold text-[10px] flex items-center justify-center shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{rule}</span>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-[#737995] italic">Standard campus equipment care guidelines apply.</p>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Footer Navigation & CTAs */}
      <div className="px-6 py-4 bg-[#F5F6FC] border-t border-[#E7E8F1] flex flex-wrap items-center justify-between gap-4">
        <Link
          href={isAdmin ? '/admin/resources' : '/resources'}
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5A607F] hover:text-[#6338E8] transition"
        >
          <span>&larr;</span>
          <span>Back to Catalog</span>
        </Link>

        {isAdmin ? (
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/admin/inventory"
              className="px-3.5 py-2 bg-white border border-[#E7E8F1] hover:border-[#6338E8]/40 text-[#5A607F] hover:text-[#171B35] text-xs font-semibold rounded-xl transition"
            >
              Adjust Stock
            </Link>
            {onEdit && (
              <button
                type="button"
                onClick={() => onEdit(resource)}
                className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D0] text-white text-xs font-semibold rounded-xl shadow-sm shadow-[#6338E8]/25 transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
                <span>Edit Resource</span>
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={() => onDelete(resource)}
                className="px-4 py-2 bg-white border border-rose-200 text-rose-600 hover:bg-rose-50 text-xs font-semibold rounded-xl transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
                <span>Delete Resource</span>
              </button>
            )}
          </div>
        ) : (
          <Link
            href={`/bookings/new?resourceId=${resource.id}`}
            className={`px-6 py-2.5 rounded-xl text-xs sm:text-sm font-semibold shadow-sm transition inline-flex items-center gap-2 ${
              isBookable
                ? 'bg-[#6338E8] hover:bg-[#5228D0] text-white shadow-[#6338E8]/25'
                : 'bg-slate-200 text-slate-400 pointer-events-none'
            }`}
          >
            <span>{isBookable ? 'Reserve This Resource' : 'Currently Unavailable'}</span>
            {isBookable && <span>&rarr;</span>}
          </Link>
        )}
      </div>
    </div>
  );
}
