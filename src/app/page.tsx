
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Phone } from 'lucide-react';
import Link from 'next/link';

export default function WelcomePage() {
  return (
    <div className="relative min-h-screen w-full flex flex-col items-center justify-center bg-background text-foreground p-4">
      <div className="absolute top-4 right-4 z-20 space-x-2">
        <Button asChild variant="outline">
            <Link href="/login">Login</Link>
        </Button>
        <Button asChild>
            <Link href="/signup">Sign Up</Link>
        </Button>
      </div>
      
      <main className="relative z-20 flex flex-col items-center justify-end h-screen p-4 sm:justify-center">
        <Card className="w-full max-w-md shadow-2xl text-center bg-card/95 backdrop-blur-sm animate-in fade-in-0 slide-in-from-bottom-10 duration-500">
          <CardHeader className="p-6 sm:p-8">
            <CardTitle className="text-4xl font-bold tracking-tight">Welcome to SERCS</CardTitle>
            <CardDescription className="text-xl text-muted-foreground mt-2">
              Smart Emergency Response
            </CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-4 px-6 pb-6 sm:px-8 sm:pb-8">
            <Button asChild size="lg" className="h-14 text-lg w-full">
              <Link href="/find-help">
                Get Started <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </Button>
            <Button asChild variant="outline" size="lg" className="h-14 text-lg w-full">
              <a href="tel:112">
                <Phone className="mr-2 h-5 w-5" /> Emergency Call (112)
              </a>
            </Button>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
