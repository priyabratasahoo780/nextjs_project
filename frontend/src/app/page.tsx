'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { authStore } from '@/store/auth-store';
import { User } from '@/types/user';

export default function HomePage() {
  const [currentUser, setCurrentUser] = useState<User | null>(null);

  useEffect(() => {
    setCurrentUser(authStore.getState().isAuthenticated ? authStore.getState().user : null);
    const unsub = authStore.subscribe((state) => {
      setCurrentUser(state.isAuthenticated ? state.user : null);
    });
    return () => unsub();
  }, []);

  const studentPortalHref =
    currentUser && currentUser.role !== 'Admin' ? '/dashboard' : '/login?role=user';
  const adminPortalHref =
    currentUser && currentUser.role === 'Admin' ? '/admin/dashboard' : '/login?role=admin';
  const catalogHref = currentUser ? '/resources' : '/login?role=user';
  const features = [
    {
      title: 'Self-Service Booking',
      desc: 'Find, reserve, and manage resources in a few clicks.',
      icon: (
        <svg className="w-5 h-5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      title: 'Smart Approvals',
      desc: 'Automated rules and supervisor clearance for controlled access.',
      icon: (
        <svg className="w-5 h-5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
        </svg>
      ),
    },
    {
      title: 'Real-Time Inventory',
      desc: 'Live availability, utilization, and equipment health.',
      icon: (
        <svg className="w-5 h-5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
        </svg>
      ),
    },
    {
      title: 'Multi-Role Access',
      desc: 'Dedicated experiences for students, faculty, and administrators.',
      icon: (
        <svg className="w-5 h-5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
        </svg>
      ),
    },
  ];

  const popularResources = [
    {
      title: 'High-Performance GPU Workstations',
      category: 'Computing Lab',
      location: 'Lab 402, Block C',
      status: 'Available',
      imageUrl: 'https://images.unsplash.com/photo-1587202372775-e229f172b9d7?auto=format&fit=crop&w=800&q=80',
      categoryIcon: (
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      title: 'Conference Room Alpha (12 Pax)',
      category: 'Meeting Rooms',
      location: 'Building 1, 2nd Floor',
      status: 'Available',
      imageUrl: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80',
      categoryIcon: (
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
        </svg>
      ),
    },
    {
      title: 'Sony Alpha FX3 Cinema Camera Kit',
      category: 'Media & AV',
      location: 'Media Desk, Room 10',
      status: 'In Use',
      imageUrl: 'https://images.unsplash.com/photo-1516035069371-29a1b244cc32?auto=format&fit=crop&w=800&q=80',
      categoryIcon: (
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
        </svg>
      ),
    },
    {
      title: '3D Printer Farm – Bambu Lab X1',
      category: 'Hardware',
      location: 'Makerspace Lab 1',
      status: 'Available',
      imageUrl: 'https://images.unsplash.com/photo-1631556097152-c39479cbfeab?auto=format&fit=crop&w=800&q=80',
      categoryIcon: (
        <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
        </svg>
      ),
    },
  ];

  return (
    <div className="min-h-screen bg-[#FDFBFE] text-[#171B35] relative overflow-hidden flex flex-col font-sans">
      {/* Background Graphic Asset from public/img.png */}
      <div
        className="absolute inset-0 bg-top bg-no-repeat bg-contain pointer-events-none opacity-40 z-0"
        style={{ backgroundImage: "url('/img.png')" }}
      />
      <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-purple-200/20 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute top-[400px] left-0 w-[500px] h-[500px] bg-purple-100/30 rounded-full blur-3xl pointer-events-none" />

      {/* 1. Header / Navbar (Matching Image 4) */}
      <header className="relative z-30 border-b border-purple-100/60 bg-white/70 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8 h-16 sm:h-20 flex items-center justify-between gap-2">
          {/* Logo */}
          <Link href="/" className="flex items-center gap-2 shrink-0">
            <img
              src="/ICON.png"
              alt="ResourceHub"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-xl object-contain shadow-sm shadow-[#6338E8]/30 shrink-0"
            />
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-[#171B35]">
              ResourceHub
            </span>
          </Link>

          {/* Center Navigation Links */}
          <nav className="hidden md:flex items-center gap-8 text-sm font-semibold text-[#5A607F]">
            <a href="#features" className="hover:text-[#6338E8] transition flex items-center gap-2">
              <svg className="w-4 h-4 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
              </svg>
              <span>Features</span>
            </a>
            <a href="#catalog" className="hover:text-[#6338E8] transition flex items-center gap-2">
              <svg className="w-4 h-4 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
              </svg>
              <span>Catalog</span>
            </a>
            <Link href={adminPortalHref} className="hover:text-[#6338E8] transition flex items-center gap-2">
              <svg className="w-4 h-4 text-[#737995]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              <span>Admin Portal</span>
            </Link>
          </nav>

          {/* Right Action Buttons */}
          <div className="flex items-center gap-3">
            <Link
              href="/login"
              className="px-4 py-2 text-sm font-semibold text-[#171B35] bg-white border border-slate-200 hover:border-slate-300 rounded-xl transition shadow-2xs"
            >
              Sign In
            </Link>
            <Link
              href="/register"
              className="px-4 py-2 text-sm font-bold text-white bg-[#6338E8] hover:bg-[#5228D3] rounded-xl transition shadow-md shadow-[#6338E8]/25 flex items-center gap-1.5"
            >
              <span>Get Started</span>
              <span className="text-xs">&rarr;</span>
            </Link>
          </div>
        </div>
      </header>

      {/* 2. Hero Section (Matching Image 4) */}
      <section className="relative z-10 pt-10 pb-16 lg:py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Column: Headline & Controls */}
          <div className="lg:col-span-6 space-y-6">
            {/* Pill Tag */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-[#EDE9FE] border border-[#DDD6FE] text-[#6338E8] text-xs font-bold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#6338E8]" />
              <span>Unified Campus & Lab Reservation System</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-black text-[#171B35] tracking-tight leading-[1.12]">
              Reserve University Resources in{' '}
              <span className="relative inline-block text-[#6338E8]">
                Seconds
                <svg
                  className="absolute -bottom-2 left-0 w-full h-3.5 text-[#6338E8]/80 pointer-events-none"
                  viewBox="0 0 100 12"
                  fill="none"
                  preserveAspectRatio="none"
                >
                  <path d="M2 7 C 25 13, 75 1, 98 7" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
                </svg>
              </span>
              , Not Days.
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base text-[#737995] font-normal leading-relaxed max-w-xl">
              Effortlessly book high-performance GPU workstations, recording suites, conference rooms, and prototyping hardware through a centralized self-service portal.
            </p>

            {/* 3 Feature Highlights (Flash, Shield, Users) */}
            <div className="flex flex-wrap items-center gap-5 sm:gap-6 pt-1 text-xs font-bold text-[#171B35]">
              <div className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
                <span>Instant Booking</span>
              </div>
              <div className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
                <span>Policy-Compliant</span>
              </div>
              <div className="flex items-center gap-1.5">
                <svg className="w-4 h-4 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
                <span>Campus-Wide Access</span>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 pt-2">
              <Link
                href={catalogHref}
                className="px-6 py-3.5 bg-[#6338E8] hover:bg-[#5228D3] text-white font-bold text-sm rounded-2xl shadow-lg shadow-[#6338E8]/30 flex items-center justify-center gap-2 transition"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                </svg>
                <span>Explore Resource Catalog</span>
                <span className="text-xs">&rarr;</span>
              </Link>
              <Link
                href="/login"
                className="px-6 py-3.5 bg-white hover:bg-slate-50 border border-slate-200 text-[#171B35] font-bold text-sm rounded-2xl shadow-xs flex items-center justify-center gap-2 transition"
              >
                <svg className="w-4 h-4 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                </svg>
                <span>Student & Faculty Sign In</span>
              </Link>
            </div>

            {/* Institutional Stats Summary (Matching Image 4) */}
            <div className="grid grid-cols-3 gap-4 pt-4 border-t border-purple-100">
              <div className="flex items-start gap-2.5">
                <div className="p-2 rounded-xl bg-purple-50 text-[#6338E8] mt-0.5">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#171B35]">1 Institution</h4>
                  <p className="text-[11px] text-[#737995]">Swaminarayan University</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="p-2 rounded-xl bg-purple-50 text-[#6338E8] mt-0.5">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#171B35]">8+</h4>
                  <p className="text-[11px] text-[#737995]">Resource Categories</p>
                </div>
              </div>

              <div className="flex items-start gap-2.5">
                <div className="p-2 rounded-xl bg-purple-50 text-[#6338E8] mt-0.5">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
                <div>
                  <h4 className="font-bold text-sm text-[#171B35]">Real-Time</h4>
                  <p className="text-[11px] text-[#737995]">Availability & Approval</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Floating Mockup UI (Matching Image 4) */}
          <div className="lg:col-span-6">
            <div className="relative mx-auto max-w-lg lg:max-w-none">
              {/* Outer Glow */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-purple-400 to-indigo-400 rounded-[32px] blur-xl opacity-20" />

              {/* Main Floating Card */}
              <div className="relative bg-white rounded-3xl p-3 sm:p-4 shadow-2xl border border-purple-100/70 overflow-hidden">
                <div className="rounded-2xl border border-slate-100 flex flex-col md:flex-row overflow-hidden bg-white shadow-2xs">
                  {/* Mini Dark Left Sidebar */}
                  <div className="w-full md:w-44 bg-[#141028] text-white p-3.5 flex flex-col justify-between shrink-0">
                    <div className="space-y-4">
                      {/* Logo header */}
                      <div className="flex items-center gap-2">
                        <span className="w-6 h-6 rounded-md bg-[#6338E8] text-white flex items-center justify-center font-bold text-xs">
                          R
                        </span>
                        <div>
                          <span className="font-extrabold text-xs block leading-none">ResourceHub</span>
                          <span className="text-[8px] font-bold text-purple-400 uppercase tracking-wider block mt-0.5">
                            STUDENT PORTAL
                          </span>
                        </div>
                      </div>

                      {/* Nav Links */}
                      <div className="space-y-1 text-[11px] font-medium text-slate-300">
                        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg bg-[#6338E8] text-white font-semibold">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6" />
                          </svg>
                          <span>Dashboard</span>
                        </div>
                        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                          </svg>
                          <span>Browse Resources</span>
                        </div>
                        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                          <span>My Bookings</span>
                        </div>
                        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                          </svg>
                          <span>Availability</span>
                        </div>
                        <div className="flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-slate-400 hover:text-white">
                          <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                          </svg>
                          <span>Notifications</span>
                        </div>
                      </div>
                    </div>

                    {/* Bottom user status */}
                    <div className="pt-3 border-t border-white/10 flex items-center gap-2">
                      <span className="w-6 h-6 rounded-full bg-[#6338E8] text-white flex items-center justify-center font-bold text-[10px]">
                        R
                      </span>
                      <div>
                        <span className="text-[11px] font-bold block leading-none">Rohit</span>
                        <span className="text-[9px] text-slate-400">Student</span>
                      </div>
                    </div>
                  </div>

                  {/* Mini Main Workspace */}
                  <div className="flex-1 bg-[#FAF9FF] p-3.5 sm:p-4 space-y-3.5">
                    {/* Welcome banner */}
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="flex items-center gap-1.5">
                          <h3 className="text-sm font-bold text-[#171B35]">Welcome, Rohit</h3>
                          {/* Pure SVG Wave Icon (No emojis) */}
                          <svg className="w-3.5 h-3.5 text-amber-500 inline" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 11.5V14m0-2.5v-6a1.5 1.5 0 113 0m-3 6a1.5 1.5 0 00-3 0v2a7.5 7.5 0 0015 0v-5a1.5 1.5 0 00-3 0m-6-3V11m0-5.5v-1a1.5 1.5 0 013 0v1m0 0V11m0-5.5a1.5 1.5 0 013 0v3m0 0V11" />
                          </svg>
                        </div>
                        <p className="text-[10px] text-[#737995]">Book, manage, and track your university resources.</p>
                      </div>
                      <button className="px-2.5 py-1 bg-[#6338E8] text-white text-[10px] font-bold rounded-lg shadow-xs flex items-center gap-1">
                        <span>+</span>
                        <span>Book a Resource</span>
                      </button>
                    </div>

                    {/* 4 Mini Stat Badges */}
                    <div className="grid grid-cols-4 gap-2">
                      <div className="bg-white p-2 rounded-xl border border-purple-50 shadow-2xs">
                        <span className="text-[9px] text-[#737995] block">My Bookings</span>
                        <span className="text-base font-black text-[#171B35] leading-tight">2</span>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-purple-50 shadow-2xs">
                        <span className="text-[9px] text-[#737995] block">Active</span>
                        <span className="text-base font-black text-emerald-600 leading-tight">1</span>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-purple-50 shadow-2xs">
                        <span className="text-[9px] text-[#737995] block">Upcoming</span>
                        <span className="text-base font-black text-blue-600 leading-tight">1</span>
                      </div>
                      <div className="bg-white p-2 rounded-xl border border-purple-50 shadow-2xs">
                        <span className="text-[9px] text-[#737995] block">Overdue</span>
                        <span className="text-base font-black text-rose-500 leading-tight">0</span>
                      </div>
                    </div>

                    {/* Bottom Split: Upcoming Booking & Quick Actions */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                      {/* Upcoming card */}
                      <div className="bg-white p-2.5 rounded-xl border border-purple-50 shadow-2xs space-y-1.5">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#737995] block">
                          Upcoming Booking
                        </span>
                        <div className="flex items-center gap-2">
                          <img
                            src="https://images.unsplash.com/photo-1517336714731-489689fd1ca8?auto=format&fit=crop&w=150&q=80"
                            alt="MacBook"
                            className="w-10 h-8 object-cover rounded-md border border-slate-100"
                          />
                          <div className="min-w-0">
                            <h5 className="font-bold text-[11px] text-[#171B35] truncate">Apple MacBook Pro 16&quot;</h5>
                            <p className="text-[9px] text-[#737995]">20 Nov • 09:00 - 12:00</p>
                          </div>
                        </div>
                        <div className="flex items-center justify-between pt-1">
                          <span className="text-[9px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded">
                            Approved
                          </span>
                          <span className="text-[9px] font-bold text-[#6338E8]">View Details</span>
                        </div>
                      </div>

                      {/* Quick Actions card */}
                      <div className="bg-white p-2.5 rounded-xl border border-purple-50 shadow-2xs space-y-1">
                        <span className="text-[9px] font-bold uppercase tracking-wider text-[#737995] block">
                          Quick Actions
                        </span>
                        <div className="text-[10px] font-medium text-[#171B35] space-y-1">
                          <div className="flex items-center justify-between hover:text-[#6338E8] cursor-pointer">
                            <span>Browse Resources</span>
                            <span>&rarr;</span>
                          </div>
                          <div className="flex items-center justify-between hover:text-[#6338E8] cursor-pointer">
                            <span>Check Availability</span>
                            <span>&rarr;</span>
                          </div>
                          <div className="flex items-center justify-between hover:text-[#6338E8] cursor-pointer">
                            <span>Manage My Bookings</span>
                            <span>&rarr;</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 3. "BUILT FOR MODERN INSTITUTIONS" Section (Matching Image 4) */}
      <section id="features" className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <span className="px-3 py-1 rounded-full bg-purple-50 border border-purple-200 text-[#6338E8] text-[11px] font-bold uppercase tracking-widest inline-block mb-2">
            BUILT FOR MODERN INSTITUTIONS
          </span>
          <h2 className="text-2xl sm:text-3xl font-extrabold text-[#171B35]">
            Everything needed to govern shared assets
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((item, idx) => (
            <div
              key={idx}
              className="bg-white p-5 rounded-2xl border border-purple-100 shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                <div className="w-10 h-10 rounded-xl bg-[#EDE9FE] flex items-center justify-center mb-3.5">
                  {item.icon}
                </div>
                <h3 className="font-bold text-base text-[#171B35]">{item.title}</h3>
                <p className="text-xs text-[#737995] mt-1.5 leading-relaxed">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 4. "FEATURED CAMPUS RESOURCES" Section (Matching Image 5) */}
      <section id="catalog" className="relative z-10 py-16 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        {/* Section Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between mb-8 gap-4">
          <div>
            <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-purple-50 border border-purple-200 text-[#6338E8] text-[10px] font-bold uppercase tracking-wider mb-2">
              <svg className="w-3 h-3 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
              </svg>
              <span>FEATURED CAMPUS RESOURCES</span>
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-[#171B35] tracking-tight">
              Featured Campus Resources
            </h2>
            <p className="text-xs sm:text-sm text-[#737995] mt-1">
              High-demand facilities ready for reservation across campus.
            </p>
          </div>

          <Link
            href={catalogHref}
            className="self-start sm:self-auto px-4 py-2 bg-[#EDE9FE] hover:bg-[#DDD6FE] text-[#6338E8] font-bold text-xs rounded-xl transition flex items-center gap-1"
          >
            <span>Browse entire catalog</span>
            <span>&rarr;</span>
          </Link>
        </div>

        {/* 4 Cards Grid with Real Imagery (Matching Image 5) */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {popularResources.map((res, idx) => (
            <div
              key={idx}
              className="bg-white rounded-2xl border border-purple-100 overflow-hidden shadow-sm hover:shadow-md transition flex flex-col justify-between"
            >
              <div>
                {/* Photo with Overlay Badge */}
                <div className="relative h-44 w-full overflow-hidden bg-slate-100">
                  <img
                    src={res.imageUrl}
                    alt={res.title}
                    className="w-full h-full object-cover transition duration-300 hover:scale-105"
                  />
                  {/* Category Pill Tag */}
                  <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/95 backdrop-blur-xs text-[#171B35] text-[10px] font-bold shadow-xs">
                    <span className="text-[#6338E8]">{res.categoryIcon}</span>
                    <span>{res.category}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="p-4 space-y-1.5">
                  <h3 className="font-bold text-sm text-[#171B35] line-clamp-1">{res.title}</h3>
                  <div className="flex items-center gap-1 text-xs text-[#737995]">
                    <svg className="w-3.5 h-3.5 text-[#6338E8]" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    <span className="truncate">{res.location}</span>
                  </div>
                </div>
              </div>

              {/* Footer Row */}
              <div className="px-4 pb-4 pt-2 border-t border-slate-100 flex items-center justify-between">
                <span
                  className={`text-[11px] font-bold flex items-center gap-1.5 ${
                    res.status === 'Available' ? 'text-emerald-700' : 'text-slate-400'
                  }`}
                >
                  <span
                    className={`w-2 h-2 rounded-full inline-block ${
                      res.status === 'Available' ? 'bg-emerald-500' : 'bg-slate-400'
                    }`}
                  />
                  <span>{res.status}</span>
                </span>
                <Link
                  href="/login"
                  className="px-3 py-1 bg-[#EDE9FE] hover:bg-[#6338E8] text-[#6338E8] hover:text-white font-bold text-xs rounded-lg transition"
                >
                  Book Slot &rarr;
                </Link>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 5. Dual Portal Role Cards with Vector Artwork (Matching Image 5) */}
      <section className="relative z-10 py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Student & Faculty Portal Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col sm:flex-row items-center gap-6">
            {/* Left Vector Graphic: Desk with Laptop, plant & books */}
            <div className="w-36 h-36 shrink-0 flex items-center justify-center bg-gradient-to-tr from-purple-100/50 to-indigo-50/50 rounded-2xl p-2">
              <svg className="w-28 h-28 text-[#6338E8]" viewBox="0 0 120 120" fill="none">
                {/* Desk Surface */}
                <path d="M10 85 H110 V90 H10 Z" fill="#E2E0FD" />
                {/* Laptop Base */}
                <path d="M30 83 H80 V85 H30 Z" fill="#8078C8" />
                {/* Laptop Screen */}
                <rect x="36" y="50" width="38" height="32" rx="2" fill="#6338E8" />
                <rect x="39" y="53" width="32" height="26" rx="1" fill="#FFFFFF" />
                {/* Screen Calendar Grid */}
                <rect x="44" y="58" width="22" height="16" rx="2" fill="#EDE9FE" />
                <path d="M48 62 H62 M48 66 H58" stroke="#6338E8" strokeWidth="1.5" strokeLinecap="round" />
                {/* Potted Plant */}
                <rect x="18" y="72" width="10" height="12" rx="2" fill="#10B981" />
                <circle cx="23" cy="67" r="7" fill="#34D399" />
                {/* Stack of books */}
                <rect x="84" y="74" width="20" height="4" rx="1" fill="#8B5CF6" />
                <rect x="86" y="70" width="18" height="4" rx="1" fill="#A78BFA" />
                <rect x="85" y="66" width="19" height="4" rx="1" fill="#C4B5FD" />
              </svg>
            </div>

            {/* Right Text & CTA */}
            <div className="space-y-3 flex-1 text-center sm:text-left">
              <div className="inline-flex p-2 rounded-xl bg-[#EDE9FE] text-[#6338E8]">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-black text-[#171B35]">Student & Faculty Portal</h3>
              <p className="text-xs text-[#737995] leading-relaxed">
                Browse lab equipment, reserve seminar rooms, and track active loan checkouts.
              </p>
              <Link
                href={studentPortalHref}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#6338E8] hover:bg-[#5228D3] text-white font-bold text-xs rounded-xl shadow-md shadow-[#6338E8]/20 transition"
              >
                <span>Go to Student Dashboard</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>

          {/* Admin & Lab Supervisor Portal Card */}
          <div className="bg-white rounded-3xl p-6 sm:p-7 border border-purple-100 shadow-sm flex flex-col sm:flex-row items-center gap-6">
            {/* Left Vector Graphic: Monitor with Analytics & Gears */}
            <div className="w-36 h-36 shrink-0 flex items-center justify-center bg-gradient-to-tr from-purple-100/50 to-indigo-50/50 rounded-2xl p-2">
              <svg className="w-28 h-28 text-[#6338E8]" viewBox="0 0 120 120" fill="none">
                {/* Monitor Stand */}
                <path d="M52 88 H68 V94 H52 Z" fill="#8078C8" />
                <path d="M44 94 H76 V97 H44 Z" fill="#6338E8" />
                {/* Monitor Screen Frame */}
                <rect x="25" y="45" width="70" height="44" rx="4" fill="#6338E8" />
                <rect x="28" y="48" width="64" height="38" rx="2" fill="#FFFFFF" />
                {/* Analytics Chart bars inside screen */}
                <rect x="34" y="66" width="6" height="15" rx="1" fill="#8B5CF6" />
                <rect x="43" y="58" width="6" height="23" rx="1" fill="#6338E8" />
                <rect x="52" y="62" width="6" height="19" rx="1" fill="#A78BFA" />
                {/* Pie Chart indicator */}
                <circle cx="74" cy="68" r="9" fill="#EDE9FE" stroke="#6338E8" strokeWidth="2.5" />
                {/* Gear Cog on Left Base */}
                <circle cx="20" cy="88" r="8" fill="#A78BFA" opacity="0.8" />
                <circle cx="20" cy="88" r="4" fill="#FFFFFF" />
              </svg>
            </div>

            {/* Right Text & CTA */}
            <div className="space-y-3 flex-1 text-center sm:text-left">
              <div className="inline-flex p-2 rounded-xl bg-purple-50 text-[#6338E8]">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </div>
              <h3 className="text-lg font-black text-[#171B35]">Admin & Lab Supervisor Portal</h3>
              <p className="text-xs text-[#737995] leading-relaxed">
                Approve requests, manage inventory, execute barcode checkout, and review analytics.
              </p>
              <Link
                href={adminPortalHref}
                className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-white border border-slate-200 hover:border-slate-300 text-[#171B35] font-bold text-xs rounded-xl shadow-xs transition"
              >
                <span>Go to Admin Control Center</span>
                <span>&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Footer (Matching Image 5) */}
      <footer className="relative z-10 mt-auto bg-white border-t border-purple-100 py-6 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#737995]">
          <p>© 2026 ResourceHub Platform. All rights reserved.</p>
          <div className="flex items-center gap-6 font-medium">
            <span className="flex items-center gap-1.5 text-emerald-600 font-bold">
              <span className="w-2 h-2 rounded-full bg-emerald-500 inline-block" /> All Systems Operational
            </span>
            <Link href="/login" className="hover:text-[#6338E8] transition">
              Portal Login
            </Link>
            <Link href={adminPortalHref} className="hover:text-[#6338E8] transition">
              Admin Console
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
