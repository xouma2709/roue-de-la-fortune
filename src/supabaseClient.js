import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);

export const supabase = isSupabaseConfigured
  ? createClient(supabaseUrl, supabaseAnonKey, {
      realtime: { params: { eventsPerSecond: 10 } },
    })
  : null;

// --- Énigmes (Supabase + fallback local) ---
export async function fetchRemotePuzzles() {
  if (!supabase) return [];
  const { data, error } = await supabase
    .from('puzzles')
    .select('category, text, is_final')
    .order('created_at', { ascending: false });
  if (error) {
    console.warn('Supabase fetchRemotePuzzles:', error.message);
    return [];
  }
  return data || [];
}

export async function addRemotePuzzle(category, text, isFinal = false) {
  if (!supabase) return { ok: false, offline: true };
  const { error } = await supabase.from('puzzles').insert({
    category: category.toUpperCase().trim(),
    text: text.toUpperCase().trim(),
    is_final: isFinal,
  });
  if (error) return { ok: false, error: error.message };
  return { ok: true };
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
  if (!supabase) return { error: 'Supabase non configuré (ajoutez VITE_SUPABASE_URL et VITE_SUPABASE_ANON_KEY).' };
  const code = generateRoomCode();
  const players = [{ id: hostId, name: hostName, isHost: true }];
  const { data, error } = await supabase
    .from('rooms')
    .insert({ code, host_id: hostId, status: 'lobby', players, game_state: {} })
    .select()
    .single();
  if (error) return { error: error.message };
  return { room: data };
}

export async function joinOnlineRoom(code, playerId, playerName) {
  if (!supabase) return { error: 'Supabase non configuré.' };
  const cleanCode = code.toUpperCase().trim();
  const { data: room, error } = await supabase
    .from('rooms')
    .select('*')
    .eq('code', cleanCode)
    .single();
  if (error || !room) return { error: 'Salle introuvable. Vérifiez le code.' };
  if (room.status !== 'lobby') return { error: 'Cette émission a déjà commencé.' };

  const players = Array.isArray(room.players) ? [...room.players] : [];
  if (players.length >= 3 && !players.some((p) => p.id === playerId)) {
    return { error: 'La salle est complète (3 candidats max).' };
  }
  if (!players.some((p) => p.id === playerId)) {
    players.push({ id: playerId, name: playerName, isHost: false });
    const { data: updated, error: upErr } = await supabase
      .from('rooms')
      .update({ players, updated_at: new Date().toISOString() })
      .eq('code', cleanCode)
      .select()
      .single();
    if (upErr) return { error: upErr.message };
    return { room: updated };
  }
  return { room };
}

export async function updateOnlineRoom(code, patch) {
  if (!supabase) return;
  await supabase
    .from('rooms')
    .update({ ...patch, updated_at: new Date().toISOString() })
    .eq('code', code);
}

export function subscribeToRoom(code, onUpdate) {
  if (!supabase) return null;
  const channel = supabase
    .channel(`room-${code}`)
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: 'rooms', filter: `code=eq.${code}` },
      (payload) => {
        if (payload.new) onUpdate(payload.new);
      }
    )
    .subscribe();
  return channel;
}
