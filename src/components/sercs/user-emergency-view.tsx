
'use client';

import { useState } from 'react';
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
  LocateIcon,
  Siren,
  Clock,
  MapPin,
} from 'lucide-react';
import { MapView } from './map-view';
import { useToast } from '@/hooks/use-toast';
import { FindEmergencyServicesOutput } from '@/ai/flows/find-emergency-services';
import { findEmergencyServices } from '@/ai/flows/find-emergency-services';
import { Input } from '../ui/input';
import { Skeleton } from '../ui/skeleton';

export function UserEmergencyView() {
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<FindEmergencyServicesOutput | null>(
    null
  );
  const [locationInput, setLocationInput] = useState('');
  const { toast } = useToast();

  const handleSearch = async () => {
    if (!locationInput) {
      toast({
        title: 'Location Missing',
        description: 'Please enter your location to find help.',
        variant: 'destructive',
      });
      return;
    }

    setIsSearching(true);
    setResults(null);
    try {
      const response = await findEmergencyServices({
        userLocation: locationInput,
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
    <div className="container mx-auto p-4 md:p-6 lg:p-8">
      <div className="grid lg:grid-cols-2 gap-8">
        <div className="flex flex-col gap-8">
          <Card className="w-full">
            <CardHeader className="text-center">
              <div className="mx-auto bg-primary rounded-full p-3 w-fit mb-4">
                <Siren className="h-10 w-10 text-primary-foreground" />
              </div>
              <CardTitle>Request Emergency Assistance</CardTitle>
              <CardDescription>
                Enter your location to find the nearest help.
              </CardDescription>
            </CardHeader>
            <CardContent className="flex flex-col items-center gap-4">
              <div className="flex w-full max-w-md items-center space-x-2">
                <Input
                  type="text"
                  placeholder="E.g., 'Connaught Place, New Delhi'"
                  value={locationInput}
                  onChange={(e) => setLocationInput(e.target.value)}
                  disabled={isSearching}
                  aria-label="Your Location"
                />
                <Button
                  size="lg"
                  onClick={handleSearch}
                  disabled={isSearching || !locationInput}
                  className="px-6"
                >
                  {isSearching ? (
                    'Searching...'
                  ) : (
                    <>
                      <LocateIcon className="mr-2 h-4 w-4" /> Find Help
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>

          {isSearching && (
             <div className="grid grid-cols-1 gap-6">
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
          )}


          {results && (
            <div className="grid grid-cols-1 gap-6 animate-in fade-in-50">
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
        </div>

        <div className="min-h-[300px] lg:min-h-0">
          <MapView
            userLocation={userMapLocation}
            ambulance={results?.ambulance}
            hospitals={results ? [results.hospital] : undefined}
          />
        </div>
      </div>
    </div>
  );
}
