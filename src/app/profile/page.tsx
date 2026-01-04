'use client';

import { useState, useEffect } from 'react';
import { BottomNav } from "@/components/bottom-nav";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { User } from "lucide-react";

export default function ProfilePage() {
    const [userName, setUserName] = useState('User Name');

    useEffect(() => {
        const storedName = localStorage.getItem('userName');
        if (storedName) {
            setUserName(storedName);
        }
    }, []);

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
                </CardHeader>
                <CardContent className="text-center text-muted-foreground">
                    <p>This is your personal profile page.</p>
                    <p className="mt-2 text-sm">In a real application, you could manage your emergency contacts and medical history here.</p>
                </CardContent>
            </Card>
        </main>
      <BottomNav />
    </div>
    )
}
