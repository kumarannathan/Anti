// Shared Firebase initialization for the Anti website (community, waitlist, and admin dashboard).
// Uses the single project `anti-b9229` (or `demo-anti` when `?emulator` is present in the URL).
import type { FirebaseApp } from 'firebase/app';
import { connectAuthEmulator, getAuth, type Auth } from 'firebase/auth';
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore';
import { getFirebaseApp, isEmulatorUrl } from './firebaseApp';

export * from './firebaseApp';

let cachedAuth: Auth | null = null;
let cachedDb: Firestore | null = null;
let emulatorsConnected = false;

export function getFirebaseServices(useEmulator = isEmulatorUrl()): { app: FirebaseApp; auth: Auth; db: Firestore } {
  const app = getFirebaseApp(useEmulator);
  cachedAuth ??= getAuth(app);
  cachedDb ??= getFirestore(app);
  if (useEmulator && !emulatorsConnected) {
    emulatorsConnected = true;
    connectAuthEmulator(cachedAuth, 'http://127.0.0.1:9199', { disableWarnings: true });
    connectFirestoreEmulator(cachedDb, '127.0.0.1', 8180);
  }
  return { app, auth: cachedAuth, db: cachedDb };
}
