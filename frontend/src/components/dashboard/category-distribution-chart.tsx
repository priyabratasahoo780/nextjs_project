'use client';

import React from 'react';
import { Resource } from '@/types/resource';

interface CategoryDistributionChartProps {
  resources: Resource[];
}

export default function CategoryDistributionChart({
  resources,
}: CategoryDistributionChartProps) {
  const categories = [
    'Cameras',
    'Laptops',
    'Projectors',
    'Meeting Rooms',
    'Laboratory Equipment',
    'Sports Equipment',
  ];

  const totalUnitsAll = resources.reduce((sum, r) => sum + r.totalQuantity, 0) || 1;

  const data = categories.map((cat) => {
    const matched = resources.filter((r) => r.category === cat);
    const total = matched.reduce((s, r) => s + r.totalQuantity, 0);
    const avail = matched.reduce((s, r) => s + r.availableQuantity, 0);
    const inUse = total - avail;
    const sharePercent = Math.round((total / totalUnitsAll) * 100);
    const utilization = total > 0 ? Math.round((inUse / total) * 100) : 0;
    return { name: cat, total, avail, inUse, sharePercent, utilization };
  });

  return (
    <div className="bg-white p-6 rounded-3xl border border-slate-200/90 shadow-2xs space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div>
          <h3 className="font-extrabold text-slate-900 text-base">Category Fleet Distribution</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Capacity & utilization across all 6 equipment categories
          </p>
        </div>
        <span className="text-xs font-mono font-bold text-blue-600 bg-blue-50 px-2.5 py-1 rounded-lg border border-blue-200">
          6 Active Tiers
        </span>
      </div>

      <div className="space-y-3.5 pt-1">
        {data.map((cat) => (
          <div key={cat.name} className="space-y-1.5 text-xs">
            <div className="flex items-center justify-between font-semibold">
              <span className="text-slate-800 font-bold">{cat.name}</span>
              <div className="flex items-center gap-2">
                <span className="text-slate-500">
                  {cat.inUse} in use / {cat.total} total
                </span>
                <span
                  className={`font-mono font-bold px-1.5 py-0.5 rounded text-[10px] ${
                    cat.utilization > 70
                      ? 'bg-rose-100 text-rose-800'
                      : cat.utilization > 30
                      ? 'bg-amber-100 text-amber-800'
                      : 'bg-emerald-100 text-emerald-800'
                  }`}
                >
                  {cat.utilization}% load
                </span>
              </div>
            </div>

            {/* Capacity Progress Bar */}
            <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden flex">
              <div
                className={`h-full rounded-full transition-all duration-300 ${
                  cat.utilization > 70
                    ? 'bg-rose-500'
                    : cat.utilization > 30
                    ? 'bg-amber-500'
                    : 'bg-blue-600'
                }`}
                style={{ width: cat.total > 0 ? `${Math.max(cat.utilization, 2)}%` : '0%' }}
              />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
