'use client';

import React, { Suspense } from 'react';
import { PasswordResetFlow } from '@/components/auth/password-reset-flow';

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-slate-400 text-sm">
          Loading password reset...
        </div>
      }
    >
      <PasswordResetFlow initialStep="reset" />
    </Suspense>
  );
}
