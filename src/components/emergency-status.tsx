'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Card,
  CardContent,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Ambulance as AmbulanceIcon,
  Hospital as HospitalIcon,
  ArrowLeft,
  Bed,
  Phone,
  Share2,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';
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
  hospitalAddress: string;
  hospitalETA: number;
  icuBeds: number;
  bedReserved: boolean;
};

function StatusSkeleton() {
  return (
    <div className="space-y-6">
      <Card>
        <CardContent className="p-5 flex items-start gap-4">
          <Skeleton className="h-8 w-8 mt-1" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
          </div>
        </CardContent>
      </Card>
      <Card>
        <CardContent className="p-5 flex items-start gap-4">
          <Skeleton className="h-8 w-8 mt-1" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-6 w-3/4" />
            <Skeleton className="h-5 w-full" />
            <Skeleton className="h-4 w-2/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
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
  <Card className="shadow-md overflow-hidden">
    <CardContent className="p-5 flex items-start gap-4">
        <Icon className="h-8 w-8 text-primary mt-1" />
        <div className="flex-1">
            <h3 className="text-xl font-bold text-foreground mb-2">{title}</h3>
            <div className="space-y-1 text-muted-foreground whitespace-pre-line text-sm">
                {children}
            </div>
        </div>
    </CardContent>
  </Card>
);

export function EmergencyStatus() {
  const searchParams = useSearchParams();
  const incidentId = searchParams.get('incidentId');
  const firestore = useFirestore();
  const { toast } = useToast();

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
              description: `An ICU bed at ${incident.hospitalName} has been reserved.`,
              className: "bg-green-100 border-green-300 text-green-800"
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

  const handleShare = () => {
    if (navigator.share && incident) {
      navigator.share({
        title: 'Emergency Update',
        text: `Help is on the way for ${incident.location}. Ambulance ${incident.ambulanceUnit} is en route. Patient is being taken to ${incident.hospitalName}.`,
      }).catch((shareError) => console.error("Share failed:", shareError));
    } else {
      toast({
        title: "Share Not Available",
        description: "Your browser does not support the share feature."
      })
    }
  };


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
            Stay calm. Your request has been received and is being processed.
          </p>
        </div>

        <div className="space-y-4">
          {(loading || !incident) && <StatusSkeleton />}

          {incident && (
            <div className="space-y-4 animate-in fade-in-50 duration-500">
              <InfoCard title="Ambulance Dispatched" icon={AmbulanceIcon}>
                <p>Unit: <b>{incident.ambulanceUnit}</b></p>
                <p>Estimated Arrival: <b>{incident.ambulanceETA} mins</b></p>
              </InfoCard>

              <InfoCard title="Assigned Hospital" icon={HospitalIcon}>
                 <p className="font-bold text-base text-foreground">{incident.hospitalName}</p>
                 <p>{incident.hospitalAddress}</p>
                 <p>ETA from your location: <b>{incident.hospitalETA} mins</b></p>
                 <div className="flex items-center gap-2 pt-1">
                    <Bed className="h-4 w-4 text-primary" />
                    <p className="font-semibold text-primary">{incident.icuBeds} ICU beds available — <b>{incident.bedReserved ? "Bed reserved" : "Not reserved"}</b></p>
                 </div>
              </InfoCard>
               <div className="grid grid-cols-2 gap-4 pt-4">
                  <Button variant="outline" size="lg" className="h-12" asChild>
                    <a href="tel:102">
                      <Phone className="mr-2 h-5 w-5" /> Call Hospital
                    </a>
                  </Button>
                  <Button variant="outline" size="lg" className="h-12" onClick={handleShare}>
                    <Share2 className="mr-2 h-5 w-5" /> Share Status
                  </Button>
                </div>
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
