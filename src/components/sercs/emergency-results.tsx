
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
  ArrowLeft,
  BedDouble,
  HeartPulse,
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import {
  FindEmergencyServicesOutput,
  findEmergencyServices,
} from '@/ai/flows/find-emergency-services';
import { Skeleton } from '../ui/skeleton';
import Link from 'next/link';

const firstAidTips: { [key: string]: string } = {
    'Accident': "Apply firm, direct pressure to any bleeding wounds using a clean cloth. Do not remove any impaled objects.",
    'Cardiac': "Help them sit in a comfortable position, leaning back. If they have prescribed chest pain medication, help them take it.",
    'Burn': "Immediately run cool (not cold) water over the burn for at least 10-20 minutes. Do not apply ice, creams, or ointments.",
    'Stroke': "Gently help the person to lie down on their side, with their head slightly raised to prevent choking if they vomit.",
    'Pregnancy': "Help her lie down on her left side and try to stay as calm and still as possible. Offer comfort and reassurance.",
    'Trauma': "Do not move the person unless they are in immediate danger. Keep them still to prevent further injury, especially to the neck or spine.",
    'SOS': "If safe, check if the person is responsive and breathing. Clear their airway if necessary by tilting their head back gently."
};


function ResultSkeleton() {
  return (
    <div className="space-y-6">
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
  
  const suggestion = firstAidTips[emergencyType] || "Keep the person calm and comfortable while waiting for help.";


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
            Emergency Response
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
                <CardContent className="space-y-2">
                  <p className="text-2xl font-bold text-foreground">
                    Unit {results.ambulance.id}
                  </p>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4" />
                    <span>
                      Estimated Arrival:{' '}
                      <b className="text-lg text-foreground">
                        {results.ambulance.eta_to_user} mins
                      </b>
                    </span>
                  </div>
                </CardContent>
              </Card>

              
              <Card className="bg-green-50 border-green-200">
                <CardHeader>
                  <CardTitle className="flex items-center gap-3 text-green-800 text-base font-semibold">
                    <HeartPulse className="h-5 w-5 text-green-600" />
                    First-Aid Suggestion
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-green-900">
                    {suggestion}
                  </p>
                </CardContent>
              </Card>
              

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-3">
                    <HospitalIcon className="h-6 w-6 text-accent-foreground" />
                    Nearest Hospital
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3">
                  <p className="text-xl font-bold text-foreground">
                    {results.recommended_hospital.name}
                  </p>
                  <div className="flex items-start gap-2 text-muted-foreground">
                    <MapPin className="h-4 w-4 mt-1 shrink-0" />
                    <span>{results.recommended_hospital.address}</span>
                  </div>
                  <div className="flex items-center gap-2 text-muted-foreground">
                    <Clock className="h-4 w-4 shrink-0" />
                    <span>
                      ETA from your location:{' '}
                      <b>{results.recommended_hospital.eta} mins</b>
                    </span>
                  </div>
                  <p className="text-sm text-primary font-semibold pt-2 flex items-center gap-2">
                    <BedDouble className="h-4 w-4" />
                    <span>
                      {results.recommended_hospital.beds_available} ICU beds
                      available.
                    </span>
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
