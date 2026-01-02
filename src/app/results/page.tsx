
'use client';

import { Suspense } from 'react';
import { EmergencyResults } from '@/components/sercs/emergency-results';

export default function ResultsPage() {
  return (
    <Suspense fallback={<div className="min-h-screen w-full flex items-center justify-center"><p>Loading Results...</p></div>}>
      <EmergencyResults />
    </Suspense>
  );
}
