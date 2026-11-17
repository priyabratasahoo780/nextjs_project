'use client';

import React from 'react';
import Link from 'next/link';

interface HeaderProps {
  title?: string;
  userName?: string;
  userRole?: string;
  onMenuToggle?: () => void;
}

export default function Header({
  title = 'Overview',
  userName = 'Alex Morgan',
  userRole = 'Student',
  onMenuToggle,
}: HeaderProps) {
  return (
    <header className="h-16 bg-white border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        {onMenuToggle && (
          <button
            onClick={onMenuToggle}
            className="p-2 text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-lg md:hidden"
            aria-label="Toggle navigation"
          >
            ☰
          </button>
        )}
        <h1 className="text-lg font-bold text-slate-900 tracking-tight">{title}</h1>
      </div>

      <div className="flex items-center gap-4">
        <Link
          href="/bookings/new"
          className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-sm transition"
        >
          <span>+</span> Book Resource
        </Link>

        <div className="flex items-center gap-2.5 pl-3 border-l border-slate-200">
          <div className="h-8 w-8 rounded-full bg-slate-200 text-slate-700 font-bold text-xs flex items-center justify-center">
            {userName.charAt(0)}
          </div>
          <div className="hidden sm:block text-left">
            <span className="block text-xs font-semibold text-slate-900 leading-tight">
              {userName}
            </span>
            <span className="text-[10px] text-slate-500 leading-none">{userRole}</span>
          </div>
        </div>
      </div>
    </header>
  );
}

