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
import { hospitalLookupTool } from './hospital-lookup-tool';

const AutomateHospitalSelectionInputSchema = z.object({
  emergencyType: z.string().describe('The type of emergency (e.g., Cardiac, Stroke).'),
  victimLocation: z.string().describe('The GPS coordinates of the victim as a string (e.g. "28.5411, 77.2798")'),
});
export type AutomateHospitalSelectionInput = z.infer<typeof AutomateHospitalSelectionInputSchema>;

const AutomateHospitalSelectionOutputSchema = z.object({
  hospitalName: z.string().describe('The name of the selected hospital.'),
  hospitalLocation: z.string().describe('The GPS coordinates of the selected hospital as a string (e.g. "28.5411, 77.2798").'),
  specialtyMatch: z.boolean().describe('Whether the hospital matches the emergency specialty.'),
  icuBedsAvailable: z.number().describe('The number of available ICU beds at the hospital.'),
  ambulanceId: z.string().describe("The ID of the suggested ambulance unit (e.g., AMB-101)."),
  reasoning: z.string().describe("A brief explanation for why this hospital and ambulance were chosen."),
});
export type AutomateHospitalSelectionOutput = z.infer<typeof AutomateHospitalSelectionOutputSchema>;


export async function automateHospitalSelection(input: AutomateHospitalSelectionInput): Promise<AutomateHospitalSelectionOutput> {
  return automateHospitalSelectionFlow(input);
}


const automateHospitalSelectionFlow = ai.defineFlow(
  {
    name: 'automateHospitalSelectionFlow',
    inputSchema: AutomateHospitalSelectionInputSchema,
    outputSchema: AutomateHospitalSelectionOutputSchema,
    tools: [hospitalLookupTool]
  },
  async (input) => {
    
    const llmResponse = await ai.generate({
      prompt: `
        You are an AI assistant for a hospital dispatcher. Your task is to recommend the best hospital and an available ambulance for an emergency.

        Emergency Details:
        - Type: ${input.emergencyType}
        - Victim Location: ${input.victimLocation}

        Use the 'lookupHospitals' tool to find all nearby hospitals.
        
        Based on the returned hospital data, your response must:
        1. Select the MOST suitable hospital based on proximity, specialty, and ICU bed availability.
        2. Suggest a random ambulance ID (e.g., "AMB-101", "AMB-205", etc).
        3. Provide a brief justification for your choice.
        4. Populate all fields in the output object.
      `,
      model: ai.model('gemini-2.5-flash'),
      tools: [hospitalLookupTool],
      output: {
        schema: AutomateHospitalSelectionOutputSchema
      }
    });

    return llmResponse.output!;
  }
);
