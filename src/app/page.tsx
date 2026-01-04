'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { User, Cake, VenetianMask, Phone, ArrowRight } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';

const Header = () => (
  <header className="bg-primary text-primary-foreground py-4 px-5 text-lg font-bold text-center tracking-wide">
    Welcome to SERCS
  </header>
);

export default function WelcomePage() {
  const [userName, setUserName] = useState('');
  const [age, setAge] = useState('');
  const [gender, setGender] = useState('');
  const [mobileNo, setMobileNo] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();

  useEffect(() => {
    // Load user info from local storage on initial render
    const storedName = localStorage.getItem('userName');
    if (storedName) setUserName(storedName);
    
    const storedAge = localStorage.getItem('userAge');
    if (storedAge) setAge(storedAge);
    
    const storedGender = localStorage.getItem('userGender');
    if (storedGender) setGender(storedGender);

    const storedMobile = localStorage.getItem('userMobileNo');
    if (storedMobile) setMobileNo(storedMobile);
  }, []);

  const handleSaveAndContinue = () => {
    setIsSubmitting(true);
    // Save all details to localStorage
    localStorage.setItem('userName', userName);
    localStorage.setItem('userAge', age);
    localStorage.setItem('userGender', gender);
    localStorage.setItem('userMobileNo', mobileNo);
    
    // Navigate to the emergency reporting page
    router.push('/report');
  };

  return (
    <div className="pb-24">
      <Header />
      <main className="flex-1 flex flex-col items-center w-full max-w-md mx-auto px-4 pt-8">
        <Card className="w-full shadow-lg">
            <CardHeader>
                <CardTitle>Your Information</CardTitle>
                <CardDescription>Please provide your details. This will help us respond faster in an emergency.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
                <div>
                    <label className="text-sm font-bold text-card-foreground mb-2 flex items-center gap-2"><User className="w-4 h-4" /> Your Name</label>
                    <Input 
                        type="text"
                        placeholder="Enter your name"
                        value={userName}
                        onChange={(e) => setUserName(e.target.value)}
                        className="w-full rounded-lg border-input shadow-sm"
                    />
                </div>
                 <div>
                    <label className="text-sm font-bold text-card-foreground mb-2 flex items-center gap-2"><Cake className="w-4 h-4" /> Your Age</label>
                    <Input 
                        type="number"
                        placeholder="e.g. 25"
                        value={age}
                        onChange={(e) => setAge(e.target.value)}
                        className="w-full rounded-lg border-input shadow-sm"
                    />
                </div>
                <div>
                    <label className="text-sm font-bold text-card-foreground mb-2 flex items-center gap-2"><VenetianMask className="w-4 h-4" /> Your Gender</label>
                    <Select value={gender} onValueChange={setGender}>
                        <SelectTrigger className="w-full rounded-lg border-input shadow-sm">
                            <SelectValue placeholder="Select gender" />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Male">Male</SelectItem>
                            <SelectItem value="Female">Female</SelectItem>
                            <SelectItem value="Other">Other</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <div>
                    <label className="text-sm font-bold text-card-foreground mb-2 flex items-center gap-2"><Phone className="w-4 h-4" /> Mobile No.</label>
                    <Input 
                        type="tel"
                        placeholder="e.g. 9876543210"
                        value={mobileNo}
                        onChange={(e) => setMobileNo(e.target.value)}
                        className="w-full rounded-lg border-input shadow-sm"
                    />
                </div>

                <Button 
                    className="w-full mt-6 py-3 h-auto text-base font-bold shadow-lg"
                    onClick={handleSaveAndContinue}
                    disabled={isSubmitting || !userName || !age || !gender || !mobileNo}
                >
                    {isSubmitting ? 'Saving...' : 'Save & Continue'}
                    <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
            </CardContent>
        </Card>
      </main>
    </div>
  );
}
