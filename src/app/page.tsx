
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Siren } from "lucide-react";
import Link from "next/link";

export default function WelcomePage() {
  return (
    <main className="min-h-screen bg-background text-foreground flex items-center justify-center p-4">
       <div className="absolute top-4 right-4">
        <Button asChild variant="outline">
            <Link href="/admin">Admin View</Link>
        </Button>
      </div>
      <Card className="w-full max-w-lg text-center">
        <CardHeader>
          <div className="mx-auto bg-primary rounded-full p-3 w-fit mb-4">
              <Siren className="h-10 w-10 text-primary-foreground" />
          </div>
          <CardTitle>Welcome to SERCS</CardTitle>
          <CardDescription>Smart Emergency Response & Coordination System</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col items-center gap-6">
          <p>
            In case of an emergency, click the button below to find the nearest help quickly.
          </p>
          <Button asChild size="lg" className="w-full max-w-xs">
            <Link href="/find-help">Get Emergency Assistance</Link>
          </Button>
        </CardContent>
      </Card>
    </main>
  );
}
