'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Heart, Droplet, Flame, Brain, Baby, LocateFixed, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { BottomNav } from '@/components/bottom-nav';
import { useFirestore } from '@/firebase';
import { collection, setDoc, doc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';
import { findEmergencyServices } from '@/ai/flows/find-emergency-services';

const emergencyTypes = [
  { id: 'Accident', label: '🚑 Accident', icon: Droplet },
  { id: 'Cardiac', label: '❤️ Cardiac', icon: Heart },
  { id: 'Burn', label: '🔥 Burn', icon: Flame },
  { id: 'Stroke', label: '🧠 Stroke', icon: Brain },
  { id: 'Pregnancy', label: '🤰 Pregnancy', icon: Baby},
  { id: 'Others', label: '❔ Others', icon: HelpCircle },
];

const Header = () => (
  <header className="bg-primary text-primary-foreground py-4 px-5 text-lg font-bold text-center tracking-wide">
    SERCS — Smart Emergency Response
  </header>
);

// A simple debounce hook
function useDebounce(value: string, delay: number) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
}

export default function ReportPage() {
  const [selectedEmergency, setSelectedEmergency] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();
  const debouncedLocation = useDebounce(location, 500); // 500ms debounce delay

  const handleFindHelp = async (emergency: string, helpLocation: string) => {
    if (!emergency || !helpLocation || !firestore) {
      if (!emergency) {
        toast({ title: "Select Emergency", description: "Please select an emergency type first.", variant: "destructive" });
      }
      if (!helpLocation) {
        toast({ title: "Location Missing", description: "Please enter your location.", variant: "destructive" });
      }
      return;
    }
    setIsSubmitting(true);

    try {
      const services = await findEmergencyServices({
        userLocation: helpLocation,
        emergencyType: emergency,
      });

      const incidentsCollection = collection(firestore, 'incidents');
      const newIncidentRef = doc(incidentsCollection);

      // Retrieve user info from local storage
      const userName = localStorage.getItem('userName') || 'N/A';
      const userAge = localStorage.getItem('userAge') || 'N/A';
      const userGender = localStorage.getItem('userGender') || 'N/A';
      const userMobile = localStorage.getItem('userMobileNo') || 'N/A';

      const incidentData = {
        emergencyType: emergency,
        location: helpLocation,
        userLocationCoords: services.userResolvedLocation,
        status: 'Requested',
        createdAt: serverTimestamp(),
        ambulanceUnit: services.ambulance.id,
        ambulanceETA: services.ambulance.eta_to_user,
        ambulanceLocation: services.ambulance.location,
        hospitalName: services.recommended_hospital.name,
        hospitalAddress: services.recommended_hospital.address,
        hospitalETA: services.recommended_hospital.eta,
        hospitalLocation: services.recommended_hospital.location,
        icuBeds: services.recommended_hospital.beds_available,
        bedReserved: false,
        userName,
        userAge,
        userGender,
        userMobile,
      };

      await setDoc(newIncidentRef, incidentData).catch((serverError) => {
          const permissionError = new FirestorePermissionError({
            path: newIncidentRef.path,
            operation: 'create',
            requestResourceData: incidentData,
          });
          errorEmitter.emit('permission-error', permissionError);
      });
      
      router.push(`/status?incidentId=${newIncidentRef.id}`);

    } catch (error) {
      console.error("Error creating incident or navigating:", error);
      toast({
        title: "Submission Error",
        description: "Could not process your request. Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  const handleManualFindHelp = () => {
    handleFindHelp(selectedEmergency!, debouncedLocation);
  }

  const handleSos = () => {
    setIsSubmitting(true);
    toast({
        title: "SOS Activated",
        description: "Getting your location and dispatching help..."
    });

    navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        const currentLocation = `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
        setLocation(currentLocation);
        setSelectedEmergency('SOS');
        handleFindHelp('SOS', currentLocation);
    }, (error) => {
        console.error("Geolocation error:", error);
        toast({
            title: "Location Error",
            description: "Could not get your location for SOS. Please enable location services and try again, or enter it manually.",
            variant: "destructive"
        });
        setIsSubmitting(false);
    }, {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
    });
  }
  
  const handleUseCurrentLocation = () => {
    navigator.geolocation.getCurrentPosition((position) => {
        const { latitude, longitude } = position.coords;
        setLocation(`${latitude.toFixed(4)}, ${longitude.toFixed(4)}`);
        toast({
            title: "Location Fetched",
            description: "Your current location has been set."
        });
    }, (error) => {
        console.error("Geolocation error:", error);
        toast({
            title: "Location Error",
            description: "Could not get your location. Please enable location services or enter it manually.",
            variant: "destructive"
        });
    });
  };

  return (
    <div className="pb-24">
      <Header />
      <main className="flex-1 flex flex-col items-center w-full max-w-lg mx-auto px-4 pb-24 pt-4 space-y-8">
        <div className="w-full bg-card rounded-xl shadow p-4">
             <div className="col-span-2">
                <h3 className="text-sm font-bold text-card-foreground mb-2 flex items-center gap-1"><LocateFixed className="w-4 h-4" /> Your Location</h3>
                <Input 
                    type="text"
                    placeholder="E.g., Connaught Place, New Delhi"
                    value={location}
                    onChange={(e) => setLocation(e.target.value)}
                    className="w-full rounded-lg border-input shadow-sm"
                />
                <Button variant="link" size="sm" className="text-primary font-semibold flex items-center gap-1 px-0 -mt-1" onClick={handleUseCurrentLocation}>
                    Use Current Location
                </Button>
            </div>
        </div>
    
        <div className="flex flex-col items-center">
            <button 
                onClick={handleSos}
                disabled={isSubmitting}
                className="sos-pulse-red relative flex items-center justify-center w-52 h-52 rounded-full bg-red-600 text-white shadow-glow-red disabled:opacity-70 disabled:bg-red-400 disabled:animate-none"
            >
                <span className="text-5xl font-black">SOS</span>
            </button>
            <p className="text-xs text-muted-foreground mt-3 text-center max-w-xs">
                Press to instantly alert emergency services with your location.
            </p>
        </div>
    
        <div className="w-full space-y-3">
            <h3 className="text-lg font-bold">Or, Select Emergency Type</h3>
    
            <div className="grid grid-cols-2 gap-3">
                {emergencyTypes.map(({ id, label }) => (
                     <button
                        key={id}
                        onClick={() => setSelectedEmergency(id)}
                        className={cn(
                        "p-4 bg-card rounded-xl shadow flex items-center gap-2 font-semibold transition-colors duration-150",
                        selectedEmergency === id ? "ring-2 ring-primary text-primary" : "text-card-foreground"
                        )}
                    >
                        {label}
                    </button>
                ))}
            </div>
    
            <Button 
                className="w-full mt-4 py-3 h-auto text-base font-bold shadow"
                onClick={handleManualFindHelp}
                disabled={!selectedEmergency || !debouncedLocation || isSubmitting}
            >
                {isSubmitting ? 'Finding Help...' : 'Find Help Now'}
            </Button>
        </div>
    
    </main>
      <BottomNav />
    </div>
  );
}
