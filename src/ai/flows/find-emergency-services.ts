'use server';

/**
 * @fileOverview A flow to find the nearest emergency services for a user.
 *
 * - findEmergencyServices - A function that finds the nearest ambulance and hospital.
 * - FindEmergencyServicesInput - The input type for the findEmergencyServices function.
 * - FindEmergencyServicesOutput - The return type for the findEmergencyServices function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FindEmergencyServicesInputSchema = z.object({
  userLocation: z.string().describe("The user's current location as text (e.g., 'Connaught Place, New Delhi')."),
});
export type FindEmergencyServicesInput = z.infer<
  typeof FindEmergencyServicesInputSchema
>;

const FindEmergencyServicesOutputSchema = z.object({
  userResolvedLocation: z.object({
    lat: z.number(),
    lng: z.number(),
  }).describe("The resolved latitude and longitude of the user's input location."),
  ambulance: z.object({
    id: z.string().describe('The ID of the ambulance.'),
    location: z.object({
      lat: z.number(),
      lng: z.number(),
    }),
    eta: z.number().describe('The estimated time of arrival in minutes.'),
  }),
  hospital: z.object({
    id: z.string(),
    name: z.string().describe('The name of the recommended hospital.'),
    address: z.string(),
    location: z.object({
      lat: z.number(),
      lng: z.number(),
    }),
    distance: z.number(),
    eta: z.number(),
    specialties: z.array(z.string()),
    icuBeds: z.number().describe('Number of available ICU beds.'),
  }),
});

export type FindEmergencyServicesOutput = z.infer<
  typeof FindEmergencyServicesOutputSchema
>;

export async function findEmergencyServices(
  input: FindEmergencyServicesInput
): Promise<FindEmergencyServicesOutput> {
  return findEmergencyServicesFlow(input);
}

const prompt = ai.definePrompt({
  name: 'findEmergencyServicesPrompt',
  input: { schema: FindEmergencyServicesInputSchema },
  output: { schema: FindEmergencyServicesOutputSchema },
  prompt: `You are an emergency response assistant for India. Your task is to find the nearest available ambulance and the most suitable hospital for a user in distress.

User's Location: {{{userLocation}}}

1.  **Resolve User Location:** First, convert the user's text location into precise latitude and longitude coordinates.
2.  **Ambulance:** Find the closest ambulance to the user's location. Provide its ID, current location, and ETA.
3.  **Hospital:** Find the best hospital nearby. It should be close and have ICU bed availability. Return the hospital's details.

Provide a realistic response for an emergency in a major Indian city like Delhi based on the user's input.
`,
});

const findEmergencyServicesFlow = ai.defineFlow(
  {
    name: 'findEmergencyServicesFlow',
    inputSchema: FindEmergencyServicesInputSchema,
    outputSchema: FindEmergencyServicesOutputSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
