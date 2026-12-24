import './style.css';
import {
  normalizeFrench,
  pickTossUpPuzzle,
  pickClassicPuzzle,
  pickFinalPuzzle,
  mergeRemotePuzzles,
} from './puzzles.js';
import {
  VOWEL_COST,
  TOSSUP_REWARD,
  MIN_ROUND_WIN,
  GIFT_VALUE,
  FINAL_GIVEN_LETTERS,
  CONSONANTS,
  VOWELS,
  getWheelSegments,
  FINAL_WHEEL_ENVELOPES,
} from './wheelData.js';
import { sound } from './sound.js';
import { WheelRenderer } from './wheelCanvas.js';
import { renderBoard } from './board.js';
import {
  isFirebaseConfigured,
  onUserAuthChange,
  signInWithGoogle,
  signInAsGuest,
  logoutUser,
  fetchRemotePuzzles,
  syncUserProfile,
  sendFriendRequest,
  acceptFriendRequest,
  rejectFriendRequest,
  removeFriend,
  sendRoomInvite,
  clearRoomInvite,
  subscribeFriendsData,
  createOnlineRoom,
  joinOnlineRoom,
  updateOnlineRoom,
  subscribeToRoom,
  findOrCreateMatchmakingRoom,
  loadRemoteStats,
  saveRemoteStats,
  fetchLeaderboard,
} from './firebaseClient.js';

// --- Enregistrement PWA Service Worker & Install prompt ---
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {});
  });
}

let deferredInstallPrompt = null;
const btnInstall = document.getElementById('btn-install');
const btnInstallHome = document.getElementById('btn-install-home');
const modalInstall = document.getElementById('modal-install');
const modalInstallDesc = document.getElementById('modal-install-desc');
const btnCloseInstall = document.getElementById('btn-close-install');

const isStandalone =
  window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

if (isStandalone) {
  btnInstall?.classList.add('hidden');
  btnInstallHome?.classList.add('hidden');
} else {
  btnInstall?.classList.remove('hidden');
}

window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredInstallPrompt = e;
  btnInstall?.classList.remove('hidden');
  btnInstallHome?.classList.remove('hidden');
});

window.addEventListener('appinstalled', () => {
  deferredInstallPrompt = null;
  btnInstall?.classList.add('hidden');
  btnInstallHome?.classList.add('hidden');
});

async function handleInstallClick() {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    const choice = await deferredInstallPrompt.userChoice;
    if (choice?.outcome === 'accepted') {
      deferredInstallPrompt = null;
      btnInstall?.classList.add('hidden');
      btnInstallHome?.classList.add('hidden');
    }
    return;
  }

  const isIOS = /iPad|iPhone|iPod/.test(navigator.userAgent) && !window.MSStream;
  modalInstallDesc.innerHTML = isIOS
    ? "Sur <strong>iPhone / iPad (Safari)</strong> : appuyez sur le bouton <strong>Partager ⬆️</strong> en bas de l'écran, puis choisissez <strong>« Sur l'écran d'accueil ➕ »</strong>."
    : "Sur <strong>Android (Chrome)</strong> : appuyez sur le menu <strong>⋮</strong> en haut à droite, puis choisissez <strong>« Installer l'application »</strong> ou <strong>« Ajouter à l'écran d'accueil »</strong>.";
  modalInstall.classList.remove('hidden');
}

btnInstall?.addEventListener('click', handleInstallClick);
btnInstallHome?.addEventListener('click', handleInstallClick);
btnCloseInstall?.addEventListener('click', () => modalInstall.classList.add('hidden'));

// --- Sélecteurs DOM ---
const el = {
  phaseBadge: document.getElementById('phase-badge'),
  btnStats: document.getElementById('btn-stats'),
  btnFriends: document.getElementById('btn-friends'),
  friendsBadge: document.getElementById('friends-badge'),
  btnRules: document.getElementById('btn-rules'),
  btnMute: document.getElementById('btn-mute'),
  screenHome: document.getElementById('screen-home'),
  screenGame: document.getElementById('screen-game'),
  authLoggedOut: document.getElementById('auth-logged-out'),
  authLoggedIn: document.getElementById('auth-logged-in'),
  btnGoogleLogin: document.getElementById('btn-google-login'),
  btnGuestMode: document.getElementById('btn-guest-mode'),
  authAvatar: document.getElementById('auth-avatar'),
  authUserLabel: document.getElementById('auth-user-label'),
  btnLogout: document.getElementById('btn-logout'),
  modeSolo: document.getElementById('mode-solo'),
  modeLocal: document.getElementById('mode-local'),
  modeOnline: document.getElementById('mode-online'),
  localCountGroup: document.getElementById('local-count-group'),
  onlinePanel: document.getElementById('online-panel'),
  onlineStatusBadge: document.getElementById('online-status-badge'),
  onlineJoinRow: document.getElementById('online-join-row'),
  btnMatchmaking: document.getElementById('btn-matchmaking'),
  btnCreateRoom: document.getElementById('btn-create-room'),
  inputRoomCode: document.getElementById('input-room-code'),
  btnJoinRoom: document.getElementById('btn-join-room'),
  onlineLobby: document.getElementById('online-lobby'),
  lobbyCodeDisplay: document.getElementById('lobby-code-display'),
  btnInviteFriends: document.getElementById('btn-invite-friends'),
  lobbyPlayersList: document.getElementById('lobby-players-list'),
  btnStartOnline: document.getElementById('btn-start-online'),
  lobbyWaitMsg: document.getElementById('lobby-wait-msg'),
  inputP1: document.getElementById('input-p1'),
  inputP2: document.getElementById('input-p2'),
  inputP3: document.getElementById('input-p3'),
  heroPresenterAvatar: document.getElementById('hero-presenter-avatar'),
  heroPresenterLabel: document.getElementById('hero-presenter-label'),
  gamePresenterAvatar: document.getElementById('game-presenter-avatar'),
  btnStartGame: document.getElementById('btn-start-game'),

  modalStats: document.getElementById('modal-stats'),
  statsGrid: document.getElementById('stats-grid'),
  leaderboardSection: document.getElementById('leaderboard-section'),
  leaderboardList: document.getElementById('leaderboard-list'),
  btnCloseStats: document.getElementById('btn-close-stats'),

  modalFriends: document.getElementById('modal-friends'),
  friendsAuthHint: document.getElementById('friends-auth-hint'),
  friendsContent: document.getElementById('friends-content'),
  myFriendCode: document.getElementById('my-friend-code'),
  btnCopyCode: document.getElementById('btn-copy-code'),
  addFriendForm: document.getElementById('add-friend-form'),
  inputFriendCode: document.getElementById('input-friend-code'),
  friendFeedback: document.getElementById('friend-feedback'),
  invitesSection: document.getElementById('invites-section'),
  invitesList: document.getElementById('invites-list'),
  requestsSection: document.getElementById('requests-section'),
  requestsList: document.getElementById('requests-list'),
  friendsList: document.getElementById('friends-list'),
  btnCloseFriends: document.getElementById('btn-close-friends'),

  scoreboard: document.getElementById('scoreboard'),
  categoryName: document.getElementById('category-name'),
  timerPill: document.getElementById('timer-pill'),
  puzzleBoard: document.getElementById('puzzle-board'),
  hostBanner: document.getElementById('host-banner'),

  wheelView: document.getElementById('wheel-view'),
  wheelCanvas: document.getElementById('wheel-canvas'),
  btnSpin: document.getElementById('btn-spin'),
  btnBuyVowel: document.getElementById('btn-buy-vowel'),
  btnSolve: document.getElementById('btn-solve'),

  tossupView: document.getElementById('tossup-view'),
  tossupBuzzers: document.getElementById('tossup-buzzers'),

  keyboardView: document.getElementById('keyboard-view'),
  keyboardTitle: document.getElementById('keyboard-title'),
  keyboardGrid: document.getElementById('keyboard-grid'),
  btnCancelKeyboard: document.getElementById('btn-cancel-keyboard'),

  finalPickView: document.getElementById('final-pick-view'),
  finalPickTitle: document.getElementById('final-pick-title'),
  finalPickStatus: document.getElementById('final-pick-status'),
  finalKeyboardGrid: document.getElementById('final-keyboard-grid'),

  finalSolveView: document.getElementById('final-solve-view'),
  finalSolveForm: document.getElementById('final-solve-form'),
  finalSolveInput: document.getElementById('final-solve-input'),

  modalSolve: document.getElementById('modal-solve'),
  modalSolveTitle: document.getElementById('modal-solve-title'),
  modalSolveCat: document.getElementById('modal-solve-cat'),
  modalSolvePreview: document.getElementById('modal-solve-preview'),
  solveForm: document.getElementById('solve-form'),
  solveInput: document.getElementById('solve-input'),
  btnSolveCancel: document.getElementById('btn-solve-cancel'),

  modalChoice: document.getElementById('modal-choice'),
  modalChoiceTitle: document.getElementById('modal-choice-title'),
  modalChoiceDesc: document.getElementById('modal-choice-desc'),
  modalChoiceActions: document.getElementById('modal-choice-actions'),

  modalRules: document.getElementById('modal-rules'),
  btnCloseRules: document.getElementById('btn-close-rules'),

  modalSummary: document.getElementById('modal-summary'),
  modalSummaryTitle: document.getElementById('modal-summary-title'),
  modalSummaryAnswer: document.getElementById('modal-summary-answer'),
  modalSummaryDesc: document.getElementById('modal-summary-desc'),
  btnSummaryNext: document.getElementById('btn-summary-next'),
};

// --- Présentateur officiel : Arthur (mascotte 3D intégrée) ---
function getPresenterName() {
  return 'Arthur';
}

// --- État global de la partie ---
const state = {
  mode: 'solo', // 'solo' | 'local'
  localCount: 2,
  players: [],
  activePlayer: 0,
  phase: 'home', // 'home' | 'tossup' | 'round' | 'final_spin' | 'final_pick' | 'final_solve'
  roundNumber: 0, // 1..3
  usedPuzzles: new Set(),
  currentPuzzle: null,
  revealed: new Set(),
  usedLetters: new Set(),
  pendingSegment: null,
  tossupTimer: null,
  tossupPool: [],
  tossupBuzzedPlayer: null,
  finalEnvelopeValue: 0,
  finalChosenConsonants: [],
  finalChosenVowel: null,
  finalTimer: null,
  finalSecondsLeft: 15,
  aiTimeout: null,
  summaryCallback: null,
  // Multijoueur en ligne (Supabase Realtime)
  myPlayerId: localStorage.getItem('roue_player_id') || (() => {
    const id = 'p_' + Math.random().toString(36).slice(2, 10);
    localStorage.setItem('roue_player_id', id);
    return id;
  })(),
  onlineRoomCode: null,
  isOnlineHost: false,
  onlineChannel: null,
};

const wheel = new WheelRenderer(el.wheelCanvas, handleWheelResult);
wheel.onSwipeSpin = (power) => triggerSpin(power);
window.addEventListener('resize', () => wheel.resize());

// --- Chargement des énigmes en lecture seule depuis Firebase ---
if (isFirebaseConfigured) {
  fetchRemotePuzzles().then((remote) => mergeRemotePuzzles(remote));
}

// --- Authentification Google + Mode Invité + Amis ---
let unsubFriends = null;
let myFriends = [];
let myRequests = [];
let myInvites = [];
let currentGoogleUser = null;

function updateFriendsBadge() {
  const count = myRequests.length + myInvites.length;
  el.friendsBadge?.classList.toggle('hidden', count === 0);
}

function renderFriendsModal() {
  if (!currentGoogleUser) {
    el.friendsAuthHint.classList.remove('hidden');
    el.friendsContent.classList.add('hidden');
    return;
  }
  el.friendsAuthHint.classList.add('hidden');
  el.friendsContent.classList.remove('hidden');

  // Invitations privées reçues
  el.invitesSection.classList.toggle('hidden', myInvites.length === 0);
  el.invitesList.innerHTML = myInvites
    .map(
      (inv) => `
      <li class="friend-item">
        <span><strong>${inv.fromName}</strong> vous invite (${inv.roomCode})</span>
        <button class="btn-primary btn-xs" data-join-invite="${inv.roomCode}">Rejoindre</button>
      </li>`
    )
    .join('');

  el.invitesList.querySelectorAll('[data-join-invite]').forEach((btn) => {
    btn.onclick = async () => {
      const code = btn.dataset.joinInvite;
      await clearRoomInvite(state.myPlayerId, code);
      el.modalFriends.classList.add('hidden');
      state.mode = 'online';
      updateSetupUI();
      el.inputRoomCode.value = code;
      el.btnJoinRoom.click();
    };
  });

  // Demandes d'amis reçues
  el.requestsSection.classList.toggle('hidden', myRequests.length === 0);
  el.requestsList.innerHTML = myRequests
    .map(
      (req) => `
      <li class="friend-item">
        <span>${req.fromName}</span>
        <div class="friend-item-actions">
          <button class="btn-accent btn-xs" data-accept-uid="${req.fromUid}" data-accept-name="${req.fromName}">✓</button>
          <button class="btn-ghost btn-xs" data-reject-uid="${req.fromUid}">✕</button>
        </div>
      </li>`
    )
    .join('');

  el.requestsList.querySelectorAll('[data-accept-uid]').forEach((btn) => {
    btn.onclick = () =>
      acceptFriendRequest(
        state.myPlayerId,
        el.inputP1.value.trim() || currentGoogleUser.displayName || 'Joueur',
        btn.dataset.acceptUid,
        btn.dataset.acceptName
      );
  });
  el.requestsList.querySelectorAll('[data-reject-uid]').forEach((btn) => {
    btn.onclick = () => rejectFriendRequest(state.myPlayerId, btn.dataset.rejectUid);
  });

  // Liste des amis
  if (!myFriends.length) {
    el.friendsList.innerHTML = '<li class="friend-item"><span>Aucun ami pour le moment. Partagez votre Code Ami !</span></li>';
  } else {
    el.friendsList.innerHTML = myFriends
      .map(
        (f) => `
        <li class="friend-item">
          <span>${f.name}</span>
          <div class="friend-item-actions">
            ${state.onlineRoomCode ? `<button class="btn-secondary btn-xs" data-invite-uid="${f.uid}">Inviter</button>` : ''}
            <button class="btn-ghost btn-xs" data-remove-uid="${f.uid}" title="Supprimer">✕</button>
          </div>
        </li>`
      )
      .join('');

    el.friendsList.querySelectorAll('[data-invite-uid]').forEach((btn) => {
      btn.onclick = async () => {
        await sendRoomInvite(
          btn.dataset.inviteUid,
          el.inputP1.value.trim() || 'Ami',
          state.onlineRoomCode
        );
        btn.textContent = 'Envoyé ✓';
        btn.disabled = true;
      };
    });
    el.friendsList.querySelectorAll('[data-remove-uid]').forEach((btn) => {
      btn.onclick = () => removeFriend(state.myPlayerId, btn.dataset.removeUid);
    });
  }
}

function renderAuthState(user, isGuest = false) {
  if (unsubFriends) {
    unsubFriends();
    unsubFriends = null;
  }

  if (user && !user.isAnonymous) {
    currentGoogleUser = user;
    state.myPlayerId = user.uid;
    const firstName = (user.displayName || 'Joueur').split(' ')[0].slice(0, 14);
    el.inputP1.value = firstName;
    el.authUserLabel.textContent = user.displayName || user.email || 'Connecté (Google)';
    if (user.photoURL) {
      el.authAvatar.src = user.photoURL;
      el.authAvatar.classList.remove('hidden');
    } else {
      el.authAvatar.classList.add('hidden');
    }
    el.authLoggedOut.classList.add('hidden');
    el.authLoggedIn.classList.remove('hidden');

    syncUserProfile(user.uid, firstName, user.photoURL || '').then((profile) => {
      if (profile?.friendCode) el.myFriendCode.textContent = profile.friendCode;
    });
    unsubFriends = subscribeFriendsData(user.uid, {
      onFriends: (list) => {
        myFriends = list;
        renderFriendsModal();
      },
      onRequests: (list) => {
        myRequests = list;
        updateFriendsBadge();
        renderFriendsModal();
      },
      onInvites: (list) => {
        myInvites = list;
        updateFriendsBadge();
        renderFriendsModal();
      },
    });
  } else if (isGuest || (user && user.isAnonymous)) {
    currentGoogleUser = null;
    if (user?.uid) state.myPlayerId = user.uid;
    el.authUserLabel.textContent = 'Mode Invité';
    el.authAvatar.classList.add('hidden');
    el.authLoggedOut.classList.add('hidden');
    el.authLoggedIn.classList.remove('hidden');
  } else {
    currentGoogleUser = null;
    el.authLoggedOut.classList.remove('hidden');
    el.authLoggedIn.classList.add('hidden');
  }
  renderFriendsModal();
}

onUserAuthChange((user) => {
  if (user) renderAuthState(user, user.isAnonymous);
});

el.btnGoogleLogin.addEventListener('click', async () => {
  if (!isFirebaseConfigured) {
    el.authUserLabel.textContent = 'Mode Invité (Firebase non configuré)';
    renderAuthState(null, true);
    return;
  }
  const { user, error } = await signInWithGoogle();
  if (error) {
    alert(`Connexion Google impossible : ${error}`);
    return;
  }
  if (user) renderAuthState(user, false);
});

el.btnGuestMode.addEventListener('click', async () => {
  const res = await signInAsGuest();
  renderAuthState(res.user || null, true);
});

el.btnLogout.addEventListener('click', async () => {
  await logoutUser();
  renderAuthState(null, false);
});

// --- Helpers UI & Mascotte Arthur ---
const fmtMoney = (n) => `${n.toLocaleString('fr-FR')} €`;

function setHostMessage(msg, mood = 'speaking') {
  const name = getPresenterName();
  el.hostBanner.textContent = name ? `${name} : « ${msg} »` : msg;
  el.gamePresenterAvatar.classList.remove('is-speaking', 'is-celebrating', 'is-shocked');
  void el.gamePresenterAvatar.offsetWidth;
  if (mood === 'celebrate') el.gamePresenterAvatar.classList.add('is-celebrating');
  else if (mood === 'shock') el.gamePresenterAvatar.classList.add('is-shocked');
  else el.gamePresenterAvatar.classList.add('is-speaking');
}

function isMyOnlineTurn() {
  if (state.mode !== 'online') return true;
  const active = state.players[state.activePlayer];
  return Boolean(active && active.id === state.myPlayerId);
}

function getMaskedPuzzlePreview() {
  if (!state.currentPuzzle) return '';
  return [...state.currentPuzzle.text]
    .map((ch) => (ch === ' ' ? '  ' : state.revealed.has(ch) ? ch : '_'))
    .join(' ');
}

function syncOnlineState(hostMsg = null, extra = {}) {
  if (state.mode !== 'online' || !state.onlineRoomCode) return;
  updateOnlineRoom(state.onlineRoomCode, {
    status: state.phase === 'home' ? 'finished' : 'playing',
    game_state: {
      phase: state.phase,
      roundNumber: state.roundNumber,
      activePlayer: state.activePlayer,
      players: state.players,
      currentPuzzle: state.currentPuzzle,
      revealed: [...state.revealed],
      usedLetters: [...state.usedLetters],
      hostMsg: hostMsg || el.hostBanner.textContent,
      updatedBy: state.myPlayerId,
      ...extra,
    },
  });
}

const letterRevealView = document.getElementById('letter-reveal-view');
const revealPlayerLabel = document.getElementById('reveal-player-label');
const revealTile = document.getElementById('reveal-tile');
const revealLetter = document.getElementById('reveal-letter');
const revealCount = document.getElementById('reveal-count');
const revealGain = document.getElementById('reveal-gain');
let lastSeenRevealId = null;

function showPlayView(viewName) {
  el.wheelView.classList.toggle('hidden', viewName !== 'wheel');
  letterRevealView?.classList.toggle('hidden', viewName !== 'letter_reveal');
  el.tossupView.classList.toggle('hidden', viewName !== 'tossup');
  el.keyboardView.classList.toggle('hidden', viewName !== 'keyboard');
  el.finalPickView.classList.toggle('hidden', viewName !== 'final_pick');
  el.finalSolveView.classList.toggle('hidden', viewName !== 'final_solve');
  if (viewName === 'wheel') {
    requestAnimationFrame(() => wheel.resize());
  }
}

function showLetterReveal(playerName, letter, count, gainText, isHit) {
  if (!letterRevealView) return;
  revealPlayerLabel.textContent = `${playerName} propose`;
  revealLetter.textContent = letter;
  revealCount.textContent = count > 0 ? `×${count}` : '✕';
  revealGain.textContent = gainText;
  revealTile.classList.toggle('is-miss', !isHit);
  revealGain.classList.toggle('is-miss', !isHit);
  // Relancer l'animation pop
  revealTile.style.animation = 'none';
  void revealTile.offsetWidth;
  revealTile.style.animation = '';
  showPlayView('letter_reveal');
}

function renderScoreboard() {
  el.scoreboard.className = `scoreboard ${state.players.length === 2 ? 'cols-2' : ''}`;
  el.scoreboard.innerHTML = state.players
    .map((p, idx) => {
      const active = idx === state.activePlayer && state.phase !== 'tossup';
      const isMe = state.mode === 'online' ? p.id === state.myPlayerId : !p.isAI;
      const turnBadge = active
        ? `<div class="turn-pill ${isMe ? 'is-me' : ''}">${isMe ? '▶ À VOUS' : '▶ EN JEU'}</div>`
        : '';
      return `
        <div class="player-card ${active ? 'is-active' : ''}">
          ${turnBadge}
          <div class="player-name">${p.name}</div>
          <div class="player-round-score">${fmtMoney(p.roundBank)}</div>
          <div class="player-total-score">Total : ${fmtMoney(p.totalBank)}</div>
          <div class="player-badges">
            ${p.jokers > 0 ? `<span class="badge-mini">JOKER ×${p.jokers}</span>` : ''}
            ${p.hasGift ? `<span class="badge-mini gift">CADEAU</span>` : ''}
          </div>
        </div>
      `;
    })
    .join('');
}

function refreshBoard(newChar = null) {
  if (!state.currentPuzzle) return;
  el.categoryName.textContent = state.currentPuzzle.category;
  renderBoard(el.puzzleBoard, state.currentPuzzle.text, state.revealed, newChar);
}

// --- Disposition clavier (ABC ou AZERTY, mémorisée) ---
const KB_LAYOUT_KEY = 'roue_keyboard_layout';
let keyboardLayout = localStorage.getItem(KB_LAYOUT_KEY) || 'azerty';
const AZERTY_ALL = 'AZERTYUIOPQSDFGHJKLMWXCVBN'.split('');
const AZERTY_CONSONANTS = AZERTY_ALL.filter((l) => CONSONANTS.includes(l));
const AZERTY_VOWELS = AZERTY_ALL.filter((l) => VOWELS.includes(l));

const btnToggleKb = document.getElementById('btn-toggle-kb');
const btnToggleKbFinal = document.getElementById('btn-toggle-kb-final');
let lastKeyboardArgs = null;

function syncKeyboardToggleLabels() {
  const label = keyboardLayout === 'azerty' ? 'Clavier : AZERTY' : 'Clavier : ABC';
  if (btnToggleKb) btnToggleKb.textContent = label;
  if (btnToggleKbFinal) btnToggleKbFinal.textContent = label;
}
syncKeyboardToggleLabels();

function toggleKeyboardLayout() {
  keyboardLayout = keyboardLayout === 'azerty' ? 'abc' : 'azerty';
  localStorage.setItem(KB_LAYOUT_KEY, keyboardLayout);
  syncKeyboardToggleLabels();
  if (!el.keyboardView.classList.contains('hidden') && lastKeyboardArgs) {
    openLetterKeyboard(...lastKeyboardArgs);
  }
  if (!el.finalPickView.classList.contains('hidden')) {
    renderFinalPickKeyboard();
  }
}

btnToggleKb?.addEventListener('click', toggleKeyboardLayout);
btnToggleKbFinal?.addEventListener('click', toggleKeyboardLayout);

function hasUnrevealedConsonants() {
  if (!state.currentPuzzle) return false;
  return [...state.currentPuzzle.text].some((ch) => CONSONANTS.includes(ch) && !state.revealed.has(ch));
}

function hasUnrevealedVowels() {
  if (!state.currentPuzzle) return false;
  return [...state.currentPuzzle.text].some((ch) => VOWELS.includes(ch) && !state.revealed.has(ch));
}

function updateActionButtons() {
  const player = state.players[state.activePlayer];
  const isHumanTurn = player && !player.isAI && !wheel.isSpinning && isMyOnlineTurn();
  const remainingVowels = hasUnrevealedVowels();
  const remainingConsonants = hasUnrevealedConsonants();

  if (state.phase === 'final_spin') {
    el.btnSpin.textContent = 'TOURNER LA PETITE ROUE';
    el.btnSpin.disabled = !isHumanTurn;
    el.btnBuyVowel.classList.add('hidden');
    el.btnSolve.classList.add('hidden');
    el.wheelCanvas.dataset.disabled = String(!isHumanTurn);
    return;
  }

  el.btnSpin.textContent = remainingConsonants ? 'TOURNER' : 'PLUS DE CONSONNES';
  el.btnBuyVowel.classList.remove('hidden');
  el.btnSolve.classList.remove('hidden');

  el.btnSpin.disabled = !isHumanTurn || !remainingConsonants;
  el.btnBuyVowel.disabled = !isHumanTurn || player.roundBank < VOWEL_COST || !remainingVowels;
  el.btnSolve.disabled = !isHumanTurn;
  el.wheelCanvas.dataset.disabled = String(el.btnSpin.disabled);
}

function openChoiceModal(title, desc, buttons) {
  el.modalChoiceTitle.textContent = title;
  el.modalChoiceDesc.textContent = desc;
  el.modalChoiceActions.innerHTML = '';
  buttons.forEach((b) => {
    const btn = document.createElement('button');
    btn.className = b.variant || 'btn-primary';
    btn.textContent = b.label;
    btn.onclick = () => {
      el.modalChoice.classList.add('hidden');
      b.onClick();
    };
    el.modalChoiceActions.appendChild(btn);
  });
  el.modalChoice.classList.remove('hidden');
}

function openSummaryModal(title, answer, desc, btnLabel, onNext) {
  el.modalSummaryTitle.textContent = title;
  el.modalSummaryAnswer.textContent = answer;
  el.modalSummaryDesc.textContent = desc;
  el.btnSummaryNext.textContent = btnLabel;
  state.summaryCallback = onNext;
  el.modalSummary.classList.remove('hidden');
}

// --- Configuration écran d'accueil ---
function updateSetupUI() {
  el.modeSolo.classList.toggle('is-active', state.mode === 'solo');
  el.modeLocal.classList.toggle('is-active', state.mode === 'local');
  el.modeOnline.classList.toggle('is-active', state.mode === 'online');
  el.localCountGroup.classList.toggle('hidden', state.mode !== 'local');
  el.onlinePanel.classList.toggle('hidden', state.mode !== 'online');
  el.btnStartGame.classList.toggle('hidden', state.mode === 'online');

  el.inputP2.classList.toggle('hidden', state.mode !== 'local');
  el.inputP3.classList.toggle('hidden', state.mode !== 'local' || state.localCount < 3);

  if (state.mode === 'online') {
    el.onlineStatusBadge.textContent = isFirebaseConfigured
      ? '🟢 Firebase Realtime connecté'
      : '⚠️ Ajoutez VITE_FIREBASE_API_KEY et VITE_FIREBASE_DATABASE_URL sur Vercel';
  }
}

el.modeSolo.addEventListener('click', () => {
  state.mode = 'solo';
  updateSetupUI();
});

el.modeLocal.addEventListener('click', () => {
  state.mode = 'local';
  updateSetupUI();
});

el.modeOnline.addEventListener('click', () => {
  state.mode = 'online';
  updateSetupUI();
});

// --- Modale Amis & Parties privées ---
el.btnFriends.addEventListener('click', () => {
  renderFriendsModal();
  el.friendFeedback.classList.add('hidden');
  el.modalFriends.classList.remove('hidden');
});

el.btnCloseFriends.addEventListener('click', () => el.modalFriends.classList.add('hidden'));

el.btnInviteFriends.addEventListener('click', () => {
  renderFriendsModal();
  el.modalFriends.classList.remove('hidden');
});

el.btnCopyCode.addEventListener('click', () => {
  const code = el.myFriendCode.textContent;
  if (code && navigator.clipboard) {
    navigator.clipboard.writeText(code).catch(() => {});
    el.btnCopyCode.textContent = 'Copié ✓';
    setTimeout(() => (el.btnCopyCode.textContent = 'Copier'), 1500);
  }
});

el.addFriendForm.addEventListener('submit', async (e) => {
  e.preventDefault();
  const targetCode = el.inputFriendCode.value.trim().toUpperCase();
  if (!targetCode || !currentGoogleUser) return;
  const myName = el.inputP1.value.trim() || currentGoogleUser.displayName || 'Joueur';
  const res = await sendFriendRequest(state.myPlayerId, myName, targetCode);
  el.friendFeedback.classList.remove('hidden');
  if (res.error) {
    el.friendFeedback.textContent = `❌ ${res.error}`;
  } else {
    el.friendFeedback.textContent = `✅ Demande d'ami envoyée à ${targetCode} !`;
    el.inputFriendCode.value = '';
  }
});

// --- Salles Multijoueur en ligne (Supabase Realtime) ---
function renderOnlineLobby(room) {
  el.onlineJoinRow.classList.add('hidden');
  el.onlineLobby.classList.remove('hidden');
  el.lobbyCodeDisplay.textContent = room.code;
  const players = Array.isArray(room.players) ? room.players : [];
  state.lobbyPlayers = players;
  el.lobbyPlayersList.innerHTML = players
    .map((p) => `<li>${p.name} ${p.isHost ? '👑 (Hôte)' : ''}</li>`)
    .join('');

  const canStart = state.isOnlineHost && players.length >= 2;
  el.btnStartOnline.classList.toggle('hidden', !canStart);
  el.lobbyWaitMsg.textContent = state.isOnlineHost
    ? players.length < 2
      ? 'Partagez ce code à 1 ou 2 joueurs pour démarrer...'
      : 'Tout le monde est prêt !'
    : "En attente que l'hôte lance l'émission...";
}

let lastSeenSpinId = null;

function handleRemoteRoomUpdate(room) {
  if (room.status === 'lobby') {
    renderOnlineLobby(room);
    return;
  }
  const gs = room.game_state;
  if (!gs || !gs.currentPuzzle || gs.updatedBy === state.myPlayerId) return;

  const prevPhase = state.phase;
  state.phase = gs.phase;
  state.roundNumber = gs.roundNumber;
  state.activePlayer = gs.activePlayer;
  state.players = gs.players;
  state.currentPuzzle = gs.currentPuzzle;
  state.revealed = new Set(gs.revealed || []);
  state.usedLetters = new Set(gs.usedLetters || []);

  el.screenHome.classList.add('hidden');
  el.screenGame.classList.remove('hidden');
  el.screenGame.classList.remove('is-final-typing');

  if (state.phase === 'tossup') {
    state.tossupNextRound = gs.tossupNextRound || 1;
    el.phaseBadge.textContent = `EN LIGNE (${room.code}) • ÉNIGME RAPIDE ${state.tossupNextRound}`;
    el.timerPill.classList.add('hidden');
    if (prevPhase !== 'tossup') {
      el.tossupBuzzers.innerHTML = '';
      const myIdx = state.players.findIndex((p) => p.id === state.myPlayerId);
      if (myIdx >= 0) {
        const btn = document.createElement('button');
        btn.id = 'online-my-buzzer';
        btn.className = 'btn-primary btn-lg';
        btn.textContent = `🔔 BUZZER — ${state.players[myIdx].name}`;
        btn.onclick = () => onTossUpBuzz(myIdx);
        el.tossupBuzzers.appendChild(btn);
      }
    }
    // Verrouiller le buzzer si un autre joueur a buzzé
    const myBuzzer = el.tossupBuzzers.querySelector('button');
    if (gs.tossupBuzzedPlayer !== null && gs.tossupBuzzedPlayer !== undefined) {
      clearInterval(state.tossupTimer);
      state.tossupBuzzedPlayer = gs.tossupBuzzedPlayer;
      if (myBuzzer) {
        myBuzzer.disabled = true;
        myBuzzer.textContent = `🔒 ${gs.tossupBuzzedName || 'Un joueur'} a buzzé...`;
      }
    } else {
      state.tossupBuzzedPlayer = null;
      const myIdx = state.players.findIndex((p) => p.id === state.myPlayerId);
      if (myBuzzer && myIdx >= 0) {
        myBuzzer.disabled = false;
        myBuzzer.textContent = `🔔 BUZZER — ${state.players[myIdx].name}`;
      }
      if (state.isOnlineHost && !state.tossupTimer) {
        startTossUpInterval();
      }
    }
    showPlayView('tossup');
  } else if (state.phase.startsWith('final_')) {
    const finalist = state.players[state.activePlayer];
    el.phaseBadge.textContent = `EN LIGNE (${room.code}) • GRANDE FINALE (${finalist?.name || ''})`;
    wheel.setSegments(FINAL_WHEEL_ENVELOPES, true);
    if (gs.finalSecondsLeft !== undefined && state.phase === 'final_solve') {
      el.timerPill.textContent = `${gs.finalSecondsLeft}s`;
      el.timerPill.classList.remove('hidden');
    } else {
      el.timerPill.classList.add('hidden');
    }
    showPlayView('wheel');
    updateActionButtons();
  } else {
    el.phaseBadge.textContent = `EN LIGNE (${room.code}) • MANCHE ${state.roundNumber || 1}/3`;
    el.timerPill.classList.add('hidden');
    wheel.setSegments(getWheelSegments(state.roundNumber || 1), false);
    showPlayView('wheel');
    updateActionButtons();
  }

  renderScoreboard();
  refreshBoard();
  if (gs.hostMsg) el.hostBanner.textContent = gs.hostMsg;

  // Animer exactement la même roue en direct chez les autres joueurs
  if (gs.spinEvent && gs.spinEvent.id !== lastSeenSpinId) {
    lastSeenSpinId = gs.spinEvent.id;
    setPowerMeterUI(gs.spinEvent.power || 0.55);
    if (typeof gs.spinEvent.startAngle === 'number' && typeof gs.spinEvent.velocity === 'number') {
      wheel.spinExact(gs.spinEvent.startAngle, gs.spinEvent.velocity);
    } else {
      wheel.spin(gs.spinEvent.power || 0.55);
    }
  }

  // Afficher le pion Scrabble en direct chez les autres joueurs pendant 2.5s
  if (gs.letterReveal && gs.letterReveal.id !== lastSeenRevealId) {
    lastSeenRevealId = gs.letterReveal.id;
    const r = gs.letterReveal;
    showLetterReveal(r.playerName, r.letter, r.count, r.gainText, r.isHit);
    setTimeout(() => {
      if (state.phase === 'round') showPlayView('wheel');
    }, 2500);
  }
}

// --- Statistiques joueur (localStorage + Firebase) ---
const STATS_KEY = 'roue_player_stats';
const DEFAULT_STATS = {
  gamesPlayed: 0,
  wins: 0,
  finalsWon: 0,
  puzzlesSolved: 0,
  bankrupts: 0,
  totalEarnings: 0,
  bestGame: 0,
};

let playerStats = (() => {
  try {
    return { ...DEFAULT_STATS, ...JSON.parse(localStorage.getItem(STATS_KEY) || '{}') };
  } catch {
    return { ...DEFAULT_STATS };
  }
})();

function updateStats(mutator) {
  mutator(playerStats);
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(playerStats));
  } catch {
    // ignore
  }
  if (currentGoogleUser?.uid) {
    saveRemoteStats(currentGoogleUser.uid, playerStats);
  }
}

async function openStatsModal() {
  if (currentGoogleUser?.uid) {
    const remote = await loadRemoteStats(currentGoogleUser.uid);
    if (remote) {
      playerStats = {
        gamesPlayed: Math.max(playerStats.gamesPlayed, remote.gamesPlayed || 0),
        wins: Math.max(playerStats.wins, remote.wins || 0),
        finalsWon: Math.max(playerStats.finalsWon, remote.finalsWon || 0),
        puzzlesSolved: Math.max(playerStats.puzzlesSolved, remote.puzzlesSolved || 0),
        bankrupts: Math.max(playerStats.bankrupts, remote.bankrupts || 0),
        totalEarnings: Math.max(playerStats.totalEarnings, remote.totalEarnings || 0),
        bestGame: Math.max(playerStats.bestGame, remote.bestGame || 0),
      };
    }
  }

  const winRate = playerStats.gamesPlayed
    ? Math.round((playerStats.wins / playerStats.gamesPlayed) * 100)
    : 0;

  el.statsGrid.innerHTML = `
    <div class="stat-tile"><div class="stat-value">${playerStats.gamesPlayed}</div><div class="stat-label">Parties jouées</div></div>
    <div class="stat-tile"><div class="stat-value">${playerStats.wins} (${winRate}%)</div><div class="stat-label">Victoires</div></div>
    <div class="stat-tile"><div class="stat-value">${fmtMoney(playerStats.totalEarnings)}</div><div class="stat-label">Gains cumulés</div></div>
    <div class="stat-tile"><div class="stat-value">${fmtMoney(playerStats.bestGame)}</div><div class="stat-label">Record en 1 partie</div></div>
    <div class="stat-tile"><div class="stat-value">${playerStats.finalsWon}</div><div class="stat-label">Grandes Finales</div></div>
    <div class="stat-tile"><div class="stat-value">${playerStats.puzzlesSolved} / ${playerStats.bankrupts}</div><div class="stat-label">Énigmes / Banq.</div></div>
  `;

  el.modalStats.classList.remove('hidden');

  if (isFirebaseConfigured) {
    const top = await fetchLeaderboard(5);
    el.leaderboardSection.classList.toggle('hidden', top.length === 0);
    el.leaderboardList.innerHTML = top
      .map(
        (u, idx) => `
        <li class="friend-item">
          <span><strong>#${idx + 1}</strong> ${u.name}</span>
          <span>${fmtMoney(u.totalEarnings)}</span>
        </li>`
      )
      .join('');
  }
}

el.btnStats.addEventListener('click', openStatsModal);
el.btnCloseStats.addEventListener('click', () => el.modalStats.classList.add('hidden'));

el.btnMatchmaking.addEventListener('click', async () => {
  const name = el.inputP1.value.trim() || 'Candidat';
  el.onlineStatusBadge.textContent = '🔎 Recherche de joueurs en ligne...';
  const { room, error } = await findOrCreateMatchmakingRoom(state.myPlayerId, name);
  if (error) {
    el.onlineStatusBadge.textContent = `❌ ${error}`;
    return;
  }
  state.onlineRoomCode = room.code;
  state.isOnlineHost = room.host_id === state.myPlayerId;
  el.onlineStatusBadge.textContent = `🌐 Matchmaking public (Salle ${room.code})`;
  renderOnlineLobby(room);
  state.onlineChannel = subscribeToRoom(room.code, handleRemoteRoomUpdate);
});

el.btnCreateRoom.addEventListener('click', async () => {
  const name = el.inputP1.value.trim() || 'Hôte';
  const { room, error } = await createOnlineRoom(state.myPlayerId, name);
  if (error) {
    el.onlineStatusBadge.textContent = `❌ ${error}`;
    return;
  }
  state.onlineRoomCode = room.code;
  state.isOnlineHost = true;
  renderOnlineLobby(room);
  state.onlineChannel = subscribeToRoom(room.code, handleRemoteRoomUpdate);
});

el.btnJoinRoom.addEventListener('click', async () => {
  const code = el.inputRoomCode.value.trim().toUpperCase();
  const name = el.inputP1.value.trim() || 'Candidat';
  if (code.length < 4) {
    el.onlineStatusBadge.textContent = 'Entrez un code à 4 caractères.';
    return;
  }
  const { room, error } = await joinOnlineRoom(code, state.myPlayerId, name);
  if (error) {
    el.onlineStatusBadge.textContent = `❌ ${error}`;
    return;
  }
  state.onlineRoomCode = room.code;
  state.isOnlineHost = false;
  renderOnlineLobby(room);
  state.onlineChannel = subscribeToRoom(room.code, handleRemoteRoomUpdate);
});

el.btnStartOnline.addEventListener('click', () => {
  if (!state.isOnlineHost || !state.onlineRoomCode) return;
  sound.init();
  state.usedPuzzles.clear();
  const lobbyList = state.lobbyPlayers || [];
  state.players = lobbyList.map((p) => ({
    id: p.id,
    name: p.name,
    isAI: false,
    roundBank: 0,
    totalBank: 0,
    jokers: 0,
    hasGift: false,
  }));
  el.screenHome.classList.add('hidden');
  el.screenGame.classList.remove('hidden');
  startTossUp();
  syncOnlineState("Énigme Rapide en ligne ! Le premier qui trouve commence !");
});

el.localCountGroup.querySelectorAll('.seg-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    state.localCount = Number(btn.dataset.count);
    el.localCountGroup.querySelectorAll('.seg-btn').forEach((b) => b.classList.toggle('is-active', b === btn));
    updateSetupUI();
  });
});

el.btnRules.addEventListener('click', () => el.modalRules.classList.remove('hidden'));
el.btnCloseRules.addEventListener('click', () => el.modalRules.classList.add('hidden'));
el.btnMute.addEventListener('click', () => {
  const muted = sound.toggleMute();
  el.btnMute.textContent = muted ? '🔇' : '🔊';
});
el.btnSummaryNext.addEventListener('click', () => {
  el.modalSummary.classList.add('hidden');
  if (state.summaryCallback) {
    const cb = state.summaryCallback;
    state.summaryCallback = null;
    cb();
  }
});

// --- Démarrage de l'émission ---
el.btnStartGame.addEventListener('click', () => {
  sound.init();
  state.usedPuzzles.clear();
  state.roundNumber = 0;

  if (state.mode === 'solo') {
    state.players = [
      { name: el.inputP1.value.trim() || 'Vous', isAI: false, roundBank: 0, totalBank: 0, jokers: 0, hasGift: false },
      { name: 'Sophie (IA)', isAI: true, roundBank: 0, totalBank: 0, jokers: 0, hasGift: false },
      { name: 'Lucas (IA)', isAI: true, roundBank: 0, totalBank: 0, jokers: 0, hasGift: false },
    ];
  } else {
    const names = [
      el.inputP1.value.trim() || 'Joueur 1',
      el.inputP2.value.trim() || 'Joueur 2',
    ];
    if (state.localCount === 3) names.push(el.inputP3.value.trim() || 'Joueur 3');
    state.players = names.map((name) => ({
      name,
      isAI: false,
      roundBank: 0,
      totalBank: 0,
      jokers: 0,
      hasGift: false,
    }));
  }

  el.screenHome.classList.add('hidden');
  el.screenGame.classList.remove('hidden');
  startTossUp();
});

// ==========================================
// PHASE 0 : ÉNIGME RAPIDE (TOSS-UP) — AVANT CHAQUE MANCHE
// ==========================================
function startTossUp(nextRoundNum = 1) {
  state.phase = 'tossup';
  state.tossupNextRound = nextRoundNum;
  el.phaseBadge.textContent = `ÉNIGME RAPIDE ${nextRoundNum} • 1 000 €`;
  el.timerPill.classList.add('hidden');

  const puzzle = pickTossUpPuzzle(state.usedPuzzles);
  state.currentPuzzle = puzzle;
  state.revealed = new Set();

  // Liste unique des lettres à révéler dans un ordre aléatoire
  const uniqueChars = [...new Set(puzzle.text.replace(/[^A-Z]/g, '').split(''))];
  state.tossupPool = uniqueChars.sort(() => Math.random() - 0.5);

  renderScoreboard();
  refreshBoard();
  showPlayView('tossup');
  setHostMessage(`Énigme Rapide ${nextRoundNum} ! Buzzez dès que vous avez la réponse.`);

  // Créer les buzzers (en ligne : uniquement le buzzer du joueur local)
  el.tossupBuzzers.innerHTML = '';
  state.tossupBuzzedPlayer = null;
  state.players.forEach((p, idx) => {
    if (p.isAI) return;
    if (state.mode === 'online' && p.id !== state.myPlayerId) return;
    const btn = document.createElement('button');
    btn.className = 'btn-primary btn-lg';
    btn.textContent = `🔔 BUZZER — ${p.name}`;
    btn.onclick = () => onTossUpBuzz(idx);
    el.tossupBuzzers.appendChild(btn);
  });

  if (state.mode === 'online') {
    syncOnlineState(`Énigme Rapide ${nextRoundNum} ! Buzzez dès que vous avez la réponse.`, {
      tossupNextRound: nextRoundNum,
      tossupBuzzedPlayer: null,
    });
  }

  startTossUpInterval();
}

function startTossUpInterval() {
  clearInterval(state.tossupTimer);
  const nextR = state.tossupNextRound || 1;
  state.tossupTimer = setInterval(() => {
    if (state.tossupBuzzedPlayer !== null) return;
    if (!state.tossupPool.length) {
      clearInterval(state.tossupTimer);
      state.tossupTimer = null;
      openSummaryModal(
        'Temps écoulé !',
        state.currentPuzzle.text,
        `Personne n'a trouvé l'Énigme Rapide. Place à la Manche ${nextR} !`,
        `Manche ${nextR}`,
        () => startClassicRound(nextR, 0)
      );
      return;
    }

    const nextChar = state.tossupPool.shift();
    state.revealed.add(nextChar);
    sound.ding(0);
    refreshBoard(nextChar);
    if (state.mode === 'online' && state.isOnlineHost) {
      syncOnlineState(`Énigme Rapide ${nextR} ! Buzzez dès que vous avez la réponse.`, {
        tossupNextRound: nextR,
        tossupBuzzedPlayer: null,
      });
    }

    // En mode solo, une IA peut buzzer quand >= 65% des lettres sont révélées
    const totalUnique = new Set(state.currentPuzzle.text.replace(/[^A-Z]/g, '')).size;
    const ratio = state.revealed.size / Math.max(1, totalUnique);
    if (state.mode === 'solo' && ratio >= 0.65 && Math.random() < 0.35) {
      clearInterval(state.tossupTimer);
      state.tossupTimer = null;
      const aiIdx = Math.random() < 0.5 ? 1 : 2;
      sound.winRound();
      state.players[aiIdx].totalBank += TOSSUP_REWARD;
      revealAllLetters();
      renderScoreboard();
      openSummaryModal(
        `${state.players[aiIdx].name} buzze et gagne !`,
        state.currentPuzzle.text,
        `${state.players[aiIdx].name} remporte ${fmtMoney(TOSSUP_REWARD)} et prend la main pour la Manche ${nextR}.`,
        `Manche ${nextR}`,
        () => startClassicRound(nextR, aiIdx)
      );
    }
  }, 950);
}

function onTossUpBuzz(playerIdx) {
  if (state.tossupBuzzedPlayer !== null) return;
  clearInterval(state.tossupTimer);
  state.tossupTimer = null;
  sound.special();
  state.tossupBuzzedPlayer = playerIdx;
  const buzzerName = state.players[playerIdx].name;
  if (state.mode === 'online') {
    syncOnlineState(`${buzzerName} a buzzé !`, {
      tossupNextRound: state.tossupNextRound || 1,
      tossupBuzzedPlayer: playerIdx,
      tossupBuzzedName: buzzerName,
    });
  }
  el.modalSolveTitle.textContent = `${buzzerName} — Énigme Rapide`;
  el.modalSolveCat.textContent = state.currentPuzzle.category;
  if (el.modalSolvePreview) el.modalSolvePreview.textContent = getMaskedPuzzlePreview();
  el.solveInput.value = '';
  el.modalSolve.classList.remove('hidden');
  el.solveInput.focus();
}

// ==========================================
// PHASES 1 à 3 : MANCHES CLASSIQUES TV
// ==========================================
function startClassicRound(roundNum, starterIdx) {
  clearTimeout(state.aiTimeout);
  state.phase = 'round';
  state.roundNumber = roundNum;
  state.activePlayer = starterIdx;
  state.pendingSegment = null;
  state.announcedNoConsonants = false;

  el.phaseBadge.textContent = `MANCHE ${roundNum} / 3`;
  el.timerPill.classList.add('hidden');

  state.players.forEach((p) => {
    p.roundBank = 0;
    p.hasGift = false;
  });

  const puzzle = pickClassicPuzzle(state.usedPuzzles);
  state.currentPuzzle = puzzle;
  state.revealed = new Set();
  state.usedLetters = new Set();

  wheel.setSegments(getWheelSegments(roundNum), false);
  renderScoreboard();
  refreshBoard();
  showPlayView('wheel');
  beginPlayerTurn();
}

function beginPlayerTurn() {
  clearTimeout(state.aiTimeout);
  const player = state.players[state.activePlayer];
  renderScoreboard();
  showPlayView('wheel');
  updateActionButtons();
  setHostMessage(`C'est au tour de ${player.name} !`);
  syncOnlineState();

  if (player.isAI) {
    state.aiTimeout = setTimeout(() => runAITurn(), 950);
  }
}

function nextPlayerTurn(reasonMsg, mood = 'speaking') {
  if (reasonMsg) setHostMessage(reasonMsg, mood);
  state.activePlayer = (state.activePlayer + 1) % state.players.length;
  syncOnlineState();
  state.aiTimeout = setTimeout(() => beginPlayerTurn(), 1100);
}

const powerFill = document.getElementById('power-fill');
const powerLabel = document.getElementById('power-label');
let chargingRaf = null;
let isChargingSpin = false;
let currentPower = 0.5;
let chargeDir = 1;

function setPowerMeterUI(power, text = null) {
  const pct = Math.round(power * 100);
  if (powerFill) powerFill.style.width = `${pct}%`;
  if (powerLabel) {
    if (text) powerLabel.textContent = text;
    else if (pct < 35) powerLabel.textContent = `Doux (${pct}%)`;
    else if (pct < 70) powerLabel.textContent = `Moyen (${pct}%)`;
    else if (pct < 92) powerLabel.textContent = `Fort (${pct}%)`;
    else powerLabel.textContent = `MAX ! (${pct}%)`;
  }
}

function triggerSpin(power = 0.55) {
  if (wheel.isSpinning) return;
  el.btnSpin.disabled = true;
  el.btnBuyVowel.disabled = true;
  el.btnSolve.disabled = true;
  el.wheelCanvas.dataset.disabled = 'true';
  setPowerMeterUI(power);
  const msg = `${state.players[state.activePlayer].name} lance la roue (${Math.round(power * 100)}%)...`;
  setHostMessage(msg);
  const spinParams = wheel.spin(power);
  syncOnlineState(msg, {
    spinEvent: {
      id: `${Date.now()}_${Math.random()}`,
      power,
      startAngle: spinParams?.startAngle,
      velocity: spinParams?.velocity,
    },
  });
}

function startChargeSpin(e) {
  if (el.btnSpin.disabled || wheel.isSpinning) return;
  e.preventDefault();
  sound.init();
  isChargingSpin = true;
  currentPower = 0.15;
  chargeDir = 1;
  setPowerMeterUI(currentPower);

  const tickCharge = () => {
    if (!isChargingSpin) return;
    currentPower += chargeDir * 0.018;
    if (currentPower >= 1) {
      currentPower = 1;
      chargeDir = -1;
    } else if (currentPower <= 0.15) {
      currentPower = 0.15;
      chargeDir = 1;
    }
    setPowerMeterUI(currentPower);
    chargingRaf = requestAnimationFrame(tickCharge);
  };
  cancelAnimationFrame(chargingRaf);
  chargingRaf = requestAnimationFrame(tickCharge);
}

function releaseChargeSpin() {
  if (!isChargingSpin) return;
  isChargingSpin = false;
  cancelAnimationFrame(chargingRaf);
  // Si clic très bref (< 20%), on garde la puissance dosée minimale ou moyenne douce
  const finalPower = Math.max(0.18, currentPower);
  triggerSpin(finalPower);
}

el.btnSpin.addEventListener('pointerdown', startChargeSpin);
window.addEventListener('pointerup', releaseChargeSpin);
window.addEventListener('pointercancel', releaseChargeSpin);

function handleWheelResult(segment) {
  // En mode en ligne, seul le joueur actif résout le résultat de la roue
  if (state.mode === 'online' && !isMyOnlineTurn()) return;

  if (state.phase === 'final_spin') {
    handleFinalWheelResult(segment);
    return;
  }

  const player = state.players[state.activePlayer];

  // 1. BANQUEROUTE
  if (segment.type === 'bankrupt') {
    sound.bankrupt();
    if (player.jokers > 0) {
      if (player.isAI) {
        player.jokers--;
        setHostMessage(`${player.name} utilise son JOKER pour éviter la Banqueroute !`);
        renderScoreboard();
        state.aiTimeout = setTimeout(() => beginPlayerTurn(), 1200);
      } else {
        openChoiceModal(
          'BANQUEROUTE !',
          `Vous avez un JOKER. Voulez-vous l'utiliser pour sauver vos ${fmtMoney(player.roundBank)} et garder la main ?`,
          [
            {
              label: 'Utiliser le JOKER',
              variant: 'btn-accent',
              onClick: () => {
                player.jokers--;
                sound.special();
                renderScoreboard();
                beginPlayerTurn();
              },
            },
            {
              label: 'Subir la Banqueroute',
              variant: 'btn-ghost',
              onClick: () => applyBankrupt(player),
            },
          ]
        );
      }
      return;
    }
    applyBankrupt(player);
    return;
  }

  // 2. PASSE
  if (segment.type === 'lose_turn') {
    sound.buzz();
    if (player.jokers > 0) {
      if (player.isAI) {
        player.jokers--;
        setHostMessage(`${player.name} utilise son JOKER sur la case PASSE !`);
        renderScoreboard();
        state.aiTimeout = setTimeout(() => beginPlayerTurn(), 1200);
      } else {
        openChoiceModal(
          'Case PASSE !',
          'Voulez-vous utiliser votre JOKER pour garder la main ?',
          [
            {
              label: 'Utiliser le JOKER',
              variant: 'btn-accent',
              onClick: () => {
                player.jokers--;
                sound.special();
                renderScoreboard();
                beginPlayerTurn();
              },
            },
            {
              label: 'Passer mon tour',
              variant: 'btn-ghost',
              onClick: () => nextPlayerTurn(`${player.name} tombe sur PASSE !`),
            },
          ]
        );
      }
      return;
    }
    nextPlayerTurn(`${player.name} tombe sur PASSE !`);
    return;
  }

  // 3. MYSTÈRE
  if (segment.type === 'mystery') {
    sound.special();
    if (player.isAI) {
      if (Math.random() < 0.5) {
        state.pendingSegment = { ...segment, value: 500 };
        setHostMessage(`${player.name} choisit la sécurité (500 €) sur MYSTÈRE.`);
        state.aiTimeout = setTimeout(() => aiPickConsonant(), 900);
      } else {
        resolveMysteryFlip(player);
      }
      return;
    }

    openChoiceModal(
      'CASE MYSTÈRE !',
      'Prenez 500 € garantis par consonne, ou retournez la case pour tenter +2 000 € (risque de Banqueroute) !',
      [
        {
          label: 'Retourner la case MYSTÈRE',
          variant: 'btn-primary',
          onClick: () => resolveMysteryFlip(player),
        },
        {
          label: 'Prendre 500 € sûrs',
          variant: 'btn-secondary',
          onClick: () => {
            state.pendingSegment = { ...segment, value: 500 };
            openLetterKeyboard('consonant', 'MYSTÈRE (500 €) — Choisissez une consonne');
          },
        },
      ]
    );
    return;
  }

  // 4. Autres cases (Cash, Joker, Cadeau, Hold-Up)
  if (segment.type !== 'cash') sound.special();
  state.pendingSegment = segment;
  const landedMsg = `${player.name} joue pour ${segment.label} !`;
  setHostMessage(landedMsg);
  syncOnlineState(landedMsg);

  if (player.isAI) {
    state.aiTimeout = setTimeout(() => aiPickConsonant(), 900);
  } else if (isMyOnlineTurn()) {
    openLetterKeyboard('consonant', `${segment.label} — Choisissez une consonne`);
  }
}

function applyBankrupt(player) {
  player.roundBank = 0;
  player.totalBank = 0;
  player.hasGift = false;
  if (!player.isAI) {
    updateStats((s) => {
      s.bankrupts += 1;
    });
  }
  renderScoreboard();
  nextPlayerTurn(`BANQUEROUTE ! ${player.name} perd TOUTE sa cagnotte !`, 'shock');
}

function resolveMysteryFlip(player) {
  const isJackpot = Math.random() < 0.55;
  if (isJackpot) {
    sound.winRound();
    player.roundBank += 2000;
    renderScoreboard();
    state.pendingSegment = { type: 'cash', value: 500, label: 'MYSTÈRE +2 000 €' };
    setHostMessage(`JACKPOT MYSTÈRE ! +2 000 € pour ${player.name} !`);
    if (player.isAI) {
      state.aiTimeout = setTimeout(() => aiPickConsonant(), 1000);
    } else {
      openLetterKeyboard('consonant', 'JACKPOT +2 000 € ! Choisissez une consonne');
    }
  } else {
    sound.bankrupt();
    applyBankrupt(player);
  }
}

// --- Clavier Consonnes / Voyelles ---
function openLetterKeyboard(type, title, allowCancel = false) {
  lastKeyboardArgs = [type, title, allowCancel];
  const letters =
    type === 'vowel'
      ? keyboardLayout === 'azerty'
        ? AZERTY_VOWELS
        : VOWELS
      : keyboardLayout === 'azerty'
        ? AZERTY_CONSONANTS
        : CONSONANTS;
  el.keyboardTitle.textContent = title;
  el.btnCancelKeyboard.classList.toggle('hidden', !allowCancel);
  el.keyboardGrid.innerHTML = '';

  letters.forEach((letter) => {
    const btn = document.createElement('button');
    btn.className = `key-btn ${type === 'vowel' ? 'is-vowel' : ''}`;
    btn.textContent = letter;
    btn.disabled = state.usedLetters.has(letter);
    btn.onclick = () => submitLetter(letter, type);
    el.keyboardGrid.appendChild(btn);
  });

  showPlayView('keyboard');
}

el.btnBuyVowel.addEventListener('click', () => {
  openLetterKeyboard('vowel', `Acheter une voyelle (${fmtMoney(VOWEL_COST)})`, true);
});

el.btnCancelKeyboard.addEventListener('click', () => {
  showPlayView('wheel');
  updateActionButtons();
});

function submitLetter(letter, type) {
  const player = state.players[state.activePlayer];
  state.usedLetters.add(letter);

  if (type === 'vowel') {
    player.roundBank = Math.max(0, player.roundBank - VOWEL_COST);
  }

  const count = [...state.currentPuzzle.text].filter((ch) => ch === letter).length;

  if (count > 0) {
    state.revealed.add(letter);
    sound.ding(Math.min(count, 4));
    refreshBoard(letter);

    let gainText = `VOYELLE (${count}×)`;
    if (type === 'consonant' && state.pendingSegment) {
      const seg = state.pendingSegment;
      if (seg.type === 'joker') {
        player.jokers++;
        const gain = count * seg.value;
        player.roundBank += gain;
        gainText = `+${fmtMoney(gain)} & JOKER`;
        setHostMessage(`Bien joué ! ${count} "${letter}" + 1 JOKER !`);
      } else if (seg.type === 'gift') {
        player.hasGift = true;
        const gain = count * seg.value;
        player.roundBank += gain;
        gainText = `+${fmtMoney(gain)} & CADEAU`;
        setHostMessage(`Bravo ! ${count} "${letter}" + le CADEAU (${fmtMoney(GIFT_VALUE)}) !`);
      } else if (seg.type === 'holdup') {
        showLetterReveal(player.name, letter, count, 'HOLD-UP !', true);
        handleHoldUp(player, count, letter);
        return;
      } else {
        const gain = count * (seg.value || 0);
        player.roundBank += gain;
        gainText = `+${fmtMoney(gain)}`;
        setHostMessage(`Oui ! ${count} "${letter}" → +${fmtMoney(gain)} !`);
      }
    } else {
      setHostMessage(`Oui ! Il y a ${count} "${letter}" !`);
    }

    renderScoreboard();
    showLetterReveal(player.name, letter, count, gainText, true);

    const revealPayload = {
      letterReveal: {
        id: `${Date.now()}_${Math.random()}`,
        playerName: player.name,
        letter,
        count,
        gainText,
        isHit: true,
      },
    };

    // Vérifier si toutes les lettres sont révélées
    if (isPuzzleCompletelyRevealed()) {
      syncOnlineState(null, revealPayload);
      state.aiTimeout = setTimeout(() => winClassicRound(player), 1800);
      return;
    }

    // Annoncer dès qu'il n'y a plus aucune consonne à révéler dans l'énigme
    if (!hasUnrevealedConsonants() && !state.announcedNoConsonants) {
      state.announcedNoConsonants = true;
      sound.special();
      const noConsMsg = "PLUS DE CONSONNES ! On ne peut plus tourner la roue : achetez une voyelle ou proposez l'énigme !";
      setHostMessage(noConsMsg, 'celebrate');
      syncOnlineState(noConsMsg, revealPayload);
    } else {
      syncOnlineState(null, revealPayload);
    }

    state.aiTimeout = setTimeout(() => beginPlayerTurn(), 2600);
  } else {
    sound.buzz();
    renderScoreboard();
    showLetterReveal(player.name, letter, 0, 'ABSENT • 0 €', false);
    const missMsg = `Dommage ! ${player.name} propose "${letter}" : absent de l'énigme.`;
    setHostMessage(missMsg);
    state.activePlayer = (state.activePlayer + 1) % state.players.length;
    syncOnlineState(missMsg, {
      letterReveal: {
        id: `${Date.now()}_${Math.random()}`,
        playerName: player.name,
        letter,
        count: 0,
        gainText: 'ABSENT • 0 €',
        isHit: false,
      },
    });
    state.aiTimeout = setTimeout(() => beginPlayerTurn(), 2600);
  }
}

function handleHoldUp(player, count, letter) {
  const targets = state.players
    .map((p, idx) => ({ p, idx }))
    .filter(({ p, idx }) => idx !== state.activePlayer && p.roundBank > 0);

  if (!targets.length) {
    player.roundBank += count * 500;
    renderScoreboard();
    setHostMessage(`HOLD-UP ! Personne n'avait d'argent : +${fmtMoney(count * 500)} offerts !`);
    state.aiTimeout = setTimeout(() => beginPlayerTurn(), 1000);
    return;
  }

  if (player.isAI) {
    const richest = targets.sort((a, b) => b.p.roundBank - a.p.roundBank)[0];
    const stolen = richest.p.roundBank;
    richest.p.roundBank = 0;
    player.roundBank += stolen;
    renderScoreboard();
    setHostMessage(`HOLD-UP ! ${player.name} vole ${fmtMoney(stolen)} à ${richest.p.name} !`);
    state.aiTimeout = setTimeout(() => beginPlayerTurn(), 1200);
    return;
  }

  openChoiceModal(
    `HOLD-UP ! (${count} "${letter}")`,
    'Choisissez le candidat dont vous voulez voler la cagnotte de manche :',
    targets.map(({ p }) => ({
      label: `Voler ${fmtMoney(p.roundBank)} à ${p.name}`,
      variant: 'btn-primary',
      onClick: () => {
        const stolen = p.roundBank;
        p.roundBank = 0;
        player.roundBank += stolen;
        sound.special();
        renderScoreboard();
        setHostMessage(`HOLD-UP réussi ! +${fmtMoney(stolen)} !`);
        beginPlayerTurn();
      },
    }))
  );
}

// --- Proposer l'énigme ---
el.btnSolve.addEventListener('click', () => {
  const player = state.players[state.activePlayer];
  el.modalSolveTitle.textContent = `${player.name} — Proposer l'énigme`;
  el.modalSolveCat.textContent = state.currentPuzzle.category;
  if (el.modalSolvePreview) el.modalSolvePreview.textContent = getMaskedPuzzlePreview();
  el.solveInput.value = '';
  el.modalSolve.classList.remove('hidden');
  el.solveInput.focus();
});

el.btnSolveCancel.addEventListener('click', () => {
  el.modalSolve.classList.add('hidden');
  if (state.phase === 'tossup') {
    state.tossupBuzzedPlayer = null;
    if (state.mode === 'online') {
      syncOnlineState("Personne n'a validé, l'Énigme Rapide continue !", {
        tossupNextRound: state.tossupNextRound || 1,
        tossupBuzzedPlayer: null,
      });
    }
    if (state.mode !== 'online' || state.isOnlineHost) {
      startTossUpInterval();
    }
  }
});

el.solveForm.addEventListener('submit', (e) => {
  e.preventDefault();
  const guess = normalizeFrench(el.solveInput.value);
  const target = normalizeFrench(state.currentPuzzle.text);
  el.modalSolve.classList.add('hidden');

  if (state.phase === 'tossup') {
    const pIdx = state.tossupBuzzedPlayer;
    const nextR = state.tossupNextRound || 1;
    state.tossupBuzzedPlayer = null;
    if (guess === target) {
      sound.winRound();
      state.players[pIdx].totalBank += TOSSUP_REWARD;
      revealAllLetters();
      renderScoreboard();
      openSummaryModal(
        `Bravo ${state.players[pIdx].name} !`,
        state.currentPuzzle.text,
        `Vous remportez ${fmtMoney(TOSSUP_REWARD)} et vous démarrez la Manche ${nextR} !`,
        `Manche ${nextR}`,
        () => startClassicRound(nextR, pIdx)
      );
    } else {
      sound.buzz();
      const wrongMsg = `Mauvaise réponse de ${state.players[pIdx].name} ! L'énigme continue...`;
      setHostMessage(wrongMsg);
      if (state.mode === 'online') {
        syncOnlineState(wrongMsg, {
          tossupNextRound: nextR,
          tossupBuzzedPlayer: null,
        });
      }
      if (state.mode !== 'online' || state.isOnlineHost) {
        startTossUpInterval();
      }
    }
    return;
  }

  // Manche classique
  const player = state.players[state.activePlayer];
  if (guess === target) {
    winClassicRound(player);
  } else {
    sound.buzz();
    nextPlayerTurn(`Non ! "${el.solveInput.value.toUpperCase()}" n'est pas la bonne réponse.`);
  }
});

function isPuzzleCompletelyRevealed() {
  return [...state.currentPuzzle.text].every((ch) => ch === ' ' || state.revealed.has(ch));
}

function revealAllLetters() {
  [...state.currentPuzzle.text].forEach((ch) => {
    if (ch !== ' ') state.revealed.add(ch);
  });
  refreshBoard();
}

function winClassicRound(player) {
  sound.winRound();
  revealAllLetters();

  const baseGain = Math.max(MIN_ROUND_WIN, player.roundBank);
  const giftBonus = player.hasGift ? GIFT_VALUE : 0;
  const totalGain = baseGain + giftBonus;
  // Seul le gagnant de la manche empoche ses gains ; les autres perdent leur cagnotte de manche
  player.totalBank += totalGain;
  state.players.forEach((p) => {
    p.roundBank = 0;
    p.hasGift = false;
  });
  if (!player.isAI) {
    updateStats((s) => {
      s.puzzlesSolved += 1;
    });
  }
  renderScoreboard();
  syncOnlineState(`${player.name} remporte la manche et empoche ${fmtMoney(totalGain)} !`);

  const nextIsFinal = state.roundNumber >= 3;
  const desc = giftBonus
    ? `${player.name} remporte ${fmtMoney(baseGain)} + ${fmtMoney(giftBonus)} de Cadeau = ${fmtMoney(totalGain)} !`
    : `${player.name} remporte ${fmtMoney(totalGain)} sur cette manche !`;

  openSummaryModal(
    `Manche ${state.roundNumber} remportée !`,
    state.currentPuzzle.text,
    desc,
    nextIsFinal ? 'Place à la GRANDE FINALE' : `Énigme Rapide ${state.roundNumber + 1}`,
    () => {
      if (nextIsFinal) {
        startGrandFinal();
      } else {
        startTossUp(state.roundNumber + 1);
      }
    }
  );
}

// --- Intelligence Artificielle réaliste ---
function runAITurn() {
  const player = state.players[state.activePlayer];
  if (!player || !player.isAI) return;

  const uniqueLetters = [...new Set(state.currentPuzzle.text.replace(/[^A-Z]/g, ''))];
  const revealedRatio = state.revealed.size / Math.max(1, uniqueLetters.length);

  // Tenter de résoudre si >= 72% révélé
  if (revealedRatio >= 0.72 && Math.random() < 0.65) {
    setHostMessage(`${player.name} propose la réponse !`);
    state.aiTimeout = setTimeout(() => winClassicRound(player), 1000);
    return;
  }

  // Acheter une voyelle si assez d'argent et voyelles restantes dans l'énigme
  const availVowels = VOWELS.filter((v) => !state.usedLetters.has(v));
  const noConsonantsLeft = !hasUnrevealedConsonants();
  if (player.roundBank >= VOWEL_COST && hasUnrevealedVowels() && availVowels.length && (noConsonantsLeft || Math.random() < 0.35)) {
    const preferred = ['E', 'A', 'I', 'O', 'U', 'Y'].find((v) => availVowels.includes(v));
    setHostMessage(`${player.name} achète la voyelle "${preferred}"...`);
    state.aiTimeout = setTimeout(() => submitLetter(preferred, 'vowel'), 850);
    return;
  }

  // Plus de consonnes à révéler -> l'IA propose la réponse
  if (noConsonantsLeft) {
    winClassicRound(player);
    return;
  }
  triggerSpin(0.45 + Math.random() * 0.45);
}

function aiPickConsonant() {
  const freqOrder = ['R', 'S', 'T', 'L', 'N', 'D', 'C', 'M', 'P', 'V', 'B', 'G', 'F', 'H', 'Q', 'J', 'X', 'Z', 'K', 'W'];
  const avail = freqOrder.filter((c) => !state.usedLetters.has(c));
  const choice = avail[Math.floor(Math.random() * Math.min(4, avail.length))] || avail[0];
  setHostMessage(`${state.players[state.activePlayer].name} propose la consonne "${choice}"...`);
  state.aiTimeout = setTimeout(() => submitLetter(choice, 'consonant'), 750);
}

// ==========================================
// PHASE 4 : LA GRANDE FINALE
// ==========================================
function startGrandFinal() {
  // Trouver le grand gagnant
  let bestIdx = 0;
  state.players.forEach((p, i) => {
    if (p.totalBank > state.players[bestIdx].totalBank) bestIdx = i;
  });

  state.activePlayer = bestIdx;
  const finalist = state.players[bestIdx];

  // Si c'est une IA qui a gagné, on affiche le podium final directement
  if (finalist.isAI) {
    openSummaryModal(
      `${finalist.name} remporte l'émission !`,
      `Cagnotte finale : ${fmtMoney(finalist.totalBank)}`,
      'Retentez votre chance pour accéder à la Grande Finale et viser les 100 000 € !',
      'Nouvelle Émission',
      resetToHome
    );
    return;
  }

  state.phase = 'final_spin';
  el.phaseBadge.textContent = 'LA GRANDE FINALE';
  el.timerPill.classList.add('hidden');

  state.currentPuzzle = pickFinalPuzzle(state.usedPuzzles);
  state.revealed = new Set();
  state.finalChosenConsonants = [];
  state.finalChosenVowel = null;

  wheel.setSegments(FINAL_WHEEL_ENVELOPES, true);
  renderScoreboard();
  refreshBoard();
  showPlayView('wheel');
  updateActionButtons();
  const finalMsg = `GRANDE FINALE ! ${finalist.name} tourne la Petite Roue !`;
  setHostMessage(finalMsg, 'celebrate');
  syncOnlineState(finalMsg);
}

function handleFinalWheelResult(segment) {
  sound.special();
  state.finalEnvelopeValue = segment.value;
  state.phase = 'final_pick';

  // Révéler R, S, T, L, N, E
  FINAL_GIVEN_LETTERS.forEach((ch) => state.revealed.add(ch));
  refreshBoard();

  const msg = 'R, S, T, L, N, E sont offerts ! Choix de 3 consonnes et 1 voyelle...';
  setHostMessage(msg);
  syncOnlineState(msg);
  if (isMyOnlineTurn()) {
    renderFinalPickKeyboard();
    showPlayView('final_pick');
  }
}

function renderFinalPickKeyboard() {
  const cLeft = 3 - state.finalChosenConsonants.length;
  const vLeft = state.finalChosenVowel ? 0 : 1;
  el.finalPickStatus.textContent = `Consonnes restantes : ${cLeft} • Voyelle restante : ${vLeft}`;

  const allLetters = keyboardLayout === 'azerty' ? AZERTY_ALL : 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('');
  el.finalKeyboardGrid.innerHTML = '';

  allLetters.forEach((letter) => {
    const isGiven = FINAL_GIVEN_LETTERS.includes(letter);
    const isVowel = VOWELS.includes(letter);
    const isSelected = state.finalChosenConsonants.includes(letter) || state.finalChosenVowel === letter;

    const btn = document.createElement('button');
    btn.className = `key-btn ${isVowel ? 'is-vowel' : ''} ${isSelected ? 'is-selected' : ''}`;
    btn.textContent = letter;
    btn.disabled = isGiven || isSelected || (isVowel ? vLeft === 0 : cLeft === 0);

    btn.onclick = () => {
      sound.ding(0);
      if (isVowel) state.finalChosenVowel = letter;
      else state.finalChosenConsonants.push(letter);

      if (state.finalChosenConsonants.length === 3 && state.finalChosenVowel) {
        startFinalCountdown();
      } else {
        renderFinalPickKeyboard();
      }
    };

    el.finalKeyboardGrid.appendChild(btn);
  });
}

function startFinalCountdown() {
  state.phase = 'final_solve';
  [...state.finalChosenConsonants, state.finalChosenVowel].forEach((ch) => state.revealed.add(ch));
  refreshBoard();

  if (isMyOnlineTurn()) {
    el.screenGame.classList.add('is-final-typing');
    showPlayView('final_solve');
    el.finalSolveInput.value = '';
    el.finalSolveInput.focus();
  }

  state.finalSecondsLeft = 15;
  el.timerPill.textContent = `${state.finalSecondsLeft}s`;
  el.timerPill.classList.remove('hidden');
  setHostMessage('TOP CHRONO ! 15 secondes pour trouver l\'énigme finale !');
  syncOnlineState('TOP CHRONO ! 15 secondes pour la Grande Finale !', { finalSecondsLeft: 15 });

  clearInterval(state.finalTimer);
  state.finalTimer = setInterval(() => {
    state.finalSecondsLeft--;
    el.timerPill.textContent = `${state.finalSecondsLeft}s`;
    sound.countdownTick(state.finalSecondsLeft <= 5);
    syncOnlineState(null, { finalSecondsLeft: state.finalSecondsLeft });

    if (state.finalSecondsLeft <= 0) {
      clearInterval(state.finalTimer);
      finishGrandFinal(false);
    }
  }, 1000);
}

el.finalSolveForm.addEventListener('submit', (e) => {
  e.preventDefault();
  if (state.phase !== 'final_solve') return;
  const guess = normalizeFrench(el.finalSolveInput.value);
  const target = normalizeFrench(state.currentPuzzle.text);
  if (guess === target) {
    clearInterval(state.finalTimer);
    finishGrandFinal(true);
  } else {
    sound.buzz();
    setHostMessage('Non, essayez encore ! Le chrono tourne !');
    el.finalSolveInput.select();
  }
});

function finishGrandFinal(won) {
  el.screenGame.classList.remove('is-final-typing');
  el.timerPill.classList.add('hidden');
  revealAllLetters();
  const finalist = state.players[state.activePlayer];

  if (won) {
    sound.winRound();
    finalist.totalBank += state.finalEnvelopeValue;
    renderScoreboard();
    syncOnlineState(`INCROYABLE ! ${finalist.name} remporte la Grande Finale (${fmtMoney(state.finalEnvelopeValue)}) !`);
    updateStats((s) => {
      s.gamesPlayed += 1;
      s.wins += 1;
      s.finalsWon += 1;
      s.puzzlesSolved += 1;
      s.totalEarnings += finalist.totalBank;
      s.bestGame = Math.max(s.bestGame, finalist.totalBank);
    });
    openSummaryModal(
      'INCROYABLE VICTOIRE !',
      state.currentPuzzle.text,
      `L'enveloppe contenait ${fmtMoney(state.finalEnvelopeValue)} ! Votre cagnotte totale atteint ${fmtMoney(finalist.totalBank)} !`,
      'Rejouer une émission',
      resetToHome
    );
  } else {
    sound.bankrupt();
    openSummaryModal(
      'Temps écoulé !',
      state.currentPuzzle.text,
      `Dommage ! L'enveloppe contenait ${fmtMoney(state.finalEnvelopeValue)}. Vous repartez tout de même avec ${fmtMoney(finalist.totalBank)} !`,
      'Rejouer une émission',
      resetToHome
    );
  }
}

function resetToHome() {
  clearInterval(state.tossupTimer);
  clearInterval(state.finalTimer);
  clearTimeout(state.aiTimeout);
  state.phase = 'home';
  el.phaseBadge.textContent = 'PLATEAU TV';
  el.screenGame.classList.add('hidden');
  el.screenHome.classList.remove('hidden');
}

updateSetupUI();
