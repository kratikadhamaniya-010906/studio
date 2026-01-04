'use client';

import { useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import Image from 'next/image';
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
  Bed,
  Phone,
  Share2,
  User,
  Map,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from './ui/skeleton';
import Link from 'next/link';
import { useDoc, useFirestore } from '@/firebase';
import { doc, updateDoc } from 'firebase/firestore';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { MapView } from './map-view';
import type { GeoLocation, Hospital as HospitalType, Ambulance as AmbulanceType } from '@/lib/types';
import { PlaceHolderImages } from '@/lib/placeholder-images';


type Incident = {
  id: string;
  emergencyType: string;
  location: string;
  userLocationCoords: GeoLocation;
  ambulanceUnit: string;
  ambulanceETA: number;
  ambulanceLocation: GeoLocation;
  hospitalName: string;
  hospitalAddress: string;
  hospitalETA: number;
  hospitalLocation: GeoLocation;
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

const NavigationMapCard = ({ eta, location }: { eta?: number; location?: string }) => {
    const mapImage = PlaceHolderImages.find(p => p.id === 'navigation-map-route') || { imageUrl: "https://picsum.photos/seed/nav-map/800/600", imageHint: "navigation map" };

    return (
        <Card className="overflow-hidden shadow-lg">
            <div className="relative h-48">
                <Image
                    src={mapImage.imageUrl}
                    alt="Navigation map"
                    fill
                    className="object-cover"
                    data-ai-hint={mapImage.imageHint}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute bottom-0 left-0 p-4 text-white">
                    <p className="text-sm">En route to</p>
                    <h4 className="text-lg font-bold">{location || 'Destination'}</h4>
                </div>
            </div>
            <CardContent className="p-4 bg-card">
                 <div className="flex justify-between items-center">
                    <div>
                        <p className="text-xs text-muted-foreground">Suggested Route</p>
                        <p className="text-2xl font-bold text-primary">{eta || '--'} min</p>
                    </div>
                     <Button variant="secondary" size="lg">Details</Button>
                </div>
            </CardContent>
        </Card>
    )
}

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

  const userLocation: GeolocationCoordinates | null = incident?.userLocationCoords ? {
    latitude: incident.userLocationCoords.lat,
    longitude: incident.userLocationCoords.lng,
    accuracy: 100, altitude: null, altitudeAccuracy: null, heading: null, speed: null,
  } : null;

  const ambulance: AmbulanceType | undefined = incident?.ambulanceLocation ? {
    id: incident.ambulanceUnit,
    location: { lat: incident.ambulanceLocation.lat, lng: incident.ambulanceLocation.lng },
    eta: incident.ambulanceETA,
  } : undefined;

  const hospital: HospitalType | undefined = incident?.hospitalLocation ? {
    id: incident.hospitalName,
    name: incident.hospitalName,
    address: incident.hospitalAddress,
    location: { lat: incident.hospitalLocation.lat, lng: incident.hospitalLocation.lng },
    distance: 0, // Not available
    eta: incident.hospitalETA,
    specialties: [], // Not available
    icuBeds: incident.icuBeds,
  } : undefined;

  return (
    <main className="min-h-screen bg-background text-foreground pb-24">
       <div className="text-center py-6 px-4 bg-primary/10">
          <h1 className="text-2xl font-bold tracking-tight text-primary">
            Help is on the way
          </h1>
          <p className="text-muted-foreground mt-1 max-w-2xl mx-auto">
            Stay calm. Your request for <span className="font-semibold text-primary">{incident?.location || "your location"}</span> has been received.
          </p>
        </div>

      <div className="p-4 md:p-6 max-w-2xl mx-auto">
        <div className="space-y-4">
          {(loading || !incident) && <StatusSkeleton />}

          {incident && (
            <div className="space-y-4 animate-in fade-in-50 duration-500">
                
              <NavigationMapCard eta={incident.hospitalETA} location={incident.hospitalName} />

              <InfoCard title="Ambulance Dispatched" icon={AmbulanceIcon}>
                <p>Unit: <b>{incident.ambulanceUnit}</b></p>
                <p>Estimated Arrival: <b>{incident.ambulanceETA} mins</b></p>
              </InfoCard>

              <InfoCard title="Assigned Hospital" icon={HospitalIcon}>
                <p className="font-bold text-base text-foreground">{incident.hospitalName}</p>
                <p>{incident.hospitalAddress}</p>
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
