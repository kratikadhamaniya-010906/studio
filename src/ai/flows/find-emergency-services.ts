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

async function callGeminiWithRetry(fn: () => Promise<any>, retries = 3, delay = 2000): Promise<any> {
  try {
    return await fn();
  } catch (error: any) {
    // Check if the error is a rate limit error (often indicated by a specific status or code).
    // The exact error shape may vary, so this condition might need adjustment.
    // For Google AI, rate limit errors might have a '429' status code if it's an HTTP error.
    if (error.status === 429 && retries > 0) {
      console.log(`Rate limit hit. Retrying in ${delay}ms... (${retries} retries left)`);
      await new Promise(resolve => setTimeout(resolve, delay));
      return callGeminiWithRetry(fn, retries - 1, delay * 2); // Exponential backoff
    }
    throw error;
  }
}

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
     const { output } = await callGeminiWithRetry(() => prompt(input));
     return output!;
  }
);
