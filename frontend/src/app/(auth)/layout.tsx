import React from 'react';
import Link from 'next/link';

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-slate-50 flex flex-col justify-center px-4 py-8 sm:py-12 sm:px-6 lg:px-8 overflow-x-hidden">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center">
        <Link href="/" className="inline-flex items-center gap-2 text-2xl font-bold text-slate-900">
          <img
            src="/ICON.png"
            alt="ResourceHub"
            className="h-9 w-9 rounded-xl object-contain shadow-md shadow-[#6338E8]/30 shrink-0"
          />
          ResourceHub
        </Link>
        <p className="mt-2 text-sm text-slate-500">
          Unified equipment, lab, and room reservation platform
        </p>
      </div>

      <div className="mt-6 sm:mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-white py-6 px-5 shadow-xl shadow-slate-200/50 rounded-2xl sm:py-8 sm:px-10 border border-slate-100">
          {children}
        </div>
      </div>
    </div>
  );
}

