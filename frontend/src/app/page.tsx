import React from 'react';
import Link from 'next/link';
import {
  ClockIcon,
  InventoryIcon,
  IssueReturnIcon,
  AnalyticsIcon,
  MapPinIcon,
  UsersIcon,
  SettingsIcon,
  BookingsIcon,
} from '@/components/ui/icons';

export default function HomePage() {
  const features = [
    {
      icon: ClockIcon,
      title: 'Real-Time Availability',
      desc: 'Check live open slots for GPU compute nodes, seminar rooms, and hardware kits with zero double-booking collisions.',
    },
    {
      icon: BookingsIcon,
      title: 'Supervised Approvals',
      desc: 'Configurable automated or supervisor-reviewed authorization flows based on asset tier and student department.',
    },
    {
      icon: IssueReturnIcon,
      title: 'Barcode Issue & Return',
      desc: 'Streamlined front-desk checkout and return logs with instant equipment condition inspection records.',
    },
    {
      icon: AnalyticsIcon,
      title: 'Utilization Analytics',
      desc: 'Track peak contention hours, department usage distribution, and optimize campus facility investments.',
    },
  ];

  const popularResources = [
    { title: 'High-Performance GPU Workstations', category: 'Computing Lab', location: 'Lab 402, Block C', status: 'Available' },
    { title: 'Conference Room Alpha (12 Pax)', category: 'Meeting Rooms', location: 'Building 1, 2nd Floor', status: 'Available' },
    { title: 'Sony Alpha FX3 Cinema Camera Kit', category: 'Media & AV', location: 'Media Desk, Room 10', status: 'In Use' },
    { title: '3D Printer Farm - Bambu Lab X1', category: 'Hardware', location: 'Makerspace Lab 1', status: 'Available' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Navigation Bar */}
      <header className="border-b border-slate-200/80 bg-white/80 backdrop-blur-md sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center gap-2.5 font-bold text-slate-900 text-lg">
            <span className="h-8 w-8 rounded-xl bg-blue-600 text-white flex items-center justify-center font-black text-sm shadow-sm shadow-blue-500/20">
              R
            </span>
            <span>ResourceHub</span>
          </Link>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-slate-600">
            <a href="#features" className="hover:text-blue-600 transition">Features</a>
            <a href="#catalog" className="hover:text-blue-600 transition">Catalog</a>
            <Link href="/admin/dashboard" className="text-slate-500 hover:text-slate-900 transition">
              Admin Portal
            </Link>
          </nav>

          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="text-sm font-medium text-slate-700 hover:text-blue-600 px-3 py-1.5 transition"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-sm font-medium shadow-sm transition"
            >
              Get Started
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section with image.png Background */}
      <section className="relative py-20 sm:py-28 px-4 sm:px-6 lg:px-8 text-center overflow-hidden">
        {/* Background Image Layer */}
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat pointer-events-none"
          style={{ backgroundImage: "url('/images/image.png')" }}
        />
        {/* Subtle gradient overlay for crisp text readability */}
        <div className="absolute inset-0 bg-gradient-to-b from-white/85 via-white/75 to-slate-50/95 pointer-events-none" />

        <div className="relative max-w-5xl mx-auto z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-blue-50/90 backdrop-blur-xs border border-blue-200 text-blue-700 text-xs font-semibold mb-6 shadow-xs">
            <span className="h-2 w-2 rounded-full bg-blue-600 inline-block animate-pulse" />
            <span>Unified Campus & Lab Reservation System</span>
          </div>

          <h1 className="text-4xl sm:text-6xl font-extrabold text-slate-900 tracking-tight leading-tight">
            Reserve University Resources in <span className="text-blue-600">Seconds</span>, Not Days.
          </h1>

          <p className="mt-6 text-base sm:text-lg text-slate-700 font-medium max-w-2xl mx-auto leading-relaxed">
            Effortlessly book high-performance GPU workstations, recording suites, conference rooms, and prototyping hardware through a centralized self-service portal.
          </p>

          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/resources"
              className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-sm rounded-xl shadow-md shadow-blue-500/20 transition"
            >
              Explore Resource Catalog &rarr;
            </Link>
            <Link
              href="/login"
              className="w-full sm:w-auto px-6 py-3 bg-white/90 hover:bg-white backdrop-blur-xs border border-slate-300 text-slate-700 font-semibold text-sm rounded-xl transition shadow-xs"
            >
              Student & Faculty Sign In
            </Link>
          </div>
        </div>
      </section>

      {/* Feature Highlights Grid */}
      <section id="features" className="py-16 bg-white border-y border-slate-200/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs font-bold text-blue-600 uppercase tracking-widest">Built for modern institutions</h2>
            <p className="text-2xl sm:text-3xl font-bold text-slate-900 mt-2">Everything needed to govern shared assets</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {features.map((f, i) => {
              const Icon = f.icon;
              return (
                <div key={i} className="p-6 rounded-2xl border border-slate-100 bg-slate-50/50 hover:bg-slate-50 transition">
                  <div className="p-2.5 rounded-xl bg-white border border-slate-200 inline-block shadow-xs text-blue-600">
                    <Icon size={24} />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mt-4">{f.title}</h3>
                  <p className="text-xs text-slate-500 mt-2 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Sample Catalog Preview */}
      <section id="catalog" className="py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <h2 className="text-2xl font-bold text-slate-900">Featured Campus Resources</h2>
            <p className="text-sm text-slate-500 mt-1">High-demand facilities ready for reservation</p>
          </div>
          <Link
            href="/resources"
            className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1"
          >
            Browse entire catalog &rarr;
          </Link>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popularResources.map((res, idx) => (
            <div key={idx} className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex flex-col justify-between">
              <div>
                <span className="text-[11px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                  {res.category}
                </span>
                <h3 className="font-semibold text-slate-900 text-sm mt-2">{res.title}</h3>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-1">
                  <MapPinIcon size={13} />
                  <span>{res.location}</span>
                </div>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between">
                <span className={`text-[11px] font-semibold ${res.status === 'Available' ? 'text-emerald-700' : 'text-slate-400'}`}>
                  ● {res.status}
                </span>
                <Link
                  href="/login"
                  className="text-xs font-medium text-slate-700 hover:text-blue-600"
                >
                  Book Slot &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Portal Roles Section */}
      <section className="py-12 bg-slate-100 border-t border-slate-200/80">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="p-2 rounded-xl bg-blue-50 text-blue-600 inline-block">
                <UsersIcon size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900 mt-3">Student & Faculty Portal</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Browse lab equipment, reserve seminar rooms, and track active loan checkouts.
              </p>
              <Link
                href="/dashboard"
                className="text-xs font-semibold text-blue-600 hover:underline"
              >
                Go to Student Dashboard &rarr;
              </Link>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
              <div className="p-2 rounded-xl bg-slate-100 text-slate-700 inline-block">
                <SettingsIcon size={24} />
              </div>
              <h3 className="text-base font-bold text-slate-900 mt-3">Admin & Lab Supervisor Portal</h3>
              <p className="text-xs text-slate-500 mt-1 mb-4">
                Approve requests, manage inventory, execute barcode checkout, and review analytics.
              </p>
              <Link
                href="/admin/dashboard"
                className="text-xs font-semibold text-slate-900 hover:underline"
              >
                Go to Admin Control Center &rarr;
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mt-auto bg-white border-t border-slate-200 py-8 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
          <p>© 2026 ResourceHub Platform. All rights reserved.</p>
          <div className="flex items-center gap-6">
            <span className="flex items-center gap-1.5 text-emerald-600 font-medium">
              <span className="h-2 w-2 rounded-full bg-emerald-500 inline-block" /> All Systems Operational
            </span>
            <Link href="/login" className="hover:text-slate-600">Portal Login</Link>
            <Link href="/admin/dashboard" className="hover:text-slate-600">Admin Console</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
