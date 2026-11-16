import React from 'react';
import Link from 'next/link';

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-8">
            <Link href="/dashboard" className="flex items-center gap-2 font-bold text-slate-900 text-lg">
              <span className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-black text-sm shadow-sm">
                R
              </span>
              ResourceHub
            </Link>
            <nav className="hidden md:flex items-center gap-1 text-sm font-medium">
              <Link
                href="/dashboard"
                className="px-3 py-2 rounded-md text-slate-700 hover:text-blue-600 hover:bg-slate-50 transition"
              >
                Dashboard
              </Link>
              <Link
                href="/resources"
                className="px-3 py-2 rounded-md text-slate-700 hover:text-blue-600 hover:bg-slate-50 transition"
              >
                Resources
              </Link>
              <Link
                href="/bookings"
                className="px-3 py-2 rounded-md text-slate-700 hover:text-blue-600 hover:bg-slate-50 transition"
              >
                My Bookings
              </Link>
              <Link
                href="/availability"
                className="px-3 py-2 rounded-md text-slate-700 hover:text-blue-600 hover:bg-slate-50 transition"
              >
                Availability
              </Link>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/profile"
              className="flex items-center gap-2 text-sm text-slate-700 hover:text-slate-900 font-medium px-2 py-1.5 rounded-lg hover:bg-slate-100 transition"
            >
              <div className="h-8 w-8 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center font-semibold text-xs">
                JD
              </div>
              <span className="hidden sm:inline">John Doe</span>
            </Link>
            <Link
              href="/login"
              className="text-xs text-slate-500 hover:text-red-600 font-medium px-2.5 py-1.5 rounded-md hover:bg-red-50 transition"
            >
              Sign out
            </Link>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {children}
      </main>
    </div>
  );
}

