-- Schéma Supabase pour La Roue de la Fortune (Édition TV)
-- À exécuter dans Supabase -> SQL Editor -> New Query

-- 1. Table des énigmes (permet d'ajouter/modifier des énigmes en ligne)
create table if not exists public.puzzles (
  id uuid primary key default gen_random_uuid(),
  category text not null,
  text text not null unique,
  is_final boolean not null default false,
  created_at timestamptz not null default now()
);

-- 2. Table des salles multijoueur en temps réel
create table if not exists public.rooms (
  code text primary key,
  host_id text not null,
  status text not null default 'lobby', -- 'lobby' | 'playing' | 'finished'
  players jsonb not null default '[]'::jsonb,
  game_state jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- 3. Activer RLS avec politiques publiques simples (jeu familial sans compte requis)
alter table public.puzzles enable row level security;
alter table public.rooms enable row level security;

drop policy if exists "puzzles_select_all" on public.puzzles;
create policy "puzzles_select_all" on public.puzzles for select using (true);

drop policy if exists "puzzles_insert_all" on public.puzzles;
create policy "puzzles_insert_all" on public.puzzles for insert with check (true);

drop policy if exists "rooms_all" on public.rooms;
create policy "rooms_all" on public.rooms for all using (true) with check (true);

-- 4. Activer Realtime sur la table rooms
alter publication supabase_realtime add table public.rooms;

-- 5. Exemples d'énigmes initiales (l'app fusionne automatiquement avec sa base locale de 80+ énigmes)
insert into public.puzzles (category, text, is_final) values
  ('EXPRESSION', 'AVOIR LE COEUR SUR LA MAIN', false),
  ('CINEMA', 'LE FABULEUX DESTIN D AMELIE POULAIN', false),
  ('GASTRONOMIE', 'TARTE TATIN AUX POMMES', false),
  ('VOYAGE', 'LE MONT SAINT MICHEL', false),
  ('NATURE', 'UN ARC EN CIEL', true),
  ('OBJET', 'UN SABLIER EN VERRE', true)
on conflict (text) do nothing;
