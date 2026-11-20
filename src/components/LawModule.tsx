import React, { useState, useEffect } from "react";
import {
  AlertTriangle, CheckCircle, MapPin, ChevronDown, Plus, FileText, Search, Trash2,
  FileDown, ShieldCheck, History, Globe, Calendar, Wind, Lightbulb, ShieldAlert,
  HelpCircle, Scale, AlertOctagon, RefreshCw, ChevronUp, X, Check, Layers
} from "lucide-react";
import { motion } from "motion/react";
import {
  Site, PlanAction, LegalReference, LawCategory, LoiEvaluation, ExigenceConformite,
  SourceExigence, LoiEditLog
} from "../types";
import { db } from "../lib/db";
import { LAWS_DATA, PERIODE_REVUE_LEGALE_MOIS } from "../constants/laws";
import { PERIODE_REVUE_EXIGENCES_MOIS, MIN_TEXTE_EXIGENCE, MIN_INTITULE_EXIGENCE, THEMES_EXIGENCES } from "../constants/exigences";
import { VLEP_DATA } from "../constants/vlep";
import { generateLegalAuditPDF } from "../lib/pdf";
import bannerExcellence from "../assets/images/Banner excellence.jpg";
import { seesAllSites, canWriteData, isSuperUser, lockedSiteOf, READ_ONLY_MESSAGE } from "../lib/permissions";
import { sanitizeInput } from "../lib/security";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

// Dates locales (jamais UTC) et recherche insensible aux accents
const localDateStr = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
const addMonthsLocal = (dateStr: string, n: number): string => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return localDateStr(new Date(y, (m || 1) - 1 + n, d || 1));
};
const normalizeSearch = (v?: string): string =>
  (v || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim();
export function LawModule() {
  const [laws] = useState<LegalReference[]>(LAWS_DATA);
  const [filter, setFilter] = useState<LawCategory | "TOUS">("TOUS");
  const [search, setSearch] = useState("");

  const currentUser = db.getCurrentUser();
  const cu: any = currentUser || {};
  const isAdmin = seesAllSites(cu);
  const lockedSite: Site | '' = lockedSiteOf(cu);
  // Un compte limité à un chantier sans chantier valide affecté n'accède à aucune donnée
  const noScope = !isAdmin && !lockedSite;
  const visibleSites: Site[] = lockedSite ? [lockedSite] : (isAdmin ? SITES : []);
  // Les exigences « Tous les chantiers » sont réservées au Superadmin
  const canCreateGlobal = isSuperUser(cu);
  const canWrite = canWriteData(cu) && !noScope;
  const [actionError, setActionError] = useState<string | null>(null);
  const reportError = (e: unknown) => {
    console.warn('[LawModule] écriture refusée ou échouée', e);
    setActionError(canWrite
      ? "L'enregistrement a échoué (erreur réseau ou droits insuffisants). Vos saisies sont conservées : réessayez."
      : READ_ONLY_MESSAGE);
  };

  const [lawTab, setLawTab] = useState<'LEGAL' | 'EXIGENCES'>('LEGAL');
  const [selectedSite, setSelectedSite] = useState<Site>(lockedSite || "SMI");
  const [evaluations, setEvaluations] = useState<LoiEvaluation[]>(() => db.getLoiEvaluations());
  const [exigences, setExigences] = useState<ExigenceConformite[]>(() => db.getExigencesConformite());
  const [exigenceSearch, setExigenceSearch] = useState('');
  const [exigenceThemeFilter, setExigenceThemeFilter] = useState<string>('TOUS');

  // Formulaire d'ajout d'exigence
  const [showAddExigence, setShowAddExigence] = useState(false);
  const [newSource, setNewSource] = useState<SourceExigence | ''>('');
  const [newDocSource, setNewDocSource] = useState('');
  const [newIntitule, setNewIntitule] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newTheme, setNewTheme] = useState<string>('');
  const [savingNew, setSavingNew] = useState(false);
  const [newResponsable, setNewResponsable] = useState('');
  const [newSeuilId, setNewSeuilId] = useState('');
  const [newSite, setNewSite] = useState<Site | 'TOUS'>(selectedSite);
  const [newFormError, setNewFormError] = useState<string | null>(null);
  const [exigenceNotice, setExigenceNotice] = useState<string | null>(null);
  const [logs, setLogs] = useState<LoiEditLog[]>(() => db.getLoiEditLogs());
  const [showJournal, setShowJournal] = useState(false);
  const [capaForm, setCapaForm] = useState<{ key: string; responsable: string; delai: string } | null>(null);
  const [capaError, setCapaError] = useState<string | null>(null);
  const [capaBusy, setCapaBusy] = useState(false);
  const [confirmRetirerId, setConfirmRetirerId] = useState<string | null>(null);

  // Formulaire d'édition par exigence
  const [draftExigApplicables, setDraftExigApplicables] = useState<Record<string, 'OUI' | 'NON' | 'A_DETERMINER'>>({});
  const [draftExigStatuts, setDraftExigStatuts] = useState<Record<string, 'CONFORME' | 'NON_CONFORME' | 'NON_EVALUE'>>({});
  const [draftExigPreuves, setDraftExigPreuves] = useState<Record<string, string>>({});
  const [exigValidationErrors, setExigValidationErrors] = useState<Record<string, string>>({});
  const [savingExigId, setSavingExigId] = useState<string | null>(null);

  // Déclaration aucune exigence
  const [showDeclarationForm, setShowDeclarationForm] = useState(false);
  const [declarationJustif, setDeclarationJustif] = useState('');
  const [declarationError, setDeclarationError] = useState<string | null>(null);
  const [savingDeclaration, setSavingDeclaration] = useState(false);

  // Synchronisation des mises à jour (locales et temps réel)
  useEffect(() => {
    const refresh = () => {
      setEvaluations(db.getLoiEvaluations());
      setExigences(db.getExigencesConformite());
      setLogs(db.getLoiEditLogs());
    };
    const off = db.onChange(refresh);
    return () => { if (typeof off === 'function') off(); };
  }, []);

  // Les brouillons sont indexés par texte seul : on les vide quand le chantier change
  useEffect(() => {
    setDraftApplicables({}); setDraftStatuts({}); setDraftPreuves({}); setValidationErrors({});
    setDraftExigApplicables({}); setDraftExigStatuts({}); setDraftExigPreuves({}); setExigValidationErrors({});
    setCapaForm(null); setCapaError(null); setConfirmRetirerId(null);
    setShowDeclarationForm(false); setDeclarationJustif(''); setDeclarationError(null);
    setActionError(null);
  }, [selectedSite]);

  // Synchroniser le site du nouveau formulaire avec selectedSite si non 'TOUS'
  useEffect(() => {
    if (!canCreateGlobal || newSite !== 'TOUS') {
      setNewSite(selectedSite);
    }
  }, [selectedSite, canCreateGlobal]);

  // Formulaire d'édition par loi
  const [draftPreuves, setDraftPreuves] = useState<Record<string, string>>({});
  const [draftApplicables, setDraftApplicables] = useState<Record<string, 'OUI' | 'NON' | 'A_DETERMINER'>>({});
  const [draftStatuts, setDraftStatuts] = useState<Record<string, 'CONFORME' | 'NON_CONFORME' | 'NON_EVALUE'>>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const [checkedPoints, setCheckedPoints] = useState<
    Record<string, Record<number, boolean>>
  >(() => {
    try {
      const saved = localStorage.getItem("excellence_laws_points");
      if (saved) {
        const parsed = JSON.parse(saved);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (e) {
      // Stockage indisponible ou contenu invalide : on repart de zéro
    }
    return {};
  });

  const getEvaluationForLaw = (lawId: string): LoiEvaluation => {
    return evaluations.find(e => e.site === selectedSite && e.lawId === lawId) || {
      id: `eval-${selectedSite}-${lawId}`,
      lawId,
      site: selectedSite,
      applicable: 'A_DETERMINER',
      statutConformite: 'NON_EVALUE',
      preuve: ''
    };
  };

  const handleApplicableChange = (lawId: string, val: 'OUI' | 'NON' | 'A_DETERMINER') => {
    setDraftApplicables(prev => ({ ...prev, [lawId]: val }));
    setValidationErrors(prev => {
      const next = { ...prev };
      delete next[lawId];
      return next;
    });
  };

  const handleStatutChange = (lawId: string, val: 'CONFORME' | 'NON_CONFORME' | 'NON_EVALUE') => {
    setDraftStatuts(prev => ({ ...prev, [lawId]: val }));
    setValidationErrors(prev => {
      const next = { ...prev };
      delete next[lawId];
      return next;
    });
  };

  const handlePreuveChange = (lawId: string, val: string) => {
    setDraftPreuves(prev => ({ ...prev, [lawId]: val }));
    if (val.trim().length >= 15) {
      setValidationErrors(prev => {
        const next = { ...prev };
        delete next[lawId];
        return next;
      });
    }
  };

  const persistLaw = async (
    law: LegalReference,
    o: { applicable: 'OUI' | 'NON' | 'A_DETERMINER'; statut: 'CONFORME' | 'NON_CONFORME' | 'NON_EVALUE'; preuve: string; planActionId?: string; forceDeterm?: boolean; forceEval?: boolean }
  ) => {
    const ev = getEvaluationForLaw(law.id);
    const today = localDateStr();
    const applicable = o.applicable;
    // La conformité ne s'évalue que pour un texte applicable
    const statut = applicable === 'OUI' ? o.statut : 'NON_EVALUE';
    const dateDetermination = (applicable === 'OUI' || applicable === 'NON')
      ? ((o.forceDeterm || applicable !== ev.applicable || !ev.dateDetermination) ? today : ev.dateDetermination)
      : undefined;
    const evaluated = statut === 'CONFORME' || statut === 'NON_CONFORME';
    const dateEvaluation = evaluated
      ? ((o.forceEval || statut !== ev.statutConformite || !ev.dateEvaluation) ? today : ev.dateEvaluation)
      : undefined;
    if (!canWrite) throw new Error(READ_ONLY_MESSAGE);
    await db.saveLoiEvaluation({
      id: ev.id,
      lawId: law.id,
      site: selectedSite,
      applicable,
      dateDetermination,
      statutConformite: statut,
      dateEvaluation,
      preuve: o.preuve.trim(),
      planActionId: o.planActionId !== undefined ? o.planActionId : ev.planActionId,
      evaluePar: evaluated ? (currentUser?.name || ev.evaluePar) : ev.evaluePar,
    }, law.title);
    setEvaluations(db.getLoiEvaluations());
    setLogs(db.getLoiEditLogs());
  };

  const handleSaveEvaluation = async (lawId: string) => {
    const law = laws.find(l => l.id === lawId);
    if (!law || !canWrite || (lockedSite && selectedSite !== lockedSite)) return;
    const ev = getEvaluationForLaw(lawId);
    const applicable = draftApplicables[lawId] !== undefined ? draftApplicables[lawId] : ev.applicable;
    const statutConformite = draftStatuts[lawId] !== undefined ? draftStatuts[lawId] : ev.statutConformite;
    const preuve = draftPreuves[lawId] !== undefined ? draftPreuves[lawId] : (ev.preuve || '');

    if (applicable === 'OUI' && statutConformite === 'CONFORME' && preuve.trim().length < 15) {
      setValidationErrors(prev => ({
        ...prev,
        [lawId]: "Preuve obligatoire (min. 15 caractères, règle de saisie de l'application) pour valider la conformité."
      }));
      return;
    }

    setSavingId(lawId);
    try {
      await persistLaw(law, { applicable, statut: statutConformite, preuve });
      setDraftApplicables(prev => { const n = { ...prev }; delete n[lawId]; return n; });
      setDraftStatuts(prev => { const n = { ...prev }; delete n[lawId]; return n; });
      setDraftPreuves(prev => { const n = { ...prev }; delete n[lawId]; return n; });
    } catch (err) {
      reportError(err);
    } finally {
      setSavingId(null);
    }
  };

  const handleCreateCAPA = async (law: LegalReference, responsable: string, delai: string): Promise<boolean> => {
    const ev = getEvaluationForLaw(law.id);
    const applicable = draftApplicables[law.id] !== undefined ? draftApplicables[law.id] : ev.applicable;
    const preuve = draftPreuves[law.id] !== undefined ? draftPreuves[law.id] : (ev.preuve || '');
    if (applicable !== 'OUI') {
      setCapaError("Le texte doit être déclaré applicable avant de créer un plan d'action.");
      return false;
    }
    const paId = crypto.randomUUID();
    const newPA: PlanAction = {
      id: paId,
      description: `Mise en conformité légale : ${law.title} (${selectedSite})`,
      responsable: responsable.trim(),
      delai,
      statut: "A FAIRE",
      originId: law.id,
      originType: "MANUEL",
      site: selectedSite,
      createdAt: new Date().toISOString()
    };
    try {
      await db.addPlanAction(newPA);
      await persistLaw(law, { applicable: 'OUI', statut: 'NON_CONFORME', preuve, planActionId: paId });
    } catch (err) { reportError(err); return false; }
    setDraftApplicables(prev => { const n = { ...prev }; delete n[law.id]; return n; });
    setDraftStatuts(prev => { const n = { ...prev }; delete n[law.id]; return n; });
    setDraftPreuves(prev => { const n = { ...prev }; delete n[law.id]; return n; });
    return true;
  };

  const isDateExpiree = (dateStr?: string, maxMois: number = 12): boolean => {
    if (!dateStr) return false;
    return addMonthsLocal(dateStr, maxMois) < localDateStr();
  };

  const handleReconfirmerApplicabiliteLoi = async (lawId: string) => {
    const law = laws.find(l => l.id === lawId);
    if (!law) return;
    const ev = getEvaluationForLaw(lawId);
    setSavingId(lawId);
    try {
      await persistLaw(law, { applicable: ev.applicable, statut: ev.statutConformite, preuve: ev.preuve || '', forceDeterm: true });
    } catch (err) {
      reportError(err);
    } finally {
      setSavingId(null);
    }
  };

  const handleReevaluerConformiteLoi = async (lawId: string) => {
    const law = laws.find(l => l.id === lawId);
    if (!law) return;
    const ev = getEvaluationForLaw(lawId);
    const preuve = (draftPreuves[lawId] !== undefined ? draftPreuves[lawId] : (ev.preuve || '')).trim();
    if (preuve.length < 15) {
      setValidationErrors(prev => ({
        ...prev,
        [lawId]: "Preuve obligatoire (min. 15 caractères) pour réévaluer la conformité."
      }));
      return;
    }
    const applicable = draftApplicables[lawId] !== undefined ? draftApplicables[lawId] : ev.applicable;
    setSavingId(lawId);
    try {
      await persistLaw(law, { applicable, statut: 'CONFORME', preuve, forceEval: true });
    } catch (err) {
      reportError(err);
    } finally {
      setSavingId(null);
    }
  };

  // Mini-formulaire inline de création de plan d'action (responsable et délai saisis par l'utilisateur)
  const renderCapaForm = (
    key: string,
    defaultResp: string,
    onCreate: (responsable: string, delai: string) => Promise<boolean>,
    btnClass: string
  ) => {
    if (!capaForm || capaForm.key !== key) {
      return (
        <button
          type="button"
          data-testid="capa-open"
          onClick={() => { setCapaForm({ key, responsable: defaultResp, delai: '' }); setCapaError(null); }}
          className={btnClass}
        >
          <AlertTriangle className="w-3.5 h-3.5" />
          <span>Créer un plan d'action</span>
        </button>
      );
    }
    const submit = async () => {
      const resp = capaForm.responsable.trim();
      if (resp.length < 2) { setCapaError("Le responsable du plan d'action est obligatoire."); return; }
      if (!capaForm.delai) { setCapaError("Le délai du plan d'action est obligatoire."); return; }
      if (capaForm.delai < localDateStr()) { setCapaError("Le délai ne peut pas être antérieur à aujourd'hui."); return; }
      setCapaBusy(true);
      try {
        const ok = await onCreate(resp, capaForm.delai);
        if (ok) { setCapaForm(null); setCapaError(null); }
      } catch (err) {
        reportError(err);
      } finally {
        setCapaBusy(false);
      }
    };
    return (
      <div className="p-3 bg-white border border-rose-200 rounded-xl space-y-2 w-full" data-testid="capa-form">
        <input
          type="text"
          data-testid="capa-responsable"
          placeholder="Responsable du plan d'action *"
          value={capaForm.responsable}
          onChange={(e) => setCapaForm({ ...capaForm, responsable: e.target.value })}
          className="w-full text-xs font-bold rounded-lg border border-slate-200 p-2 bg-white text-slate-800"
        />
        <input
          type="date"
          data-testid="capa-delai"
          min={localDateStr()}
          value={capaForm.delai}
          onChange={(e) => setCapaForm({ ...capaForm, delai: e.target.value })}
          className="w-full text-xs font-bold rounded-lg border border-slate-200 p-2 bg-white text-slate-800"
        />
        {capaError && <p className="text-[10px] text-rose-600 font-bold" data-testid="capa-error">{capaError}</p>}
        <div className="flex gap-2">
          <button type="button" data-testid="capa-submit" disabled={capaBusy} onClick={submit}
            className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 disabled:opacity-50 text-white rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer">
            {capaBusy ? 'Création...' : 'Créer'}
          </button>
          <button type="button" data-testid="capa-cancel" onClick={() => { setCapaForm(null); setCapaError(null); }}
            className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer">
            Annuler
          </button>
        </div>
      </div>
    );
  };

  // Gestion des exigences du donneur d'ordre, du site et volontaires
  const allSeuilsEnv = db.getSeuilsEnv();
  const siteSeuils = allSeuilsEnv.filter(s => s.actif && (s.site === 'TOUS' || s.site === selectedSite));
  const allPlanActions = db.getPlanActions();

  const activeExigencesSite = exigences.filter(
    e => e.kind === 'EXIGENCE' && e.actif !== false && (e.site === selectedSite || e.site === 'TOUS')
  );

  const activeDeclarations = exigences.filter(
    e => e.kind === 'DECLARATION_AUCUNE' && e.actif !== false && (e.site === selectedSite || e.site === 'TOUS')
  );
  const activeDeclaration = [...activeDeclarations].sort((a, b) => (b.dateDeclaration || '').localeCompare(a.dateDeclaration || ''))[0];

  const isDeclarationValide = Boolean(
    activeDeclaration &&
    activeDeclaration.dateDeclaration &&
    !isDateExpiree(activeDeclaration.dateDeclaration, PERIODE_REVUE_EXIGENCES_MOIS) &&
    Boolean(activeDeclaration.justification && activeDeclaration.justification.trim().length >= MIN_TEXTE_EXIGENCE)
  );

  const getDeclarationExpiration = (dateStr?: string) => {
    if (!dateStr) return '';
    return addMonthsLocal(dateStr, PERIODE_REVUE_EXIGENCES_MOIS);
  };

  const getSourceBadge = (source?: SourceExigence) => {
    switch (source) {
      case 'DONNEUR_ORDRE':
        return {
          label: "Donneur d'ordre (Managem, client...)",
          classes: "bg-blue-50 text-blue-700 border-blue-200"
        };
      case 'SITE':
        return {
          label: "Propre au site / chantier",
          classes: "bg-emerald-50 text-emerald-700 border-emerald-200"
        };
      case 'AUTORITE_CLIENT':
        return {
          label: "Autre autorité ou client",
          classes: "bg-purple-50 text-purple-700 border-purple-200"
        };
      case 'ENGAGEMENT_VOLONTAIRE':
        return {
          label: "Engagement volontaire Hydromines",
          classes: "bg-amber-50 text-amber-800 border-amber-200"
        };
      default:
        return {
          label: "Exigence",
          classes: "bg-slate-50 text-slate-700 border-slate-200"
        };
    }
  };

  const persistExigence = async (
    ex: ExigenceConformite,
    o: { applicable: 'OUI' | 'NON' | 'A_DETERMINER'; statut: 'CONFORME' | 'NON_CONFORME' | 'NON_EVALUE'; preuve: string; planActionId?: string; forceDeterm?: boolean; forceEval?: boolean }
  ) => {
    const today = localDateStr();
    const applicable = o.applicable;
    const prevApp = ex.applicable || 'A_DETERMINER';
    const prevStat = ex.statutConformite || 'NON_EVALUE';
    const statut = applicable === 'OUI' ? o.statut : 'NON_EVALUE';
    const dateDetermination = (applicable === 'OUI' || applicable === 'NON')
      ? ((o.forceDeterm || applicable !== prevApp || !ex.dateDetermination) ? today : ex.dateDetermination)
      : undefined;
    const evaluated = statut === 'CONFORME' || statut === 'NON_CONFORME';
    const dateEvaluation = evaluated
      ? ((o.forceEval || statut !== prevStat || !ex.dateEvaluation) ? today : ex.dateEvaluation)
      : undefined;
    await db.saveExigenceConformite({
      ...ex,
      applicable,
      dateDetermination,
      statutConformite: statut,
      dateEvaluation,
      preuve: o.preuve.trim(),
      planActionId: o.planActionId !== undefined ? o.planActionId : ex.planActionId,
    });
    setExigences(db.getExigencesConformite());
    setLogs(db.getLoiEditLogs());
  };

  const canEditExigence = (ex: ExigenceConformite) => canWrite && (canCreateGlobal || ex.site !== 'TOUS');

  const handleCreateCapaExigence = async (ex: ExigenceConformite, responsable: string, delai: string): Promise<boolean> => {
    if (!canEditExigence(ex)) return false;
    const applicable = draftExigApplicables[ex.id] !== undefined ? draftExigApplicables[ex.id] : (ex.applicable || 'A_DETERMINER');
    const preuve = draftExigPreuves[ex.id] !== undefined ? draftExigPreuves[ex.id] : (ex.preuve || '');
    if (applicable !== 'OUI') {
      setCapaError("L'exigence doit être déclarée applicable avant de créer un plan d'action.");
      return false;
    }
    const paId = crypto.randomUUID();
    const newPA: PlanAction = {
      id: paId,
      description: `Mise en conformité exigence : ${ex.intitule || 'Exigence'} (${ex.site === 'TOUS' ? selectedSite : ex.site})`,
      responsable: responsable.trim(),
      delai,
      statut: "A FAIRE",
      originId: ex.id,
      originType: "MANUEL",
      site: ex.site === 'TOUS' ? selectedSite : ex.site,
      createdAt: new Date().toISOString()
    };
    try {
      await db.addPlanAction(newPA);
      await persistExigence(ex, { applicable: 'OUI', statut: 'NON_CONFORME', preuve, planActionId: paId });
    } catch (err) { reportError(err); return false; }
    setDraftExigApplicables(prev => { const n = { ...prev }; delete n[ex.id]; return n; });
    setDraftExigStatuts(prev => { const n = { ...prev }; delete n[ex.id]; return n; });
    setDraftExigPreuves(prev => { const n = { ...prev }; delete n[ex.id]; return n; });
    return true;
  };

  const handleSaveExigenceEval = async (ex: ExigenceConformite) => {
    if (!canEditExigence(ex)) return;
    const applicable = draftExigApplicables[ex.id] !== undefined ? draftExigApplicables[ex.id] : (ex.applicable || 'A_DETERMINER');
    const statutConformite = draftExigStatuts[ex.id] !== undefined ? draftExigStatuts[ex.id] : (ex.statutConformite || 'NON_EVALUE');
    const preuve = draftExigPreuves[ex.id] !== undefined ? draftExigPreuves[ex.id] : (ex.preuve || '');

    if (applicable === 'OUI' && statutConformite === 'CONFORME' && preuve.trim().length < MIN_TEXTE_EXIGENCE) {
      setExigValidationErrors(prev => ({
        ...prev,
        [ex.id]: `Preuve obligatoire (min. ${MIN_TEXTE_EXIGENCE} caractères) pour valider la conformité.`
      }));
      return;
    }

    setSavingExigId(ex.id);
    try {
      await persistExigence(ex, { applicable, statut: statutConformite, preuve });
      setDraftExigApplicables(prev => { const n = { ...prev }; delete n[ex.id]; return n; });
      setDraftExigStatuts(prev => { const n = { ...prev }; delete n[ex.id]; return n; });
      setDraftExigPreuves(prev => { const n = { ...prev }; delete n[ex.id]; return n; });
    } catch (err) {
      reportError(err);
    } finally {
      setSavingExigId(null);
    }
  };

  const handleReconfirmerApplicabiliteExigence = async (ex: ExigenceConformite) => {
    if (!canEditExigence(ex)) return;
    setSavingExigId(ex.id);
    try {
      await persistExigence(ex, { applicable: ex.applicable || 'A_DETERMINER', statut: ex.statutConformite || 'NON_EVALUE', preuve: ex.preuve || '', forceDeterm: true });
    } catch (err) {
      reportError(err);
    } finally {
      setSavingExigId(null);
    }
  };

  const handleReevaluerConformiteExigence = async (ex: ExigenceConformite) => {
    if (!canEditExigence(ex)) return;
    const preuve = (draftExigPreuves[ex.id] !== undefined ? draftExigPreuves[ex.id] : (ex.preuve || '')).trim();
    if (preuve.length < MIN_TEXTE_EXIGENCE) {
      setExigValidationErrors(prev => ({
        ...prev,
        [ex.id]: `Preuve obligatoire (min. ${MIN_TEXTE_EXIGENCE} caractères) pour réévaluer la conformité.`
      }));
      return;
    }
    const applicable = draftExigApplicables[ex.id] !== undefined ? draftExigApplicables[ex.id] : (ex.applicable || 'A_DETERMINER');
    setSavingExigId(ex.id);
    try {
      await persistExigence(ex, { applicable, statut: 'CONFORME', preuve, forceEval: true });
    } catch (err) {
      reportError(err);
    } finally {
      setSavingExigId(null);
    }
  };

  const handleRetirerExigence = async (id: string) => {
    const ex = exigences.find(e => e.id === id);
    if (!ex || !canEditExigence(ex)) return;
    try {
      await db.retirerExigenceConformite(id);
    } catch (err) { reportError(err); return; }
    setConfirmRetirerId(null);
    setExigences(db.getExigencesConformite());
    setLogs(db.getLoiEditLogs());
  };

  const handleAddExigenceSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setNewFormError(null);
    if (savingNew) return;
    if (!canWrite) { setNewFormError(READ_ONLY_MESSAGE); return; }
    if (!newSource) { setNewFormError("Choisissez la source de l'exigence."); return; }
    if (!newTheme) { setNewFormError("Choisissez le thème de l'exigence."); return; }
    const cleanIntitule = sanitizeInput(newIntitule).trim();
    const cleanDescription = sanitizeInput(newDescription).trim();

    if (cleanIntitule.length < MIN_INTITULE_EXIGENCE) {
      setNewFormError(`L'intitulé doit comporter au moins ${MIN_INTITULE_EXIGENCE} caractères.`);
      return;
    }
    if (cleanDescription.length < MIN_TEXTE_EXIGENCE) {
      setNewFormError("La description ou reformulation de l'exigence est requise (min. " + MIN_TEXTE_EXIGENCE + " caractères).");
      return;
    }
    const siteCible: Site | 'TOUS' = canCreateGlobal ? newSite : selectedSite;

    const hadActiveDecl = activeExigencesSite.length === 0 && Boolean(activeDeclaration && isDeclarationValide);

    setSavingNew(true);
    try {
      await db.saveExigenceConformite({
        kind: 'EXIGENCE',
        site: siteCible,
        actif: true,
        source: newSource,
        documentSource: sanitizeInput(newDocSource).trim() || undefined,
        intitule: cleanIntitule,
        description: cleanDescription,
        theme: newTheme,
        responsable: sanitizeInput(newResponsable).trim() || undefined,
        seuilEnvId: newSeuilId ? newSeuilId : undefined,
        applicable: 'A_DETERMINER',
        statutConformite: 'NON_EVALUE'
      });
    } catch (err) {
      setNewFormError("L'enregistrement a échoué. Vos saisies sont conservées : réessayez.");
      console.warn('[LawModule] ajout exigence', err);
      setSavingNew(false);
      return;
    }
    setSavingNew(false);

    setExigences(db.getExigencesConformite());
    setLogs(db.getLoiEditLogs());

    if (hadActiveDecl) {
      setExigenceNotice("La déclaration d'absence d'exigence écrite pour ce chantier a été automatiquement clôturée par l'ajout de cette exigence.");
    }

    setNewIntitule('');
    setNewDescription('');
    setNewSource('');
    setNewTheme('');
    setNewDocSource('');
    setNewResponsable('');
    setNewSeuilId('');
    setShowAddExigence(false);
  };

  const handleSaveDeclaration = async () => {
    if (!canWrite) { setDeclarationError(READ_ONLY_MESSAGE); return; }
    if (sanitizeInput(declarationJustif).trim().length < MIN_TEXTE_EXIGENCE) {
      setDeclarationError(`La justification doit comporter au moins ${MIN_TEXTE_EXIGENCE} caractères.`);
      return;
    }
    const userName = (currentUser?.name || '').trim();
    if (!userName) {
      setDeclarationError("Utilisateur non identifié : reconnectez-vous pour signer la déclaration.");
      return;
    }
    setSavingDeclaration(true);
    try {
      await db.saveExigenceConformite({
        kind: 'DECLARATION_AUCUNE',
        site: selectedSite,
        actif: true,
        dateDeclaration: localDateStr(),
        declarePar: userName,
        justification: sanitizeInput(declarationJustif).trim()
      });
      setExigences(db.getExigencesConformite());
      setLogs(db.getLoiEditLogs());
      setShowDeclarationForm(false);
      setDeclarationJustif('');
      setDeclarationError(null);
    } catch (err) {
      reportError(err);
    } finally {
      setSavingDeclaration(false);
    }
  };

  const filteredExigences = activeExigencesSite.filter(e => {
    const matchTheme = exigenceThemeFilter === 'TOUS' || e.theme === exigenceThemeFilter;
    const query = normalizeSearch(exigenceSearch);
    if (!query) return matchTheme;
    const matchSearch =
      normalizeSearch(e.intitule).includes(query) ||
      normalizeSearch(e.documentSource).includes(query) ||
      normalizeSearch(e.description).includes(query) ||
      normalizeSearch(e.responsable).includes(query) ||
      normalizeSearch(e.theme).includes(query);
    return matchTheme && matchSearch;
  });

  const pointKey = (lawId: string) => `${selectedSite}:${lawId}`;

  const togglePoint = (lawId: string, idx: number) => {
    const k = pointKey(lawId);
    const lawPoints = { ...(checkedPoints[k] || {}) };
    lawPoints[idx] = !lawPoints[idx];
    const updated = { ...checkedPoints, [k]: lawPoints };
    setCheckedPoints(updated);
    try { localStorage.setItem("excellence_laws_points", JSON.stringify(updated)); } catch (e) { /* stockage indisponible */ }
    // Les points clés restent une aide de lecture et ne valent pas conformité (règle ISO 45001 §6.1.3/9.1.2)
  };

  const lawsCheckedCount = (lawId: string) => {
    return Object.values(checkedPoints[pointKey(lawId)] || {}).filter(Boolean).length;
  };

  const categories: (LawCategory | "TOUS")[] = [
    "TOUS",
    "Droit Minier",
    "Substances Explosives",
    "Santé et Sécurité",
    "Équipements",
    "Environnement & Eau",
    "Normes Internationales",
  ];

  const filtered = laws.filter((l) => {
    const matchesFilter = filter === "TOUS" || l.category === filter;
    const q = normalizeSearch(search);
    const matchesSearch =
      !q ||
      normalizeSearch(l.title).includes(q) ||
      normalizeSearch(l.officialName).includes(q) ||
      normalizeSearch(l.category).includes(q) ||
      l.keyPoints.some((kp) => normalizeSearch(kp).includes(q));
    return matchesFilter && matchesSearch;
  });

  // Statistiques de conformité par site : les textes non applicables sont exclus du calcul
  const currentSiteEvaluations = evaluations.filter((e) => e.site === selectedSite);
  const evOf = (lawId: string) => currentSiteEvaluations.find((e) => e.lawId === lawId);
  const applicableLaws = laws.filter((l) => evOf(l.id)?.applicable !== 'NON');
  const complianceStates: Record<string, boolean> = {};
  laws.forEach((l) => {
    const ev = evOf(l.id);
    complianceStates[l.id] = ev?.applicable === 'OUI' && ev?.statutConformite === "CONFORME";
  });
  const totalCount = applicableLaws.length;
  const compliantCount = applicableLaws.filter((l) => complianceStates[l.id]).length;
  const nonApplicableCount = laws.length - totalCount;
  const aDeterminerCount = applicableLaws.filter((l) => evOf(l.id)?.applicable !== 'OUI').length;
  const complianceScore = totalCount > 0 ? (compliantCount / totalCount) * 100 : 0;
  const gapLaws = applicableLaws.filter((l) => !complianceStates[l.id]);

  const evaluatedLawsCount = laws.filter(l => {
    const ev = evOf(l.id);
    return ev && (ev.applicable === 'OUI' || ev.applicable === 'NON');
  }).length;

  const siteLogs = logs.filter(l => l.site === selectedSite || l.site === 'TOUS');
  const allPlanActionsLaw = db.getPlanActions();

  if (noScope) {
    return (
      <div className="p-6">
        <div className="max-w-xl mx-auto bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center space-y-2" data-testid="law-no-scope">
          <p className="text-sm font-black text-amber-900 uppercase tracking-wider">Aucun chantier affecté</p>
          <p className="text-xs text-amber-800 font-semibold">Votre compte n'est rattaché à aucun chantier valide. Le Superadmin doit vous affecter un chantier dans Paramètres.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      {!canWrite && (
        <p className="text-xs font-bold text-slate-600 bg-slate-100 border border-slate-200 rounded-xl px-4 py-3" data-testid="law-readonly">{READ_ONLY_MESSAGE}</p>
      )}
      {actionError && (
        <p className="text-xs font-bold text-rose-700 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3" role="alert" data-testid="law-action-error">{actionError}</p>
      )}
      {/* 1. Header Section - Excellence Banner */}
      <div 
        className="rounded-[2.5rem] p-8 border border-[#D4AF37]/40 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden text-slate-900 transition-all duration-300"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="space-y-3 relative z-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[9px] font-black bg-slate-900/60 text-amber-200 px-3.5 py-1.5 rounded-full uppercase tracking-widest backdrop-blur-sm border border-[#D4AF37]/50">
              Standard Haute Sécurité d'Excellence
            </span>
            <span className="text-[9px] font-black bg-white/90 text-slate-900 px-3.5 py-1.5 rounded-full uppercase tracking-widest border border-[#D4AF37]/40 backdrop-blur-md shadow-sm">
              Plateforme Juridique Active
            </span>
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wider uppercase leading-none flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <Scale className="w-7 h-7" />
              </div>
              <span>Référentiel Légal & Veille</span>
            </h2>
            <p className="text-amber-100/90 font-bold max-w-3xl text-xs sm:text-sm mt-3 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              La conformité réglementaire est le socle de la culture "Zéro Accident" d'Excellence.
              Ce portail interactif synthétise la législation marocaine (Code Minier, Règlement des Mines) et vos grilles d'audit.
            </p>
          </div>
        </div>

        {/* Dynamic score card in header */}
        <div className="flex flex-col sm:flex-row items-stretch gap-4 shrink-0 relative z-10">
          <div className="p-4 bg-white/90 backdrop-blur-md rounded-2xl border border-[#D4AF37]/40 flex items-center gap-4 shadow-sm">
            <div
              className={`w-12 h-12 rounded-xl flex items-center justify-center font-black text-lg shadow-sm ${complianceScore >= 80 ? "bg-emerald-500 text-white" : "bg-amber-500 text-white"}`}
            >
              {totalCount > 0 ? `${Math.round(complianceScore)}%` : '–'}
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">
                Taux de Conformité ({selectedSite})
              </p>
              <p className="text-xs font-bold text-slate-900 mt-1">
                {compliantCount} / {totalCount} textes conformes{aDeterminerCount > 0 ? ` (dont ${aDeterminerCount} à déterminer, ISO 45001 §6.1.3)` : ''}{nonApplicableCount > 0 ? ` (${nonApplicableCount} non applicable${nonApplicableCount > 1 ? 's' : ''} exclu${nonApplicableCount > 1 ? 's' : ''})` : ''}
              </p>
            </div>
          </div>

          <button
            disabled={totalCount === 0}
            title={totalCount === 0 ? "Aucun texte applicable sur ce site" : undefined}
            onClick={() =>
              generateLegalAuditPDF(applicableLaws, complianceStates, complianceScore, false, selectedSite)
            }
            className="px-4 py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed text-white border border-[#D4AF37]/50 rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
          >
            <FileDown className="w-4 h-4 text-[#D4AF37]" />
            <span>Rapport PDF</span>
          </button>
        </div>

        {/* Bilingual Arabic Rule 4 inclusion in header */}
        <div
          className="border-t border-[#D4AF37]/30 pt-4 mt-2 flex flex-col md:flex-row items-center justify-between gap-4 relative z-10"
          dir="rtl"
        >
          <div className="text-right space-y-1">
            <p className="text-lg font-black text-white leading-tight [text-shadow:_0_2px_6px_rgba(0,0,0,0.85)]">
              المنصة القانونية والمطابقة التنظيمية - EXCELLENCE
            </p>
            <p className="text-xs font-bold text-amber-100/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              إدارة معايير السلامة المهنية، القوانين المائية والتحكم في مخاطر
              تساقط الأحجار بالوسط المنجمي
            </p>
          </div>
          <div className="text-[10px] font-mono text-amber-200/80 tracking-wider font-extrabold bg-slate-900/60 px-3 py-1 rounded-full border border-[#D4AF37]/40 backdrop-blur-sm">
            HYDROMINES — RÉFÉRENTIEL LÉGAL
          </div>
        </div>
      </div>

      {/* 2. Onglets principaux : Textes légaux & Exigences donneur d'ordre / site (ISO 14001 §6.1.3) */}
      <div className="flex flex-wrap items-center gap-3 bg-white p-3 rounded-[2rem] border border-slate-200/80 shadow-sm">
        <button
          type="button"
          onClick={() => setLawTab('LEGAL')}
          className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
            lawTab === 'LEGAL'
              ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20'
              : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
          }`}
        >
          <Scale className={`w-4 h-4 ${lawTab === 'LEGAL' ? 'text-amber-400' : 'text-slate-400'}`} />
          <span>Textes légaux</span>
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
            lawTab === 'LEGAL' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
          }`}>
            {evaluatedLawsCount} / {laws.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setLawTab('EXIGENCES')}
          className={`flex items-center gap-3 px-6 py-3 rounded-2xl font-black text-xs uppercase tracking-wider transition-all cursor-pointer ${
            lawTab === 'EXIGENCES'
              ? 'bg-slate-900 text-white shadow-md shadow-slate-900/20'
              : 'bg-slate-50 hover:bg-slate-100 text-slate-600'
          }`}
        >
          <Layers className={`w-4 h-4 ${lawTab === 'EXIGENCES' ? 'text-emerald-400' : 'text-slate-400'}`} />
          <span>Exigences du donneur d'ordre et du site</span>
          <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
            lawTab === 'EXIGENCES' ? 'bg-white/20 text-white' : 'bg-slate-200 text-slate-700'
          }`}>
            {activeExigencesSite.length}
          </span>
        </button>
      </div>

      {/* Sélecteur de Site pour l'Audit Réglementaire (ISO 45001 §6.1.3 & §9.1.2) */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-white p-5 rounded-[2rem] border border-slate-200/80 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-slate-900 text-white">
            <MapPin className="w-5 h-5 text-hydro" />
          </div>
          <div>
            <span className="text-[10px] font-black uppercase text-slate-400 tracking-wider">Site minier audité</span>
            <p className="text-sm font-black text-slate-900">Évaluation réglementaire par site (ISO 45001 §6.1.3 & §9.1.2)</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {visibleSites.map((s) => (
            <button
              key={s}
              data-testid={`law-site-${s}`}
              onClick={() => setSelectedSite(s)}
              className={`px-4 py-2 rounded-xl text-xs font-black transition-all ${
                selectedSite === s
                  ? "bg-slate-900 text-white shadow-md shadow-slate-900/20"
                  : "bg-slate-100 hover:bg-slate-200 text-slate-600"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      {/* Journal des modifications légales (ajout seul) */}
      <div className="bg-white rounded-[2rem] border border-slate-200/80 shadow-sm" data-testid="loi-journal">
        <button
          type="button"
          data-testid="loi-journal-toggle"
          onClick={() => setShowJournal(v => !v)}
          className="w-full flex items-center justify-between gap-3 px-6 py-4 cursor-pointer"
        >
          <span className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-700">
            <History className="w-4 h-4 text-slate-400" /> Journal des modifications ({siteLogs.length})
          </span>
          <ChevronDown className={`w-4 h-4 text-slate-400 transition-transform ${showJournal ? 'rotate-180' : ''}`} />
        </button>
        {showJournal && (
          <div className="px-6 pb-5 space-y-2 max-h-96 overflow-y-auto">
            {siteLogs.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Aucune modification enregistrée pour {selectedSite}.</p>
            ) : siteLogs.slice(0, 80).map(l => (
              <div key={l.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-[11px] space-y-1" data-testid="loi-journal-row">
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-slate-700">
                  <span>{l.refType === 'LOI' ? 'Texte légal' : l.refType === 'EXIGENCE' ? 'Exigence' : 'Déclaration'} · {l.libelle}</span>
                  <span className="text-slate-400 font-mono">{new Date(l.modifiedAt).toLocaleString('fr-FR')} · {l.modifiedBy || 'auteur non renseigné'}</span>
                </div>
                {(l.changes || []).map((c, i) => (
                  <p key={i} className="text-slate-600">{c.field} : {String(c.oldVal ?? '') || '—'} → {String(c.newVal ?? '') || '—'}</p>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>

      {lawTab === 'LEGAL' && (
        <>
      {/* Filter & Search */}
      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
        <div className="relative">
          <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
          <input
            type="text"
            placeholder="RECHERCHER UN TEXTE, UNE LOI (ex: BOUTEFEU, EAU, PURGE)..."
            className="w-full bg-slate-50 border-transparent rounded-[1.5rem] pl-16 pr-8 py-6 text-xs font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-hydro/20 transition-all"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {categories.map((c) => (
            <button
              key={c}
              onClick={() => setFilter(c)}
              className={`px-8 py-3.5 rounded-2xl text-[9px] font-black uppercase tracking-widest border-2 transition-all shrink-0 ${filter === c ? "bg-slate-900 border-slate-900 text-white shadow-xl scale-105" : "bg-white border-slate-50 text-slate-400 hover:border-slate-200"}`}
            >
              {c}
            </button>
          ))}
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 gap-6">
        {filtered.map((law) => (
          <motion.div
            key={law.id}
            layout
            className="p-8 bg-white border border-slate-100 rounded-[3rem] shadow-sm hover:shadow-xl transition-all relative overflow-hidden group"
          >
            <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-8">
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <span className="text-[9px] font-black bg-hydro/10 text-hydro px-4 py-1.5 rounded-full uppercase tracking-widest border border-hydro/10">
                    {law.category}
                  </span>
                  {law.referenceAConfirmer ? (
                    <span className="text-[9px] font-black bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-amber-200">
                      <AlertTriangle className="w-3.5 h-3.5 text-amber-600" /> Référence à confirmer
                    </span>
                  ) : (
                    <span className="text-[10px] font-bold text-slate-300 flex items-center gap-1">
                      <Calendar className="w-3 h-3" />{" "}
                      {law.date ? law.date.slice(0, 4) : ''}
                    </span>
                  )}
                  {(() => {
                    const ev = getEvaluationForLaw(law.id);
                    if (ev.applicable === 'NON') {
                      return (
                        <span className="text-[9px] font-black bg-slate-100 text-slate-600 px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-slate-200">
                          NON APPLICABLE
                        </span>
                      );
                    }
                    if (ev.applicable === 'A_DETERMINER') {
                      return (
                        <span className="text-[9px] font-black bg-amber-50 text-amber-700 px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-amber-200">
                          <AlertTriangle className="w-3.5 h-3.5" /> À DÉTERMINER
                        </span>
                      );
                    }
                    if (ev.statutConformite === 'CONFORME') {
                      return (
                        <span className="text-[9px] font-black bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-emerald-100 italic">
                          <ShieldCheck className="w-3.5 h-3.5" /> CONFORME
                        </span>
                      );
                    }
                    if (ev.statutConformite === 'NON_CONFORME') {
                      return (
                        <span className="text-[9px] font-black bg-rose-50 text-rose-600 px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-rose-100 italic">
                          <AlertTriangle className="w-3.5 h-3.5" /> NON CONFORME
                        </span>
                      );
                    }
                    return (
                      <span className="text-[9px] font-black bg-slate-50 text-slate-500 px-3 py-1.5 rounded-full flex items-center gap-1.5 border border-slate-200">
                        NON ÉVALUÉ
                      </span>
                    );
                  })()}
                </div>
                <div>
                  <h4 className="font-black text-slate-800 text-2xl tracking-tight leading-tight group-hover:text-hydro transition-colors italic">
                    {law.title}
                  </h4>
                  <p className="text-[11px] text-slate-400 font-bold uppercase tracking-[0.1em] mt-1">
                    {law.officialName}
                  </p>
                  {law.noteStatut && (
                    <p className="text-[11px] text-amber-700 font-bold mt-1.5 flex items-start gap-1.5" data-testid="law-note-statut">
                      <AlertTriangle className="w-3.5 h-3.5 shrink-0 mt-0.5" />
                      <span>{law.noteStatut}</span>
                    </p>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
              <div className="lg:col-span-3 space-y-4">
                <div className="bg-slate-50/50 p-6 rounded-[2rem] border border-slate-100 relative">
                  <div className="flex items-center justify-between mb-4">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] flex items-center gap-2">
                      <CheckCircle className="w-3.5 h-3.5 text-hydro" />{" "}
                      Incontournables Terrains (Audit Checklist)
                    </p>
                    <span className="text-[9px] font-tech font-bold text-slate-400 bg-slate-100 px-2.5 py-1 rounded-full uppercase tracking-widest">
                      {lawsCheckedCount(law.id)} / {law.keyPoints.length}{" "}
                      Vérifiés
                    </span>
                  </div>

                  <div className="grid grid-cols-1 gap-3">
                    {law.keyPoints.map((kp, idx) => {
                      const isPointChecked = !!(
                        checkedPoints[pointKey(law.id)] && checkedPoints[pointKey(law.id)][idx]
                      );
                      return (
                        <div
                          key={idx}
                          onClick={() => togglePoint(law.id, idx)}
                          className={`p-4 rounded-2xl border flex items-start gap-4 cursor-pointer transition-all ${isPointChecked ? "bg-hydro/5 border-hydro/20 text-slate-800" : "bg-white border-slate-100 text-slate-600 hover:border-slate-200"}`}
                        >
                          <div
                            className={`mt-0.5 w-5 h-5 rounded-md flex items-center justify-center border transition-all shrink-0 ${isPointChecked ? "bg-hydro border-hydro text-white" : "border-slate-300 bg-slate-50"}`}
                          >
                            {isPointChecked && (
                              <span className="text-[9px] font-extrabold">
                                ✔
                              </span>
                            )}
                          </div>
                          <span className="text-[12px] font-bold leading-relaxed">
                            {kp}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                  <p className="mt-4 text-[11px] text-slate-400 italic">
                    Résumé indicatif et non exhaustif : se référer au texte officiel.
                  </p>
                </div>
              </div>

              <div className="lg:col-span-2 flex flex-col justify-between gap-4">
                <div className="bg-amber-50 p-6 rounded-[2rem] border border-amber-100/50 flex-1 relative">
                  <div className="absolute top-6 right-6 opacity-10">
                    <HelpCircle className="w-12 h-12 text-amber-900" />
                  </div>
                  <p className="text-[10px] font-black text-amber-600 uppercase tracking-[0.2em] mb-4 italic font-tech">
                    Synthèse Décisionnelle
                  </p>
                  <p className="text-[13px] font-semibold text-slate-800 leading-relaxed italic relative z-10">
                    "{law.decisionSummary}"
                  </p>
                </div>

                {/* Évaluation interactive du site (ISO 45001 §6.1.3 & §9.1.2) */}
                {(() => {
                  const ev = getEvaluationForLaw(law.id);
                  const draftApp = draftApplicables[law.id];
                  const applicableVal = draftApp !== undefined ? draftApp : ev.applicable;
                  const draftStat = draftStatuts[law.id];
                  const statutRaw = draftStat !== undefined ? draftStat : ev.statutConformite;
                  const statutVal = applicableVal === 'OUI' ? statutRaw : 'NON_EVALUE';
                  const draftPrv = draftPreuves[law.id];
                  const preuveVal = draftPrv !== undefined ? draftPrv : (ev.preuve || '');
                  const isConforme = statutVal === 'CONFORME';

                  return (
                    <div className="p-5 rounded-[2rem] border bg-slate-50 border-slate-200 space-y-3.5 shadow-sm">
                      <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
                        <div className="flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-hydro" />
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-800">
                            Site : {selectedSite}
                          </span>
                        </div>
                        {ev.dateDetermination && (
                          <span className="text-[9px] font-mono font-bold text-slate-400">
                            Rév : {ev.dateDetermination}
                          </span>
                        )}
                      </div>

                      {/* Select 1 : Applicable ? */}
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <label className="block text-[9px] font-black uppercase text-slate-500 tracking-wider">
                            Applicable à nos activités ? (Clause 6.1.3)
                          </label>
                          {ev.dateDetermination && isDateExpiree(ev.dateDetermination, PERIODE_REVUE_LEGALE_MOIS) && (
                            <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                              à renouveler (revue annuelle, ISO 45001 §9.1.2)
                            </span>
                          )}
                        </div>
                        <select
                          value={applicableVal}
                          onChange={(e) => handleApplicableChange(law.id, e.target.value as any)}
                          className="w-full text-xs font-bold rounded-xl border border-slate-200 p-2.5 bg-white text-slate-800 focus:outline-none focus:border-hydro"
                        >
                          <option value="A_DETERMINER">À déterminer</option>
                          <option value="OUI">Oui (Applicable)</option>
                          <option value="NON">Non (Non applicable)</option>
                        </select>
                        {(applicableVal === 'OUI' || applicableVal === 'NON') && ev.dateDetermination && (
                          <div className="mt-1 flex items-center justify-between flex-wrap gap-1">
                            <span className="text-[9px] font-mono text-slate-400">Déterminée : {ev.dateDetermination}</span>
                            <button
                              type="button"
                              onClick={() => handleReconfirmerApplicabiliteLoi(law.id)}
                              disabled={savingId === law.id}
                              className="text-[9px] font-bold text-amber-700 hover:text-amber-800 underline flex items-center gap-1 cursor-pointer"
                              title="Mettre à jour la date de détermination à aujourd'hui"
                            >
                              <RefreshCw className="w-2.5 h-2.5" />
                              <span>Reconfirmer l'applicabilité aujourd'hui</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Select 2 : Conformité */}
                      <div>
                        <div className="flex items-center justify-between gap-1 mb-1">
                          <label className="block text-[9px] font-black uppercase text-slate-500 tracking-wider">
                            Conformité réglementaire (Clause 9.1.2)
                          </label>
                          {ev.dateEvaluation && isDateExpiree(ev.dateEvaluation, PERIODE_REVUE_LEGALE_MOIS) && (
                            <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                              à renouveler (revue annuelle, ISO 45001 §9.1.2)
                            </span>
                          )}
                        </div>
                        <select
                          value={statutVal}
                          disabled={applicableVal !== 'OUI'}
                          onChange={(e) => handleStatutChange(law.id, e.target.value as any)}
                          className={`w-full text-xs font-bold rounded-xl border p-2.5 focus:outline-none focus:border-hydro ${
                            statutVal === 'CONFORME'
                              ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                              : statutVal === 'NON_CONFORME'
                              ? 'bg-rose-50 border-rose-300 text-rose-800'
                              : 'bg-white border-slate-200 text-slate-800'
                          }`}
                        >
                          <option value="NON_EVALUE">Non évalué</option>
                          <option value="CONFORME">Conforme</option>
                          <option value="NON_CONFORME">Non conforme</option>
                        </select>
                        {applicableVal !== 'OUI' && (
                          <p className="text-[10px] text-slate-400 italic mt-1">La conformité ne s'évalue que pour un texte applicable.</p>
                        )}
                        {statutVal === 'CONFORME' && ev.dateEvaluation && (
                          <div className="mt-1 flex items-center justify-between flex-wrap gap-1">
                            <span className="text-[9px] font-mono text-slate-400">Évaluée : {ev.dateEvaluation}</span>
                            <button
                              type="button"
                              onClick={() => handleReevaluerConformiteLoi(law.id)}
                              disabled={savingId === law.id}
                              className="text-[9px] font-bold text-emerald-700 hover:text-emerald-800 underline flex items-center gap-1 cursor-pointer"
                              title="Mettre à jour la date d'évaluation à aujourd'hui avec la preuve actuelle"
                            >
                              <RefreshCw className="w-2.5 h-2.5" />
                              <span>Réévaluer la conformité aujourd'hui</span>
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Champ Preuve / commentaire */}
                      <div>
                        <div className="flex items-center justify-between mb-1">
                          <label className="block text-[9px] font-black uppercase text-slate-500 tracking-wider">
                            Preuve / Commentaire {isConforme && <span className="text-rose-600">* (min. 15 car.)</span>}
                          </label>
                          {isConforme && (
                            <span className={`text-[9px] font-bold ${preuveVal.trim().length >= 15 ? 'text-emerald-600' : 'text-rose-500'}`}>
                              {preuveVal.trim().length}/15
                            </span>
                          )}
                        </div>
                        <textarea
                          rows={2}
                          placeholder="Réf. registre, rapport d'inspection, attestation..."
                          value={preuveVal}
                          onChange={(e) => handlePreuveChange(law.id, e.target.value)}
                          className="w-full text-xs rounded-xl border border-slate-200 p-2 bg-white text-slate-800 focus:outline-none focus:border-hydro"
                        />
                        {validationErrors[law.id] && (
                          <p className="text-[10px] text-rose-600 font-bold mt-1">
                            {validationErrors[law.id]}
                          </p>
                        )}
                      </div>

                      <div className="space-y-2 pt-1">
                        <button
                          onClick={() => handleSaveEvaluation(law.id)}
                          disabled={savingId === law.id}
                          className="w-full py-2.5 px-4 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                        >
                          <CheckCircle className="w-3.5 h-3.5 text-hydro" />
                          <span>{savingId === law.id ? 'Enregistrement...' : 'Enregistrer évaluation'}</span>
                        </button>

                        {/* Pour « Non conforme », bouton « Créer une CAPA » */}
                        {statutVal === 'NON_CONFORME' && (
                          (ev.planActionId && allPlanActionsLaw.some(p => p.id === ev.planActionId)) ? (
                            <div className="p-2.5 bg-rose-50 border border-rose-200 rounded-xl flex items-center justify-between">
                              <div className="flex items-center gap-1.5">
                                <ShieldAlert className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                                <span className="text-[10px] font-bold text-rose-800 truncate">
                                  CAPA : #{ev.planActionId}
                                </span>
                              </div>
                              <span className="text-[8px] font-black uppercase text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded shrink-0">
                                Associée
                              </span>
                            </div>
                          ) : (
                            renderCapaForm(`law:${law.id}`, '', (r, d) => handleCreateCAPA(law, r, d), "w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer")
                          )
                        )}
                      </div>
                    </div>
                  );
                })()}
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* RAPPORT DES SUGGESTIONS DE MODIFICATIONS (RECOMMANDATIONS) */}
      <div className="bg-white p-8 rounded-[3rem] border-2 border-dashed border-slate-200/80 shadow-md space-y-6 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-100 pb-5">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-rose-50 text-[#E82127] rounded-2xl border border-rose-100">
              <Scale className="w-7 h-7" />
            </div>
            <div>
              <span className="text-[10px] font-black text-[#E82127] uppercase tracking-[0.2em] font-tech font-sans">
                AUDIT INTERNE DES ÉCARTS
              </span>
              <h3 className="text-2xl font-black text-slate-900 tracking-tight font-tech uppercase">
                RAPPORT DES SUGGESTIONS DE MODIFICATIONS
              </h3>
            </div>
          </div>
          <span className="text-[10px] font-black bg-slate-900 text-white px-4 py-2 rounded-xl uppercase tracking-widest font-mono">
            RECOMMANDATIONS
          </span>
        </div>

        {/* Audit Core Analysis */}
        {gapLaws.length === 0 ? (
          <div className="text-center py-10 space-y-3" data-testid="law-no-gap">
            <CheckCircle className="w-12 h-12 text-slate-400 mx-auto" />
            <h4 className="text-sm font-black uppercase text-slate-800 font-tech">
              {totalCount === 0 ? "Aucun texte applicable sur ce site" : "Aucun écart ouvert"}
            </h4>
            <p className="text-xs text-slate-500 max-w-xl mx-auto leading-relaxed font-sans">
              {totalCount === 0
                ? "Tous les textes de ce site sont marqués non applicables, ou aucun n'est encore évalué."
                : `Les ${totalCount} texte(s) applicable(s) de ${selectedSite} sont évalués conformes. Cette évaluation reste à justifier par les preuves enregistrées.`}
            </p>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-5 bg-amber-50 border border-amber-200/50 rounded-3xl flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-black uppercase text-slate-900 font-tech">
                  {gapLaws.length} texte(s) applicable(s) ou à déterminer, non encore évalué(s) conforme(s)
                </h4>
                <p className="text-xs text-slate-600 font-medium mt-1 leading-relaxed font-sans">
                  Voici l'action recommandée pour chacun.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {gapLaws.map((law) => {
                const isGap = evOf(law.id)?.applicable === 'OUI' && evOf(law.id)?.statutConformite === 'NON_CONFORME';
                const rec = isGap
                  ? "Consulter le texte officiel, confirmer l'écart avec le responsable concerné et ouvrir une action au plan d'actions (ISO 45001 §6.1.3 et §9.1.2)."
                  : "Déterminer l'applicabilité de ce texte sur le site, puis évaluer sa conformité avec une preuve.";
                const recDarija = isGap
                  ? "الرجوع إلى النص الرسمي، تأكيد الفرق مع المسؤول المعني وفتح إجراء في مخطط الإجراءات."
                  : "تحديد قابلية تطبيق هذا النص بالموقع ثم تقييم المطابقة مع إثبات.";

                return (
                  <div key={law.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-black bg-[#E82127]/10 text-[#E82127] border border-[#E82127]/20 px-2 py-0.5 rounded-md uppercase">
                        {evOf(law.id)?.applicable === 'OUI' && evOf(law.id)?.statutConformite === 'NON_CONFORME' ? 'ÉCART' : 'À ÉVALUER'} : {law.title}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400 font-bold">
                        ID: {law.id}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-[#E82127] uppercase tracking-wider font-tech">
                        ACTION RECOMMANDÉE :
                      </p>
                      <p className="text-xs font-bold text-slate-800 leading-relaxed font-sans">
                        {rec}
                      </p>
                    </div>
                    
                    {/* Arabic RTL prescriptive item */}
                    <div dir="rtl" className="bg-white p-3 rounded-xl border border-slate-200/50 space-y-1">
                      <p className="text-[9px] font-black text-rose-600 uppercase tracking-wider">توجيه المطابقة التقنية والتنظيمية:</p>
                      <p className="text-xs font-semibold text-slate-700 leading-relaxed">
                        {recDarija}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Official Access Section */}
      <div className="bg-white p-12 rounded-[3.5rem] border border-slate-100 shadow-sm space-y-8 relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="bg-slate-900 p-8 rounded-[2.5rem] shadow-xl shrink-0 rotate-3">
            <AlertOctagon className="w-12 h-12 text-hydro" />
          </div>
          <div className="space-y-4">
            <h3 className="text-2xl font-black text-slate-900 tracking-tight italic">
              Accès aux Textes Complets & Avertissement
            </h3>
            <p className="text-slate-500 font-medium leading-relaxed text-sm">
              Les fiches ci-dessus sont des{" "}
              <span className="font-bold text-slate-900 font-tech">
                synthèses opérationnelles
              </span>{" "}
              destinées à faciliter la compréhension immédiate des obligations
              sur le terrain. Elles ne remplacent en aucun cas les textes
              législatifs officiels.
              <br />
              <br />
              Pour toute application juridique, technique détaillée ou audit de
              conformité, vous{" "}
              <span className="font-bold text-slate-900 italic">
                devez impérativement vous procurer les versions PDF intégrales
              </span>{" "}
              sur les portails officiels :
            </p>
            <div className="flex flex-wrap gap-4 pt-2">
              <a
                href="http://www.sgg.gov.ma/BulletinOfficiel.aspx"
                target="_blank"
                className="flex items-center gap-2 px-5 py-3 bg-slate-50 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-900 hover:bg-hydro hover:text-white transition-all shadow-sm"
              >
                <Globe className="w-4 h-4" /> Bulletin Officiel (SGG)
              </a>
              <a
                href="https://www.mem.gov.ma/"
                target="_blank"
                className="flex items-center gap-2 px-5 py-3 bg-slate-50 rounded-xl text-[10px] font-black uppercase tracking-widest text-slate-900 hover:bg-hydro hover:text-white transition-all shadow-sm"
              >
                <Globe className="w-4 h-4" /> Ministère chargé des mines
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Moroccan VLEP Section */}
      <div className="space-y-6">
        <div className="flex items-center gap-4">
          <div className="p-3 bg-red-100 rounded-2xl">
            <Wind className="w-6 h-6 text-red-600" />
          </div>
          <div>
            <div className="flex items-center gap-2.5">
              <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic">
                Gaz surveillés et effets sur la santé
              </h3>
            </div>
            <p className="text-slate-500 font-medium text-sm">
              La valeur applicable est celle fixée par la réglementation en vigueur et par la procédure du chantier, à confirmer avec le donneur d'ordre et le médecin du travail.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {VLEP_DATA.map((v) => (
            <div
              key={v.id}
              className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
            >
              <div className="relative z-10 space-y-6">
                <div className="flex justify-between items-start">
                  <div>
                    <h4 className="text-xl font-black text-slate-900 leading-none">
                      {v.gaz}
                    </h4>
                    <p className="text-sm font-bold text-red-600 mt-1">
                      {v.formule}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {v.referenceReglementaire}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-xs font-bold text-slate-600">
                    Valeur applicable : à fixer pour chaque chantier avec le donneur d'ordre et le médecin du travail.
                  </p>
                </div>

                <div className="bg-red-50 p-6 rounded-3xl border border-red-100">
                  <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-2 flex items-center gap-2 italic">
                    <AlertTriangle className="w-3 h-3" /> Effets sur la Santé
                  </p>
                  <p className="text-sm font-medium text-slate-700 leading-relaxed">
                    {v.effetsSante}
                  </p>
                </div>
              </div>
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity pointer-events-none">
                <Wind className="w-24 h-24 text-red-900" />
              </div>
            </div>
          ))}
        </div>
      </div>
      </>
      )}

      {/* 3. Onglet : Exigences du donneur d'ordre, du site et engagements volontaires (ISO 14001 §6.1.3 & §9.1.2) */}
      {lawTab === 'EXIGENCES' && (
        <div className="space-y-6">
          {/* En-tête pédagogique ISO 14001 §6.1.3 */}
          <div className="p-6 bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-[2.5rem] border border-[#D4AF37]/40 shadow-sm relative overflow-hidden">
            <div className="relative z-10 flex items-start gap-4">
              <div className="p-3 bg-[#D4AF37]/20 border border-[#D4AF37]/40 rounded-2xl text-[#D4AF37] shrink-0 mt-1">
                <Layers className="w-6 h-6" />
              </div>
              <div className="space-y-2">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] bg-[#D4AF37]/10 px-3 py-1 rounded-full border border-[#D4AF37]/30">
                    ISO 14001 §6.1.3 & §9.1.2
                  </span>
                  <span className="text-[10px] font-black uppercase tracking-widest text-slate-300 bg-white/10 px-3 py-1 rounded-full">
                    Chantier : {selectedSite}
                  </span>
                </div>
                <h3 className="text-lg font-black text-white tracking-wide uppercase">
                  Exigences du donneur d'ordre, du site et engagements volontaires
                </h3>
                <p className="text-xs text-slate-300 leading-relaxed max-w-4xl">
                  Les obligations de conformité (ISO 14001 §6.1.3) comprennent les exigences légales <strong>et</strong> les autres exigences que l'organisme doit respecter ou choisit de respecter : cahiers des charges et règles écrites du donneur d'ordre (ex. Managem), exigences environnementales propres au site / chantier minier, autorisations des riverains ou autorités locales, et engagements volontaires d'Hydromines.
                </p>
              </div>
            </div>
            <div className="absolute -right-10 -bottom-10 w-48 h-48 bg-[#D4AF37]/10 rounded-full blur-3xl pointer-events-none" />
          </div>

          {/* Bannière de notification automatique si désactivation d'une déclaration */}
          {exigenceNotice && (
            <div className="p-4 bg-emerald-50 border border-emerald-300 rounded-2xl flex items-center justify-between gap-4 text-emerald-900 text-xs font-bold">
              <div className="flex items-center gap-2.5">
                <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
                <span>{exigenceNotice}</span>
              </div>
              <button
                type="button"
                onClick={() => setExigenceNotice(null)}
                className="p-1 hover:bg-emerald-100 rounded-lg text-emerald-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* Barre d'actions & Filtres pour Exigences */}
          <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="relative flex-1">
                <Search className="absolute left-6 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-300" />
                <input
                  type="text"
                  placeholder="RECHERCHER UNE EXIGENCE, UN DOCUMENT SOURCE, UN THÈME..."
                  className="w-full bg-slate-50 border-transparent rounded-[1.5rem] pl-16 pr-8 py-4 text-xs font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300 focus:ring-2 focus:ring-hydro/20 transition-all"
                  value={exigenceSearch}
                  onChange={(e) => setExigenceSearch(e.target.value)}
                />
              </div>
              {canWriteData(db.getCurrentUser()) && <button
                type="button"
                onClick={() => setShowAddExigence(!showAddExigence)}
                className="px-6 py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-black text-xs uppercase tracking-wider shadow-md transition-all flex items-center justify-center gap-2 shrink-0 cursor-pointer"
              >
                {showAddExigence ? (
                  <>
                    <ChevronUp className="w-4 h-4 text-hydro" />
                    <span>Fermer le formulaire</span>
                  </>
                ) : (
                  <>
                    <Plus className="w-4 h-4 text-hydro" />
                    <span>Ajouter une exigence</span>
                  </>
                )}
              </button>}
            </div>

            {/* Thèmes filter */}
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              <button
                type="button"
                onClick={() => setExigenceThemeFilter('TOUS')}
                className={`px-5 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all shrink-0 cursor-pointer ${
                  exigenceThemeFilter === 'TOUS'
                    ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                    : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                }`}
              >
                Tous les thèmes ({activeExigencesSite.length})
              </button>
              {THEMES_EXIGENCES.map(th => {
                const count = activeExigencesSite.filter(e => e.theme === th).length;
                return (
                  <button
                    key={th}
                    type="button"
                    onClick={() => setExigenceThemeFilter(th)}
                    className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all shrink-0 cursor-pointer ${
                      exigenceThemeFilter === th
                        ? 'bg-slate-900 border-slate-900 text-white shadow-sm'
                        : 'bg-white border-slate-200 text-slate-600 hover:border-slate-300'
                    }`}
                  >
                    {th} {count > 0 && `(${count})`}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Formulaire repliable : Ajouter une exigence */}
          {showAddExigence && (
            <form
              onSubmit={handleAddExigenceSubmit}
              className="bg-white p-8 rounded-[2.5rem] border-2 border-slate-900/10 shadow-lg space-y-6"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 rounded-xl bg-slate-900 text-hydro">
                    <Plus className="w-5 h-5" />
                  </div>
                  <div>
                    <h4 className="text-sm font-black text-slate-900 uppercase tracking-wider">
                      Nouvelle obligation de conformité
                    </h4>
                    <p className="text-xs text-slate-500 font-medium">
                      Périmètre ciblé : {newSite === 'TOUS' ? 'Tous les chantiers' : newSite}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setShowAddExigence(false)}
                  className="p-2 hover:bg-slate-100 rounded-xl text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {newFormError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-red-800 text-xs font-bold">
                  <AlertTriangle className="w-5 h-5 text-red-600 shrink-0" />
                  <span>{newFormError}</span>
                </div>
              )}

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Source */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    Source de l'exigence *
                  </label>
                  <select
                    value={newSource}
                    onChange={(e) => setNewSource(e.target.value as SourceExigence)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-hydro/20"
                  >
                    <option value="" disabled>— Choisir la source —</option>
                    <option value="DONNEUR_ORDRE">Donneur d'ordre (Managem, client...)</option>
                    <option value="SITE">Propre au site / chantier</option>
                    <option value="AUTORITE_CLIENT">Autre autorité ou client</option>
                    <option value="ENGAGEMENT_VOLONTAIRE">Engagement volontaire Hydromines</option>
                  </select>
                </div>

                {/* Document Source */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    Document source / Référence
                  </label>
                  <input
                    type="text"
                    placeholder="ex: Cahier des charges environnemental Lot 2"
                    value={newDocSource}
                    onChange={(e) => setNewDocSource(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-hydro/20"
                  />
                </div>

                {/* Thème */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    Thème normatif *
                  </label>
                  <select
                    value={newTheme}
                    onChange={(e) => setNewTheme(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-hydro/20"
                  >
                    <option value="" disabled>— Choisir le thème —</option>
                    {THEMES_EXIGENCES.map(th => (
                      <option key={th} value={th}>{th}</option>
                    ))}
                  </select>
                </div>

                {/* Intitulé */}
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    Intitulé de l'exigence * (min. {MIN_INTITULE_EXIGENCE} caractères)
                  </label>
                  <input
                    type="text"
                    placeholder="ex: Séparation stricte et confinement des hydrocarbures au carreau"
                    value={newIntitule}
                    onChange={(e) => setNewIntitule(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-hydro/20"
                  />
                </div>

                {/* Responsable */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    Responsable de suivi (Hydromines)
                  </label>
                  <input
                    type="text"
                    placeholder="ex: Responsable HSE Chantier"
                    value={newResponsable}
                    onChange={(e) => setNewResponsable(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-hydro/20"
                  />
                </div>

                {/* Périmètre (Site) */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    Chantier / Périmètre
                  </label>
                  {canCreateGlobal ? (
                    <select
                      value={newSite}
                      onChange={(e) => setNewSite(e.target.value as Site | 'TOUS')}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-hydro/20"
                    >
                      <option value={selectedSite}>Site actif : {selectedSite}</option>
                      <option value="TOUS">TOUS les chantiers (Applicable partout)</option>
                    </select>
                  ) : (
                    <div className="bg-slate-100 border border-slate-200 rounded-xl px-4 py-3 text-xs font-black text-slate-700">
                      {selectedSite} (Chantier assigné)
                    </div>
                  )}
                </div>

                {/* Lien vers Seuil environnemental */}
                <div className="space-y-1.5 md:col-span-2">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    Lien facultatif vers un seuil de surveillance terrain
                  </label>
                  <select
                    value={newSeuilId}
                    onChange={(e) => setNewSeuilId(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-900 focus:ring-2 focus:ring-hydro/20"
                  >
                    <option value="">Aucun seuil rattaché</option>
                    {siteSeuils.map(s => (
                      <option key={s.id} value={s.id}>
                        {s.nomParametre || s.parametre} (Seuil max : {s.seuilMax} {s.unite || ''}) — {s.site === 'TOUS' ? 'Tous sites' : s.site}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Description */}
                <div className="space-y-1.5 md:col-span-3">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                    Description / Reformulation de l'exigence *
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Détaillez ici l'exigence telle que formulée ou reformulée pour les équipes opérationnelles..."
                    value={newDescription}
                    onChange={(e) => setNewDescription(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-4 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-hydro/20"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowAddExigence(false)}
                  className="px-6 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-50 cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={savingNew}
                  className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md cursor-pointer disabled:opacity-50"
                >
                  Enregistrer l'exigence
                </button>
              </div>
            </form>
          )}

          {/* Section D : Bloc "Aucune exigence écrite pour ce chantier" si activeExigencesSite.length === 0 */}
          {activeExigencesSite.length === 0 && (
            <div className="bg-white p-8 rounded-[2.5rem] border border-slate-200/80 shadow-sm space-y-6">
              <div className="flex items-start gap-4">
                <div className="p-3 bg-slate-100 rounded-2xl text-slate-700 shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h4 className="text-base font-black text-slate-900 uppercase tracking-wider">
                    Aucune exigence écrite enregistrée pour le chantier {selectedSite}
                  </h4>
                  <p className="text-xs text-slate-600 leading-relaxed max-w-3xl">
                    Si aucune exigence écrite n'existe pour ce chantier, cette situation peut être consignée par une <strong>déclaration nominative, datée et justifiée</strong> du responsable HSE (mode de traçabilité de l'application). La norme demande à l'organisme de déterminer la fréquence d'évaluation de sa conformité (§9.1.2).
                  </p>
                </div>
              </div>

              {/* Déclaration en vigueur */}
              {activeDeclaration && isDeclarationValide && !showDeclarationForm ? (
                <div className="p-6 bg-emerald-50 border-2 border-emerald-300 rounded-[2rem] space-y-3">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2.5">
                      <ShieldCheck className="w-5 h-5 text-emerald-700 shrink-0" />
                      <span className="text-xs font-black uppercase tracking-wider text-emerald-900">
                        Déclaration formelle en vigueur (§6.1.3)
                      </span>
                    </div>
                    <span className="text-[10px] font-bold text-emerald-700 bg-white/80 px-3 py-1 rounded-full border border-emerald-200 shrink-0">
                      Valable jusqu'au {getDeclarationExpiration(activeDeclaration.dateDeclaration)}
                    </span>
                  </div>
                  <p className="text-xs text-emerald-950 font-medium italic bg-white/70 p-4 rounded-xl border border-emerald-100">
                    « {activeDeclaration.justification} »
                  </p>
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 text-[10px] text-emerald-800 font-bold">
                    <span>Déclaré le {activeDeclaration.dateDeclaration} par {activeDeclaration.declarePar || 'auteur non renseigné'}</span>
                    <button
                      type="button"
                      onClick={() => {
                        setShowDeclarationForm(true);
                        setDeclarationJustif('');
                      }}
                      className="px-4 py-2 bg-emerald-800 hover:bg-emerald-900 text-white rounded-xl font-black uppercase tracking-wider shadow-sm transition-all cursor-pointer"
                    >
                      Renouveler la déclaration
                    </button>
                  </div>
                </div>
              ) : (
                /* Formulaire de déclaration */
                <div className="p-6 bg-amber-50/70 border border-amber-200 rounded-[2rem] space-y-4">
                  <div className="flex items-center gap-2.5 text-amber-900">
                    <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0" />
                    <span className="text-xs font-black uppercase tracking-wider">
                      Déclaration requise pour valider le volet contractuel (pondération propre à la plateforme, clause 6.1.3)
                    </span>
                  </div>
                  <p className="text-xs text-amber-900/80">
                    Sans exigence enregistrée ni déclaration valide, le volet « autres exigences » du score de la clause 6.1.3 reste à 0 point dans l'application.
                  </p>

                  {declarationError && (
                    <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-700 text-xs font-bold">
                      {declarationError}
                    </div>
                  )}

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-slate-700 uppercase tracking-wider">
                      Justification formelle (min. {MIN_TEXTE_EXIGENCE} caractères) *
                    </label>
                    <textarea
                      rows={3}
                      placeholder="ex: Après revue du contrat Managem 2026 et des autorisations locales, aucune prescription environnementale écrite additionnelle aux textes légaux."
                      value={declarationJustif}
                      onChange={(e) => setDeclarationJustif(e.target.value)}
                      className="w-full bg-white border border-amber-300 rounded-xl p-4 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-hydro/20"
                    />
                    <div className="flex justify-between items-center text-[10px] text-slate-500 font-bold">
                      <span>Déclaration nominative et datée (validité dans l'application : {PERIODE_REVUE_EXIGENCES_MOIS} mois)</span>
                      <span>{declarationJustif.length} / {MIN_TEXTE_EXIGENCE} min</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <button
                      type="button"
                      onClick={handleSaveDeclaration}
                      disabled={savingDeclaration}
                      className="px-6 py-3 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all cursor-pointer"
                    >
                      {savingDeclaration ? 'Enregistrement...' : 'Enregistrer la déclaration formelle'}
                    </button>
                    {showDeclarationForm && (
                      <button
                        type="button"
                        onClick={() => setShowDeclarationForm(false)}
                        className="px-4 py-3 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
                      >
                        Annuler
                      </button>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Liste des exigences actives */}
          {activeExigencesSite.length > 0 && (
            <div className="space-y-4">
              {filteredExigences.length === 0 ? (
                <div className="p-12 bg-white rounded-[2.5rem] border border-slate-200 text-center space-y-2">
                  <p className="text-sm font-bold text-slate-600">Aucune exigence ne correspond à votre filtre de recherche.</p>
                  <button
                    type="button"
                    onClick={() => { setExigenceSearch(''); setExigenceThemeFilter('TOUS'); }}
                    className="text-xs font-black text-hydro uppercase tracking-wider hover:underline cursor-pointer"
                  >
                    Réinitialiser les filtres
                  </button>
                </div>
              ) : (
                filteredExigences.map((ex) => {
                  const srcBadge = getSourceBadge(ex.source);
                  const linkedSeuil = ex.seuilEnvId ? allSeuilsEnv.find(s => s.id === ex.seuilEnvId) : null;
                  const currentApplicable = draftExigApplicables[ex.id] !== undefined ? draftExigApplicables[ex.id] : (ex.applicable || 'A_DETERMINER');
                  const currentStatut = draftExigStatuts[ex.id] !== undefined ? draftExigStatuts[ex.id] : (ex.statutConformite || 'NON_EVALUE');
                  const currentPreuve = draftExigPreuves[ex.id] !== undefined ? draftExigPreuves[ex.id] : (ex.preuve || '');
                  const errorMsg = exigValidationErrors[ex.id];
                  const isSaving = savingExigId === ex.id;
                  const canEditEx = canEditExigence(ex);
                  const hasActivePlan = Boolean(ex.planActionId && allPlanActions.some(p => p.id === ex.planActionId && (p.statut as string) !== 'ANNULE'));

                  return (
                    <div
                      key={ex.id}
                      className="bg-white p-7 rounded-[2.5rem] border border-slate-200/80 shadow-sm hover:shadow-md transition-all space-y-5"
                    >
                      {/* Header card : Badges & Source */}
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className={`text-[9px] font-black px-3.5 py-1.5 rounded-full uppercase tracking-widest border ${srcBadge.classes}`}>
                            {srcBadge.label}
                          </span>
                          <span className="text-[9px] font-black bg-slate-900 text-white px-3 py-1.5 rounded-full uppercase tracking-wider">
                            {ex.site === 'TOUS' ? 'Tous les chantiers' : `Chantier : ${ex.site}`}
                          </span>
                          {ex.theme && (
                            <span className="text-[9px] font-black bg-slate-100 text-slate-700 px-3 py-1.5 rounded-full uppercase tracking-wider border border-slate-200">
                              {ex.theme}
                            </span>
                          )}
                          {linkedSeuil && (
                            <span className="text-[9px] font-black bg-emerald-50 text-emerald-800 px-3 py-1.5 rounded-full uppercase tracking-wider border border-emerald-200">
                              Seuil lié : {linkedSeuil.nomParametre || linkedSeuil.parametre} (Max : {linkedSeuil.seuilMax} {linkedSeuil.unite || ''})
                            </span>
                          )}
                        </div>

                        {/* Retirer bouton */}
                        {canEditEx && (confirmRetirerId === ex.id ? (
                          <div className="flex items-center gap-2" data-testid="ex-retirer-confirm-box">
                            <span className="text-[10px] font-bold text-slate-600">Retirer cette exigence du chantier ?</span>
                            <button type="button" data-testid="ex-retirer-confirm" onClick={() => handleRetirerExigence(ex.id)} className="px-3 py-1.5 bg-rose-600 hover:bg-rose-700 text-white rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer">Oui, retirer</button>
                            <button type="button" onClick={() => setConfirmRetirerId(null)} className="px-3 py-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-[10px] font-black uppercase tracking-wider cursor-pointer">Annuler</button>
                          </div>
                        ) : (
                          (canWriteData(db.getCurrentUser()) && <button
                            type="button"
                            data-testid="ex-retirer"
                            onClick={() => setConfirmRetirerId(ex.id)}
                            title="Archiver cette exigence (retirer du chantier sans suppression physique)"
                            className="px-3 py-1.5 text-[10px] font-bold text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all cursor-pointer flex items-center gap-1.5"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                            <span>Retirer</span>
                          </button>)
                        ))}
                      </div>

                      {/* Intitulé & Document */}
                      <div className="space-y-1.5">
                        <h4 className="text-base font-black text-slate-900 tracking-tight">
                          {ex.intitule}
                        </h4>
                        {ex.documentSource && (
                          <p className="text-xs font-bold text-slate-500 flex items-center gap-1.5">
                            <FileText className="w-3.5 h-3.5 text-slate-400" />
                            <span>Document d'origine : {ex.documentSource}</span>
                          </p>
                        )}
                        {ex.description && (
                          <p className="text-xs text-slate-700 font-medium leading-relaxed bg-slate-50 p-4 rounded-2xl border border-slate-100">
                            {ex.description}
                          </p>
                        )}
                        {ex.responsable && (
                          <p className="text-[10px] font-black uppercase text-slate-400 tracking-wider">
                            Suivi par : <span className="text-slate-800">{ex.responsable}</span>
                          </p>
                        )}
                      </div>

                      {!canEditEx && (
                        <p className="text-[10px] font-bold text-slate-500 bg-slate-50 border border-slate-200 rounded-xl px-3 py-2" data-testid="ex-readonly">
                          Exigence Groupe (tous les chantiers) : lecture seule, modifiable par l'administration HSE.
                        </p>
                      )}
                      {/* Formulaire inline d'évaluation */}
                      <fieldset disabled={!canEditEx} className="pt-4 border-t border-slate-100 space-y-4 min-w-0 m-0 px-0 pb-0 border-x-0 border-b-0 block">
                        {errorMsg && (
                          <div className="p-3 bg-red-50 border border-red-200 rounded-xl text-red-800 text-xs font-bold flex items-center gap-2">
                            <AlertTriangle className="w-4 h-4 text-red-600 shrink-0" />
                            <span>{errorMsg}</span>
                          </div>
                        )}

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {/* Applicabilité */}
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center flex-wrap gap-1">
                              <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                                1. Applicabilité au chantier
                              </label>
                              <div className="flex items-center gap-1.5">
                                {ex.dateDetermination && isDateExpiree(ex.dateDetermination, PERIODE_REVUE_EXIGENCES_MOIS) && (
                                  <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                                    à renouveler (revue annuelle, ISO 45001 §9.1.2)
                                  </span>
                                )}
                                {ex.dateDetermination && (
                                  <span className="text-[9px] font-bold text-slate-400">
                                    Déterminée le : {ex.dateDetermination}
                                  </span>
                                )}
                              </div>
                            </div>
                            <div className="grid grid-cols-3 gap-2">
                              {(['OUI', 'NON', 'A_DETERMINER'] as const).map(opt => (
                                <button
                                  key={opt}
                                  type="button"
                                  onClick={() => {
                                    setDraftExigApplicables(prev => ({ ...prev, [ex.id]: opt }));
                                    setExigValidationErrors(prev => { const n = { ...prev }; delete n[ex.id]; return n; });
                                  }}
                                  className={`py-2 px-2 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                                    currentApplicable === opt
                                      ? (opt === 'OUI' ? 'bg-emerald-600 text-white border-emerald-600' : opt === 'NON' ? 'bg-slate-800 text-white border-slate-800' : 'bg-amber-500 text-white border-amber-500')
                                      : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                  }`}
                                >
                                  {opt === 'A_DETERMINER' ? 'À déterminer' : opt}
                                </button>
                              ))}
                            </div>
                            {(currentApplicable === 'OUI' || currentApplicable === 'NON') && ex.dateDetermination && (
                              <div className="flex justify-end">
                                <button
                                  type="button"
                                  onClick={() => handleReconfirmerApplicabiliteExigence(ex)}
                                  disabled={savingExigId === ex.id}
                                  className="text-[9px] font-bold text-amber-700 hover:text-amber-800 underline flex items-center gap-1 cursor-pointer"
                                  title="Mettre à jour la date de détermination à aujourd'hui"
                                >
                                  <RefreshCw className="w-2.5 h-2.5" />
                                  <span>Reconfirmer l'applicabilité aujourd'hui</span>
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Conformité si OUI */}
                          {currentApplicable === 'OUI' ? (
                            <div className="space-y-1.5">
                              <div className="flex justify-between items-center flex-wrap gap-1">
                                <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                                  2. Statut de conformité (§9.1.2)
                                </label>
                                <div className="flex items-center gap-1.5">
                                  {ex.dateEvaluation && isDateExpiree(ex.dateEvaluation, PERIODE_REVUE_EXIGENCES_MOIS) && (
                                    <span className="text-[8px] font-black uppercase px-2 py-0.5 rounded bg-amber-100 text-amber-800 border border-amber-300">
                                      à renouveler (revue annuelle, ISO 45001 §9.1.2)
                                    </span>
                                  )}
                                  {ex.dateEvaluation && (
                                    <span className="text-[9px] font-bold text-slate-400">
                                      Évalué le : {ex.dateEvaluation}
                                    </span>
                                  )}
                                </div>
                              </div>
                              <div className="grid grid-cols-3 gap-2">
                                {(['CONFORME', 'NON_CONFORME', 'NON_EVALUE'] as const).map(opt => (
                                  <button
                                    key={opt}
                                    type="button"
                                    onClick={() => {
                                      setDraftExigStatuts(prev => ({ ...prev, [ex.id]: opt }));
                                      setExigValidationErrors(prev => { const n = { ...prev }; delete n[ex.id]; return n; });
                                    }}
                                    className={`py-2 px-2 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer ${
                                      currentStatut === opt
                                        ? (opt === 'CONFORME' ? 'bg-emerald-600 text-white border-emerald-600' : opt === 'NON_CONFORME' ? 'bg-red-600 text-white border-red-600' : 'bg-slate-700 text-white border-slate-700')
                                        : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                    }`}
                                  >
                                    {opt === 'NON_EVALUE' ? 'Non évalué' : opt === 'NON_CONFORME' ? 'Non conforme' : 'Conforme'}
                                  </button>
                                ))}
                              </div>
                              {currentStatut === 'CONFORME' && ex.dateEvaluation && (
                                <div className="flex justify-end">
                                  <button
                                    type="button"
                                    onClick={() => handleReevaluerConformiteExigence(ex)}
                                    disabled={savingExigId === ex.id}
                                    className="text-[9px] font-bold text-emerald-700 hover:text-emerald-800 underline flex items-center gap-1 cursor-pointer"
                                    title="Mettre à jour la date d'évaluation à aujourd'hui avec la preuve actuelle"
                                  >
                                    <RefreshCw className="w-2.5 h-2.5" />
                                    <span>Réévaluer la conformité aujourd'hui</span>
                                  </button>
                                </div>
                              )}
                            </div>
                          ) : (
                            <div className="flex items-center text-xs font-bold text-slate-400 italic">
                              {currentApplicable === 'NON' ? 'Exigence non applicable sur ce chantier.' : 'Détermination de l\'applicabilité requise.'}
                            </div>
                          )}
                        </div>

                        {/* Preuve de conformité si OUI */}
                        {currentApplicable === 'OUI' && (
                          <div className="space-y-1.5">
                            <div className="flex justify-between items-center">
                              <label className="text-[10px] font-black uppercase text-slate-500 tracking-wider">
                                Preuve / Justification {currentStatut === 'CONFORME' ? `(obligatoire ≥ ${MIN_TEXTE_EXIGENCE} car.)` : '(recommandé)'}
                              </label>
                              <span className="text-[9px] font-bold text-slate-400">
                                {currentPreuve.length} car.
                              </span>
                            </div>
                            <textarea
                              rows={2}
                              placeholder="Référence de document, PV de contrôle, certificat de conformité, bordereau..."
                              value={currentPreuve}
                              onChange={(e) => {
                                const val = e.target.value;
                                setDraftExigPreuves(prev => ({ ...prev, [ex.id]: val }));
                                if (val.trim().length >= MIN_TEXTE_EXIGENCE) {
                                  setExigValidationErrors(prev => { const n = { ...prev }; delete n[ex.id]; return n; });
                                }
                              }}
                              className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-900 focus:ring-2 focus:ring-hydro/20"
                            />
                            {errorMsg && (
                              <p className="text-[10px] text-rose-600 font-bold mt-1">
                                {errorMsg}
                              </p>
                            )}
                          </div>
                        )}

                        {/* Boutons d'action : Enregistrer + Plan d'action */}
                        <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                          <div className="flex items-center gap-2">
                            {currentStatut === 'NON_CONFORME' && (
                              hasActivePlan ? (
                                <span className="text-[10px] font-black bg-blue-50 text-blue-800 px-3 py-1.5 rounded-xl border border-blue-200 flex items-center gap-1.5">
                                  <CheckCircle className="w-3.5 h-3.5 text-blue-600" />
                                  <span>Plan d'action actif ({ex.planActionId})</span>
                                </span>
                              ) : (
                                renderCapaForm(`ex:${ex.id}`, ex.responsable || '', (r, d) => handleCreateCapaExigence(ex, r, d), "px-4 py-2 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider shadow-sm transition-all cursor-pointer flex items-center gap-1.5")
                              )
                            )}
                          </div>

                          {canWriteData(db.getCurrentUser()) && <button
                            type="button"
                            onClick={() => handleSaveExigenceEval(ex)}
                            disabled={isSaving}
                            className="px-6 py-2.5 bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center gap-2"
                          >
                            <Check className="w-4 h-4 text-hydro" />
                            <span>{isSaving ? 'Enregistrement...' : 'Enregistrer'}</span>
                          </button>}
                        </div>
                      </fieldset>
                    </div>
                  );
                })
              )}
            </div>
          )}
        </div>
      )}

      {/* Expert Advice Section */}
      <div className="bg-amber-900 p-12 rounded-[3.5rem] text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-hydro rounded-2xl">
                <Lightbulb className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-black tracking-tighter uppercase italic">
                Conseil d'Expert : Préparer une visite de contrôle
              </h3>
            </div>
            <div className="space-y-4 text-amber-100 font-medium leading-relaxed">
              <p>
                Lors d'une visite des agents commissionnés de l'administration chargée des mines (loi 33-13, art. 94 à 96),
                l'animateur HSE doit avoir les documents suivants prêts et
                classés :
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  "Le Règlement général sur l'exploitation des mines (arrêté viziriel de 1938) à jour",
                  "Le registre du personnel habilité (Artificiers, Conducteurs)",
                  "Les rapports de VGP récents des treuils et compresseurs",
                  "Le plan d'aérage avec mesures de gaz hebdomadaires",
                  "Le registre des tirs et de consommation d'explosifs",
                  "Les procès-verbaux et comptes rendus des réunions du CSH",
                ].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-sm">
                    <CheckCircle className="w-4 h-4 text-hydro mt-1 shrink-0" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
          <div className="shrink-0">
            <div className="w-32 h-32 rounded-full border-4 border-white/10 flex items-center justify-center bg-white/5 backdrop-blur-xl">
              <span className="text-4xl font-black text-hydro">!</span>
            </div>
          </div>
        </div>
        <div className="absolute top-0 right-0 w-96 h-96 bg-hydro/10 blur-[150px] -mr-48 -mt-48 rounded-full" />
      </div>
    </div>
  );
}

