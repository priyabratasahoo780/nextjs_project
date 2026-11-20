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
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { fetchBookingsFromApi } from '@/store/booking-store';
import { User } from '@/types/user';
import { Resource } from '@/types/resource';

interface CampusOption {
  name: string;
  code: string;
  location: string;
  status: string;
}

const AVAILABLE_CAMPUSES: CampusOption[] = [
  {
    name: 'Swaminarayan University',
    code: 'UNI-SWAMINARAYAN-9189',
    location: 'Main Campus, Gujarat',
    status: 'Verified',
  },
  {
    name: 'Swarnim Startup & Innovation University',
    code: 'UNI-SWARNIM-2026',
    location: 'Technology & Design Campus',
    status: 'Active',
  },
  {
    name: 'Metropolitan University',
    code: 'UNI-METRO-2026',
    location: 'Central Campus',
    status: 'Affiliated',
  },
];

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  link: string;
  type: 'approval' | 'pending' | 'info';
}

export default function UserLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Top Navbar States
  const [headerSearch, setHeaderSearch] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [campusDropdownOpen, setCampusDropdownOpen] = useState(false);
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Resources for live search suggestions
  const [allResources, setAllResources] = useState<Resource[]>(() => resourceStore.getAll());

  // Interactive Notifications state
  const [notifications, setNotifications] = useState<NotificationItem[]>([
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
    {
      id: 'notif-3',
      title: 'Campus Inventory Alert',
      message: '8 verified hardware & media kits are actively available at Swaminarayan University.',
      time: '1d ago',
      read: false,
      link: '/resources',
      type: 'info',
    },
  ]);

  // Click outside listener refs
  const campusRef = useRef<HTMLDivElement>(null);
  const notificationRef = useRef<HTMLDivElement>(null);
  const profileRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setCurrentUser(authStore.getState().user);
    const unsub = authStore.subscribe((state) => {
      setCurrentUser(state.user);
    });
    return () => unsub();
  }, []);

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

  const handleSelectCampus = (campus: CampusOption) => {
    if (currentUser) {
      authStore.updateUserProfile({
        universityName: campus.name,
        universityCode: campus.code,
      });
    }
    setCampusDropdownOpen(false);
    fetchResourcesFromApi();
    fetchBookingsFromApi();
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const handleNotificationClick = (item: NotificationItem) => {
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

  const currentUniversityName = currentUser?.universityName || 'Swaminarayan University';

  return (
    <div className="min-h-screen bg-[#F5F6FC] flex font-sans antialiased text-[#171B35] relative">
      {/* Background Graphic Asset from public/img.png */}
      <div
        aria-hidden="true"
        className="fixed inset-0 lg:left-64 pointer-events-none z-0 opacity-40 bg-top bg-no-repeat bg-cover"
        style={{ backgroundImage: "url('/img.png')" }}
      />
      <div className="fixed top-0 right-0 w-[500px] h-[500px] bg-purple-200/20 rounded-full blur-3xl pointer-events-none z-0" />
      <div className="fixed top-[400px] left-0 lg:left-64 w-[400px] h-[400px] bg-purple-100/30 rounded-full blur-3xl pointer-events-none z-0" />

      {/* Mobile Drawer Overlay */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="fixed inset-0 bg-[#171A35]/70 backdrop-blur-xs z-40 lg:hidden transition-opacity"
        />
      )}

      {/* Student Dark Navy Sidebar (#171A35) */}
      <aside
        className={`fixed top-0 bottom-0 left-0 z-50 w-64 bg-[#171A35] text-slate-300 flex flex-col shrink-0 border-r border-[#252A4E] shadow-[4px_0_30px_rgba(0,0,0,0.25)] select-none transition-transform duration-300 ease-in-out h-screen overflow-hidden ${
          mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        {/* Brand Header */}
        <div className="h-16 flex items-center justify-between px-5 border-b border-[#252A4E] bg-[#141730] shrink-0 relative z-10">
          <Link href="/dashboard" className="flex items-center gap-3 min-w-0 group">
            <div className="relative">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-tr from-[#6338E8] to-[#8B5CF6] text-white flex items-center justify-center font-black text-sm shadow-md shadow-[#6338E8]/30 shrink-0 group-hover:scale-105 transition-transform duration-200">
                R
              </div>
              <span className="absolute -top-0.5 -right-0.5 w-2 h-2 rounded-full bg-emerald-400 ring-2 ring-[#171A35]" />
            </div>
            <div className="min-w-0 flex-1">
              <span className="font-extrabold text-white text-base block leading-tight tracking-tight">
                Resource<span className="text-[#8B5CF6]">Hub</span>
              </span>
              <span className="text-[10px] text-[#A5B4FC] font-extrabold uppercase tracking-widest block truncate">
                Student & Faculty
              </span>
            </div>
          </Link>

          {/* Close button inside mobile drawer */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(false)}
            className="lg:hidden p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-white/10 transition cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Navigation Section */}
        <div className="flex-1 px-3 py-4 overflow-y-auto space-y-1">
          <div className="px-3 pb-2 text-[10px] font-black uppercase tracking-widest text-[#737995] flex items-center justify-between">
            <span>Student Portal</span>
            <span className="text-[9px] bg-[#222748] px-1.5 py-0.5 rounded text-slate-300 font-mono">v2.5</span>
          </div>

          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href || (item.href !== '/dashboard' && pathname.startsWith(item.href));

            return (
              <Link
                key={item.href}
                href={item.href}
                className={`group relative flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-bold transition-all duration-200 ${
                  isActive
                    ? 'bg-[#6338E8] text-white shadow-md shadow-[#6338E8]/30'
                    : 'text-slate-300 hover:text-white hover:bg-[#222748]'
                }`}
              >
                <Icon
                  size={17}
                  className={`transition-transform duration-200 group-hover:scale-110 ${
                    isActive ? 'text-white' : 'text-[#8B93B0] group-hover:text-[#A5B4FC]'
                  }`}
                />
                <span className="truncate tracking-wide">{item.label}</span>
                {'badge' in item && item.badge && !isActive && (
                  <span className="ml-auto px-2 py-0.5 rounded-full text-[10px] font-black bg-[#6338E8] text-white shadow-xs">
                    {item.badge}
                  </span>
                )}
                {isActive && (
                  <span className="ml-auto w-1.5 h-1.5 rounded-full bg-white shadow-sm shadow-white" />
                )}
              </Link>
            );
          })}
        </div>

        {/* Admin Console Quick Switch if User is Admin */}
        {currentUser?.role === 'Admin' && (
          <div className="px-3 pb-2">
            <Link
              href="/admin/dashboard"
              className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#222748] hover:bg-[#2D335D] text-xs font-bold text-[#A5B4FC] transition border border-[#2F3666]"
            >
              <span>Admin Console</span>
              <span>&rarr;</span>
            </Link>
          </div>
        )}

        {/* Footer / User Profile in Sidebar */}
        <div className="p-3 border-t border-[#252A4E] bg-[#141730] shrink-0 relative z-10">
          <Link
            href="/profile"
            className="flex items-center gap-3 p-2.5 rounded-2xl bg-[#1E2345] hover:bg-[#252B55] border border-[#2B325F] hover:border-[#6338E8]/60 transition-all cursor-pointer group shadow-sm"
            title="Click to view & edit Profile"
          >
            <div className="h-9 w-9 rounded-full bg-[#6338E8] text-white flex items-center justify-center text-xs font-black shadow-xs shrink-0 group-hover:scale-105 transition-transform">
              {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'R'}
            </div>
            <div className="text-xs min-w-0 flex-1">
              <p className="text-white font-extrabold truncate leading-tight group-hover:text-[#A5B4FC] transition-colors">
                {currentUser?.name
                  ? currentUser.name.toLowerCase() === 'rohit'
                    ? 'Rohit Kumar'
                    : currentUser.name
                  : 'Rohit Kumar'}
              </p>
              <p className="text-[#8B93B0] text-[11px] truncate mt-0.5">
                {currentUser?.email || 'rohit@gmail.com'}
              </p>
            </div>
            <span className="text-slate-400 group-hover:text-white transition-all text-xs font-bold">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
              </svg>
            </span>
          </Link>
        </div>
      </aside>

      {/* Spacer for fixed sidebar on Desktop so content does not overlap */}
      <div className="hidden lg:block w-64 shrink-0" />

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0 w-full relative z-10">
        {/* Top Header Navbar (Matching Reference Image) */}
        <header className="h-16 bg-white border-b border-[#E7E8F1] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md bg-white/95">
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
          <div className="flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            {/* 1. Campus Badge Dropdown Pill (Pure SVG icons, No Emojis) */}
            <div ref={campusRef} className="relative">
              <button
                type="button"
                onClick={() => setCampusDropdownOpen(!campusDropdownOpen)}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-[#F5F6FC] hover:bg-[#EEF0FA] border border-[#E7E8F1] hover:border-[#6338E8]/40 text-[#171B35] rounded-xl text-xs font-bold shadow-2xs transition cursor-pointer"
                title="Change Campus / Affiliation"
              >
                <svg className="w-4 h-4 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                </svg>
                <span className="max-w-[140px] sm:max-w-[200px] truncate">{currentUniversityName}</span>
                <svg className={`w-3.5 h-3.5 text-[#737995] transition-transform duration-200 ${campusDropdownOpen ? 'rotate-180 text-[#6338E8]' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {/* Campus Dropdown Popover */}
              {campusDropdownOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-xl border border-[#E7E8F1] p-3 text-xs z-50 animate-in fade-in">
                  <div className="flex items-center justify-between pb-2 border-b border-slate-100 font-bold text-[#171B35]">
                    <span>Campus Affiliations</span>
                    <span className="text-[10px] text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
                      Active
                    </span>
                  </div>

                  <div className="py-2 space-y-1.5">
                    {AVAILABLE_CAMPUSES.map((campus) => {
                      const isSelected = currentUniversityName.toLowerCase().includes(campus.name.toLowerCase().slice(0, 10));
                      return (
                        <div
                          key={campus.code}
                          onClick={() => handleSelectCampus(campus)}
                          className={`p-2.5 rounded-xl transition flex items-center justify-between gap-3 cursor-pointer ${
                            isSelected
                              ? 'bg-[#EDE9FE] border border-[#6338E8]/30'
                              : 'hover:bg-[#F5F6FC] border border-transparent'
                          }`}
                        >
                          <div className="flex items-center gap-2.5 min-w-0">
                            <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                              isSelected ? 'bg-[#6338E8] text-white' : 'bg-slate-100 text-slate-600'
                            }`}>
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                              </svg>
                            </div>
                            <div className="min-w-0">
                              <p className={`font-bold truncate ${isSelected ? 'text-[#6338E8]' : 'text-[#171B35]'}`}>
                                {campus.name}
                              </p>
                              <p className="text-[11px] text-[#737995] truncate">{campus.location}</p>
                            </div>
                          </div>

                          {isSelected && (
                            <svg className="w-4 h-4 text-[#6338E8] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                              <polyline points="20 6 9 17 4 12" />
                            </svg>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-[#737995]">
                    <span>Current Code: <code className="font-mono text-[#171B35] font-bold">{currentUser?.universityCode || 'UNI-SWAMINARAYAN-9189'}</code></span>
                  </div>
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
                <div className="absolute right-0 mt-2 w-80 sm:w-88 bg-white rounded-2xl shadow-xl border border-[#E7E8F1] p-3 text-xs z-50 animate-in fade-in">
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
                    {notifications.map((item) => (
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
                    ))}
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
              className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white text-xs font-bold rounded-xl shadow-md shadow-[#6338E8]/20 hover:shadow-lg hover:shadow-[#6338E8]/30 transition cursor-pointer flex items-center gap-1.5 shrink-0"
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
                  {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'R'}
                </div>
              </button>

              {/* Profile Dropdown Popover */}
              {profileDropdownOpen && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-[#E7E8F1] p-3 text-xs z-50 animate-in fade-in">
                  <div className="flex items-center gap-3 pb-3 border-b border-slate-100">
                    <div className="h-10 w-10 rounded-full bg-[#6338E8] text-white flex items-center justify-center font-bold text-sm shrink-0">
                      {currentUser?.name ? currentUser.name.charAt(0).toUpperCase() : 'R'}
                    </div>
                    <div className="min-w-0">
                      <p className="font-extrabold text-[#171B35] truncate leading-tight">
                        {currentUser?.name || 'Rohit Kumar'}
                      </p>
                      <p className="text-[11px] text-[#737995] truncate mt-0.5">
                        {currentUser?.email || 'rohit@gmail.com'}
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

            {/* 5. Explicit 'Sign out' Button (Matching Reference Image) */}
            <button
              type="button"
              onClick={handleLogout}
              className="text-xs text-[#737995] hover:text-[#EF4444] font-bold px-2 py-1.5 rounded-xl hover:bg-rose-50 transition cursor-pointer shrink-0"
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
