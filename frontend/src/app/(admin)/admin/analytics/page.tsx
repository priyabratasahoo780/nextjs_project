'use client';

import React from 'react';

export default function AdminAnalyticsPage() {
  const topResources = [
    { name: 'High-Performance GPU Workstations', bookings: 148, totalHours: '592 hrs', utilization: '92%' },
    { name: 'Conference Room Alpha', bookings: 94, totalHours: '235 hrs', utilization: '84%' },
    { name: 'Sony Alpha FX3 Camera Kits', bookings: 76, totalHours: '380 hrs', utilization: '78%' },
    { name: '3D Printer Farm - Bambu Lab X1', bookings: 62, totalHours: '310 hrs', utilization: '65%' },
    { name: 'Podcast Recording Suite', bookings: 45, totalHours: '90 hrs', utilization: '52%' },
  ];

  const departmentUsage = [
    { department: 'Computer Science & Engineering', share: '38%', count: 160 },
    { department: 'School of Media & Communication', share: '28%', count: 118 },
    { department: 'Mechanical & Robotics', share: '20%', count: 84 },
    { department: 'Architecture & Design', share: '14%', count: 58 },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Resource Utilization Analytics</h1>
          <p className="text-sm text-slate-500 mt-1">
            Data insights, booking frequency, peak demand hours, and department distribution.
          </p>
        </div>
        <button
          onClick={() => alert('Generating full institutional analytics CSV report...')}
          className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition self-start sm:self-auto cursor-pointer"
        >
          Download Export (CSV)
        </button>
      </div>

      {/* Top Level Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Bookings (Nov)</p>
          <p className="text-3xl font-extrabold text-slate-900 mt-2">420</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">↑ 14% vs last month</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Session Duration</p>
          <p className="text-3xl font-extrabold text-blue-600 mt-2">2.8 hrs</p>
          <p className="text-xs text-slate-400 mt-1">Typical reservation window</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Peak Demand Window</p>
          <p className="text-3xl font-extrabold text-amber-600 mt-2">11 AM - 3 PM</p>
          <p className="text-xs text-slate-400 mt-1">Highest contention period</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
          <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">No-Show / Cancel Rate</p>
          <p className="text-3xl font-extrabold text-slate-700 mt-2">2.8%</p>
          <p className="text-xs text-emerald-600 font-medium mt-1">Within optimal &lt;5% target</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Most Utilized Assets */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-900 mb-1">Most Utilized Resources</h2>
          <p className="text-xs text-slate-500 mb-5">Ranked by total booked hours and frequency</p>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="py-2.5 px-3">Resource Asset</th>
                  <th className="py-2.5 px-3">Total Sessions</th>
                  <th className="py-2.5 px-3">Usage Hours</th>
                  <th className="py-2.5 px-3 text-right">Occupancy Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {topResources.map((res, i) => (
                  <tr key={i} className="hover:bg-slate-50/50">
                    <td className="py-3 px-3 font-semibold text-slate-900">{res.name}</td>
                    <td className="py-3 px-3 text-slate-600">{res.bookings} bookings</td>
                    <td className="py-3 px-3 text-slate-600">{res.totalHours}</td>
                    <td className="py-3 px-3 text-right font-bold text-blue-600">{res.utilization}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Department Usage Breakdown */}
        <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-base font-bold text-slate-900 mb-1">Department Demand</h2>
          <p className="text-xs text-slate-500 mb-5">Proportion of reservations per faculty</p>

          <div className="space-y-4">
            {departmentUsage.map((dept, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="font-medium text-slate-800">{dept.department}</span>
                  <span className="font-semibold text-slate-900">{dept.share}</span>
                </div>
                <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                  <div
                    className="bg-blue-600 h-2 rounded-full"
                    style={{ width: dept.share }}
                  />
                </div>
                <p className="text-[11px] text-slate-400">{dept.count} total reservations logged</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

