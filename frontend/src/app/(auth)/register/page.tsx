'use client';

import React, { useState, useEffect, useRef, Suspense } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import { authStore } from '@/store/auth-store';
import { bookingStore, fetchBookingsFromApi } from '@/store/booking-store';
import { resourceStore, fetchResourcesFromApi } from '@/store/resource-store';
import { issueReturnStore, fetchIssuesFromApi } from '@/store/issue-return-store';
import { User, UserRole } from '@/types/user';
import { registerSchema, validateWithZod } from '@/lib/validations';
import { API_BASE_URL } from '@/lib/constants';

function RegisterFormContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [selectedRole, setSelectedRole] = useState<'USER' | 'ADMIN'>('USER');
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    department: '',
    studentOrEmployeeId: '',
    universityName: '',
    universityCode: '',
    adminKey: '',
    password: '',
    confirmPassword: '',
  });
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const [uniVerifiedName, setUniVerifiedName] = useState<string>('');
  const [uniLookupWarning, setUniLookupWarning] = useState<string>('');
  const [verifyingUni, setVerifyingUni] = useState(false);
  const latestUniCodeRef = useRef<string>('');

  const [createdAdminInfo, setCreatedAdminInfo] = useState<{
    code: string;
    name: string;
    token: string;
    user: any;
  } | null>(null);
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    const roleParam = searchParams.get('role');
    if (roleParam?.toLowerCase() === 'admin') {
      setSelectedRole('ADMIN');
    }
  }, [searchParams]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
    if (error) setError('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[name];
        return copy;
      });
    }
  };

  const validateUniCodeWithApi = async (rawCode: string) => {
    const code = rawCode.toUpperCase().trim();
    latestUniCodeRef.current = code;
    setUniVerifiedName('');
    setUniLookupWarning('');

    if (code.length < 6) {
      setVerifyingUni(false);
      return;
    }

    try {
      setVerifyingUni(true);
      const res = await fetch(`${API_BASE_URL}/universities/validate/${encodeURIComponent(code)}`);
      const text = await res.text();
      let json: any = null;
      try {
        json = text ? JSON.parse(text) : null;
      } catch {
        json = null;
      }

      if (latestUniCodeRef.current !== code) return;

      if (res.ok && json?.data?.name) {
        setUniVerifiedName(json.data.name);
        setUniLookupWarning('');
      } else {
        setUniVerifiedName('');
        if (res.status === 404) {
          setUniLookupWarning(json?.message || `University code "${code}" was not found.`);
        }
      }
    } catch {
      if (latestUniCodeRef.current === code) {
        setUniVerifiedName('');
      }
    } finally {
      if (latestUniCodeRef.current === code) {
        setVerifyingUni(false);
      }
    }
  };

  const handleUniversityCodeChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const code = e.target.value.toUpperCase();
    setFormData((prev) => ({ ...prev, universityCode: code }));
    if (error) setError('');
    if (fieldErrors.universityCode) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy.universityCode;
        return copy;
      });
    }
    await validateUniCodeWithApi(code);
  };

  const handleFillDemoKey = () => {
    setFormData((prev) => ({
      ...prev,
      adminKey: 'RHB_ADMIN_2026',
    }));
    if (fieldErrors.adminKey) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy.adminKey;
        return copy;
      });
    }
  };

  const handleFillDemoUni = async () => {
    const demoCode = 'UNI-SWARNIM-2026';
    setFormData((prev) => ({
      ...prev,
      universityCode: demoCode,
    }));
    setError('');
    if (fieldErrors.universityCode) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy.universityCode;
        return copy;
      });
    }
    await validateUniCodeWithApi(demoCode);
  };

  const handleCopyCode = () => {
    if (createdAdminInfo?.code) {
      navigator.clipboard.writeText(createdAdminInfo.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    }
  };

  const handleAdminContinue = () => {
    if (createdAdminInfo) {
      router.push('/admin/dashboard');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    // Zod client-side validation
    const validation = validateWithZod(registerSchema, {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      confirmPassword: formData.confirmPassword,
      selectedRole,
      department: formData.department,
      studentOrEmployeeId: formData.studentOrEmployeeId,
      universityName: formData.universityName,
      universityCode: formData.universityCode,
      adminKey: formData.adminKey,
    });

    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      setError(Object.values(validation.errors)[0] || 'Please correct the validation errors.');
      return;
    }

    setFieldErrors({});

    try {
      setLoading(true);

      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name.trim(),
          email: formData.email.trim(),
          password: formData.password,
          department: formData.department.trim() || undefined,
          studentOrEmployeeId: formData.studentOrEmployeeId.trim() || undefined,
          role: selectedRole,
          adminKey: selectedRole === 'ADMIN' ? formData.adminKey.trim() : undefined,
          universityName: selectedRole === 'ADMIN' ? formData.universityName.trim() : undefined,
          universityCode: selectedRole === 'USER' ? formData.universityCode.trim().toUpperCase() : undefined,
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
            : json?.message || `Registration failed (HTTP ${res.status}).`;
        if (res.status === 409) {
          setFieldErrors((prev) => ({ ...prev, email: detail }));
        } else if (res.status === 403) {
          setFieldErrors((prev) => ({ ...prev, adminKey: detail }));
        } else if (res.status === 404 && selectedRole === 'USER') {
          setFieldErrors((prev) => ({ ...prev, universityCode: detail }));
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

      if (user.role === 'ADMIN') {
        setCreatedAdminInfo({
          code: user.universityCode,
          name: user.universityName,
          token,
          user,
        });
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
      {/* Admin Success Modal for University Code */}
      {createdAdminInfo && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/60 backdrop-blur-xs p-4">
          <div className="bg-white rounded-2xl max-w-md w-full p-6 shadow-2xl border border-slate-100 text-center animate-in fade-in zoom-in-95">
            <div className="w-14 h-14 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-4 shadow-inner">
              <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
            </div>
            <h3 className="text-xl font-bold text-slate-900">University Registered!</h3>
            <p className="text-sm text-slate-600 mt-1">
              Your institutional campus partition has been configured successfully for{' '}
              <span className="font-semibold text-slate-900">{createdAdminInfo.name}</span>.
            </p>

            <div className="my-5 p-4 bg-amber-50 rounded-xl border border-amber-200">
              <span className="text-xs font-semibold text-amber-800 uppercase tracking-wider block mb-1">
                Your Unique University Code
              </span>
              <div className="flex items-center justify-center gap-2">
                <span className="text-2xl font-black font-mono tracking-wider text-amber-900 select-all">
                  {createdAdminInfo.code}
                </span>
                <button
                  type="button"
                  onClick={handleCopyCode}
                  className="px-3 py-1 bg-amber-600 hover:bg-amber-700 text-white text-xs font-medium rounded-md shadow-xs transition cursor-pointer"
                >
                  {copied ? 'Copied' : 'Copy'}
                </button>
              </div>
              <p className="text-[11px] text-amber-700 mt-2 flex items-center justify-center gap-1">
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>Share this code with students & staff. They must enter it during registration to view only your university&apos;s resources.</span>
              </p>
            </div>

            <button
              type="button"
              onClick={handleAdminContinue}
              className="w-full py-2.5 px-4 bg-amber-600 hover:bg-amber-700 text-white font-semibold rounded-lg text-sm shadow-md transition cursor-pointer"
            >
              Enter Admin Dashboard &rarr;
            </button>
          </div>
        </div>
      )}

      <div className="mb-6 text-center">
        <h2 className="text-xl font-bold text-slate-900">Create your account</h2>
        <p className="text-sm text-slate-500 mt-1">
          Smart Multi-Campus Equipment & Lab Management Portal
        </p>
      </div>

      {/* Role Selection Tabs */}
      <div className="grid grid-cols-2 gap-1.5 sm:gap-2 p-1 bg-slate-100 rounded-xl mb-5">
        <button
          type="button"
          onClick={() => {
            setSelectedRole('USER');
            setError('');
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
          <span>Administrator</span>
        </button>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-sm rounded-lg flex items-start gap-2">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-3.5" noValidate>
        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="name">
            Full name *
          </label>
          <input
            id="name"
            name="name"
            type="text"
            value={formData.name}
            onChange={handleChange}
            placeholder={selectedRole === 'ADMIN' ? 'Dr. Sarah Connor' : 'Alex Morgan'}
            className={`w-full px-3.5 py-2 rounded-lg border text-slate-900 placeholder:text-slate-400 focus:outline-none text-sm transition ${
              fieldErrors.name
                ? 'border-red-400 focus:ring-2 focus:ring-red-400 bg-red-50/20'
                : 'border-slate-300 focus:ring-2 focus:ring-[#6338E8] focus:border-transparent'
            }`}
          />
          {fieldErrors.name && (
            <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
              <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              <span>{fieldErrors.name}</span>
            </p>
          )}
        </div>

        <div>
          <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="email">
            {selectedRole === 'ADMIN' ? 'Official Staff Email *' : 'University / Student Email *'}
          </label>
          <input
            id="email"
            name="email"
            type="email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            placeholder={selectedRole === 'ADMIN' ? 'staff@resourcehub.edu' : 'student@campus.edu'}
            className={`w-full px-3.5 py-2 rounded-lg border text-slate-900 placeholder:text-slate-400 focus:outline-none text-sm transition ${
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

        {/* MULTI-TENANCY: Admin specifies University Name */}
        {selectedRole === 'ADMIN' && (
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="universityName">
              University / College Name *
            </label>
            <input
              id="universityName"
              name="universityName"
              type="text"
              value={formData.universityName}
              onChange={handleChange}
              placeholder="e.g. Swarnim Startup University or IIT Gandhinagar"
              className={`w-full px-3.5 py-2 rounded-lg border text-slate-900 placeholder:text-slate-400 focus:outline-none text-sm transition ${
                fieldErrors.universityName
                  ? 'border-red-400 focus:ring-2 focus:ring-red-400 bg-red-50/20'
                  : 'border-slate-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent'
              }`}
            />
            {fieldErrors.universityName ? (
              <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{fieldErrors.universityName}</span>
              </p>
            ) : (
              <p className="text-[11px] text-slate-500 mt-1">
                Your unique University Code will be generated automatically upon registration.
              </p>
            )}
          </div>
        )}

        {/* MULTI-TENANCY: Student enters University Code from Admin */}
        {selectedRole === 'USER' && (
          <div>
            <div className="flex items-center justify-between mb-1">
              <label className="block text-sm font-medium text-slate-700" htmlFor="universityCode">
                University Campus Code *
              </label>
              <button
                type="button"
                onClick={handleFillDemoUni}
                className="text-[11px] text-[#6338E8] underline font-semibold hover:text-[#5228D3] cursor-pointer"
              >
                Use Demo Code (UNI-SWARNIM-2026)
              </button>
            </div>
            <div className="relative">
              <input
                id="universityCode"
                name="universityCode"
                type="text"
                value={formData.universityCode}
                onChange={handleUniversityCodeChange}
                placeholder="e.g. UNI-SWARNIM-2026"
                className={`w-full uppercase font-mono px-3.5 py-2 rounded-lg border text-slate-900 placeholder:text-slate-400 focus:outline-none text-sm transition ${
                  fieldErrors.universityCode
                    ? 'border-red-400 focus:ring-2 focus:ring-red-400 bg-red-50/20'
                    : 'border-slate-300 focus:ring-2 focus:ring-[#6338E8] focus:border-transparent'
                }`}
              />
              {verifyingUni && (
                <span className="absolute right-3 top-2.5 text-xs text-slate-400 animate-pulse">
                  Checking...
                </span>
              )}
            </div>
            {fieldErrors.universityCode ? (
              <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{fieldErrors.universityCode}</span>
              </p>
            ) : uniVerifiedName ? (
              <div className="mt-1 flex items-center gap-1.5 text-xs text-emerald-700 font-medium bg-emerald-50 px-2.5 py-1.5 rounded-md border border-emerald-200">
                <svg className="w-4 h-4 text-emerald-600 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                </svg>
                <span>Connected to: <strong>{uniVerifiedName}</strong></span>
              </div>
            ) : uniLookupWarning ? (
              <p className="mt-1 text-xs text-amber-700 font-medium">{uniLookupWarning}</p>
            ) : (
              <p className="text-[11px] text-slate-500 mt-1">
                Enter the code provided by your university admin to access your campus resources.
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="department">
              Department
            </label>
            <input
              id="department"
              name="department"
              type="text"
              value={formData.department}
              onChange={handleChange}
              placeholder="Computer Science"
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6338E8] focus:border-transparent text-xs transition"
            />
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-1" htmlFor="studentOrEmployeeId">
              {selectedRole === 'ADMIN' ? 'Employee ID' : 'Student ID'}
            </label>
            <input
              id="studentOrEmployeeId"
              name="studentOrEmployeeId"
              type="text"
              value={formData.studentOrEmployeeId}
              onChange={handleChange}
              placeholder={selectedRole === 'ADMIN' ? 'EMP-4001' : 'CS-2024-8831'}
              className="w-full px-3 py-2 rounded-lg border border-slate-300 text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-[#6338E8] focus:border-transparent text-xs transition"
            />
          </div>
        </div>

        {/* Admin Secret Key Field */}
        {selectedRole === 'ADMIN' && (
          <div className="p-3 bg-amber-50/60 border border-amber-200 rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <label className="block text-xs font-semibold text-amber-900" htmlFor="adminKey">
                Admin Security Key *
              </label>
              <button
                type="button"
                onClick={handleFillDemoKey}
                className="text-[11px] text-amber-700 underline font-medium hover:text-amber-900 cursor-pointer"
              >
                Use Demo Key (RHB_ADMIN_2026)
              </button>
            </div>
            <input
              id="adminKey"
              name="adminKey"
              type="password"
              value={formData.adminKey}
              onChange={handleChange}
              placeholder="Enter institutional authorization key"
              className={`w-full px-3 py-1.5 rounded-lg border text-slate-900 placeholder:text-slate-400 focus:outline-none text-xs transition bg-white ${
                fieldErrors.adminKey
                  ? 'border-red-400 focus:ring-2 focus:ring-red-400 bg-red-50/20'
                  : 'border-amber-300 focus:ring-2 focus:ring-amber-500 focus:border-transparent'
              }`}
            />
            {fieldErrors.adminKey ? (
              <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{fieldErrors.adminKey}</span>
              </p>
            ) : (
              <p className="text-[10px] text-amber-700 mt-1">
                Required to prevent unauthorized administrator role registration.
              </p>
            )}
          </div>
        )}

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="password">
              Password *
            </label>
            <input
              id="password"
              name="password"
              type="password"
              value={formData.password}
              onChange={handleChange}
              placeholder="Min. 6 chars"
              className={`w-full px-3 py-2 rounded-lg border text-slate-900 placeholder:text-slate-400 focus:outline-none text-sm transition ${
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

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="confirmPassword">
              Confirm *
            </label>
            <input
              id="confirmPassword"
              name="confirmPassword"
              type="password"
              value={formData.confirmPassword}
              onChange={handleChange}
              placeholder="Repeat password"
              className={`w-full px-3 py-2 rounded-lg border text-slate-900 placeholder:text-slate-400 focus:outline-none text-sm transition ${
                fieldErrors.confirmPassword
                  ? 'border-red-400 focus:ring-2 focus:ring-red-400 bg-red-50/20'
                  : 'border-slate-300 focus:ring-2 focus:ring-[#6338E8] focus:border-transparent'
              }`}
            />
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-xs text-red-600 font-medium flex items-center gap-1">
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                <span>{fieldErrors.confirmPassword}</span>
              </p>
            )}
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className={`w-full py-2.5 px-4 text-white font-bold rounded-xl text-xs shadow-md transition duration-150 ease-in-out cursor-pointer mt-3 disabled:opacity-60 ${
            selectedRole === 'ADMIN'
              ? 'bg-amber-600 hover:bg-amber-700 shadow-amber-600/20'
              : 'bg-gradient-to-r from-[#6338E8] to-[#8B5CF6] hover:from-[#5228D3] hover:to-[#7C3AED] shadow-[#6338E8]/20'
          }`}
        >
          {loading
            ? 'Creating account...'
            : `Create ${selectedRole === 'ADMIN' ? 'Administrator' : 'Student'} Account`}
        </button>
      </form>

      <div className="mt-6 pt-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-600 text-center sm:text-left">
        <span>Already have an account?</span>
        <Link href={`/login?role=${selectedRole.toLowerCase()}`} className="font-bold text-[#6338E8] hover:text-[#5228D3]">
          Sign in &rarr;
        </Link>
      </div>
    </div>
  );
}

export default function RegisterPage() {
  return (
    <Suspense fallback={<div className="py-12 text-center text-slate-400 text-sm">Loading registration portal...</div>}>
      <RegisterFormContent />
    </Suspense>
  );
}
