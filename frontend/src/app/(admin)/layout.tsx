'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  DashboardIcon,
  ResourcesIcon,
  BookingsIcon,
  InventoryIcon,
  IssueReturnIcon,
  CalendarIcon,
  UsersIcon,
  AnalyticsIcon,
  SettingsIcon,
  BellIcon,
} from '@/components/ui/icons';
import { authStore } from '@/store/auth-store';
import { authApiService } from '@/services/auth-api-service';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { issueReturnStore, fetchIssuesFromApi } from '@/store/issue-return-store';
import { isDemoAccount } from '@/lib/utils';
import { User } from '@/types/user';

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [pendingCount, setPendingCount] = useState(0);
  const [overdueCount, setOverdueCount] = useState(0);
  const notificationMenuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (notificationMenuRef.current && !notificationMenuRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  useEffect(() => {
    const initialState = authStore.getState();
    if (!initialState.isAuthenticated || !initialState.user || initialState.user.role !== 'Admin') {
      router.replace('/login?role=admin');
      return;
    }

    setCurrentUser(initialState.user);
    setAuthReady(true);
    fetchResourcesFromApi();
    fetchBookingsFromApi();
    fetchIssuesFromApi();

    if (!isDemoAccount(initialState.user.email)) {
      authApiService
        .getMe()
        .then((fresh) => {
          if (fresh.role !== 'ADMIN') {
            authStore.logout();
            router.replace('/login?role=admin');
            return;
          }
          authStore.updateUserProfile({
            name: fresh.name,
            role: 'Admin',
            department: fresh.department || 'Administration',
            studentOrEmployeeId: fresh.studentOrEmployeeId || '',
            phone: fresh.phone || '',
            universityCode: fresh.universityCode,
            universityName: fresh.universityName,
            avatarUrl: fresh.profileImage,
            profileImage: fresh.profileImage,
            createdAt: fresh.createdAt,
          });
        })
        .catch((err: any) => {
          if (err?.statusCode === 401 || err?.statusCode === 403) {
            authStore.logout();
            router.replace('/login?role=admin');
          }
        });
    }

    const syncAlerts = () => {
      setPendingCount(bookingStore.getAll().filter((b) => b.status === 'Pending').length);
      setOverdueCount(issueReturnStore.getOverdueIssues().length);
    };
    syncAlerts();

    const unsub = authStore.subscribe((state) => {
      if (!state.isAuthenticated || !state.user || state.user.role !== 'Admin') {
        setCurrentUser(null);
        setAuthReady(false);
        router.replace('/login?role=admin');
        return;
      }
      setCurrentUser(state.user);
      setAuthReady(true);
    });
    const unsubB = bookingStore.subscribe(syncAlerts);
    const unsubI = issueReturnStore.subscribe(syncAlerts);
    return () => {
      unsub();
      unsubB();
      unsubI();
    };
  }, [router]);

  // Close mobile sidebar on route change
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  const adminUniversityCode = currentUser?.universityCode || '';
  const adminUniversityName = currentUser?.universityName || 'My Institution';

  const handleCopyCode = () => {
    if (!adminUniversityCode) return;
    navigator.clipboard.writeText(adminUniversityCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleLogout = () => {
    authStore.logout();
    resourceStore.resetForSession(null);
    bookingStore.resetForSession();
    issueReturnStore.resetForSession();
    router.push('/login');
  };

  const navItems = [
    { label: 'Dashboard', href: '/admin/dashboard', icon: DashboardIcon },
    { label: 'Bookings', href: '/admin/bookings', icon: BookingsIcon },
    { label: 'Calendar', href: '/admin/calendar', icon: CalendarIcon },
    { label: 'Resources', href: '/admin/resources', icon: ResourcesIcon },
    { label: 'Inventory', href: '/admin/inventory', icon: InventoryIcon },
    { label: 'Issue & Return', href: '/admin/issue-return', icon: IssueReturnIcon },
    { label: 'Users', href: '/admin/users', icon: UsersIcon },
    { label: 'Analytics', href: '/admin/analytics', icon: AnalyticsIcon },
    { label: 'Settings', href: '/admin/settings', icon: SettingsIcon },
  ];

  if (!authReady || !currentUser) {
    return (
      <div className="min-h-screen bg-[#F5F6FC] flex items-center justify-center text-sm font-semibold text-[#5A607F]">
        Redirecting to Admin Sign In...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F3FE] flex font-sans antialiased text-[#171B35] relative overflow-x-hidden">
      {/* Admin Portal Global Background Image across all /admin pages */}
      <div
        aria-hidden="true"
        className="fixed inset-0 lg:left-64 pointer-events-none z-0 bg-cover bg-center bg-no-repeat"
        style={{ backgroundImage: "url('/images/admin-bg.jpg')" }}
      />

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-[#171A35]/70 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Admin Light Frosted Lavender Sidebar (Matching Reference Mockup) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-gradient-to-b from-white via-[#FCFBFD] to-[#F1EEFE] text-[#475569] flex flex-col shrink-0 border-r border-[#EAE7FA] shadow-[4px_0_24px_rgba(99,56,232,0.06)] select-none transition-transform duration-300 ease-in-out h-screen overflow-hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Dynamic University Brand & Generated Crest Header */}
        <div className="pt-6 pb-4 px-5 shrink-0 relative z-10 flex flex-col items-center text-center">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden absolute top-3 right-3 p-1.5 text-slate-400 hover:text-[#171B35] rounded-xl hover:bg-[#EDE9FE]/50 transition cursor-pointer"
            aria-label="Close Navigation Menu"
          >
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <line x1="18" y1="6" x2="6" y2="18" />
              <line x1="6" y1="6" x2="18" y2="18" />
            </svg>
          </button>

          <Link href="/admin/dashboard" className="flex flex-col items-center gap-1.5 min-w-0 w-full group">
            <div className="w-12 h-12 flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform duration-200">
              <img
                src="/images/campus-crest-logo.jpg"
                alt={adminUniversityName}
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>
            <div className="min-w-0 w-full px-1">
              <span className="font-bold text-[#171B35] text-[15px] block leading-snug tracking-tight line-clamp-2">
                {adminUniversityName}
              </span>
            </div>
          </Link>

          {adminUniversityCode && (
            <button
              type="button"
              onClick={handleCopyCode}
              className="sm:hidden mt-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-mono font-semibold bg-white/90 text-[#5B32E8] border border-[#DDD6FE] cursor-pointer"
            >
              <span>{adminUniversityCode}</span>
              <span className="font-sans text-[9px] text-[#737995]">
                {copiedCode ? '(Copied)' : '(Copy)'}
              </span>
            </button>
          )}
        </div>

        {/* Navigation Section */}
        <div className="flex-1 px-3.5 py-2 overflow-y-auto space-y-1 relative z-10">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative flex items-center gap-3 px-3 py-2 rounded-2xl text-xs font-semibold transition-all duration-200 ${
                  isActive
                    ? 'bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] text-white shadow-md shadow-[#6338E8]/30'
                    : 'text-[#334155] hover:text-[#6338E8] hover:bg-[#EDE9FE]/55'
                }`}
              >
                <span
                  className={`w-7 h-7 rounded-xl flex items-center justify-center shrink-0 transition-colors ${
                    isActive
                      ? 'bg-white/15 text-white'
                      : 'text-[#6338E8]/85 group-hover:text-[#6338E8]'
                  }`}
                >
                  <Icon size={16} />
                </span>
                <span className="truncate tracking-wide">{item.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Bottom Promo Card + Dynamic University Copyright + Bottom Wave */}
        <div className="p-3.5 pb-4 shrink-0 relative z-10 space-y-2.5">
          <div className="bg-white/85 backdrop-blur-xs border border-[#EAE7FA] rounded-2xl p-4 text-center shadow-xs space-y-2">
            {/* Clean 3D-styled Calendar + Clock Icon */}
            <div className="mx-auto w-12 h-11 flex items-center justify-center">
              <svg width="46" height="42" viewBox="0 0 46 42" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="4" y="6" width="32" height="28" rx="6" fill="#FFFFFF" stroke="#DDD6FE" strokeWidth="1.5" />
                <path d="M4 12C4 8.68629 6.68629 6 10 6H30C33.3137 6 36 8.68629 36 12V15H4V12Z" fill="#6338E8" />
                <rect x="11" y="3" width="3" height="6" rx="1.5" fill="#A78BFA" />
                <rect x="26" y="3" width="3" height="6" rx="1.5" fill="#A78BFA" />
                <rect x="9" y="19" width="4" height="3.5" rx="1" fill="#E9E5FF" />
                <rect x="15.5" y="19" width="4" height="3.5" rx="1" fill="#E9E5FF" />
                <rect x="22" y="19" width="4" height="3.5" rx="1" fill="#E9E5FF" />
                <rect x="9" y="25" width="4" height="3.5" rx="1" fill="#E9E5FF" />
                <rect x="15.5" y="25" width="4" height="3.5" rx="1" fill="#C4B5FD" />
                <circle cx="34" cy="29" r="9" fill="#FFFFFF" stroke="#6338E8" strokeWidth="2.2" />
                <path d="M34 25V29.5L36.8 31" stroke="#6338E8" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </div>
            <div>
              <p className="text-xs font-bold text-[#171B35] leading-tight">
                Book Smart,
                <br />
                Plan Better!
              </p>
              <p className="text-[11px] text-[#737995] mt-1 leading-snug">
                Your campus,
                <br />
                your schedule.
              </p>
            </div>
            <Link
              href="/admin/settings"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] hover:from-[#4C24D0] hover:to-[#6338E8] text-white text-[11px] font-semibold shadow-sm shadow-[#6338E8]/25 transition"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M18 18.72a9.094 9.094 0 003.741-.479 3 3 0 00-4.682-2.72m.94 3.198l.001.031c0 .225-.012.447-.037.666A11.944 11.944 0 0112 21c-2.17 0-4.207-.576-5.963-1.584A6.062 6.062 0 016 18.719m12 0a5.971 5.971 0 00-.941-3.197m0 0A5.995 5.995 0 0012 12.75a5.995 5.995 0 00-5.058 2.772m0 0a3 3 0 00-4.681 2.72 8.986 8.986 0 003.74.477m.94-3.197a5.971 5.971 0 00-.94 3.197M15 6.75a3 3 0 11-6 0 3 3 0 016 0zm6 3a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0zm-13.5 0a2.25 2.25 0 11-4.5 0 2.25 2.25 0 014.5 0z" />
              </svg>
              <span>Need Help ?</span>
            </Link>
          </div>

          <p className="text-[10px] font-medium text-[#737995] text-center truncate px-2">
            &copy; {new Date().getFullYear()} {adminUniversityName}
          </p>
        </div>

        {/* Subtle Lavender Decorative Wave at Bottom of Sidebar */}
        <svg
          aria-hidden="true"
          viewBox="0 0 256 44"
          fill="none"
          className="absolute bottom-0 left-0 right-0 w-full h-11 pointer-events-none z-0 opacity-75"
          preserveAspectRatio="none"
        >
          <path d="M0 24 C 64 4, 128 40, 256 12 L 256 44 L 0 44 Z" fill="#E3DBFE" />
          <path d="M0 34 C 85 16, 175 46, 256 26 L 256 44 L 0 44 Z" fill="#D5C8FD" opacity="0.65" />
        </svg>
      </aside>

      <div className="hidden lg:block w-64 shrink-0" />
      <div className="flex-1 flex flex-col min-w-0 relative z-10">
        <header className="h-16 border-b border-white/70 px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30 backdrop-blur-md bg-white/65">
          <div className="flex items-center gap-2 sm:gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer shrink-0"
              aria-label="Open Navigation Menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            <div
              className="inline-flex items-center gap-2 sm:gap-2.5 text-[#171B35] text-xs sm:text-sm font-semibold min-w-0"
              title={`Active Institutional Partition: ${adminUniversityName}`}
            >
              <span className="w-7 h-7 rounded-lg bg-[#6338E8] text-white flex items-center justify-center shrink-0 shadow-xs shadow-[#6338E8]/25">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
              </span>
              <span className="max-w-[110px] xs:max-w-[150px] sm:max-w-[260px] truncate">{adminUniversityName}</span>
            </div>

            {/* Registration Code Pill */}
            {adminUniversityCode && (
              <button
                type="button"
                onClick={handleCopyCode}
                title="Click to copy institution code"
                className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-mono font-semibold bg-[#F8F9FD] hover:bg-[#EDE9FE]/60 text-[#5A607F] border border-[#E7E8F1] transition cursor-pointer shrink-0"
              >
                <span>{adminUniversityCode}</span>
                <span className="font-sans font-medium text-[10px] text-[#737995]">
                  {copiedCode ? '(Copied)' : '(Copy)'}
                </span>
                <svg className="w-3.5 h-3.5 text-[#8B93B0]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                  <path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" />
                </svg>
              </button>
            )}

            {/* System Live Pill */}
            <div className="hidden md:inline-flex items-center gap-1.5 text-[11px] bg-[#ECFDF5] text-[#059669] border border-[#A7F3D0] px-2.5 py-1 rounded-full font-semibold shrink-0">
              <span className="w-1.5 h-1.5 rounded-full bg-[#10B981] animate-pulse" />
              <span>System Live</span>
            </div>
          </div>

          {/* Right: Notification Bell, Avatar + Chevron, Outlined Sign Out */}
          <div className="flex items-center gap-1.5 sm:gap-3 shrink-0">

            {/* Notification Bell */}
            <div className="relative" ref={notificationMenuRef}>
              <button
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 text-[#737995] hover:text-[#171B35] hover:bg-[#F5F6FC] rounded-xl transition relative cursor-pointer"
                title="Notifications"
              >
                <BellIcon size={18} />
                {(pendingCount > 0 || overdueCount > 0) && (
                  <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-[#6338E8] ring-2 ring-white" />
                )}
              </button>

              {notificationsOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-72 max-w-xs bg-white rounded-2xl shadow-xl border border-[#E7E8F1] p-3 text-xs z-50 animate-modal-panel">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-bold text-[#171B35]">
                    <span>Admin Alerts</span>
                    <span className="text-[10px] text-[#6338E8] font-semibold">Active</span>
                  </div>
                  <div className="py-2 space-y-2">
                    <Link
                      href="/admin/bookings"
                      onClick={() => setNotificationsOpen(false)}
                      className="block p-2 bg-[#F5F6FC] hover:bg-[#EDE9FE]/60 rounded-xl transition"
                    >
                      <p className="font-bold text-[#171B35]">Pending Booking Reviews</p>
                      <p className="text-[11px] text-[#737995] mt-0.5">
                        {pendingCount} request(s) awaiting approval.
                      </p>
                    </Link>
                    <Link
                      href="/admin/issue-return/overdue"
                      onClick={() => setNotificationsOpen(false)}
                      className="block p-2 bg-[#F5F6FC] hover:bg-rose-50 rounded-xl transition"
                    >
                      <p className="font-bold text-[#171B35]">Overdue Return Inspection</p>
                      <p className="text-[11px] text-[#737995] mt-0.5">
                        {overdueCount} overdue item(s) active.
                      </p>
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* Avatar Circle 'R' + Chevron (Matching Reference UI) */}
            <Link
              href="/admin/profile"
              className="flex items-center gap-1.5 hover:opacity-90 transition px-1 py-0.5 rounded-xl"
              title="Admin Profile"
            >
              <div className="h-8 w-8 rounded-full bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center font-bold text-xs shrink-0 border border-[#DDD6FE]">
                {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'A'}
              </div>
              <svg className="w-3.5 h-3.5 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
              </svg>
            </Link>

            {/* Sign Out Button */}
            <button
              type="button"
              onClick={handleLogout}
              className="text-xs text-[#171B35] hover:text-[#EF4444] font-semibold px-2.5 sm:px-3.5 py-1.5 rounded-xl border border-[#E7E8F1] bg-white hover:bg-rose-50 hover:border-rose-200 transition cursor-pointer whitespace-nowrap shadow-2xs"
            >
              Sign out
            </button>
          </div>
        </header>

        {/* Page Body */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto overflow-x-hidden relative z-10">
          {children}
        </main>
      </div>
    </div>
  );
}
