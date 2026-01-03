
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
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  FindEmergencyServicesOutput,
  findEmergencyServices,
} from '@/ai/flows/find-emergency-services';
import { Skeleton } from '../ui/skeleton';
import Link from 'next/link';

function ResultSkeleton() {
  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-5 w-1/2" />
        </CardContent>
      </Card>
      <Card>
        <CardHeader>
          <Skeleton className="h-6 w-3/4" />
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-5 w-1/2" />
        </CardContent>
      </Card>
    </div>
  );
}

export function EmergencyResults() {
  const searchParams = useSearchParams();
  const location = searchParams.get('location');
  const emergencyType = searchParams.get('emergencyType') || 'General';
  const { toast } = useToast();

  const [isSearching, setIsSearching] = useState(true);
  const [results, setResults] = useState<FindEmergencyServicesOutput | null>(
    null
  );
  
  useEffect(() => {
    if (location && emergencyType) {
      const decodedLocation = decodeURIComponent(location);
      const decodedEmergencyType = decodeURIComponent(emergencyType);

      const handleSearch = async () => {
        setIsSearching(true);
        setResults(null);

        try {
          const servicesResponse = await findEmergencyServices({
            userLocation: decodedLocation,
            emergencyType: decodedEmergencyType,
          });
          setResults(servicesResponse);
        } catch (e) {
          console.error(e);
          toast({
            title: 'Error Finding Help',
            description:
              'There was a problem contacting the emergency dispatch system. Please try again.',
            variant: 'destructive',
          });
        } finally {
          setIsSearching(false);
        }
      };

      handleSearch();
    }
  }, [location, emergencyType, toast]);

  return (
    <main className="min-h-screen bg-background text-foreground p-4 md:p-6">
      <div className="max-w-2xl mx-auto">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold tracking-tight">
            Help is on the way
          </h1>
          <p className="text-muted-foreground mt-1">
            For: <strong>{location && decodeURIComponent(location)}</strong>
          </p>
        </div>

        <div className="space-y-6">
          {(isSearching || !results) && <ResultSkeleton />}

          {results && (
            <div className="space-y-6 animate-in fade-in-50 duration-500">
              <Card className="border-primary/50 bg-primary/5">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <AmbulanceIcon className="h-6 w-6 text-primary" />
                    Ambulance Dispatched
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-2xl font-bold text-foreground">
                    Ambulance No: {results.ambulance.id}
                  </p>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <HospitalIcon className="h-6 w-6 text-accent-foreground" />
                    Assigned Hospital
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-xl font-bold text-foreground">
                    {results.recommended_hospital.name}
                  </p>
                </CardContent>
              </Card>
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
