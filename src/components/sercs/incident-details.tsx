'use client';

import { useState } from 'react';
import { Incident, Vitals } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { automateHospitalSelection } from '@/ai/flows/automate-hospital-selection';
import {
  Activity,
  HeartPulse,
  Thermometer,
  Wind,
  Stethoscope,
  Hospital as HospitalIcon,
  MapPin,
  Bed,
} from 'lucide-react';
import { Skeleton } from '../ui/skeleton';

interface IncidentDetailsProps {
  incident: Incident;
  onUpdate: (incident: Incident) => void;
}

const VitalSign = ({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ElementType;
  label: string;
  value: React.ReactNode;
}) => (
  <div className="flex items-center gap-4">
    <Icon className="h-6 w-6 text-muted-foreground" />
    <div>
      <p className="text-sm text-muted-foreground">{label}</p>
      <p className="font-bold text-lg">{value}</p>
    </div>
  </div>
);

export function IncidentDetails({ incident, onUpdate }: IncidentDetailsProps) {
  const [isFindingHospital, setIsFindingHospital] = useState(false);
  const { toast } = useToast();

  const handleFindHospital = async () => {
    setIsFindingHospital(true);
    try {
      const result = await automateHospitalSelection({
        emergencyType: incident.emergencyType,
        victimLocation: incident.victimLocation,
      });

      // In a real app, you'd fetch full hospital details. Here we simulate it.
      const newHospital = {
        id: result.hospitalName.replace(/\s+/g, '-'),
        name: result.hospitalName,
        address: 'Address provided by system', // Placeholder
        location: { lat: parseFloat(result.hospitalLocation.split(',')[0]), lng: parseFloat(result.hospitalLocation.split(',')[1]) },
        distance: 5, // Placeholder
        eta: 10, // Placeholder
        specialties: [incident.emergencyType as 'Cardiac'], // Assuming specialty matches
        icuBeds: result.icuBedsAvailable
      };

      onUpdate({ ...incident, assignedHospital: newHospital, status: 'En Route' });
      toast({
        title: 'Hospital Assigned',
        description: `${result.hospitalName} has been assigned to incident ${incident.id}.`,
      });
    } catch (e) {
      console.error(e);
      toast({
        title: 'Error Finding Hospital',
        description: 'Could not automate hospital selection. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsFindingHospital(false);
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Incident Details: {incident.id}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <div>
          <h3 className="font-semibold mb-4 text-primary flex items-center gap-2">
            <Stethoscope className="h-5 w-5" />
            Patient Vitals
          </h3>
          <div className="grid grid-cols-2 gap-4">
            <VitalSign
              icon={HeartPulse}
              label="Heart Rate"
              value={`${incident.vitals.heartRate} bpm`}
            />
            <VitalSign
              icon={Activity}
              label="Blood Pressure"
              value={incident.vitals.bloodPressure}
            />
            <VitalSign
              icon={Wind}
              label="Oxygen Sat."
              value={`${incident.vitals.oxygenSaturation}%`}
            />
          </div>
        </div>

        <div className="border-t pt-6">
          {incident.assignedHospital ? (
            <div>
              <h3 className="font-semibold mb-4 text-primary flex items-center gap-2">
                <HospitalIcon className="h-5 w-5" />
                Assigned Hospital
              </h3>
              <div className="space-y-3">
                <p className="text-xl font-bold">{incident.assignedHospital.name}</p>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  <span>{incident.assignedHospital.address}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Bed className="h-4 w-4" />
                  <span><b>{incident.assignedHospital.icuBeds}</b> ICU beds available</span>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="font-semibold mb-4 text-primary">Next Steps</h3>
              {isFindingHospital ? (
                 <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">AI is analyzing nearby hospitals for specialty and bed availability...</p>
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-6 w-3/4" />
                 </div>
              ) : (
                <Button onClick={handleFindHospital} className="w-full" size="lg">
                  Find Best Hospital
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
