/** Normalise un texte pour les recherches (minuscules, sans accents). */
export function normaliser(valeur: string | null | undefined): string {
  return (valeur ?? '')
    .toString()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim();
}

/** Vrai si au moins un des champs contient la recherche. */
export function contient(recherche: string, ...champs: (string | number | null | undefined)[]): boolean {
  const r = normaliser(recherche);
  return !r || champs.some((c) => normaliser(c === null || c === undefined ? '' : String(c)).includes(r));
}
