"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Ambulance as AmbulanceIcon, Hospital as HospitalIcon, LocateIcon, Siren } from 'lucide-react';
import { MapView } from './map-view';
import { useToast } from '@/hooks/use-toast';
import { Ambulance, Hospital } from '@/lib/types';
import { findEmergencyServices } from '@/ai/flows/find-emergency-services';

export function UserEmergencyView() {
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<{ambulance: Ambulance, hospital: Hospital} | null>(null);
  const [userLocation, setUserLocation] = useState<GeolocationCoordinates | null>(null);
  const { toast } = useToast();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          setUserLocation(position.coords);
        },
        (error) => {
          console.error("Error getting user location: ", error);
          toast({
            title: "Location Error",
            description: "Could not get your location. Please enable location services.",
            variant: "destructive",
          })
        }
      );
    } else {
       toast({
            title: "Location Error",
            description: "Geolocation is not supported by this browser.",
            variant: "destructive",
        })
    }
  }, [toast]);

  const handleSearch = async () => {
    if(!userLocation) {
        toast({
            title: "Location Missing",
            description: "We need your location to find help. Please enable location services.",
            variant: "destructive",
        });
        return;
    }

    setIsSearching(true);
    setResults(null);
    try {
      const response = await findEmergencyServices({
        userLocation: `${userLocation.latitude},${userLocation.longitude}`
      });
      setResults(response);
    } catch (e) {
      console.error(e);
      toast({
        title: 'Error Finding Help',
        description: 'There was a problem contacting the emergency services. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsSearching(false);
    }
  };
  
  return (
    <div className="container mx-auto p-4 md:p-8 flex flex-col items-center">
      <Card className="w-full max-w-4xl mb-8">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary rounded-full p-3 w-fit mb-4">
            <Siren className="h-10 w-10 text-primary-foreground" />
          </div>
          <CardTitle>Emergency Assistance</CardTitle>
          <CardDescription>Find the nearest ambulance and hospital for your emergency.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          <Button size="lg" onClick={handleSearch} disabled={isSearching || !userLocation} className="w-full max-w-xs">
            {isSearching ? 'Searching...' : <><LocateIcon className="mr-2" /> Find Help Now</>}
          </Button>

          {results && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <AmbulanceIcon className="text-primary" />
                    Nearest Ambulance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-semibold">{results.ambulance.id} ({results.ambulance.eta} mins away)</p>
                  <p className="text-muted-foreground">En route to your location.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <HospitalIcon className="text-primary" />
                    Recommended Hospital
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-semibold">{results.hospital.name}</p>
                   <p className="text-muted-foreground">A bed has been reserved.</p>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>
      
      <MapView 
        userLocation={userLocation}
        ambulance={results?.ambulance}
        hospitals={results ? [results.hospital] : undefined}
      />

    </div>
  );
}
