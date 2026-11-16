import React from 'react';
import Link from 'next/link';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const navItems = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: '📊' },
    { label: 'Resources', href: '/admin/resources', icon: '📦' },
    { label: 'Bookings', href: '/admin/bookings', icon: '📅' },
    { label: 'Inventory', href: '/admin/inventory', icon: '📋' },
    { label: 'Issue & Return', href: '/admin/issue-return', icon: '🔄' },
    { label: 'Calendar', href: '/admin/calendar', icon: '🗓️' },
    { label: 'Users', href: '/admin/users', icon: '👥' },
    { label: 'Analytics', href: '/admin/analytics', icon: '📈' },
    { label: 'Settings', href: '/admin/settings', icon: '⚙️' },
  ];

  return (
    <div className="min-h-screen bg-slate-100 flex">
      {/* Admin Sidebar */}
      <aside className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0">
        <div className="h-16 flex items-center px-6 border-b border-slate-800 gap-3">
          <span className="h-8 w-8 rounded-lg bg-blue-600 text-white flex items-center justify-center font-bold text-sm">
            R
          </span>
          <div>
            <span className="font-bold text-white text-base block leading-tight">ResourceHub</span>
            <span className="text-[10px] text-blue-400 font-semibold uppercase tracking-wider">
              Admin Portal
            </span>
          </div>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1 text-sm overflow-y-auto">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-center gap-3 px-3 py-2.5 rounded-lg text-slate-300 hover:text-white hover:bg-slate-800 transition font-medium"
            >
              <span>{item.icon}</span>
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800 space-y-2">
          <Link
            href="/dashboard"
            className="flex items-center justify-center gap-2 w-full py-2 bg-slate-800 hover:bg-slate-700 text-xs font-medium rounded-lg text-slate-300 hover:text-white transition"
          >
            &larr; Switch to User View
          </Link>
          <div className="flex items-center gap-3 px-2 pt-2">
            <div className="h-8 w-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-bold">
              AD
            </div>
            <div className="text-xs truncate">
              <p className="text-white font-medium">Administrator</p>
              <p className="text-slate-400 text-[11px]">admin@resourcehub.edu</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Admin Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-slate-200 px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
              Admin Console
            </span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-xs bg-emerald-50 text-emerald-700 border border-emerald-200 px-2.5 py-1 rounded-full font-medium">
              System Online
            </span>
            <Link
              href="/login"
              className="text-xs text-slate-500 hover:text-red-600 font-medium"
            >
              Logout
            </Link>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

