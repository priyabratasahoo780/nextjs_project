'use client';

import React, { useState } from 'react';
import Link from 'next/link';

interface AdminBooking {
  id: string;
  userName: string;
  department: string;
  resourceTitle: string;
  date: string;
  timeSlot: string;
  status: 'Pending' | 'Confirmed' | 'Active' | 'Completed' | 'Rejected';
}

const mockBookings: AdminBooking[] = [
  {
    id: 'BK-1033',
    userName: 'Sarah Jenkins',
    department: 'Media Studies',
    resourceTitle: 'Sony Alpha FX3 Cinema Camera Kit',
    date: 'Nov 19, 2026',
    timeSlot: '02:00 PM - 06:00 PM',
    status: 'Pending',
  },
  {
    id: 'BK-1035',
    userName: 'Prof. David Miller',
    department: 'Civil Engineering',
    resourceTitle: 'Conference Room Alpha',
    date: 'Nov 20, 2026',
    timeSlot: '09:00 AM - 12:00 PM',
    status: 'Pending',
  },
  {
    id: 'BK-1029',
    userName: 'John Doe',
    department: 'Computer Science',
    resourceTitle: 'Conference Room B (AV Equipped)',
    date: 'Nov 17, 2026',
    timeSlot: '10:00 AM - 12:30 PM',
    status: 'Confirmed',
  },
  {
    id: 'BK-1024',
    userName: 'Alex Chen',
    department: 'Robotics Club',
    resourceTitle: 'High-Performance GPU Workstation',
    date: 'Today',
    timeSlot: '08:00 AM - 02:00 PM',
    status: 'Active',
  },
  {
    id: 'BK-1015',
    userName: 'David Kim',
    department: 'Architecture',
    resourceTitle: '3D Printer Farm - Bambu Lab X1',
    date: 'Nov 12, 2026',
    timeSlot: '09:00 AM - 01:00 PM',
    status: 'Completed',
  },
];

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<AdminBooking[]>(mockBookings);
  const [filter, setFilter] = useState('All');
  const [search, setSearch] = useState('');

  const filtered = bookings.filter((b) => {
    const matchesFilter = filter === 'All' || b.status === filter;
    const matchesSearch =
      b.userName.toLowerCase().includes(search.toLowerCase()) ||
      b.resourceTitle.toLowerCase().includes(search.toLowerCase()) ||
      b.id.toLowerCase().includes(search.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const handleStatusChange = (id: string, newStatus: AdminBooking['status']) => {
    setBookings((prev) =>
      prev.map((b) => (b.id === id ? { ...b, status: newStatus } : b))
    );
  };

  const getStatusBadge = (status: AdminBooking['status']) => {
    switch (status) {
      case 'Pending':
        return 'bg-amber-50 text-amber-700 border-amber-200';
      case 'Confirmed':
        return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Active':
        return 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'Completed':
        return 'bg-slate-100 text-slate-700 border-slate-200';
      case 'Rejected':
        return 'bg-red-50 text-red-700 border-red-200';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Reservations & Bookings Management</h1>
          <p className="text-sm text-slate-500 mt-1">
            Review incoming requests, manage active reservations, and track checkout status.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4">
        <input
          type="text"
          placeholder="Search by student/staff name, booking ID, or asset..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3.5 py-2 border border-slate-300 rounded-lg text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500 max-w-sm w-full"
        />

        <div className="flex items-center gap-2 overflow-x-auto">
          {['All', 'Pending', 'Confirmed', 'Active', 'Completed'].map((tab) => (
            <button
              key={tab}
              onClick={() => setFilter(tab)}
              className={`px-3 py-1.5 rounded-lg text-xs font-medium transition cursor-pointer whitespace-nowrap ${
                filter === tab
                  ? 'bg-blue-600 text-white shadow-sm'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-slate-500 text-xs uppercase font-semibold border-b border-slate-200">
              <tr>
                <th className="px-6 py-3.5">ID</th>
                <th className="px-6 py-3.5">User & Dept</th>
                <th className="px-6 py-3.5">Requested Asset</th>
                <th className="px-6 py-3.5">Scheduled Slot</th>
                <th className="px-6 py-3.5">Status</th>
                <th className="px-6 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/50 transition">
                  <td className="px-6 py-4 font-mono text-xs font-semibold text-slate-500">
                    {b.id}
                  </td>
                  <td className="px-6 py-4">
                    <p className="font-semibold text-slate-900">{b.userName}</p>
                    <p className="text-xs text-slate-400">{b.department}</p>
                  </td>
                  <td className="px-6 py-4">
                    <p className="text-slate-900 font-medium">{b.resourceTitle}</p>
                  </td>
                  <td className="px-6 py-4 text-xs text-slate-600">
                    <p className="font-medium text-slate-800">{b.date}</p>
                    <p className="text-slate-500">{b.timeSlot}</p>
                  </td>
                  <td className="px-6 py-4">
                    <span className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${getStatusBadge(b.status)}`}>
                      {b.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-right space-x-2">
                    <Link
                      href={`/admin/bookings/${b.id}`}
                      className="text-xs font-semibold text-slate-600 hover:text-slate-900"
                    >
                      Inspect
                    </Link>

                    {b.status === 'Pending' && (
                      <>
                        <button
                          onClick={() => handleStatusChange(b.id, 'Confirmed')}
                          className="text-xs font-semibold text-emerald-600 hover:text-emerald-800 cursor-pointer"
                        >
                          Approve
                        </button>
                        <button
                          onClick={() => handleStatusChange(b.id, 'Rejected')}
                          className="text-xs font-semibold text-red-600 hover:text-red-800 cursor-pointer"
                        >
                          Decline
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

