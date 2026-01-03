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
import { hospitalLookupTool } from './hospital-lookup-tool';

const FindEmergencyServicesInputSchema = z.object({
  userLocation: z
    .string()
    .describe(
      "The user's current location as text (e.g., 'Connaught Place, New Delhi')."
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

const prompt = ai.definePrompt({
  name: 'findEmergencyServicesPrompt',
  input: { schema: FindEmergencyServicesInputSchema },
  output: { schema: FindEmergencyServicesOutputSchema },
  tools: [hospitalLookupTool],
  prompt: `You are the SERCS Emergency Dispatcher AI. Your goal is to minimize 'Search Time Latency'.

Inputs:
1. User Location: {{{userLocation}}}
2. Emergency Type: {{{emergencyType}}}

Your Logic:
1. Resolve the User's text location to precise latitude and longitude coordinates. This is a critical first step.
2. Use the 'lookupHospitals' tool, providing the user's coordinates, to get a list of nearby hospitals with their real-time bed availability, specialty, and location.
3. If the emergency is 'Cardiac' or 'Accident' or 'Trauma', prioritize hospitals with a matching specialty and available ICU/Trauma beds, even if they are slightly further away. For other emergencies, prioritize the closest hospital with any available bed.
4. From the list of hospitals, select the single best option based on the criteria above and its ETA.
5. Select the 1 closest available ambulance to the user's location.

Provide a realistic response for an emergency in a major Indian city like Delhi based on the user's input. Make up a plausible ambulance location nearby.

Output (Strict JSON): {
  'userResolvedLocation': {'lat', 'lng'},
  'recommended_hospital': {'name', 'id', 'beds_available', 'eta', 'address', 'location'},
  'ambulance': {'id', 'eta_to_user', 'location'},
  'ai_reasoning': 'Short explanation of why this hospital was chosen over others.'
}`,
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
