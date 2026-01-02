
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
  Clock,
  MapPin,
} from 'lucide-react';
import { MapView } from './map-view';
import { useToast } from '@/hooks/use-toast';
import { FindEmergencyServicesOutput } from '@/ai/flows/find-emergency-services';
import { findEmergencyServices } from '@/ai/flows/find-emergency-services';
import { Skeleton } from '../ui/skeleton';
import Link from 'next/link';

export function EmergencyResults() {
  const searchParams = useSearchParams();
  const location = searchParams.get('location');
  const { toast } = useToast();

  const [isSearching, setIsSearching] = useState(true);
  const [results, setResults] = useState<FindEmergencyServicesOutput | null>(
    null
  );

  useEffect(() => {
    if (location) {
      const decodedLocation = decodeURIComponent(location);
      const handleSearch = async () => {
        setIsSearching(true);
        setResults(null);
        try {
          const response = await findEmergencyServices({
            userLocation: decodedLocation,
          });
          setResults(response);
        } catch (e) {
          console.error(e);
          toast({
            title: 'Error Finding Help',
            description:
              'There was a problem contacting the emergency services. Please try again.',
            variant: 'destructive',
          });
        } finally {
          setIsSearching(false);
        }
      };
      handleSearch();
    }
  }, [location, toast]);

  const userMapLocation = results
    ? {
        latitude: results.userResolvedLocation.lat,
        longitude: results.userResolvedLocation.lng,
        accuracy: 100,
        altitude: null,
        altitudeAccuracy: null,
        heading: null,
        speed: null,
      }
    : null;

  return (
    <main className="min-h-screen bg-background text-foreground p-4 md:p-6 lg:p-8">
      <div className="max-w-6xl mx-auto grid gap-8">
        <div className="text-center">
            <h1 className="text-3xl font-bold">Emergency Services</h1>
            <p className="text-muted-foreground">
                Help is on the way. Here are the details for your location: {location && decodeURIComponent(location)}
            </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div>
                <div className="min-h-[300px] lg:min-h-[400px] sticky top-8">
                    <MapView
                        userLocation={userMapLocation}
                        ambulance={results?.ambulance}
                        hospitals={results ? [results.hospital] : undefined}
                    />
                </div>
            </div>
            <div className="space-y-6">
                {isSearching && (
                    <>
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
                    </>
                )}

                {results && (
                    <div className="space-y-6 animate-in fade-in-50">
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                <AmbulanceIcon className="h-6 w-6 text-primary" />
                                Ambulance Dispatched
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <p className="text-lg font-bold text-foreground">
                                Unit {results.ambulance.id}
                                </p>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                <Clock className="h-4 w-4" />
                                <span>
                                    Estimated Arrival: <b>{results.ambulance.eta} mins</b>
                                </span>
                                </div>
                                <p className="text-sm text-muted-foreground pt-2">
                                The nearest available unit is on its way.
                                </p>
                            </CardContent>
                        </Card>
                        <Card>
                            <CardHeader>
                                <CardTitle className="flex items-center gap-3">
                                <HospitalIcon className="h-6 w-6 text-primary" />
                                Recommended Hospital
                                </CardTitle>
                            </CardHeader>
                            <CardContent className="space-y-2">
                                <p className="text-lg font-bold text-foreground">
                                {results.hospital.name}
                                </p>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                <MapPin className="h-4 w-4" />
                                <span>{results.hospital.address}</span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                <Clock className="h-4 w-4" />
                                <span>From your location: <b>{results.hospital.distance.toFixed(1)} km, ~{results.hospital.eta} mins</b></span>
                                </div>
                                <p className="text-sm text-primary font-semibold pt-2">
                                A bed has been reserved for your arrival.
                                </p>
                            </CardContent>
                        </Card>
                    </div>
                )}
                 <div className="text-center pt-4">
                    <Button asChild variant="outline">
                        <Link href="/">Start Over</Link>
                    </Button>
                </div>
            </div>
        </div>
      </div>
    </main>
  );
}
