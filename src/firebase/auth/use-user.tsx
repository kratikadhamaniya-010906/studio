'use client';

import { useEffect, useState } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { doc, onSnapshot, DocumentData } from 'firebase/firestore';
import { useAuth, useFirestore } from '@/firebase/provider';

export interface AppUser extends User {
  role?: string;
  // you can add any custom claims or profile fields here
}

export const useUser = () => {
  const auth = useAuth();
  const firestore = useFirestore();
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!auth || !firestore) {
      // Firebase might not be initialized yet
      return;
    }

    const unsubscribeAuth = onAuthStateChanged(
      auth,
      (firebaseUser) => {
        if (firebaseUser) {
          const userDocRef = doc(firestore, 'users', firebaseUser.uid);
          
          const unsubscribeFirestore = onSnapshot(
            userDocRef,
            (docSnap) => {
              if (docSnap.exists()) {
                const profileData = docSnap.data();
                const appUser: AppUser = {
                  ...firebaseUser,
                  ...profileData,
                };
                setUser(appUser);
              } else {
                // User is authenticated, but no profile document exists yet.
                // This can happen briefly during signup.
                // We'll provide the basic user object and wait for the profile to be created.
                setUser(firebaseUser as AppUser);
              }
              setLoading(false);
            },
            (firestoreError) => {
              console.error("Error fetching user profile:", firestoreError);
              setError(firestoreError);
              setLoading(false);
            }
          );

          // Return cleanup function for firestore subscription
          return () => unsubscribeFirestore();
        } else {
          // User is signed out
          setUser(null);
          setLoading(false);
        }
      },
      (authError) => {
        console.error("Auth state change error:", authError);
        setError(authError);
        setLoading(false);
      }
    );

    // Return cleanup function for auth subscription
    return () => unsubscribeAuth();
  }, [auth, firestore]);

  return { user, loading, error };
};
