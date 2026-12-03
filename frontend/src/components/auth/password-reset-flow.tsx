'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import { authApiService } from '@/services/auth-api-service';
import {
  forgotPasswordSchema,
  resetPasswordSchema,
  validateWithZod,
} from '@/lib/validations';

type ResetStep = 'verify' | 'reset' | 'success';

interface PasswordResetFlowProps {
  initialStep?: 'verify' | 'reset';
}

export function PasswordResetFlow({ initialStep = 'verify' }: PasswordResetFlowProps) {
  const searchParams = useSearchParams();
  const [step, setStep] = useState<ResetStep>(initialStep);
  const [email, setEmail] = useState('');
  const [universityCode, setUniversityCode] = useState('');
  const [otp, setOtp] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');

  const [issuedCode, setIssuedCode] = useState('');
  const [verifiedUniName, setVerifiedUniName] = useState('');
  const [expiresInMinutes, setExpiresInMinutes] = useState(15);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  useEffect(() => {
    const emailParam = searchParams.get('email');
    const codeParam = searchParams.get('code') || searchParams.get('otp');
    if (emailParam) setEmail(emailParam);
    if (codeParam) setOtp(codeParam);
  }, [searchParams]);

  const clearFieldError = (field: string) => {
    if (error) setError('');
    if (fieldErrors[field]) {
      setFieldErrors((prev) => {
        const copy = { ...prev };
        delete copy[field];
        return copy;
      });
    }
  };

  const handleVerifyIdentity = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validation = validateWithZod(forgotPasswordSchema, {
      email,
      universityCode,
    });
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      setError(Object.values(validation.errors)[0] || 'Please fix the highlighted fields.');
      return;
    }

    setFieldErrors({});
    try {
      setLoading(true);
      const data = await authApiService.forgotPassword({
        email: validation.data.email,
        universityCode: validation.data.universityCode.toUpperCase(),
      });
      setIssuedCode(data.verificationCode);
      setVerifiedUniName(data.universityName);
      setExpiresInMinutes(data.expiresInMinutes || 15);
      setStep('reset');
    } catch (err: any) {
      setError(err.message || 'Unable to verify your account details.');
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    const validation = validateWithZod(resetPasswordSchema, {
      email,
      otp,
      newPassword,
      confirmPassword,
    });
    if (!validation.isValid) {
      setFieldErrors(validation.errors);
      setError(Object.values(validation.errors)[0] || 'Please fix the highlighted fields.');
      return;
    }

    setFieldErrors({});
    try {
      setLoading(true);
      await authApiService.resetPassword({
        email: validation.data.email,
        otp: validation.data.otp,
        newPassword: validation.data.newPassword,
      });
      setStep('success');
    } catch (err: any) {
      setError(err.message || 'Failed to reset password.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyCode = () => {
    if (!issuedCode) return;
    navigator.clipboard.writeText(issuedCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 1800);
  };

  if (step === 'success') {
    return (
      <div className="text-center space-y-5 py-2">
        <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto">
          <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
          </svg>
        </div>
        <div>
          <h2 className="text-xl font-bold text-slate-900">Password Updated</h2>
          <p className="text-sm text-slate-500 mt-1">
            Your password for <span className="font-semibold text-slate-700">{email}</span> has been reset. You can now sign in with your new credentials.
          </p>
        </div>
        <Link
          href="/login"
          className="inline-flex w-full items-center justify-center gap-2 py-2.5 px-4 bg-gradient-to-r from-[#6338E8] to-[#8B5CF6] hover:from-[#5228D3] hover:to-[#7C3AED] text-white font-bold rounded-xl text-xs shadow-md shadow-[#6338E8]/20 transition"
        >
          <span>Continue to Sign In</span>
          <span>&rarr;</span>
        </Link>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6 text-center">
        <div className="w-11 h-11 rounded-2xl bg-[#EDE9FE] text-[#6338E8] flex items-center justify-center mx-auto mb-3">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"
            />
          </svg>
        </div>
        <h2 className="text-xl font-bold text-slate-900">
          {step === 'verify' ? 'Forgot Password' : 'Reset Your Password'}
        </h2>
        <p className="text-sm text-slate-500 mt-1">
          {step === 'verify'
            ? 'Verify your registered email and university campus code'
            : 'Enter the 6-digit verification code and choose a new password'}
        </p>
      </div>

      {error && (
        <div className="mb-4 p-3 bg-red-50 border border-red-200 text-red-600 text-xs sm:text-sm rounded-lg flex items-start gap-2">
          <svg className="w-5 h-5 flex-shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{error}</span>
        </div>
      )}

      {step === 'verify' ? (
        <form onSubmit={handleVerifyIdentity} className="space-y-4" noValidate>
          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="fp-email">
              Registered Email Address
            </label>
            <input
              id="fp-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError('email');
              }}
              placeholder="name@university.edu"
              className={`w-full px-3.5 py-2.5 rounded-lg border text-slate-900 placeholder:text-slate-400 focus:outline-none text-sm transition ${
                fieldErrors.email
                  ? 'border-red-400 focus:ring-2 focus:ring-red-400 bg-red-50/20'
                  : 'border-slate-300 focus:ring-2 focus:ring-[#6338E8] focus:border-transparent'
              }`}
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="fp-uni-code">
              University Campus Code
            </label>
            <input
              id="fp-uni-code"
              name="universityCode"
              type="text"
              value={universityCode}
              onChange={(e) => {
                setUniversityCode(e.target.value.toUpperCase());
                clearFieldError('universityCode');
              }}
              placeholder="e.g. UNI-SWARNIM-2026"
              className={`w-full px-3.5 py-2.5 rounded-lg border text-slate-900 placeholder:text-slate-400 focus:outline-none text-sm uppercase tracking-wide transition ${
                fieldErrors.universityCode
                  ? 'border-red-400 focus:ring-2 focus:ring-red-400 bg-red-50/20'
                  : 'border-slate-300 focus:ring-2 focus:ring-[#6338E8] focus:border-transparent'
              }`}
            />
            {fieldErrors.universityCode ? (
              <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.universityCode}</p>
            ) : (
              <p className="mt-1 text-[11px] text-slate-500">
                Enter the institutional code provided when your account was created.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 text-white font-bold rounded-xl text-xs shadow-md transition cursor-pointer disabled:opacity-60 bg-gradient-to-r from-[#6338E8] to-[#8B5CF6] hover:from-[#5228D3] hover:to-[#7C3AED] shadow-[#6338E8]/20"
          >
            {loading ? 'Verifying Account...' : 'Get Verification Code'}
          </button>
        </form>
      ) : (
        <form onSubmit={handleResetPassword} className="space-y-4" noValidate>
          {issuedCode && (
            <div className="p-3.5 rounded-xl bg-[#EDE9FE]/70 border border-[#DDD6FE] text-xs space-y-2">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-[#6338E8] uppercase tracking-wider text-[10px]">
                  One-Time Reset Code ({expiresInMinutes}m validity)
                </span>
                {verifiedUniName && (
                  <span className="text-[11px] font-semibold text-slate-700 truncate max-w-[160px]">
                    {verifiedUniName}
                  </span>
                )}
              </div>
              <div className="flex items-center justify-between bg-white px-3 py-2 rounded-lg border border-purple-200">
                <span className="font-mono text-base font-black tracking-[0.25em] text-[#171B35]">
                  {issuedCode}
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setOtp(issuedCode);
                      clearFieldError('otp');
                    }}
                    className="text-[11px] font-bold text-[#6338E8] hover:underline cursor-pointer"
                  >
                    Auto-fill
                  </button>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="text-[11px] font-semibold text-slate-600 hover:text-slate-900 cursor-pointer"
                  >
                    {copiedCode ? 'Copied' : 'Copy'}
                  </button>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="rp-email">
              Account Email
            </label>
            <input
              id="rp-email"
              type="email"
              value={email}
              onChange={(e) => {
                setEmail(e.target.value);
                clearFieldError('email');
              }}
              placeholder="name@university.edu"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-300 text-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-[#6338E8] focus:border-transparent"
            />
            {fieldErrors.email && (
              <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.email}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="rp-otp">
              6-Digit Verification Code
            </label>
            <input
              id="rp-otp"
              type="text"
              inputMode="numeric"
              maxLength={6}
              value={otp}
              onChange={(e) => {
                setOtp(e.target.value.replace(/\D/g, '').slice(0, 6));
                clearFieldError('otp');
              }}
              placeholder="123456"
              className={`w-full px-3.5 py-2.5 rounded-lg border font-mono tracking-[0.2em] text-slate-900 text-sm focus:outline-none transition ${
                fieldErrors.otp
                  ? 'border-red-400 focus:ring-2 focus:ring-red-400 bg-red-50/20'
                  : 'border-slate-300 focus:ring-2 focus:ring-[#6338E8] focus:border-transparent'
              }`}
            />
            {fieldErrors.otp && (
              <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.otp}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="rp-password">
              New Password
            </label>
            <input
              id="rp-password"
              type="password"
              autoComplete="new-password"
              value={newPassword}
              onChange={(e) => {
                setNewPassword(e.target.value);
                clearFieldError('newPassword');
              }}
              placeholder="Minimum 6 characters"
              className={`w-full px-3.5 py-2.5 rounded-lg border text-slate-900 text-sm focus:outline-none transition ${
                fieldErrors.newPassword
                  ? 'border-red-400 focus:ring-2 focus:ring-red-400 bg-red-50/20'
                  : 'border-slate-300 focus:ring-2 focus:ring-[#6338E8] focus:border-transparent'
              }`}
            />
            {fieldErrors.newPassword && (
              <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.newPassword}</p>
            )}
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-1" htmlFor="rp-confirm">
              Confirm New Password
            </label>
            <input
              id="rp-confirm"
              type="password"
              autoComplete="new-password"
              value={confirmPassword}
              onChange={(e) => {
                setConfirmPassword(e.target.value);
                clearFieldError('confirmPassword');
              }}
              placeholder="Re-enter new password"
              className={`w-full px-3.5 py-2.5 rounded-lg border text-slate-900 text-sm focus:outline-none transition ${
                fieldErrors.confirmPassword
                  ? 'border-red-400 focus:ring-2 focus:ring-red-400 bg-red-50/20'
                  : 'border-slate-300 focus:ring-2 focus:ring-[#6338E8] focus:border-transparent'
              }`}
            />
            {fieldErrors.confirmPassword && (
              <p className="mt-1 text-xs text-red-600 font-medium">{fieldErrors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full py-2.5 px-4 text-white font-bold rounded-xl text-xs shadow-md transition cursor-pointer disabled:opacity-60 bg-gradient-to-r from-[#6338E8] to-[#8B5CF6] hover:from-[#5228D3] hover:to-[#7C3AED] shadow-[#6338E8]/20"
          >
            {loading ? 'Updating Password...' : 'Reset Password'}
          </button>

          <button
            type="button"
            onClick={() => {
              setStep('verify');
              setError('');
              setFieldErrors({});
            }}
            className="w-full text-center text-xs font-semibold text-slate-500 hover:text-[#6338E8] transition cursor-pointer"
          >
            &larr; Request a new verification code
          </button>
        </form>
      )}

      <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs text-slate-600">
        <span>Remembered your password?</span>
        <Link href="/login" className="font-bold text-[#6338E8] hover:text-[#5228D3]">
          Back to Sign In &rarr;
        </Link>
      </div>
    </div>
  );
}
