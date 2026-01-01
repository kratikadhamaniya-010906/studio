'use server';

/**
 * @fileOverview A flow to automate hospital selection based on emergency type and bed availability.
 *
 * - automateHospitalSelection - A function that handles the hospital selection process.
 * - AutomateHospitalSelectionInput - The input type for the automateHospitalSelection function.
 * - AutomateHospitalSelectionOutput - The return type for the automateHospitalSelection function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const AutomateHospitalSelectionInputSchema = z.object({
  emergencyType: z.string().describe('The type of emergency (e.g., Cardiac, Stroke).'),
  victimLocation: z.string().describe('The GPS coordinates of the victim.'),
});
export type AutomateHospitalSelectionInput = z.infer<typeof AutomateHospitalSelectionInputSchema>;

const AutomateHospitalSelectionOutputSchema = z.object({
  hospitalName: z.string().describe('The name of the selected hospital.'),
  hospitalLocation: z.string().describe('The GPS coordinates of the selected hospital.'),
  specialtyMatch: z.boolean().describe('Whether the hospital matches the emergency specialty.'),
  icuBedsAvailable: z.number().describe('The number of available ICU beds at the hospital.'),
});
export type AutomateHospitalSelectionOutput = z.infer<typeof AutomateHospitalSelectionOutputSchema>;

export async function automateHospitalSelection(input: AutomateHospitalSelectionInput): Promise<AutomateHospitalSelectionOutput> {
  return automateHospitalSelectionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'automateHospitalSelectionPrompt',
  input: {schema: AutomateHospitalSelectionInputSchema},
  output: {schema: AutomateHospitalSelectionOutputSchema},
  prompt: `You are an AI assistant designed to select the most suitable hospital for a given emergency.

  Based on the emergency type and victim's location, identify the nearest hospital that has both the required specialty and available ICU beds.

  Emergency Type: {{{emergencyType}}}
  Victim Location: {{{victimLocation}}}

  Return the hospital name, location, whether the hospital matches the emergency specialty, and the number of available ICU beds.
`,
});

const automateHospitalSelectionFlow = ai.defineFlow(
  {
    name: 'automateHospitalSelectionFlow',
    inputSchema: AutomateHospitalSelectionInputSchema,
    outputSchema: AutomateHospitalSelectionOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
