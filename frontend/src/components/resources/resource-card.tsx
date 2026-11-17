import React from 'react';
import Link from 'next/link';
import { Resource } from '../../types/resource';
import { MapPinIcon, UsersIcon } from '../ui/icons';

interface ResourceCardProps {
  resource: Resource;
}

export default function ResourceCard({ resource }: ResourceCardProps) {
  const statusStyles: Record<string, string> = {
    Available: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Booked: 'bg-amber-50 text-amber-700 border-amber-200',
    Maintenance: 'bg-rose-50 text-rose-700 border-rose-200',
    Reserved: 'bg-blue-50 text-blue-700 border-blue-200',
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-slate-300 transition flex flex-col justify-between overflow-hidden">
      <div className="p-5">
        <div className="flex items-center justify-between gap-2 mb-2">
          <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
            {resource.category}
          </span>
          <span
            className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${
              statusStyles[resource.status] || statusStyles.Available
            }`}
          >
            {resource.status}
          </span>
        </div>

        <h3 className="font-bold text-slate-900 text-base mb-1.5 line-clamp-1">
          {resource.name}
        </h3>

        <p className="text-xs text-slate-500 mb-3 line-clamp-2">
          {resource.description}
        </p>

        <div className="space-y-1.5 text-xs text-slate-600">
          <div className="flex items-center gap-1.5">
            <MapPinIcon size={13} className="text-slate-400 shrink-0" />
            <span className="truncate">{resource.location}</span>
          </div>
          {resource.capacity && (
            <div className="flex items-center gap-1.5">
              <UsersIcon size={13} className="text-slate-400 shrink-0" />
              <span>Capacity: {resource.capacity} people</span>
            </div>
          )}
        </div>

        {resource.features && resource.features.length > 0 && (
          <div className="flex flex-wrap gap-1 mt-3">
            {resource.features.slice(0, 3).map((feat, i) => (
              <span
                key={i}
                className="text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded font-medium"
              >
                {feat}
              </span>
            ))}
          </div>
        )}
      </div>

      <div className="p-4 bg-slate-50 border-t border-slate-100 flex items-center justify-between gap-3">
        <Link
          href={`/resources/${resource.id}`}
          className="text-xs text-slate-700 hover:text-slate-900 font-medium transition"
        >
          View Specs
        </Link>
        <Link
          href={`/bookings/new?resourceId=${resource.id}`}
          className={`text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm transition ${
            resource.status === 'Available'
              ? 'bg-blue-600 hover:bg-blue-700 text-white'
              : 'bg-slate-200 text-slate-400 cursor-not-allowed pointer-events-none'
          }`}
        >
          Book Now
        </Link>
      </div>
    </div>
  );
}

