'use client';

import React, { createContext, useContext, ReactNode } from 'react';
import { FirebaseApp } from 'firebase/app';
import { Auth } from 'firebase/auth';
import { Firestore } from 'firebase/firestore';
import { FirebaseErrorListener } from '@/components/FirebaseErrorListener';

export interface FirebaseContextType {
  firebaseApp: FirebaseApp | null;
  auth: Auth | null;
  firestore: Firestore | null;
}

const FirebaseContext = createContext<FirebaseContextType | undefined>(undefined);

export const FirebaseProvider: React.FC<{
  children: ReactNode;
  firebaseApp: FirebaseApp | null; // Allow null
  auth: Auth | null; // Allow null
  firestore: Firestore | null; // Allow null
}> = ({ children, firebaseApp, auth, firestore }) => {
  // If firebaseApp is null, it means initialization failed (e.g., missing keys).
  // We provide a context with null values so hooks don't break.
  const contextValue: FirebaseContextType = {
    firebaseApp,
    auth,
    firestore,
  };

  return (
    <FirebaseContext.Provider value={contextValue}>
      {children}
      {/* The error listener will only be active if Firebase is initialized */}
      {firebaseApp && <FirebaseErrorListener />}
    </FirebaseContext.Provider>
  );
};

export const useFirebase = (): FirebaseContextType => {
  const context = useContext(FirebaseContext);
  if (context === undefined) {
    // This should ideally not happen if FirebaseClientProvider is at the root.
    // Return a default shape to prevent crashes.
    return { firebaseApp: null, auth: null, firestore: null };
  }
  return context;
};

export const useFirebaseApp = (): FirebaseApp | null => {
  return useFirebase().firebaseApp;
};

export const useAuth = (): Auth | null => {
  return useFirebase().auth;
};

export const useFirestore = (): Firestore | null => {
  return useFirebase().firestore;
};
