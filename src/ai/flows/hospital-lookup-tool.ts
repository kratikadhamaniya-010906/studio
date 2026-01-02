'use server';
/**
 * @fileOverview A Genkit tool for looking up hospital data from Firestore.
 */

import { ai } from '@/ai/genkit';
import { z } from 'genkit';
import { getFirestore } from 'firebase-admin/firestore';
import { initializeApp, getApps, cert } from 'firebase-admin/app';

// Initialize Firebase Admin SDK if not already initialized
if (!getApps().length) {
  try {
    const serviceAccount = JSON.parse(
      process.env.FIREBASE_SERVICE_ACCOUNT_KEY!
    );
    initializeApp({
      credential: cert(serviceAccount),
    });
  } catch (e) {
    console.warn(
      'Firebase Admin SDK initialization failed. Missing or invalid FIREBASE_SERVICE_ACCOUNT_KEY. The hospital lookup tool will not work.'
    );
  }
}

const HospitalSchema = z.object({
  name: z.string().describe('The name of the hospital'),
  specialty: z.string().describe('The hospital specialty (e.g., Cardiac, Trauma, General)'),
  beds: z.number().describe('Number of available ICU beds'),
  location: z.object({
    latitude: z.number(),
    longitude: z.number(),
  }),
  address: z.string().describe('The full address of the hospital'),
});

type Hospital = z.infer<typeof HospitalSchema>;

// Define the tool that lets Gemini look at your database
export const hospitalLookupTool = ai.defineTool(
  {
    name: 'lookupHospitals',
    description: 'Use this to get real-time bed availability, specialties, and locations for all available hospitals.',
    inputSchema: z.object({}), // No input needed to get all hospitals
    outputSchema: z.array(HospitalSchema),
  },
  async () => {
    // This code actually reads your Firestore
    // This is a simplified example for a hackathon. In a real-world scenario,
    // you would query for hospitals within a certain radius of the user's location.
    
    if (!getApps().length) {
      console.error("Firebase Admin SDK is not initialized. Returning empty hospital list.");
      return [];
    }
    
    const db = getFirestore();
    try {
      const snapshot = await db.collection('hospitals').get();
      const hospitals = snapshot.docs.map((doc) => {
        const data = doc.data();
        // Ensure the data matches the schema, especially the nested location object.
        return {
          id: doc.id,
          name: data.name,
          specialty: data.specialty,
          beds: data.beds,
          location: {
            latitude: data.location?.latitude ?? 0,
            longitude: data.location?.longitude ?? 0,
          },
           address: data.address,
        };
      }) as Hospital[];

      return hospitals;
    } catch (error) {
      console.error("Error fetching hospitals from Firestore:", error);
      // Return an empty array in case of an error to prevent the flow from breaking.
      return [];
    }
  }
);
