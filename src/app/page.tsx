
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LocateIcon } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import Link from 'next/link';

export default function FindHelpPage() {
  const [locationInput, setLocationInput] = useState('');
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
    // Encode the location to make it safe for a URL
    const encodedLocation = encodeURIComponent(locationInput);
    router.push(`/results?location=${encodedLocation}`);
  };

  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
       <div className="absolute top-4 right-4">
        <Button asChild variant="outline">
            <Link href="/admin">Admin View</Link>
        </Button>
      </div>
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <CardTitle>Request Emergency Assistance</CardTitle>
          <CardDescription>
            Enter your current location to find the nearest help.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="flex flex-col items-center gap-4">
            <div className="flex w-full max-w-md items-center space-x-2">
              <Input
                type="text"
                placeholder="E.g., 'Connaught Place, New Delhi'"
                value={locationInput}
                onChange={(e) => setLocationInput(e.target.value)}
                disabled={isSubmitting}
                aria-label="Your Location"
                required
              />
              <Button
                type="submit"
                size="lg"
                disabled={isSubmitting || !locationInput}
                className="px-6"
              >
                {isSubmitting ? (
                  'Searching...'
                ) : (
                  <>
                    <LocateIcon className="mr-2 h-4 w-4" /> Find Help
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </main>
  );
}
