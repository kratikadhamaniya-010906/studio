
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, ArrowRight, LocateIcon, HeartPulse, Car, Brain, Phone, Baby, Flame } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';
import { FirstAidHelper } from '@/components/sercs/first-aid-helper';

const emergencyTypes = [
  { id: 'Cardiac', label: 'Cardiac Event', icon: HeartPulse },
  { id: 'Accident', label: 'Road Accident', icon: Car },
  { id: 'Stroke', label: 'Stroke', icon: Brain },
  { id: 'Pregnancy', label: 'Pregnancy', icon: Baby },
  { id: 'Burn', label: 'Burn Injury', icon: Flame },
  { id: 'General', label: 'Other', icon: AlertCircle },
];


export default function WelcomePage() {
  const [locationInput, setLocationInput] = useState('');
  const [selectedEmergency, setSelectedEmergency] = useState('Cardiac');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!locationInput) {
      toast({
        title: 'Location Missing',
        description: 'Please enter your location to find help.',
        variant: 'destructive',
      });
      return;
    }
    setIsSubmitting(true);
    const encodedLocation = encodeURIComponent(locationInput);
    const encodedEmergency = encodeURIComponent(selectedEmergency);
    router.push(`/results?location=${encodedLocation}&emergencyType=${encodedEmergency}`);
  };

  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4 space-y-8">
       <div className="absolute top-4 right-4 z-20 space-x-2">
        <Button asChild variant="outline">
              <a href="tel:112">
                <Phone className="mr-2 h-5 w-5" /> Emergency Call (112)
              </a>
        </Button>
      </div>
      <Card className="w-full max-w-lg shadow-2xl animate-in fade-in-0 zoom-in-95 duration-300">
        <form onSubmit={handleSubmit}>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold">Request Assistance</CardTitle>
            <CardDescription className="text-lg">
              Help is moments away.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-8 px-4 sm:px-6">
            <div className="space-y-3">
                <Label htmlFor="location" className="text-base font-semibold">Step 1: What is your location?</Label>
                <div className="flex w-full items-center space-x-2">
                <Input
                    id="location"
                    type="text"
                    placeholder="E.g., 'Connaught Place, New Delhi'"
                    value={locationInput}
                    onChange={(e) => setLocationInput(e.target.value)}
                    disabled={isSubmitting}
                    aria-label="Your Location"
                    required
                    className="h-12 text-base"
                />
                <Button
                    type="button"
                    variant="outline"
                    size="icon"
                    className="h-12 w-12 shrink-0"
                    disabled
                    aria-label="Use current location"
                >
                    <LocateIcon className="h-6 w-6" />
                </Button>
                </div>
            </div>
            
            <div className="space-y-4">
                <Label className="text-base font-semibold">Step 2: What is the nature of the emergency?</Label>
                <div className="grid grid-cols-3 gap-3 sm:gap-4">
                {emergencyTypes.map(({id, label, icon: Icon}) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedEmergency(id)}
                        disabled={isSubmitting}
                        className={cn(
                            "flex flex-col items-center justify-center gap-2 p-3 sm:p-4 rounded-lg border-2 transition-all aspect-square",
                            selectedEmergency === id
                            ? 'border-primary bg-primary/10 text-primary shadow-md'
                            : 'border-border hover:border-primary/50 hover:bg-accent/50'
                        )}
                    >
                        <Icon className="h-8 w-8" />
                        <span className="text-sm font-medium text-center">{label}</span>
                    </button>
                ))}
                </div>
            </div>

          </CardContent>
          <CardFooter className="p-4 sm:p-6">
            <Button
                type="submit"
                size="lg"
                disabled={isSubmitting || !locationInput}
                className="w-full h-14 text-lg font-bold"
              >
                {isSubmitting ? (
                  'Searching...'
                ) : (
                  <>
                    Find Help Now <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
          </CardFooter>
        </form>
      </Card>
      <FirstAidHelper />
    </main>
  );
}
