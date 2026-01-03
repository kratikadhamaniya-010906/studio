'use client';

import { useState, useEffect, useCallback } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, Droplet, Flame, Brain, Home, Map, History, User, Baby, Skull } from 'lucide-react';
import { cn } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { BottomNav } from '@/components/sercs/bottom-nav';
import { useFirestore } from '@/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';
import { useToast } from '@/hooks/use-toast';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';


const emergencyTypes = [
  { id: 'Accident', label: '🚑 Accident', icon: Droplet },
  { id: 'Cardiac', label: '❤️ Cardiac', icon: Heart },
  { id: 'Burn', label: '🔥 Burn', icon: Flame },
  { id: 'Stroke', label: '🧠 Stroke', icon: Brain },
  { id: 'Pregnancy', label: '🤰 Pregnancy', icon: Baby},
  { id: 'Trauma', label: '💀 Trauma', icon: Skull },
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


export default function WelcomePage() {
  const [selectedEmergency, setSelectedEmergency] = useState<string | null>(null);
  const [location, setLocation] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const firestore = useFirestore();
  const { toast } = useToast();

  const debouncedLocation = useDebounce(location, 500); // 500ms debounce delay

  const handleFindHelp = async () => {
    if (!selectedEmergency || !debouncedLocation || !firestore) return;
    setIsSubmitting(true);

    try {
      // Save the incident to Firestore
      const incidentData = {
        emergencyType: selectedEmergency,
        location: debouncedLocation,
        status: 'Requested',
        createdAt: serverTimestamp(),
      };
      
      const incidentsCollection = collection(firestore, 'incidents');
      addDoc(incidentsCollection, incidentData).catch(async (serverError) => {
          const permissionError = new FirestorePermissionError({
            path: incidentsCollection.path,
            operation: 'create',
            requestResourceData: incidentData,
          });
          errorEmitter.emit('permission-error', permissionError);
      });
      
      const encodedLocation = encodeURIComponent(debouncedLocation);
      const encodedEmergency = encodeURIComponent(selectedEmergency);
      router.push(`/results?location=${encodedLocation}&emergencyType=${encodedEmergency}`);

    } catch (error) {
      console.error("Error saving incident or navigating:", error);
      toast({
        title: "Submission Error",
        description: "Could not save your request. Please try again.",
        variant: "destructive",
      });
      setIsSubmitting(false);
    }
  };

  return (
    <div className="pb-20">
      <Header />
      <main className="p-4">
        <Card className="mb-4 p-4 shadow-lg">
           <h2 className="text-base font-bold my-1.5 mb-3">Your Location</h2>
           <Input 
             type="text"
             placeholder="E.g., 'Connaught Place, New Delhi'"
             value={location}
             onChange={(e) => setLocation(e.target.value)}
             className="h-12 text-base"
           />
        </Card>
        
        <Card className="mb-4 p-4 shadow-lg">
          <h2 className="text-base font-bold my-1.5 mb-3">Select Emergency Type</h2>
          <div className="grid grid-cols-2 gap-2.5">
            {emergencyTypes.map(({ id, label }) => (
              <button
                key={id}
                onClick={() => setSelectedEmergency(id)}
                className={cn(
                  "bg-accent rounded-xl p-4 text-center text-sm font-semibold transition-transform duration-150 active:scale-95",
                  selectedEmergency === id && "ring-2 ring-primary"
                )}
              >
                {label}
              </button>
            ))}
          </div>
        </Card>

        <Button 
            className="w-full mt-2.5 h-12 font-bold"
            onClick={handleFindHelp}
            disabled={!selectedEmergency || !debouncedLocation || isSubmitting}
           >
            {isSubmitting ? 'Finding Help...' : 'Find Help Now'}
        </Button>
      </main>
      <BottomNav />
    </div>
  );
}
