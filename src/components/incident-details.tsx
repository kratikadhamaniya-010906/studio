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
  Wind,
  Stethoscope,
  Hospital as HospitalIcon,
  MapPin,
  Bed,
  Ambulance,
  Sparkles,
  Lightbulb,
} from 'lucide-react';
import { Skeleton } from './ui/skeleton';
import { Alert, AlertDescription, AlertTitle } from './ui/alert';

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

type Recommendation = {
    hospitalName: string;
    ambulanceId: string;
    reasoning: string;
    icuBedsAvailable: number;
}


export function IncidentDetails({ incident, onUpdate }: IncidentDetailsProps) {
  const [isFinding, setIsFinding] = useState(false);
  const [recommendation, setRecommendation] = useState<Recommendation | null>(null);
  const { toast } = useToast();

  const handleFindHospital = async () => {
    setIsFinding(true);
    setRecommendation(null);
    try {
      const result = await automateHospitalSelection({
        emergencyType: incident.emergencyType,
        victimLocation: incident.victimLocation,
      });

      setRecommendation(result);

    } catch (e) {
      console.error(e);
      toast({
        title: 'Error Getting Suggestions',
        description: 'The AI assistant could not provide recommendations. Please try again.',
        variant: 'destructive',
      });
    } finally {
      setIsFinding(false);
    }
  };

  const handleAssign = () => {
    if (!recommendation) return;
    
     const newHospital = {
        id: recommendation.hospitalName.replace(/\s+/g, '-'),
        name: recommendation.hospitalName,
        address: 'Address provided by system', // Placeholder
        location: { lat: 28.6, lng: 77.2 }, // Placeholder
        distance: 5, // Placeholder
        eta: 10, // Placeholder
        specialties: [incident.emergencyType as 'Cardiac'], // Assuming specialty matches
        icuBeds: recommendation.icuBedsAvailable,
      };

      onUpdate({ ...incident, assignedHospital: newHospital, ambulanceId: recommendation.ambulanceId, status: 'En Route' });
      toast({
        title: 'Services Assigned',
        description: `${recommendation.hospitalName} and Ambulance ${recommendation.ambulanceId} assigned to incident ${incident.id}.`,
      });
      setRecommendation(null);
  }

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
                  <Ambulance className="h-4 w-4" />
                  <span>Ambulance: <b>{incident.ambulanceId}</b></span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Bed className="h-4 w-4" />
                  <span><b>{incident.assignedHospital.icuBeds}</b> ICU beds available</span>
                </div>
              </div>
            </div>
          ) : (
            <div>
              <h3 className="font-semibold mb-4 text-primary flex items-center gap-2">
                <Sparkles className="h-5 w-5" />
                Assignment
              </h3>
              {isFinding ? (
                 <div className="space-y-4">
                    <p className="text-sm text-muted-foreground">AI is analyzing nearby hospitals and available ambulances...</p>
                    <Skeleton className="h-10 w-full" />
                    <Skeleton className="h-6 w-3/4" />
                 </div>
              ) : recommendation ? (
                <div className="space-y-4">
                    <Alert>
                        <Lightbulb className="h-4 w-4" />
                        <AlertTitle className="font-bold">AI Recommendation</AlertTitle>
                        <AlertDescription>
                            <p className="mb-2">{recommendation.reasoning}</p>
                            <ul className="list-disc pl-5 space-y-1">
                                <li><b>Hospital:</b> {recommendation.hospitalName} ({recommendation.icuBedsAvailable} beds)</li>
                                <li><b>Ambulance:</b> {recommendation.ambulanceId}</li>
                            </ul>
                        </AlertDescription>
                    </Alert>
                    <Button onClick={handleAssign} className="w-full" size="lg">
                        Confirm & Assign
                    </Button>
                     <Button onClick={() => setRecommendation(null)} variant="outline" className="w-full">
                        Cancel
                    </Button>
                </div>
              ) : (
                <Button onClick={handleFindHospital} className="w-full" size="lg">
                  Get AI Suggestions
                </Button>
              )}
            </div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
