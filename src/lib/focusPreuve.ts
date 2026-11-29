/**
 * Fiche précise à montrer quand la salle d'audit ouvre une preuve (point 6 du plan v2).
 * App la pose avant d'ouvrir la page ; la pagination ouvre la page qui contient la fiche ;
 * App cherche ensuite l'élément [data-focus-id] pour le faire défiler et l'entourer.
 */
export interface FocusPreuve { id: string; ref: string }

let courant: FocusPreuve | null = null;

export const poserFocusPreuve = (f: FocusPreuve | null) => { courant = f; };
export const lireFocusPreuve = (): FocusPreuve | null => courant;

/**
 * Cherche l'élément [data-focus-id] de la fiche pendant ~6 s (les pages se chargent à la demande),
 * le fait défiler au centre et le marque (attribut non géré par React, il survit aux rendus).
 * Renvoie la fonction d'arrêt.
 */
export function chercherFiche(id: string, surEtat: (e: 'TROUVE' | 'ABSENT') => void, essaisMax = 30, delaiMs = 200): () => void {
  let essais = 0;
  const minuterie = setInterval(() => {
    essais++;
    const el = document.querySelector(`[data-focus-id="${CSS.escape(id)}"]`) as HTMLElement | null;
    if (el) {
      clearInterval(minuterie);
      const reduit = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      el.scrollIntoView({ behavior: reduit ? 'auto' : 'smooth', block: 'center' });
      el.setAttribute('data-focus-actif', '');
      surEtat('TROUVE');
    } else if (essais >= essaisMax) { clearInterval(minuterie); surEtat('ABSENT'); }
  }, delaiMs);
  return () => clearInterval(minuterie);
}

/** Page (à partir de 1) qui contient la fiche, ou null si elle n'est pas dans la liste. */
export function pageDuFocus(items: { id?: unknown }[], parPage: number): number | null {
  if (!courant || parPage <= 0) return null;
  const i = items.findIndex(x => x && String(x.id) === courant!.id);
  return i < 0 ? null : Math.floor(i / parPage) + 1;
}
