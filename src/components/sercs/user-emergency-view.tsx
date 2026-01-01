"use client";

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Ambulance as AmbulanceIcon, Hospital as HospitalIcon, LocateIcon, Siren } from 'lucide-react';
import { MapView } from './map-view';
import { useToast } from '@/hooks/use-toast';
import { Ambulance, Hospital } from '@/lib/types';

// Mock data for hospitals in Delhi
const MOCK_HOSPITALS: Hospital[] = [
  { id: 'h1', name: 'Apollo Hospital', address: 'Sarita Vihar, New Delhi', location: { lat: 28.5376, lng: 77.2858 }, distance: 8, eta: 20, specialties: ['Cardiac', 'Trauma'], icuBeds: 15 },
  { id: 'h2', name: 'Max Hospital', address: 'Saket, New Delhi', location: { lat: 28.5244, lng: 77.2114 }, distance: 5, eta: 15, specialties: ['Stroke', 'General'], icuBeds: 10 },
  { id: 'h3', name: 'Fortis Escorts', address: 'Okhla, New Delhi', location: { lat: 28.5487, lng: 77.2758 }, distance: 7, eta: 18, specialties: ['Cardiac'], icuBeds: 25 },
  { id: 'h4', name: 'AIIMS', address: 'Ansari Nagar, New Delhi', location: { lat: 28.5667, lng: 77.2111 }, distance: 6, eta: 17, specialties: ['Trauma', 'General'], icuBeds: 40 },
];

const MOCK_AMBULANCE: Ambulance = {
  id: 'AMB-123',
  location: { lat: 28.55, lng: 77.25 },
  eta: 5,
};

export function UserEmergencyView() {
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<{ambulance: Ambulance, hospitals: Hospital[]} | null>(null);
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

  const handleSearch = () => {
    if(!userLocation) {
        toast({
            title: "Location Missing",
            description: "We need your location to find help. Please enable location services.",
            variant: "destructive",
        });
        return;
    }

    setIsSearching(true);
    // Simulate API call to find nearest ambulance and hospitals
    setTimeout(() => {
      setResults({
        ambulance: MOCK_AMBULANCE,
        hospitals: MOCK_HOSPITALS,
      });
      setIsSearching(false);
    }, 2000);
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
                  <p className="text-lg font-semibold">{results.hospitals[0].name}</p>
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
        hospitals={results?.hospitals}
      />

    </div>
  );
}
