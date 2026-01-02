
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Phone } from 'lucide-react';
import Link from 'next/link';
import Image from 'next/image';

export default function WelcomePage() {
  return (
    <div className="relative min-h-screen w-full">
      <Image
        src="https://images.unsplash.com/photo-1588286840433-f5ea39374313?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3NDE5ODJ8MHwxfHNlYXJjaHwxfHxEZWxoaSUyMG1hcHxlbnwwfHx8fDE3MjE0MDYzODV8MA&ixlib=rb-4.1.0&q=80&w=1080"
        alt="Map background"
        fill
        className="object-cover object-center z-0"
        data-ai-hint="Delhi map"
      />
       <div className="absolute inset-0 bg-black/40 z-10" />

       <div className="absolute top-4 right-4 z-20">
        <Button asChild variant="secondary" className="bg-white/90 text-black hover:bg-white">
            <Link href="/admin">Admin View</Link>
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
                Get Emergency Help <ArrowRight className="ml-2 h-5 w-5" />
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
