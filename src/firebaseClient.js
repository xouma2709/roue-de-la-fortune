import { initializeApp } from 'firebase/app';
import { getDatabase, ref, get, set, update, remove, onValue, off } from 'firebase/database';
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

export const isFirebaseConfigured = Boolean(firebaseConfig.apiKey && firebaseConfig.databaseURL);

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

// --- Énigmes en lecture seule depuis Firebase (/puzzles) ---
export async function fetchRemotePuzzles() {
  if (!db) return null;
  try {
    const snap = await get(ref(db, 'puzzles'));
    return snap.exists() ? snap.val() : null;
  } catch (err) {
    console.warn('Firebase fetchRemotePuzzles:', err.message);
    return null;
  }
}

// --- Profil utilisateur & Code Ami unique ---
function makeFriendCode(name = 'JOU') {
  const prefix = (name || 'JOU').toUpperCase().replace(/[^A-Z]/g, '').slice(0, 3).padEnd(3, 'X');
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

export async function syncUserProfile(uid, name, photoURL = '') {
  if (!db || !uid) return null;
  const userRef = ref(db, `users/${uid}`);
  try {
    const snap = await get(userRef);
    let friendCode = snap.exists() ? snap.val().friendCode : null;
    if (!friendCode) {
      friendCode = makeFriendCode(name);
      await set(ref(db, `friend_codes/${friendCode}`), uid);
    }
    const profile = { uid, name, photoURL: photoURL || '', friendCode, updatedAt: Date.now() };
    await update(userRef, profile);
    return profile;
  } catch (err) {
    console.warn('syncUserProfile:', err.message);
    return null;
  }
}

// --- Système d'Amis ---
export async function sendFriendRequest(myUid, myName, targetCode) {
  if (!db) return { error: 'Firebase non configuré.' };
  const clean = targetCode.toUpperCase().trim();
  try {
    const codeSnap = await get(ref(db, `friend_codes/${clean}`));
    if (!codeSnap.exists()) return { error: 'Code ami introuvable.' };
    const targetUid = codeSnap.val();
    if (targetUid === myUid) return { error: 'Vous ne pouvez pas vous ajouter vous-même.' };

    await set(ref(db, `friend_requests/${targetUid}/${myUid}`), {
      fromUid: myUid,
      fromName: myName,
      createdAt: Date.now(),
    });
    return { ok: true };
  } catch (err) {
    return { error: err.message };
  }
}

export async function acceptFriendRequest(myUid, myName, fromUid, fromName) {
  if (!db) return;
  await update(ref(db), {
    [`friends/${myUid}/${fromUid}`]: { uid: fromUid, name: fromName, addedAt: Date.now() },
    [`friends/${fromUid}/${myUid}`]: { uid: myUid, name: myName, addedAt: Date.now() },
    [`friend_requests/${myUid}/${fromUid}`]: null,
  });
}

export async function rejectFriendRequest(myUid, fromUid) {
  if (!db) return;
  await remove(ref(db, `friend_requests/${myUid}/${fromUid}`));
}

export async function removeFriend(myUid, friendUid) {
  if (!db) return;
  await update(ref(db), {
    [`friends/${myUid}/${friendUid}`]: null,
    [`friends/${friendUid}/${myUid}`]: null,
  });
}

export async function sendRoomInvite(friendUid, fromName, roomCode) {
  if (!db) return;
  await set(ref(db, `invites/${friendUid}/${roomCode}`), {
    roomCode,
    fromName,
    createdAt: Date.now(),
  });
}

export async function clearRoomInvite(myUid, roomCode) {
  if (!db) return;
  await remove(ref(db, `invites/${myUid}/${roomCode}`));
}

export function subscribeFriendsData(myUid, { onFriends, onRequests, onInvites }) {
  if (!db || !myUid) return () => {};
  const fRef = ref(db, `friends/${myUid}`);
  const rRef = ref(db, `friend_requests/${myUid}`);
  const iRef = ref(db, `invites/${myUid}`);

  const fHandler = (s) => onFriends(s.exists() ? Object.values(s.val()) : []);
  const rHandler = (s) => onRequests(s.exists() ? Object.values(s.val()) : []);
  const iHandler = (s) => onInvites(s.exists() ? Object.values(s.val()) : []);

  onValue(fRef, fHandler);
  onValue(rRef, rHandler);
  onValue(iRef, iHandler);

  return () => {
    off(fRef, 'value', fHandler);
    off(rRef, 'value', rHandler);
    off(iRef, 'value', iHandler);
  };
}

// --- Salles Multijoueur & Parties Privées ---
export function generateRoomCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export async function createOnlineRoom(hostId, hostName, isPrivate = true) {
  if (!db) return { error: 'Firebase non configuré.' };
  const code = generateRoomCode();
  const room = {
    code,
    host_id: hostId,
    is_private: Boolean(isPrivate),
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

// --- Matchmaking Public en ligne ---
export async function findOrCreateMatchmakingRoom(playerId, playerName) {
  if (!db) return { error: 'Firebase non configuré.' };
  try {
    const snap = await get(ref(db, 'rooms'));
    const now = Date.now();
    if (snap.exists()) {
      const rooms = Object.values(snap.val() || {});
      const openRoom = rooms.find(
        (r) =>
          r &&
          r.is_private === false &&
          r.status === 'lobby' &&
          Array.isArray(r.players) &&
          r.players.length < 3 &&
          now - (r.updatedAt || 0) < 5 * 60 * 1000
      );
      if (openRoom) {
        return await joinOnlineRoom(openRoom.code, playerId, playerName);
      }
    }
    return await createOnlineRoom(playerId, playerName, false);
  } catch (err) {
    return { error: err.message };
  }
}

// --- Statistiques joueur & Classement ---
export async function loadRemoteStats(uid) {
  if (!db || !uid) return null;
  try {
    const snap = await get(ref(db, `users/${uid}/stats`));
    return snap.exists() ? snap.val() : null;
  } catch {
    return null;
  }
}

export async function saveRemoteStats(uid, stats) {
  if (!db || !uid) return;
  try {
    await set(ref(db, `users/${uid}/stats`), { ...stats, updatedAt: Date.now() });
  } catch {
    // ignore
  }
}

export async function fetchLeaderboard(limit = 5) {
  if (!db) return [];
  try {
    const snap = await get(ref(db, 'users'));
    if (!snap.exists()) return [];
    const users = Object.values(snap.val() || {});
    return users
      .filter((u) => u && u.name && u.stats && (u.stats.totalEarnings || 0) > 0)
      .sort((a, b) => (b.stats.totalEarnings || 0) - (a.stats.totalEarnings || 0))
      .slice(0, limit)
      .map((u) => ({
        name: u.name,
        totalEarnings: u.stats.totalEarnings || 0,
        wins: u.stats.wins || 0,
      }));
  } catch {
    return [];
  }
}
