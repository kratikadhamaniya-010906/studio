'use client';
import { useUser } from '@/firebase/auth/use-user';
import { useRouter } from 'next/navigation';
import { useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { logOut } from '@/lib/auth';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Skeleton } from '@/components/ui/skeleton';

export default function DashboardPage() {
  const { user, loading, error } = useUser();
  const router = useRouter();

  useEffect(() => {
    if (!loading && !user) {
      router.push('/login');
    }
  }, [user, loading, router]);

  const handleLogout = async () => {
    await logOut();
    router.push('/login');
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <div className="w-full max-w-md space-y-4">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-24 w-full" />
        </div>
      </div>
    );
  }

  if (error) {
    // This case should ideally not happen if redirection works
    return <div className="flex min-h-screen items-center justify-center"><p>An error occurred: {error.message}</p></div>;
  }
  
  if (!user) {
    // This is a fallback while redirecting
    return <div className="flex min-h-screen items-center justify-center"><p>Redirecting to login...</p></div>;
  }

  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader>
          <CardTitle>Dashboard</CardTitle>
          <CardDescription>Welcome, {user.displayName || user.email}!</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <p>You are logged in as a <span className="font-semibold capitalize">{user.role}</span>.</p>
          <p>Your UID is: {user.uid}</p>
          
          <Button onClick={handleLogout} className="w-full">
            Log Out
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
