
import { initializeApp, getApps, getApp, type FirebaseApp } from 'firebase/app';
import { getFirestore, type Firestore } from 'firebase/firestore';
import { getAuth, type Auth } from 'firebase/auth';
import firebaseConfig from './config';

// More robust initialization
let firebaseApp: FirebaseApp;

// Check if all required Firebase config keys are present
const requiredKeys: (keyof typeof firebaseConfig)[] = ['apiKey', 'authDomain', 'projectId'];
const missingKeys = requiredKeys.filter(key => !firebaseConfig[key]);

if (missingKeys.length > 0) {
  // Provide a more helpful error message if keys are missing.
  throw new Error(
    `Missing Firebase config keys: ${missingKeys.join(
      ', '
    )}. Please add them to your .env file. You can find them in your Firebase project settings.`
  );
}

if (!getApps().length) {
  firebaseApp = initializeApp(firebaseConfig);
} else {
  firebaseApp = getApp();
}

const auth = getAuth(firebaseApp);
const firestore = getFirestore(firebaseApp);

export function initializeFirebase() {
    return {
        firebaseApp,
        auth,
        firestore
    };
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
