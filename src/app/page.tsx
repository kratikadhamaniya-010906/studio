
'use client';

import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { ArrowRight, Phone } from 'lucide-react';
import Image from 'next/image';
import Link from 'next/link';

export default function WelcomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground flex flex-col items-center justify-center p-4">
       <div className="absolute top-4 right-4">
        <Button asChild variant="outline">
            <Link href="/admin">Admin View</Link>
        </Button>
      </div>
      <Card className="w-full max-w-3xl shadow-2xl text-center overflow-hidden">
        <div className="bg-primary/10 p-8">
            <Image 
                src="https://picsum.photos/seed/sercs-hero/600/300"
                alt="Stylized medical illustration"
                width={600}
                height={300}
                data-ai-hint="medical abstract"
                className="w-full h-auto rounded-lg object-cover"
            />
        </div>
        <CardHeader>
          <CardTitle className="text-4xl font-bold">Welcome to SERCS</CardTitle>
          <CardDescription className="text-xl text-muted-foreground mt-2">
            Smart Emergency Response & Coordination System
          </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col sm:flex-row gap-4 justify-center p-6">
          <Button asChild size="lg" className="h-14 text-lg w-full sm:w-auto">
            <Link href="/find-help">
              Get Started <ArrowRight className="ml-2 h-5 w-5" />
            </Link>
          </Button>
          <Button asChild variant="outline" size="lg" className="h-14 text-lg w-full sm:w-auto">
            <a href="tel:112">
              <Phone className="mr-2 h-5 w-5" /> Emergency Call (112)
            </a>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
