'use client';

import { useState } from 'react';
import { Header } from '@/components/sercs/header';
import { IncidentsList } from '@/components/sercs/incidents-list';
import { MapView } from '@/components/sercs/map-view';
import { Incident } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { IncidentDetails } from './incident-details';

// Mock data for demonstration
const mockIncidents: Incident[] = [
  {
    id: 'IN-12345',
    emergencyType: 'Cardiac Arrest',
    victimLocation: '28.6139, 77.2090',
    severity: 'Critical',
    vitals: { heartRate: 0, bloodPressure: '0/0', oxygenSaturation: 0 },
    assignedHospital: null,
    ambulanceId: 'AMB-101',
    status: 'Dispatched',
  },
  {
    id: 'IN-12346',
    emergencyType: 'Road Accident',
    victimLocation: '28.5275, 77.2066',
    severity: 'Serious',
    vitals: { heartRate: 110, bloodPressure: '90/60', oxygenSaturation: 92 },
    assignedHospital: null,
    ambulanceId: 'AMB-102',
    status: 'On Scene',
  },
  {
    id: 'IN-12347',
    emergencyType: 'Stroke',
    victimLocation: '28.6304, 77.2177',
    severity: 'Critical',
    vitals: { heartRate: 88, bloodPressure: '180/100', oxygenSaturation: 94 },
    assignedHospital: null,
    ambulanceId: 'AMB-103',
    status: 'En Route',
  },
];

const getCoordsFromLocationString = (locationString: string): GeolocationCoordinates | null => {
  const parts = locationString.split(',').map(s => parseFloat(s.trim()));
  if (parts.length === 2 && !isNaN(parts[0]) && !isNaN(parts[1])) {
    return {
      latitude: parts[0],
      longitude: parts[1],
      accuracy: 100,
      altitude: null,
      altitudeAccuracy: null,
      heading: null,
      speed: null,
    };
  }
  return null;
}

export function AdminDashboard() {
  const [incidents, setIncidents] = useState<Incident[]>(mockIncidents);
  const [selectedIncident, setSelectedIncident] = useState<Incident | null>(incidents[0]);

  const incidentLocations = incidents.map(inc => getCoordsFromLocationString(inc.victimLocation)).filter(loc => loc !== null) as GeolocationCoordinates[];
  const selectedLocation = selectedIncident ? getCoordsFromLocationString(selectedIncident.victimLocation) : null;

  const handleIncidentUpdate = (updatedIncident: Incident) => {
    setIncidents(prevIncidents => 
      prevIncidents.map(inc => 
        inc.id === updatedIncident.id ? updatedIncident : inc
      )
    );
    setSelectedIncident(updatedIncident);
  };

  return (
    <div className="grid min-h-screen w-full lg:grid-cols-[2fr_3fr]">
      <div className="flex flex-col">
        <Header />
        <main className="flex flex-1 flex-col gap-4 p-4 lg:gap-6 lg:p-6">
          <div className="flex items-center">
            <h1 className="text-lg font-semibold md:text-2xl">Incidents Dashboard</h1>
          </div>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-1">
            <IncidentsList incidents={incidents} onSelectIncident={setSelectedIncident} selectedIncidentId={selectedIncident?.id} />
            {selectedIncident && <IncidentDetails incident={selectedIncident} onUpdate={handleIncidentUpdate} />}
          </div>
        </main>
      </div>
      <div className="flex flex-col bg-muted/40 p-4 lg:p-6">
         <Card className="h-full">
            <CardHeader>
                <CardTitle>Live Map</CardTitle>
            </CardHeader>
            <CardContent>
                <div className="h-[calc(100vh-12rem)]">
                  <MapView 
                    userLocation={selectedLocation || (incidentLocations.length > 0 ? incidentLocations[0] : {latitude: 28.6139, longitude: 77.2090, accuracy: 100, altitude: null, altitudeAccuracy: null, heading: null, speed: null})}
                    hospitals={selectedIncident?.assignedHospital ? [selectedIncident.assignedHospital] : undefined}
                  />
                </div>
            </CardContent>
         </Card>
      </div>
    </div>
  );
}
