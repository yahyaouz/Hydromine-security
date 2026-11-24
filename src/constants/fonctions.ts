// Libellés de fonction : les 5 mines sont des « sites » (un site regroupe plusieurs chantiers).
// Les anciennes données gardent « Responsable de chantier » / « Secrétaire de chantier » : affichées avec le libellé actuel.
const ANCIENS_LIBELLES: Record<string, string> = {
  'Responsable de chantier': 'Responsable de site',
  'Secrétaire de chantier': 'Secrétaire de site',
  'Magasinier de chantier': 'Magasinier de site',
};

export const libelleFonction = (f?: string): string => (f ? ANCIENS_LIBELLES[f] ?? f : '');
