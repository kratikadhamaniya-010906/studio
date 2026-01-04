'use client';

import { useState, useEffect } from 'react';
import { BottomNav } from "@/components/bottom-nav";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User, Cake, VenetianMask, Phone } from "lucide-react";

export default function ProfilePage() {
    const [userName, setUserName] = useState('User Name');
    const [age, setAge] = useState('');
    const [gender, setGender] = useState('');
    const [mobileNo, setMobileNo] = useState('');


    useEffect(() => {
        const storedName = localStorage.getItem('userName');
        if (storedName) setUserName(storedName);
        
        const storedAge = localStorage.getItem('userAge');
        if (storedAge) setAge(storedAge);
        
        const storedGender = localStorage.getItem('userGender');
        if (storedGender) setGender(storedGender);

        const storedMobile = localStorage.getItem('userMobileNo');
        if (storedMobile) setMobileNo(storedMobile);
    }, []);

    const DetailItem = ({ icon: Icon, label, value }: { icon: React.ElementType, label: string, value: string | undefined }) => (
        <div className="flex items-center text-sm text-muted-foreground">
            <Icon className="w-4 h-4 mr-3" />
            <span className="font-semibold mr-2">{label}:</span>
            <span>{value || 'Not set'}</span>
        </div>
    )

    return (
    <div className="pb-24">
        <header className="bg-primary text-primary-foreground py-4 px-5 text-lg font-bold text-center tracking-wide">
            Your Profile
        </header>

        <main className="p-4 flex flex-col items-center">
            <Card className="w-full max-w-md shadow-lg">
                <CardHeader className="items-center text-center">
                    <Avatar className="h-24 w-24 mb-4">
                        <AvatarImage src={`https://picsum.photos/seed/${userName}/200`} alt={userName}/>
                        <AvatarFallback>
                            <User className="h-12 w-12" />
                        </AvatarFallback>
                    </Avatar>
                    <CardTitle className="text-2xl">{userName}</CardTitle>
                    <CardDescription>This is your personal profile page.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4 pt-2">
                    <DetailItem icon={Cake} label="Age" value={age} />
                    <DetailItem icon={VenetianMask} label="Gender" value={gender} />
                    <DetailItem icon={Phone} label="Mobile No." value={mobileNo} />
                     <p className="mt-6 text-center text-xs text-muted-foreground">
                        In a real application, you could manage your emergency contacts and medical history here.
                    </p>
                </CardContent>
            </Card>
        </main>
      <BottomNav />
    </div>
    )
}
