import './ui/styles.css';
import { getStore } from './services/store.js';

// Firebase and the game engine download side by side, so the first screen is
// ready sooner. The menu reports a failed connection, so it is ignored here.
getStore().catch(() => {});
import('./startGame.js');
