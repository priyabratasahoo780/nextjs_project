'use client';

import React, { useState, useEffect, useRef } from 'react';
import { authStore } from '@/store/auth-store';
import { authApiService } from '@/services/auth-api-service';
import { changePasswordSchema, validateWithZod } from '@/lib/validations';
import { isDemoAccount } from '@/lib/utils';
import { User } from '@/types/user';

export default function ProfilePage() {
  const [mounted, setMounted] = useState(false);
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [university, setUniversity] = useState('');
  const [department, setDepartment] = useState('');
  const [phone, setPhone] = useState('');
  const [studentId, setStudentId] = useState('');
  const [profileImage, setProfileImage] = useState<string>('');
  const [loading, setLoading] = useState(false);
  const [savedSuccess, setSavedSuccess] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [activeModal, setActiveModal] = useState<string | null>(null);
  const [currentPasswordInput, setCurrentPasswordInput] = useState('');
  const [newPasswordInput, setNewPasswordInput] = useState('');
  const [confirmNewPasswordInput, setConfirmNewPasswordInput] = useState('');
  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordError, setPasswordError] = useState<string | null>(null);
  const [passwordSuccess, setPasswordSuccess] = useState<string | null>(null);
  const [emailAlertsPref, setEmailAlertsPref] = useState(true);
  const [dueRemindersPref, setDueRemindersPref] = useState(true);
  const [announcementsPref, setAnnouncementsPref] = useState(true);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const syncFormFromUser = (u: User) => {
    setCurrentUser(u);
    setName(u.name || '');
    setEmail(u.email || '');
    setUniversity(u.universityName || '');
    setDepartment(u.department || '');
    setPhone(u.phone || u.phoneNumber || '');
    setStudentId(u.studentOrEmployeeId || '');
    setProfileImage(u.avatarUrl || u.profileImage || '');
  };

  useEffect(() => {
    setMounted(true);
    const user = authStore.getState().user;
    if (user) {
      syncFormFromUser(user);
      const userKey = user.id || user.email || 'guest';
      try {
        const raw = localStorage.getItem(`resourcehub_notif_state_${userKey}`);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (parsed?.prefs) {
            setEmailAlertsPref(parsed.prefs.emailAlerts ?? true);
            setDueRemindersPref(parsed.prefs.dueReminders ?? true);
            setAnnouncementsPref(parsed.prefs.systemAnnouncements ?? true);
          }
        }
      } catch {
        // ignore storage errors
      }
      if (!isDemoAccount(user.email)) {
        authApiService
          .getMe()
          .then((fresh) => {
            authStore.updateUserProfile({
              name: fresh.name,
              department: fresh.department,
              phone: fresh.phone,
              studentOrEmployeeId: fresh.studentOrEmployeeId,
              universityCode: fresh.universityCode,
              universityName: fresh.universityName,
              avatarUrl: fresh.profileImage,
              profileImage: fresh.profileImage,
              createdAt: fresh.createdAt,
            });
          })
          .catch(() => {
            // Keep cached profile if network check fails
          });
      }
    }

    const unsub = authStore.subscribe((state) => {
      if (state.user) {
        syncFormFromUser(state.user);
      }
    });

    return () => unsub();
  }, []);

  // Handle local image file upload & convert to base64 Data URL
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setErrorMsg('Image size must be less than 2MB.');
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      const base64 = reader.result as string;
      setProfileImage(base64);
      setErrorMsg(null);
    };
    reader.readAsDataURL(file);
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) {
      setErrorMsg('Full name cannot be empty.');
      return;
    }

    setLoading(true);
    setErrorMsg(null);
    setSavedSuccess(false);

    const payload = {
      name: name.trim(),
      department: department.trim(),
      phone: phone.trim(),
      studentOrEmployeeId: studentId.trim(),
      profileImage,
    };

    try {
      if (!isDemoAccount(currentUser?.email)) {
        const updated = await authApiService.updateMe(payload);
        authStore.updateUserProfile({
          name: updated.name,
          department: updated.department,
          phone: updated.phone,
          studentOrEmployeeId: updated.studentOrEmployeeId,
          avatarUrl: updated.profileImage,
          profileImage: updated.profileImage,
        });
      } else {
        authStore.updateUserProfile({
          ...payload,
          avatarUrl: profileImage,
        });
      }

      setSavedSuccess(true);
      setTimeout(() => setSavedSuccess(false), 3000);
    } catch (err: any) {
      setErrorMsg(err?.message || 'Unable to save profile changes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleSaveNotifPrefs = () => {
    const userKey = currentUser?.id || currentUser?.email || 'guest';
    try {
      const raw = localStorage.getItem(`resourcehub_notif_state_${userKey}`);
      const existing = raw ? JSON.parse(raw) : { readIds: [], dismissedIds: [] };
      localStorage.setItem(
        `resourcehub_notif_state_${userKey}`,
        JSON.stringify({
          readIds: Array.isArray(existing.readIds) ? existing.readIds : [],
          dismissedIds: Array.isArray(existing.dismissedIds) ? existing.dismissedIds : [],
          prefs: {
            emailAlerts: emailAlertsPref,
            dueReminders: dueRemindersPref,
            systemAnnouncements: announcementsPref,
          },
        })
      );
    } catch {
      // ignore storage errors
    }
    setActiveModal(null);
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  const initialLetter = name ? name.trim().charAt(0).toUpperCase() : 'U';

  if (!mounted) {
    return (
      <div className="space-y-6 animate-pulse">
        <div className="h-14 bg-white rounded-2xl w-1/3 border border-[#E7E8F1]" />
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 xl:col-span-8 h-96 bg-white rounded-3xl border border-[#E7E8F1]" />
          <div className="lg:col-span-5 xl:col-span-4 h-96 bg-white rounded-3xl border border-[#E7E8F1]" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 font-sans">
      {/* Page Header */}
      <div>
        <span className="inline-block px-3 py-1 rounded-full bg-[#EDE9FE] text-[#6338E8] text-[11px] font-bold uppercase tracking-wider mb-2">
          Account Management
        </span>
        <h1 className="text-2xl sm:text-3xl font-bold text-[#171B35] tracking-tight">
          User Profile
        </h1>
        <p className="text-xs sm:text-sm text-[#737995] font-normal mt-1">
          Update your personal details, academic department, profile photo, and security settings.
        </p>
      </div>

      {/* Notifications / Alerts */}
      {savedSuccess && (
        <div className="p-4 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 text-xs font-bold flex items-center gap-2.5 shadow-2xs animate-in fade-in">
          <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
          <span>Profile information updated successfully!</span>
        </div>
      )}

      {errorMsg && (
        <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-800 text-xs font-bold flex items-center gap-2.5 shadow-2xs animate-in fade-in">
          <svg className="w-4 h-4 text-rose-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{errorMsg}</span>
        </div>
      )}

      {/* 2. Main Two-Column Layout (Matching Image 2) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Left Column: Profile Information Card (8 Columns) */}
        <div className="lg:col-span-7 xl:col-span-8 bg-white rounded-3xl border border-[#E7E8F1] p-6 sm:p-7 shadow-2xs space-y-6">
          {/* Card Header */}
          <div className="flex items-center gap-3.5 pb-4 border-b border-[#E7E8F1]">
            <div className="w-10 h-10 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
              </svg>
            </div>
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#171B35] tracking-tight">
                Profile Information
              </h2>
              <p className="text-xs text-[#737995] font-medium">
                Manage your personal details and profile photo.
              </p>
            </div>
          </div>

          {/* Profile Photo Row */}
          <div className="flex flex-col sm:flex-row items-center sm:items-start gap-5">
            {/* Round Avatar Container */}
            <div className="relative group shrink-0">
              {profileImage ? (
                <img
                  src={profileImage}
                  alt="Profile"
                  className="w-20 h-20 rounded-full object-cover border-4 border-white shadow-xs ring-2 ring-[#6338E8]/20"
                />
              ) : (
                <div className="w-20 h-20 rounded-full bg-gradient-to-tr from-[#6338E8] to-[#8B5CF6] text-white flex items-center justify-center text-3xl font-bold shadow-xs border-4 border-white ring-2 ring-[#EDE9FE]">
                  {initialLetter}
                </div>
              )}

              {/* Camera icon button pill */}
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full bg-[#6338E8] text-white flex items-center justify-center shadow-xs border-2 border-white hover:bg-[#5228D3] transition cursor-pointer"
                title="Change Photo"
              >
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                  <path strokeLinecap="round" strokeLinejoin="round" d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              </button>
            </div>

            {/* Photo details & action buttons */}
            <div className="space-y-1.5 text-center sm:text-left flex-1 min-w-0">
              <h3 className="text-sm font-bold text-[#171B35]">Profile Photo</h3>
              <p className="text-xs text-[#737995]">
                Upload a clear JPG, PNG or WebP picture. Max 2MB.
              </p>
              <div className="flex items-center justify-center sm:justify-start gap-2 pt-1.5 flex-wrap">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImageChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="px-4 py-2 bg-white hover:bg-[#6338E8]/5 text-[#6338E8] border border-[#6338E8] rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12" />
                  </svg>
                  <span>Choose Photo</span>
                </button>
                <button
                  type="button"
                  onClick={() => setProfileImage('')}
                  className="px-4 py-2 bg-white hover:bg-slate-50 text-[#737995] hover:text-rose-600 border border-[#E7E8F1] hover:border-rose-200 rounded-xl text-xs font-bold transition flex items-center gap-1.5 cursor-pointer shadow-2xs"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                  </svg>
                  <span>Remove</span>
                </button>
              </div>
            </div>
          </div>

          {/* Form Fields */}
          <form onSubmit={handleSave} className="space-y-4 pt-2">
            {/* Full Name & Phone Number */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#171B35] mb-1.5">
                  Full Name *
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter your full name"
                    className="w-full pl-9 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] font-semibold bg-[#F8F9FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171B35] mb-1.5">
                  Phone Number
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                    </svg>
                  </div>
                  <input
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full pl-9 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] font-semibold bg-[#F8F9FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
                  />
                </div>
              </div>
            </div>

            {/* Department & Student/Employee ID */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-[#171B35] mb-1.5">
                  Department / Faculty
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    value={department}
                    onChange={(e) => setDepartment(e.target.value)}
                    placeholder="e.g. Computer Engineering"
                    className="w-full pl-9 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] font-semibold bg-[#F8F9FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#171B35] mb-1.5">
                  Student / Roll ID
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <rect x="3" y="4" width="18" height="16" rx="3" />
                      <path d="M7 9h4M7 13h10" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    value={studentId}
                    onChange={(e) => setStudentId(e.target.value)}
                    placeholder="e.g. EN-2026-0142"
                    className="w-full pl-9 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#171B35] font-semibold font-mono bg-[#F8F9FD] focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8] transition"
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {/* Email Address (Verified Read-Only) */}
              <div>
                <label className="block text-xs font-bold text-[#171B35] mb-1.5">
                  Email Address <span className="text-[10px] font-normal text-[#737995]">(Verified)</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                    </svg>
                  </div>
                  <input
                    type="email"
                    readOnly
                    disabled
                    value={email}
                    className="w-full pl-9 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#64748B] font-semibold bg-[#F5F6FC] cursor-not-allowed"
                  />
                </div>
              </div>

              {/* Registered University (Locked to Student's Registered ID) */}
              <div>
                <label className="block text-xs font-bold text-[#171B35] mb-1.5">
                  Registered University <span className="text-[10px] font-normal text-[#737995]">(Campus Locked)</span>
                </label>
                <div className="relative">
                  <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
                    <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                    </svg>
                  </div>
                  <input
                    type="text"
                    readOnly
                    disabled
                    value={university || 'Registered Campus'}
                    className="w-full pl-9 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#64748B] font-semibold bg-[#F5F6FC] cursor-not-allowed"
                  />
                </div>
              </div>
            </div>

            {/* Role */}
            <div>
              <label className="block text-xs font-bold text-[#171B35] mb-1.5">
                Workspace Role
              </label>
              <div className="relative">
                <div className="absolute left-3.5 top-2.5 text-[#737995] pointer-events-none">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l9-5-9-5-9 5 9 5z" />
                    <path strokeLinecap="round" strokeLinejoin="round" d="M12 14l6.16-3.422a12.083 12.083 0 01.665 6.479A11.952 11.952 0 0012 20.055a11.952 11.952 0 00-6.824-2.998 12.078 12.078 0 01.665-6.479L12 14z" />
                  </svg>
                </div>
                <input
                  type="text"
                  readOnly
                  disabled
                  value={currentUser?.role || 'Student'}
                  className="w-full pl-9 pr-4 py-2.5 border border-[#E7E8F1] rounded-xl text-xs sm:text-sm text-[#64748B] font-semibold bg-[#F5F6FC] cursor-not-allowed"
                />
              </div>
            </div>

            {/* Submit Action */}
            <div className="flex justify-end pt-3 border-t border-slate-100">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2.5 bg-[#6338E8] hover:bg-[#5228D3] disabled:opacity-50 text-white text-xs sm:text-sm font-bold rounded-xl shadow-md shadow-[#6338E8]/20 transition flex items-center gap-2 cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                </svg>
                <span>{loading ? 'Saving...' : 'Save Profile Changes'}</span>
              </button>
            </div>
          </form>
        </div>

        {/* Right Column: 2 Cards (4 Columns) */}
        <div className="lg:col-span-5 xl:col-span-4 space-y-6">
          {/* Card 1: Account Details (Matching Image 2) */}
          <div className="bg-white rounded-3xl border border-[#E7E8F1] p-6 shadow-2xs space-y-5">
            {/* Header */}
            <div className="flex items-center gap-3.5 pb-4 border-b border-[#E7E8F1]">
              <div className="w-10 h-10 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <rect x="3" y="4" width="18" height="16" rx="3" />
                  <circle cx="9" cy="10" r="2" />
                  <path d="M15 8h2M15 12h2M7 16h10" />
                </svg>
              </div>
              <div>
                <h2 className="text-base font-bold text-[#171B35] tracking-tight">
                  Account Details
                </h2>
                <p className="text-xs text-[#737995] font-medium">
                  Your account information and current status.
                </p>
              </div>
            </div>

            {/* List Details */}
            <div className="space-y-3.5 text-xs">
              {/* Email Address */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 text-[#737995] font-medium shrink-0">
                  <svg className="w-4 h-4 text-[#737995] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                  </svg>
                  <span>Email</span>
                </div>
                <span className="font-semibold text-[#171B35] text-right break-all min-w-0">{email || '—'}</span>
              </div>

              {/* Campus */}
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-center gap-2 text-[#737995] font-medium shrink-0">
                  <svg className="w-4 h-4 text-[#737995] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
                  </svg>
                  <span>Campus</span>
                </div>
                <span className="font-semibold text-[#171B35] text-right leading-snug min-w-0">
                  {university || '—'}
                </span>
              </div>

              {/* Partition Code */}
              {currentUser?.universityCode && (
                <div className="flex items-center justify-between gap-4">
                  <div className="flex items-center gap-2 text-[#737995] font-medium shrink-0">
                    <svg className="w-4 h-4 text-[#737995] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                      <path strokeLinecap="round" strokeLinejoin="round" d="M7 20l4-16m2 16l4-16M6 9h14M4 15h14" />
                    </svg>
                    <span>Campus Code</span>
                  </div>
                  <span className="font-mono font-semibold text-[#6338E8] bg-[#EDE9FE]/60 px-2.5 py-0.5 rounded-md text-[11px] truncate">
                    {currentUser.universityCode}
                  </span>
                </div>
              )}

              {/* Role */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[#737995] font-medium shrink-0">
                  <svg className="w-4 h-4 text-[#737995] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                  </svg>
                  <span>Role</span>
                </div>
                <span className="px-3 py-0.5 rounded-full bg-[#EDE9FE] text-[#6338E8] text-xs font-bold shrink-0">
                  {currentUser?.role || 'Student'}
                </span>
              </div>

              {/* Member Since */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex items-center gap-2 text-[#737995] font-medium shrink-0">
                  <svg className="w-4 h-4 text-[#737995] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                  <span>Member Since</span>
                </div>
                <span className="font-semibold text-[#171B35] tabular-nums shrink-0">
                  {currentUser?.createdAt
                    ? new Date(currentUser.createdAt).toLocaleDateString('en-GB', {
                        day: '2-digit',
                        month: 'short',
                        year: 'numeric',
                      })
                    : '—'}
                </span>
              </div>

              {/* Account Status */}
              <div className="flex items-center justify-between gap-4 pt-1 border-t border-slate-100">
                <div className="flex items-center gap-2 text-[#737995] font-medium shrink-0">
                  <svg className="w-4 h-4 text-[#737995] shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                  <span>Account Status</span>
                </div>
                <span className="px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-bold flex items-center gap-1.5 shrink-0">
                  <svg className="w-3.5 h-3.5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span>Active</span>
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-[#E7E8F1] p-6 shadow-2xs space-y-4">
            {/* Header */}
            <div className="flex items-center gap-3.5 pb-3 border-b border-[#E7E8F1]">
              <div className="w-10 h-10 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center shrink-0">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <div>
                <h2 className="text-base font-bold text-[#171B35] tracking-tight">
                  Quick Actions
                </h2>
                <p className="text-xs text-[#737995] font-medium">
                  Common account management tasks.
                </p>
              </div>
            </div>

            {/* 3 Quick Action Tiles Grid */}
            <div className="grid grid-cols-3 gap-3">
              {/* Action 1: Change Password */}
              <button
                type="button"
                onClick={() => {
                  setPasswordError(null);
                  setPasswordSuccess(null);
                  setCurrentPasswordInput('');
                  setNewPasswordInput('');
                  setConfirmNewPasswordInput('');
                  setActiveModal('password');
                }}
                className="border border-[#E7E8F1] hover:border-[#6338E8] rounded-2xl p-3 sm:p-4 text-center hover:bg-[#F5F6FC] transition cursor-pointer flex flex-col items-center justify-center gap-2.5 group shadow-2xs"
              >
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center group-hover:scale-105 transition">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" />
                  </svg>
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-[#171B35] group-hover:text-[#6338E8] transition leading-tight">
                  Change Password
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('notifications')}
                className="border border-[#E7E8F1] hover:border-[#6338E8] rounded-2xl p-3 sm:p-4 text-center hover:bg-[#F5F6FC] transition cursor-pointer flex flex-col items-center justify-center gap-2.5 group shadow-2xs"
              >
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center group-hover:scale-105 transition">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
                  </svg>
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-[#171B35] group-hover:text-[#6338E8] transition leading-tight">
                  Notification Preferences
                </span>
              </button>

              <button
                type="button"
                onClick={() => setActiveModal('privacy')}
                className="border border-[#E7E8F1] hover:border-[#6338E8] rounded-2xl p-3 sm:p-4 text-center hover:bg-[#F5F6FC] transition cursor-pointer flex flex-col items-center justify-center gap-2.5 group shadow-2xs"
              >
                <div className="w-9 h-9 rounded-xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center group-hover:scale-105 transition">
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                  </svg>
                </div>
                <span className="text-[11px] sm:text-xs font-bold text-[#171B35] group-hover:text-[#6338E8] transition leading-tight">
                  Privacy & Security
                </span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {activeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-xs p-4 animate-in fade-in duration-150">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-[#E7E8F1] relative animate-in zoom-in-95 duration-150">
            <div className="flex items-center justify-between pb-3 border-b border-[#E7E8F1]">
              <h3 className="text-base font-bold text-[#171B35]">
                {activeModal === 'password' && 'Change Password'}
                {activeModal === 'notifications' && 'Notification Preferences'}
                {activeModal === 'privacy' && 'Privacy & Security'}
              </h3>
              <button
                type="button"
                onClick={() => setActiveModal(null)}
                aria-label="Close modal"
                className="w-8 h-8 rounded-xl border border-[#E7E8F1] text-[#737995] hover:text-[#171B35] hover:bg-slate-50 flex items-center justify-center transition cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="py-4 text-xs text-[#737995] space-y-3">
              {activeModal === 'password' && (
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setPasswordError(null);
                    setPasswordSuccess(null);
                    const validation = validateWithZod(changePasswordSchema, {
                      currentPassword: currentPasswordInput,
                      newPassword: newPasswordInput,
                      confirmPassword: confirmNewPasswordInput,
                    });
                    if (!validation.isValid) {
                      setPasswordError(Object.values(validation.errors)[0] || 'Invalid password input.');
                      return;
                    }
                    try {
                      setPasswordLoading(true);
                      await authApiService.changePassword({
                        currentPassword: validation.data.currentPassword,
                        newPassword: validation.data.newPassword,
                      });
                      setPasswordSuccess('Password updated successfully.');
                      setCurrentPasswordInput('');
                      setNewPasswordInput('');
                      setConfirmNewPasswordInput('');
                    } catch (err: any) {
                      setPasswordError(err.message || 'Unable to change password.');
                    } finally {
                      setPasswordLoading(false);
                    }
                  }}
                  className="space-y-3"
                >
                  <p>Update your campus account password securely.</p>
                  {passwordError && (
                    <div className="p-2.5 bg-red-50 border border-red-200 text-red-700 rounded-xl text-xs font-medium">
                      {passwordError}
                    </div>
                  )}
                  {passwordSuccess && (
                    <div className="p-2.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-xs font-bold">
                      {passwordSuccess}
                    </div>
                  )}
                  <div>
                    <label className="block text-xs font-bold text-[#171B35] mb-1">Current Password</label>
                    <input
                      type="password"
                      value={currentPasswordInput}
                      onChange={(e) => setCurrentPasswordInput(e.target.value)}
                      placeholder="Enter current password"
                      className="w-full px-3.5 py-2 border border-[#E7E8F1] rounded-xl bg-[#F5F6FC] text-[#171B35] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#171B35] mb-1">New Password</label>
                    <input
                      type="password"
                      value={newPasswordInput}
                      onChange={(e) => setNewPasswordInput(e.target.value)}
                      placeholder="Minimum 6 characters"
                      className="w-full px-3.5 py-2 border border-[#E7E8F1] rounded-xl bg-[#F5F6FC] text-[#171B35] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-[#171B35] mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      value={confirmNewPasswordInput}
                      onChange={(e) => setConfirmNewPasswordInput(e.target.value)}
                      placeholder="Re-enter new password"
                      className="w-full px-3.5 py-2 border border-[#E7E8F1] rounded-xl bg-[#F5F6FC] text-[#171B35] focus:outline-none focus:ring-2 focus:ring-[#6338E8]/20 focus:border-[#6338E8]"
                    />
                  </div>
                  <div className="flex justify-end gap-2 pt-2">
                    <button
                      type="button"
                      onClick={() => setActiveModal(null)}
                      className="px-4 py-2 border border-[#E7E8F1] text-[#737995] hover:text-[#171B35] text-xs font-bold rounded-xl cursor-pointer"
                    >
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={passwordLoading}
                      className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] disabled:opacity-60 text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
                    >
                      {passwordLoading ? 'Updating...' : 'Update Password'}
                    </button>
                  </div>
                </form>
              )}

              {activeModal === 'notifications' && (
                <div className="space-y-3">
                  <p>Choose which reservation updates and alerts you want enabled in your portal.</p>
                  <label className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F9FD] border border-[#E7E8F1] cursor-pointer">
                    <span className="font-semibold text-[#171B35]">Email notification on reservation approval</span>
                    <input
                      type="checkbox"
                      checked={emailAlertsPref}
                      onChange={(e) => setEmailAlertsPref(e.target.checked)}
                      className="w-4 h-4 rounded text-[#6338E8] focus:ring-[#6338E8] cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F9FD] border border-[#E7E8F1] cursor-pointer">
                    <span className="font-semibold text-[#171B35]">Upcoming pickup &amp; return reminders</span>
                    <input
                      type="checkbox"
                      checked={dueRemindersPref}
                      onChange={(e) => setDueRemindersPref(e.target.checked)}
                      className="w-4 h-4 rounded text-[#6338E8] focus:ring-[#6338E8] cursor-pointer"
                    />
                  </label>
                  <label className="flex items-center justify-between p-3 rounded-2xl bg-[#F8F9FD] border border-[#E7E8F1] cursor-pointer">
                    <span className="font-semibold text-[#171B35]">Broadcast announcements from inventory admin</span>
                    <input
                      type="checkbox"
                      checked={announcementsPref}
                      onChange={(e) => setAnnouncementsPref(e.target.checked)}
                      className="w-4 h-4 rounded text-[#6338E8] focus:ring-[#6338E8] cursor-pointer"
                    />
                  </label>
                </div>
              )}

              {activeModal === 'privacy' && (
                <div className="space-y-3">
                  <p>Review how your institutional credentials and campus session are protected.</p>
                  <div className="p-3.5 bg-emerald-50 border border-emerald-200 rounded-2xl text-emerald-800 space-y-1">
                    <p className="font-bold text-xs flex items-center gap-1.5">
                      <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                      <span>Authenticated Campus Partition Session</span>
                    </p>
                    <p className="text-[11px] text-emerald-700 leading-relaxed">
                      Your bookings and profile data are scoped exclusively to{' '}
                      <span className="font-semibold">{university || 'your registered university'}</span>{' '}
                      using signed Bearer token authentication.
                    </p>
                  </div>
                  <div className="p-3 rounded-2xl bg-[#F8F9FD] border border-[#E7E8F1] flex items-center justify-between">
                    <span className="font-semibold text-[#171B35]">Password Protection</span>
                    <button
                      type="button"
                      onClick={() => {
                        setPasswordError(null);
                        setPasswordSuccess(null);
                        setActiveModal('password');
                      }}
                      className="text-[#6338E8] font-bold hover:underline cursor-pointer"
                    >
                      Change Password &rarr;
                    </button>
                  </div>
                </div>
              )}
            </div>

            {activeModal === 'notifications' && (
              <div className="flex justify-end gap-2 pt-3 border-t border-[#E7E8F1]">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 border border-[#E7E8F1] text-[#737995] hover:text-[#171B35] text-xs font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleSaveNotifPrefs}
                  className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
                >
                  Save Preferences
                </button>
              </div>
            )}

            {activeModal === 'privacy' && (
              <div className="flex justify-end pt-3 border-t border-[#E7E8F1]">
                <button
                  type="button"
                  onClick={() => setActiveModal(null)}
                  className="px-4 py-2 bg-[#6338E8] hover:bg-[#5228D3] text-white text-xs font-bold rounded-xl shadow-sm cursor-pointer"
                >
                  Close
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
