// The only module that knows where accounts and progress live.
//
// With Firebase values in `.env` it uses Auth and Firestore. Without them it
// runs in device mode: no login, and progress stays in this browser.

import { firebaseConfig } from '../firebase/config.js';
import { normalizeProgress, recordAttempt } from '../game/progress.js';

const LOCAL_KEY = 'feed-pandu:device-progress';

function createDeviceStore() {
  const read = () => {
    try {
      return JSON.parse(localStorage.getItem(LOCAL_KEY));
    } catch {
      return null;
    }
  };
  return {
    needsLogin: false,
    // A returning player is anyone with a save on this device.
    async currentUser() {
      return read() ? { id: 'device', email: null } : null;
    },
    async load() {
      return normalizeProgress(read());
    },
    async saveAttempt(_user, target, correct) {
      localStorage.setItem(LOCAL_KEY, JSON.stringify(recordAttempt(read(), target, correct)));
    },
    async signOut() {},
  };
}

async function createFirebaseStore() {
  // Loaded on demand so device mode does not download the Firebase SDK.
  const [{ initializeApp }, auth, fs] = await Promise.all([
    import('firebase/app'),
    import('firebase/auth'),
    import('firebase/firestore'),
  ]);
  const app = initializeApp(firebaseConfig);
  const authClient = auth.getAuth(app);
  // Keeps progress usable offline and sends it once the connection returns.
  const db = fs.initializeFirestore(app, {
    localCache: fs.persistentLocalCache({ tabManager: fs.persistentMultipleTabManager() }),
  });

  if (import.meta.env.VITE_USE_EMULATORS === 'true') {
    auth.connectAuthEmulator(authClient, 'http://127.0.0.1:9099', { disableWarnings: true });
    fs.connectFirestoreEmulator(db, '127.0.0.1', 8080);
  }

  const toUser = (user) => (user ? { id: user.uid, email: user.email } : null);
  const progressDoc = (user) => fs.doc(db, 'progress', user.id);

  return {
    needsLogin: true,
    // Firebase remembers the login on this browser by default.
    async currentUser() {
      await authClient.authStateReady();
      return toUser(authClient.currentUser);
    },
    async signIn(email, password) {
      return toUser((await auth.signInWithEmailAndPassword(authClient, email, password)).user);
    },
    async signUp(email, password) {
      return toUser((await auth.createUserWithEmailAndPassword(authClient, email, password)).user);
    },
    async signOut() {
      await auth.signOut(authClient);
    },
    async load(user) {
      const snapshot = await fs.getDoc(progressDoc(user));
      return normalizeProgress(snapshot.data());
    },
    // Adds to the saved counts instead of replacing them, so a second or
    // offline device never wipes out newer progress.
    async saveAttempt(user, target, correct) {
      const points = fs.increment(correct ? 1 : 0);
      await fs.setDoc(progressDoc(user), {
        stars: points,
        perNumber: { [target]: { correct: points, tries: fs.increment(1) } },
        updatedAt: fs.serverTimestamp(),
      }, { merge: true });
    },
  };
}

let storePromise;

export function getStore() {
  const configured = firebaseConfig.apiKey && firebaseConfig.projectId;
  storePromise ??= configured ? createFirebaseStore() : Promise.resolve(createDeviceStore());
  return storePromise;
}

export function loginErrorMessage(error) {
  switch (error?.code) {
    case 'auth/invalid-credential':
    case 'auth/user-not-found':
    case 'auth/wrong-password':
      return 'That email or password is not right. Please try again.';
    case 'auth/email-already-in-use':
      return 'That email already has an account. Choose "I have an account" to log in.';
    case 'auth/weak-password':
      return 'Please use a password with at least 6 characters.';
    case 'auth/invalid-email':
      return 'Please check the email address.';
    case 'auth/too-many-requests':
      return 'Too many tries. Please wait a minute and try again.';
    case 'auth/network-request-failed':
      return 'No internet connection. Please check it and try again.';
    default:
      return 'Something went wrong. Please try again.';
  }
}
