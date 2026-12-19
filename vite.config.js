import { defineConfig, loadEnv } from 'vite';

export default defineConfig(({ command, mode }) => {
  // Without these the game has no login, so never build a live version that way.
  const env = loadEnv(mode, process.cwd());
  if (command === 'build' && !(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID)) {
    throw new Error('Firebase settings are missing. Copy .env.example to .env and fill it in.');
  }
  return {};
});
