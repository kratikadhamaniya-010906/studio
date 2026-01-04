'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Home, Map, History, User, HeartPulse } from 'lucide-react';
import { cn } from '@/lib/utils';

const navItems = [
  { href: '/report', label: 'Home', icon: Home },
  { href: '/first-aid', label: 'First Aid', icon: HeartPulse },
  { href: '/history', label: 'History', icon: History },
  { href: '/profile', label: 'Profile', icon: User },
];

export function BottomNav() {
  const pathname = usePathname();

  // Special handling for the root path to also highlight "Home"
  const isHomeActive = pathname === '/report' || pathname === '/';

  return (
    <div className="fixed bottom-0 left-0 right-0 bg-card border-t flex justify-around py-2.5">
      {navItems.map(({ href, label, icon: Icon }) => (
        <Link href={href} key={label} className={cn(
          "text-center text-sm flex flex-col items-center gap-1",
          (href === '/report' && isHomeActive) || pathname === href ? "text-primary font-bold" : "text-muted-foreground"
        )}>
          <Icon className="h-6 w-6" />
          {label}
        </Link>
      ))}
    </div>
  );
}
