// Firebase web app configuration.
//
// Values are read from Vite env vars (see .env.example). Create a local
// `.env` file with your project's values once the Firebase project exists.
// The Firebase project has NOT been created yet, so every value is empty.
//
// Note: Firebase web config is not a secret, but keeping it in env vars
// keeps the repo free of project-specific values. Access control is enforced
// by Auth and Firestore security rules, not by hiding these keys.

export const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY ?? '',
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN ?? '',
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID ?? '',
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET ?? '',
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID ?? '',
  appId: import.meta.env.VITE_FIREBASE_APP_ID ?? '',
};
