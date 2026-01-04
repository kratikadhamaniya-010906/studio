'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Bot, Flame, HelpCircle } from 'lucide-react';
import { BottomNav } from '@/components/bottom-nav';
import { cn } from '@/lib/utils';

const emergencyTypes = [
    { id: 'Accident', label: '🚑 Accident', tip: "Apply firm, direct pressure to any bleeding wounds using a clean cloth. Do not remove any impaled objects." },
    { id: 'Cardiac', label: '❤️ Cardiac', tip: "Help them sit in a comfortable position, leaning back. If they have prescribed chest pain medication, help them take it." },
    { id: 'Burn', label: '🔥 Burn', tip: "Immediately run cool (not cold) water over the burn for at least 10-20 minutes. Do not apply ice, creams, or ointments." },
    { id: 'Stroke', label: '🧠 Stroke', tip: "Gently help the person to lie down on their side, with their head slightly raised to prevent choking if they vomit." },
    { id: 'Pregnancy', label: '🤰 Pregnancy', tip: "Help her lie down on her left side and try to stay as calm and still as possible. Offer comfort and reassurance." },
    { id: 'Others', label: '❔ Others', tip: "If you're unsure about the emergency, focus on ensuring the person is in a safe position and can breathe. Keep them calm and provide reassurance until help arrives. Do not give them anything to eat or drink." },
];

export default function FirstAidPage() {
  const [selectedEmergency, setSelectedEmergency] = useState<(typeof emergencyTypes)[0] | null>(null);

  const handleSelectEmergency = (emergency: (typeof emergencyTypes)[0]) => {
    setSelectedEmergency(emergency);
  }

  return (
    <div className="pb-24">
        <header className="bg-primary text-primary-foreground py-4 px-5 text-lg font-bold text-center tracking-wide">
            First-Aid Guidance
        </header>

        <main className="p-4">
            <p className="text-center text-muted-foreground text-sm mb-4">
                Select an emergency to get an instant first-aid tip. This is not a substitute for professional medical advice.
            </p>

            <Card className="shadow-lg">
                <CardContent className="p-6">
                    <div className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium text-foreground mb-2">
                                Emergency Type
                            </label>
                            <div className="grid grid-cols-2 gap-3 mb-4">
                                {emergencyTypes.map((btn) => (
                                    <button
                                    type="button"
                                    key={btn.id}
                                    onClick={() => handleSelectEmergency(btn)}
                                    className={cn(`py-3 rounded-xl border shadow-sm transition font-semibold flex items-center justify-center gap-2`, 
                                        selectedEmergency?.id === btn.id
                                        ? "bg-primary text-primary-foreground border-primary"
                                        : "bg-background hover:bg-accent"
                                    )}
                                    >
                                    {btn.label}
                                    </button>
                                ))}
                            </div>
                        </div>

                    </div>

                    {selectedEmergency && (
                        <Alert className="mt-6 bg-green-50 border-green-200 text-green-900 animate-in fade-in-50">
                           <Bot className="h-5 w-5 text-green-600" />
                            <AlertTitle className="font-bold text-green-800">
                                First-Aid Guidance for {selectedEmergency.id}
                            </AlertTitle>
                            <AlertDescription className="whitespace-pre-line font-medium">
                                {selectedEmergency.tip}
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
