
'use client';

import { useEffect, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Ambulance as AmbulanceIcon,
  Hospital as HospitalIcon,
  Clock,
  MapPin,
  Lightbulb,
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
  const emergencyType = searchParams.get('emergencyType') || "General";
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
            emergencyType: decodeURIComponent(emergencyType),
          });
          setResults(response);
        } catch (e) {
          console.error(e);
          toast({
            title: 'Error Finding Help',
            description:
              'There was a problem contacting the emergency services AI. Please try again.',
            variant: 'destructive',
          });
        } finally {
          setIsSearching(false);
        }
      };
      handleSearch();
    }
  }, [location, emergencyType, toast]);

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
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
            <h1 className="text-3xl font-bold tracking-tight">Emergency Response</h1>
            <p className="text-muted-foreground">
                Help is on the way for your location: <strong>{location && decodeURIComponent(location)}</strong>
            </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
            <div className="lg:col-span-3">
                <div className="min-h-[400px] lg:h-full sticky top-8 rounded-xl overflow-hidden shadow-lg border">
                    <MapView
                        userLocation={userMapLocation}
                        ambulance={results ? {
                          id: results.ambulance.id,
                          location: results.ambulance.location,
                          eta: results.ambulance.eta_to_user,
                        }: undefined}
                        hospitals={results ? [{
                          id: results.recommended_hospital.id,
                          name: results.recommended_hospital.name,
                          address: results.recommended_hospital.address,
                          location: results.recommended_hospital.location,
                          icuBeds: results.recommended_hospital.beds_available,
                          eta: results.recommended_hospital.eta,
                          distance: 0, // not provided by new flow
                          specialties: [] // not provided by new flow
                        }] : undefined}
                    />
                </div>
            </div>
            <div className="lg:col-span-2 space-y-6">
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
                        <Card>
                            <CardHeader>
                                <Skeleton className="h-6 w-1/2" />
                            </CardHeader>
                            <CardContent className="space-y-3">
                                <Skeleton className="h-4 w-full" />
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
                                    Estimated Arrival: <b>{results.ambulance.eta_to_user} mins</b>
                                </span>
                                </div>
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
                                {results.recommended_hospital.name}
                                </p>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                <MapPin className="h-4 w-4" />
                                <span>{results.recommended_hospital.address}</span>
                                </div>
                                <div className="flex items-center gap-2 text-muted-foreground">
                                <Clock className="h-4 w-4" />
                                <span>ETA from your location: <b>{results.recommended_hospital.eta} mins</b></span>
                                </div>
                                <p className="text-sm text-primary font-semibold pt-2">
                                  {results.recommended_hospital.beds_available} ICU beds available. A bed has been reserved.
                                </p>
                            </CardContent>
                        </Card>
                         <Card className="bg-accent/20 border-accent/50">
                            <CardHeader>
                                <CardTitle className="flex items-center gap-3 text-accent-foreground/80">
                                  <Lightbulb className="h-5 w-5 text-accent" />
                                  AI Dispatcher Note
                                </CardTitle>
                            </CardHeader>
                            <CardContent>
                               <p className="text-sm italic text-accent-foreground/90">"{results.ai_reasoning}"</p>
                            </CardContent>
                        </Card>
                    </div>
                )}
                 <div className="text-center pt-4">
                    <Button asChild variant="outline">
                        <Link href="/">Request New Assistance</Link>
                    </Button>
                </div>
            </div>
        </div>
      </div>
    </main>
  );
}
