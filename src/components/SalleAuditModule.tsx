/**
 * Salle d'audit ISO — page de présentation à l'auditeur (Direction et Superadmin).
 * Plan de construction du 29/11/2026 : lecture seule (sauf constats et journal), un seul moteur de calcul
 * (calculateAllIsoScores avec calcul neuf), aucun pourcentage de conformité, noms des travailleurs masqués.
 */
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { ShieldCheck, Search, Download, Shuffle, GitBranch, ClipboardList, History, LayoutDashboard, Lock, AlertTriangle, Eye, Loader2, RefreshCw, Check, Minus, X, ArrowUp, ArrowDown, ListChecks, FileText, Building2, Pencil, Plus, RotateCcw, StickyNote } from "lucide-react";
import { db } from "../lib/db";
import { seesAllSites, isSuperUser } from "../lib/permissions";
import { ISO_CLAUSES_MAP, getIsoScoreStatus } from "../constants/isoMapping";
import type { ConstatAudit, ContexteAudit, IsoNorme, IsoScoreResult, JournalSalleAudit, PointageVisite, Site, TypeConstat, UserProfile, VisiteAudit } from "../types";
import {
  SITES_AUDIT, NORMES_AUDIT, EtatPreuve, LIBELLE_ETAT, etatDuGroupe, pireEtat, scoresDuGroupe, regrouperClauses, clausesCommunes, libelleSource,
  moisParDefaut, tirer, codeMasque, REGISTRES, CleRegistre, filtrerPopulation, construireChaines, LIBELLE_CONTEXTE, LIBELLE_TYPE_CONSTAT, GroupeClause,
  CIBLE_SOURCE, CiblePreuve, ecartEtat, moisReference, ModeComparaison, etatsVisite, taillesEchantillon,
} from "../lib/salleAudit";
import { getTodayLocalDateString } from "../lib/dateUtils";
import type { FocusPreuve } from "../lib/focusPreuve";
import bannerExcellence from "../assets/images/Banner excellence.jpg";

type Scope = "TOUS" | Site;
type Trio = { iso45001: IsoScoreResult; iso14001: IsoScoreResult; iso9001: IsoScoreResult };
const CLE_RESULTAT: Record<IsoNorme, keyof Trio> = { ISO_45001: "iso45001", ISO_14001: "iso14001", ISO_9001: "iso9001" };
const ONGLETS = [
  { id: "ensemble", label: "Vue d'ensemble", icon: LayoutDashboard },
  { id: "clauses", label: "Explorateur de clauses", icon: Search },
  { id: "visite", label: "Plan de visite", icon: ListChecks },
  { id: "echantillon", label: "Échantillonnage", icon: Shuffle },
  { id: "tracabilite", label: "Traçabilité", icon: GitBranch },
  { id: "constats", label: "Constats d'audit", icon: ClipboardList },
  { id: "journal", label: "Journal des modifications", icon: History },
] as const;
type Onglet = typeof ONGLETS[number]["id"];
type FiltreVisite = "A_FAIRE" | "A_REVOIR" | "VUE" | "HORS_PERIMETRE" | "TOUTES";

const BADGE: Record<EtatPreuve, string> = {
  COMPLETE: "bg-emerald-100 text-emerald-800 border-emerald-200",
  PARTIELLE: "bg-amber-100 text-amber-900 border-amber-200",
  SANS: "bg-red-100 text-red-800 border-red-200",
};
const carte = "bg-white/95 border border-[#D4AF37]/35 rounded-3xl p-5 shadow-sm";
const champ = "w-full min-h-[44px] px-3 rounded-xl border border-slate-200 bg-white text-sm text-slate-900";
const libelleChamp = "text-xs font-bold text-slate-700 flex flex-col gap-1";

// Icône d'état : coche, tiret, croix (l'état ne repose jamais sur la seule couleur)
function IconeEtat({ e, className = "w-3 h-3" }: { e: EtatPreuve; className?: string }) {
  const I = e === "COMPLETE" ? Check : e === "PARTIELLE" ? Minus : X;
  return <I className={className} strokeWidth={3} aria-hidden="true" />;
}
function Etat({ e }: { e: EtatPreuve }) {
  return <span className={`inline-flex items-center gap-1 whitespace-nowrap text-[11px] font-bold px-2.5 py-1 rounded-full border ${BADGE[e]}`}><IconeEtat e={e} />{LIBELLE_ETAT[e]}</span>;
}
// Case de la carte des preuves : couleur + glyphe, nom complet pour les lecteurs d'écran
const CASE: Record<EtatPreuve, string> = {
  COMPLETE: "bg-emerald-700 text-white",
  PARTIELLE: "bg-[#E9CF6A] text-amber-950",
  SANS: "bg-red-800 text-white",
};
function Source({ children }: { children: React.ReactNode }) {
  return <p className="mt-3 text-[11px] text-slate-500">Source : {children}</p>;
}
// Mémoire de la salle pendant la visite d'une preuve : au retour, même onglet, même clause, mêmes résultats (date de calcul affichée)
type Memoire = { mois?: string; onglet?: Onglet; resultats?: Partial<Record<Scope, Trio>>; moisResultats?: string;
  explorateur?: { norme: IsoNorme | "TOUTES"; portee: Scope; texte: string; seulCommunes: boolean; filtreEtat: EtatPreuve | "TOUS"; choix: string | null };
  comparaison?: ModeComparaison | "AUCUNE"; reference?: { mois: string; resultats: Partial<Record<Scope, Trio>>; calculeLe: number };
  seulChangements?: boolean; visiteId?: string; filtreVisite?: FiltreVisite;
  constatPrerempli?: { norme: IsoNorme; clauseId: string; contexte?: ContexteAudit } };
const memoire: Memoire = {};
const DUREE_CACHE_MS = 15 * 60 * 1000;
const cacheValide = (mois: string) => {
  const t = memoire.resultats?.SMI?.iso45001?.calculatedAt;
  return Boolean(memoire.resultats && memoire.moisResultats === mois && t && Date.now() - new Date(t).getTime() < DUREE_CACHE_MS);
};

// Ouvrir une preuve dans sa page de la plateforme (bouton « Retour à la salle d'audit » affiché par App)
const SalleCtx = React.createContext<{ ouvrir: (col: string, focus?: FocusPreuve) => void; superadmin: boolean }>({ ouvrir: () => undefined, superadmin: false });
/** focus : la fiche précise à montrer (identifiant + référence lisible, jamais un nom de travailleur) */
function LienPreuve({ col, libelle, compact, focus }: { col: string; libelle?: string; compact?: boolean; focus?: FocusPreuve }) {
  const { ouvrir, superadmin } = React.useContext(SalleCtx);
  const cible = CIBLE_SOURCE[col];
  const texte = libelle || libelleSource(col);
  if (!cible || (cible.superadminSeul && !superadmin)) {
    return <span className="text-xs px-2 py-1 rounded-lg bg-slate-100 text-slate-700" title={cible ? "Consultable par le Superadmin" : undefined}>{texte}</span>;
  }
  return (
    <button type="button" data-testid={`preuve-${col}`} onClick={() => ouvrir(col, focus)} title={`Ouvrir : ${cible.chemin}${focus ? ` · fiche ${focus.ref}` : ""}`}
      className={`${compact ? "min-h-[32px] px-2" : "min-h-[36px] px-2.5"} text-xs rounded-lg border border-[#D4AF37]/60 bg-amber-50 text-amber-950 font-semibold hover:bg-amber-100 inline-flex items-center gap-1`}>
      {texte} <span aria-hidden="true">›</span>
    </button>
  );
}

const moisFr = (m: string) => { const [a, mm] = m.split("-"); return `${["janvier","février","mars","avril","mai","juin","juillet","août","septembre","octobre","novembre","décembre"][Number(mm) - 1] || mm} ${a}`; };
const dateFr = (iso?: string) => (iso ? new Date(iso).toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" }) : "—");

type OuvrirPreuve = (cible: CiblePreuve, focus?: FocusPreuve) => void;
export function SalleAuditModule({ user, onOuvrirPreuve }: { user: UserProfile; onOuvrirPreuve?: OuvrirPreuve }) {
  if (!seesAllSites(user)) {
    return (
      <div className="max-w-xl mx-auto mt-16 bg-white rounded-3xl border border-slate-200 p-8 text-center" data-testid="salle-acces-refuse">
        <Lock className="w-10 h-10 mx-auto text-slate-400" />
        <h2 className="mt-3 text-lg font-black text-slate-900">Accès réservé</h2>
        <p className="mt-1 text-sm text-slate-600">La salle d'audit ISO est réservée à la Direction et au Superadmin.</p>
      </div>
    );
  }
  return <SalleAudit user={user} onOuvrirPreuve={onOuvrirPreuve} />;
}

function SalleAudit({ user, onOuvrirPreuve }: { user: UserProfile; onOuvrirPreuve?: OuvrirPreuve }) {
  const superadmin = isSuperUser(user);
  const [mois, setMois] = useState(memoire.mois || moisParDefaut());
  const [onglet, setOnglet] = useState<Onglet>(memoire.onglet || "ensemble");
  const [resultats, setResultats] = useState<Partial<Record<Scope, Trio>> | null>(
    cacheValide(memoire.mois || moisParDefaut()) ? memoire.resultats! : null);
  useEffect(() => { memoire.mois = mois; memoire.onglet = onglet; }, [mois, onglet]);
  const ouvrir = useCallback((col: string, focus?: FocusPreuve) => {
    const cible = CIBLE_SOURCE[col];
    if (cible && onOuvrirPreuve) onOuvrirPreuve(cible, focus);
  }, [onOuvrirPreuve]);
  const [calculEnCours, setCalculEnCours] = useState(false);
  const [sitesCalcules, setSitesCalcules] = useState<Site[]>([]);
  const [erreur, setErreur] = useState("");
  const [version, setVersion] = useState(0);
  const rafraichir = () => setVersion(v => v + 1);

  const groupes = useMemo(() => regrouperClauses(ISO_CLAUSES_MAP), []);
  const communes = useMemo(() => clausesCommunes(ISO_CLAUSES_MAP), []);

  // Règle 2 : un seul moteur, calcul neuf (3e argument true) pour chacun des 5 sites.
  // Règle 4 : jamais de résultat partiel ; tout s'affiche à la fin.
  const dernierCalcul = React.useRef(0);
  const calculer = useCallback(async () => {
    const numero = ++dernierCalcul.current;
    setCalculEnCours(true); setErreur(""); setResultats(null); setSitesCalcules([]);
    try {
      // Les 5 sites suffisent : l'état « 5 sites » est le plus faible des sites (pas la moyenne du groupe)
      const portees: Scope[] = [...SITES_AUDIT];
      const tous = await Promise.all(portees.map(s => db.calculateAllIsoScores(s, mois, true).then(r => {
        if (numero === dernierCalcul.current) setSitesCalcules(prev => [...prev, s as Site]);
        return r;
      })));
      const r: Partial<Record<Scope, Trio>> = {};
      portees.forEach((s, i) => { r[s] = tous[i]; });
      if (numero === dernierCalcul.current) { setResultats(r); memoire.resultats = r; memoire.moisResultats = mois; } // un calcul plus récent (autre mois) l'emporte
    } catch (e: any) {
      if (numero === dernierCalcul.current) setErreur(`Le calcul a échoué : ${e?.message || e}`);
    } finally {
      if (numero === dernierCalcul.current) setCalculEnCours(false);
    }
  }, [mois]);
  // Au retour d'une preuve : résultats gardés pour le même mois (leur date de calcul reste affichée ; « Recalculer » les renouvelle)
  useEffect(() => {
    if (cacheValide(mois)) { setResultats(memoire.resultats!); return; }
    calculer();
  }, [calculer, mois]);

  const nonSynchro = db.getUnsyncedCount();
  const horsLigne = typeof navigator !== "undefined" && !navigator.onLine;
  const journal = useMemo(() => db.getJournalSalleAudit(), [version]);
  const etape = journal.find(j => j.type === "ETAPE_CYCLE")?.etape;
  const calculeLe = resultats?.SMI?.iso45001?.calculatedAt;

  // « TOUS » = le plus faible des 5 sites : une clause n'est jamais montrée plus forte que son site le plus faible
  const etatPour = (g: GroupeClause, s: Scope): EtatPreuve => s === "TOUS"
    ? pireEtat(SITES_AUDIT.map(x => etatDuGroupe(g, resultats?.[x]?.[CLE_RESULTAT[g.norme]])))
    : etatDuGroupe(g, resultats?.[s]?.[CLE_RESULTAT[g.norme]]);

  // Comparaison (point 4) : le mois de référence se calcule après l'affichage principal, jamais avant
  const [modeComp, setModeComp] = useState<ModeComparaison | "AUCUNE">(memoire.comparaison || "AUCUNE");
  const [reference, setReference] = useState(memoire.reference || null);
  const [refEnCours, setRefEnCours] = useState(false);
  const moisRef = modeComp === "AUCUNE" ? "" : moisReference(mois, modeComp);
  const dernierRef = React.useRef(0);
  useEffect(() => { memoire.comparaison = modeComp; }, [modeComp]);
  useEffect(() => {
    if (!resultats || !moisRef) return;
    if (reference && reference.mois === moisRef && Date.now() - reference.calculeLe < DUREE_CACHE_MS) return;
    const numero = ++dernierRef.current;
    setRefEnCours(true);
    Promise.all(SITES_AUDIT.map(s => db.calculateAllIsoScores(s, moisRef, true))).then(tous => {
      if (numero !== dernierRef.current) return;
      const r: Partial<Record<Scope, Trio>> = {};
      SITES_AUDIT.forEach((s, i) => { r[s] = tous[i]; });
      const ref = { mois: moisRef, resultats: r, calculeLe: Date.now() };
      setReference(ref); memoire.reference = ref;
    }).catch((e: any) => { if (numero === dernierRef.current) alerte(`La comparaison n'a pas pu être calculée : ${e?.message || e}`); })
      .finally(() => { if (numero === dernierRef.current) setRefEnCours(false); });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [resultats, moisRef]);
  const refPrete = Boolean(moisRef && reference && reference.mois === moisRef && !refEnCours);
  const etatAvant = (g: GroupeClause, s: Scope): EtatPreuve => s === "TOUS"
    ? pireEtat(SITES_AUDIT.map(x => etatDuGroupe(g, reference?.resultats?.[x]?.[CLE_RESULTAT[g.norme]])))
    : etatDuGroupe(g, reference?.resultats?.[s]?.[CLE_RESULTAT[g.norme]]);
  const comparaison: Comparaison = {
    mode: modeComp, setMode: setModeComp, moisRef, enCours: refEnCours, prete: refPrete,
    etatAvant: refPrete ? etatAvant : undefined,
  };

  const voirClause = (cle: string) => {
    memoire.explorateur = { norme: "TOUTES", portee: "TOUS", texte: "", seulCommunes: false, filtreEtat: "TOUS", choix: cle };
    setOnglet("clauses");
  };

  const changerEtape = async (v: string) => {
    if (!v) return;
    try { await db.addJournalSalleAudit({ type: "ETAPE_CYCLE", etape: v as ContexteAudit }); rafraichir(); }
    catch (e: any) { alerte(e?.message || String(e)); }
  };
  const [message, setMessage] = useState("");
  const minuterie = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const alerte = (m: string) => {
    setMessage(m);
    if (minuterie.current) clearTimeout(minuterie.current);
    minuterie.current = setTimeout(() => setMessage(""), 6000);
  };

  // Même dossier que la page Certification ISO : résultats du groupe pour le mois choisi + historique des 6 derniers mois
  const [exportEnCours, setExportEnCours] = useState(false);
  const exporter = async () => {
    if (!resultats || exportEnCours) return;
    setExportEnCours(true);
    try {
      const [h45, h14, h9] = await Promise.all([
        db.getIsoScoreHistory("TOUS", "ISO_45001", 6), db.getIsoScoreHistory("TOUS", "ISO_14001", 6), db.getIsoScoreHistory("TOUS", "ISO_9001", 6),
      ]);
      const moisListe = Array.from(new Set([...h45, ...h14, ...h9].map(h => h.moisAnnee))).sort();
      const scoresHistory = moisListe.map(m => {
        const s45 = h45.find(x => x.moisAnnee === m)?.pourcentage ?? 0;
        const s14 = h14.find(x => x.moisAnnee === m)?.pourcentage ?? 0;
        const s9 = h9.find(x => x.moisAnnee === m)?.pourcentage ?? 0;
        return { moisAnnee: m, iso45001: s45, iso14001: s14, iso9001: s9, statutGlobal: getIsoScoreStatus(Math.min(s45, s14, s9)) };
      });
      const scoresGroupe = await db.calculateAllIsoScores("TOUS", mois, true); // même dossier que Certification ISO (vue groupe)
      const { generateIsoAuditPdf } = await import("../lib/pdf");
      // Depuis la salle seulement : annexe T (constats d'audit et suite donnée)
      await generateIsoAuditPdf({ site: "TOUS", selectedMois: mois, scoresGroupe, scoresHistory, constats: db.getConstatsAudit() });
    } catch (e: any) {
      alerte(`Le dossier PDF n'a pas pu être généré : ${e?.message || e}`);
    } finally {
      setExportEnCours(false);
    }
  };

  return (
    <SalleCtx.Provider value={{ ouvrir, superadmin }}>
    <div className="space-y-6" data-testid="salle-audit">
      <section className="rounded-[2.5rem] border border-amber-500/40 shadow-xl p-8 flex flex-col md:flex-row md:items-center justify-between gap-6"
        style={{ backgroundImage: `url(${bannerExcellence})`, backgroundSize: "cover", backgroundPosition: "center" }}>
        <div className="space-y-2">
          <div className="flex flex-wrap gap-2">
            <span className="px-3 py-1 rounded-full bg-slate-900/60 text-amber-200 border border-[#D4AF37]/50 text-[10px] font-black uppercase tracking-widest">Module ISO Standard</span>
            <span className="px-3 py-1 rounded-full bg-white/90 text-slate-900 border border-[#D4AF37]/40 text-[10px] font-black uppercase tracking-widest">Tous les sites</span>
            <span className="px-3 py-1 rounded-full bg-red-800/85 text-white text-[10px] font-black uppercase tracking-widest">Direction &amp; Superadmin</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-white flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
            <span className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] inline-flex"><ShieldCheck className="w-7 h-7" /></span>
            Salle d'audit ISO
          </h1>
          <p className="text-xs sm:text-sm font-bold text-amber-100/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">ISO 45001:2018 · ISO 14001:2026 · ISO 9001:2026 — preuves, échantillons et traçabilité</p>
        </div>
        <div className="flex flex-wrap gap-3 items-end">
          <label className="text-[11px] font-black uppercase tracking-wider text-white [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)] flex flex-col gap-1">Mois de référence
            <input data-testid="salle-mois" type="month" value={mois} max={moisParDefaut(new Date(new Date().getFullYear(), new Date().getMonth() + 1, 1))}
              onChange={e => e.target.value && setMois(e.target.value)} className="min-h-[44px] px-3 rounded-2xl bg-white/95 text-slate-900 text-sm font-bold border border-white/70" />
          </label>
          <button onClick={calculer} disabled={calculEnCours} className="min-h-[44px] px-4 rounded-2xl bg-white/92 text-slate-900 text-xs font-black uppercase tracking-wider flex items-center gap-2 disabled:opacity-60">
            <RefreshCw className="w-4 h-4" /> Recalculer
          </button>
          <button onClick={exporter} disabled={!resultats || exportEnCours} className="min-h-[44px] px-5 rounded-2xl bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500 text-slate-950 text-xs font-black uppercase tracking-wider flex items-center gap-2 disabled:opacity-60">
            <Download className="w-4 h-4" /> {exportEnCours ? "Génération…" : "Exporter le dossier PDF"}
          </button>
        </div>
      </section>

      {(horsLigne || nonSynchro > 0) && (
        <div data-testid="salle-alerte-synchro" className="rounded-2xl bg-red-50 border border-red-300 text-red-900 px-4 py-3 text-sm font-semibold flex items-start gap-2">
          <AlertTriangle className="w-5 h-5 shrink-0" />
          <span>{horsLigne ? "Cet appareil est hors ligne. " : ""}{nonSynchro > 0 ? `Cet appareil n'a pas envoyé ${nonSynchro} enregistrement(s). ` : ""}Les chiffres peuvent différer du serveur : synchronisez avant de présenter.</span>
        </div>
      )}

      <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-slate-700 bg-white/92 rounded-2xl border border-[#D4AF37]/30 px-4 py-3">
        <span data-testid="salle-calcule-le"><b>Calculé le :</b> {calculEnCours ? "calcul en cours…" : dateFr(calculeLe)} · <b>Mois :</b> {moisFr(mois)}</span>
        <span className="flex items-center gap-2"><b>Étape du cycle :</b>
          {superadmin ? (
            <select data-testid="salle-etape" value={etape || ""} onChange={e => changerEtape(e.target.value)} className="min-h-[36px] px-2 rounded-lg border border-slate-200 bg-white text-xs">
              <option value="">— Choisir —</option>
              {(["AUDIT_BLANC", "ETAPE_1", "ETAPE_2", "SURVEILLANCE", "RENOUVELLEMENT"] as ContexteAudit[]).map(c => <option key={c} value={c}>{LIBELLE_CONTEXTE[c]}</option>)}
            </select>
          ) : (etape ? LIBELLE_CONTEXTE[etape] : "non renseignée")}
        </span>
        <span><b>Noms des travailleurs :</b> masqués (démasquage tracé)</span>
      </div>

      {message && <div className="rounded-2xl bg-slate-900 text-white px-4 py-3 text-sm" role="status">{message}</div>}

      <div role="tablist" aria-label="Sections de la salle d'audit" className="flex flex-wrap gap-1.5 p-1.5 rounded-2xl bg-white/92 border border-[#D4AF37]/35">
        {ONGLETS.map(o => (
          <button key={o.id} role="tab" aria-selected={onglet === o.id} data-testid={`salle-onglet-${o.id}`} onClick={() => setOnglet(o.id)}
            className={`min-h-[44px] px-4 rounded-xl text-sm font-bold flex items-center gap-2 ${onglet === o.id ? "bg-slate-900 text-amber-200" : "text-slate-700 hover:bg-[#D4AF37]/15"}`}>
            <o.icon className="w-4 h-4" /> {o.label}
          </button>
        ))}
      </div>

      {erreur && <div className="rounded-2xl bg-red-50 border border-red-300 text-red-900 px-4 py-3 text-sm" role="alert">{erreur}</div>}
      <div role="tabpanel" aria-label={ONGLETS.find(o => o.id === onglet)?.label}>

      {(onglet === "ensemble" || onglet === "clauses") && (calculEnCours || (!resultats && !erreur)) ? (
        <div className={`${carte} space-y-4`} data-testid="salle-chargement" aria-live="polite">
          <div className="flex items-center gap-3 text-sm text-slate-800"><Loader2 className="w-5 h-5 animate-spin text-[#B8960C]" /> Calcul des preuves : {sitesCalcules.length} site(s) sur 5</div>
          <div className="grid grid-cols-5 gap-2">{SITES_AUDIT.map(s => {
            const fait = sitesCalcules.includes(s);
            return <div key={s} className={`h-12 rounded-2xl border flex items-center justify-center text-xs font-bold transition-colors duration-500 motion-reduce:transition-none ${fait ? "bg-slate-900 text-[#E9CF6A] border-slate-900" : "bg-white text-slate-500 border-slate-200"}`}>{s}</div>;
          })}</div>
        </div>
      ) : (onglet === "ensemble" || onglet === "clauses") && !resultats ? (
        <div className={`${carte} text-sm text-slate-700`}>Résultats indisponibles : corrigez l'erreur ci-dessus puis cliquez sur « Recalculer ».</div>
      ) : onglet === "ensemble" ? (
        <VueEnsemble groupes={groupes} etatPour={etatPour} comparaison={comparaison} moisCourant={mois} onVoirClause={voirClause} />
      ) : onglet === "clauses" ? (
        <Explorateur groupes={groupes} communes={communes} etatPour={etatPour} resultats={resultats!} />
      ) : onglet === "visite" ? (
        <PlanVisite groupes={groupes} etatPour={etatPour} resultatsPrets={Boolean(resultats) && !calculEnCours} mois={mois} alerte={alerte}
          onVoirClause={voirClause} onNoterConstat={(p) => { memoire.constatPrerempli = p; setOnglet("constats"); }} />
      ) : onglet === "echantillon" ? (
        <Echantillonnage onJournal={rafraichir} journal={journal} alerte={alerte}
          sitesAPreparer={resultats && !calculEnCours ? SITES_AUDIT.map(s => ({ site: s,
            sans: groupes.filter(g => etatPour(g, s) === "SANS").length, partielle: groupes.filter(g => etatPour(g, s) === "PARTIELLE").length }))
            .sort((a, b) => b.sans - a.sans || b.partielle - a.partielle) : null} />
      ) : onglet === "tracabilite" ? (
        <Tracabilite />
      ) : onglet === "constats" ? (
        <Constats groupes={groupes} superadmin={superadmin} etape={etape} alerte={alerte} />
      ) : (
        <Journal journalSalle={journal} />
      )}
      </div>
    </div>
    </SalleCtx.Provider>
  );
}

// ─── Vue d'ensemble : synthèse + carte des preuves (clauses × 5 sites) ──────
type Comparaison = {
  mode: ModeComparaison | "AUCUNE"; setMode: (m: ModeComparaison | "AUCUNE") => void; moisRef: string;
  enCours: boolean; prete: boolean; etatAvant?: (g: GroupeClause, s: Scope) => EtatPreuve;
};
function VueEnsemble({ groupes, etatPour, comparaison, moisCourant, onVoirClause }: { groupes: GroupeClause[]; etatPour: (g: GroupeClause, s: Scope) => EtatPreuve; comparaison: Comparaison; moisCourant: string; onVoirClause: (cle: string) => void }) {
  const [seulChangements, setSeulChangements] = useState(memoire.seulChangements || false);
  useEffect(() => { memoire.seulChangements = seulChangements; }, [seulChangements]);
  const avant = comparaison.etatAvant;
  const ecart = (g: GroupeClause, s: Site) => (avant ? ecartEtat(avant(g, s), etatPour(g, s)) : 0);
  const aChange = (g: GroupeClause) => SITES_AUDIT.some(s => ecart(g, s) !== 0);
  let progres = 0, reculs = 0;
  if (avant) groupes.forEach(g => SITES_AUDIT.forEach(s => { const d = ecart(g, s); if (d > 0) progres++; else if (d < 0) reculs++; }));
  const filtrer = Boolean(avant && seulChangements);
  const actionsOuvertes = db.getPlanActions().filter((a: any) => a.statut !== "TERMINE").length;
  const pretItem = (norme: IsoNorme, prefixe: string) => {
    const gs = groupes.filter(g => g.norme === norme && (g.clause === prefixe || g.clause.startsWith(prefixe + ".")));
    return gs.length === 0 ? null : gs.every(g => etatPour(g, "TOUS") === "COMPLETE");
  };
  const docs = groupes.filter(g => g.sourcesPreuve.length === 1 && g.sourcesPreuve[0] === "documents_iso");
  const docsOk = docs.filter(g => etatPour(g, "TOUS") === "COMPLETE").length;
  const sitesSansTrou = SITES_AUDIT.filter(s => groupes.every(g => etatPour(g, s) !== "SANS"));
  const court = (n: { code: string }) => n.code.split(":")[0].replace("ISO ", "");
  const pret: { ok: boolean; titre: string; texte: string }[] = [
    { ok: docsOk === docs.length, titre: "Documentation", texte: `${docsOk} clause(s) documentaire(s) sur ${docs.length} complètes sur les 5 sites` },
    { ok: NORMES_AUDIT.every(n => pretItem(n.norme, "9.2") === true), titre: "Audit interne (§9.2)", texte: NORMES_AUDIT.map(n => `${court(n)} ${pretItem(n.norme, "9.2") ? "complet" : "à compléter"}`).join(", ") },
    { ok: NORMES_AUDIT.every(n => pretItem(n.norme, "9.3") === true), titre: "Revue de direction (§9.3)", texte: NORMES_AUDIT.map(n => `${court(n)} ${pretItem(n.norme, "9.3") ? "complète" : "à compléter"}`).join(", ") },
    { ok: sitesSansTrou.length === SITES_AUDIT.length, titre: "Couverture des sites (contrôle Hydromines)", texte: sitesSansTrou.length === 5 ? "Aucune clause sans preuve sur les 5 sites" : `Clause(s) sans preuve sur : ${SITES_AUDIT.filter(s => !sitesSansTrou.includes(s)).join(", ")}` },
  ];
  const compte = (norme: IsoNorme) => {
    const c = { COMPLETE: 0, PARTIELLE: 0, SANS: 0 } as Record<EtatPreuve, number>;
    groupes.filter(g => g.norme === norme).forEach(g => { c[etatPour(g, "TOUS")]++; });
    return c;
  };
  // Un plateau par norme (comme une caisse à carottes) : une ligne par clause, une colonne par site
  const plateau = (n: typeof NORMES_AUDIT[number]) => (
            <div className="min-w-0">
              <div className="grid grid-cols-[minmax(0,1fr)_repeat(5,1.75rem)] gap-x-1 items-end pb-2 border-b border-slate-200 sticky top-0 bg-white">
                <span className="text-sm font-black text-slate-900">{n.code}</span>
                {SITES_AUDIT.map(s => <span key={s} title={s} className="text-[10px] font-bold text-slate-600 text-center [writing-mode:vertical-rl] rotate-180 h-16">{s}</span>)}
              </div>
              <ul>
                {groupes.filter(g => g.norme === n.norme && (!filtrer || aChange(g))).map(g => (
                  <li key={g.cle}>
                    <button type="button" onClick={() => onVoirClause(g.cle)} data-testid="carte-ligne"
                      aria-label={`§${g.clause} ${g.titre} : ${SITES_AUDIT.map(s => `${s} ${LIBELLE_ETAT[etatPour(g, s)]}${ecart(g, s) !== 0 && avant ? ` (avant : ${LIBELLE_ETAT[avant(g, s)]})` : ""}`).join(", ")}`}
                      className="w-full grid grid-cols-[minmax(0,1fr)_repeat(5,1.75rem)] gap-x-1 items-center py-[3px] text-left rounded-md hover:bg-amber-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B8960C]">
                      <span className="truncate text-xs text-slate-800"><b className="tabular-nums">§{g.clause}</b> {g.titre}</span>
                      {SITES_AUDIT.map(s => {
                        const e = etatPour(g, s); const d = ecart(g, s);
                        return (
                          <span key={s} aria-hidden="true" data-ecart={d || undefined} className={`relative h-6 rounded-md inline-flex items-center justify-center ${CASE[e]}`}>
                            <IconeEtat e={e} />
                            {d !== 0 && (
                              <span className={`absolute -top-1 -right-1 w-3.5 h-3.5 rounded-full ring-2 ring-white inline-flex items-center justify-center ${d > 0 ? "bg-sky-700 text-white" : "bg-slate-950 text-white"}`}>
                                {d > 0 ? <ArrowUp className="w-2.5 h-2.5" strokeWidth={3} /> : <ArrowDown className="w-2.5 h-2.5" strokeWidth={3} />}
                              </span>
                            )}
                          </span>
                        );
                      })}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
  );
  return (
    <div className="space-y-6" data-testid="salle-ensemble">
      {/* Synthèse : une seule bande, une colonne par norme */}
      <div className="bg-white rounded-3xl border border-[#D4AF37]/40 grid md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#D4AF37]/25">
        {NORMES_AUDIT.map(n => {
          const c = compte(n.norme); const total = c.COMPLETE + c.PARTIELLE + c.SANS;
          return (
            <div key={n.norme} className="p-5" data-testid={`salle-carte-${n.norme}`}>
              <div className="flex items-baseline justify-between gap-2">
                <div className="text-lg font-black text-slate-900">{n.code}</div>
                <div className="text-xs text-slate-600">{total} clauses</div>
              </div>
              <div className="text-sm text-slate-600">{n.nom}</div>
              <div className="mt-4 flex h-2 rounded-full overflow-hidden bg-slate-100" aria-hidden="true">
                <div className="bg-emerald-700" style={{ flex: c.COMPLETE }} /><div className="bg-[#E9CF6A]" style={{ flex: c.PARTIELLE }} /><div className="bg-red-800" style={{ flex: c.SANS }} />
              </div>
              <dl className="mt-3 grid grid-cols-3 gap-2">
                <div><dt className="text-[11px] text-slate-600 flex items-center gap-1"><IconeEtat e="COMPLETE" /> complète</dt><dd className="text-2xl font-black text-emerald-800 tabular-nums">{c.COMPLETE}</dd></div>
                <div><dt className="text-[11px] text-slate-600 flex items-center gap-1"><IconeEtat e="PARTIELLE" /> partielle</dt><dd className="text-2xl font-black text-amber-800 tabular-nums">{c.PARTIELLE}</dd></div>
                <div><dt className="text-[11px] text-slate-600 flex items-center gap-1"><IconeEtat e="SANS" /> sans preuve</dt><dd className="text-2xl font-black text-red-800 tabular-nums">{c.SANS}</dd></div>
              </dl>
            </div>
          );
        })}
      </div>

      {/* Carte des preuves : chaque ligne une clause, chaque colonne un site */}
      <section aria-labelledby="titre-carte" className="bg-white rounded-3xl border border-[#D4AF37]/40 p-5" data-testid="salle-carte-preuves">
        <div className="flex flex-wrap items-end justify-between gap-3 mb-4">
          <div>
            <h2 id="titre-carte" className="text-xl font-black text-slate-900">Carte des preuves</h2>
            <p className="text-sm text-slate-600">Chaque ligne est une clause, chaque colonne un site. Cliquez une ligne pour ouvrir la clause.</p>
          </div>
          <div className="flex flex-wrap gap-3 text-xs text-slate-700" aria-hidden="true">
            {(["COMPLETE", "PARTIELLE", "SANS"] as EtatPreuve[]).map(e => <span key={e} className="flex items-center gap-1.5"><span className={`w-5 h-5 rounded-md inline-flex items-center justify-center ${CASE[e]}`}><IconeEtat e={e} /></span>{LIBELLE_ETAT[e]}</span>)}
            {avant && <>
              <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 rounded-full bg-sky-700 text-white inline-flex items-center justify-center"><ArrowUp className="w-2.5 h-2.5" strokeWidth={3} /></span>progrès</span>
              <span className="flex items-center gap-1.5"><span className="w-3.5 h-3.5 rounded-full bg-slate-950 text-white inline-flex items-center justify-center"><ArrowDown className="w-2.5 h-2.5" strokeWidth={3} /></span>recul</span>
            </>}
          </div>
        </div>
        <div className="mb-4 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-2xl bg-slate-50 border border-slate-200 px-3 py-2" data-testid="comparaison">
          <label className="text-xs font-bold text-slate-700 flex items-center gap-2">Comparer avec
            <select data-testid="comparaison-mode" value={comparaison.mode} onChange={e => comparaison.setMode(e.target.value as any)} className="min-h-[36px] px-2 rounded-lg border border-slate-200 bg-white text-xs">
              <option value="AUCUNE">Aucune comparaison</option>
              <option value="MOIS">Le mois précédent ({moisFr(moisReference(moisCourant, "MOIS"))})</option>
              <option value="ANNEE">Le même mois l'an passé ({moisFr(moisReference(moisCourant, "ANNEE"))})</option>
            </select>
          </label>
          {comparaison.mode !== "AUCUNE" && (comparaison.enCours
            ? <span className="text-xs text-slate-600 flex items-center gap-1.5" aria-live="polite"><Loader2 className="w-3.5 h-3.5 animate-spin" /> Calcul de {moisFr(comparaison.moisRef)}…</span>
            : avant
              ? <span className="text-xs text-slate-800" data-testid="comparaison-resume" aria-live="polite">Par rapport à {moisFr(comparaison.moisRef)} : <b>{progres}</b> progrès et <b>{reculs}</b> recul{reculs > 1 ? "s" : ""} (une clause sur un site compte pour un).</span>
              : <span className="text-xs text-red-800">Comparaison indisponible : cliquez sur « Recalculer ».</span>)}
          {avant && <label className="text-xs text-slate-700 flex items-center gap-2 min-h-[36px]"><input type="checkbox" data-testid="comparaison-filtre" checked={seulChangements} onChange={e => setSeulChangements(e.target.checked)} className="w-4 h-4" /> Voir seulement ce qui a changé</label>}
        </div>
        {filtrer && progres + reculs === 0 && <p className="mb-4 text-sm text-slate-700">Aucun changement par rapport à {moisFr(comparaison.moisRef)}.</p>}
        <div className="grid gap-x-10 gap-y-6 xl:grid-cols-2">
          <div className="space-y-6">{NORMES_AUDIT.slice(0, 2).map(n => <React.Fragment key={n.norme}>{plateau(n)}</React.Fragment>)}</div>
          <div>{plateau(NORMES_AUDIT[2])}</div>
        </div>
        <Source>état de chaque clause sur chaque site, calculé par le moteur de la page Certification ISO pour le mois choisi.</Source>
        {avant && <p className="mt-1 text-[11px] text-slate-500">Limite de la comparaison : le mois de référence est recalculé avec les registres tels qu'ils sont aujourd'hui. Une fiche corrigée depuis compte avec sa valeur actuelle, pas celle de l'époque.</p>}
      </section>

      <div className="grid gap-6 lg:grid-cols-[2fr_1fr]">
        <section className="bg-white rounded-3xl border border-[#D4AF37]/40 p-5" aria-labelledby="titre-pret">
          <h2 id="titre-pret" className="text-xl font-black text-slate-900">Prêt pour l'étape 2 ?</h2>
          <p className="text-sm text-slate-600 mb-4">À l'étape 1 (ISO/IEC 17021-1), l'auditeur revoit la documentation, les audits internes et la revue de direction. La couverture des 5 sites est un contrôle Hydromines en plus.</p>
          <ul className="divide-y divide-slate-100">
            {pret.map(p => (
              <li key={p.titre} className="flex gap-3 items-start py-3">
                <span className={`shrink-0 w-7 h-7 rounded-full inline-flex items-center justify-center text-sm font-black ${p.ok ? "bg-emerald-700 text-white" : "bg-[#E9CF6A] text-amber-950"}`} aria-label={p.ok ? "Prêt" : "À voir"}>{p.ok ? <Check className="w-4 h-4" strokeWidth={3} aria-hidden="true" /> : "!"}</span>
                <div><div className="text-sm font-bold text-slate-900">{p.titre}</div><div className="text-sm text-slate-700">{p.texte}</div></div>
              </li>
            ))}
          </ul>
        </section>
        <section className="bg-slate-900 text-white rounded-3xl p-5 flex flex-col justify-between" aria-labelledby="titre-actions">
          <h2 id="titre-actions" className="text-base font-bold text-[#E9CF6A]">Actions ouvertes</h2>
          <div className="my-4 text-6xl font-black tabular-nums" data-testid="salle-actions-ouvertes">{actionsOuvertes}</div>
          <p className="text-xs text-slate-300">Plans d'actions, anomalies et actions des accidents non terminés, sur les 5 sites. Seules les actions créées depuis un constat portent une norme : pas de répartition par norme.</p>
          <div className="mt-3"><LienPreuve col="plan_actions" libelle="Voir les plans d'actions" compact /></div>
        </section>
      </div>
    </div>
  );
}

// ─── Explorateur de clauses ─────────────────────────────────────────────────
function Explorateur({ groupes, communes, etatPour, resultats }: { groupes: GroupeClause[]; communes: Set<string>; etatPour: (g: GroupeClause, s: Scope) => EtatPreuve; resultats: Partial<Record<Scope, Trio>> }) {
  const m0 = memoire.explorateur;
  const [norme, setNorme] = useState<IsoNorme | "TOUTES">(m0?.norme || "TOUTES");
  const [portee, setPortee] = useState<Scope>(m0?.portee || "TOUS");
  const [texte, setTexte] = useState(m0?.texte || "");
  const [seulCommunes, setSeulCommunes] = useState(m0?.seulCommunes || false);
  const [filtreEtat, setFiltreEtat] = useState<EtatPreuve | "TOUS">(m0?.filtreEtat || "TOUS");
  const [choix, setChoix] = useState<string | null>(m0?.choix ?? null);
  useEffect(() => { memoire.explorateur = { norme, portee, texte, seulCommunes, filtreEtat, choix }; }, [norme, portee, texte, seulCommunes, filtreEtat, choix]);
  const q = texte.trim().toLowerCase();
  const liste = groupes.filter(g =>
    (norme === "TOUTES" || g.norme === norme) &&
    (!seulCommunes || communes.has(g.clause)) &&
    (filtreEtat === "TOUS" || etatPour(g, portee) === filtreEtat) &&
    (!q || `${g.clause} ${g.titre} ${g.description} ${g.sourcesPreuve.map(libelleSource).join(" ")}`.toLowerCase().includes(q)));
  const g = groupes.find(x => x.cle === choix) || null;
  const codeNorme = (n: IsoNorme) => NORMES_AUDIT.find(x => x.norme === n)!.code;
  return (
    <div className="space-y-4" data-testid="salle-explorateur">
      <div className="flex flex-wrap gap-3 items-end">
        <div role="group" aria-label="Norme" className="flex rounded-xl border border-slate-200 overflow-hidden bg-white">
          {(["TOUTES", "ISO_45001", "ISO_14001", "ISO_9001"] as const).map(n => (
            <button key={n} onClick={() => setNorme(n)} aria-pressed={norme === n} className={`min-h-[44px] px-3 text-sm font-semibold ${norme === n ? "bg-slate-900 text-white" : "text-slate-700"}`}>{n === "TOUTES" ? "Toutes" : n.replace("ISO_", "")}</button>
          ))}
        </div>
        <label className={libelleChamp}>Vue
          <select data-testid="salle-portee" value={portee} onChange={e => setPortee(e.target.value as Scope)} className={champ}>
            <option value="TOUS">Les 5 sites (état le plus faible)</option>{SITES_AUDIT.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </label>
        <label className={libelleChamp}>État
          <select value={filtreEtat} onChange={e => setFiltreEtat(e.target.value as any)} className={champ}>
            <option value="TOUS">Tous</option><option value="COMPLETE">Preuve complète</option><option value="PARTIELLE">Preuve partielle</option><option value="SANS">Sans preuve</option>
          </select>
        </label>
        <label className={`${libelleChamp} flex-1 min-w-[220px]`}>Chercher
          <input data-testid="salle-recherche" type="search" value={texte} onChange={e => setTexte(e.target.value)} placeholder="une clause ou un mot (ex. déchets)" className={champ} />
        </label>
        <label className="text-sm text-slate-700 flex items-center gap-2 min-h-[44px]"><input type="checkbox" checked={seulCommunes} onChange={e => setSeulCommunes(e.target.checked)} className="w-4 h-4" /> Même numéro dans les 3 normes</label>
      </div>
      <div className="flex flex-col xl:flex-row gap-4 items-start">
        <div className={`${carte} !p-0 flex-1 min-w-0 w-full overflow-x-auto`}>
          <table className="w-full min-w-[760px] text-sm border-collapse">
            <thead><tr className="text-left text-[11px] uppercase tracking-wider text-slate-600">
              <th className="p-3">Clause</th><th className="p-3">Ce qu'elle demande</th><th className="p-3">Où est la preuve</th><th className="p-3">5 sites</th><th className="p-3">État ({portee === "TOUS" ? "le plus faible des 5" : portee})</th>
            </tr></thead>
            <tbody>
              {liste.map(x => (
                <tr key={x.cle} data-testid="salle-ligne-clause" onClick={() => setChoix(x.cle)} className={`border-t border-slate-100 cursor-pointer align-top ${choix === x.cle ? "bg-amber-50" : "hover:bg-slate-50"}`}>
                  <td className="p-3 whitespace-nowrap"><button className="font-bold text-slate-900 text-left">§{x.clause}</button><div className="text-[11px] text-slate-600">{codeNorme(x.norme)}</div>{communes.has(x.clause) && <div className="text-[10px] font-bold text-amber-800">même n° dans les 3 normes</div>}</td>
                  <td className="p-3"><div className="font-semibold text-slate-900">{x.titre}</div><div className="text-xs text-slate-600">{x.description}</div></td>
                  <td className="p-3 text-xs text-slate-800">{x.sourcesPreuve.map(libelleSource).join(" · ")}</td>
                  <td className="p-3"><div className="flex gap-1">{SITES_AUDIT.map(s => { const e = etatPour(x, s); return <span key={s} title={`${s} : ${LIBELLE_ETAT[e]}`} aria-label={`${s} : ${LIBELLE_ETAT[e]}`} className={`text-[10px] font-bold px-1.5 py-1 rounded-md border ${BADGE[e]}`}>{s.slice(0, 3)}</span>; })}</div></td>
                  <td className="p-3"><Etat e={etatPour(x, portee)} /></td>
                </tr>
              ))}
              {liste.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-slate-600">Aucune clause ne correspond.</td></tr>}
            </tbody>
          </table>
          <div className="px-4 pb-3"><Source>tableau des clauses de la plateforme (numéro, titre, résumé avec nos mots) et résultats du moteur pour chaque site ; « Où est la preuve » = registres que le calcul lit réellement.</Source></div>
        </div>
        <aside aria-label="Détail de la clause" className={`${carte} w-full xl:w-[400px] shrink-0 space-y-4 xl:sticky xl:top-28 xl:max-h-[calc(100vh-8rem)] xl:overflow-y-auto`} data-testid="salle-detail">
          {!g ? <p className="text-sm text-slate-600">Choisissez une clause dans le tableau.</p> : (
            <>
              <div><div className="text-[11px] uppercase tracking-wider text-slate-600">{codeNorme(g.norme)}</div><div className="text-xl font-black text-slate-900">§{g.clause} {g.titre}</div></div>
              <div><div className="text-xs font-bold text-slate-700 mb-1">Ce que la clause demande (résumé)</div><p className="text-sm text-slate-800">{g.description}</p></div>
              <div><div className="text-xs font-bold text-slate-700 mb-1">Où est la preuve (cliquer pour l'ouvrir)</div><div className="flex flex-wrap gap-1.5">{g.sourcesPreuve.map(s => <React.Fragment key={s}><LienPreuve col={s} /></React.Fragment>)}</div></div>
              {g.sourcesPreuve.includes("documents_iso") && <DocumentsLies g={g} portee={portee} />}
              <div><div className="text-xs font-bold text-slate-700 mb-2">État par site</div>
                <div className="grid grid-cols-1 gap-1.5">{SITES_AUDIT.map(s => <div key={s} className="flex justify-between items-center text-sm"><span className="font-semibold">{s}</span><Etat e={etatPour(g, s)} /></div>)}</div>
              </div>
              {g.entrees.map(e => (
                <div key={e.id} className="rounded-2xl bg-slate-50 p-3 space-y-2">
                  <div className="text-xs font-bold text-slate-700">Comment on calcule{g.entrees.length > 1 ? ` (${e.id})` : ""}</div>
                  <p className="text-sm text-slate-800">{e.calcDescription}</p>
                  <div className="text-xs font-bold text-slate-700">Texte du calcul, tel que le moteur l'écrit</div>
                  {(portee === "TOUS" ? SITES_AUDIT : [portee]).map(s => {
                    const sc = scoresDuGroupe({ ...g, entrees: [e] }, resultats[s]?.[CLE_RESULTAT[g.norme]])[0];
                    return (
                      <div key={s} className="text-xs text-slate-700 border-t border-slate-200 pt-2">
                        <b>{s}</b> — {sc ? sc.detail : "aucun résultat"}
                        {sc && sc.preuves.length > 0 && <ul className="list-disc ml-4 mt-1 space-y-0.5">{sc.preuves.map((p, i) => <li key={i}>{p}</li>)}</ul>}
                      </div>
                    );
                  })}
                </div>
              ))}
              <p className="text-[11px] text-slate-500">Le texte officiel de la norme n'est pas reproduit ici : consulter la norme.</p>
            </>
          )}
        </aside>
      </div>
    </div>
  );
}

// ─── Plan de visite de l'auditeur (point 5) ─────────────────────────────────
// Chapitres de la structure commune des normes ISO de systèmes de management (4 à 10)
const CHAPITRES: Record<string, string> = {
  "4": "Contexte de l'organisme", "5": "Leadership", "6": "Planification", "7": "Support",
  "8": "Réalisation des activités opérationnelles", "9": "Évaluation des performances", "10": "Amélioration",
};
const STATUT_VISITE: Record<PointageVisite["statut"], { libelle: string; classe: string }> = {
  A_FAIRE: { libelle: "À faire", classe: "bg-white text-slate-700 border-slate-300" },
  VUE: { libelle: "Vue", classe: "bg-emerald-700 text-white border-emerald-700" },
  A_REVOIR: { libelle: "À revoir", classe: "bg-[#E9CF6A] text-amber-950 border-[#C9A227]" },
  HORS_PERIMETRE: { libelle: "Hors périmètre", classe: "bg-slate-200 text-slate-700 border-slate-300" },
};
const FILTRES_VISITE: { id: FiltreVisite; libelle: string }[] = [
  { id: "TOUTES", libelle: "Toutes" }, { id: "A_FAIRE", libelle: "À faire" }, { id: "A_REVOIR", libelle: "À revoir" },
  { id: "VUE", libelle: "Vues" }, { id: "HORS_PERIMETRE", libelle: "Hors périmètre" },
];
const dateCourte = (d?: string) => (d ? d.split("-").reverse().join("/") : "—");
const codeDeNorme = (n: IsoNorme) => NORMES_AUDIT.find(x => x.norme === n)!.code;
const chapitreDe = (clause: string) => clause.split(".")[0];

type PropsVisite = {
  groupes: GroupeClause[]; etatPour: (g: GroupeClause, s: Scope) => EtatPreuve; resultatsPrets: boolean; mois: string;
  alerte: (m: string) => void; onVoirClause: (cle: string) => void;
  onNoterConstat: (p: { norme: IsoNorme; clauseId: string; contexte?: ContexteAudit }) => void;
};
function PlanVisite({ groupes, etatPour, resultatsPrets, mois, alerte, onVoirClause, onNoterConstat }: PropsVisite) {
  const [visites, setVisites] = useState<VisiteAudit[]>(() => db.getVisitesAudit());
  const [visiteId, setVisiteId] = useState<string>(() => { const l = db.getVisitesAudit(); return l.find(x => x.id === memoire.visiteId)?.id || l[0]?.id || ""; });
  const [edition, setEdition] = useState<VisiteAudit | "NOUVELLE" | null>(null);
  const [pointages, setPointages] = useState<PointageVisite[]>([]);
  const [filtre, setFiltre] = useState<FiltreVisite>(memoire.filtreVisite || "TOUTES");
  const [note, setNote] = useState<{ cle: string; texte: string } | null>(null);
  const [enCours, setEnCours] = useState("");
  useEffect(() => { memoire.visiteId = visiteId; setPointages(visiteId ? db.getPointagesVisite(visiteId) : []); setNote(null); }, [visiteId]);
  useEffect(() => { memoire.filtreVisite = filtre; }, [filtre]);
  const etats = useMemo(() => etatsVisite(pointages), [pointages]);
  const v = visites.find(x => x.id === visiteId);

  if (edition) {
    return <VisiteFormulaire initiale={edition === "NOUVELLE" ? undefined : edition} onAnnuler={() => setEdition(null)}
      onEnregistrer={async (data) => {
        const r = await db.saveVisiteAudit(data);
        setVisites(db.getVisitesAudit()); setVisiteId(r.id); setEdition(null);
        alerte(r.synced === false && !navigator.onLine ? "Plan de visite enregistré sur cet appareil (hors ligne)." : "Plan de visite enregistré.");
      }} />;
  }
  if (!v) {
    return (
      <div className={`${carte} text-center py-10 space-y-3`} data-testid="salle-visite">
        <ListChecks className="w-9 h-9 mx-auto text-[#B8960C]" />
        <h2 className="text-lg font-black text-slate-900">Préparer la visite de l'auditeur</h2>
        <p className="text-sm text-slate-600 max-w-lg mx-auto">Indiquez les dates, les sites et les normes de l'audit. Pendant la visite, chaque clause est pointée « vue », « à revoir » ou « hors périmètre » : à la fin, on sait ce qui reste à montrer.</p>
        <button data-testid="visite-nouvelle" onClick={() => setEdition("NOUVELLE")} className="min-h-[44px] px-5 rounded-xl bg-slate-900 text-amber-200 text-sm font-black inline-flex items-center gap-2"><Plus className="w-4 h-4" /> Préparer une visite</button>
      </div>
    );
  }

  const statutDe = (cle: string): PointageVisite["statut"] => etats.get(cle)?.statut || "A_FAIRE";
  const dans = groupes.filter(g => v.normes.includes(g.norme));
  const nb = (s: PointageVisite["statut"]) => dans.filter(g => statutDe(g.cle) === s).length;
  const hors = nb("HORS_PERIMETRE"); const aRevoir = nb("A_REVOIR"); const vues = nb("VUE") + aRevoir;
  const total = dans.length - hors;
  const liste = dans.filter(g => filtre === "TOUTES" || statutDe(g.cle) === filtre);

  const pointer = async (g: GroupeClause, statut: PointageVisite["statut"], texte?: string) => {
    setEnCours(g.cle);
    try {
      // La note suit la clause tant qu'on ne la remet pas « à faire »
      const n = texte !== undefined ? texte : statut === "A_FAIRE" ? "" : etats.get(g.cle)?.note;
      await db.addPointageVisite({ visiteId: v.id, cleClause: g.cle, statut, note: n });
      setPointages(db.getPointagesVisite(v.id)); setNote(null);
    } catch (e: any) { alerte(e?.message || String(e)); } finally { setEnCours(""); }
  };
  const boutonStatut = (g: GroupeClause, s: "VUE" | "A_REVOIR" | "HORS_PERIMETRE", testid: string) => {
    const actif = statutDe(g.cle) === s;
    return (
      <button type="button" data-testid={testid} aria-pressed={actif} disabled={enCours === g.cle || actif} onClick={() => pointer(g, s)}
        className={`min-h-[36px] px-2.5 rounded-lg border text-xs font-bold disabled:cursor-default ${actif ? STATUT_VISITE[s].classe : "bg-white text-slate-800 border-slate-300 hover:bg-slate-50"}`}>
        {STATUT_VISITE[s].libelle}
      </button>
    );
  };

  return (
    <div className="space-y-4" data-testid="salle-visite">
      <section className={`${carte} space-y-4`} aria-labelledby="titre-visite">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="space-y-1 min-w-0">
            {visites.length > 1 ? (
              <label className="text-xs font-bold text-slate-600 flex items-center gap-2">Visite
                <select data-testid="visite-choix" value={visiteId} onChange={e => setVisiteId(e.target.value)} className="min-h-[36px] px-2 rounded-lg border border-slate-200 bg-white text-xs">
                  {visites.map(x => <option key={x.id} value={x.id}>{x.titre} · {dateCourte(x.dateDebut)}</option>)}
                </select>
              </label>
            ) : null}
            <h2 id="titre-visite" className="text-xl font-black text-slate-900">{v.titre}</h2>
            <p className="text-sm text-slate-700">
              {LIBELLE_CONTEXTE[v.contexte]} · {v.dateDebut === v.dateFin ? `le ${dateCourte(v.dateDebut)}` : `du ${dateCourte(v.dateDebut)} au ${dateCourte(v.dateFin)}`}
              {v.auditeurs ? ` · auditeur(s) : ${v.auditeurs}` : ""}
            </p>
            <p className="text-xs text-slate-600">Sites : {v.sites.join(", ")} · Normes : {v.normes.map(codeDeNorme).join(", ")}{v.synced === false ? " · non synchronisée" : ""}</p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button data-testid="visite-modifier" onClick={() => setEdition(v)} className="min-h-[40px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-bold inline-flex items-center gap-1.5"><Pencil className="w-3.5 h-3.5" /> Modifier</button>
            <button data-testid="visite-nouvelle" onClick={() => setEdition("NOUVELLE")} className="min-h-[40px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-bold inline-flex items-center gap-1.5"><Plus className="w-3.5 h-3.5" /> Nouvelle visite</button>
          </div>
        </div>
        <div>
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <p className="text-sm text-slate-900" data-testid="visite-avancement" aria-live="polite"><b className="text-2xl tabular-nums">{vues}</b> clause{vues > 1 ? "s" : ""} vue{vues > 1 ? "s" : ""} sur <b className="tabular-nums">{total}</b>, dont <b className="tabular-nums">{aRevoir}</b> à revoir{hors > 0 ? ` · ${hors} hors périmètre` : ""}</p>
            <p className="text-xs text-slate-600">Reste à voir : {Math.max(0, total - vues)}</p>
          </div>
          <div className="mt-2 flex h-2.5 rounded-full overflow-hidden bg-slate-100" aria-hidden="true">
            <div className="bg-emerald-700" style={{ flex: vues - aRevoir }} /><div className="bg-[#E9CF6A]" style={{ flex: aRevoir }} /><div style={{ flex: Math.max(0, total - vues) }} />
          </div>
        </div>
        <div role="group" aria-label="Afficher" className="flex flex-wrap gap-1.5">
          {FILTRES_VISITE.map(x => (
            <button key={x.id} data-testid={`visite-filtre-${x.id}`} aria-pressed={filtre === x.id} onClick={() => setFiltre(x.id)}
              className={`min-h-[36px] px-3 rounded-lg text-xs font-bold border ${filtre === x.id ? "bg-slate-900 text-amber-200 border-slate-900" : "bg-white text-slate-700 border-slate-200"}`}>
              {x.libelle} <span className="tabular-nums opacity-80">{x.id === "TOUTES" ? dans.length : nb(x.id as PointageVisite["statut"])}</span>
            </button>
          ))}
        </div>
      </section>

      {NORMES_AUDIT.filter(n => v.normes.includes(n.norme)).map(n => {
        const lignes = liste.filter(g => g.norme === n.norme);
        if (lignes.length === 0) return null;
        const chapitres = Array.from(new Set(lignes.map(g => chapitreDe(g.clause))));
        return (
          <section key={n.norme} className={`${carte} !p-0`} aria-label={n.code}>
            {/* Une grille par norme ; chaque ligne en sous-grille : colonnes de sites et boutons alignés d'une ligne à l'autre */}
            <div className="md:grid md:grid-cols-[minmax(0,1fr)_auto_auto] md:gap-x-4" role="list">
              <div className="md:col-span-3 md:grid md:grid-cols-subgrid items-end px-5 pt-4 pb-2 border-b border-slate-100" aria-hidden="true">
                <div className="flex items-baseline gap-3"><h3 className="text-base font-black text-slate-900">{n.code}</h3><span className="text-xs text-slate-600">{n.nom}</span></div>
                {resultatsPrets ? <div className="hidden md:flex gap-1">{v.sites.map(s => <span key={s} title={s} className="w-7 text-[10px] font-bold text-slate-600 text-center [writing-mode:vertical-rl] rotate-180 h-16">{s}</span>)}</div> : <span className="hidden md:block" />}
                <span className="hidden md:block text-[11px] font-bold text-slate-600 text-right">Pointage de l'auditeur</span>
              </div>
            {chapitres.map(ch => (
              <React.Fragment key={ch}>
                <div className="md:col-span-3 px-5 py-1.5 bg-slate-50 text-[11px] font-bold text-slate-600">{ch}. {CHAPITRES[ch] || ""}</div>
                  {lignes.filter(g => chapitreDe(g.clause) === ch).map(g => {
                    const st = statutDe(g.cle); const dernier = etats.get(g.cle);
                    return (
                      <div role="listitem" key={g.cle} data-testid="visite-ligne" data-statut={st} className="md:col-span-3 md:grid md:grid-cols-subgrid px-5 py-2.5 border-t border-slate-100 first:border-t-0">
                        <div className="contents max-md:flex max-md:flex-wrap max-md:items-center max-md:gap-3">
                          <button type="button" onClick={() => onVoirClause(g.cle)} className="min-w-0 text-left self-center rounded-md hover:bg-amber-50 focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#B8960C]" title="Ouvrir la clause dans l'explorateur">
                            <span className="text-sm text-slate-900"><b className="tabular-nums">§{g.clause}</b> {g.titre}</span>
                            <span className="block text-[11px] text-slate-600">{dernier ? `${STATUT_VISITE[st].libelle} · ${dernier.par} · ${dateFr(dernier.date)}` : "Pas encore pointée"}</span>
                            {dernier?.note && <span className="block text-xs text-slate-800 mt-0.5" data-testid="visite-note-texte">Note : {dernier.note}</span>}
                          </button>
                          {resultatsPrets ? (
                            <span className="flex gap-1 self-center" aria-label={`Preuves : ${v.sites.map(s => `${s} ${LIBELLE_ETAT[etatPour(g, s)]}`).join(", ")}`}>
                              {v.sites.map(s => { const e = etatPour(g, s); return <span key={s} title={`${s} : ${LIBELLE_ETAT[e]}`} aria-hidden="true" className={`w-7 h-6 rounded-md inline-flex items-center justify-center ${CASE[e]}`}><IconeEtat e={e} /></span>; })}
                            </span>
                          ) : <span className="hidden md:block" />}
                          <span className="flex flex-wrap gap-1.5 justify-end self-center" role="group" aria-label={`Pointage §${g.clause}`}>
                            {boutonStatut(g, "VUE", "visite-vue")}
                            {boutonStatut(g, "A_REVOIR", "visite-a-revoir")}
                            {boutonStatut(g, "HORS_PERIMETRE", "visite-hors")}
                            {/* Emplacement fixe : les boutons ne bougent pas d'une ligne à l'autre */}
                            {st !== "A_FAIRE"
                              ? <button type="button" data-testid="visite-remettre" title="Remettre à faire" aria-label="Remettre à faire" disabled={enCours === g.cle} onClick={() => pointer(g, "A_FAIRE")} className="min-h-[36px] w-9 rounded-lg border border-slate-300 bg-white inline-flex items-center justify-center"><RotateCcw className="w-3.5 h-3.5" /></button>
                              : <span className="w-9" aria-hidden="true" />}
                            <button type="button" data-testid="visite-note" title="Note" aria-label="Ajouter ou modifier la note" onClick={() => setNote({ cle: g.cle, texte: dernier?.note || "" })} className="min-h-[36px] w-9 rounded-lg border border-slate-300 bg-white inline-flex items-center justify-center"><StickyNote className="w-3.5 h-3.5" /></button>
                            <button type="button" data-testid="visite-constat" onClick={() => onNoterConstat({ norme: g.norme, clauseId: g.entrees[0].id, contexte: v.contexte })} className="min-h-[36px] px-2.5 rounded-lg border border-slate-900 bg-white text-xs font-bold inline-flex items-center gap-1"><ClipboardList className="w-3.5 h-3.5" /> Constat</button>
                          </span>
                        </div>
                        {note?.cle === g.cle && (
                          <div className="md:col-span-3 mt-2 flex flex-wrap gap-2 items-center">
                            <input autoFocus data-testid="visite-note-champ" aria-label="Note de l'auditeur" value={note.texte} maxLength={300} onChange={e => setNote({ cle: g.cle, texte: e.target.value })}
                              placeholder="Ce que l'auditeur veut revoir ou demander" className={`${champ} flex-1 min-w-[240px]`} />
                            <button data-testid="visite-note-enregistrer" disabled={enCours === g.cle} onClick={() => pointer(g, st, note.texte)} className="min-h-[44px] px-4 rounded-xl bg-slate-900 text-amber-200 text-xs font-black">Enregistrer la note</button>
                            <button onClick={() => setNote(null)} className="min-h-[44px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-bold">Annuler</button>
                          </div>
                        )}
                      </div>
                    );
                  })}
              </React.Fragment>
            ))}
            </div>
          </section>
        );
      })}
      {liste.length === 0 && <div className={carte}><p className="text-sm text-slate-600">Aucune clause dans ce filtre.</p></div>}

      <RapportAudit v={v} groupes={dans} etatPour={etatPour} resultatsPrets={resultatsPrets} mois={mois} etats={etats} alerte={alerte} />
      <p className="text-[11px] text-slate-500">Source : plan de visite et pointages enregistrés dans la salle (un pointage ne se modifie pas : le plus récent fait foi). Les preuves sont celles du mois choisi en haut ({moisFr(mois)}).</p>
    </div>
  );
}

type DonneesVisite = Omit<VisiteAudit, "id" | "site" | "creePar" | "createdAt" | "synced"> & { id?: string };
function VisiteFormulaire({ initiale, onEnregistrer, onAnnuler }: { initiale?: VisiteAudit; onEnregistrer: (d: DonneesVisite) => Promise<void>; onAnnuler: () => void }) {
  const aujourdHui = getTodayLocalDateString();
  const [f, setF] = useState({
    titre: initiale?.titre || "", contexte: (initiale?.contexte || "AUDIT_BLANC") as ContexteAudit,
    dateDebut: initiale?.dateDebut || aujourdHui, dateFin: initiale?.dateFin || aujourdHui, auditeurs: initiale?.auditeurs || "",
    sites: initiale?.sites || [...SITES_AUDIT], normes: initiale?.normes || NORMES_AUDIT.map(n => n.norme),
  });
  const [enCours, setEnCours] = useState(false);
  const [erreur, setErreur] = useState("");
  const basculerSite = (s: Site) => setF(x => ({ ...x, sites: x.sites.includes(s) ? x.sites.filter(y => y !== s) : SITES_AUDIT.filter(y => y === s || x.sites.includes(y)) }));
  const basculerNorme = (n: IsoNorme) => setF(x => ({ ...x, normes: x.normes.includes(n) ? x.normes.filter(y => y !== n) : NORMES_AUDIT.map(z => z.norme).filter(y => y === n || x.normes.includes(y)) }));
  const enregistrer = async () => {
    setErreur(""); setEnCours(true);
    try { await onEnregistrer({ ...(initiale ? { id: initiale.id } : {}), ...f }); }
    catch (e: any) { setErreur(e?.message || String(e)); } finally { setEnCours(false); }
  };
  return (
    <div className={`${carte} space-y-4`} data-testid="visite-formulaire">
      <h2 className="text-lg font-black text-slate-900">{initiale ? "Modifier le plan de visite" : "Préparer une visite"}</h2>
      <div className="grid gap-3 md:grid-cols-3">
        <label className={`${libelleChamp} md:col-span-2`}>Titre<input data-testid="visite-titre" value={f.titre} onChange={e => setF({ ...f, titre: e.target.value })} placeholder="ex. Audit blanc de décembre" className={champ} /></label>
        <label className={libelleChamp}>Contexte<select data-testid="visite-contexte" value={f.contexte} onChange={e => setF({ ...f, contexte: e.target.value as ContexteAudit })} className={champ}>{Object.entries(LIBELLE_CONTEXTE).map(([k, l]) => <option key={k} value={k}>{l}</option>)}</select></label>
        <label className={libelleChamp}>Du<input data-testid="visite-debut" type="date" value={f.dateDebut} onChange={e => setF({ ...f, dateDebut: e.target.value })} className={champ} /></label>
        <label className={libelleChamp}>Au<input data-testid="visite-fin" type="date" value={f.dateFin} min={f.dateDebut} onChange={e => setF({ ...f, dateFin: e.target.value })} className={champ} /></label>
        <label className={libelleChamp}>Auditeur(s)<input data-testid="visite-auditeurs" value={f.auditeurs} onChange={e => setF({ ...f, auditeurs: e.target.value })} placeholder="nom et organisme" className={champ} /></label>
      </div>
      <fieldset><legend className="text-xs font-bold text-slate-700 mb-1.5">Sites visités</legend>
        <div className="flex flex-wrap gap-2">{SITES_AUDIT.map(s => <label key={s} className="min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-sm flex items-center gap-2"><input type="checkbox" data-testid={`visite-site-${s}`} checked={f.sites.includes(s)} onChange={() => basculerSite(s)} className="w-4 h-4" />{s}</label>)}</div>
      </fieldset>
      <fieldset><legend className="text-xs font-bold text-slate-700 mb-1.5">Normes auditées</legend>
        <div className="flex flex-wrap gap-2">{NORMES_AUDIT.map(n => <label key={n.norme} className="min-h-[40px] px-3 rounded-xl border border-slate-200 bg-white text-sm flex items-center gap-2"><input type="checkbox" data-testid={`visite-norme-${n.norme}`} checked={f.normes.includes(n.norme)} onChange={() => basculerNorme(n.norme)} className="w-4 h-4" />{n.code}</label>)}</div>
      </fieldset>
      {erreur && <p className="text-sm text-red-800" role="alert" data-testid="visite-erreur">{erreur}</p>}
      <div className="flex justify-end gap-2">
        <button onClick={onAnnuler} className="min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white text-sm font-bold">Annuler</button>
        <button data-testid="visite-enregistrer" onClick={enregistrer} disabled={enCours} className="min-h-[44px] px-6 rounded-xl bg-slate-900 text-amber-200 text-sm font-black disabled:opacity-60">Enregistrer le plan de visite</button>
      </div>
    </div>
  );
}

// ─── Rapport d'audit (point 1) : nom et fonction du signataire tapés à chaque rapport ───
function RapportAudit({ v, groupes, etatPour, resultatsPrets, mois, etats, alerte }: {
  v: VisiteAudit; groupes: GroupeClause[]; etatPour: (g: GroupeClause, s: Scope) => EtatPreuve; resultatsPrets: boolean; mois: string;
  etats: Map<string, PointageVisite>; alerte: (m: string) => void;
}) {
  const [nom, setNom] = useState(""); const [fonction, setFonction] = useState(""); const [enCours, setEnCours] = useState(false);
  const pret = resultatsPrets && nom.trim().length > 1 && fonction.trim().length > 1;
  const generer = async () => {
    if (!pret || enCours) return;
    setEnCours(true);
    try {
      const pire = (g: GroupeClause) => pireEtat(v.sites.map(s => etatPour(g, s)));
      const synthese = NORMES_AUDIT.filter(n => v.normes.includes(n.norme)).map(n => {
        const gs = groupes.filter(g => g.norme === n.norme);
        const c: Record<EtatPreuve, number> = { COMPLETE: 0, PARTIELLE: 0, SANS: 0 };
        gs.forEach(g => { c[pire(g)]++; });
        return { norme: n.code, complete: c.COMPLETE, partielle: c.PARTIELLE, sans: c.SANS, total: gs.length };
      });
      const constats = db.getConstatsAudit().filter(c => c.date >= v.dateDebut && c.date <= v.dateFin && v.normes.includes(c.norme)
        && (c.site === "TOUS" || v.sites.includes(c.site as Site)));
      const clausesARevoir = groupes.filter(g => etats.get(g.cle)?.statut === "A_REVOIR")
        .map(g => ({ norme: codeDeNorme(g.norme), clause: g.clause, titre: g.titre, note: etats.get(g.cle)?.note }));
      const { generateRapportAuditPdf } = await import("../lib/pdf");
      await generateRapportAuditPdf({
        titre: v.titre, contexte: LIBELLE_CONTEXTE[v.contexte],
        periode: v.dateDebut === v.dateFin ? `le ${dateCourte(v.dateDebut)}` : `du ${dateCourte(v.dateDebut)} au ${dateCourte(v.dateFin)}`,
        moisPreuves: mois, auditeurs: v.auditeurs, sites: v.sites, normes: v.normes.map(codeDeNorme),
        synthese, constats, clausesARevoir, signataire: { nom: nom.trim(), fonction: fonction.trim() },
      });
      alerte("Rapport d'audit généré.");
    } catch (e: any) { alerte(`Le rapport n'a pas pu être généré : ${e?.message || e}`); } finally { setEnCours(false); }
  };
  return (
    <section className="rounded-3xl bg-slate-900 text-white p-5 space-y-3" aria-labelledby="titre-rapport" data-testid="rapport-audit">
      <div className="flex items-center gap-2"><FileText className="w-5 h-5 text-[#E9CF6A]" /><h3 id="titre-rapport" className="text-base font-black text-[#E9CF6A]">Rapport d'audit (PDF)</h3></div>
      <p className="text-xs text-slate-300">Synthèse des preuves sur les sites visités ({moisFr(mois)}), constats notés du {dateCourte(v.dateDebut)} au {dateCourte(v.dateFin)}, actions correctives, clauses à revoir. Sans pourcentage et sans nom de travailleur.</p>
      <div className="grid gap-3 md:grid-cols-[1fr_1fr_auto] items-end">
        <label className="text-xs font-bold text-slate-200 flex flex-col gap-1">Nom du signataire<input data-testid="rapport-nom" value={nom} onChange={e => setNom(e.target.value)} className={champ} /></label>
        <label className="text-xs font-bold text-slate-200 flex flex-col gap-1">Fonction<input data-testid="rapport-fonction" value={fonction} onChange={e => setFonction(e.target.value)} placeholder="ex. Responsable QHSE" className={champ} /></label>
        <button data-testid="rapport-generer" onClick={generer} disabled={!pret || enCours} className="min-h-[44px] px-5 rounded-xl bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500 text-slate-950 text-xs font-black uppercase tracking-wider inline-flex items-center gap-2 disabled:opacity-50">
          <Download className="w-4 h-4" /> {enCours ? "Génération…" : "Générer le rapport"}
        </button>
      </div>
      {!resultatsPrets && <p className="text-xs text-amber-200">Attendez la fin du calcul des preuves.</p>}
      <p className="text-[11px] text-slate-400">Le nom et la fonction ne sont pas enregistrés : ils sont tapés à chaque rapport.</p>
    </section>
  );
}

// ─── Documents liés à une clause (la preuve elle-même) ──────────────────────
const STATUT_DOC: Record<string, string> = { EN_VIGUEUR: "en vigueur", OBSOLETE: "obsolète", EN_REVISION: "en révision" };
function DocumentsLies({ g, portee }: { g: GroupeClause; portee: Scope }) {
  const ids = new Set(g.entrees.map(e => e.id));
  const docs = db.getDocumentsIso().filter((d: any) => ids.has(d.clauseId) && (portee === "TOUS" || d.site === portee || d.site === "TOUS"))
    .sort((a: any, b: any) => (a.statut === "EN_VIGUEUR" ? 0 : 1) - (b.statut === "EN_VIGUEUR" ? 0 : 1) || String(a.titre).localeCompare(String(b.titre)));
  return (
    <div data-testid="salle-documents-lies">
      <div className="text-xs font-bold text-slate-700 mb-1">Documents enregistrés pour cette clause{portee === "TOUS" ? "" : ` (${portee} et tous les sites)`}</div>
      {docs.length === 0 ? <p className="text-xs text-red-800">Aucun document enregistré pour cette clause.</p> : (
        <ul className="space-y-1.5">{docs.map((d: any) => (
          <li key={d.id} className="rounded-xl border border-slate-200 p-2 text-xs" data-testid="salle-document">
            <div className="font-semibold text-slate-900">{d.titre} <span className="font-normal text-slate-600">· {d.version} · {d.site === "TOUS" ? "tous les sites" : d.site} · {STATUT_DOC[d.statut] || d.statut}</span></div>
            {d.dateProchRevision && <div className="text-slate-600">Prochaine révision : {d.dateProchRevision}</div>}
            <div className="mt-1 flex flex-wrap gap-1.5">
              {d.fichierUrl ? <a href={d.fichierUrl} target="_blank" rel="noopener noreferrer" data-testid="salle-document-fichier" className="min-h-[32px] px-2 rounded-lg bg-slate-900 text-white font-semibold inline-flex items-center">Ouvrir le fichier{d.fichierNom ? ` (${d.fichierNom})` : ""}</a>
                : <span className="text-red-800">Aucun fichier joint</span>}
              <LienPreuve col="documents_iso" libelle="Voir dans Gestion documentaire" compact focus={{ id: String(d.id), ref: `${d.titre} ${d.version || ""}`.trim() }} />
            </div>
          </li>
        ))}</ul>
      )}
    </div>
  );
}

// ─── Échantillonnage ─────────────────────────────────────────────────────────
const LECTEURS: Record<CleRegistre, () => any[]> = {
  evenements: () => db.getEvenements(),
  vehicle_checks: () => db.getVehicleChecks(),
  anomalies: () => db.getAnomalies(),
  enlevements_dechets: () => db.getEnlevementsDechets(),
  attachements_mensuels: () => db.getAttachementsMensuels(),
  satisfaction_clients: () => db.getSatisfactionClients(),
  sensibilisations: () => db.getSensibilisations(),
};
const ouiNon = (b: any) => (b ? "oui" : "non");

function resume(cle: CleRegistre, x: any): { ref: string; date: string; quoi: string; preuve: string; manque: boolean } {
  switch (cle) {
    case "evenements": {
      const actions = [x.planAction, ...(x.planActionsSupplementaires || [])].filter(Boolean).length;
      return { ref: `EV-${String(x.id).slice(-6)}`, date: x.date, quoi: `${x.type || ""} · ${x.localisation || ""}`, preuve: `${x.statut === "CLOTURE" ? "clôturé" : "ouvert"} · ${actions} action(s) · étude du donneur d'ordre : ${x.etudeDonneurOrdre?.statut === "RECUE" ? "reçue" : "non reçue"}`, manque: actions === 0 };
    }
    case "vehicle_checks": {
      const nc = (x.items || []).filter((i: any) => i && i.conforme === false).length;
      return { ref: x.vehiculeId || "—", date: x.date, quoi: `contrôlé par ${x.inspecteur || "—"}`, preuve: `${nc} point(s) non conforme(s) · anomalie liée : ${ouiNon(x.anomalyId)}`, manque: nc > 0 && !x.anomalyId };
    }
    case "anomalies":
      return { ref: x.ref || "—", date: x.date, quoi: `${x.categorie || ""} · ${x.criticite || ""}`, preuve: `${x.statut || ""}${x.statut === "RESOLU" ? ` · cause : ${(x.causeRacine || "").trim() ? "renseignée" : "non renseignée"}` : ""}`, manque: x.statut === "RESOLU" && !(x.causeRacine || "").trim() };
    case "enlevements_dechets":
      return { ref: x.numeroBordereau || "sans n°", date: x.date, quoi: `${x.typeDechet || ""} · ${x.quantite !== undefined ? `${x.quantite} ${(x.unite || "KG").toLowerCase()}` : `${x.quantiteKg ?? 0} kg`}`, preuve: `scan du bordereau : ${x.scanUrl ? "joint" : "absent"}`, manque: !x.scanUrl || !(x.numeroBordereau || "").trim() };
    case "attachements_mensuels": {
      const signe = !x.statut || x.statut === "SIGNE";
      return { ref: `${x.periode} · ${x.client || ""}`, date: x.periode, quoi: signe ? `signé par ${x.signataire || "—"}` : "en attente de signature", preuve: `scan : ${x.scanUrl ? "joint" : "absent"} · réserves : ${(x.reserves || "").trim() ? "oui" : "non"}`, manque: signe && !x.scanUrl };
    }
    case "satisfaction_clients":
      return { ref: x.client || "—", date: x.dateRetour || x.periode, quoi: x.typeSaisie === "AUCUN_RETOUR" ? "aucun retour ce mois" : `${x.appreciation === "A_AMELIORER" ? "à améliorer" : (x.appreciation || "").toLowerCase()} · ${(x.contenu || "").slice(0, 80)}`, preuve: `PV : ${x.pvReference || "—"} · scan : ${x.scanUrl ? "joint" : "absent"}`, manque: x.typeSaisie !== "AUCUN_RETOUR" && !x.pvReference && !x.scanUrl };
    case "sensibilisations":
      return { ref: x.theme || "—", date: x.date, quoi: `animée par ${x.animateur || "—"} · ${x.presents ?? 0} présent(s)`, preuve: `${x.statut || ""} · liste nominative : ${(x.participantsIds || []).length > 0 ? "oui" : "non"}`, manque: (x.participantsIds || []).length === 0 };
  }
}

// ─── Combien de sites l'organisme visitera (point 6) : IAF MD 1:2018 éd. 2 (version 2, 2023) ───
type SiteAPreparer = { site: Site; sans: number; partielle: number };
function EncadreIaf({ sitesAPreparer }: { sitesAPreparer: SiteAPreparer[] | null }) {
  const t = taillesEchantillon(SITES_AUDIT.length);
  const n = SITES_AUDIT.length;
  const ligne = (quand: string, combien: string, detail: string) => (
    <div className="flex items-baseline justify-between gap-3 py-2 border-t border-slate-100 first:border-t-0">
      <span className="text-sm text-slate-800">{quand}</span>
      <span className="text-right"><b className="text-lg text-slate-900 tabular-nums">{combien}</b><span className="block text-[11px] text-slate-600">{detail}</span></span>
    </div>
  );
  return (
    <section className={`${carte} space-y-4`} aria-labelledby="titre-iaf" data-testid="encadre-iaf">
      <div>
        <h2 id="titre-iaf" className="text-lg font-black text-slate-900">Combien de sites l'organisme certificateur visitera-t-il ?</h2>
        <p className="text-sm text-slate-700 max-w-3xl">Hydromines est une entreprise multi-sites : un siège à Agadir (la « fonction centrale », qui pilote le système) et {n} sites. L'organisme suit le document obligatoire IAF MD 1 pour choisir les sites. Le siège ne compte pas dans le calcul : il s'ajoute toujours.</p>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 p-4" data-testid="iaf-avec">
          <h3 className="text-sm font-black text-slate-900">S'il échantillonne</h3>
          <p className="text-xs text-slate-600 mb-1">Permis seulement si les sites sont très semblables (§6.1.1.1).</p>
          {ligne("Certification initiale", `${t.avec.initial} sites sur ${n}`, `√${n} arrondi au-dessus (§6.1.3.3)`)}
          {ligne("Surveillance, chaque année", `${t.avec.surveillance} sites`, `0,6 × √${n} arrondi au-dessus`)}
          {ligne("Renouvellement", `${t.avec.renouvellement} sites (ou ${t.avec.renouvellementReduit})`, `√${n}, ou 0,8 × √${n} si l'organisme réduit`)}
          <p className="mt-2 text-xs text-slate-700">Au moins 25 % de l'échantillon est tiré au hasard (§6.1.2.2) : on ne peut pas savoir à l'avance quel site sera choisi.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 p-4" data-testid="iaf-sans">
          <h3 className="text-sm font-black text-slate-900">S'il n'échantillonne pas</h3>
          <p className="text-xs text-slate-600 mb-1">Sites jugés trop différents (§6.2).</p>
          {ligne("Certification initiale", `${t.sans.initial} sites sur ${n}`, "tous les sites (§6.2.1)")}
          {ligne("Surveillance, chaque année", `${t.sans.surveillance} sites`, `30 % de ${n}, arrondi au-dessus`)}
          {ligne("Renouvellement", `${t.sans.renouvellement} sites sur ${n}`, "tous les sites")}
        </div>
      </div>
      <div className="rounded-2xl bg-slate-900 text-white p-4 flex gap-3 items-start" data-testid="iaf-siege">
        <Building2 className="w-5 h-5 text-[#E9CF6A] shrink-0 mt-0.5" />
        <p className="text-sm">Dans les deux cas, le siège Hydromines d'Agadir est audité à chaque audit : initial, chaque surveillance et renouvellement (§6.1.3.4 et §6.2.1). Il doit tenir les preuves du pilotage : revue de direction, audits internes, analyse des données des {n} sites.</p>
      </div>
      <div>
        <h3 className="text-sm font-black text-slate-900">Sites à préparer en priorité</h3>
        {!sitesAPreparer ? <p className="text-sm text-slate-600">Calcul des preuves en cours…</p> : (
          <ol className="mt-2 grid gap-2 sm:grid-cols-5" data-testid="iaf-priorites">
            {sitesAPreparer.map((s, i) => (
              <li key={s.site} className={`rounded-2xl border p-3 ${s.sans === sitesAPreparer[0].sans && s.partielle === sitesAPreparer[0].partielle && s.sans + s.partielle > 0 ? "border-red-300 bg-red-50" : "border-slate-200 bg-white"}`}>
                <div className="text-sm font-black text-slate-900">{i + 1}. {s.site}</div>
                <div className="text-xs text-slate-700"><span className="tabular-nums font-bold">{s.sans}</span> sans preuve · <span className="tabular-nums font-bold">{s.partielle}</span> partielle{s.partielle > 1 ? "s" : ""}</div>
              </li>
            ))}
          </ol>
        )}
        <p className="mt-2 text-xs text-slate-600">Classement par nombre de clauses sans preuve, puis partielles, pour le mois choisi. Comme un site peut être tiré au hasard, chacun doit être prêt.</p>
      </div>
      <p className="text-[11px] text-slate-500">Source : IAF MD 1:2018, édition 2 (version 2, 2023), §6.1.1.1, §6.1.2.2, §6.1.3.3, §6.1.3.4 et §6.2.1 ; FAQ European Accreditation n° 46.5 (mars 2023). C'est l'organisme certificateur qui décide d'échantillonner ou non, et qui fixe le programme d'audit.</p>
    </section>
  );
}

function Echantillonnage({ onJournal, journal, alerte, sitesAPreparer }: { onJournal: () => void; journal: JournalSalleAudit[]; alerte: (m: string) => void; sitesAPreparer: SiteAPreparer[] | null }) {
  const fin = moisParDefaut();
  const [cle, setCle] = useState<CleRegistre>("enlevements_dechets");
  const [site, setSite] = useState<Site>("SMI");
  const [debut, setDebut] = useState(() => { const n = new Date(); const d = new Date(n.getFullYear(), n.getMonth() - 3, 1); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`; });
  const [finP, setFinP] = useState(fin);
  const [nombre, setNombre] = useState(5);
  const [resultat, setResultat] = useState<{ cle: CleRegistre; items: any[]; population: number; demande: number } | null>(null);
  const [visibles, setVisibles] = useState<Record<string, boolean>>({});
  const [enCours, setEnCours] = useState(false);

  const lancer = async () => {
    if (debut > finP) return alerte("La période est inversée : le début doit précéder la fin.");
    setEnCours(true);
    try {
      const population = filtrerPopulation(LECTEURS[cle](), cle, site, debut, finP);
      const tires = tirer(population, nombre);
      await db.addJournalSalleAudit({ type: "TIRAGE", registre: cle, siteCible: site, periodeDebut: debut, periodeFin: finP, tailleDemandee: nombre, population: population.length, idsTires: tires.map((t: any) => t.id) });
      setResultat({ cle, items: tires, population: population.length, demande: nombre });
      setVisibles({});
      onJournal();
    } catch (e: any) { alerte(e?.message || String(e)); } finally { setEnCours(false); }
  };
  const demasquer = async (x: any) => {
    try { await db.addJournalSalleAudit({ type: "DEMASQUAGE", registre: "evenements", refId: x.id }); setVisibles(v => ({ ...v, [x.id]: true })); onJournal(); }
    catch (e: any) { alerte(e?.message || String(e)); }
  };
  const tirages = journal.filter(j => j.type === "TIRAGE").slice(0, 10);
  const libReg = (c?: string) => REGISTRES.find(r => r.cle === c)?.libelle || c || "";
  return (
    <div className="space-y-4" data-testid="salle-echantillon">
      <div className={`${carte} flex flex-wrap gap-3 items-end`}>
        <label className={libelleChamp}>Registre<select data-testid="ech-registre" value={cle} onChange={e => setCle(e.target.value as CleRegistre)} className={champ}>{REGISTRES.map(r => <option key={r.cle} value={r.cle}>{r.libelle}</option>)}</select></label>
        <label className={libelleChamp}>Site<select data-testid="ech-site" value={site} onChange={e => setSite(e.target.value as Site)} className={champ}>{SITES_AUDIT.map(s => <option key={s} value={s}>{s}</option>)}</select></label>
        <label className={libelleChamp}>Du mois<input data-testid="ech-debut" type="month" value={debut} onChange={e => e.target.value && setDebut(e.target.value)} className={champ} /></label>
        <label className={libelleChamp}>Au mois<input data-testid="ech-fin" type="month" value={finP} onChange={e => e.target.value && setFinP(e.target.value)} className={champ} /></label>
        <label className={libelleChamp}>Nombre<input data-testid="ech-nombre" type="number" min={1} max={30} value={nombre} onChange={e => setNombre(Math.max(1, Math.min(30, Number(e.target.value) || 1)))} className={`${champ} w-24`} /></label>
        <button data-testid="ech-tirer" onClick={lancer} disabled={enCours} className="min-h-[44px] px-5 rounded-xl bg-[#D4AF37] text-slate-950 text-sm font-black flex items-center gap-2 disabled:opacity-60"><Shuffle className="w-4 h-4" /> Tirer au hasard</button>
        <p className="w-full text-xs text-slate-600">Le tirage est fait par la plateforme (hasard cryptographique, sans remise) et enregistré dans le journal : ce n'est pas nous qui choisissons. Les rappels à l'ordre ne sont pas proposés (dossiers disciplinaires).</p>
      </div>
      {resultat && (
        <div className={`${carte} !p-0 overflow-x-auto`}>
          <div className="px-4 pt-4 text-sm font-bold text-slate-900" data-testid="ech-resume">
            {resultat.items.length} trouvé(s) sur {resultat.demande} demandé(s) — population : {resultat.population} enregistrement(s) · {libReg(resultat.cle)} · {site}
          </div>
          <table className="w-full min-w-[720px] text-sm mt-2">
            <thead><tr className="text-left text-[11px] uppercase tracking-wider text-slate-600"><th className="p-3">Référence</th><th className="p-3">Date</th><th className="p-3">Contenu</th>{resultat.cle === "evenements" && <th className="p-3">Personne</th>}<th className="p-3">Preuve</th><th className="p-3"><span className="sr-only">Ouvrir</span></th></tr></thead>
            <tbody>{resultat.items.map((x: any) => { const r = resume(resultat.cle, x); return (
              <tr key={x.id} className="border-t border-slate-100 align-top" data-testid="ech-ligne">
                <td className="p-3 font-semibold">{r.ref}</td><td className="p-3 whitespace-nowrap">{r.date}</td><td className="p-3">{r.quoi}</td>
                {resultat.cle === "evenements" && <td className="p-3 whitespace-nowrap">{x.aucunePersonne ? "aucune personne" : visibles[x.id] ? `${x.prenom || ""} ${x.nom || ""}`.trim() : <span className="flex items-center gap-2"><span data-testid="ech-code">{codeMasque(x.travailleurId || x.id)}</span><button onClick={() => demasquer(x)} className="text-xs px-2 py-1 rounded-lg border border-slate-200 flex items-center gap-1"><Eye className="w-3 h-3" /> Démasquer</button></span>}</td>}
                <td className="p-3"><span className={r.manque ? "text-red-800 font-semibold" : "text-slate-800"}>{r.preuve}</span></td>
                <td className="p-3"><LienPreuve col={resultat.cle} libelle="Ouvrir" compact focus={{ id: String(x.id), ref: r.ref }} /></td>
              </tr>); })}
              {resultat.items.length === 0 && <tr><td colSpan={6} className="p-6 text-center text-slate-600">Aucun enregistrement sur ce site et cette période.</td></tr>}
            </tbody>
          </table>
        </div>
      )}
      <div className={carte}>
        <div className="text-sm font-black text-slate-900 mb-2">Derniers tirages</div>
        {tirages.length === 0 ? <p className="text-sm text-slate-600">Aucun tirage pour l'instant.</p> : (
          <ul className="space-y-1 text-sm text-slate-800">{tirages.map(t => <li key={t.id}>{dateFr(t.date)} — {t.par} ({t.parRole}) : {t.idsTires?.length ?? 0} sur {t.population ?? 0} · {libReg(t.registre)} · {t.siteCible} · {t.periodeDebut} à {t.periodeFin}</li>)}</ul>
        )}
        <Source>journal de la salle d'audit (le serveur n'accepte ni modification ni suppression).</Source>
      </div>
      <EncadreIaf sitesAPreparer={sitesAPreparer} />
    </div>
  );
}

// ─── Traçabilité ─────────────────────────────────────────────────────────────
const ORIGINE_CHAINE: Record<string, string> = { ev: "evenements", vgp: "vehicle_checks", sat: "satisfaction_clients", att: "attachements_mensuels", bien: "biens_client" };
function Tracabilite() {
  const [site, setSite] = useState<Scope>("TOUS");
  const [nb, setNb] = useState(20);
  const chaines = useMemo(() => construireChaines({
    evenements: db.getEvenements(), anomalies: db.getAnomalies(), planActions: db.getPlanActions(), vehicleChecks: db.getVehicleChecks(),
    satisfactions: db.getSatisfactionClients(), attachements: db.getAttachementsMensuels(), biens: db.getBiensClient(),
  }), []);
  const liste = chaines.filter(c => site === "TOUS" || c.site === site);
  return (
    <div className="space-y-4" data-testid="salle-tracabilite">
      <div className="flex flex-wrap gap-3 items-end">
        <label className={libelleChamp}>Site<select value={site} onChange={e => setSite(e.target.value as Scope)} className={champ}><option value="TOUS">Les 5 sites</option>{SITES_AUDIT.map(s => <option key={s} value={s}>{s}</option>)}</select></label>
        <p className="text-xs text-slate-600 flex-1">Seuls les liens enregistrés sont suivis ; rien n'est deviné. Une étape absente est écrite en clair.</p>
      </div>
      {liste.length === 0 && <div className={carte}><p className="text-sm text-slate-600">Aucune chaîne sur ce périmètre.</p></div>}
      {liste.slice(0, nb).map(c => (
        <div key={c.id} className={carte} data-testid="trace-chaine">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="text-sm font-black text-slate-900">{c.titre} <span className="font-normal text-xs text-slate-600">— {c.clause}</span></div>
            <div className="flex flex-wrap gap-1.5">
              <LienPreuve col={ORIGINE_CHAINE[c.id.split("-")[0]]} libelle="Ouvrir l'origine" compact focus={{ id: c.id.slice(c.id.indexOf("-") + 1), ref: c.titre }} />
              {c.etapes.some(e => e.titre.startsWith("Anomalie ")) && <LienPreuve col="anomalies" libelle="Anomalies" compact />}
              <LienPreuve col="plan_actions" libelle="Plans d'actions" compact />
            </div>
          </div>
          <div className="mt-3 flex flex-wrap gap-2 items-stretch">
            {c.etapes.map((e, i) => (
              <div key={i} className={`min-w-[170px] max-w-[260px] p-3 rounded-2xl border ${e.manque ? "bg-red-50 border-red-200" : "bg-slate-50 border-slate-200"}`}>
                {e.date && <div className="text-[11px] text-slate-600">{e.date}</div>}
                <div className={`text-sm font-bold ${e.manque ? "text-red-800" : "text-slate-900"}`}>{e.titre}</div>
                {e.detail && <div className="text-xs text-slate-700 break-words">{e.detail}</div>}
              </div>
            ))}
          </div>
        </div>
      ))}
      {liste.length > nb && <button onClick={() => setNb(n => n + 20)} className="min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white text-sm font-bold">Voir 20 de plus ({liste.length - nb} restantes)</button>}
      <p className="text-[11px] text-slate-500">Source : accidents et incidents, contrôles VGP, retours du client, attachements, biens du client, anomalies et plans d'actions, reliés par leurs identifiants enregistrés.</p>
    </div>
  );
}

// ─── Constats d'audit ────────────────────────────────────────────────────────
function Constats({ groupes, superadmin, etape, alerte }: { groupes: GroupeClause[]; superadmin: boolean; etape?: ContexteAudit; alerte: (m: string) => void }) {
  const [liste, setListe] = useState<ConstatAudit[]>(() => db.getConstatsAudit());
  const vide = { contexte: (etape || "AUDIT_BLANC") as ContexteAudit, type: "NC_MINEURE" as TypeConstat, norme: "ISO_45001" as IsoNorme, clauseId: "", site: "SMI" as Site | "TOUS", description: "", remplaceId: "", responsable: "", delai: "" };
  // Venu du plan de visite : formulaire ouvert, norme, clause et contexte déjà choisis
  const [prerempli] = useState(() => memoire.constatPrerempli);
  useEffect(() => { memoire.constatPrerempli = undefined; }, []); // lu une seule fois (initialiseur pur : mode strict de React)
  const [ouvert, setOuvert] = useState(Boolean(prerempli));
  const [f, setF] = useState(() => prerempli ? { ...vide, norme: prerempli.norme, clauseId: prerempli.clauseId, contexte: prerempli.contexte || vide.contexte } : vide);
  const [enCours, setEnCours] = useState(false);
  const estNC = f.type === "NC_MAJEURE" || f.type === "NC_MINEURE";
  const actions = db.getPlanActions();
  const recharger = () => setListe(db.getConstatsAudit());

  const creerAction = async (c: ConstatAudit, responsable: string, delai: string) => {
    const id = `pa-${crypto.randomUUID()}`;
    await db.addPlanAction({ id, description: `Constat d'audit (${LIBELLE_TYPE_CONSTAT[c.type]}, §${groupes.find(g => g.entrees.some(e => e.id === c.clauseId))?.clause || c.clauseId}) : ${c.description}`, responsable, delai, statut: "A FAIRE", originId: c.id, originType: "AUDIT", normeConstat: c.norme, site: c.site as Site, createdAt: new Date().toISOString() });
    await db.lierConstatPlanAction(c.id, id);
  };

  const enregistrer = async () => {
    if (!f.clauseId) return alerte("Choisissez la clause.");
    if (f.description.trim().length < 10) return alerte("Décrivez le constat (au moins 10 caractères).");
    if (estNC && f.site === "TOUS") return alerte("Une non-conformité se rattache à un site précis.");
    if (superadmin && estNC && (!f.responsable.trim() || !f.delai)) return alerte("Indiquez le responsable et le délai de l'action corrective.");
    setEnCours(true);
    try {
      const c = await db.addConstatAudit({ contexte: f.contexte, type: f.type, norme: f.norme, clauseId: f.clauseId, site: f.site, date: getTodayLocalDateString(), description: f.description, ...(f.remplaceId ? { remplaceId: f.remplaceId } : {}) });
      let msg = "Constat enregistré.";
      if (superadmin && estNC) {
        const frais = db.getConstatsAudit().find(x => x.id === c.id);
        if (frais?.synced) { await creerAction(frais, f.responsable.trim(), f.delai); msg = "Constat enregistré et action corrective créée."; }
        else msg = "Constat enregistré. L'action corrective pourra être créée dès que le constat sera synchronisé.";
      }
      alerte(msg); setF(vide); setOuvert(false); recharger();
    } catch (e: any) { alerte(e?.message || String(e)); } finally { setEnCours(false); }
  };

  const groupesNorme = groupes.filter(g => g.norme === f.norme);
  const BADGE_TYPE: Record<TypeConstat, string> = { NC_MAJEURE: BADGE.SANS, NC_MINEURE: BADGE.PARTIELLE, OBSERVATION: "bg-sky-100 text-sky-900 border-sky-200", PISTE: "bg-slate-100 text-slate-800 border-slate-200" };
  return (
    <div className="space-y-4" data-testid="salle-constats">
      <div className="flex flex-wrap justify-between items-end gap-3">
        <p className="text-sm text-slate-700 max-w-2xl">Notés pendant l'audit ou un audit blanc. Un constat ne se modifie pas et ne se supprime pas : une erreur se corrige par un nouveau constat qui remplace l'ancien.</p>
        <button data-testid="constat-nouveau" onClick={() => setOuvert(o => !o)} className="min-h-[44px] px-5 rounded-xl border border-slate-900 bg-white text-sm font-bold">{ouvert ? "Fermer" : "Noter un constat"}</button>
      </div>
      {ouvert && (
        <div className={`${carte} grid gap-3 md:grid-cols-3`} data-testid="constat-formulaire">
          <label className={libelleChamp}>Contexte<select value={f.contexte} onChange={e => setF({ ...f, contexte: e.target.value as ContexteAudit })} className={champ}>{Object.entries(LIBELLE_CONTEXTE).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className={libelleChamp}>Type<select data-testid="constat-type" value={f.type} onChange={e => setF({ ...f, type: e.target.value as TypeConstat })} className={champ}>{Object.entries(LIBELLE_TYPE_CONSTAT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}</select></label>
          <label className={libelleChamp}>Site<select data-testid="constat-site" value={f.site} onChange={e => setF({ ...f, site: e.target.value as any })} className={champ}>{SITES_AUDIT.map(s => <option key={s} value={s}>{s}</option>)}{!estNC && <option value="TOUS">Tous les sites</option>}</select></label>
          <label className={libelleChamp}>Norme<select data-testid="constat-norme" value={f.norme} onChange={e => setF({ ...f, norme: e.target.value as IsoNorme, clauseId: "" })} className={champ}>{NORMES_AUDIT.map(n => <option key={n.norme} value={n.norme}>{n.code}</option>)}</select></label>
          <label className={`${libelleChamp} md:col-span-2`}>Clause<select data-testid="constat-clause" value={f.clauseId} onChange={e => setF({ ...f, clauseId: e.target.value })} className={champ}><option value="">— Choisir —</option>{groupesNorme.map(g => <option key={g.cle} value={g.entrees[0].id}>§{g.clause} {g.titre}</option>)}</select></label>
          <label className={`${libelleChamp} md:col-span-3`}>Constat (avec les mots de l'auditeur)<textarea data-testid="constat-description" rows={3} value={f.description} onChange={e => setF({ ...f, description: e.target.value })} className={`${champ} py-2`} /></label>
          <label className={`${libelleChamp} md:col-span-3`}>Remplace un constat erroné (facultatif)<select value={f.remplaceId} onChange={e => setF({ ...f, remplaceId: e.target.value })} className={champ}><option value="">Aucun</option>{liste.map(c => <option key={c.id} value={c.id}>{c.date} · {LIBELLE_TYPE_CONSTAT[c.type]} · {c.description.slice(0, 60)}</option>)}</select></label>
          {estNC && superadmin && <>
            <label className={libelleChamp}>Responsable de l'action<input data-testid="constat-responsable" value={f.responsable} onChange={e => setF({ ...f, responsable: e.target.value })} className={champ} /></label>
            <label className={libelleChamp}>Délai<input data-testid="constat-delai" type="date" value={f.delai} onChange={e => setF({ ...f, delai: e.target.value })} className={champ} /></label>
          </>}
          {estNC && !superadmin && <p className="md:col-span-3 text-xs text-slate-700">La non-conformité sera enregistrée avec la mention « Action corrective à créer » : le Superadmin la créera.</p>}
          <div className="md:col-span-3 flex justify-end"><button data-testid="constat-enregistrer" onClick={enregistrer} disabled={enCours} className="min-h-[44px] px-6 rounded-xl bg-slate-900 text-amber-200 text-sm font-black disabled:opacity-60">Enregistrer le constat</button></div>
        </div>
      )}
      <div className="space-y-2">
        {liste.length === 0 && <div className={carte}><p className="text-sm text-slate-600">Aucun constat pour l'instant.</p></div>}
        {liste.map(c => {
          const g = groupes.find(x => x.entrees.some(e => e.id === c.clauseId));
          const pa = c.planActionId ? actions.find((a: any) => a.id === c.planActionId) : undefined;
          const nc = c.type === "NC_MAJEURE" || c.type === "NC_MINEURE";
          const remplace = liste.some(x => x.remplaceId === c.id);
          return (
            <div key={c.id} data-testid="constat-ligne" className={`${carte} !py-3 flex flex-wrap gap-3 items-center ${remplace ? "opacity-60" : ""}`}>
              <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full border ${BADGE_TYPE[c.type]}`}>{LIBELLE_TYPE_CONSTAT[c.type]}</span>
              <div className="flex-1 min-w-[260px]">
                <div className="text-sm font-bold text-slate-900">{NORMES_AUDIT.find(n => n.norme === c.norme)?.code} §{g?.clause || c.clauseId} · {c.site === "TOUS" ? "Tous les sites" : c.site} · {c.date}</div>
                <div className="text-sm text-slate-800">{c.description}</div>
                <div className="text-[11px] text-slate-600">{LIBELLE_CONTEXTE[c.contexte]} · noté par {c.auteur} ({c.auteurRole}){remplace ? " · remplacé par un constat plus récent" : ""}{c.remplaceId ? " · remplace un constat erroné" : ""}{c.synced === false ? " · non synchronisé" : ""}</div>
              </div>
              <div className="text-xs text-slate-700" data-testid="constat-suite">
                {!nc ? "Pas d'action requise" : c.planActionId ? <span className="flex flex-wrap items-center gap-2">{`Action corrective : ${pa ? (pa.statut === "TERMINE" ? "terminée" : pa.statut === "EN COURS" ? "en cours" : "à faire") : "créée"}`}<LienPreuve col="plan_actions" libelle="Voir l'action" compact focus={{ id: c.planActionId, ref: `action du constat du ${c.date}` }} /></span> : superadmin && c.synced ? <ActionDepuisConstat onCreer={async (r, d) => { try { await creerAction(c, r, d); alerte("Action corrective créée."); recharger(); } catch (e: any) { alerte(e?.message || String(e)); } }} /> : "Action corrective à créer"}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function ActionDepuisConstat({ onCreer }: { onCreer: (responsable: string, delai: string) => Promise<void> }) {
  const [r, setR] = useState(""); const [d, setD] = useState(""); const [o, setO] = useState(false);
  if (!o) return <button data-testid="constat-creer-action" onClick={() => setO(true)} className="min-h-[36px] px-3 rounded-lg bg-[#D4AF37] text-slate-950 font-bold">Créer l'action corrective</button>;
  return (
    <span className="flex flex-wrap gap-2 items-center">
      <input aria-label="Responsable" placeholder="Responsable" value={r} onChange={e => setR(e.target.value)} className="min-h-[36px] px-2 rounded-lg border border-slate-200" />
      <input aria-label="Délai" type="date" value={d} onChange={e => setD(e.target.value)} className="min-h-[36px] px-2 rounded-lg border border-slate-200" />
      <button disabled={!r.trim() || !d} onClick={() => onCreer(r.trim(), d)} className="min-h-[36px] px-3 rounded-lg bg-slate-900 text-white font-bold disabled:opacity-50">Créer</button>
    </span>
  );
}

// ─── Journal des modifications ───────────────────────────────────────────────
const REGISTRES_JOURNAL_V2 = [
  { cle: "anomalie_edit_logs", libelle: "Anomalies" },
  { cle: "plan_action_edit_logs", libelle: "Actions correctives" },
  { cle: "document_edit_logs", libelle: "Documents ISO" },
] as const;
const LIBELLE_ACTION_JOURNAL: Record<string, string> = { CREATION: "Création", MODIFICATION: "Modification", SUPPRESSION: "Suppression" };
// Champs qui portent un nom de personne : on dit qu'ils ont changé, jamais leur valeur
const CHAMPS_NOMINATIFS = new Set(["detecteur", "nom", "prenom", "travailleur", "travailleurId", "temoins", "victime"]);
function Journal({ journalSalle }: { journalSalle: JournalSalleAudit[] }) {
  const [site, setSite] = useState<Scope>("TOUS");
  const [nb, setNb] = useState(50);
  const lignes = useMemo(() => {
    type L = { date: string; qui: string; site: string; quoi: string; detail: string; source: string; protege: boolean };
    const out: L[] = [];
    const ajouter = (logs: any[], source: string, libelle: (l: any) => string) => logs.forEach(l => out.push({
      date: l.modifiedAt || "", qui: l.modifiedBy || "—", site: l.site || "", quoi: libelle(l), source, protege: true,
      detail: (l.changes || []).slice(0, 4).map((c: any) => `${c.field} : ${String(c.oldVal ?? "").slice(0, 40) || "∅"} → ${String(c.newVal ?? "").slice(0, 40) || "∅"}`).join(" ; "),
    }));
    ajouter(db.getDialogueEditLogs(), "Dialogues de sécurité", l => l.theme || "Dialogue");
    ajouter(db.getAuditEditLogs(), "Audits internes", l => `Audit ${l.chantier || ""}`.trim());
    ajouter(db.getRisqueEditLogs(), "Registre des risques", l => l.libelle);
    ajouter(db.getObjectifEditLogs(), "Objectifs et cibles", l => l.libelle);
    ajouter(db.getChangementEditLogs(), "Planification des changements", l => l.libelle);
    ajouter(db.getFournisseurEditLogs(), "Fournisseurs", l => l.libelle);
    ajouter(db.getPermisEditLogs(), "Permis de travail", l => l.libelle);
    ajouter(db.getLoiEditLogs(), "Référentiel légal", l => l.libelle);
    ajouter(db.getParametreEditLogs(), "Paramètres et saisie terrain", l => l.libelle);
    // Journal central (version 2) : création, modification, suppression ; valeurs nominatives jamais affichées
    REGISTRES_JOURNAL_V2.forEach(r => db.getJournalRegistre(r.cle).forEach((l: any) => out.push({
      date: l.modifiedAt || "", qui: l.modifiedBy || "—", site: l.site || "", source: r.libelle, protege: true,
      quoi: `${LIBELLE_ACTION_JOURNAL[l.action] || "Modification"} · ${l.libelle || "—"}`,
      detail: (l.changes || []).slice(0, 4).map((c: any) => CHAMPS_NOMINATIFS.has(c.field) ? `${c.field} modifié`
        : `${c.field} : ${String(c.oldVal ?? "").slice(0, 40) || "∅"} → ${String(c.newVal ?? "").slice(0, 40) || "∅"}`).join(" ; ")
        + ((l.changes || []).length > 4 ? ` ; et ${(l.changes || []).length - 4} autre(s)` : ""),
    })));
    db.getEvenements().forEach((e: any) => (e.history || []).forEach((h: any) => out.push({
      date: h.timestamp || "", qui: h.userName || "—", site: e.site, quoi: `Événement du ${e.date || "?"}`, source: "Accidents (historique interne)", protege: false,
      detail: (h.changes || []).filter((c: any) => !["nom", "prenom", "temoins", "travailleursConsultesAutres"].includes(c.field)).slice(0, 4).map((c: any) => `${c.field} modifié`).join(" ; "),
    })));
    journalSalle.forEach(j => out.push({
      date: j.date, qui: `${j.par} (${j.parRole})`, site: j.siteCible || "TOUS", source: "Salle d'audit", protege: true,
      quoi: j.type === "TIRAGE" ? `Tirage : ${j.idsTires?.length ?? 0} sur ${j.population ?? 0}` : j.type === "DEMASQUAGE" ? "Nom démasqué" : "Étape du cycle",
      detail: j.type === "TIRAGE" ? `${REGISTRES.find(r => r.cle === j.registre)?.libelle || j.registre} · ${j.periodeDebut} à ${j.periodeFin}` : j.type === "DEMASQUAGE" ? `Fiche ${codeMasque(j.refId || "")}` : (j.etape ? LIBELLE_CONTEXTE[j.etape] : ""),
    }));
    return out.sort((a, b) => b.date.localeCompare(a.date));
  }, [journalSalle]);
  const liste = lignes.filter(l => site === "TOUS" || l.site === site);
  const debutV2 = REGISTRES_JOURNAL_V2.flatMap(r => db.getJournalRegistre(r.cle).map((l: any) => l.modifiedAt || "")).filter(Boolean).sort()[0];
  return (
    <div className="space-y-4" data-testid="salle-journal">
      <div className="flex flex-wrap gap-3 items-end">
        <label className={libelleChamp}>Site<select value={site} onChange={e => setSite(e.target.value as Scope)} className={champ}><option value="TOUS">Les 5 sites</option>{SITES_AUDIT.map(s => <option key={s} value={s}>{s}</option>)}</select></label>
      </div>
      <div className="rounded-2xl bg-amber-50 border border-amber-200 px-4 py-3 text-xs text-amber-950" data-testid="journal-note">
        Anomalies, actions correctives et documents ISO : journal protégé depuis la mise en ligne de la version 2 de la salle
        {debutV2 ? ` (première entrée le ${dateFr(debutV2)})` : " (aucune modification depuis)"} ; les modifications plus anciennes ne sont pas connues.
        L'historique des accidents est enregistré dans la fiche elle-même (non protégé). L'historique des rappels à l'ordre n'est pas affiché (dossiers disciplinaires).
      </div>
      <div className={`${carte} !p-0 overflow-x-auto`}>
        <table className="w-full min-w-[760px] text-sm">
          <thead><tr className="text-left text-[11px] uppercase tracking-wider text-slate-600"><th className="p-3">Date</th><th className="p-3">Qui</th><th className="p-3">Registre</th><th className="p-3">Enregistrement</th><th className="p-3">Modification</th></tr></thead>
          <tbody>
            {liste.slice(0, nb).map((l, i) => (
              <tr key={i} className="border-t border-slate-100 align-top" data-testid="journal-ligne">
                <td className="p-3 whitespace-nowrap">{dateFr(l.date)}</td><td className="p-3">{l.qui}</td>
                <td className="p-3 text-xs">{l.source}<div className={l.protege ? "text-emerald-800" : "text-amber-800"}>{l.protege ? "protégé" : "non protégé"}</div></td>
                <td className="p-3">{l.quoi}<div className="text-[11px] text-slate-600">{l.site}</div></td><td className="p-3 text-xs text-slate-700">{l.detail || "—"}</td>
              </tr>
            ))}
            {liste.length === 0 && <tr><td colSpan={5} className="p-6 text-center text-slate-600">Aucune modification enregistrée.</td></tr>}
          </tbody>
        </table>
      </div>
      {liste.length > nb && <button onClick={() => setNb(n => n + 50)} className="min-h-[44px] px-4 rounded-xl border border-slate-300 bg-white text-sm font-bold">Voir 50 de plus ({liste.length - nb} restantes)</button>}
      <p className="text-[11px] text-slate-500">Source : journaux de modification protégés par le serveur (création seule) et historique interne des accidents.</p>
    </div>
  );
}
