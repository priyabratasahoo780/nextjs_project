'use client';

import React from 'react';
import Link from 'next/link';
import { Booking } from '@/types/booking';
import { Resource } from '@/types/resource';

interface FrequentlyBookedChartProps {
  bookings: Booking[];
  resources: Resource[];
}

export default function FrequentlyBookedChart({
  bookings,
  resources,
}: FrequentlyBookedChartProps) {
  // Aggregate booking count per resource
  const countsMap = new Map<string, number>();
  bookings.forEach((b) => {
    countsMap.set(b.resourceId, (countsMap.get(b.resourceId) || 0) + b.quantity);
  });

  // Sort resources by bookings count
  const ranked = resources
    .map((r) => {
      const bookedCount = countsMap.get(r.id) || 0;
      return { resource: r, bookedCount };
    })
    .sort((a, b) => b.bookedCount - a.bookedCount)
    .slice(0, 5);

  const highestCount = ranked[0]?.bookedCount || 1;

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-extrabold text-slate-900 text-base">Top Booked Equipment</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Most requested campus resources by cumulative reserved units
          </p>
        </div>
        <Link
          href="/admin/resources"
          className="text-xs font-bold text-blue-600 hover:underline"
        >
          View Catalogue &rarr;
        </Link>
      </div>

      <div className="space-y-3 pt-1">
        {ranked.length === 0 || highestCount === 0 ? (
          <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50/80 text-indigo-600 flex items-center justify-center mb-2.5 text-2xl shadow-inner border border-indigo-100/60">
              📊
            </div>
            <p className="text-xs font-black text-slate-800">No Booking Utilization Data</p>
            <p className="text-[11px] text-slate-400 mt-1 max-w-xs leading-relaxed">
              As students reserve equipment and resources, the highest-demand assets will rank here automatically with live metrics.
            </p>
          </div>
        ) : (
          ranked.map(({ resource, bookedCount }, index) => {
            const barWidth = Math.round((bookedCount / highestCount) * 100);

            return (
              <div key={resource.id} className="space-y-1.5 text-xs">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span className="w-5 h-5 rounded-full bg-slate-100 font-mono font-bold text-[10px] text-slate-600 flex items-center justify-center shrink-0">
                      {index + 1}
                    </span>
                    <Link
                      href={`/admin/resources/${resource.id}`}
                      className="font-bold text-slate-900 hover:text-blue-600 transition truncate max-w-xs"
                    >
                      {resource.name}
                    </Link>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    <span className="text-[10px] text-slate-400">{resource.category}</span>
                    <span className="font-mono font-extrabold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">
                      {bookedCount} Units
                    </span>
                  </div>
                </div>

                <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-600 h-full rounded-full transition-all duration-300"
                    style={{ width: `${Math.max(barWidth, 6)}%` }}
                  />
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
