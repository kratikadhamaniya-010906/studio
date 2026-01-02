export type Vitals = {
  heartRate: number;
  bloodPressure: string;
  oxygenSaturation: number;
};

export type Severity = 'Critical' | 'Serious' | 'Stable';

export type GeoLocation = {
    lat: number;
    lng: number;
}

export type Hospital = {
  id: string;
  name: string;
  address: string;
  location: GeoLocation;
  distance: number;
  eta: number;
  specialties: ('Cardiac' | 'Stroke' | 'Trauma' | 'General')[];
  icuBeds: number;
};

export type Ambulance = {
    id: string;
    location: GeoLocation;
    eta: number;
}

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

export type UserRole = 'patient' | 'hospital' | 'ambulance';
