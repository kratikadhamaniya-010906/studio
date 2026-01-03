'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { useToast } from '@/hooks/use-toast';
import { getFirstAidSuggestion } from '@/ai/flows/get-first-aid-suggestion';
import { Brain, Flame, Heart, Skull, Droplet, Bot } from 'lucide-react';
import { BottomNav } from '@/components/sercs/bottom-nav';
import { cn } from '@/lib/utils';

const emergencyTypes = [
    { id: 'Accident', label: '🚑 Accident', icon: Droplet },
    { id: 'Cardiac', label: '❤️ Cardiac', icon: Heart },
    { id: 'Burn', label: '🔥 Burn', icon: Flame },
    { id: 'Stroke', label: '🧠 Stroke', icon: Brain },
];

export default function FirstAidPage() {
  const [emergencyType, setEmergencyType] = useState("Accident");
  const [symptoms, setSymptoms] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState("");
  const { toast } = useToast();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!emergencyType) {
        toast({
            title: 'Emergency Type Missing',
            description: 'Please select an emergency type.',
            variant: 'destructive',
        });
        return;
    }
    
    setLoading(true);
    setResult("");

    try {
      const emergencyDescription = `${emergencyType}${symptoms ? `: ${symptoms}` : ''}`;
      const data = await getFirstAidSuggestion({ emergencyDescription });
      setResult(data.suggestion);
    } catch (err) {
      console.error(err);
      setResult("⚠️ Unable to fetch suggestions. The AI service may be down. Please try again later.");
       toast({
        title: 'Error Getting Suggestion',
        description: 'The AI helper could not provide a suggestion at this time.',
        variant: 'destructive',
      });
    }

    setLoading(false);
  };

  return (
    <div className="pb-24">
        <header className="bg-primary text-primary-foreground py-4 px-5 text-lg font-bold text-center tracking-wide">
            AI First-Aid Assistant
        </header>

        <main className="p-4">
            <p className="text-center text-muted-foreground text-sm mb-4">
                Get instant, safe guidance before medical help arrives. This is not a substitute for professional medical advice.
            </p>

            <Card className="shadow-lg">
                <CardContent className="p-6">
                    <form onSubmit={handleSubmit} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                                Emergency Type
                            </label>
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                {emergencyTypes.map((btn) => (
                                    <button
                                    type="button"
                                    key={btn.id}
                                    onClick={() => setEmergencyType(btn.id)}
                                    className={cn(`py-3 rounded-xl border shadow-sm transition font-semibold`, 
                                        emergencyType === btn.id
                                        ? "bg-primary text-primary-foreground border-primary"
                                        : "bg-background hover:bg-accent"
                                    )}
                                    >
                                    {btn.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium text-foreground mb-1">
                                Describe Symptoms (optional)
                            </label>
                            <Textarea
                                rows={3}
                                placeholder="Example: Unconscious, bleeding from the arm, difficulty breathing..."
                                value={symptoms}
                                onChange={(e) => setSymptoms(e.target.value)}
                            />
                        </div>

                        <Button
                            type="submit"
                            disabled={loading || !emergencyType}
                            className="w-full h-12 text-base font-bold"
                        >
                            {loading ? "Getting Advice..." : "Get First-Aid Advice"}
                        </Button>
                    </form>

                    {result && (
                        <Alert className="mt-6 bg-green-50 border-green-200 text-green-900">
                           <Bot className="h-5 w-5 text-green-600" />
                            <AlertTitle className="font-bold text-green-800">
                                AI First-Aid Guidance
                            </AlertTitle>
                            <AlertDescription className="whitespace-pre-line font-medium">
                                {result}
                            </AlertDescription>
                        </Alert>
                    )}
                </CardContent>
            </Card>
        </main>
        
         <a
          href="tel:108" // Standard ambulance number in India
          className="fixed bottom-24 right-6 bg-red-600 text-white px-5 py-3 rounded-full shadow-xl font-semibold hover:bg-red-700 transition flex items-center gap-2"
        >
          <Flame className="h-5 w-5" />
          Call Ambulance
        </a>

      <BottomNav />
    </div>
  );
}
