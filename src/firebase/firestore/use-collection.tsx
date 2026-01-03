'use client';
import { useState, useEffect } from 'react';
import {
  onSnapshot,
  query,
  collection,
  where,
  orderBy,
  limit,
  startAt,
  startAfter,
  endAt,
  endBefore,
  Query,
  DocumentData,
  FirestoreError,
  QueryConstraint,
  QueryFieldFilterConstraint,
  QueryOrderByConstraint,
  QueryLimitConstraint,
} from 'firebase/firestore';
import { useFirestore } from '@/firebase/provider';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type QueryConstraintTuple = 
  | ['where', Parameters<typeof where>[0], Parameters<typeof where>[1], Parameters<typeof where>[2]]
  | ['orderBy', Parameters<typeof orderBy>[0], Parameters<typeof orderBy>[1]?]
  | ['limit', number]
  | ['startAt', ...Parameters<typeof startAt>]
  | ['startAfter', ...Parameters<typeof startAfter>]
  | ['endAt', ...Parameters<typeof endAt>]
  | ['endBefore', ...Parameters<typeof endBefore>];


export interface UseCollectionOptions {
  queryConstraints?: QueryConstraintTuple[];
}

export const useCollection = <T,>(
  path: string,
  options?: UseCollectionOptions
) => {
  const firestore = useFirestore();
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<FirestoreError | null>(null);

  useEffect(() => {
    if (!firestore) return;

    setLoading(true);
    
    const collectionRef = collection(firestore, path);
    const constraints: QueryConstraint[] = [];

    if (options?.queryConstraints) {
      options.queryConstraints.forEach(constraint => {
        const [type, ...args] = constraint;
        switch (type) {
          case 'where':
            constraints.push(where(args[0] as string, args[1], args[2]));
            break;
          case 'orderBy':
            constraints.push(orderBy(args[0] as string, args[1]));
            break;
          case 'limit':
            constraints.push(limit(args[0] as number));
            break;
          case 'startAt':
            constraints.push(startAt(...args as [unknown]));
            break;
           case 'startAfter':
            constraints.push(startAfter(...args as [unknown]));
            break;
          case 'endAt':
            constraints.push(endAt(...args as [unknown]));
            break;
          case 'endBefore':
            constraints.push(endBefore(...args as [unknown]));
            break;
        }
      });
    }

    const q = query(collectionRef, ...constraints);

    const unsubscribe = onSnapshot(
      q,
      (querySnapshot) => {
        const documents = querySnapshot.docs.map((doc) => ({
          id: doc.id,
          ...doc.data(),
        })) as T[];
        setData(documents);
        setLoading(false);
      },
      (err: FirestoreError) => {
        console.error(`Error fetching collection from ${path}:`, err);
        const permissionError = new FirestorePermissionError({
          path: path,
          operation: 'list',
        });
        errorEmitter.emit('permission-error', permissionError);
        setError(err);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [firestore, path, JSON.stringify(options?.queryConstraints)]); // Deep compare constraints

  return { data, loading, error };
};
