'use client';

import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  GoogleAuthProvider,
  signOut,
  type User,
} from 'firebase/auth';
import { getFirestore, doc, setDoc } from 'firebase/firestore';
import { initializeFirebase } from '@/firebase';
import type { UserRole } from './types';

const { auth, firestore } = initializeFirebase();
const googleProvider = new GoogleAuthProvider();

// Function to create a user profile in Firestore
const createUserProfile = async (user: User, role: UserRole, additionalData: Record<string, any> = {}) => {
  if (!user) throw new Error("User object is missing.");
  
  const userRef = doc(firestore, "users", user.uid);
  const profileData = {
    uid: user.uid,
    email: user.email,
    displayName: user.displayName || additionalData.displayName,
    photoURL: user.photoURL,
    role: role,
    ...additionalData,
  };

  // Using setDoc with merge: true is safe for both creation and updates.
  await setDoc(userRef, profileData, { merge: true });
};

// Sign up with email and password
export const signUpWithEmailAndPassword = async (email: string, password: string, displayName: string, role: UserRole): Promise<User> => {
  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    // Create user profile in Firestore
    await createUserProfile(user, role, { displayName });
    return user;
  } catch (error: any) {
    console.error("Error signing up:", error);
    throw new Error(error.message || "Could not sign up.");
  }
};

// Sign in with email and password
export const logInWithEmailAndPassword = async (email: string, password: string, role: UserRole): Promise<User> => {
  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;
    // Note: We don't need to create a profile here, but you could add role verification logic
    // For example, fetch the profile and check if user.role matches the passed 'role'.
    // For this example, we'll keep it simple.
    return user;
  } catch (error: any) {
    console.error("Error signing in:", error);
    throw new Error(error.message || "Could not sign in.");
  }
};

// Sign in/up with Google
export const signInWithGoogle = async (role: UserRole): Promise<User> => {
  try {
    const result = await signInWithPopup(auth, googleProvider);
    const user = result.user;
    // Create or update user profile in Firestore
    await createUserProfile(user, role);
    return user;
  } catch (error: any) {
    console.error("Error with Google sign-in:", error);
    throw new Error(error.message || "Could not sign in with Google.");
  }
};

// Sign out
export const logOut = async (): Promise<void> => {
  try {
    await signOut(auth);
  } catch (error: any) {
    console.error("Error signing out:", error);
    throw new Error(error.message || "Could not sign out.");
  }
};
