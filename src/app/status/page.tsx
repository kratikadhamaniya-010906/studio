'use client';

import { Suspense } from 'react';
import { EmergencyStatus } from '@/components/emergency-status';

export default function StatusPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full flex items-center justify-center"><p>Loading Status...</p></div>}>
      <EmergencyStatus />
    </Suspense>
  );
}
