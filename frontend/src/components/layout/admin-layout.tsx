'use client';

import React, { useState, useEffect } from 'react';
import Sidebar from './sidebar';
import Header from './header';
import { authStore } from '@/store/auth-store';
import { User } from '@/types/user';

export default function AdminLayoutWrapper({
  children,
  pageTitle = 'Admin Portal',
}: {
  children: React.ReactNode;
  pageTitle?: string;
}) {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    setCurrentUser(authStore.getState().user);
    const unsubscribe = authStore.subscribe((state) => {
      setCurrentUser(state.user);
    });
    return () => unsubscribe();
  }, []);

  return (
    <div className="min-h-screen bg-slate-100 flex">
      <Sidebar />

      <div className="flex-1 flex flex-col min-w-0">
        <Header
          title={pageTitle}
          userName={currentUser?.name || 'Admin User'}
          userRole={currentUser?.universityName ? `${currentUser.universityName} (${currentUser.universityCode})` : 'System Administrator'}
        />

        <main className="flex-1 p-6 overflow-y-auto">
          {children}
        </main>
      </div>
    </div>
  );
}

