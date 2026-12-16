// Mise en page intelligente du panneau lumineux TV (4 lignes max, centré comme à la télé)

const MAX_COLS = 12;

export function layoutPuzzleLines(text) {
  const words = text.split(' ');
  const lines = [];
  let current = '';

  for (const word of words) {
    if (!current) {
      current = word;
    } else if (current.length + 1 + word.length <= MAX_COLS) {
      current += ' ' + word;
    } else {
      lines.push(current);
      current = word;
    }
  }
  if (current) lines.push(current);

  // Garantir au moins 2 lignes pour l'esthétique TV
  while (lines.length < 2) {
    lines.push('');
  }

  return lines.slice(0, 4);
}

export function renderBoard(container, puzzleText, revealedSet, newlyRevealedChar = null) {
  const lines = layoutPuzzleLines(puzzleText);
  container.innerHTML = '';

  lines.forEach((line) => {
    const rowEl = document.createElement('div');
    rowEl.className = 'board-row';

    // Centrer la ligne dans une grille de 12 cases (ou plus si un mot dépasse)
    const cols = Math.max(MAX_COLS, line.length);
    const padLeft = Math.floor((cols - line.length) / 2);

    for (let i = 0; i < cols; i++) {
      const char = i >= padLeft && i < padLeft + line.length ? line[i - padLeft] : ' ';
      const cell = document.createElement('div');

      if (char === ' ') {
        cell.className = 'board-cell cell-empty';
      } else {
        const isRevealed = revealedSet.has(char);
        const isNew = isRevealed && newlyRevealedChar === char;
        cell.className = `board-cell cell-letter ${isRevealed ? 'is-revealed' : ''} ${isNew ? 'is-new' : ''}`;
        cell.innerHTML = `<span class="cell-face">${isRevealed ? char : ''}</span>`;
      }
      rowEl.appendChild(cell);
    }

    container.appendChild(rowEl);
  });
}
