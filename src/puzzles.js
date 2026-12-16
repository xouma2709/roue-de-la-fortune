// Base d'énigmes françaises authentiques façon TV (TF1 / M6)
// Toutes les réponses sont normalisées sans accents pour le panneau TV,
// mais l'affichage peut montrer les apostrophes, tirets et espaces.

export const PUZZLES = [
  // EXPRESSIONS POPULAIRES
  { category: 'EXPRESSION', text: 'AVOIR LE COEUR SUR LA MAIN' },
  { category: 'EXPRESSION', text: 'TOMBER DANS LES POMMES' },
  { category: 'EXPRESSION', text: 'POSER UN LAPIN A QUELQU UN' },
  { category: 'EXPRESSION', text: 'COUPER LA POIRE EN DEUX' },
  { category: 'EXPRESSION', text: 'METTRE LES PIEDS DANS LE PLAT' },
  { category: 'EXPRESSION', text: 'AVOIR UN CHAT DANS LA GORGE' },
  { category: 'EXPRESSION', text: 'FAIRE D UNE PIERRE DEUX COUPS' },
  { category: 'EXPRESSION', text: 'CASSER DU SUCRE SUR LE DOS' },
  { category: 'EXPRESSION', text: 'TOURNER AUTOUR DU POT' },
  { category: 'EXPRESSION', text: 'PRENDRE SES JAMBES A SON COU' },
  { category: 'EXPRESSION', text: 'NE PAS Y ALLER PAR QUATRE CHEMINS' },
  { category: 'EXPRESSION', text: 'APPELER UN CHAT UN CHAT' },
  { category: 'EXPRESSION', text: 'AVOIR LA TETE DANS LES NUAGES' },
  { category: 'EXPRESSION', text: 'DONNER SA LANGUE AU CHAT' },

  // CINÉMA & SÉRIES
  { category: 'CINEMA', text: 'LE FABULEUX DESTIN D AMELIE POULAIN' },
  { category: 'CINEMA', text: 'BIENVENUE CHEZ LES CHTIS' },
  { category: 'CINEMA', text: 'LA GRANDE VADROUILLE' },
  { category: 'CINEMA', text: 'LES BRONZES FONT DU SKI' },
  { category: 'CINEMA', text: 'LE DINER DE CONS' },
  { category: 'CINEMA', text: 'INTOUCHABLES' },
  { category: 'CINEMA', text: 'ASTERIX ET OBELIX MISSION CLEOPATRE' },
  { category: 'CINEMA', text: 'RETOUR VERS LE FUTUR' },
  { category: 'CINEMA', text: 'LE SEIGNEUR DES ANNEAUX' },
  { category: 'CINEMA', text: 'LA CITE DE LA PEUR' },

  // GASTRONOMIE
  { category: 'GASTRONOMIE', text: 'BOEUF BOURGUIGNON' },
  { category: 'GASTRONOMIE', text: 'BLANQUETTE DE VEAU' },
  { category: 'GASTRONOMIE', text: 'TARTE TATIN AUX POMMES' },
  { category: 'GASTRONOMIE', text: 'CROISSANT AU BEURRE' },
  { category: 'GASTRONOMIE', text: 'GRATTIN DAUPHINOIS' },
  { category: 'GASTRONOMIE', text: 'MOUSSE AU CHOCOLAT NOIR' },
  { category: 'GASTRONOMIE', text: 'RACLETTE ET CHARCUTERIE' },
  { category: 'GASTRONOMIE', text: 'GALETTE BRETONNE AU SARRASIN' },
  { category: 'GASTRONOMIE', text: 'CREME BRULEE A LA VANILLE' },
  { category: 'GASTRONOMIE', text: 'CASSOULET TOULOUSAIN' },

  // GÉOGRAPHIE & VOYAGES
  { category: 'VOYAGE', text: 'LE MONT SAINT MICHEL' },
  { category: 'VOYAGE', text: 'LA COTE D AZUR EN ETE' },
  { category: 'VOYAGE', text: 'LES CHATEAUX DE LA LOIRE' },
  { category: 'VOYAGE', text: 'LA TOUR EIFFEL A PARIS' },
  { category: 'VOYAGE', text: 'LES CALANQUES DE CASSIS' },
  { category: 'VOYAGE', text: 'LE PONT DU GARD' },
  { category: 'VOYAGE', text: 'LES GORGES DU VERDON' },
  { category: 'VOYAGE', text: 'LA DUNE DU PILAT' },
  { category: 'VOYAGE', text: 'LES CHAMPS ELYSEES' },
  { category: 'VOYAGE', text: 'LE VOLCAN DU PITON DE LA FOURNAISE' },

  // MUSIQUE & CHANSONS
  { category: 'CHANSON', text: 'LA VIE EN ROSE' },
  { category: 'CHANSON', text: 'LES LACS DU CONNEMARA' },
  { category: 'CHANSON', text: 'JE TE DONNE' },
  { category: 'CHANSON', text: 'ALLUMER LE FEU' },
  { category: 'CHANSON', text: 'L AURA DE LA NUIT' },
  { category: 'CHANSON', text: 'DERNIERE DANSE' },
  { category: 'CHANSON', text: 'MISTRAL GAGNANT' },
  { category: 'CHANSON', text: 'FOR ME FORMIDABLE' },
  { category: 'CHANSON', text: 'LES COPAINS D ABORD' },
  { category: 'CHANSON', text: 'LA BOHEME' },

  // VIE QUOTIDIENNE & LOISIRS
  { category: 'LOISIRS', text: 'UNE PARTIE DE PETANQUE AU SOLEIL' },
  { category: 'LOISIRS', text: 'UN WEEK END A LA CAMPAGNE' },
  { category: 'LOISIRS', text: 'FAIRE LES SOLDES D HIVER' },
  { category: 'LOISIRS', text: 'LIRE UN ROMAN POLICIER' },
  { category: 'LOISIRS', text: 'UNE BALADE EN VELO EN FORET' },
  { category: 'LOISIRS', text: 'UN PIQUE NIQUE SUR LA PLAGE' },
  { category: 'LOISIRS', text: 'REGARDER UN FEU D ARTIFICE' },
  { category: 'LOISIRS', text: 'PRENDRE UN CAFE EN TERRASSE' },

  // PERSONNALITÉS & HISTOIRE
  { category: 'HISTOIRE', text: 'NAPOLEON BONAPARTE' },
  { category: 'HISTOIRE', text: 'MARIE CURIE' },
  { category: 'HISTOIRE', text: 'VICTOR HUGO' },
  { category: 'HISTOIRE', text: 'LEONARD DE VINCI' },
  { category: 'HISTOIRE', text: 'JULES VERNE' },
  { category: 'HISTOIRE', text: 'JEANNE D ARC' },
  { category: 'HISTOIRE', text: 'GUSTAVE EIFFEL' },
  { category: 'HISTOIRE', text: 'LOUIS PASTEUR' }
];

// Énigmes plus courtes et percutantes pour la Grande Finale (10-15 secondes)
export const FINAL_PUZZLES = [
  { category: 'OBJET', text: 'UN SABLIER EN VERRE' },
  { category: 'NATURE', text: 'UN ARC EN CIEL' },
  { category: 'GASTRONOMIE', text: 'UN PAIN AU CHOCOLAT' },
  { category: 'EXPRESSION', text: 'A BON ENTENDEUR' },
  { category: 'LOISIRS', text: 'JEU DE SOCIETE' },
  { category: 'VOYAGE', text: 'BILLET D AVION' },
  { category: 'OBJET', text: 'UNE BOUSSOLE ANCIENNE' },
  { category: 'NATURE', text: 'ETOILE FILANTE' },
  { category: 'EXPRESSION', text: 'COUP DE FOUDRE' },
  { category: 'METIER', text: 'CHEF D ORCHESTRE' },
  { category: 'OBJET', text: 'CLE USB' },
  { category: 'VOYAGE', text: 'VALISE A ROULETTES' }
];

export function normalizeFrench(str) {
  return str
    .toUpperCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^A-Z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function pickUniquePuzzles(count, usedSet = new Set()) {
  const pool = PUZZLES.filter((p) => !usedSet.has(p.text));
  const shuffled = [...pool].sort(() => Math.random() - 0.5);
  const picked = shuffled.slice(0, count);
  picked.forEach((p) => usedSet.add(p.text));
  return picked;
}

export function pickFinalPuzzle(usedSet = new Set()) {
  const pool = FINAL_PUZZLES.filter((p) => !usedSet.has(p.text));
  const list = pool.length ? pool : FINAL_PUZZLES;
  const picked = list[Math.floor(Math.random() * list.length)];
  usedSet.add(picked.text);
  return picked;
}

export function registerExtraPuzzles(list = []) {
  list.forEach((item) => {
    const cleanText = normalizeFrench(item.text || '');
    const cleanCat = (item.category || 'PERSO').toUpperCase().trim();
    if (!cleanText || cleanText.length < 3) return;
    const target = item.is_final ? FINAL_PUZZLES : PUZZLES;
    if (!target.some((p) => p.text === cleanText)) {
      target.unshift({ category: cleanCat, text: cleanText });
    }
  });
}
