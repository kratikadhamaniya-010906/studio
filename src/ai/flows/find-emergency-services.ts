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
    tools: [hospitalLookupTool],
  },
  async (input) => {
    console.log("Executing AI-powered findEmergencyServicesFlow.");
    
    // 1. Resolve user location to coordinates.
    const userCoords = geocodeLocation(input.userLocation);
    
    // 2. Use the AI to get the best hospital and ambulance suggestion.
    const llmResponse = await ai.generate({
      prompt: `
        You are an AI assistant for a hospital dispatcher. Your task is to recommend the best hospital and an available ambulance for an emergency.

        Emergency Details:
        - Type: ${input.emergencyType}
        - Victim Location: ${userCoords.lat}, ${userCoords.lng}

        Use the 'lookupHospitals' tool to find all nearby hospitals based on the victim's location.
        
        Based on the returned hospital data, your response must:
        1. Select the MOST suitable hospital based on proximity, specialty, and ICU bed availability.
        2. Suggest a random ambulance ID (e.g., "AMB-101", "AMB-205", etc) with a random ETA between 5 and 15 minutes.
        3. Provide a brief justification for your choice in the 'ai_reasoning' field.
        4. Populate all fields in the output object. The recommended_hospital.location should be the hospital's coordinates.
      `,
      model: ai.model('gemini-2.5-flash'),
      tools: [hospitalLookupTool],
       output: {
        schema: FindEmergencyServicesOutputSchema
      }
    });

    const output = llmResponse.output;
    if (!output) {
      throw new Error("The AI model failed to return a valid response.");
    }

    // Ensure the userResolvedLocation is set correctly.
    output.userResolvedLocation = userCoords;

    return output;
  }
);
