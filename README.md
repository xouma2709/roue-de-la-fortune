# La Roue de la Fortune — Édition TV (PWA)

Application mobile PWA complète de **La Roue de la Fortune** (règles TV françaises), présentée par **Arthur**, compatible **Vercel** et **Supabase Realtime**.

## Fonctionnalités
- **Modes** : Solo contre 2 IA, Multijoueur local (2–3 joueurs), et **Multijoueur en ligne temps réel** (code de salle via Supabase).
- **Règles TV** : Énigme Rapide (1 000 €), 3 Manches avec Banqueroute, Passe, Joker, Mystère, Cadeau, Hold-Up, achat de voyelles (250 €) et Grande Finale (Petite Roue jusqu'à 100 000 €, R/S/T/L/N/E, chrono 15s).
- **Mascotte Arthur** : Portrait TV animé (flottement, parole, célébration, choc sur Banqueroute).
- **Énigmes personnalisées** : 80+ énigmes intégrées hors-ligne + ajout d'énigmes sur Supabase.

## Déploiement rapide (Vercel + Supabase)
1. **Supabase** (gratuit sur [supabase.com](https://supabase.com)) :
   - Créez un projet puis exécutez le fichier `supabase/schema.sql` dans **SQL Editor**.
   - Récupérez `Project URL` et `anon public key` dans **Settings → API**.
2. **Vercel** (gratuit sur [vercel.com/new](https://vercel.com/new)) :
   - Importez ce dépôt GitHub (`roue-de-la-fortune`).
   - Ajoutez les 2 variables d'environnement :
     - `VITE_SUPABASE_URL`
     - `VITE_SUPABASE_ANON_KEY`
   - Cliquez sur **Deploy** !
