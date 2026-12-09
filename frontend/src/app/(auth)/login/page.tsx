'use client';

import React, { useState, useEffect, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { authStore } from '@/store/auth-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { issueReturnStore, fetchIssuesFromApi } from '@/store/issue-return-store';
import { User, UserRole } from '@/types/user';
import { loginSchema, validateWithZod } from '@/lib/validations';
import { API_BASE_URL } from '@/lib/constants';

function LoginFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [selectedRole, setSelectedRole] = useState<'USER' | 'ADMIN'>('USER');

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam?.toLowerCase() === 'admin') {
      setSelectedRole('ADMIN');
    } else if (roleParam?.toLowerCase() === 'user' || roleParam?.toLowerCase() === 'student') {
      setSelectedRole('USER');
    }
  }, [searchParams]);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [roleMismatchTarget, setRoleMismatchTarget] = useState<'USER' | 'ADMIN' | null>(null);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
    if (roleMismatchTarget) setRoleMismatchTarget(null);
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const fillDemoCredentials = (role: 'USER' | 'ADMIN') => {
    if (role === 'ADMIN') {
      setSelectedRole('ADMIN');
      setFormData({
        email: 'admin@resourcehub.edu',
        password: 'Admin@1234',
      });
    } else {
      setSelectedRole('USER');
      setFormData({
        email: 'alex.morgan@campus.edu',
        password: 'User@1234',
      });
    }
    setError('');
    setRoleMismatchTarget(null);
    setFieldErrors({});
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setRoleMismatchTarget(null);

    // Zod client-side validation
    const validation = validateWithZod(loginSchema, {
      email: formData.email,
      password: formData.password,
      selectedRole,
    });

    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      setError(Object.values(validation.errors)[0] || 'Please correct the validation errors.');
      return;
    }

    setFieldErrors({});

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: formData.email.trim(),
          password: formData.password,
          requiredRole: selectedRole,
        }),
      });

      const text = await res.text();
      let json: any = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }

      if (!res.ok) {
        const detail =
          Array.isArray(json?.errors) && json.errors.length > 0
            ? json.errors.join(' | ')
            : json?.message || `Sign in failed (HTTP ${res.status}).`;
        if (res.status === 403 && detail.includes('Admin tab')) {
          setRoleMismatchTarget('ADMIN');
        } else if (res.status === 403 && detail.includes('User tab')) {
          setRoleMismatchTarget('USER');
        }
        throw new Error(detail);
      }

      if (!json?.data?.token || !json?.data?.user) {
        throw new Error('Unexpected response from authentication server.');
      }

      const { token, user } = json.data;

      // Map backend role to frontend UserRole
      const mappedRole: UserRole = user.role === 'ADMIN' ? 'Admin' : 'Student';
      const frontendUser: User = {
        id: user.id || user._id,
        name: user.name,
        email: user.email,
        role: mappedRole,
        department: user.department || 'General',
        studentOrEmployeeId: user.studentOrEmployeeId || '',
        phone: user.phone || '',
        phoneNumber: user.phone || '',
        avatarUrl: user.profileImage || '',
        profileImage: user.profileImage || '',
        universityCode: user.universityCode,
        universityName: user.universityName,
        isActive: user.accountStatus !== 'SUSPENDED',
        createdAt: user.createdAt || new Date().toISOString(),
      };

      // Persist in localStorage and store
      authStore.login(frontendUser, token);
      localStorage.setItem('token', token);
      resourceStore.resetForSession(frontendUser.email);
      bookingStore.resetForSession();
      issueReturnStore.resetForSession();
      fetchResourcesFromApi();
      fetchBookingsFromApi();
      fetchIssuesFromApi();

      // Role-based redirection
      if (user.role === 'ADMIN') {
        router.push('/admin/dashboard');
      } else {
        router.push('/dashboard');
      }
    } catch (err: any) {
      setError(err.message || 'Something went wrong, please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div className="mb-6 text-center">
        <h2 className="text-xl font-bold text-slate-900">
          Sign In to ResourceHub
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          Select your portal role to continue
        </p>
      </div>

      {/* Role Selection Tabs */}
      <div className="grid grid-cols-2 gap-1.5 sm:gap-2 p-1 bg-slate-100 rounded-xl mb-5">
        <button
          type="button"
          onClick={() => {
            setSelectedRole('USER');
            setError('');
            setRoleMismatchTarget(null);
            setFieldErrors({});
          }}
          className={`py-2 px-2 sm:px-3 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer ${
            selectedRole === 'USER'
              ? 'bg-white text-[#6338E8] shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
          </svg>
          <span>Student / User</span>
        </button>

        <button
          type="button"
          onClick={() => {
            setSelectedRole('ADMIN');
            setError('');
            setRoleMismatchTarget(null);
            setFieldErrors({});
          }}
          className={`py-2 px-2 sm:px-3 text-xs sm:text-sm font-semibold rounded-lg transition-all flex items-center justify-center gap-1.5 sm:gap-2 whitespace-nowrap cursor-pointer ${
            selectedRole === 'ADMIN'
              ? 'bg-white text-amber-600 shadow-sm'
              : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
          </svg>
          <span>Admin / Staff</span>
        </button>
      </div>

      {/* Role Notice */}
      <div className={`p-3 rounded-xl text-xs mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 ${
        selectedRole === 'ADMIN'
          ? 'bg-amber-50 border border-amber-200 text-amber-800'
          : 'bg-[#6338E8]/10 border border-[#6338E8]/20 text-[#6338E8]'
      }`}>
        <div className="flex flex-wrap items-center gap-1.5 sm:gap-2 min-w-0">
          <span className="font-semibold uppercase tracking-wider text-[10px] px-1.5 py-0.5 rounded bg-white/70 shrink-0">
            {selectedRole === 'ADMIN' ? 'Admin Portal' : 'User Portal'}
          </span>
          <span className="leading-snug">
            {selectedRole === 'ADMIN'
              ? 'Equipment Approvals & Inventory'
              : 'Equipment Booking & Resources'}
          </span>
        </div>
        <button
          type="button"
          onClick={() => fillDemoCredentials(selectedRole)}
          className="text-xs font-semibold underline hover:no-underline self-start sm:self-center shrink-0 whitespace-nowrap cursor-pointer"
        >
          Fill Demo
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg space-y-2">
          <div className="flex items-start gap-2">
            <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span>{error}</span>
          </div>
          {roleMismatchTarget && (
            <button
              type="button"
              onClick={() => {
                setSelectedRole(roleMismatchTarget);
                setError('');
                setRoleMismatchTarget(null);
              }}
              className="text-xs font-bold underline text-[#6338E8] hover:text-[#5228D3] cursor-pointer pl-7"
            >
              Switch to {roleMismatchTarget === 'ADMIN' ? 'Admin / Staff' : 'Student / User'} tab
            </button>
          )}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="email">
            {selectedRole === 'ADMIN' ? 'Staff / Admin Email' : 'Student / University Email'}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            placeholder={selectedRole === 'ADMIN' ? 'admin@resourcehub.edu' : 'alex.morgan@campus.edu'}
            className={`w-full px-3.5 py-2.5 rounded-lg border text-slate-900 placeholder:text-slate-400 focus:outline-none text-sm transition ${
              fieldErrors.email
                ? 'border-red-400 focus:ring-2 focus:ring-red-400 bg-red-50/20'
                : 'border-slate-300 focus:ring-2 focus:ring-[#6338E8] focus:border-transparent'
            }`}
          />
          {fieldErrors.email && (
            <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{fieldErrors.email}</span>
            </p>
          )}
        </div>

        <div>
          <div className="flex items-center justify-between mb-1">
            <label className="block text-sm font-medium text-slate-700" htmlFor="password">
              Password
            </label>
            <Link
              href="/forgot-password"
              className="text-xs font-semibold text-[#6338E8] hover:text-[#5228D3]"
            >
              Forgot password?
            </Link>
          </div>
          <input
            id="password"
            name="password"
            type="password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            placeholder="••••••••"
            className={`w-full px-3.5 py-2.5 rounded-lg border text-slate-900 placeholder:text-slate-400 focus:outline-none text-sm transition ${
              fieldErrors.password
                ? 'border-red-400 focus:ring-2 focus:ring-red-400 bg-red-50/20'
                : 'border-slate-300 focus:ring-2 focus:ring-[#6338E8] focus:border-transparent'
            }`}
          />
          {fieldErrors.password && (
            <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{fieldErrors.password}</span>
            </p>
          )}
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-2.5 px-4 text-white font-bold rounded-xl text-xs shadow-md transition duration-150 ease-in-out cursor-pointer mt-2 disabled:opacity-60 ${
            selectedRole === 'ADMIN'
              ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20'
              : 'bg-gradient-to-r from-[#6338E8] to-[#8B5CF6] hover:from-[#5228D3] hover:to-[#7C3AED] shadow-[#6338E8]/20'
          }`}
        >
          {loading
            ? 'Signing in...'
            : `Sign In as ${selectedRole === 'ADMIN' ? 'Administrator' : 'Student'}`}
        </button>
      </form>

      <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 text-center sm:text-left">
        <span>Need a new account?</span>
        <Link
          href={`/register?role=${selectedRole.toLowerCase()}`}
          className="font-bold text-[#6338E8] hover:text-[#5228D3]"
        >
          Register as {selectedRole === 'ADMIN' ? 'Admin' : 'User'} &rarr;
        </Link>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-slate-400 text-sm">Loading sign-in portal...</div>}>
      <LoginFormContent />
    </Suspense>
  );
}
