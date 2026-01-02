'use client';

import React, { useEffect } from 'react';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { useToast } from '@/hooks/use-toast';

function PermissionErrorCard({ error }: { error: FirestorePermissionError }) {
  const context = error.context;
  const operation = context.operation.toUpperCase();
  const path = context.path;

  return (
    <div className="w-full rounded-md bg-destructive p-4 text-destructive-foreground">
      <h3 className="text-lg font-bold">Firestore Permission Denied</h3>
      <p className="mt-2 text-sm">
        Your app tried to perform an operation that your security rules denied.
      </p>
      <div className="mt-4 space-y-2 rounded-md bg-red-900/50 p-3 font-mono text-xs">
        <p>
          <span className="font-semibold">Operation:</span> {operation}
        </p>
        <p>
          <span className="font-semibold">Path:</span> {path}
        </p>
        {context.requestResourceData && (
          <div>
            <p className="font-semibold">Request Data:</p>
            <pre className="mt-1 overflow-x-auto rounded bg-black/30 p-2">
              {JSON.stringify(context.requestResourceData, null, 2)}
            </pre>
          </div>
        )}
      </div>
      <p className="mt-4 text-sm">
        Check your Firestore Security Rules to grant access.
      </p>
    </div>
  );
}

export function FirebaseErrorListener() {
  const { toast } = useToast();

  useEffect(() => {
    const handlePermissionError = (error: FirestorePermissionError) => {
      console.error(
        'Firestore Permission Error caught by listener:',
        error.message,
        error.context
      );
      toast({
        variant: 'destructive',
        duration: 20000, // Keep the toast open longer for debugging
        title: 'Firestore Security Rule Error',
        description: <PermissionErrorCard error={error} />,
      });
    };

    const unsubscribe = errorEmitter.on('permission-error', handlePermissionError);

    return () => {
      unsubscribe();
    };
  }, [toast]);

  return null;
}
