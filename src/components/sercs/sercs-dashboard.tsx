"use client";

import { useState } from 'react';
import { SidebarProvider, Sidebar, SidebarInset, SidebarContent, SidebarHeader, SidebarTrigger, SidebarMenu, SidebarMenuItem, SidebarMenuButton } from '@/components/ui/sidebar';
import { Header } from '@/components/sercs/header';
import { MapView } from '@/components/sercs/map-view';
import { IncidentsList } from '@/components/sercs/incidents-list';
import type { Incident } from '@/lib/types';
import { Globe, List, Settings } from 'lucide-react';

const mockIncidents: Incident[] = [
  {
    id: 'INC-001',
    emergencyType: 'Cardiac Arrest',
    victimLocation: '28.6139,77.2090', // Delhi
    severity: 'Critical',
    vitals: { heartRate: 75, bloodPressure: '120/80', oxygenSaturation: 98 },
    assignedHospital: null,
    ambulanceId: 'AMB-123',
    status: 'Dispatched',
  },
  {
    id: 'INC-002',
    emergencyType: 'Car Accident',
    victimLocation: '19.0760,72.8777', // Mumbai
    severity: 'Serious',
    vitals: { heartRate: 100, bloodPressure: '140/90', oxygenSaturation: 95 },
    assignedHospital: null,
    ambulanceId: 'AMB-456',
    status: 'On Scene',
  },
    {
    id: 'INC-003',
    emergencyType: 'Stroke',
    victimLocation: '12.9716,77.5946', // Bengaluru
    severity: 'Critical',
    vitals: { heartRate: 85, bloodPressure: '160/100', oxygenSaturation: 92 },
    assignedHospital: null,
    ambulanceId: 'AMB-789',
    status: 'En Route',
  },
];

export function SercsDashboard() {
  const [incidents] = useState<Incident[]>(mockIncidents);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(null);
  const [activeView, setActiveView] = useState<'map' | 'list'>('map');


  return (
    <SidebarProvider>
      <Sidebar>
          <SidebarHeader>
            <div className="flex items-center gap-2">
              <div className="bg-primary p-2 rounded-lg flex items-center justify-center">
                <svg
                  className="w-6 h-6 text-primary-foreground"
                  fill="none"
                  stroke="currentColor"
                  viewBox="0 0 24 24"
                  xmlns="http://www.w3.org/2000/svg"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth={2}
                    d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                  />
                </svg>
              </div>
              <h1 className="text-xl font-semibold">SERCS</h1>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <SidebarMenu>
               <SidebarMenuItem>
                 <SidebarMenuButton onClick={() => setActiveView('map')} isActive={activeView === 'map'} tooltip="Map View">
                    <Globe />
                    <span>Map View</span>
                 </SidebarMenuButton>
               </SidebarMenuItem>
               <SidebarMenuItem>
                  <SidebarMenuButton onClick={() => setActiveView('list')} isActive={activeView === 'list'} tooltip="Incidents List">
                    <List />
                    <span>Incidents</span>
                  </SidebarMenuButton>
               </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton tooltip="Settings">
                    <Settings />
                    <span>Settings</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
            </SidebarMenu>
          </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col h-full">
            <Header>
                <SidebarTrigger />
            </Header>
            <main className="flex-1 p-4 md:p-6 overflow-hidden">
            {activeView === 'map' ? (
                <MapView incidents={incidents} selectedIncident={selectedIncident} onSelectIncident={setSelectedIncident} />
            ) : (
                <IncidentsList incidents={incidents} onSelectIncident={setSelectedIncident} />
            )}
            </main>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
