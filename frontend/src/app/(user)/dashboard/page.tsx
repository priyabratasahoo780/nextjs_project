'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { authStore } from '@/store/auth-store';
import { Booking } from '@/types/booking';
import { Resource } from '@/types/resource';
import { User } from '@/types/user';
import BookingStatusBadge from '@/components/bookings/booking-status';
import { CalendarIcon, ClockIcon, MapPinIcon, BookingsIcon } from '@/components/ui/icons';
import { getCategoryFallbackImage, isDemoAccount } from '@/lib/utils';

export default function UserDashboardPage() {
  const [mounted, setMounted] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [resources, setResources] = useState<Resource[]>(() => resourceStore.getAll());
  const [bookings, setBookings] = useState<Booking[]>(() => bookingStore.getAll());

  useEffect(() => {
    setMounted(true);
    setCurrentUser(authStore.getState().user);
    fetchResourcesFromApi();
    fetchBookingsFromApi();

    const unsubAuth = authStore.subscribe((s) => setCurrentUser(s.user));
    const unsubR = resourceStore.subscribe(() => setResources(resourceStore.getAll()));
    const unsubB = bookingStore.subscribe(() => setBookings(bookingStore.getAll()));

    return () => {
      unsubAuth();
      unsubR();
      unsubB();
    };
  }, []);

  // Filter bookings for current logged-in user
  const myBookings = bookings.filter((b) => {
    if (!currentUser) return true;
    return b.userId === currentUser.id || b.userEmail?.toLowerCase() === currentUser.email?.toLowerCase();
  });

  const totalBookingsCount = myBookings.length;
  const pendingCount = myBookings.filter((b) => b.status === 'Pending').length;
  const approvedCount = myBookings.filter((b) => b.status === 'Approved').length;
  const completedCount = myBookings.filter((b) => b.status === 'Completed').length;

  const stats = [
    {
      label: 'My Bookings',
      value: totalBookingsCount,
      desc: 'All reservations created',
      href: '/bookings',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
      color: 'text-[#6338E8]',
      bg: 'bg-[#6338E8]/10 text-[#6338E8]',
    },
    {
      label: 'Pending',
      value: pendingCount,
      desc: 'Awaiting supervisor approval',
      href: '/bookings?status=Pending',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'text-[#F59E0B]',
      bg: 'bg-[#F59E0B]/10 text-[#F59E0B]',
    },
    {
      label: 'Approved',
      value: approvedCount,
      desc: 'Ready for circulation pickup',
      href: '/bookings?status=Approved',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
          <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
        </svg>
      ),
      color: 'text-[#22C55E]',
      bg: 'bg-[#22C55E]/10 text-[#22C55E]',
    },
    {
      label: 'Completed',
      value: completedCount,
      desc: 'Returned & safely checked-in',
      href: '/bookings?status=Completed',
      icon: (
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      color: 'text-[#8B5CF6]',
      bg: 'bg-[#8B5CF6]/10 text-[#8B5CF6]',
    },
  ];

  const upcomingBookings = myBookings
    .filter((b) => b.status === 'Approved' || b.status === 'Pending')
    .slice(0, 4);

  const displayName = currentUser?.name || 'Student Member';

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-32 bg-white rounded-2xl w-full border border-[#E7E8F1]" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-28 bg-white rounded-2xl border border-[#E7E8F1]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Header Welcome Card */}
      <div className="bg-white rounded-2xl p-6 sm:p-7 border border-[#E7E8F1] shadow-2xs flex flex-col md:flex-row md:items-center justify-between gap-5 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-80 h-full bg-gradient-to-l from-[#6338E8]/5 via-[#8B5CF6]/5 to-transparent pointer-events-none" />

        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#6338E8] bg-[#6338E8]/10 px-3 py-0.5 rounded-full border border-[#6338E8]/20">
              Student &amp; Faculty Workspace
            </span>
            {currentUser?.universityName && (
              <span className="text-xs text-[#737995] font-semibold truncate max-w-xs">
                &bull; {currentUser.universityName}
              </span>
            )}
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#171B35] tracking-tight mt-1.5">
            Welcome back, <span className="text-[#6338E8]">{displayName}</span>
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-[#737995] max-w-2xl leading-relaxed">
            Manage your physical equipment loans, browse campus labs and media gear, and verify schedule availability in real-time.
          </p>
        </div>

        <div className="flex items-center gap-3 relative z-10 shrink-0">
          <Link
            href="/resources"
            className="px-4 py-2.5 bg-[#F5F6FC] hover:bg-slate-100 text-[#171B35] font-bold text-xs rounded-xl border border-[#E7E8F1] transition shadow-2xs"
          >
            Browse Catalogue
          </Link>
          <Link
            href="/bookings/new"
            className="px-5 py-2.5 bg-gradient-to-r from-[#6338E8] to-[#8B5CF6] hover:from-[#5228D3] hover:to-[#7C3AED] text-white font-bold text-xs rounded-xl shadow-md shadow-[#6338E8]/20 hover:shadow-lg hover:shadow-[#6338E8]/30 transition cursor-pointer flex items-center gap-1.5"
          >
            <span>+</span>
            <span>Book a Resource</span>
          </Link>
        </div>
      </div>

      {/* Featured University Resource Pool (Dynamic — only shows real campus assets unless Demo) */}
      {(() => {
        const isDemo = isDemoAccount(currentUser?.email);
        const featured = resources[0];
        if (resources.length === 0 && !isDemo) {
          return (
            <div className="bg-[#171A35] rounded-2xl p-6 sm:p-8 text-white shadow-md border border-[#2B325F] flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden min-h-[195px]">
              <img
                src="/images/campus-ghibli-banner.jpg"
                alt="Campus Twilight Illustration"
                className="absolute inset-0 w-full h-full object-cover object-right md:object-center opacity-90 pointer-events-none select-none"
              />
              <div className="absolute inset-0 bg-gradient-to-r from-[#141730]/95 via-[#171A35]/80 to-[#171A35]/20 pointer-events-none" />
              <div className="space-y-2.5 relative z-10 max-w-xl">
                <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#6338E8]/40 text-[#C7D2FE] text-[10px] font-bold uppercase tracking-wider border border-[#6338E8]/50 backdrop-blur-xs">
                  {currentUser?.universityName || 'University Resource Pool'}
                </div>
                <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                  Your Campus Catalogue Is Ready
                </h2>
                <p className="text-xs text-slate-200/90 leading-relaxed">
                  No equipment or rooms have been added by your university administrator yet. Once your admin enrolls resources under your campus ID, they will appear here automatically.
                </p>
                <div className="pt-1.5">
                  <Link
                    href="/bookings/new"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[#171A35] hover:bg-slate-100 text-xs font-bold rounded-xl transition shadow-sm"
                  >
                    <span>Request Custom Unlisted Item</span>
                    <span>&rarr;</span>
                  </Link>
                </div>
              </div>
            </div>
          );
        }

        const heroTitle = featured
          ? `${featured.name} & Campus Assets Ready`
          : 'Elevate Your Academic Projects with Campus Gear';
        const heroDesc = featured
          ? `${resources.length} resource kit(s) enrolled for ${currentUser?.universityName || 'your campus'}. Check live slot availability and reserve ahead for fast clearance.`
          : 'Browse available workstations, studio cameras, and lab instruments for prioritized clearance.';
        const heroImg =
          featured?.imageUrl || getCategoryFallbackImage(featured?.category, featured?.name);
        const heroBadge = featured?.name || 'Featured Campus Pool';

        return (
          <div className="bg-[#171A35] rounded-2xl p-6 sm:p-7 text-white shadow-md border border-[#2B325F] flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden">
            <img
              src="/images/campus-ghibli-banner.jpg"
              alt="Campus Twilight Illustration"
              className="absolute inset-0 w-full h-full object-cover object-right md:object-center opacity-75 pointer-events-none select-none"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#141730]/95 via-[#171A35]/85 to-[#171A35]/45 pointer-events-none" />
            <div className="space-y-2 relative z-10 max-w-xl">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[#6338E8]/40 text-[#C7D2FE] text-[10px] font-bold uppercase tracking-wider border border-[#6338E8]/50 backdrop-blur-xs">
                {currentUser?.universityName || 'Featured Campus Pool'}
              </div>
              <h2 className="text-lg sm:text-xl font-bold text-white tracking-tight">
                {heroTitle}
              </h2>
              <p className="text-xs text-slate-200/90 leading-relaxed">{heroDesc}</p>
              <div className="pt-2">
                <Link
                  href="/resources"
                  className="inline-flex items-center gap-2 px-4 py-2 bg-white text-[#171A35] hover:bg-slate-100 text-xs font-bold rounded-xl transition shadow-sm"
                >
                  <span>Explore Campus Assets</span>
                  <span>&rarr;</span>
                </Link>
              </div>
            </div>

            <div className="relative z-10 shrink-0 flex items-center justify-center md:justify-end">
              <div className="relative w-44 h-28 sm:w-56 sm:h-32 rounded-xl overflow-hidden shadow-xl border border-white/25 group">
                <img
                  src={heroImg}
                  alt={heroBadge}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent pointer-events-none" />
                <span className="absolute bottom-2 left-2 text-[10px] font-bold text-white bg-black/60 backdrop-blur-xs px-2 py-0.5 rounded max-w-[90%] truncate">
                  {heroBadge}
                </span>
              </div>
            </div>
          </div>
        );
      })()}

      {/* 4 Statistics Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((stat, i) => (
          <Link
            key={i}
            href={stat.href}
            className="bg-white p-5 rounded-2xl border border-[#E7E8F1] shadow-2xs hover:shadow-md hover:border-[#6338E8]/30 hover:-translate-y-0.5 transition-all duration-200 flex flex-col justify-between group"
          >
            <div>
              <div className="flex items-center justify-between mb-2">
                <span className="text-[11px] font-semibold text-[#737995] uppercase tracking-wider">
                  {stat.label}
                </span>
                <div className={`p-1.5 rounded-xl text-xs font-bold ${stat.bg}`}>
                  {stat.icon}
                </div>
              </div>
              <p className={`text-3xl font-bold tracking-tight tabular-nums ${stat.color} mt-1`}>
                {stat.value}
              </p>
            </div>
            <p className="text-[11px] font-medium text-[#737995] mt-3 pt-3 border-t border-slate-100 flex items-center justify-between">
              <span>{stat.desc}</span>
              <span className="text-[#6338E8] opacity-0 group-hover:opacity-100 transition-opacity font-semibold">&rarr;</span>
            </p>
          </Link>
        ))}
      </div>

      {/* Upcoming Bookings & Fast Catalogue Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Upcoming Bookings */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-[#E7E8F1] shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-[#171B35]">Upcoming Bookings</h2>
                <p className="text-xs text-[#737995]">Ongoing reservations and scheduled resource pickups</p>
              </div>
              <Link
                href="/bookings"
                className="text-xs font-bold text-[#6338E8] hover:text-[#5228D3] transition flex items-center gap-1"
              >
                <span>View All ({myBookings.length})</span>
                <span>&rarr;</span>
              </Link>
            </div>

            <div className="space-y-3">
              {upcomingBookings.length === 0 ? (
                <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
                  <div className="w-14 h-14 rounded-2xl bg-[#6338E8]/10 text-[#6338E8] flex items-center justify-center mb-2.5 border border-[#6338E8]/20">
                    <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <p className="text-sm font-extrabold text-[#171B35]">No Active Reservations</p>
                  <p className="text-xs text-[#737995] mt-1 max-w-xs leading-relaxed">
                    You currently have no scheduled equipment loans. Browse the catalogue to book equipment kits or campus spaces!
                  </p>
                  <Link
                    href="/bookings/new"
                    className="mt-4 px-4 py-2 bg-gradient-to-r from-[#6338E8] to-[#8B5CF6] text-white rounded-xl text-xs font-bold shadow-xs transition hover:opacity-95"
                  >
                    + Book Your First Item
                  </Link>
                </div>
              ) : (
                upcomingBookings.map((b) => (
                  <div
                    key={b.id}
                    className="p-3.5 sm:p-4 rounded-xl border border-[#E7E8F1] hover:border-[#6338E8]/30 bg-[#F5F6FC]/50 hover:bg-[#F5F6FC] transition flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5">
                      {b.resourceImageUrl ? (
                        <img
                          src={b.resourceImageUrl}
                          alt={b.resourceName}
                          className="w-14 h-14 rounded-xl object-cover border border-[#E7E8F1] shrink-0 shadow-2xs"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-xl bg-slate-100 text-slate-400 font-bold text-xs flex items-center justify-center shrink-0">
                          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="1.5">
                            <path strokeLinecap="round" strokeLinejoin="round" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                          </svg>
                        </div>
                      )}

                      <div className="space-y-1 min-w-0">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-[10px] font-mono font-bold text-[#6338E8] bg-[#6338E8]/10 px-2 py-0.5 rounded border border-[#6338E8]/20">
                            {b.bookingReference}
                          </span>
                          <BookingStatusBadge status={b.status} />
                          <span className="text-[11px] text-[#737995] font-semibold truncate">• {b.category}</span>
                        </div>
                        <h3 className="font-extrabold text-[#171B35] text-sm truncate">{b.resourceName}</h3>
                        <div className="flex items-center gap-3 text-xs text-[#737995] pt-0.5">
                          <span className="flex items-center gap-1">
                            <CalendarIcon size={12} className="text-[#737995]" />
                            {b.date}
                          </span>
                          <span className="flex items-center gap-1">
                            <ClockIcon size={12} className="text-[#737995]" />
                            {b.startTime} - {b.endTime}
                          </span>
                          <span>•</span>
                          <span className="font-bold text-[#171B35]">Qty: {b.quantity}</span>
                        </div>
                      </div>
                    </div>

                    <Link
                      href={`/bookings`}
                      className="text-xs font-bold text-[#171B35] hover:text-[#6338E8] px-3.5 py-1.5 bg-white border border-[#E7E8F1] rounded-xl hover:bg-slate-50 transition shadow-2xs self-start sm:self-auto shrink-0"
                    >
                      View Details &rarr;
                    </Link>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 mt-4 text-[11px] text-[#737995] flex items-center justify-between">
            <span>Present reservation reference at the equipment desk during collection.</span>
          </div>
        </div>

        {/* Right Col: Quick Access Catalogue */}
        <div className="bg-white rounded-2xl border border-[#E7E8F1] shadow-2xs p-5 sm:p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4 border-b border-slate-100 pb-3">
              <div>
                <h2 className="text-base font-extrabold text-[#171B35]">Campus Catalogue</h2>
                <p className="text-xs text-[#737995]">Popular items in high demand</p>
              </div>
              <Link href="/resources" className="text-xs font-bold text-[#6338E8] hover:underline">
                View All &rarr;
              </Link>
            </div>

            <div className="space-y-3">
              {resources.slice(0, 4).length === 0 ? (
                <div className="py-10 text-center text-[#737995] text-xs">
                  No resources currently enrolled.
                </div>
              ) : (
                resources.slice(0, 4).map((res) => (
                  <div
                    key={res.id}
                    className="p-3 rounded-xl border border-[#E7E8F1] hover:border-[#6338E8]/30 transition bg-[#F8F9FD]/60 hover:bg-[#F5F6FC] flex items-start gap-3"
                  >
                    <Link
                      href={`/resources/${res.id}`}
                      className="w-12 h-12 rounded-xl overflow-hidden border border-[#E7E8F1] bg-white shrink-0"
                    >
                      <img
                        src={res.imageUrl || getCategoryFallbackImage(res.category, res.name)}
                        alt={res.name}
                        className="w-full h-full object-cover"
                      />
                    </Link>
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-[10px] font-semibold text-[#6338E8] bg-[#EDE9FE] px-2 py-0.5 rounded-md truncate">
                          {res.category}
                        </span>
                        <span className="text-[11px] font-mono font-bold text-emerald-600 tabular-nums shrink-0">
                          {res.availableQuantity}/{res.totalQuantity} Free
                        </span>
                      </div>
                      <Link
                        href={`/resources/${res.id}`}
                        className="block font-bold text-[#171B35] hover:text-[#6338E8] text-xs line-clamp-1 transition"
                      >
                        {res.name}
                      </Link>
                      <div className="flex items-center justify-between gap-2 pt-0.5 text-xs">
                        <div className="flex items-center gap-1 text-[11px] text-[#737995] min-w-0 flex-1">
                          <MapPinIcon size={11} className="text-[#737995] shrink-0" />
                          <span className="truncate">{res.location}</span>
                        </div>
                        <Link
                          href={`/bookings/new?resourceId=${res.id}`}
                          className="text-xs font-bold text-[#6338E8] hover:underline shrink-0"
                        >
                          Book &rarr;
                        </Link>
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className="pt-3 border-t border-slate-100 mt-4 text-[11px] text-[#737995] flex items-center justify-between">
            <span>Live inventory status</span>
            <Link href="/resources" className="text-[#6338E8] font-bold hover:underline">
              Browse All Assets
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
