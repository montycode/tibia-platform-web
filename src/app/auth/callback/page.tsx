'use client';

import { Suspense } from 'react';
import AuthCallbackInner from './callback-inner';

export default function AuthCallbackPage() {
  return (
    <Suspense fallback={<p className="text-center mt-20 text-[var(--muted)]">Authenticating...</p>}>
      <AuthCallbackInner />
    </Suspense>
  );
}
