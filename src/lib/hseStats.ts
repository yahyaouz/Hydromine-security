import { db } from './db';
import type { Site } from '../types';

export type SiteFilter = Site | 'TOUS';

// ---------- Dates (heure LOCALE, jamais UTC) ----------
export const localMonth = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;

const parseDay = (dateStr: string): Date | null => {
  const parts = (dateStr || '').split('T')[0].split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
};

const diffJours = (from: Date, to: Date): number =>
  Math.round((to.getTime() - from.getTime()) / 86400000);

const aujourdhuiMinuit = (): Date => {
  const n = new Date();
  return new Date(n.getFullYear(), n.getMonth(), n.getDate());
};

// Une date appartient-elle à la période ? ('TOUS' = toute l'histoire, 'AAAA' = année, 'AAAA-MM' = mois)
export const dansPeriode = (date: string | undefined, periode: string): boolean =>
  periode === 'TOUS' || !!(date && date.startsWith(periode));

// Période précédente : 'AAAA-MM' -> mois d'avant, 'AAAA' -> année d'avant, 'TOUS' -> aucune
export const periodePrecedente = (periode: string): string | null => {
  if (/^\d{4}-\d{2}$/.test(periode)) {
    const [y, m] = periode.split('-').map(Number);
    return localMonth(new Date(y, m - 2, 1));
  }
  if (/^\d{4}$/.test(periode)) return String(Number(periode) - 1);
  return null;
};

// ---------- Existence de données réelles ----------
export const hasDataForPeriod = (site: SiteFilter, periode: string, avecArriereAnomalies = false): boolean => {
  const matchSite = (s: string) => site === 'TOUS' || s === site;
  if (db.getEvenements().some(e => matchSite(e.site) && dansPeriode(e.date, periode))) return true;
  if (db.getAnomalies().some(a => matchSite(a.site) && (dansPeriode(a.date, periode) || (avecArriereAnomalies && a.statut !== 'RESOLU')))) return true;
  if (db.getAudits().some(a => !a.deleted && matchSite(a.site) && dansPeriode(a.date, periode))) return true;
  if (db.getSensibilisationsRealisees().some(s => matchSite(s.site) && dansPeriode(s.date, periode))) return true;
  if (db.getStatsHeures().some(h => matchSite(h.site) && dansPeriode(h.periode, periode) && Number(h.heures) > 0)) return true;
  return false;
};

// ---------- Heures travaillées ----------
export const heuresSaisies = (site: SiteFilter, periode: string): number =>
  db.getStatsHeures()
    .filter(h => (site === 'TOUS' || h.site === site) && dansPeriode(h.periode, periode))
    .reduce((acc, h) => acc + (Number(h.heures) || 0), 0);

// Vrai si au moins un accident de la période tombe dans un mois (du même chantier) sans heures saisies
export const heuresIncompletes = (site: SiteFilter, periode: string): boolean => {
  const heures = db.getStatsHeures();
  return db.getEvenements().some(e =>
    e.type === 'ACCIDENT' &&
    !!e.date &&
    (site === 'TOUS' || e.site === site) &&
    dansPeriode(e.date, periode) &&
    !heures.some(h => h.site === e.site && h.periode === e.date.slice(0, 7) && Number(h.heures) > 0)
  );
};

// ---------- Jours sans accident ----------
const datesAccidents = (site: SiteFilter): string[] =>
  db.getEvenements()
    .filter(e => e.type === 'ACCIDENT' && e.estLTA !== false && !!e.date && (site === 'TOUS' || e.site === site))
    .map(e => e.date.slice(0, 10))
    .sort();

// null = aucun accident enregistré (on n'invente pas de valeur)
export const joursSansAccident = (site: SiteFilter): number | null => {
  const dates = datesAccidents(site);
  if (dates.length === 0) return null;
  const last = parseDay(dates[dates.length - 1]);
  if (!last) return null;
  return Math.max(0, diffJours(last, aujourdhuiMinuit()));
};

// Record = plus longue période sans accident (entre deux accidents enregistrés, période en cours incluse).
// null = aucun accident enregistré : le record ne peut pas être établi.
export const recordSansAccident = (site: SiteFilter): number | null => {
  const dates = datesAccidents(site)
    .map(parseDay)
    .filter((d): d is Date => d !== null);
  if (dates.length === 0) return null;
  let best = 0;
  for (let i = 1; i < dates.length; i++) {
    best = Math.max(best, diffJours(dates[i - 1], dates[i]));
  }
  best = Math.max(best, diffJours(dates[dates.length - 1], aujourdhuiMinuit()));
  return best;
};

// ---------- Tendance réelle du score ----------
export type TendanceScore =
  | { trend: 'UP' | 'DOWN' | 'STABLE'; delta: number }
  | { trend: 'NONE'; delta: 0 };

// Score de la période choisie moins score de la période précédente (en points).
// NONE si 'Tout-temps' ou si l'une des deux périodes n'a aucune donnée.
export const tendanceScore = (site: SiteFilter, periode: string): TendanceScore => {
  const prev = periodePrecedente(periode);
  if (!prev) return { trend: 'NONE', delta: 0 };
  if (!hasDataForPeriod(site, periode) || !hasDataForPeriod(site, prev)) return { trend: 'NONE', delta: 0 };
  const delta = db.getSafetyScore(site, periode) - db.getSafetyScore(site, prev);
  if (delta === 0) return { trend: 'STABLE', delta: 0 };
  return { trend: delta > 0 ? 'UP' : 'DOWN', delta };
};

export const formatTendance = (t: TendanceScore): string => {
  if (t.trend === 'NONE') return '—';
  if (t.trend === 'STABLE') return 'Stable';
  return `${t.delta > 0 ? '+' : ''}${t.delta} pts`;
};
