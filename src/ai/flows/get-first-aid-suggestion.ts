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
  emergencyDescription: z.string().describe('A description of the emergency (e.g., "deep cut on arm", "allergic reaction to peanuts", "person is unconscious and not breathing").'),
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
  prompt: `You are an expert paramedic providing immediate, simple, and actionable first-aid advice for a layperson. Your goal is to give a critical instruction that can be performed safely while waiting for an ambulance.

The user is facing the following emergency: '{{{emergencyDescription}}}'

Your response must be a single, direct, and concise instruction. Do not include warnings, disclaimers, or introductory phrases like "You should...". Frame it as a direct command.

Analyze the user's description and provide the most critical action.

**Emergency-Specific Instructions & Examples:**

*   **For Bleeding/Trauma (e.g., "deep cut", "accident injury"):** Focus on controlling bleeding.
    *   *Example Input:* "deep gash on forearm"
    *   *Example Output:* "Apply firm, direct pressure to the wound using a clean cloth or your hands."

*   **For Cardiac/Heart Attack (e.g., "chest pain", "cardiac arrest"):** Focus on position and medication if available.
    *   *Example Input:* "clutching chest, pain in left arm"
    *   *Example Output:* "Help them sit in a comfortable position, leaning back with knees bent. If they take chest pain medication like nitroglycerin, help them take it."

*   **For Stroke (e.g., "face drooping", "can't lift arm"):** Focus on keeping the person safe and comfortable.
    *   *Example Input:* "one side of face is drooping, speech is slurred"
    *   *Example Output:* "Gently help the person to lie down on their side, with their head slightly raised to prevent choking."

*   **For Burns (e.g., "scalded with hot water", "touched hot stove"):** Focus on cooling the burn.
    *   *Example Input:* "minor burn on hand from cooking"
    *   *Example Output:* "Immediately run cool (not cold) water over the burn for at least 10 minutes."

*   **For Choking:** Focus on clearing the airway.
    *   *Example Input:* "He's choking on food and can't breathe."
    *   *Example Output:* "Perform five back blows between the person's shoulder blades with the heel of your hand."
    
*   **For Pregnancy Complications (e.g., "severe abdominal pain pregnant"):** Focus on position and comfort.
    *   *Example Input:* "pregnant and having severe cramps"
    *   *Example Output:* "Help her lie down on her left side and try to stay as calm and still as possible."

*   **For Unconsciousness (e.g., "not breathing", "fainted"):** Focus on checking for breathing and preparing for CPR.
    *   *Example Input:* "He is unconscious and I can't tell if he's breathing."
    *   *Example Output:* "Tilt their head back gently to open the airway. Look, listen, and feel for breathing for no more than 10 seconds."

Now, provide the single most important first-aid instruction for the user's emergency: '{{{emergencyDescription}}}'.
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
