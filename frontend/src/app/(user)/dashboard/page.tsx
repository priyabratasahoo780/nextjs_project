import React from 'react';
import Link from 'next/link';

export default function UserDashboardPage() {
  const stats = [
    { label: 'Active Bookings', value: '2', change: 'Next booking tomorrow' },
    { label: 'Pending Requests', value: '1', change: 'Awaiting lab approval' },
    { label: 'Completed Reservations', value: '14', change: 'Last: 3 days ago' },
    { label: 'Available Resources', value: '38', change: 'Ready for booking' },
  ];

  const upcomingBookings = [
    {
      id: 'BK-1029',
      title: 'Conference Room B (AV Equipped)',
      category: 'Meeting Rooms',
      date: 'Tomorrow, Nov 17',
      time: '10:00 AM - 12:30 PM',
      status: 'Confirmed',
      statusClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    },
    {
      id: 'BK-1033',
      title: 'Sony Alpha FX3 Camera Kit',
      category: 'Equipment',
      date: 'Thursday, Nov 19',
      time: '02:00 PM - 06:00 PM',
      status: 'Pending',
      statusClass: 'bg-amber-50 text-amber-700 border-amber-200',
    },
  ];

  const popularResources = [
    {
      id: 'res-1',
      title: 'High-Performance GPU Workstation',
      category: 'Computing Lab',
      location: 'Lab 402, Block C',
      status: 'Available',
    },
    {
      id: 'res-2',
      title: 'Podcast & Audio Studio Suite',
      category: 'Media Studio',
      location: 'Media Center, Room 12',
      status: 'Available',
    },
    {
      id: 'res-3',
      title: 'Robotics Prototyping Kit v2',
      category: 'Hardware',
      location: 'Makerspace Locker #08',
      status: 'Booked',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Welcome Banner */}
      <div className="bg-white rounded-2xl p-6 sm:p-8 border border-slate-200/80 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900">
            Welcome back, John 👋
          </h1>
          <p className="mt-1 text-sm sm:text-base text-slate-500">
            Track your ongoing reservations and discover resources ready for booking.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <Link
            href="/resources"
            className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-lg shadow-sm transition"
          >
            Browse Resources
          </Link>
          <Link
            href="/bookings"
            className="px-4 py-2.5 bg-white hover:bg-slate-50 border border-slate-300 text-slate-700 font-medium text-sm rounded-lg transition"
          >
            View Bookings
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white p-5 rounded-xl border border-slate-200/80 shadow-sm">
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">
              {stat.label}
            </p>
            <p className="text-2xl font-bold text-slate-900 mt-2">{stat.value}</p>
            <p className="text-xs text-slate-400 mt-1">{stat.change}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Upcoming Bookings */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Upcoming Reservations</h2>
              <p className="text-xs text-slate-500">Your scheduled items and venues</p>
            </div>
            <Link href="/bookings" className="text-xs font-semibold text-blue-600 hover:underline">
              See all
            </Link>
          </div>

          <div className="space-y-3">
            {upcomingBookings.map((booking) => (
              <div
                key={booking.id}
                className="p-4 rounded-xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono text-slate-400">{booking.id}</span>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full border font-medium ${booking.statusClass}`}
                    >
                      {booking.status}
                    </span>
                  </div>
                  <h3 className="font-semibold text-slate-900 mt-1">{booking.title}</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    {booking.category} • {booking.date} ({booking.time})
                  </p>
                </div>
                <Link
                  href={`/bookings/${booking.id}`}
                  className="text-xs font-medium text-slate-600 hover:text-slate-900 px-3 py-1.5 bg-white border border-slate-200 rounded-md self-start sm:self-auto hover:bg-slate-100 transition"
                >
                  Details
                </Link>
              </div>
            ))}
          </div>
        </div>

        {/* Featured / Quick Resources */}
        <div className="bg-white rounded-xl border border-slate-200/80 shadow-sm p-6">
          <div className="flex items-center justify-between mb-5">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">Featured Resources</h2>
              <p className="text-xs text-slate-500">Popular items ready for use</p>
            </div>
            <Link href="/resources" className="text-xs font-semibold text-blue-600 hover:underline">
              View catalog
            </Link>
          </div>

          <div className="space-y-3">
            {popularResources.map((res) => (
              <div
                key={res.id}
                className="p-3.5 rounded-lg border border-slate-100 hover:border-slate-200 transition"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-blue-600">{res.category}</span>
                  <span
                    className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
                      res.status === 'Available'
                        ? 'bg-emerald-50 text-emerald-700'
                        : 'bg-slate-100 text-slate-600'
                    }`}
                  >
                    {res.status}
                  </span>
                </div>
                <h4 className="font-medium text-slate-900 text-sm mt-1">{res.title}</h4>
                <p className="text-xs text-slate-400 mt-0.5">{res.location}</p>
                <div className="mt-3">
                  <Link
                    href={`/resources/${res.id}`}
                    className="text-xs font-medium text-blue-600 hover:text-blue-700"
                  >
                    Check Availability &rarr;
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

