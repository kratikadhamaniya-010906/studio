'use client';
import Image from 'next/image';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Incident } from '@/lib/types';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Ambulance, HeartPulse, Siren, Stethoscope } from 'lucide-react';

interface MapViewProps {
  incidents: Incident[];
  selectedIncident: Incident | null;
  onSelectIncident: (incident: Incident | null) => void;
}

const getSeverityColor = (severity: Incident['severity']) => {
  switch (severity) {
    case 'Critical':
      return 'bg-red-500';
    case 'Serious':
      return 'bg-yellow-500';
    case 'Stable':
      return 'bg-green-500';
    default:
      return 'bg-gray-500';
  }
};

export function MapView({
  incidents,
  selectedIncident,
  onSelectIncident,
}: MapViewProps) {
  const mapImage = PlaceHolderImages.find((img) => img.id === 'map-background');

  return (
    <div className="h-full w-full grid grid-cols-1 lg:grid-cols-3 gap-4">
      <div className="lg:col-span-2 relative rounded-lg overflow-hidden h-[400px] lg:h-full">
        {mapImage && (
          <Image
            src={mapImage.imageUrl}
            alt={mapImage.description}
            data-ai-hint={mapImage.imageHint}
            fill
            style={{ objectFit: 'cover' }}
          />
        )}
        <div className="absolute inset-0 flex items-center justify-center">
          {incidents.map((incident) => (
            <div
              key={incident.id}
              className="absolute"
              style={{
                // Dummy positioning for visualization
                left: `${Math.random() * 80 + 10}%`,
                top: `${Math.random() * 80 + 10}%`,
              }}
            >
              <button
                onClick={() => onSelectIncident(incident)}
                className={`w-8 h-8 rounded-full flex items-center justify-center text-white ${getSeverityColor(
                  incident.severity
                )} animate-pulse shadow-xl`}
              >
                <Siren size={20} />
              </button>
            </div>
          ))}
        </div>
      </div>
      <div className="h-full flex flex-col">
        {selectedIncident ? (
          <Card className="w-full h-full flex flex-col">
            <CardHeader>
              <CardTitle className="flex justify-between items-center">
                <span>Incident: {selectedIncident.id}</span>
                <Badge
                  className={
                    selectedIncident.severity === 'Critical'
                      ? 'bg-red-500'
                      : selectedIncident.severity === 'Serious'
                        ? 'bg-yellow-500'
                        : 'bg-green-500'
                  }
                >
                  {selectedIncident.severity}
                </Badge>
              </CardTitle>
              <CardDescription>{selectedIncident.emergencyType}</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4 flex-1">
              <div>
                <h3 className="font-semibold mb-2">Vitals</h3>
                <div className="grid grid-cols-3 gap-2 text-sm">
                  <div className="flex items-center gap-2">
                    <HeartPulse className="text-primary" />
                    <span>{selectedIncident.vitals.heartRate} bpm</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Stethoscope className="text-primary" />
                    <span>{selectedIncident.vitals.bloodPressure}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-primary">O₂</span>
                    <span>{selectedIncident.vitals.oxygenSaturation}%</span>
                  </div>
                </div>
              </div>
               <div>
                <h3 className="font-semibold mb-2">Ambulance</h3>
                <div className="flex items-center gap-2">
                    <Ambulance className="text-primary" />
                    <span>{selectedIncident.ambulanceId} - <Badge variant="outline">{selectedIncident.status}</Badge></span>
                </div>
              </div>
            </CardContent>
            <div className="p-6 pt-0">
              <Button className="w-full">Assign Hospital</Button>
            </div>
          </Card>
        ) : (
          <div className="flex items-center justify-center h-full bg-muted/50 rounded-lg">
            <p className="text-muted-foreground">Select an incident to see details</p>
          </div>
        )}
      </div>
    </div>
  );
}
