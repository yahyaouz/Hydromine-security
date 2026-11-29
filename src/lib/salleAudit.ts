/**
 * Salle d'audit ISO — logique sans affichage (testable seule).
 * Règles : plan de construction du 29/11/2026. Aucun nouveau seuil, aucun pourcentage affiché :
 * l'état d'une clause vient uniquement de `scoreObtenu` et `status` du moteur (calculateAllIsoScores).
 */
import type { IsoClause } from '../constants/isoMapping';
import type { IsoClauseScore, IsoNorme, IsoScoreResult, Site } from '../types';

export const SITES_AUDIT: Site[] = ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'];
export const NORMES_AUDIT: { norme: IsoNorme; code: string; nom: string; prefixe: string }[] = [
  { norme: 'ISO_45001', code: 'ISO 45001:2018', nom: 'Santé et sécurité au travail', prefixe: '45001' },
  { norme: 'ISO_14001', code: 'ISO 14001:2026', nom: 'Management environnemental', prefixe: '14001' },
  { norme: 'ISO_9001', code: 'ISO 9001:2026', nom: 'Management de la qualité', prefixe: '9001' },
];

// ─── États de preuve ─────────────────────────────────────────────────────────
export type EtatPreuve = 'COMPLETE' | 'PARTIELLE' | 'SANS';
export const LIBELLE_ETAT: Record<EtatPreuve, string> = { COMPLETE: 'Preuve complète', PARTIELLE: 'Preuve partielle', SANS: 'Sans preuve' };
const RANG: Record<EtatPreuve, number> = { SANS: 0, PARTIELLE: 1, COMPLETE: 2 };

/** Règle exacte (section 5 du plan) : AUDIT_READY = complète ; score 0 = sans preuve ; sinon partielle. */
export function etatDeClause(c: Pick<IsoClauseScore, 'scoreObtenu' | 'status'>): EtatPreuve {
  if (!(c.scoreObtenu > 0)) return 'SANS';
  return c.status === 'AUDIT_READY' ? 'COMPLETE' : 'PARTIELLE';
}

/** Une clause n'est jamais montrée plus forte que sa partie la plus faible. */
export function pireEtat(etats: EtatPreuve[]): EtatPreuve {
  if (etats.length === 0) return 'SANS';
  return etats.reduce((a, b) => (RANG[b] < RANG[a] ? b : a));
}

// ─── Regroupement des 122 entrées par norme et numéro de clause ─────────────
export interface GroupeClause {
  cle: string;            // ex. "ISO_9001|7.4"
  norme: IsoNorme;
  clause: string;         // ex. "7.4"
  titre: string;
  description: string;
  entrees: IsoClause[];   // l'entrée principale d'abord
  sourcesPreuve: string[];
}

/** Numéro de clause seul : « 5.1.1 i » → « 5.1.1 », « 4.3 (non applicables) » → « 4.3 ». */
export function numeroClause(clause: string): string {
  const m = String(clause).trim().match(/^\d+(?:\.\d+)*/);
  return m ? m[0] : String(clause).trim();
}

export function regrouperClauses(map: IsoClause[]): GroupeClause[] {
  const groupes = new Map<string, GroupeClause>();
  for (const c of map) {
    const num = numeroClause(c.clause);
    const cle = `${c.norme}|${num}`;
    let g = groupes.get(cle);
    if (!g) {
      g = { cle, norme: c.norme, clause: num, titre: c.titre, description: c.description, entrees: [], sourcesPreuve: [] };
      groupes.set(cle, g);
    }
    g.entrees.push(c);
  }
  for (const g of groupes.values()) {
    const prefixe = NORMES_AUDIT.find(n => n.norme === g.norme)!.prefixe;
    const principale = g.entrees.find(e => e.id === `${prefixe}-${g.clause}`) || g.entrees[0];
    g.entrees = [principale, ...g.entrees.filter(e => e !== principale)];
    g.titre = principale.titre;
    g.description = principale.description;
    g.sourcesPreuve = Array.from(new Set(g.entrees.flatMap(e => e.sourcesPreuve || []))).sort();
  }
  return Array.from(groupes.values()).sort((a, b) =>
    NORMES_AUDIT.findIndex(n => n.norme === a.norme) - NORMES_AUDIT.findIndex(n => n.norme === b.norme) || comparerClauses(a.clause, b.clause));
}

export function comparerClauses(a: string, b: string): number {
  const pa = a.split('.').map(Number), pb = b.split('.').map(Number);
  for (let i = 0; i < Math.max(pa.length, pb.length); i++) {
    const d = (pa[i] ?? -1) - (pb[i] ?? -1);
    if (d !== 0) return d;
  }
  return 0;
}

/** Numéros de clause présents dans les 3 normes (calculé, jamais écrit à la main). */
export function clausesCommunes(map: IsoClause[]): Set<string> {
  const parNorme = NORMES_AUDIT.map(n => new Set(map.filter(c => c.norme === n.norme).map(c => numeroClause(c.clause))));
  return new Set(Array.from(parNorme[0]).filter(cl => parNorme[1].has(cl) && parNorme[2].has(cl)));
}

/** État d'un groupe dans un résultat du moteur (pire état de ses entrées). Entrée absente du résultat = sans preuve. */
export function etatDuGroupe(g: GroupeClause, resultat: IsoScoreResult | undefined): EtatPreuve {
  if (!resultat) return 'SANS';
  return pireEtat(g.entrees.map(e => {
    const sc = resultat.byClause.find(b => b.clauseId === e.id);
    return sc ? etatDeClause(sc) : 'SANS';
  }));
}

export function scoresDuGroupe(g: GroupeClause, resultat: IsoScoreResult | undefined): IsoClauseScore[] {
  if (!resultat) return [];
  return g.entrees.map(e => resultat.byClause.find(b => b.clauseId === e.id)).filter(Boolean) as IsoClauseScore[];
}

// ─── Libellés des sources (collection → page de la plateforme) ──────────────
export const LIBELLE_SOURCE: Record<string, string> = {
  documents_iso: 'Gestion documentaire',
  registre_risques: 'Registre des risques',
  sensibilisations: 'Sensibilisations',
  plan_actions: "Plans d'actions",
  revues_direction: 'Revues de direction',
  audits: 'Audits internes',
  programme_audits: "Programme d'audits",
  anomalies: 'Anomalies',
  objectifs_cibles: 'Objectifs et cibles',
  travailleurs: 'Gestion des effectifs',
  fournisseurs: 'Fournisseurs et prestataires',
  changements_sme: 'Planification des changements',
  lois_evaluations: 'Référentiel légal',
  exigences_conformite: 'Exigences de conformité',
  communications_externes: 'Communications externes',
  messages_officiels: 'Messages officiels',
  dialogues: 'Dialogues de sécurité',
  stats_heures: 'Heures travaillées',
  evenements: 'Flash accidents et incidents',
  iso_scores: 'Historique des résultats ISO',
  env_monitoring: 'Suivi environnemental',
  seuils_env: 'Seuils environnementaux',
  attachements_mensuels: 'Attachements mensuels',
  satisfaction_clients: 'Retours du client',
  contrats_client: 'Contrats et avenants',
  biens_client: 'Biens du client',
  vehicle_checks: 'Contrôles VGP des engins',
  emergency_alerts: "Alertes d'urgence",
  exercices_urgence: "Exercices d'urgence",
  equipements_etalonnage: 'Équipements de mesure',
  coordinations_site: 'Coordination de site',
  permis_travail: 'Permis de travail',
  enlevements_dechets: 'Enlèvements de déchets',
};
export const libelleSource = (col: string) => LIBELLE_SOURCE[col] || col;

// ─── Où ouvrir chaque preuve dans la plateforme (onglet de App.tsx) ─────────
export interface CiblePreuve { tab: string; settingsTab?: 'HEURES' | 'CHANTIERS' | 'MESSAGERIE'; chemin: string; superadminSeul?: boolean }
export const CIBLE_SOURCE: Record<string, CiblePreuve> = {
  documents_iso: { tab: 'documents', chemin: 'Gestion documentaire' },
  registre_risques: { tab: 'risks', chemin: 'Registre des risques' },
  sensibilisations: { tab: 'meeting', chemin: 'Dialogues de sécurité' },
  dialogues: { tab: 'meeting', chemin: 'Dialogues de sécurité' },
  exercices_urgence: { tab: 'meeting', chemin: 'Dialogues de sécurité › exercices' },
  plan_actions: { tab: 'capa', chemin: "Registre terrain › Plans d'actions" },
  coordinations_site: { tab: 'capa', chemin: "Registre terrain › Plans d'actions" },
  anomalies: { tab: 'anomaly', chemin: 'Registre terrain › Anomalies' },
  evenements: { tab: 'event', chemin: 'Registre terrain › Flash accidents' },
  emergency_alerts: { tab: 'event', chemin: 'Registre terrain › Flash accidents' },
  vehicle_checks: { tab: 'vgp', chemin: 'Registre terrain › VGP engins' },
  revues_direction: { tab: 'direction', chemin: 'Direction › Revue de direction' },
  audits: { tab: 'audit', chemin: 'Visites de terrain' },
  programme_audits: { tab: 'settings', settingsTab: 'CHANTIERS', chemin: "Paramètres › Configuration › Programme d'audits" },
  objectifs_cibles: { tab: 'objectifs', chemin: 'Objectifs et cibles' },
  travailleurs: { tab: 'workforce', chemin: 'Gestion des effectifs' },
  fournisseurs: { tab: 'fournisseurs', chemin: 'Fournisseurs et prestataires' },
  changements_sme: { tab: 'changements', chemin: 'Planification des changements' },
  lois_evaluations: { tab: 'laws', chemin: 'Référentiel légal' },
  exigences_conformite: { tab: 'laws', chemin: 'Référentiel légal › exigences' },
  iso_scores: { tab: 'iso', chemin: 'Certification ISO' },
  stats_heures: { tab: 'settings', settingsTab: 'HEURES', chemin: 'Paramètres › Heures et clôtures' },
  env_monitoring: { tab: 'settings', settingsTab: 'CHANTIERS', chemin: 'Paramètres › Configuration › Suivi environnemental' },
  seuils_env: { tab: 'settings', settingsTab: 'CHANTIERS', chemin: 'Paramètres › Configuration › Seuils' },
  equipements_etalonnage: { tab: 'settings', settingsTab: 'CHANTIERS', chemin: 'Paramètres › Configuration › Équipements de mesure' },
  attachements_mensuels: { tab: 'settings', settingsTab: 'CHANTIERS', chemin: 'Paramètres › Configuration › Attachements' },
  satisfaction_clients: { tab: 'settings', settingsTab: 'CHANTIERS', chemin: 'Paramètres › Configuration › Retours du client' },
  contrats_client: { tab: 'settings', settingsTab: 'CHANTIERS', chemin: 'Paramètres › Configuration › Contrats et avenants' },
  biens_client: { tab: 'settings', settingsTab: 'CHANTIERS', chemin: 'Paramètres › Configuration › Biens du client' },
  enlevements_dechets: { tab: 'settings', settingsTab: 'CHANTIERS', chemin: 'Paramètres › Configuration › Enlèvements de déchets' },
  communications_externes: { tab: 'settings', settingsTab: 'MESSAGERIE', chemin: 'Paramètres › Messagerie', superadminSeul: true },
  messages_officiels: { tab: 'settings', settingsTab: 'MESSAGERIE', chemin: 'Paramètres › Messagerie', superadminSeul: true },
  permis_travail: { tab: 'permis-travail', chemin: 'Permis de travail' },
};

// ─── Mois de référence ───────────────────────────────────────────────────────
/** Dernier mois terminé (le mois en cours est encore incomplet). */
export function moisParDefaut(maintenant: Date = new Date()): string {
  const d = new Date(maintenant.getFullYear(), maintenant.getMonth() - 1, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// ─── Tirage au hasard (sans remise, sans biais) ─────────────────────────────
export type Aleatoire = (borneExclue: number) => number;

/** Entier uniforme dans [0, n) avec crypto.getRandomValues (rejet pour éviter le biais du modulo). */
export const aleatoireCrypto: Aleatoire = (n: number) => {
  if (!Number.isInteger(n) || n <= 0) throw new Error('Borne invalide');
  const max = Math.floor(0x100000000 / n) * n;
  const buf = new Uint32Array(1);
  let x: number;
  do { crypto.getRandomValues(buf); x = buf[0]; } while (x >= max);
  return x % n;
};

/** Tire `n` éléments distincts. Si la population est plus petite, la prend entière. */
export function tirer<T>(population: T[], n: number, alea: Aleatoire = aleatoireCrypto): T[] {
  const copie = population.slice();
  const k = Math.max(0, Math.min(Math.floor(n), copie.length));
  for (let i = 0; i < k; i++) {
    const j = i + alea(copie.length - i);
    [copie[i], copie[j]] = [copie[j], copie[i]];
  }
  return copie.slice(0, k);
}

// ─── Noms masqués ────────────────────────────────────────────────────────────
/** Code stable tiré de l'identifiant (FNV-1a 32 bits) : « T-xxxxxx ». */
export function codeMasque(id: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i++) { h ^= id.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
  return 'T-' + h.toString(36).toUpperCase().padStart(6, '0').slice(-6);
}

// ─── Registres d'échantillonnage ─────────────────────────────────────────────
export type CleRegistre = 'evenements' | 'vehicle_checks' | 'anomalies' | 'enlevements_dechets' | 'attachements_mensuels' | 'satisfaction_clients' | 'sensibilisations';
export const REGISTRES: { cle: CleRegistre; libelle: string; date: (x: any) => string }[] = [
  { cle: 'evenements', libelle: 'Flash accidents et incidents', date: x => x.date || '' },
  { cle: 'vehicle_checks', libelle: 'Contrôles VGP des engins', date: x => x.date || '' },
  { cle: 'anomalies', libelle: 'Anomalies', date: x => x.date || '' },
  { cle: 'enlevements_dechets', libelle: 'Enlèvements de déchets', date: x => x.date || '' },
  { cle: 'attachements_mensuels', libelle: 'Attachements mensuels', date: x => x.periode || '' },
  { cle: 'satisfaction_clients', libelle: 'Retours du client', date: x => x.dateRetour || x.periode || '' },
  { cle: 'sensibilisations', libelle: 'Sensibilisations', date: x => x.date || '' },
];

/** Population d'un registre : site exact et mois de la date entre `debut` et `fin` (AAAA-MM, inclus). */
export function filtrerPopulation<T extends { site?: string; id?: string }>(items: T[], cle: CleRegistre, site: Site, debut: string, fin: string): T[] {
  const reg = REGISTRES.find(r => r.cle === cle)!;
  return items.filter(x => {
    if (!x || !x.id || x.site !== site) return false;
    const m = String(reg.date(x)).slice(0, 7);
    return m.length === 7 && m >= debut && m <= fin;
  });
}

// ─── Traçabilité (liens existants seulement) ────────────────────────────────
export interface EtapeChaine { titre: string; detail: string; date?: string; manque?: boolean }
export interface Chaine { id: string; site: string; date: string; titre: string; clause: string; etapes: EtapeChaine[] }

interface DonneesChaines {
  evenements: any[]; anomalies: any[]; planActions: any[]; vehicleChecks: any[];
  satisfactions: any[]; attachements: any[]; biens: any[];
}

const ETAT_BIEN: Record<string, string> = { ENDOMMAGE: 'Bien endommagé', PERDU: 'Bien perdu', IMPROPRE: "Bien impropre à l'usage" };
const STATUT_ACTION: Record<string, string> = { 'A FAIRE': 'à faire', 'EN COURS': 'en cours', TERMINE: 'terminée', FAIT: 'terminée' };
const STATUT_ANOMALIE: Record<string, string> = { 'A FAIRE': 'à faire', 'EN COURS': 'en cours', RESOLU: 'résolue' };

function etapeEfficacite(texte?: string): EtapeChaine {
  const t = (texte || '').trim();
  return t ? { titre: 'Efficacité vérifiée', detail: t } : { titre: 'Efficacité non vérifiée', detail: 'Aucune vérification enregistrée', manque: true };
}

function etapesAnomalie(a: any | undefined, d: DonneesChaines, idAttendu?: string): EtapeChaine[] {
  if (!a) return [{ titre: 'Anomalie introuvable', detail: idAttendu ? `Lien enregistré vers ${idAttendu}, fiche absente de cet appareil` : 'Aucune anomalie liée', manque: true }];
  const etapes: EtapeChaine[] = [{ titre: `Anomalie ${a.ref || ''}`.trim(), detail: `${a.categorie || ''} · ${STATUT_ANOMALIE[a.statut] || a.statut || ''}`.replace(/^ · /, ''), date: a.date }];
  const pa = a.planActionId ? d.planActions.find(p => p.id === a.planActionId) : undefined;
  if (pa) etapes.push({ titre: 'Action corrective', detail: `${pa.description || ''} · ${STATUT_ACTION[pa.statut] || pa.statut || ''}`, date: pa.delai });
  else if ((a.actionCorrective || '').trim()) etapes.push({ titre: 'Action prévue', detail: a.actionCorrective, date: a.delai });
  else etapes.push({ titre: 'Aucune action rédigée', detail: '', manque: true });
  if (a.statut === 'RESOLU') etapes.push({ titre: 'Résolue', detail: (a.causeRacine || '').trim() ? `Cause : ${a.causeRacine}` : 'Cause non renseignée', date: a.dateResolution });
  etapes.push(etapeEfficacite(a.verificationEfficacite || pa?.verificationEfficacite));
  return etapes;
}

/** Chaînes d'événements à partir des seuls liens enregistrés ; aucun nom de personne. */
export function construireChaines(d: DonneesChaines): Chaine[] {
  const chaines: Chaine[] = [];
  const ano = (id?: string) => (id ? d.anomalies.find(a => a.id === id) : undefined);

  for (const e of d.evenements) {
    if (!e || !e.id) continue;
    const actions = [e.planAction, ...(e.planActionsSupplementaires || [])].filter(Boolean);
    const etapes: EtapeChaine[] = [{ titre: String(e.type || 'Événement').replace('_', ' ').toLowerCase().replace(/^./, (c: string) => c.toUpperCase()), detail: `${e.localisation || ''}${e.gravite ? ` · gravité ${e.gravite}` : ''}`, date: e.date }];
    etapes.push((e.causeRacine || '').trim() ? { titre: 'Analyse', detail: `Cause racine : ${e.causeRacine}` } : { titre: 'Analyse non renseignée', detail: 'Cause racine absente', manque: true });
    if (actions.length === 0) etapes.push({ titre: "Aucune action enregistrée", detail: '', manque: true });
    actions.forEach((a: any, i: number) => etapes.push({ titre: actions.length > 1 ? `Action ${i + 1}` : 'Action corrective', detail: `${a.description || ''} · ${STATUT_ACTION[a.statut] || a.statut || ''}`, date: a.delai }));
    etapes.push(etapeEfficacite(actions.map((a: any) => a.verificationEfficacite).find((v: any) => (v || '').trim())));
    chaines.push({ id: `ev-${e.id}`, site: e.site, date: e.date || '', titre: `Événement du ${e.date || '?'} · ${e.site}`, clause: e.type === 'INCIDENT_ENV' ? 'ISO 14001 §10.2' : 'ISO 45001 §10.2', etapes });
  }
  for (const v of d.vehicleChecks) {
    if (!v || !v.anomalyId) continue;
    const nc = (v.items || []).filter((i: any) => i && i.conforme === false).length;
    chaines.push({ id: `vgp-${v.id}`, site: v.site, date: v.date || '', titre: `Contrôle VGP ${v.vehiculeId || ''} · ${v.site}`.replace('  ', ' '), clause: 'ISO 45001 §10.2',
      etapes: [{ titre: 'Contrôle VGP', detail: `${nc} point(s) non conforme(s)`, date: v.date }, ...etapesAnomalie(ano(v.anomalyId), d, v.anomalyId)] });
  }
  for (const s of d.satisfactions) {
    if (!s || s.appreciation !== 'A_AMELIORER') continue;
    chaines.push({ id: `sat-${s.id}`, site: s.site, date: s.dateRetour || s.periode || '', titre: `Retour du client ${s.client || ''} · ${s.site}`, clause: 'ISO 9001 §9.1.2 et §10.2',
      etapes: [{ titre: 'Retour « à améliorer »', detail: s.contenu || '', date: s.dateRetour }, ...etapesAnomalie(ano(s.anomalyId), d, s.anomalyId)] });
  }
  for (const t of d.attachements) {
    if (!t || !(t.reserves || '').trim()) continue;
    chaines.push({ id: `att-${t.id}`, site: t.site, date: t.periode || '', titre: `Attachement ${t.periode || ''} · ${t.site}`, clause: 'ISO 9001 §8.6',
      etapes: [{ titre: 'Réserves du client', detail: t.reserves, date: t.dateSignature }, ...etapesAnomalie(ano(t.reservesAnomalyId), d, t.reservesAnomalyId)] });
  }
  for (const b of d.biens) {
    if (!b || !b.etat || b.etat === 'BON') continue;
    chaines.push({ id: `bien-${b.id}`, site: b.site, date: b.dateVerification || '', titre: `Bien du client ${b.designation || ''} · ${b.site}`, clause: 'ISO 9001 §8.5.3',
      etapes: [{ titre: ETAT_BIEN[b.etat] || `Bien : ${b.etat}`, detail: b.dateNotificationClient ? `Client notifié le ${b.dateNotificationClient}` : 'Notification au client non enregistrée', date: b.dateVerification, manque: !b.dateNotificationClient },
        ...etapesAnomalie(ano(b.anomalyId), d, b.anomalyId)] });
  }
  return chaines.sort((a, b) => b.date.localeCompare(a.date));
}

// ─── Comparaison entre deux périodes (point 4) ───────────────────────────────
export const rangEtat = (e: EtatPreuve) => RANG[e];
/** +1 progrès, −1 recul, 0 inchangé */
export function ecartEtat(avant: EtatPreuve, apres: EtatPreuve): -1 | 0 | 1 {
  const d = RANG[apres] - RANG[avant];
  return d > 0 ? 1 : d < 0 ? -1 : 0;
}
export type ModeComparaison = 'MOIS' | 'ANNEE';
/** Mois de référence : le mois précédent, ou le même mois de l'année passée (AAAA-MM). */
export function moisReference(mois: string, mode: ModeComparaison): string {
  const [a, m] = mois.split('-').map(Number);
  const d = mode === 'ANNEE' ? new Date(a - 1, m - 1, 1) : new Date(a, m - 2, 1);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
}

// ─── Plan de visite (point 5) ────────────────────────────────────────────────
/** État courant de chaque clause = son dernier pointage (les pointages ne sont jamais modifiés). */
export function etatsVisite<T extends { cleClause: string; date: string }>(pointages: T[]): Map<string, T> {
  const m = new Map<string, T>();
  pointages.slice().sort((a, b) => b.date.localeCompare(a.date)).forEach(p => { if (!m.has(p.cleClause)) m.set(p.cleClause, p); });
  return m;
}

// ─── Échantillonnage des sites, IAF MD 1:2018 éd. 2 v2 (2023) (point 6) ─────
/** Arrondi à l'entier supérieur, sans l'erreur de virgule flottante (0,3 × 10 = 3,000…04 ne doit pas donner 4). */
const plafond = (x: number) => Math.ceil(Number(x.toFixed(9)));
export interface TaillesEchantillon {
  avec: { initial: number; surveillance: number; renouvellement: number; renouvellementReduit: number };
  sans: { initial: number; surveillance: number; renouvellement: number };
}
/** §6.1.3.3 : √x, 0,6√x, √x (ou 0,8√x) ; §6.2.1 sans échantillonnage : tous, 30 % par an, tous. */
export function taillesEchantillon(nombreSites: number): TaillesEchantillon {
  const r = Math.sqrt(nombreSites);
  return {
    avec: { initial: plafond(r), surveillance: plafond(0.6 * r), renouvellement: plafond(r), renouvellementReduit: plafond(0.8 * r) },
    sans: { initial: nombreSites, surveillance: plafond(0.3 * nombreSites), renouvellement: nombreSites },
  };
}

export const LIBELLE_CONTEXTE: Record<string, string> = {
  AUDIT_BLANC: 'Audit blanc', ETAPE_1: 'Certification initiale — étape 1', ETAPE_2: 'Certification initiale — étape 2',
  SURVEILLANCE: 'Audit de surveillance', RENOUVELLEMENT: 'Audit de renouvellement',
};
export const LIBELLE_TYPE_CONSTAT: Record<string, string> = {
  NC_MAJEURE: 'NC majeure', NC_MINEURE: 'NC mineure', OBSERVATION: 'Observation', PISTE: "Piste d'amélioration",
};
