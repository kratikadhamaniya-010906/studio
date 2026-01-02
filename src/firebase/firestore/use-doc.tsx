'use client';
import { useState, useEffect } from 'react';
import {
  doc,
  onSnapshot,
  DocumentData,
  FirestoreError,
} from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export const useDoc = <T,>(path: string) => {
  const firestore = useFirestore();
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!firestore || !path) {
        // If there's no firestore or path, we can't fetch.
        // Set loading to false and return.
        setLoading(false);
        return;
    };

    setLoading(true);
    const docRef = doc(firestore, path);

    const unsubscribe = onSnapshot(
      docRef,
      (docSnapshot) => {
        if (docSnapshot.exists()) {
          const docData = {
            id: docSnapshot.id,
            ...docSnapshot.data(),
          } as T;
          setData(docData);
        } else {
          // Document does not exist
          setData(null);
        }
        setLoading(false);
      },
      (err: FirestoreError) => {
        console.error(`Error fetching document from ${path}:`, err);
        const permissionError = new FirestorePermissionError({
          path: path,
          operation: 'get',
        });
        errorEmitter.emit('permission-error', permissionError);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [firestore, path]);

  return { data, loading, error };
};
