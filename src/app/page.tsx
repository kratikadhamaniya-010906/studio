'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Heart, Droplet, Flame, Brain, Home, Map, History, User } from 'lucide-react';
import { cn } from '@/lib/utils';

const emergencyTypes = [
  { id: 'Accident', label: '🚑 Accident', icon: Droplet },
  { id: 'Cardiac', label: '❤️ Heart Attack', icon: Heart },
  { id: 'Burn', label: '🔥 Burn Injury', icon: Flame },
  { id: 'Stroke', label: '🧠 Stroke', icon: Brain },
];

const Header = () => (
  <header className="bg-primary text-primary-foreground py-4 px-5 text-lg font-bold text-center tracking-wide">
    SERCS — Smart Emergency Response
  </header>
);

const BottomNav = () => (
  <div className="fixed bottom-0 left-0 right-0 bg-card border-t flex justify-around py-2.5">
    <div className="text-center text-primary font-bold text-sm">
      <Home className="mx-auto mb-1 h-6 w-6" />
      Home
    </div>
    <div className="text-center text-muted-foreground text-sm">
      <Map className="mx-auto mb-1 h-6 w-6" />
      Map
    </div>
    <div className="text-center text-muted-foreground text-sm">
      <History className="mx-auto mb-1 h-6 w-6" />
      History
    </div>
    <div className="text-center text-muted-foreground text-sm">
      <User className="mx-auto mb-1 h-6 w-6" />
      Profile
    </div>
  </div>
);


export default function WelcomePage() {
  const [selectedEmergency, setSelectedEmergency] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  const handleFindHelp = () => {
    if (!selectedEmergency) return;
    setIsSubmitting(true);
    // For now, we'll use a default location. This can be replaced with geolocation later.
    const encodedLocation = encodeURIComponent("Central Park, New Delhi");
    const encodedEmergency = encodeURIComponent(selectedEmergency);
    router.push(`/results?location=${encodedLocation}&emergencyType=${encodedEmergency}`);
  };

  const Stat = ({ children }: { children: React.ReactNode }) => (
    <span className="text-primary font-bold">{children}</span>
  );

  return (
    <div className="pb-20">
      <Header />
      <main className="p-4">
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

        <Card className="mb-4 p-4 shadow-lg">
           <h2 className="text-base font-bold my-1.5 mb-3">Nearest Available Hospital</h2>
           <p className="font-bold">City Care Hospital</p>
           <p>Beds: <Stat>6 available</Stat></p>
           <p>ICU: <Stat>Yes</Stat></p>
           <p>ETA: 8 minutes</p>
           <Button 
            className="w-full mt-2.5 h-12 font-bold"
            onClick={handleFindHelp}
            disabled={!selectedEmergency || isSubmitting}
           >
            {isSubmitting ? 'Booking...' : 'Book & Navigate'}
           </Button>
        </Card>
        
        <Button 
            className="w-full mt-2.5 h-12 font-bold"
            onClick={handleFindHelp}
            disabled={!selectedEmergency || isSubmitting}
           >
            {isSubmitting ? 'Calling...' : 'Call Ambulance'}
        </Button>
      </main>
      <BottomNav />
    </div>
  );
}
