import React from 'react';
import Link from 'next/link';
import { Resource } from '../../types/resource';

interface ResourceDetailsProps {
  resource: Resource;
}

export default function ResourceDetails({ resource }: ResourceDetailsProps) {
  const statusColors: Record<string, string> = {
    Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Booked: 'bg-amber-50 text-amber-700 border-amber-200',
    Maintenance: 'bg-rose-50 text-rose-700 border-rose-200',
    Reserved: 'bg-blue-50 text-blue-700 border-blue-200',
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      <div className="p-6 border-b border-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-4 mb-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold px-2.5 py-1 rounded bg-blue-50 text-blue-700">
              {resource.category}
            </span>
            <span
              className={`text-xs font-semibold px-2.5 py-1 rounded-full border ${
                statusColors[resource.status] || statusColors.Available
              }`}
            >
              {resource.status}
            </span>
          </div>

          <span className="font-mono text-xs text-slate-400">ID: {resource.id}</span>
        </div>

        <h2 className="text-2xl font-bold text-slate-900 tracking-tight">{resource.name}</h2>
        <p className="text-sm text-slate-600 mt-2 leading-relaxed">{resource.description}</p>
      </div>

      <div className="p-6 grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50/50">
        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Location & Capacity
          </h4>
          <dl className="space-y-2 text-sm">
            <div className="flex justify-between py-1 border-b border-slate-100">
              <dt className="text-slate-500">Location</dt>
              <dd className="font-medium text-slate-900">{resource.location}</dd>
            </div>
            {resource.capacity && (
              <div className="flex justify-between py-1 border-b border-slate-100">
                <dt className="text-slate-500">Max Capacity</dt>
                <dd className="font-medium text-slate-900">{resource.capacity} People</dd>
              </div>
            )}
            {resource.maxDurationHours && (
              <div className="flex justify-between py-1 border-b border-slate-100">
                <dt className="text-slate-500">Max Booking Duration</dt>
                <dd className="font-medium text-slate-900">{resource.maxDurationHours} Hours</dd>
              </div>
            )}
            <div className="flex justify-between py-1 border-b border-slate-100">
              <dt className="text-slate-500">Requires Approval</dt>
              <dd className="font-medium text-slate-900">
                {resource.requiresApproval ? 'Yes (Admin/Faculty)' : 'No (Instant Confirmation)'}
              </dd>
            </div>
          </dl>
        </div>

        <div>
          <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">
            Key Features & Hardware
          </h4>
          <div className="flex flex-wrap gap-1.5 mb-4">
            {resource.features?.map((f, i) => (
              <span
                key={i}
                className="text-xs bg-white text-slate-700 px-3 py-1 rounded-md border border-slate-200 font-medium"
              >
                ✓ {f}
              </span>
            ))}
          </div>

          {resource.specifications && resource.specifications.length > 0 && (
            <div className="space-y-1.5 pt-2">
              <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                Technical Specifications
              </h4>
              {resource.specifications.map((spec, i) => (
                <div key={i} className="flex justify-between text-xs py-1 border-b border-slate-100">
                  <span className="text-slate-500">{spec.key}</span>
                  <span className="font-semibold text-slate-800">{spec.value}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <div className="p-6 bg-white border-t border-slate-200 flex flex-wrap items-center justify-between gap-4">
        <Link
          href="/resources"
          className="text-xs font-semibold text-slate-600 hover:text-slate-900 transition"
        >
          ← Back to All Resources
        </Link>

        <Link
          href={`/bookings/new?resourceId=${resource.id}`}
          className={`px-5 py-2.5 rounded-lg text-sm font-semibold shadow-sm transition ${
            resource.status === 'Available'
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-slate-200 text-slate-400 pointer-events-none'
          }`}
        >
          {resource.status === 'Available' ? 'Reserve This Resource' : 'Currently Unavailable'}
        </Link>
      </div>
    </div>
  );
}

