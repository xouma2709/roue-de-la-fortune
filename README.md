# La Roue de la Fortune — Édition TV (PWA)

Application mobile PWA complète de **La Roue de la Fortune** (règles TV françaises), présentée par **Arthur**, compatible **Vercel** et **Firebase Realtime Database**.

## Fonctionnalités
- **Modes** : Solo contre 2 IA, Multijoueur local (2–3 joueurs), et **Multijoueur en ligne temps réel** (code de salle via Firebase).
- **Règles TV** : Énigme Rapide (1 000 €), 3 Manches avec Banqueroute, Passe, Joker, Mystère, Cadeau, Hold-Up, achat de voyelles (250 €) et Grande Finale (Petite Roue jusqu'à 100 000 €, R/S/T/L/N/E, chrono 15s).
- **Mascotte Arthur** : Portrait TV animé (flottement, parole, célébration, choc sur Banqueroute).
- **Énigmes personnalisées** : 80+ énigmes intégrées hors-ligne + ajout d'énigmes sur Firebase.

## Déploiement rapide (Firebase + Vercel, 100 % gratuit)
1. **Firebase** (gratuit sur [console.firebase.google.com](https://console.firebase.google.com)) :
   - Créez un projet Firebase (plan Spark gratuit).
   - Allez dans **Build → Realtime Database → Create Database** (choisissez la région Europe et démarrez en **mode test**).
   - Allez dans **Project Settings (⚙️) → Your apps → Web (`</>`)** pour récupérer :
     - `apiKey`
     - `projectId`
     - `databaseURL` (l'URL de votre Realtime Database)
2. **Vercel** (gratuit sur [vercel.com/new](https://vercel.com/new)) :
   - Importez ce dépôt GitHub (`roue-de-la-fortune`).
   - Ajoutez les 3 variables d'environnement :
     - `VITE_FIREBASE_API_KEY`
     - `VITE_FIREBASE_PROJECT_ID`
     - `VITE_FIREBASE_DATABASE_URL`
   - Cliquez sur **Deploy** !
