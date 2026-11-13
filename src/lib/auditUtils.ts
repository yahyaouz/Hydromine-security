import type { AuditSection, AuditStatut } from '../types';

type AuditItem = AuditSection['items'][number];

/** Liste des chantiers d'un rapport. Les anciens rapports sans chantier utilisaient « Chantier principal ». */
export function splitChantiers(chantier?: string, legacyFallback = false): string[] {
  const list = chantier ? chantier.split(',').map((s) => s.trim()).filter(Boolean) : [];
  if (list.length === 0 && legacyFallback) return ['Chantier principal'];
  return list;
}

/** Statut d'un point de contrôle pour un chantier (gère les anciens rapports : conforme true/false). */
export function getCellStatus(item: AuditItem, ch: string): { statut: AuditStatut; commentaire: string } {
  const cell = item.chantiersStatuses?.[ch];
  if (cell) {
    return {
      statut: cell.statut ?? (cell.conforme ? 'CONFORME' : 'ECART'),
      commentaire: cell.commentaire || '',
    };
  }
  const modern =
    !!item.statut || Object.values(item.chantiersStatuses || {}).some((c) => !!c.statut);
  if (modern) return { statut: 'NON_EVALUE', commentaire: '' };
  return { statut: item.conforme ? 'CONFORME' : 'ECART', commentaire: item.commentaire || '' };
}

export interface AuditStats {
  conforme: number;
  ecarts: number;
  na: number;
  nonEvalues: number;
  evalues: number; // conformes + écarts (le N/A et le non évalué sont exclus du score)
  score: number; // 0 si aucun point évalué
}

export function computeAuditStats(sections: AuditSection[], chantiers: string[]): AuditStats {
  let conforme = 0, ecarts = 0, na = 0, nonEvalues = 0;
  sections.forEach((sec) =>
    sec.items.forEach((item) =>
      chantiers.forEach((ch) => {
        const { statut } = getCellStatus(item, ch);
        if (statut === 'CONFORME') conforme++;
        else if (statut === 'ECART') ecarts++;
        else if (statut === 'NA') na++;
        else nonEvalues++;
      }),
    ),
  );
  const evalues = conforme + ecarts;
  return {
    conforme, ecarts, na, nonEvalues, evalues,
    score: evalues > 0 ? Math.round((conforme / evalues) * 100) : 0,
  };
}

/** Écart considéré critique (génère un plan d'action) — détection par mots-clés validée par le responsable HSE. */
export function isCriticalItem(sectionTitle: string, label: string): boolean {
  const cat = (sectionTitle || '').toLowerCase();
  const l = (label || '').toLowerCase();
  return (
    cat.includes('soutènement') ||
    cat.includes('génie minier') ||
    l.includes('purge') ||
    l.includes('bloc') ||
    l.includes('boulon') ||
    l.includes('gaz') ||
    l.includes('électr') ||
    l.includes('ventil') ||
    l.includes('radon')
  );
}

export const AUDIT_POINTAGE_POINTS: Record<string, number> = {
  'Excellent': 1,
  'Moyen': 0,
  'Avertissement verbal': -1,
  'Avertissement écrit': -2,
};
