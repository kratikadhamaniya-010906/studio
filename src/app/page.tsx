
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { AlertCircle, ArrowRight, LocateIcon, HeartPulse, Car, Brain } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';
import { cn } from '@/lib/utils';
import { Label } from '@/components/ui/label';

const emergencyTypes = [
  { id: 'Cardiac', label: 'Cardiac Event', icon: HeartPulse },
  { id: 'Accident', label: 'Road Accident', icon: Car },
  { id: 'Stroke', label: 'Stroke', icon: Brain },
  { id: 'General', label: 'Other/Unknown', icon: AlertCircle },
];

export default function FindHelpPage() {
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
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4">
      <div className="absolute top-4 right-4">
        <Button asChild variant="outline">
            <Link href="/admin">Admin View</Link>
        </Button>
      </div>
      
      <Card className="w-full max-w-2xl shadow-2xl">
        <form onSubmit={handleSubmit}>
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold">Request Emergency Assistance</CardTitle>
            <CardDescription className="text-lg">
              Enter your details below. Help is moments away.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
                <Label htmlFor="location" className="text-base">Step 1: What is your location?</Label>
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
                    variant="ghost"
                    size="icon"
                    disabled
                    aria-label="Use current location"
                >
                    <LocateIcon className="h-6 w-6" />
                </Button>
                </div>
            </div>
            
            <div className="space-y-3">
                <Label className="text-base">Step 2: What is the nature of the emergency?</Label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {emergencyTypes.map(({id, label, icon: Icon}) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => setSelectedEmergency(id)}
                        disabled={isSubmitting}
                        className={cn(
                            "flex flex-col items-center justify-center gap-2 p-4 rounded-lg border-2 transition-all",
                            selectedEmergency === id
                            ? 'border-primary bg-primary/10 text-primary'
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
          <CardFooter>
            <Button
                type="submit"
                size="lg"
                disabled={isSubmitting || !locationInput}
                className="w-full h-14 text-lg"
              >
                {isSubmitting ? (
                  'Searching for Help...'
                ) : (
                  <>
                    Find Help Now <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
          </CardFooter>
        </form>
      </Card>
    </main>
  );
}
