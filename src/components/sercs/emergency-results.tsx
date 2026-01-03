'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Ambulance as AmbulanceIcon,
  Hospital as HospitalIcon,
  ArrowLeft,
  Clock,
  Bed,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';
import Link from 'next/link';
import { useDoc, useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

type Incident = {
  id: string;
  emergencyType: string;
  location: string;
  ambulanceUnit: string;
  ambulanceETA: number;
  hospitalName: string;
  hospitalETA: number;
  icuBeds: number;
  bedReserved: boolean;
};

function ResultSkeleton() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-4 w-3/4" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-5 w-1/2" />
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-4 w-2/3" />
        </CardContent>
      </Card>
    </div>
  );
}

const InfoCard = ({
  title,
  icon: Icon,
  children,
}: {
  title: string;
  icon: React.ElementType;
  children: React.ReactNode;
}) => (
  <Card>
    <CardHeader>
      <CardTitle className="flex items-center gap-3">
        <Icon className="h-6 w-6 text-primary" />
        {title}
      </CardTitle>
    </CardHeader>
    <CardContent className="space-y-2 text-muted-foreground">
      {children}
    </CardContent>
  </Card>
);

export function EmergencyResults() {
  const searchParams = useSearchParams();
  const incidentId = searchParams.get('incidentId');
  const firestore = useFirestore();
  const { toast } = useToast();

  // Use the useDoc hook to get live updates for the incident
  const { data: incident, loading, error } = useDoc<Incident>(
    incidentId ? `incidents/${incidentId}` : ''
  );

  // Simulate a bed reservation update after a delay
  useEffect(() => {
    if (incident && !incident.bedReserved && firestore && incidentId) {
      const timer = setTimeout(() => {
        const incidentRef = doc(firestore, 'incidents', incidentId);
        const updateData = { bedReserved: true };
        updateDoc(incidentRef, updateData)
          .then(() => {
            toast({
              title: "Bed Reserved!",
              description: `An ICU bed at ${incident.hospitalName} has been reserved for you.`
            })
          })
          .catch(async (serverError) => {
             const permissionError = new FirestorePermissionError({
                path: incidentRef.path,
                operation: 'update',
                requestResourceData: updateData,
            });
            errorEmitter.emit('permission-error', permissionError);
          });
      }, 5000); // 5-second delay to simulate backend process

      return () => clearTimeout(timer);
    }
  }, [incident, firestore, incidentId, toast]);

  if (error) {
     toast({
        title: 'Error Loading Incident',
        description: 'There was a problem loading the incident details. Please try again.',
        variant: 'destructive',
      });
  }

  return (
    <main className="min-h-screen bg-background text-foreground p-4 md:p-6">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold tracking-tight">
            Help is on the way
          </h1>
          <p className="text-muted-foreground mt-1">
            Stay calm. Your request has been received.
          </p>
        </div>

        <div className="space-y-6">
          {(loading || !incident) && <ResultSkeleton />}

          {incident && (
            <div className="space-y-6 animate-in fade-in-50 duration-500">
              <InfoCard title="Ambulance Dispatched" icon={AmbulanceIcon}>
                <p className="text-xl font-bold text-foreground">
                  Unit {incident.ambulanceUnit}
                </p>
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  <span>Estimated Arrival: <b>{incident.ambulanceETA} mins</b></span>
                </div>
              </InfoCard>

              <InfoCard title="Assigned Hospital" icon={HospitalIcon}>
                 <p className="text-xl font-bold text-foreground">
                    {incident.hospitalName}
                  </p>
                   <div className="flex items-center gap-2">
                     <Clock className="h-4 w-4" />
                    <span>ETA from your location: <b>{incident.hospitalETA} mins</b></span>
                  </div>
                  <div className="flex items-center gap-2 font-semibold">
                      <Bed className="h-4 w-4" />
                      <span>{incident.icuBeds} ICU beds available</span>
                  </div>
                  {incident.bedReserved && (
                     <p className="text-green-600 font-bold pt-2">
                        ✓ Bed Reserved
                     </p>
                  )}
              </InfoCard>
            </div>
          )}

          <div className="text-center pt-4">
            <Button asChild variant="outline">
              <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                New Request
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </main>
  );
}
