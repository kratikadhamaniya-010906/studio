'use server';

/**
 * @fileOverview A flow to find the nearest emergency services for a user.
 *
 * - findEmergencyServices - A function that finds the nearest ambulance and hospital.
 * - FindEmergencyServicesInput - The input type for the findEmergencyServices function.
 * - FindEmergencyServicesOutput - The return type for the findEmergencyServices function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'zod';
import { hospitalLookupTool } from './hospital-lookup-tool';

const FindEmergencyServicesInputSchema = z.object({
  userLocation: z
    .string()
    .describe(
      "The user's current location as text (e.g., 'Connaught Place, New Delhi') or GPS coordinates (e.g., '28.6315, 77.2167')."
    ),
  emergencyType: z
    .string()
    .describe('The type of emergency (e.g., "Cardiac", "Accident").'),
});
export type FindEmergencyServicesInput = z.infer<
  typeof FindEmergencyServicesInputSchema
>;

const FindEmergencyServicesOutputSchema = z.object({
  userResolvedLocation: z
    .object({
      lat: z.number(),
      lng: z.number(),
    })
    .describe(
      "The resolved latitude and longitude of the user's input location."
    ),
  recommended_hospital: z.object({
    name: z.string(),
    id: z.string(),
    beds_available: z.number(),
    eta: z.number(),
    address: z.string(),
    location: z.object({
      lat: z.number(),
      lng: z.number(),
    }),
  }),
  ambulance: z.object({
    id: z.string().describe('The ID of the ambulance.'),
    eta_to_user: z.number().describe('The estimated time of arrival in minutes.'),
     location: z.object({
      lat: z.number(),
      lng: z.number(),
    }),
  }),
  ai_reasoning: z
    .string()
    .describe('Short explanation of why this hospital was chosen over others.'),
});

export type FindEmergencyServicesOutput = z.infer<
  typeof FindEmergencyServicesOutputSchema
>;

export async function findEmergencyServices(
  input: FindEmergencyServicesInput
): Promise<FindEmergencyServicesOutput> {
  return findEmergencyServicesFlow(input);
}


// Geocode a location string to lat/lng.
// This is a simplified mock. A real app would use a Geocoding API.
const geocodeLocation = (location: string): { lat: number; lng: number } => {
    // Check if the location is already in lat,lng format
    const coords = location.split(',').map(s => parseFloat(s.trim()));
    if (coords.length === 2 && !isNaN(coords[0]) && !isNaN(coords[1])) {
        return { lat: coords[0], lng: coords[1] };
    }
    // Simple mock for text-based locations
    if (location.toLowerCase().includes('connaught place')) {
        return { lat: 28.6315, lng: 77.2167 };
    }
    // Default fallback
    return { lat: 28.6139, lng: 77.2090 };
};

const findEmergencyServicesFlow = ai.defineFlow(
  {
    name: 'findEmergencyServicesFlow',
    inputSchema: FindEmergencyServicesInputSchema,
    outputSchema: FindEmergencyServicesOutputSchema,
  },
  async (input) => {
    console.log("Executing findEmergencyServicesFlow with mock data.");
    
    // 1. Resolve user location to coordinates.
    const userCoords = geocodeLocation(input.userLocation);
    
    // 2. Return hardcoded "XYZ" suggestions instead of calling AI.
    const output: FindEmergencyServicesOutput = {
        userResolvedLocation: userCoords,
        recommended_hospital: {
            name: "General Hospital XYZ",
            id: "hospital-xyz",
            beds_available: 15,
            eta: 12,
            address: "123 Main Street, Cityville",
            location: {
                lat: userCoords.lat + 0.05, // Offset for map display
                lng: userCoords.lng + 0.05,
            },
        },
        ambulance: {
            id: "AMB-XYZ",
            eta_to_user: 8,
            location: {
                lat: userCoords.lat - 0.02, // Offset for map display
                lng: userCoords.lng - 0.02,
            },
        },
        ai_reasoning: "This is a default recommendation. The nearest available resources have been assigned."
    };

    return output;
  }
);
