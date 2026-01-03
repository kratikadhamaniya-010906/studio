'use server';
/**
 * @fileOverview A Genkit tool for looking up hospital data.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';

const HospitalSchema = z.object({
  id: z.string(),
  name: z.string().describe('The name of the hospital'),
  specialty: z.string().describe('The hospital specialty (e.g., Cardiac, Trauma, General)'),
  beds_available: z.number().describe('Number of available ICU beds'),
  location: z.object({
    latitude: z.number(),
    longitude: z.number(),
  }),
  address: z.string().describe('The full address of the hospital'),
  eta: z.number().describe("The ETA from the user's location in minutes."),
});

type Hospital = z.infer<typeof HospitalSchema>;

// Mock data to simulate a Firestore read
const mockHospitals: Hospital[] = [
    {
        id: 'apollo-delhi',
        name: 'Indraprastha Apollo Hospital',
        specialty: 'Multi-specialty',
        beds_available: 12,
        location: { latitude: 28.5411, longitude: 77.2798 },
        address: 'Sarita Vihar, Delhi Mathura Road, New Delhi',
        eta: 15,
    },
    {
        id: 'max-saket',
        name: 'Max Super Speciality Hospital, Saket',
        specialty: 'Cardiac',
        beds_available: 5,
        location: { latitude: 28.5283, longitude: 77.2124 },
        address: '1, 2, Press Enclave Marg, Saket, New Delhi',
        eta: 20,
    },
    {
        id: 'fortis-vasantkunj',
        name: 'Fortis Flt. Lt. Rajan Dhall Hospital, Vasant Kunj',
        specialty: 'Trauma',
        beds_available: 8,
        location: { latitude: 28.5422, longitude: 77.1557 },
        address: 'Sector B, Pocket 1, Aruna Asaf Ali Marg, Vasant Kunj, New Delhi',
        eta: 25,
    },
     {
        id: 'aiims-delhi',
        name: 'All India Institute of Medical Sciences',
        specialty: 'General',
        beds_available: 20,
        location: { latitude: 28.5665, longitude: 77.2123 },
        address: 'Ansari Nagar, New Delhi',
        eta: 18,
    }
];


// Define the tool that lets Gemini look at your database
export const hospitalLookupTool = ai.defineTool(
  {
    name: 'lookupHospitals',
    description: 'Use this to get real-time bed availability, specialties, and locations for all available hospitals.',
    inputSchema: z.object({
      userLat: z.number().describe("The user's latitude."),
      userLng: z.number().describe("The user's longitude."),
    }), 
    outputSchema: z.array(HospitalSchema),
  },
  async () => {
    // In a real application, you would use the user's location (userLat, userLng) 
    // to query Firestore for the nearest hospitals.
    // For this demonstration, we are returning a mock list.
    console.log("Simulating hospital lookup.");
    return mockHospitals;
  }
);
