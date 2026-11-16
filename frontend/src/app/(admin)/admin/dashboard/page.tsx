'use client';

import React from 'react';
import Link from 'next/link';

export default function AdminDashboardPage() {
  const stats = [
    { label: 'Total Catalog Resources', value: '64', change: '+3 added this month', color: 'text-blue-600' },
    { label: 'Pending Approvals', value: '7', change: 'Requires admin action', color: 'text-amber-600' },
    { label: 'Active Checkouts', value: '23', change: 'Currently in use', color: 'text-emerald-600' },
    { label: 'Overdue Returns', value: '2', change: 'Reminders dispatched', color: 'text-red-600' },
  ];

  const pendingRequests = [
    {
      id: 'BK-1033',
      user: 'Sarah Jenkins (Media Dept)',
      resource: 'Sony Alpha FX3 Cinema Camera Kit',
      requestedDate: 'Nov 19, 2026',
      timeSlot: '02:00 PM - 06:00 PM',
      purpose: 'Capstone documentary shooting in studio B',
    },
    {
      id: 'BK-1035',
      user: 'Prof. David Miller (Engineering)',
      resource: 'Conference Room Alpha',
      requestedDate: 'Nov 20, 2026',
      timeSlot: '09:00 AM - 12:00 PM',
      purpose: 'Faculty symposium & thesis defense presentation',
    },
    {
      id: 'BK-1038',
      user: 'Alex Chen (Robotics Club)',
      resource: '3D Printer Farm - Bambu Lab X1-Carbon',
      requestedDate: 'Nov 21, 2026',
      timeSlot: '10:00 AM - 04:00 PM',
      purpose: 'Chassis prototyping for regional competition',
    },
  ];

  const categoryUtilization = [
    { name: 'Computing Workstations', inUse: 12, total: 15, pct: 80 },
    { name: 'Meeting & Seminar Rooms', inUse: 6, total: 8, pct: 75 },
    { name: 'Media & Camera Gear', inUse: 14, total: 20, pct: 70 },
    { name: 'Hardware & Kits', inUse: 9, total: 15, pct: 60 },
  ];

  return (
    <div className="space-y-8">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Admin Control Center</h1>
          <p className="text-sm text-slate-500 mt-1">
            System overview, resource allocation, and incoming reservation requests.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/admin/resources/add"
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition"
          >
            + Add New Resource
          </Link>
          <Link
            href="/admin/issue-return"
            className="px-4 py-2.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 rounded-lg text-sm font-medium transition"
          >
            Scan & Check-In
          </Link>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, idx) => (
          <div key={idx} className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">{s.label}</p>
            <p className={`text-3xl font-extrabold mt-2 ${s.color}`}>{s.value}</p>
            <p className="text-xs text-slate-400 mt-1">{s.change}</p>
          </div>
        ))}
      </div>

      {/* Two Column Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Pending Approval Queue */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-base font-bold text-slate-900">Pending Approvals Queue</h2>
              <p className="text-xs text-slate-500">Reservations awaiting supervisor sign-off</p>
            </div>
            <Link href="/admin/bookings" className="text-xs font-semibold text-blue-600 hover:underline">
              View all requests
            </Link>
          </div>

          <div className="space-y-3">
            {pendingRequests.map((req) => (
              <div
                key={req.id}
                className="p-4 rounded-xl border border-slate-200 bg-slate-50/40 hover:bg-slate-50 transition flex flex-col md:flex-row md:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-xs font-bold text-slate-400">{req.id}</span>
                    <span className="text-xs font-semibold text-slate-900">{req.user}</span>
                  </div>
                  <h3 className="font-semibold text-slate-900 text-sm">{req.resource}</h3>
                  <p className="text-xs text-slate-500">
                    📅 {req.requestedDate} ({req.timeSlot})
                  </p>
                  <p className="text-xs text-slate-600 italic mt-1">&quot;{req.purpose}&quot;</p>
                </div>

                <div className="flex items-center gap-2 self-start md:self-auto shrink-0">
                  <button
                    onClick={() => alert(`Approved ${req.id}`)}
                    className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium rounded-lg transition cursor-pointer"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => alert(`Rejected ${req.id}`)}
                    className="px-3 py-1.5 border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-medium rounded-lg transition cursor-pointer"
                  >
                    Decline
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Real-Time Utilization */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-900 mb-1">Resource Utilization</h2>
          <p className="text-xs text-slate-500 mb-5">Current load across resource categories</p>

          <div className="space-y-4">
            {categoryUtilization.map((cat, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex justify-between text-xs font-medium">
                  <span className="text-slate-700">{cat.name}</span>
                  <span className="text-slate-500">
                    {cat.inUse} / {cat.total} ({cat.pct}%)
                  </span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                    style={{ width: `${cat.pct}%` }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-8 pt-6 border-t border-slate-100">
            <Link
              href="/admin/resources"
              className="w-full py-2 bg-slate-50 hover:bg-slate-100 border border-slate-200 text-slate-700 text-xs font-medium rounded-lg flex items-center justify-center transition"
            >
              Manage Inventory Catalog &rarr;
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

