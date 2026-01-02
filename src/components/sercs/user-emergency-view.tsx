
"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Ambulance as AmbulanceIcon, Hospital as HospitalIcon, LocateIcon, Siren } from 'lucide-react';
import { MapView } from './map-view';
import { useToast } from '@/hooks/use-toast';
import { Ambulance, Hospital, GeoLocation } from '@/lib/types';
import { findEmergencyServices, FindEmergencyServicesOutput } from '@/ai/flows/find-emergency-services';
import { Input } from '../ui/input';

export function UserEmergencyView() {
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<FindEmergencyServicesOutput | null>(null);
  const [locationInput, setLocationInput] = useState('');
  const { toast } = useToast();

  const handleSearch = async () => {
    if(!locationInput) {
        toast({
            title: "Location Missing",
            description: "Please enter your location to find help.",
            variant: "destructive",
        });
        return;
    }

    setIsSearching(true);
    setResults(null);
    try {
      const response = await findEmergencyServices({
        userLocation: locationInput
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
  
  const userMapLocation = results ? { 
    latitude: results.userResolvedLocation.lat, 
    longitude: results.userResolvedLocation.lng,
    accuracy: 100,
    altitude: null,
    altitudeAccuracy: null,
    heading: null,
    speed: null,
  } : null;


  return (
    <div className="container mx-auto p-4 md:p-8 flex flex-col items-center">
      <Card className="w-full max-w-4xl mb-8">
        <CardHeader className="text-center">
          <div className="mx-auto bg-primary rounded-full p-3 w-fit mb-4">
            <Siren className="h-10 w-10 text-primary-foreground" />
          </div>
          <CardTitle>Emergency Assistance</CardTitle>
          <CardDescription>Enter your location to find the nearest ambulance and hospital.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          <div className="flex w-full max-w-sm items-center space-x-2">
            <Input 
                type="text" 
                placeholder="E.g., 'Connaught Place, New Delhi'"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                disabled={isSearching}
            />
            <Button size="lg" onClick={handleSearch} disabled={isSearching || !locationInput} className="px-4">
              {isSearching ? 'Searching...' : <><LocateIcon className="mr-2 h-4 w-4" /> Find Help</>}
            </Button>
          </div>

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
        userLocation={userMapLocation}
        ambulance={results?.ambulance}
        hospitals={results ? [results.hospital] : undefined}
      />

    </div>
  );
}
