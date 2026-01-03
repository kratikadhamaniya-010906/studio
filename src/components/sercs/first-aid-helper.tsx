
'use client';

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { HeartPulse, Lightbulb, Bot } from 'lucide-react';
import { getFirstAidSuggestion } from '@/ai/flows/get-first-aid-suggestion';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '../ui/skeleton';

export function FirstAidHelper() {
  const [description, setDescription] = useState('');
  const [suggestion, setSuggestion] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!description) {
        toast({
            title: 'Description Missing',
            description: 'Please describe the emergency to get a tip.',
            variant: 'destructive',
        });
        return;
    }
    
    setIsLoading(true);
    setSuggestion(null);

    try {
      const result = await getFirstAidSuggestion({ emergencyDescription: description });
      setSuggestion(result.suggestion);
    } catch (error) {
      console.error('Error getting first aid suggestion:', error);
      toast({
        title: 'Error Getting Suggestion',
        description: 'The AI helper could not provide a suggestion at this time. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-lg shadow-2xl animate-in fade-in-0 zoom-in-95 duration-500">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot />
          First-Aid Helper
        </CardTitle>
        <CardDescription>
          Describe an emergency to get an immediate first-aid tip.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input
            type="text"
            placeholder="E.g., 'Person is unconscious and not breathing'"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            disabled={isLoading}
            className="h-12 text-base"
          />
          <Button type="submit" disabled={isLoading || !description} className="w-full">
            {isLoading ? 'Getting Advice...' : 'Get First-Aid Tip'}
          </Button>
        </form>

        {isLoading && (
            <div className="mt-6 space-y-3">
                <Skeleton className="h-5 w-1/4" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
            </div>
        )}

        {suggestion && (
          <Alert className="mt-6 bg-green-50 border-green-200 text-green-900">
            <HeartPulse className="h-5 w-5 text-green-600" />
            <AlertTitle className="font-bold text-green-800">AI First-Aid Suggestion</AlertTitle>
            <AlertDescription className="text-base">
              {suggestion}
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
}
