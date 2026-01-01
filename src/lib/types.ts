export type Vitals = {
  heartRate: number;
  bloodPressure: string;
  oxygenSaturation: number;
};

export type Severity = 'Critical' | 'Serious' | 'Stable';

export type Hospital = {
  id: string;
  name: string;
  location: string;
  distance: number;
  eta: number;
  specialties: ('Cardiac' | 'Stroke' | 'Trauma' | 'General')[];
  icuBeds: number;
};

export type Incident = {
  id: string;
  emergencyType: string;
  victimLocation: string;
  severity: Severity;
  vitals: Vitals;
  assignedHospital: Hospital | null;
  ambulanceId: string;
  status: 'Dispatched' | 'On Scene' | 'En Route' | 'Arrived' | 'Resolved';
};