'use client';

import { initializeFirebase } from './index';
import { FirebaseProvider, FirebaseContextType } from './provider';
import React, { useState, useEffect } from 'react';

export function FirebaseClientProvider({ children }: { children: React.ReactNode }) {
  const [firebase, setFirebase] = useState<FirebaseContextType | null>(null);

  useEffect(() => {
    const app = initializeFirebase();
    setFirebase(app);
  }, []);

  if (!firebase) {
    // You can render a loading state here if needed
    return null; 
  }

  return (
    <FirebaseProvider {...firebase}>
      {children}
    </FirebaseProvider>
  );
}
