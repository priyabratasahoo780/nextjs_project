'use client';

import React, { Suspense } from 'react';
import { PasswordResetFlow } from '@/components/auth/password-reset-flow';

export default function ForgotPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="py-12 text-center text-slate-400 text-sm">
          Loading password recovery...
        </div>
      }
    >
      <PasswordResetFlow initialStep="verify" />
    </Suspense>
  );
}
