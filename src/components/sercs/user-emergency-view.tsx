"use client";

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Ambulance, Hospital, LocateIcon, Siren } from 'lucide-react';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';

export function UserEmergencyView() {
  const [isSearching, setIsSearching] = useState(false);
  const [results, setResults] = useState<{ambulance: string, hospital: string} | null>(null);

  const handleSearch = () => {
    setIsSearching(true);
    // Simulate API call
    setTimeout(() => {
      setResults({
        ambulance: 'AMB-123 (5 mins away)',
        hospital: 'City General Hospital (15 mins away)',
      });
      setIsSearching(false);
    }, 2000);
  };
  
  const mapImage = PlaceHolderImages.find((img) => img.id === 'user-map');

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
          <Button size="lg" onClick={handleSearch} disabled={isSearching} className="w-full max-w-xs">
            {isSearching ? 'Searching...' : <><LocateIcon className="mr-2" /> Find Help Now</>}
          </Button>

          {results && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 w-full mt-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Ambulance className="text-primary" />
                    Nearest Ambulance
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-semibold">{results.ambulance}</p>
                  <p className="text-muted-foreground">En route to your location.</p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Hospital className="text-primary" />
                    Recommended Hospital
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-lg font-semibold">{results.hospital}</p>
                   <p className="text-muted-foreground">A bed has been reserved.</p>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>

      <div className="w-full max-w-4xl h-96 relative rounded-lg overflow-hidden">
        {mapImage && (
            <Image
                src={mapImage.imageUrl}
                alt={mapImage.description}
                data-ai-hint={mapImage.imageHint}
                fill
                style={{ objectFit: 'cover' }}
            />
        )}
        <div className="absolute inset-0 bg-black/20" />
        <div className="absolute inset-0 flex items-center justify-center">
             <div className="text-center text-white">
                <h2 className="text-2xl font-bold">Your Location</h2>
                <p>Map view will be available here.</p>
             </div>
        </div>
      </div>
    </div>
  );
}
