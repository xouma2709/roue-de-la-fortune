// Configuration authentique de la Roue de la Fortune TV (24 cases)
// Palette lumineuse TV : Or, Émeraude, Bleu Royal, Corail, Ambre, Turquoise, Noir (Banqueroute), Blanc (Passe)

export const VOWEL_COST = 250;
export const TOSSUP_REWARD = 1000;
export const MIN_ROUND_WIN = 500;
export const GIFT_VALUE = 1500;
export const FINAL_GIVEN_LETTERS = ['R', 'S', 'T', 'L', 'N', 'E'];

export const CONSONANTS = 'BCDFGHJKLMNPQRSTVWXZ'.split('');
export const VOWELS = 'AEIOUY'.split('');

export function getWheelSegments(roundNumber = 1) {
  // Valeurs qui augmentent légèrement selon la manche, comme à la TV
  const boost = roundNumber === 3 ? 1.5 : roundNumber === 2 ? 1.2 : 1;
  const val = (base) => Math.round((base * boost) / 50) * 50;

  return [
    { id: 'bankrupt-1', type: 'bankrupt', label: 'BANQUEROUTE', short: 'BANQ.', color: '#111827', textColor: '#f8fafc' },
    { id: 'cash-1', type: 'cash', value: val(500), label: `${val(500)} €`, color: '#d97706', textColor: '#ffffff' },
    { id: 'cash-2', type: 'cash', value: val(250), label: `${val(250)} €`, color: '#0284c7', textColor: '#ffffff' },
    { id: 'joker', type: 'joker', value: 500, label: 'JOKER', color: '#059669', textColor: '#ffffff' },
    { id: 'cash-3', type: 'cash', value: val(300), label: `${val(300)} €`, color: '#e11d48', textColor: '#ffffff' },
    { id: 'cash-4', type: 'cash', value: val(750), label: `${val(750)} €`, color: '#0d9488', textColor: '#ffffff' },
    { id: 'lose-1', type: 'lose_turn', label: 'PASSE', color: '#f8fafc', textColor: '#0f172a' },
    { id: 'cash-5', type: 'cash', value: val(400), label: `${val(400)} €`, color: '#2563eb', textColor: '#ffffff' },
    { id: 'mystery', type: 'mystery', value: 500, label: 'MYSTÈRE', color: '#b45309', textColor: '#fef3c7' },
    { id: 'cash-6', type: 'cash', value: val(200), label: `${val(200)} €`, color: '#16a34a', textColor: '#ffffff' },
    { id: 'cash-7', type: 'cash', value: val(1000), label: `${val(1000)} €`, color: '#f59e0b', textColor: '#0f172a' },
    { id: 'cash-8', type: 'cash', value: val(350), label: `${val(350)} €`, color: '#dc2626', textColor: '#ffffff' },
    { id: 'bankrupt-2', type: 'bankrupt', label: 'BANQUEROUTE', short: 'BANQ.', color: '#111827', textColor: '#f8fafc' },
    { id: 'cash-9', type: 'cash', value: val(600), label: `${val(600)} €`, color: '#0891b2', textColor: '#ffffff' },
    { id: 'gift', type: 'gift', value: 300, label: 'CADEAU', color: '#be123c', textColor: '#fef2f2' },
    { id: 'cash-10', type: 'cash', value: val(250), label: `${val(250)} €`, color: '#15803d', textColor: '#ffffff' },
    { id: 'cash-11', type: 'cash', value: val(450), label: `${val(450)} €`, color: '#1d4ed8', textColor: '#ffffff' },
    { id: 'holdup', type: 'holdup', value: 0, label: 'HOLD-UP', color: '#991b1b', textColor: '#fde68a' },
    { id: 'cash-12', type: 'cash', value: val(300), label: `${val(300)} €`, color: '#ca8a04', textColor: '#ffffff' },
    { id: 'cash-13', type: 'cash', value: val(800), label: `${val(800)} €`, color: '#0f766e', textColor: '#ffffff' },
    { id: 'lose-2', type: 'lose_turn', label: 'PASSE', color: '#f8fafc', textColor: '#0f172a' },
    { id: 'cash-14', type: 'cash', value: val(500), label: `${val(500)} €`, color: '#ea580c', textColor: '#ffffff' },
    { id: 'cash-15', type: 'cash', value: val(1500), label: `${val(1500)} €`, color: '#eab308', textColor: '#0f172a' },
    { id: 'cash-16', type: 'cash', value: val(200), label: `${val(200)} €`, color: '#0369a1', textColor: '#ffffff' },
  ];
}

// Petite Roue de la Grande Finale (enveloppes secrètes)
export const FINAL_WHEEL_ENVELOPES = [
  { label: '★', value: 5000, color: '#0284c7' },
  { label: '★', value: 10000, color: '#059669' },
  { label: '★', value: 15000, color: '#d97706' },
  { label: '★', value: 20000, color: '#e11d48' },
  { label: '★', value: 5000, color: '#0891b2' },
  { label: '★', value: 25000, color: '#ca8a04' },
  { label: '★', value: 10000, color: '#15803d' },
  { label: '★', value: 50000, color: '#b45309' },
  { label: '★', value: 15000, color: '#1d4ed8' },
  { label: '★', value: 100000, color: '#eab308' },
  { label: '★', value: 10000, color: '#dc2626' },
  { label: '★', value: 20000, color: '#0f766e' },
];
