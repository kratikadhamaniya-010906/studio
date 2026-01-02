'use client';

import { initializeFirebase } from './index';
import { FirebaseProvider, FirebaseContextType } from './provider';
import React, { useState, useEffect } from 'react';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { AlertCircle } from 'lucide-react';

function MissingKeyWarning() {
  return (
    <div className="fixed top-0 left-0 right-0 z-50 p-4">
        <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Configuration Error</AlertTitle>
            <AlertDescription>
                Your Firebase API Key is missing. The app will not function correctly. Please add <code className="font-mono bg-red-900/50 px-1 py-0.5 rounded">NEXT_PUBLIC_FIREBASE_API_KEY</code> to your <code className="font-mono bg-red-900/50 px-1 py-0.5 rounded">.env</code> file.
            </AlertDescription>
        </Alert>
    </div>
  );
}


export function FirebaseClientProvider({ children }: { children: React.ReactNode }) {
  const [firebase, setFirebase] = useState<FirebaseContextType | null | 'error'>(null);

  useEffect(() => {
    const services = initializeFirebase();
    if (services) {
      setFirebase(services);
    } else {
      // Set a specific state to indicate the keys are missing
      setFirebase('error');
    }
  }, []);

  // If keys are missing, show the warning and the children, but Firebase will be disabled.
  if (firebase === 'error') {
    return (
      <>
        <MissingKeyWarning />
        {children}
      </>
    )
  }

  // If Firebase is still initializing, you can render a loading state or nothing
  if (!firebase) {
    return null; 
  }

  return (
    <FirebaseProvider {...firebase}>
      {children}
    </FirebaseProvider>
  );
}