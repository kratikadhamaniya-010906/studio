'use client';

import { useCollection } from '@/firebase';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { ServerCrash } from 'lucide-react';
import { BottomNav } from '@/components/sercs/bottom-nav';
import { formatDistanceToNow } from 'date-fns';

type Incident = {
  id: string;
  emergencyType: string;
  location: string;
  status: string;
  createdAt: {
    seconds: number;
    nanoseconds: number;
  };
};

const Header = () => (
  <header className="bg-primary text-primary-foreground py-4 px-5 text-lg font-bold text-center tracking-wide">
    Incident History
  </header>
);

function IncidentSkeleton() {
    return (
        <div className="space-y-4">
            {[...Array(3)].map((_, i) => (
                 <Card key={i}>
                    <CardHeader>
                        <Skeleton className="h-5 w-1/3" />
                    </CardHeader>
                    <CardContent className="space-y-2">
                        <Skeleton className="h-4 w-full" />
                        <Skeleton className="h-4 w-2/3" />
                    </CardContent>
                </Card>
            ))}
        </div>
    )
}

export default function HistoryPage() {
  const { data: incidents, loading, error } = useCollection<Incident>('incidents', {
    queryConstraints: [
        // @ts-ignore
        // We need to disable this rule because the type definition for orderBy is incorrect.
        // The second argument 'desc' is valid.
        ['orderBy', 'createdAt', 'desc']
    ]
  });

  const formatDate = (timestamp: Incident['createdAt']) => {
    if (!timestamp) return 'Just now';
    const date = new Date(timestamp.seconds * 1000);
    return formatDistanceToNow(date, { addSuffix: true });
  }

  return (
    <div className="pb-20">
      <Header />
      <main className="p-4">
        {loading && <IncidentSkeleton />}

        {error && (
          <Alert variant="destructive">
            <ServerCrash className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>
              Could not load incident history. Please check your connection and try again.
            </AlertDescription>
          </Alert>
        )}
        
        {!loading && !error && incidents && (
            incidents.length > 0 ? (
                 <div className="space-y-4">
                    {incidents.map((incident) => (
                        <Card key={incident.id} className="shadow-md">
                            <CardHeader>
                                <CardTitle className="text-lg">{incident.emergencyType}</CardTitle>
                            </CardHeader>
                            <CardContent>
                                <p className="text-muted-foreground">{incident.location}</p>
                                <div className="flex justify-between items-center mt-3 text-sm">
                                    <span className="font-semibold text-primary">{incident.status}</span>
                                    <span className="text-muted-foreground">{formatDate(incident.createdAt)}</span>
                                </div>
                            </CardContent>
                        </Card>
                    ))}
                 </div>
            ) : (
                <div className="text-center text-muted-foreground mt-16">
                    <p className="text-lg">No history yet.</p>
                    <p>Your past emergency requests will appear here.</p>
                </div>
            )
        )}
      </main>
      <BottomNav />
    </div>
  );
}
