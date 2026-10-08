import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import {
  initializeFirestore,
  getFirestore,
  persistentLocalCache,
  persistentMultipleTabManager,
  setLogLevel,
} from "firebase/firestore";
import { getStorage } from "firebase/storage";

const firebaseConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY || "AIzaSyBd3-qdPEbtrewTr9mla-CBJcadiLR92bQ",
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN || "caretrack-4f175.firebaseapp.com",
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID || "caretrack-4f175",
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET || "caretrack-4f175.firebasestorage.app",
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID || "260470095964",
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID || "1:260470095964:web:477fbb19f55c5855d42699",
};

// Global singleton preservation for Next.js Fast Refresh & Turbopack
const globalForFirebase = globalThis as unknown as {
  _firebaseApp?: ReturnType<typeof initializeApp>;
  _firestoreDb?: ReturnType<typeof getFirestore>;
  _firebaseAuth?: ReturnType<typeof getAuth>;
  _firebaseStorage?: ReturnType<typeof getStorage>;
  _firestoreConsoleHooked?: boolean;
};

// Silence benign Firestore internal SDK logs in browser
try {
  setLogLevel("silent");
} catch {
  // Ignore in environments where setLogLevel is unavailable
}

if (typeof window !== "undefined" && !globalForFirebase._firestoreConsoleHooked) {
  globalForFirebase._firestoreConsoleHooked = true;
  const originalConsoleError = console.error;
  console.error = (...args: unknown[]) => {
    const msg = args.map((a) => (typeof a === "string" ? a : JSON.stringify(a) || "")).join(" ");
    if (msg.includes("Failed to obtain primary lease for action")) {
      // Benign secondary-tab race in multi-tab IndexedDB cache (Collect garbage, Backfill Indexes)
      return;
    }
    originalConsoleError.apply(console, args);
  };
}

const app =
  globalForFirebase._firebaseApp ??
  (getApps().length ? getApp() : initializeApp(firebaseConfig));
globalForFirebase._firebaseApp = app;

export const auth =
  globalForFirebase._firebaseAuth ?? getAuth(app);
globalForFirebase._firebaseAuth = auth;

let firestoreInstance = globalForFirebase._firestoreDb;

if (!firestoreInstance) {
  if (typeof window !== "undefined") {
    try {
      firestoreInstance = initializeFirestore(app, {
        localCache: persistentLocalCache({
          tabManager: persistentMultipleTabManager(),
        }),
      });
    } catch {
      firestoreInstance = getFirestore(app);
    }
  } else {
    firestoreInstance = getFirestore(app);
  }
  globalForFirebase._firestoreDb = firestoreInstance;
}

export const db = firestoreInstance;
export const storage =
  globalForFirebase._firebaseStorage ?? getStorage(app);
globalForFirebase._firebaseStorage = storage;

export default app;
