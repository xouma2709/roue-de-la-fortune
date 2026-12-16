import puzzlesData from './puzzlesData.json';

export const CLASSIC_PUZZLES = [...puzzlesData.classic];
export const TOSSUP_PUZZLES = [...puzzlesData.tossup];
export const FINAL_PUZZLES = [...puzzlesData.final];

export function normalizeFrench(str) {
  return (str || '')
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function mergeRemotePuzzles(remoteData) {
  if (!remoteData || typeof remoteData !== 'object') return;
  const mergeInto = (sourceObj, targetArr) => {
    if (!sourceObj) return;
    const items = Array.isArray(sourceObj) ? sourceObj : Object.values(sourceObj);
    const seen = new Set(targetArr.map((p) => p.text));
    items.forEach((p) => {
      const text = normalizeFrench(p?.text);
      const category = (p?.category || 'TV').toUpperCase().trim();
      if (text && !seen.has(text)) {
        seen.add(text);
        targetArr.push({ category, text });
      }
    });
  };
  mergeInto(remoteData.classic, CLASSIC_PUZZLES);
  mergeInto(remoteData.tossup, TOSSUP_PUZZLES);
  mergeInto(remoteData.final, FINAL_PUZZLES);
}

function pickFrom(list, usedSet) {
  const pool = list.filter((p) => !usedSet.has(p.text));
  const source = pool.length ? pool : list;
  const picked = source[Math.floor(Math.random() * source.length)];
  usedSet.add(picked.text);
  return picked;
}

export function pickTossUpPuzzle(usedSet = new Set()) {
  return pickFrom(TOSSUP_PUZZLES, usedSet);
}

export function pickClassicPuzzle(usedSet = new Set()) {
  return pickFrom(CLASSIC_PUZZLES, usedSet);
}

export function pickFinalPuzzle(usedSet = new Set()) {
  return pickFrom(FINAL_PUZZLES, usedSet);
}
