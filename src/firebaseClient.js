import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get, set, update, push, onValue, off } from 'firebase/database';
import {
  getAuth,
  GoogleAuthProvider,
  signInWithPopup,
  signInAnonymously,
  signOut,
  onAuthStateChanged,
} from 'firebase/auth';

const databaseURL = (import.meta.env.VITE_FIREBASE_DATABASE_URL || '').trim();
const inferredProjectId = (() => {
  const m = databaseURL.match(/^https?:\/\/([a-z0-9-]+?)(?:-default-rtdb)?\./i);
  return m ? m[1] : undefined;
})();

const projectId = (import.meta.env.VITE_FIREBASE_PROJECT_ID || '').trim() || inferredProjectId;
const authDomain =
  (import.meta.env.VITE_FIREBASE_AUTH_DOMAIN || '').trim() ||
  (projectId ? `${projectId}.firebaseapp.com` : undefined);

const firebaseConfig = {
  apiKey: (import.meta.env.VITE_FIREBASE_API_KEY || '').trim(),
  authDomain,
  projectId,
  databaseURL,
};

export const isFirebaseConfigured = Boolean(
  firebaseConfig.apiKey && firebaseConfig.databaseURL
);

const app = isFirebaseConfigured ? initializeApp(firebaseConfig) : null;
const db = app ? getDatabase(app) : null;
const auth = app ? getAuth(app) : null;

// --- Authentification (Google + Mode Invité) ---
export function onUserAuthChange(callback) {
  if (!auth) {
    callback(null);
    return () => {};
  }
  return onAuthStateChanged(auth, callback);
}

export async function signInWithGoogle() {
  if (!auth) return { error: 'Firebase non configuré.' };
  try {
    const provider = new GoogleAuthProvider();
    const res = await signInWithPopup(auth, provider);
    return { user: res.user };
  } catch (err) {
    return { error: err.message };
  }
}

export async function signInAsGuest() {
  if (!auth) return { guest: true };
  try {
    const res = await signInAnonymously(auth);
    return { user: res.user, guest: true };
  } catch {
    // Si l'auth anonyme n'est pas activée dans Firebase, on reste en mode invité local sans bloquer
    return { guest: true };
  }
}

export async function logoutUser() {
  if (!auth) return;
  try {
    await signOut(auth);
  } catch {
    // ignore
  }
}

// --- Énigmes en ligne (Firebase Realtime Database) ---
export async function fetchRemotePuzzles() {
  if (!db) return [];
  try {
    const snap = await get(ref(db, 'puzzles'));
    if (!snap.exists()) return [];
    const val = snap.val();
    return Object.values(val || {});
  } catch (err) {
    console.warn('Firebase fetchRemotePuzzles:', err.message);
    return [];
  }
}

export async function addRemotePuzzle(category, text, isFinal = false) {
  if (!db) return { ok: false, offline: true };
  try {
    await push(ref(db, 'puzzles'), {
      category: category.toUpperCase().trim(),
      text: text.toUpperCase().trim(),
      is_final: Boolean(isFinal),
      createdAt: Date.now(),
    });
    return { ok: true };
  } catch (err) {
    return { ok: false, error: err.message };
  }
}

// --- Salles Multijoueur Temps Réel ---
export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function createOnlineRoom(hostId, hostName) {
  if (!db) {
    return {
      error: 'Firebase non configuré (ajoutez VITE_FIREBASE_API_KEY et VITE_FIREBASE_DATABASE_URL sur Vercel).',
    };
  }
  const code = generateRoomCode();
  const room = {
    code,
    host_id: hostId,
    status: 'lobby',
    players: [{ id: hostId, name: hostName, isHost: true }],
    game_state: null,
    updatedAt: Date.now(),
  };
  try {
    await set(ref(db, `rooms/${code}`), room);
    return { room };
  } catch (err) {
    return { error: err.message };
  }
}

export async function joinOnlineRoom(code, playerId, playerName) {
  if (!db) return { error: 'Firebase non configuré.' };
  const cleanCode = code.toUpperCase().trim();
  const roomRef = ref(db, `rooms/${cleanCode}`);
  try {
    const snap = await get(roomRef);
    if (!snap.exists()) return { error: 'Salle introuvable. Vérifiez le code.' };
    const room = snap.val();
    if (room.status !== 'lobby') return { error: 'Cette émission a déjà commencé.' };

    const players = Array.isArray(room.players) ? [...room.players] : [];
    if (players.length >= 3 && !players.some((p) => p.id === playerId)) {
      return { error: 'La salle est complète (3 candidats max).' };
    }
    if (!players.some((p) => p.id === playerId)) {
      players.push({ id: playerId, name: playerName, isHost: false });
      await update(roomRef, { players, updatedAt: Date.now() });
      room.players = players;
    }
    return { room };
  } catch (err) {
    return { error: err.message };
  }
}

export async function updateOnlineRoom(code, patch) {
  if (!db) return;
  try {
    await update(ref(db, `rooms/${code}`), { ...patch, updatedAt: Date.now() });
  } catch (err) {
    console.warn('Firebase updateOnlineRoom:', err.message);
  }
}

export function subscribeToRoom(code, onUpdate) {
  if (!db) return null;
  const roomRef = ref(db, `rooms/${code}`);
  const handler = (snap) => {
    if (snap.exists()) onUpdate(snap.val());
  };
  onValue(roomRef, handler);
  return () => off(roomRef, 'value', handler);
}
