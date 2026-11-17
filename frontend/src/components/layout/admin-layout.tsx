'use client';

import React from 'react';
import Sidebar from './sidebar';
import Header from './header';

export default function AdminLayoutWrapper({
  children,
  pageTitle = 'Admin Portal',
}: {
  children: React.ReactNode;
  pageTitle?: string;
}) {
  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header title={pageTitle} userName="Admin User" userRole="System Administrator" />

        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

