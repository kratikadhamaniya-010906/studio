import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';
import firebaseConfig from './config';

// A placeholder for our initialized services
let firebaseServices: {
    firebaseApp: FirebaseApp;
    auth: Auth;
    firestore: Firestore;
} | null = null;

// This function will only be called on the client-side
export function initializeFirebase() {
    // If services are already initialized, return them
    if (firebaseServices) {
        return firebaseServices;
    }

    // Check if the essential API key is present
    if (!firebaseConfig.apiKey) {
        // If the key is missing, we log a warning but DO NOT throw an error.
        // This prevents the entire app from crashing.
        console.warn("Firebase API key is missing. Firebase features will be disabled. Please add NEXT_PUBLIC_FIREBASE_API_KEY to your .env file.");
        // We'll return null to indicate that Firebase is not available.
        return null;
    }

    let firebaseApp: FirebaseApp;
    if (!getApps().length) {
      firebaseApp = initializeApp(firebaseConfig);
    } else {
      firebaseApp = getApp();
    }

    const auth = getAuth(firebaseApp);
    const firestore = getFirestore(firebaseApp);

    firebaseServices = { firebaseApp, auth, firestore };

    return firebaseServices;
}

export {
    FirebaseProvider,
    useFirebase,
    useFirebaseApp,
    useFirestore,
    useAuth,
} from './provider';

export { FirebaseClientProvider } from './client-provider';
export { useUser } from './auth/use-user';
export { useCollection } from './firestore/use-collection';
export { useDoc } from './firestore/use-doc';