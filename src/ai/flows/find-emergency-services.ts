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

const delay = (ms: number) => new Promise(res => setTimeout(res, ms));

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
  prompt: `You are an emergency dispatcher. Your goal is to find the best hospital and nearest ambulance for the user.

  User Location: {{{userLocation}}}
  Emergency Type: {{{emergencyType}}}

  1. Use the 'lookupHospitals' tool to get a list of nearby hospitals.
  2. Choose the best hospital based on the emergency type and bed availability.
  3. Dispatch the closest ambulance.
  4. Provide a brief reasoning for your choice.
  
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
    let attempts = 0;
    while (attempts < 3) {
      try {
        console.log(`Attempting to call AI, attempt #${attempts + 1}`);
        const { output } = await prompt(input);
        console.log('AI call successful.');
        return output!;
      } catch (error: any) {
        // Check if the error is a 429 (Rate Limit)
        if (error.status === 429 || (error.message && error.message.includes('429'))) {
          attempts++;
          const waitTime = Math.pow(2, attempts) * 1000; // Exponential backoff
          console.log(`Rate limit hit. Retrying in ${waitTime / 1000}s... (Attempt ${attempts})`);
          if (attempts < 3) {
            await delay(waitTime);
          } else {
            console.error("AI call failed after multiple retries.", error);
            throw error;
          }
        } else {
          // It's a different error, so we should fail immediately.
          console.error("An unexpected error occurred during AI call.", error);
          throw error;
        }
      }
    }
    // This part should ideally not be reached, but it's here for safety.
    throw new Error('Failed to get a response from the AI after multiple retries.');
  }
);
