import { initializeApp, getApps, getApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore } from "firebase/firestore";

// Firebase Configuration with default placeholders for existing Android / Web project sync.
// Users can provide env variables or configure custom keys directly in Platform Settings.
export const defaultFirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY || "AIzaSyDmXxIgm39senzNZDu9RUioDwhFwJDpYzU",
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || "mediassess-ai.firebaseapp.com",
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID || "mediassess-ai",
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET || "mediassess-ai.firebasestorage.app",
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID || "696938510870",
  appId: import.meta.env.VITE_FIREBASE_APP_ID || "1:696938510870:android:79fd02e5c72056ff4a5337"
};

// Retrieve custom saved firebase config if user updated it in settings
export function getStoredFirebaseConfig() {
  try {
    const saved = localStorage.getItem("pedipredict_firebase_config");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed.apiKey && parsed.projectId) {
        return parsed;
      }
    }
  } catch (e) {
    console.warn("Could not parse saved Firebase config from localStorage", e);
  }
  return defaultFirebaseConfig;
}

export const firebaseConfig = getStoredFirebaseConfig();

// Check if config uses valid real credentials vs placeholders
export const isConfigured = Boolean(
  firebaseConfig.apiKey &&
  !firebaseConfig.apiKey.includes("YOUR_") &&
  firebaseConfig.projectId &&
  !firebaseConfig.projectId.includes("YOUR_")
);

// Initialize Firebase App
let app;
try {
  if (!getApps().length) {
    app = initializeApp(firebaseConfig);
  } else {
    app = getApp();
  }
} catch (error) {
  console.warn("Firebase initialization warning (running in demo or custom mode):", error);
  // Fallback initialization to avoid breaking runtime
  app = getApps().length ? getApp() : initializeApp(defaultFirebaseConfig, "fallbackApp");
}

export const auth = getAuth(app);
export const db = getFirestore(app);

export default app;
