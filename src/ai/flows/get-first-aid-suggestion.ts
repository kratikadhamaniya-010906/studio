'use server';
/**
 * @fileOverview A flow to get first-aid suggestions for a given emergency type.
 *
 * - getFirstAidSuggestion - A function that returns a first-aid tip.
 * - FirstAidSuggestionInput - The input type for the getFirstAidSuggestion function.
 * - FirstAidSuggestion - The return type for the getFirstAidSuggestion function.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';

const FirstAidSuggestionInputSchema = z.object({
  emergencyType: z.string().describe('The type of emergency (e.g., Cardiac, Stroke, Burn).'),
});
export type FirstAidSuggestionInput = z.infer<typeof FirstAidSuggestionInputSchema>;

const FirstAidSuggestionSchema = z.object({
  suggestion: z.string().describe('A concise, actionable first-aid suggestion for the given emergency.'),
});
export type FirstAidSuggestion = z.infer<typeof FirstAidSuggestionSchema>;

export async function getFirstAidSuggestion(input: FirstAidSuggestionInput): Promise<FirstAidSuggestion> {
  return getFirstAidSuggestionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'firstAidSuggestionPrompt',
  input: { schema: FirstAidSuggestionInputSchema },
  output: { schema: FirstAidSuggestionSchema },
  prompt: `You are an expert paramedic providing immediate, simple, and actionable first-aid advice for a layperson.
  
The user is facing a '{{{emergencyType}}}' emergency. 

Provide one clear, concise, and crucial instruction that a person can perform while waiting for an ambulance. The advice should be easy to understand and safe for a non-medical person to perform. Frame it as a direct instruction. Do not include warnings or disclaimers.

Example for "Bleeding": "Apply firm, direct pressure to the wound using a clean cloth or bandage."
`,
});

const getFirstAidSuggestionFlow = ai.defineFlow(
  {
    name: 'getFirstAidSuggestionFlow',
    inputSchema: FirstAidSuggestionInputSchema,
    outputSchema: FirstAidSuggestionSchema,
  },
  async (input) => {
    const { output } = await prompt(input);
    return output!;
  }
);
