'use client';

import React, { useState, useEffect, useRef, useMemo } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  DashboardIcon,
  ResourcesIcon,
  BookingsIcon,
  CalendarIcon,
  UserIcon,
  BellIcon,
  SearchIcon,
} from '@/components/ui/icons';
import { authStore } from '@/store/auth-store';
import { authApiService } from '@/services/auth-api-service';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { issueReturnStore } from '@/store/issue-return-store';
import { User } from '@/types/user';
import { Resource } from '@/types/resource';
import { isDemoAccount } from '@/lib/utils';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  link: string;
  type: 'approval' | 'pending' | 'info';
}

const DEMO_HEADER_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'Reservation Approved',
    message: 'Apple MacBook Pro 16" (RHB-2026-08101) is approved and ready for pickup at IT Lab, Block A.',
    time: '10m ago',
    read: false,
    link: '/bookings',
    type: 'approval',
  },
  {
    id: 'notif-2',
    title: 'Booking Under Review',
    message: 'Sony Cinema FX3 Kit request (RHB-2026-08102) submitted for faculty verification.',
    time: '2h ago',
    read: false,
    link: '/bookings',
    type: 'pending',
  },
];

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Top Navbar States
  const [headerSearch, setHeaderSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [campusDropdownOpen, setCampusDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Resources for live search suggestions
  const [allResources, setAllResources] = useState<Resource[]>(() => resourceStore.getAll());

  // Interactive Notifications state (only seeded for demo accounts)
  const [readIds, setReadIds] = useState<string[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>(() =>
    isDemoAccount(authStore.getState().user?.email) ? DEMO_HEADER_NOTIFICATIONS : []
  );

  // Click outside listener refs
  const campusRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);
  const readIdsRef = useRef<string[]>([]);

  useEffect(() => {
    readIdsRef.current = readIds;
  }, [readIds]);

  useEffect(() => {
    const initialState = authStore.getState();
    if (!initialState.isAuthenticated || !initialState.user) {
      router.replace('/login?role=user');
      return;
    }

    setCurrentUser(initialState.user);
    setAuthReady(true);
    fetchResourcesFromApi();
    fetchBookingsFromApi();

    if (!isDemoAccount(initialState.user.email)) {
      authApiService
        .getMe()
        .then((fresh) => {
          authStore.updateUserProfile({
            name: fresh.name,
            role: fresh.role === 'ADMIN' ? 'Admin' : 'Student',
            department: fresh.department || '',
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
            router.replace('/login?role=user');
          }
        });
    }

    const syncNotifications = (user: User | null) => {
      if (isDemoAccount(user?.email)) {
        setNotifications(DEMO_HEADER_NOTIFICATIONS);
      } else {
        const realBookings = bookingStore.getAll().slice(0, 5);
        const derived: NotificationItem[] = realBookings.map((b) => ({
          id: `bk-${b.id}`,
          title:
            b.status === 'Approved'
              ? 'Reservation Approved'
              : b.status === 'Rejected'
              ? 'Reservation Declined'
              : b.status === 'Completed'
              ? 'Equipment Returned'
              : 'Booking Submitted',
          message: `${b.resourceName} (${b.bookingReference}) — ${b.date}, ${b.startTime}-${b.endTime}`,
          time: b.date,
          read: readIdsRef.current.includes(`bk-${b.id}`),
          link: `/bookings/${b.id}`,
          type: b.status === 'Approved' ? 'approval' : b.status === 'Pending' ? 'pending' : 'info',
        }));
        setNotifications(derived);
      }
    };

    syncNotifications(initialState.user);

    const unsub = authStore.subscribe((state) => {
      if (!state.isAuthenticated || !state.user) {
        setCurrentUser(null);
        setAuthReady(false);
        router.replace('/login?role=user');
        return;
      }
      setCurrentUser(state.user);
      setAuthReady(true);
      syncNotifications(state.user);
    });
    const unsubB = bookingStore.subscribe(() => {
      syncNotifications(authStore.getState().user);
    });
    return () => {
      unsub();
      unsubB();
    };
  }, [router]);

  useEffect(() => {
    const unsubRes = resourceStore.subscribe((state) => {
      setAllResources(state.resources);
    });
    return () => unsubRes();
  }, []);

  useEffect(() => {
    setMobileMenuOpen(false);
    setNotificationsOpen(false);
    setCampusDropdownOpen(false);
    setProfileDropdownOpen(false);
    setSearchFocused(false);
  }, [pathname]);

  // Close dropdowns on click outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (campusRef.current && !campusRef.current.contains(event.target as Node)) {
        setCampusDropdownOpen(false);
      }
      if (notificationRef.current && !notificationRef.current.contains(event.target as Node)) {
        setNotificationsOpen(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target as Node)) {
        setProfileDropdownOpen(false);
      }
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setSearchFocused(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    authStore.logout();
    resourceStore.resetForSession(null);
    bookingStore.resetForSession();
    issueReturnStore.resetForSession();
    router.push('/login');
  };

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchFocused(false);
    if (headerSearch.trim()) {
      router.push(`/resources?search=${encodeURIComponent(headerSearch.trim())}`);
    } else {
      router.push('/resources');
    }
  };

  const markAllNotificationsRead = () => {
    setReadIds(notifications.map((n) => n.id));
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleNotificationClick = (item: NotificationItem) => {
    setReadIds((prev) => (prev.includes(item.id) ? prev : [...prev, item.id]));
    setNotifications((prev) =>
      prev.map((n) => (n.id === item.id ? { ...n, read: true } : n))
    );
    setNotificationsOpen(false);
    router.push(item.link);
  };

  // Live matching resources for search autocomplete
  const searchResults = useMemo(() => {
    const q = headerSearch.toLowerCase().trim();
    if (!q || q.length < 2) return [];
    return allResources
      .filter(
        (r) =>
          r.name.toLowerCase().includes(q) ||
          r.category.toLowerCase().includes(q) ||
          r.location.toLowerCase().includes(q)
      )
      .slice(0, 4);
  }, [allResources, headerSearch]);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems = [
    { label: 'Dashboard', href: '/dashboard', icon: DashboardIcon },
    { label: 'Browse Resources', href: '/resources', icon: ResourcesIcon },
    { label: 'My Bookings', href: '/bookings', icon: BookingsIcon },
    { label: 'Availability', href: '/availability', icon: CalendarIcon },
    { label: 'Notifications', href: '/notifications', icon: BellIcon, badge: unreadCount > 0 ? String(unreadCount) : undefined },
    { label: 'Profile', href: '/profile', icon: UserIcon },
  ];

  const currentUniversityName = currentUser?.universityName || 'My University';
  const currentUniversityCode = currentUser?.universityCode || '';

  if (!authReady || !currentUser) {
    return (
      <div className="min-h-screen bg-[#F5F6FC] flex items-center justify-center text-sm font-semibold text-[#5A607F]">
        Redirecting to Sign In...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F5F3FE] flex font-sans antialiased text-[#171B35] relative overflow-x-hidden">
      {/* Global Portal Wave Background Image */}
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

      {/* Light Frosted Lavender Sidebar (Unified Campus Theme) */}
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

          <Link href="/dashboard" className="flex flex-col items-center gap-1.5 min-w-0 w-full group">
            <div className="w-12 h-12 flex items-center justify-center overflow-hidden group-hover:scale-105 transition-transform duration-200">
              <img
                src="/images/campus-crest-logo.jpg"
                alt={currentUniversityName}
                className="w-full h-full object-contain mix-blend-multiply"
              />
            </div>
            <div className="min-w-0 w-full px-1">
              <span className="font-bold text-[#171B35] text-[15px] block leading-snug tracking-tight line-clamp-2">
                {currentUniversityName}
              </span>
            </div>
          </Link>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 px-3.5 py-2 overflow-y-auto space-y-1 relative z-10">
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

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
                {'badge' in item && item.badge && (
                  <span
                    className={`ml-auto px-2 py-0.5 rounded-full text-[10px] font-bold tabular-nums ${
                      isActive ? 'bg-white/20 text-white' : 'bg-[#6338E8] text-white shadow-xs'
                    }`}
                  >
                    {item.badge}
                  </span>
                )}
              </Link>
            );
          })}

          {currentUser?.role === 'Admin' && (
            <div className="pt-2">
              <Link
                href="/admin/dashboard"
                className="flex items-center justify-between px-3.5 py-2 rounded-2xl bg-[#EDE9FE]/70 hover:bg-[#EDE9FE] text-xs font-semibold text-[#5B32E8] transition border border-[#DDD6FE]"
              >
                <span>Admin Console</span>
                <span>&rarr;</span>
              </Link>
            </div>
          )}
        </div>

        {/* Bottom Promo Card + Dynamic University Copyright + Bottom Wave */}
        <div className="p-3.5 pb-4 shrink-0 relative z-10 space-y-2.5">
          <div className="bg-white/85 backdrop-blur-xs border border-[#EAE7FA] rounded-2xl p-4 text-center shadow-xs space-y-2">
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
              href="/bookings/new"
              className="w-full inline-flex items-center justify-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#5B32E8] to-[#7C4DFF] hover:from-[#4C24D0] hover:to-[#6338E8] text-white text-[11px] font-semibold shadow-sm shadow-[#6338E8]/25 transition"
            >
              <span>+ Quick Book</span>
            </Link>
          </div>

          <p className="text-[10px] font-medium text-[#737995] text-center truncate px-2">
            &copy; {new Date().getFullYear()} {currentUniversityName}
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

      {/* Spacer for fixed sidebar on Desktop so content does not overlap */}
      <div className="hidden lg:block w-64 shrink-0" />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 w-full relative z-10">
        {/* Top Header Navbar */}
        <header className="h-16 border-b border-white/70 px-3 sm:px-6 flex items-center justify-between gap-2 sticky top-0 z-30 backdrop-blur-md bg-white/65">
          {/* Left: Mobile Hamburger & Search Input */}
          <div className="flex items-center gap-3 min-w-0 flex-1 max-w-lg">
            {/* Hamburger button for Mobile / Tablet */}
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              className="lg:hidden p-2 text-slate-700 hover:bg-slate-100 rounded-xl transition cursor-pointer"
              aria-label="Open Navigation Menu"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              </svg>
            </button>

            {/* Quick Header Search with Live Dropdown Suggestions */}
            <div ref={searchRef} className="relative w-full hidden sm:block">
              <form onSubmit={handleSearchSubmit} className="relative w-full">
                <input
                  type="text"
                  value={headerSearch}
                  onFocus={() => setSearchFocused(true)}
                  onChange={(e) => {
                    setHeaderSearch(e.target.value);
                    setSearchFocused(true);
                  }}
                  placeholder="Search equipment, labs, rooms..."
                  className="w-full pl-9 pr-8 py-2 border border-[#E7E8F1] rounded-xl text-xs font-medium text-[#171B35] placeholder-[#737995] bg-[#F5F6FC] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
                />
                <div className="absolute left-3 top-2.5 text-[#737995] pointer-events-none">
                  <SearchIcon size={15} />
                </div>
                {headerSearch && (
                  <button
                    type="button"
                    onClick={() => {
                      setHeaderSearch('');
                      setSearchFocused(false);
                    }}
                    className="absolute right-2.5 top-2 text-slate-400 hover:text-slate-600 p-0.5 text-xs font-bold transition cursor-pointer"
                  >
                    ✕
                  </button>
                )}
              </form>

              {/* Live Search Suggestions Popover */}
              {searchFocused && headerSearch.trim().length >= 2 && (
                <div className="absolute left-0 right-0 top-full mt-2 bg-white rounded-2xl shadow-xl border border-[#E7E8F1] p-3 text-xs z-50 animate-in fade-in">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-bold text-[#737995] text-[11px] uppercase tracking-wider">
                    <span>Suggested Assets</span>
                    <span>{searchResults.length} Matches</span>
                  </div>

                  {searchResults.length > 0 ? (
                    <div className="py-1.5 space-y-1">
                      {searchResults.map((res) => (
                        <div
                          key={res.id}
                          onClick={() => {
                            setSearchFocused(false);
                            router.push(`/resources?search=${encodeURIComponent(res.name)}`);
                          }}
                          className="p-2 rounded-xl hover:bg-[#F5F6FC] transition flex items-center justify-between gap-3 cursor-pointer group"
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className="w-8 h-8 rounded-lg bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0 font-bold text-xs overflow-hidden">
                              {res.imageUrl ? (
                                <img src={res.imageUrl} alt={res.name} className="w-full h-full object-cover" />
                              ) : (
                                'RH'
                              )}
                            </div>
                            <div className="min-w-0">
                              <p className="font-bold text-[#171B35] truncate group-hover:text-[#6338E8] transition-colors">
                                {res.name}
                              </p>
                              <p className="text-[11px] text-[#737995] truncate">
                                {res.category} &bull; {res.location}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            <span className="text-[11px] font-bold text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-lg border border-emerald-200">
                              {res.availableQuantity} Free
                            </span>
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                setSearchFocused(false);
                                router.push(`/bookings/new?resourceId=${res.id}`);
                              }}
                              className="px-2.5 py-1 bg-[#6338E8] hover:bg-[#5228D3] text-white text-[11px] font-bold rounded-lg transition"
                            >
                              Book
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className="py-4 text-center text-[#737995]">
                      <p className="font-medium">No matching equipment or labs found.</p>
                      <p className="text-[11px] mt-0.5">Try searching by category, room number, or asset name.</p>
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={() => {
                        setSearchFocused(false);
                        router.push(`/resources?search=${encodeURIComponent(headerSearch.trim())}`);
                      }}
                      className="text-xs text-[#6338E8] hover:underline font-bold"
                    >
                      View all results for &quot;{headerSearch}&quot; &rarr;
                    </button>
                    <span className="text-[10px] text-[#737995]">Press Enter</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: Campus Dropdown, Notification Bell, + Book, Profile Avatar, Sign Out */}
          <div className="flex items-center gap-1.5 sm:gap-3.5 shrink-0">
            {/* 1. Locked Registered University Badge (Shows ONLY the student's registered university) */}
            <div ref={campusRef} className="relative">
              <button
                type="button"
                onClick={() => setCampusDropdownOpen(!campusDropdownOpen)}
                className="inline-flex items-center gap-1.5 sm:gap-2 px-2 sm:px-3 py-1.5 bg-[#F5F6FC] hover:bg-[#EEF0FA] border border-[#E7E8F1] text-[#171B35] rounded-xl text-xs font-bold shadow-2xs transition cursor-pointer"
                title="Registered University"
              >
                <svg className="w-4 h-4 text-[#6338E8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <span className="max-w-[95px] sm:max-w-[200px] truncate">{currentUniversityName}</span>
              </button>

              {campusDropdownOpen && (
                <div className="absolute right-0 mt-2 w-[calc(100vw-2rem)] sm:w-72 max-w-xs bg-white rounded-2xl shadow-xl border border-[#E7E8F1] p-3 text-xs z-50 animate-modal-panel">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-bold text-[#171B35]">
                    <span>Registered University</span>
                    <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Verified
                    </span>
                  </div>
                  <div className="py-2.5">
                    <div className="p-2.5 rounded-xl bg-[#EDE9FE] border border-[#6338E8]/30 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-lg bg-[#6338E8] text-white flex items-center justify-center shrink-0">
                        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                          <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                        </svg>
                      </div>
                      <div className="min-w-0">
                        <p className="font-bold text-[#6338E8] truncate">{currentUniversityName}</p>
                        {currentUniversityCode && (
                          <p className="text-[11px] font-mono text-[#737995] truncate">ID: {currentUniversityCode}</p>
                        )}
                      </div>
                    </div>
                  </div>
                  <p className="text-[11px] text-[#737995] pt-1.5 border-t border-slate-100">
                    Your account only displays resources from your registered institution.
                  </p>
                </div>
              )}
            </div>

            {/* 2. Notification Bell with Unread Purple Dot Badge */}
            <div ref={notificationRef} className="relative">
              <button
                type="button"
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                className="p-2 text-[#737995] hover:text-[#171B35] hover:bg-[#F5F6FC] rounded-xl transition relative cursor-pointer"
                title="Notifications"
                aria-label="View notifications"
              >
                <BellIcon size={18} />
                {unreadCount > 0 && (
                  <span className="absolute top-1.5 right-1.5 w-2.5 h-2.5 rounded-full bg-[#6338E8] ring-2 ring-white shadow-xs" />
                )}
              </button>

              {/* Notification Popover Dropdown */}
              {notificationsOpen && (
                <div className="absolute -right-12 sm:right-0 mt-2 w-[calc(100vw-2rem)] sm:w-88 max-w-sm bg-white rounded-2xl shadow-xl border border-[#E7E8F1] p-3 text-xs z-50 animate-modal-panel">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-bold text-[#171B35]">
                    <div className="flex items-center gap-2">
                      <span>Notifications</span>
                      {unreadCount > 0 && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-[#6338E8] text-white">
                          {unreadCount} New
                        </span>
                      )}
                    </div>
                    {unreadCount > 0 && (
                      <button
                        type="button"
                        onClick={markAllNotificationsRead}
                        className="text-[11px] text-[#6338E8] hover:underline font-bold cursor-pointer"
                      >
                        Mark all read
                      </button>
                    )}
                  </div>

                  <div className="py-2 space-y-2 max-h-72 overflow-y-auto">
                    {notifications.length === 0 ? (
                      <div className="py-6 text-center text-[#737995]">
                        <p className="font-bold text-[#171B35]">No notifications yet</p>
                        <p className="text-[11px] mt-0.5">Booking approvals and updates will appear here.</p>
                      </div>
                    ) : (
                      notifications.map((item) => (
                        <div
                          key={item.id}
                          onClick={() => handleNotificationClick(item)}
                          className={`p-2.5 rounded-xl transition cursor-pointer border ${
                            item.read
                              ? 'bg-white hover:bg-[#F5F6FC] border-slate-100'
                              : 'bg-[#F5F6FC] hover:bg-[#EDE9FE]/50 border-[#E7E8F1]'
                          }`}
                        >
                          <div className="flex items-start justify-between gap-2">
                            <p className={`font-bold ${item.read ? 'text-[#171B35]' : 'text-[#6338E8]'}`}>
                              {item.title}
                            </p>
                            <span className="text-[10px] text-[#737995] shrink-0 font-medium">{item.time}</span>
                          </div>
                          <p className="text-[11px] text-[#737995] mt-1 leading-snug">{item.message}</p>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="pt-2 border-t border-slate-100 text-center">
                    <Link
                      href="/notifications"
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs text-[#6338E8] hover:text-[#5228D3] font-bold block py-1"
                    >
                      View All Notifications &rarr;
                    </Link>
                  </div>
                </div>
              )}
            </div>

            {/* 3. Purple '+ Book' Action Button */}
            <Link
              href="/bookings/new"
              className="px-2.5 sm:px-4 py-1.5 sm:py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white text-xs font-bold rounded-xl shadow-md shadow-[#6338E8]/20 hover:shadow-lg hover:shadow-[#6338E8]/30 transition cursor-pointer flex items-center gap-1 sm:gap-1.5 shrink-0 whitespace-nowrap"
            >
              <span>+</span>
              <span>Book</span>
            </Link>

            {/* 4. Profile Avatar Circle & Interactive Menu */}
            <div ref={profileRef} className="relative">
              <button
                type="button"
                onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
                className="flex items-center gap-1.5 p-0.5 rounded-full hover:ring-2 hover:ring-[#6338E8]/30 transition cursor-pointer"
                title="Account Menu"
              >
                <div className="h-8 w-8 rounded-full bg-[#6338E8]/10 text-[#6338E8] flex items-center justify-center font-bold text-xs shrink-0 shadow-2xs border border-[#6338E8]/20">
                  {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'S'}
                </div>
              </button>

              {/* Profile Dropdown Popover */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#E7E8F1] p-3 text-xs z-50 animate-in fade-in">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                    <div className="h-10 w-10 rounded-full bg-[#6338E8] text-white flex items-center justify-center font-bold text-sm shrink-0">
                      {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'S'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-extrabold text-[#171B35] truncate leading-tight">
                        {currentUser?.name || 'Student Member'}
                      </p>
                      <p className="text-[11px] text-[#737995] truncate mt-0.5">
                        {currentUser?.email || ''}
                      </p>
                      <span className="inline-block mt-1 px-2 py-0.5 bg-[#EDE9FE] text-[#6338E8] text-[10px] font-bold rounded-md">
                        {currentUser?.role || 'Student'}
                      </span>
                    </div>
                  </div>

                  <div className="py-2 space-y-1">
                    <Link
                      href="/dashboard"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[#171B35] hover:bg-[#F5F6FC] font-medium transition"
                    >
                      <DashboardIcon size={15} className="text-[#737995]" />
                      <span>Dashboard</span>
                    </Link>
                    <Link
                      href="/resources"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[#171B35] hover:bg-[#F5F6FC] font-medium transition"
                    >
                      <ResourcesIcon size={15} className="text-[#737995]" />
                      <span>Browse Resources</span>
                    </Link>
                    <Link
                      href="/bookings"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[#171B35] hover:bg-[#F5F6FC] font-medium transition"
                    >
                      <BookingsIcon size={15} className="text-[#737995]" />
                      <span>My Reservations</span>
                    </Link>
                    <Link
                      href="/availability"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[#171B35] hover:bg-[#F5F6FC] font-medium transition"
                    >
                      <CalendarIcon size={15} className="text-[#737995]" />
                      <span>Availability Matrix</span>
                    </Link>
                    <Link
                      href="/profile"
                      onClick={() => setProfileDropdownOpen(false)}
                      className="flex items-center gap-2.5 px-2.5 py-2 rounded-xl text-[#171B35] hover:bg-[#F5F6FC] font-medium transition"
                    >
                      <UserIcon size={15} className="text-[#737995]" />
                      <span>Profile & Settings</span>
                    </Link>
                  </div>

                  <div className="pt-2 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-2.5 py-2 rounded-xl text-[#EF4444] hover:bg-rose-50 font-bold transition cursor-pointer"
                    >
                      <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
                      </svg>
                      <span>Sign Out</span>
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* 5. Explicit Outlined 'Sign out' Button (desktop/tablet; mobile uses Profile Menu Sign Out) */}
            <button
              type="button"
              onClick={handleLogout}
              className="hidden sm:inline-flex text-xs text-[#171B35] hover:text-[#EF4444] font-semibold px-3.5 py-1.5 rounded-xl border border-[#E7E8F1] bg-white hover:bg-rose-50 hover:border-rose-200 transition cursor-pointer shrink-0 shadow-2xs whitespace-nowrap"
              title="Sign out of account"
            >
              Sign out
            </button>
          </div>
        </header>

        {/* Page Workspace Body */}
        <main className="flex-1 p-4 sm:p-6 md:p-8 max-w-7xl w-full mx-auto overflow-x-hidden">
          {children}
        </main>
      </div>
    </div>
  );
}
