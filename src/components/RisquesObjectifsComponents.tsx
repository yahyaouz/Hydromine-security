import React, { useState, useEffect, useRef, cloneElement, useCallback } from "react";
import {
  Shield, Home, BookOpen, AlertTriangle, Slash, BarChart2, BarChart3, CheckCircle, RefreshCcw, User,
  MapPin, Clock, ChevronRight, ChevronLeft, ChevronDown, PlusCircle, Edit2, UserPlus, FolderTree,
  Move, TrendingDown, TrendingUp, Triangle, Users, Settings, Plus, Sparkles, FileText, Filter,
  Search, Trash2, ChartArea, FileDown, ClipboardCheck, Activity, Newspaper, ShieldCheck, BrainCircuit,
  Award, Camera, Timer, History, Edit, Lock, Globe, Calendar, Zap, Wind, Flame, Lightbulb,
  ArrowLeft, ArrowRight, ShieldAlert, Book, HelpCircle, Scale, ExternalLink, AlertOctagon, Mic,
  MessageSquare, Square, Play, Pause, Circle, RotateCcw, Cpu, XCircle, Bell, TriangleAlert,
  Moon, Sun, Trophy, Sliders, PanelLeftOpen, PanelLeftClose, LogOut, Send, Eye, Megaphone,
  Info, Mail, Monitor, Smartphone, Wifi, WifiOff, RefreshCw, FolderOpen, Paperclip, ChevronUp,
  Upload, X, Target, Check, Layers, Truck, Star, CheckSquare
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  Site, AuditSection, Sensibilisation, Evenement, Avertissement, StatsHeures, Travailleur, Audit,
  PlanAction, UserProfile, Anomaly, EmergencyAlert, Take5, VehicleCheck, EnvMonitoring, LockedMonth,
  LegalReference, LawCategory, SafetyFlash, SafetyToolTemplate, EnrichedSafetyTheme, SafetyQuizQuestion,
  Witness, RisqueRegistre, ObjectifCible, ChangementSME, Fournisseur, NiveauProbabilite, NiveauGravite, VLEP, SiteConfig,
  ChecklistItemConfig, AuditPointage, PointageExplanation, PlannedDay, DialogueEditLog, HierarchyCategory,
  MessageOfficiel, MessageReponse, IsoNorme, IsoScoreStatus, IsoClauseScore, IsoScoreResult, HseWeeklyReport,
  IsoObligation, ObligationFrequence, ObligationStatut, ObligationEcheance, DocumentIso, DocCategorie,
  DocStatut, RevueDirection, DecisionRevueDirection, EvenementLog
} from "../types";
import { db, SecurityThreat, BannedUser } from "../lib/db";
import { sanitizeInput, detectThreat, validateImageFile, buildThreatReport } from "../lib/security";
import { auth, db as firestore, storage } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { doc, onSnapshot, collection } from "firebase/firestore";
import { PDFDownloadLink } from "./PDFDownloadLink";
import { ISO_DETAILS } from "../constants/isoData";
import { ISO_CLAUSES_MAP, getIsoScoreStatus, getIsoScoreColor, getIsoScoreLabel } from "../constants/isoMapping";
import { DOCUMENTS_OBLIGATOIRES, getDocumentsManquants, DocumentTemplate, calculerDateRevision } from "../constants/documentsObligatoires";
import { LAWS_DATA } from "../constants/laws";
import { VLEP_DATA } from "../constants/vlep";
import { SAFETY_FLASHES, SAFETY_TOOLS, ENRICHED_THEMES } from "../constants/safetyCulture";
import {
  generateSensibilisationPDF,
  generateEvenementPDF,
  generateSafetyHighlightsPDF,
  generateAuditPDF,
  generateAnomalyPDF,
  generateDailyAnomalyPDF,
  generateMonthlyHSEReport,
  generateLegalAuditPDF,
  generateIsoAuditPdf,
} from "../lib/pdf";
import { Pagination } from "./CommonUI";
import bannerExcellence from "../assets/images/Banner excellence.jpg";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
const THEMES = [
  "Gestion des parois et purge (Puits/Galeries)",
  "Risques Gaz : CO, NO2 et méthane au fond",
  "Ventilation : Circuit d'air et barrages",
  "Manipulation des explosifs et tirs de mine",
  "Consignation et Lock-Out électrique",
  "Circulation des engins en rampe et galeries",
  "Soutènement : Boulonnage, Grillage et Gunitage",
  "Incendie au fond : Utilisation des auto-sauveteurs",
  "Stabilité des haldes et versements",
  "Travail en hauteur sur échelles et plateformes",
  "Manutention manuelle et ergonomie en milieu exigu",
  "Risques liés aux convoyeurs et points rentrants",
  "Signalisation et communication au fond (Radio/Codes)",
  "Lutte contre la poussière : Abattage et Arrosage",
  "Premiers secours en milieu souterrain",
  "Gestion des effluents et huiles usagées",
  "Vérification des engins avant poste (Prise en main)",
  "Consignes en cas de perte de visibilité (Fumée/Poussière)",
  "Sécurité du personnel en zone de tir",
  "Gestion des déchets et propreté des galeries",
];

export function RegistreRisquesModule() {
  const [filterSite, setFilterSite] = useState<Site | 'TOUS'>('TOUS');
  const [filterType, setFilterType] = useState<'TOUS' | 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE'>('TOUS');
  const [risques, setRisques] = useState<RisqueRegistre[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRisque, setEditingRisque] = useState<RisqueRegistre | null>(null);

  // Form states
  const [formSite, setFormSite] = useState<Site>('SMI');
  const [formTypeRisque, setFormTypeRisque] = useState<'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE'>('SECURITE');
  const [formCategorie, setFormCategorie] = useState<string>('Soutènement / Purge');
  const [formActivite, setFormActivite] = useState<string>('');
  const [formDanger, setFormDanger] = useState<string>('');
  const [formConsequence, setFormConsequence] = useState<string>('');
  const [formProbaInit, setFormProbaInit] = useState<NiveauProbabilite>(3);
  const [formGravInit, setFormGravInit] = useState<NiveauGravite>(3);
  const [formMesuresText, setFormMesuresText] = useState<string>('');
  const [formPlanActionId, setFormPlanActionId] = useState<string>('');
  const [formProbaRes, setFormProbaRes] = useState<NiveauProbabilite>(2);
  const [formGravRes, setFormGravRes] = useState<NiveauGravite>(2);
  const [formResponsable, setFormResponsable] = useState<string>('');
  const [formDateEval, setFormDateEval] = useState<string>(new Date().toISOString().slice(0, 10));
  const [formDateRevision, setFormDateRevision] = useState<string>(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [formStatut, setFormStatut] = useState<'ACTIF' | 'MAITRISE' | 'OBSOLETE'>('ACTIF');
  const [formDocumentDir, setFormDocumentDir] = useState<string>('');
  const [formNatureRisqueOpp, setFormNatureRisqueOpp] = useState<'RISQUE' | 'OPPORTUNITE'>('RISQUE');
  const [formClauseOrigine, setFormClauseOrigine] = useState<'4.1' | '4.2' | '6.1.2' | '6.1.3' | ''>('');
  const [formSourceReference, setFormSourceReference] = useState<string>('');

  const currentUser = db.getCurrentUser();
  const isAdmin = !!(currentUser && (currentUser.role === 'ADMIN_HSE' || (currentUser as any).actualRole === 'SUPER_ADMIN' || (currentUser as any).actualRole === 'ADMIN' || (currentUser as any).role === 'SUPER_ADMIN'));

  const loadData = useCallback(() => {
    setLoading(true);
    let data = db.getRegistreRisques(filterSite === 'TOUS' ? undefined : filterSite);
    if (filterType !== 'TOUS') {
      data = data.filter(r => (r.typeRisque || 'SECURITE') === filterType);
    }
    data.sort((a, b) => (b.criticiteResiduelle ?? (b.probabiliteResiduelle * b.graviteResiduelle)) - (a.criticiteResiduelle ?? (a.probabiliteResiduelle * a.graviteResiduelle)));
    setRisques(data);
    setLoading(false);
  }, [filterSite, filterType]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const allCapas = db.getPlanActions();

  const resetForm = () => {
    setEditingRisque(null);
    setFormSite(filterSite === 'TOUS' ? 'SMI' : filterSite);
    setFormTypeRisque(filterType !== 'TOUS' ? filterType : 'SECURITE');
    setFormCategorie('Soutènement / Purge');
    setFormActivite('');
    setFormDanger('');
    setFormConsequence('');
    setFormProbaInit(3);
    setFormGravInit(3);
    setFormMesuresText('');
    setFormPlanActionId('');
    setFormProbaRes(2);
    setFormGravRes(2);
    setFormResponsable(currentUser?.name || 'Agent HSE');
    setFormDateEval(new Date().toISOString().slice(0, 10));
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    setFormDateRevision(d.toISOString().slice(0, 10));
    setFormStatut('ACTIF');
    setFormDocumentDir('');
    setFormNatureRisqueOpp('RISQUE');
    setFormClauseOrigine('');
    setFormSourceReference('');
  };

  const handleOpenNew = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (r: RisqueRegistre) => {
    setEditingRisque(r);
    setFormSite(r.site);
    setFormTypeRisque(r.typeRisque || 'SECURITE');
    setFormCategorie(r.categorie || 'Soutènement / Purge');
    setFormActivite(r.activiteConcernee || '');
    setFormDanger(r.dangerIdentifie || '');
    setFormConsequence(r.consequencePotentielle || '');
    setFormProbaInit(r.probabiliteInitiale || 3);
    setFormGravInit(r.graviteInitiale || 3);
    setFormMesuresText(Array.isArray(r.mesuresMaitrise) ? r.mesuresMaitrise.join('\n') : (r.mesuresMaitrise || ''));
    setFormPlanActionId(r.planActionId || '');
    setFormProbaRes(r.probabiliteResiduelle || 2);
    setFormGravRes(r.graviteResiduelle || 2);
    setFormResponsable(r.responsable || '');
    setFormDateEval(r.dateEvaluation || new Date().toISOString().slice(0, 10));
    setFormDateRevision(r.dateProchaineRevision || '');
    setFormStatut(r.statut || 'ACTIF');
    setFormDocumentDir(r.documentDirLie || '');
    setFormNatureRisqueOpp(r.natureRisqueOpportunite || 'RISQUE');
    setFormClauseOrigine(r.sourceTracable?.clauseOrigine || '');
    setFormSourceReference(r.sourceTracable?.reference || '');
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!window.confirm("Êtes-vous sûr de vouloir supprimer ce risque du registre ?")) return;
    await db.deleteRisqueRegistre(id);
    loadData();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const mesuresArray = formMesuresText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const isEnv = formTypeRisque === 'ENVIRONNEMENT';
    const isQualite = formTypeRisque === 'QUALITE';
    const hasSource = isEnv && formClauseOrigine && formSourceReference.trim();

    const payload: any = {
      site: formSite,
      typeRisque: formTypeRisque,
      categorie: formCategorie,
      activiteConcernee: formActivite,
      dangerIdentifie: formDanger,
      consequencePotentielle: formConsequence,
      probabiliteInitiale: Number(formProbaInit) as NiveauProbabilite,
      graviteInitiale: Number(formGravInit) as NiveauGravite,
      mesuresMaitrise: mesuresArray,
      planActionId: formPlanActionId || undefined,
      probabiliteResiduelle: Number(formProbaRes) as NiveauProbabilite,
      graviteResiduelle: Number(formGravRes) as NiveauGravite,
      responsable: formResponsable,
      dateEvaluation: formDateEval,
      dateProchaineRevision: formDateRevision,
      statut: formStatut,
      documentDirLie: formDocumentDir || undefined,
      natureRisqueOpportunite: (isEnv || isQualite) ? formNatureRisqueOpp : undefined,
      sourceTracable: hasSource ? {
        clauseOrigine: formClauseOrigine as '4.1' | '4.2' | '6.1.2' | '6.1.3',
        reference: formSourceReference.trim()
      } : undefined
    };

    if (editingRisque) {
      await db.updateRisqueRegistre(editingRisque.id, payload);
    } else {
      await db.createRisqueRegistre(payload);
    }
    setIsModalOpen(false);
    loadData();
  };

  const liveCritInit = Number(formProbaInit) * Number(formGravInit);
  const liveCritRes = Number(formProbaRes) * Number(formGravRes);

  const labelsContextuels = {
    danger: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Aspect environnemental *'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Opportunité qualité identifiée *' : 'Risque qualité / Dysfonctionnement potentiel *')
        : 'Danger identifié *',
    dangerPlaceholder: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Ex: Rejets d\'effluents acides, consommation d\'eau souterraine, poussières...'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Automatisation de la saisie des rapports, fidélisation client...' : 'Ex: Retard d\'expédition du concentré, non-conformité teneur minerai...')
        : 'Ex: Chutes de pierres / Gaz toxiques CO-NO2...',
    consequence: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Impact environnemental potentiel *'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Bénéfice attendu (satisfaction / efficience) *' : 'Impact sur la satisfaction client / non-conformité *')
        : 'Conséquence potentielle *',
    consequencePlaceholder: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Ex: Pollution de la nappe phréatique, dépassement des VLE, plainte riverains...'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Gain de 2h/jour par agent, zéro réclamation sur les livraisons...' : 'Ex: Refus de lot par le client, pénalités contractuelles, perte d\'agrément...')
        : 'Ex: Écrasement, traumatisme, intoxication...',
    titreEvaluation: formTypeRisque === 'ENVIRONNEMENT'
      ? '1. Évaluation Initiale de la Significativité (Sans Mesures)'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? '1. Évaluation du Potentiel de l\'Opportunité' : '1. Évaluation Initiale du Risque Qualité (Sans Mesures)')
        : '1. Évaluation Initiale du Risque (Sans Mesures)',
    mesures: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Mesures de maîtrise opérationnelle environnementale (une par ligne)'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Actions pour exploiter l\'opportunité (une par ligne)' : 'Dispositions préventives et contrôles qualité (une par ligne)')
        : 'Mesures de maîtrise appliquées (une par ligne)',
    mesuresPlaceholder: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Ex: Bassin de décantation étanche\nContrôle hebdomadaire du pH\nArrosage régulier des pistes'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Déploiement de la tablette de saisie terrain\nFormation des opérateurs de quart\nRevue mensuelle du tableau de bord' : 'Ex: Étalonnage mensuel du spectromètre\nDouble contrôle avant expédition\nCheck-list libération de lot')
        : 'Ex: Port du casque avec jugulaire\nContrôle obligatoire à la barre à purger\nPose de boulons d\'ancrage'
  };

  const getCriticiteBadge = (crit: number) => {
    if (crit >= 9) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-400 border border-rose-500/40">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          CRITIQUE ({crit})
        </span>
      );
    }
    if (crit >= 5) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-400 border border-amber-500/40">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          MOYEN ({crit})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
        <span className="w-2 h-2 rounded-full bg-emerald-500" />
        FAIBLE ({crit})
      </span>
    );
  };

  const getTypeRisqueBadge = (type?: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE') => {
    const t = type || 'SECURITE';
    if (t === 'ENVIRONNEMENT') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
          ENVIRONNEMENT (14001)
        </span>
      );
    }
    if (t === 'QUALITE') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
          QUALITÉ (9001)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40">
        SÉCURITÉ (45001)
      </span>
    );
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  return (
    <div className="space-y-6 pb-12 text-slate-100">
      {/* HEADER BANNER */}
      <div className="p-6 sm:p-8 rounded-[2.5rem] bg-gradient-to-r from-slate-900 via-slate-900 to-rose-950/40 border border-rose-500/30 shadow-2xl relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full bg-rose-500/20 text-rose-400 border border-rose-500/30 text-[10px] font-black uppercase tracking-widest">
              ISO 45001 (6.1.2) · ISO 14001 (6.1.2) · ISO 9001 (6.1)
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-white flex items-center gap-3">
            <ShieldAlert className="w-8 h-8 text-rose-500" />
            REGISTRE DES RISQUES & ASPECTS QHSE
          </h1>
          <p className="text-slate-400 text-xs sm:text-sm max-w-2xl">
            Identification des dangers, évaluation des risques et aspects environnementaux/qualité, et suivi des mesures de maîtrise par chantier minier.
          </p>
        </div>

        <button
          onClick={handleOpenNew}
          className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-rose-900/30 transition-all cursor-pointer self-start md:self-auto shrink-0"
        >
          <Plus className="w-4 h-4" />
          Nouveau Risque Identifié
        </button>
      </div>

      {/* FILTRES ET STATISTIQUES RAPIDES */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900/80 p-4 rounded-2xl border border-slate-800">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-rose-400" />
            <span className="text-xs font-bold uppercase text-slate-400">Site :</span>
            <select
              value={filterSite}
              onChange={(e) => setFilterSite(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-rose-500"
            >
              <option value="TOUS">Tous les sites</option>
              <option value="SMI">SMI</option>
              <option value="OUMEJRANE">Oumejrane</option>
              <option value="KOUDIA">Koudia</option>
              <option value="OUANSIMI">Ouansimi</option>
              <option value="BOU-AZZER">Bou-Azzer</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase text-slate-400">Type :</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-1.5 text-xs text-white font-semibold focus:outline-none focus:border-rose-500"
            >
              <option value="TOUS">Tous types (QHSE)</option>
              <option value="SECURITE">Sécurité (ISO 45001)</option>
              <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
              <option value="QUALITE">Qualité (ISO 9001)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-slate-950 border border-slate-800">
            <span className="text-slate-400">Total :</span>
            <strong className="text-white font-mono">{risques.length}</strong>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1 rounded-xl bg-rose-950/40 border border-rose-800/50">
            <span className="text-rose-400">Critiques (≥ 9) :</span>
            <strong className="text-rose-300 font-mono">
              {risques.filter(r => (r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle)) >= 9).length}
            </strong>
          </div>
        </div>
      </div>

      {/* TABLEAU DES RISQUES */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 bg-slate-900/40 rounded-3xl border border-slate-800 animate-pulse">
          Chargement du registre des risques...
        </div>
      ) : risques.length === 0 ? (
        <div className="p-12 text-center bg-slate-900/40 rounded-3xl border border-slate-800 space-y-3">
          <ShieldAlert className="w-12 h-12 text-slate-600 mx-auto" />
          <p className="text-slate-400 text-sm font-semibold">Aucun risque enregistré pour ce filtre.</p>
          <button
            onClick={handleOpenNew}
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-bold hover:bg-rose-500 transition-all cursor-pointer inline-flex items-center gap-1.5"
          >
            <Plus className="w-3.5 h-3.5" />
            Ajouter un premier risque
          </button>
        </div>
      ) : (
        <div className="bg-slate-900/80 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-950 text-slate-400 font-bold uppercase tracking-wider text-[10px] border-b border-slate-800">
                <tr>
                  <th className="p-4">Site, Type & Catégorie</th>
                  <th className="p-4">Danger & Activité</th>
                  <th className="p-4 text-center">Criticité Initiale</th>
                  <th className="p-4">Mesures de Maîtrise</th>
                  <th className="p-4 text-center">Criticité Résiduelle</th>
                  <th className="p-4">Responsable & Échéance</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {risques.map((r) => {
                  const critInit = r.criticiteInitiale ?? (r.probabiliteInitiale * r.graviteInitiale);
                  const critRes = r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle);
                  const isRetard = r.dateProchaineRevision && r.dateProchaineRevision < todayStr;
                  const capa = r.planActionId ? allCapas.find(p => p.id === r.planActionId) : null;

                  return (
                    <tr key={r.id} className="hover:bg-slate-800/40 transition-colors">
                      <td className="p-4 space-y-1 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-800 text-[#D4AF37] font-black uppercase text-[10px]">
                            {r.site}
                          </span>
                          {getTypeRisqueBadge(r.typeRisque)}
                          {r.natureRisqueOpportunite === 'OPPORTUNITE' && (
                            <span className="inline-block px-2 py-0.5 rounded bg-cyan-500/20 text-cyan-300 border border-cyan-500/40 font-bold uppercase text-[10px]">
                              OPPORTUNITÉ
                            </span>
                          )}
                        </div>
                        <p className="font-bold text-white block">{r.categorie}</p>
                        {r.documentDirLie && (
                          <p className="text-[10px] text-slate-400 italic">DIR: {r.documentDirLie}</p>
                        )}
                      </td>

                      <td className="p-4 space-y-1 align-top max-w-xs">
                        <p className="font-bold text-rose-300 text-sm">{r.dangerIdentifie}</p>
                        <p className="text-slate-400 text-[11px]"><strong className="text-slate-300">Activité :</strong> {r.activiteConcernee}</p>
                        <p className="text-slate-500 text-[10px]"><strong className="text-slate-400">Conséquence :</strong> {r.consequencePotentielle}</p>
                      </td>

                      <td className="p-4 text-center align-top whitespace-nowrap">
                        <div className="space-y-1">
                          <span className="text-slate-400 font-mono text-[11px]">{r.probabiliteInitiale} × {r.graviteInitiale} =</span>
                          <div>{getCriticiteBadge(critInit)}</div>
                        </div>
                      </td>

                      <td className="p-4 align-top max-w-xs space-y-2">
                        {Array.isArray(r.mesuresMaitrise) && r.mesuresMaitrise.length > 0 ? (
                          <ul className="list-disc list-inside space-y-0.5 text-slate-300 text-[11px]">
                            {r.mesuresMaitrise.map((m, idx) => (
                              <li key={idx} className="truncate">{m}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-slate-500 italic">Aucune mesure spécifiée</span>
                        )}

                        {capa && (
                          <div className="p-2 rounded-xl bg-amber-950/30 border border-amber-800/40 text-[10px] space-y-0.5">
                            <span className="text-amber-400 font-bold block">CAPA Lié :</span>
                            <p className="text-slate-300 truncate">{capa.description}</p>
                          </div>
                        )}
                      </td>

                      <td className="p-4 text-center align-top whitespace-nowrap">
                        <div className="space-y-1">
                          <span className="text-slate-400 font-mono text-[11px]">{r.probabiliteResiduelle} × {r.graviteResiduelle} =</span>
                          <div>{getCriticiteBadge(critRes)}</div>
                        </div>
                      </td>

                      <td className="p-4 align-top space-y-1 whitespace-nowrap">
                        <p className="text-white font-semibold">{r.responsable}</p>
                        <p className="text-slate-400 text-[10px]">Évalué le: {r.dateEvaluation}</p>
                        <p className={`text-[10px] font-bold ${isRetard ? 'text-rose-400' : 'text-emerald-400'}`}>
                          Révision: {r.dateProchaineRevision} {isRetard && '(EN RETARD)'}
                        </p>
                      </td>

                      <td className="p-4 text-center align-top whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(r)}
                            className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                            title="Éditer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => handleDelete(r.id)}
                              className="p-1.5 rounded-lg bg-rose-950/40 hover:bg-rose-900/60 text-rose-400 border border-rose-800/50 cursor-pointer"
                              title="Supprimer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* MODAL FORMULAIRE NOUVEAU / ÉDITION RISQUE */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl text-white overflow-hidden my-auto">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-6 h-6 text-rose-500" />
                <div>
                  <h3 className="text-base font-black uppercase tracking-wider text-rose-400">
                    {editingRisque ? 'Éditer le Risque / Aspect QHSE' : 'Identifier un Nouveau Risque / Aspect (ISO 45001 / 14001 / 9001)'}
                  </h3>
                  <p className="text-xs text-slate-400">Évaluation matricielle des risques et opportunités HydroMines</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
              {/* Ligne 1: Site, Type de Risque & Catégorie */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Site *</label>
                  <select
                    value={formSite}
                    onChange={(e) => setFormSite(e.target.value as Site)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="SMI">SMI</option>
                    <option value="OUMEJRANE">Oumejrane</option>
                    <option value="KOUDIA">Koudia</option>
                    <option value="OUANSIMI">Ouansimi</option>
                    <option value="BOU-AZZER">Bou-Azzer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Type de risque *</label>
                  <select
                    value={formTypeRisque}
                    onChange={(e) => setFormTypeRisque(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="SECURITE">Sécurité (ISO 45001)</option>
                    <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
                    <option value="QUALITE">Qualité (ISO 9001)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Catégorie de risque *</label>
                  <input
                    type="text"
                    required
                    value={formCategorie}
                    onChange={(e) => setFormCategorie(e.target.value)}
                    placeholder="Ex: Soutènement / Purge, Rejets hydriques, Contrôle qualité..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              {/* SECTION ENVIRONNEMENT ISO 14001:2026 (Clause 6.1.4 - Risques & Opportunités) */}
              {formTypeRisque === 'ENVIRONNEMENT' && (
                <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-emerald-400 uppercase tracking-wider text-[11px] block">
                        Exigence ISO 14001:2026 — Clause 6.1.4 (Risques & Opportunités)
                      </span>
                      <p className="text-[11px] text-slate-400">
                        Identification de la nature et traçabilité documentée vers la source d&apos;origine
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Nature</label>
                      <select
                        value={formNatureRisqueOpp}
                        onChange={(e) => setFormNatureRisqueOpp(e.target.value as 'RISQUE' | 'OPPORTUNITE')}
                        className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-400"
                      >
                        <option value="RISQUE">Risque</option>
                        <option value="OPPORTUNITE">Opportunité</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Clause d&apos;origine</label>
                      <select
                        value={formClauseOrigine}
                        onChange={(e) => setFormClauseOrigine(e.target.value as any)}
                        className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-400"
                      >
                        <option value="">-- Non spécifiée (Optionnel) --</option>
                        <option value="4.1">4.1 Contexte</option>
                        <option value="4.2">4.2 Parties intéressées</option>
                        <option value="6.1.2">6.1.2 Aspects environnementaux</option>
                        <option value="6.1.3">6.1.3 Obligations de conformité</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Référence</label>
                      <input
                        type="text"
                        value={formSourceReference}
                        onChange={(e) => setFormSourceReference(e.target.value)}
                        placeholder="Description libre de la source précise..."
                        className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-400 placeholder:text-slate-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION QUALITÉ ISO 9001:2026 (Clauses 6.1.2 Risques & 6.1.3 Opportunités) */}
              {formTypeRisque === 'QUALITE' && (
                <div className="p-4 bg-indigo-950/20 border border-indigo-500/30 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-indigo-400 uppercase tracking-wider text-[11px] block">
                        Exigence ISO 9001:2026 — Clauses 6.1.2 (Risques) & 6.1.3 (Opportunités)
                      </span>
                      <p className="text-[11px] text-slate-400">
                        Distinction formelle entre risques (menaces sur la conformité/satisfaction) et opportunités (Opportunity-Based Thinking)
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Nature de l&apos;élément</label>
                      <select
                        value={formNatureRisqueOpp}
                        onChange={(e) => setFormNatureRisqueOpp(e.target.value as 'RISQUE' | 'OPPORTUNITE')}
                        className="w-full bg-slate-900 border border-indigo-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-400"
                      >
                        <option value="RISQUE">Risque qualité (Clause 6.1.2)</option>
                        <option value="OPPORTUNITE">Opportunité qualité (Clause 6.1.3)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Impact attendu</label>
                      <input
                        type="text"
                        value={formSourceReference}
                        onChange={(e) => setFormSourceReference(e.target.value)}
                        placeholder="Ex: Gain d'efficacité processus, fidélisation client, économie..."
                        className="w-full bg-slate-900 border border-indigo-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-400 placeholder:text-slate-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Ligne 2: Activité, Danger, Conséquence */}
              <div className="space-y-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Activité ou poste concerné *</label>
                  <input
                    type="text"
                    required
                    value={formActivite}
                    onChange={(e) => setFormActivite(e.target.value)}
                    placeholder="Ex: Purge manuelle au front de taille / Forage des trous de mine..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">{labelsContextuels.danger}</label>
                    <input
                      type="text"
                      required
                      value={formDanger}
                      onChange={(e) => setFormDanger(e.target.value)}
                      placeholder={labelsContextuels.dangerPlaceholder}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">{labelsContextuels.consequence}</label>
                    <input
                      type="text"
                      required
                      value={formConsequence}
                      onChange={(e) => setFormConsequence(e.target.value)}
                      placeholder={labelsContextuels.consequencePlaceholder}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION: ÉVALUATION INITIALE */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-400 uppercase tracking-wider">{labelsContextuels.titreEvaluation}</span>
                  <div>{getCriticiteBadge(liveCritInit)}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Probabilité Initiale (1-4) *</label>
                    <select
                      value={formProbaInit}
                      onChange={(e) => setFormProbaInit(Number(e.target.value) as NiveauProbabilite)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                    >
                      <option value={1}>1 - Rare / Improbable</option>
                      <option value={2}>2 - Possible (Occasionnel)</option>
                      <option value={3}>3 - Probable (Fréquent)</option>
                      <option value={4}>4 - Quasi certain (Permanent)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Gravité Initiale (1-4) *</label>
                    <select
                      value={formGravInit}
                      onChange={(e) => setFormGravInit(Number(e.target.value) as NiveauGravite)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                    >
                      <option value={1}>1 - Mineure (Soins bénins)</option>
                      <option value={2}>2 - Modérée (Arrêt de travail)</option>
                      <option value={3}>3 - Sérieuse (Incapacité permanente)</option>
                      <option value={4}>4 - Catastrophique (Décès/Accident majeur)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Ligne: Mesures de maîtrise & CAPA */}
              <div className="space-y-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">{labelsContextuels.mesures}</label>
                  <textarea
                    rows={3}
                    value={formMesuresText}
                    onChange={(e) => setFormMesuresText(e.target.value)}
                    placeholder={labelsContextuels.mesuresPlaceholder}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Plan d'action CAPA lié (Optionnel)</label>
                    <select
                      value={formPlanActionId}
                      onChange={(e) => setFormPlanActionId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    >
                      <option value="">Aucun plan d'action lié</option>
                      {allCapas.filter(capa => capa.site === formSite).map((capa) => (
                        <option key={capa.id} value={capa.id}>
                          [{capa.site}] {capa.description.slice(0, 45)}...
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Document DIR lié (Optionnel)</label>
                    <input
                      type="text"
                      value={formDocumentDir}
                      onChange={(e) => setFormDocumentDir(e.target.value)}
                      placeholder="Ex: DIR-SMI-004 / Consignes de Sécurité Purge"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION: ÉVALUATION RÉSIDUELLE */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-400 uppercase tracking-wider">2. Évaluation Résiduelle (Après Mesures)</span>
                  <div>{getCriticiteBadge(liveCritRes)}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Probabilité Résiduelle (1-4) *</label>
                    <select
                      value={formProbaRes}
                      onChange={(e) => setFormProbaRes(Number(e.target.value) as NiveauProbabilite)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                    >
                      <option value={1}>1 - Rare / Improbable</option>
                      <option value={2}>2 - Possible (Occasionnel)</option>
                      <option value={3}>3 - Probable (Fréquent)</option>
                      <option value={4}>4 - Quasi certain (Permanent)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Gravité Résiduelle (1-4) *</label>
                    <select
                      value={formGravRes}
                      onChange={(e) => setFormGravRes(Number(e.target.value) as NiveauGravite)}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                    >
                      <option value={1}>1 - Mineure (Soins bénins)</option>
                      <option value={2}>2 - Modérée (Arrêt de travail)</option>
                      <option value={3}>3 - Sérieuse (Incapacité permanente)</option>
                      <option value={4}>4 - Catastrophique (Décès/Accident majeur)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Ligne finale: Responsable & Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Responsable *</label>
                  <input
                    type="text"
                    required
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date Évaluation *</label>
                  <input
                    type="date"
                    required
                    value={formDateEval}
                    onChange={(e) => setFormDateEval(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date Prochaine Révision *</label>
                  <input
                    type="date"
                    required
                    value={formDateRevision}
                    onChange={(e) => setFormDateRevision(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              {/* FOOTER ACTION BUTTONS */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer hover:bg-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-rose-950 cursor-pointer"
                >
                  {editingRisque ? 'Enregistrer les modifications' : 'Enregistrer dans le Registre'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// MODULE: OBJECTIFS & CIBLES (ISO 45001 / 14001 / 9001 - CLAUSE 6.2)
// ==========================================
const CLAUSES_PAR_NORME: Record<'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE', Array<{ value: string; label: string }>> = {
  SECURITE: [
    { value: '6.2', label: '6.2 — Objectifs SST et planification' },
    { value: '5.4', label: '5.4 — Consultation et participation des travailleurs' },
    { value: '6.1.2', label: '6.1.2 — Identification des dangers et évaluation des risques SST' },
    { value: '7.2', label: '7.2 — Compétences' },
    { value: '7.3', label: '7.3 — Sensibilisation' },
    { value: '8.1.2', label: '8.1.2 — Élimination des dangers et réduction des risques' },
    { value: '8.2', label: '8.2 — Préparation et réponse aux situations d\'urgence' },
    { value: '9.1.1', label: '9.1.1 — Surveillance, mesure, analyse et évaluation de la performance SST' },
    { value: '10.2', label: '10.2 — Événements indésirables, non-conformités et actions correctives' },
    { value: 'AUTRE', label: 'Autre clause ISO 45001' }
  ],
  ENVIRONNEMENT: [
    { value: '6.2', label: '6.2 — Objectifs environnementaux et planification' },
    { value: '6.1.2', label: '6.1.2 — Aspects environnementaux significatifs' },
    { value: '6.1.3', label: '6.1.3 — Obligations de conformité' },
    { value: '7.2', label: '7.2 — Compétences' },
    { value: '7.3', label: '7.3 — Sensibilisation environnementale' },
    { value: '8.1', label: '8.1 — Maîtrise opérationnelle environnementale' },
    { value: '8.2', label: '8.2 — Préparation et réponse aux urgences environnementales' },
    { value: '9.1.2', label: '9.1.2 — Évaluation de la conformité' },
    { value: '10.2', label: '10.2 — Non-conformité et actions correctives' },
    { value: 'AUTRE', label: 'Autre clause ISO 14001' }
  ],
  QUALITE: [
    { value: '6.2', label: '6.2 — Objectifs qualité et planification' },
    { value: '6.1.2', label: '6.1.2 — Actions face aux risques qualité' },
    { value: '6.1.3', label: '6.1.3 — Actions face aux opportunités qualité' },
    { value: '7.1.5', label: '7.1.5 — Ressources pour la surveillance et la mesure (étalonnage)' },
    { value: '7.2', label: '7.2 — Compétences' },
    { value: '7.3', label: '7.3 — Sensibilisation (culture qualité)' },
    { value: '8.2', label: '8.2 — Exigences relatives aux produits et services' },
    { value: '8.4', label: '8.4 — Maîtrise des prestataires externes / achats' },
    { value: '8.5.1', label: '8.5.1 — Maîtrise de la production et de la prestation' },
    { value: '8.6', label: '8.6 — Libération des produits et services' },
    { value: '8.7', label: '8.7 — Maîtrise des éléments de sortie non conformes' },
    { value: '9.1.2', label: '9.1.2 — Satisfaction du client' },
    { value: '10.2', label: '10.2 — Non-conformité et actions correctives' },
    { value: 'AUTRE', label: 'Autre clause ISO 9001' }
  ]
};

export function ObjectifsCiblesModule() {
  const [filterSite, setFilterSite] = useState<string>('TOUS');
  const [filterType, setFilterType] = useState<'TOUS' | 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE'>('TOUS');
  const [objectifs, setObjectifs] = useState<ObjectifCible[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingObjectif, setEditingObjectif] = useState<ObjectifCible | null>(null);

  // Quick progress update modal
  const [quickTarget, setQuickTarget] = useState<ObjectifCible | null>(null);
  const [quickValeur, setQuickValeur] = useState<number>(0);
  const [quickStatut, setQuickStatut] = useState<'EN_COURS' | 'ATTEINT' | 'NON_ATTEINT' | 'ABANDONNE'>('EN_COURS');

  // Form states
  const [formSite, setFormSite] = useState<Site>('SMI');
  const [formTypeRisque, setFormTypeRisque] = useState<'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE'>('SECURITE');
  const [formIntitule, setFormIntitule] = useState('');
  const [formClauseLiee, setFormClauseLiee] = useState('6.2');
  const [formIndicateur, setFormIndicateur] = useState('');
  const [formValeurCible, setFormValeurCible] = useState<number>(100);
  const [formUniteCible, setFormUniteCible] = useState('%');
  const [formValeurActuelle, setFormValeurActuelle] = useState<number>(0);
  const [formDateDebut, setFormDateDebut] = useState('');
  const [formDateEcheance, setFormDateEcheance] = useState('');
  const [formPlanActionIds, setFormPlanActionIds] = useState<string[]>([]);
  const [formResponsable, setFormResponsable] = useState('');
  const [formStatut, setFormStatut] = useState<'EN_COURS' | 'ATTEINT' | 'NON_ATTEINT' | 'ABANDONNE'>('EN_COURS');

  const loadData = useCallback(() => {
    let data = db.getObjectifsCibles(filterSite === 'TOUS' ? undefined : (filterSite as Site));
    if (filterType !== 'TOUS') {
      data = data.filter(o => (o.typeRisque || 'SECURITE') === filterType);
    }
    setObjectifs(data);
  }, [filterSite, filterType]);

  useEffect(() => {
    loadData();
    const handleDbChange = () => loadData();
    window.addEventListener('db-change', handleDbChange);
    return () => window.removeEventListener('db-change', handleDbChange);
  }, [loadData]);

  const allCapas = db.getPlanActions();
  const currentUser = db.getCurrentUser();

  const handleOpenCreate = () => {
    setEditingObjectif(null);
    const initialSite: Site = filterSite === 'TOUS' ? (currentUser?.site !== 'TOUS' ? (currentUser?.site as Site) || 'SMI' : 'SMI') : (filterSite as Site);
    const initialType = filterType !== 'TOUS' ? filterType : 'SECURITE';
    setFormSite(initialSite);
    setFormTypeRisque(initialType);
    setFormIntitule('');
    setFormClauseLiee(CLAUSES_PAR_NORME[initialType][0].value);
    setFormIndicateur('');
    setFormValeurCible(100);
    setFormUniteCible('%');
    setFormValeurActuelle(0);
    setFormDateDebut(new Date().toISOString().slice(0, 10));
    const endOfYear = new Date();
    endOfYear.setMonth(11, 31);
    setFormDateEcheance(endOfYear.toISOString().slice(0, 10));
    setFormPlanActionIds([]);
    setFormResponsable(currentUser?.name || 'Responsable HSE');
    setFormStatut('EN_COURS');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (obj: ObjectifCible) => {
    setEditingObjectif(obj);
    setFormSite(obj.site === 'TOUS' ? 'SMI' : obj.site);
    setFormTypeRisque(obj.typeRisque || 'SECURITE');
    setFormIntitule(obj.intitule);
    setFormClauseLiee(obj.clauseLiee || '6.2');
    setFormIndicateur(obj.indicateur);
    setFormValeurCible(obj.valeurCible);
    setFormUniteCible(obj.uniteCible);
    setFormValeurActuelle(obj.valeurActuelle);
    setFormDateDebut(obj.dateDebut);
    setFormDateEcheance(obj.dateEcheance);
    setFormPlanActionIds(obj.planActionIds || []);
    setFormResponsable(obj.responsable);
    setFormStatut(obj.statut);
    setIsModalOpen(true);
  };

  const handleOpenQuickUpdate = (obj: ObjectifCible) => {
    setQuickTarget(obj);
    setQuickValeur(obj.valeurActuelle);
    setQuickStatut(obj.statut);
  };

  const handleQuickSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTarget) return;
    await db.updateObjectifCible(quickTarget.id, {
      valeurActuelle: Number(quickValeur),
      statut: quickStatut
    });
    setQuickTarget(null);
    loadData();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formIntitule.trim()) return;

    if (editingObjectif) {
      await db.updateObjectifCible(editingObjectif.id, {
        site: formSite,
        typeRisque: formTypeRisque,
        intitule: formIntitule.trim(),
        clauseLiee: formClauseLiee.trim(),
        indicateur: formIndicateur.trim(),
        valeurCible: Number(formValeurCible),
        uniteCible: formUniteCible.trim(),
        valeurActuelle: Number(formValeurActuelle),
        dateDebut: formDateDebut,
        dateEcheance: formDateEcheance,
        planActionIds: formPlanActionIds,
        responsable: formResponsable.trim(),
        statut: formStatut
      });
    } else {
      await db.createObjectifCible({
        site: formSite,
        typeRisque: formTypeRisque,
        intitule: formIntitule.trim(),
        clauseLiee: formClauseLiee.trim(),
        indicateur: formIndicateur.trim(),
        valeurCible: Number(formValeurCible),
        uniteCible: formUniteCible.trim(),
        valeurActuelle: Number(formValeurActuelle),
        dateDebut: formDateDebut,
        dateEcheance: formDateEcheance,
        planActionIds: formPlanActionIds,
        responsable: formResponsable.trim(),
        statut: formStatut
      });
    }
    setIsModalOpen(false);
    loadData();
  };

  const handleDelete = async (id: string) => {
    if (window.confirm("Êtes-vous sûr de vouloir supprimer cet objectif SSE ?")) {
      await db.deleteObjectifCible(id);
      loadData();
    }
  };

  const getStatusBadge = (statut: ObjectifCible['statut']) => {
    switch (statut) {
      case 'EN_COURS':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">EN COURS</span>;
      case 'ATTEINT':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">ATTEINT</span>;
      case 'NON_ATTEINT':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">NON ATTEINT</span>;
      case 'ABANDONNE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-700/50 text-slate-400 border border-slate-600">ABANDONNÉ</span>;
    }
  };

  const getTypeRisqueBadge = (type?: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE') => {
    const t = type || 'SECURITE';
    if (t === 'ENVIRONNEMENT') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
          ENVIRONNEMENT (14001)
        </span>
      );
    }
    if (t === 'QUALITE') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
          QUALITÉ (9001)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40">
        SÉCURITÉ (45001)
      </span>
    );
  };

  const calculateProgress = (actuelle: number, cible: number) => {
    if (cible === 0) return 0;
    const p = Math.round((actuelle / cible) * 100);
    return Math.max(0, Math.min(100, p));
  };

  // KPIs
  const totalObj = objectifs.length;
  const enCoursObj = objectifs.filter(o => o.statut === 'EN_COURS').length;
  const atteintsObj = objectifs.filter(o => o.statut === 'ATTEINT').length;
  
  const todayStr = new Date().toISOString().slice(0, 10);
  const threeMonthsAgo = new Date();
  threeMonthsAgo.setMonth(threeMonthsAgo.getMonth() - 3);
  const threeMonthsAgoStr = threeMonthsAgo.toISOString().slice(0, 10);
  
  const enRetardMaj = objectifs.filter(o => {
    if (o.statut !== 'EN_COURS') return false;
    const dateRef = (o.dateDerniereMaj || o.createdAt || '').slice(0, 10);
    return !dateRef || dateRef < threeMonthsAgoStr;
  }).length;

  return (
    <div className="space-y-6">
      {/* HEADER SECTION */}
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800 p-6 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-3">
            <div className="p-2.5 rounded-xl bg-sky-500/20 border border-sky-500/30 text-sky-400">
              <Target className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-black text-white tracking-wide">Objectifs & Cibles QHSE</h1>
              <p className="text-xs text-slate-400">ISO 45001 / ISO 14001 / ISO 9001 Clause 6.2 — Planification des actions pour atteindre les objectifs QHSE</p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <select
            value={filterSite}
            onChange={(e) => setFilterSite(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 font-semibold focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value="TOUS">Tous les chantiers</option>
            <option value="SMI">SMI</option>
            <option value="OUMEJRANE">Oumejrane</option>
            <option value="KOUDIA">Koudia</option>
            <option value="OUANSIMI">Ouansimi</option>
            <option value="BOU-AZZER">Bou-Azzer</option>
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-sm text-slate-200 font-semibold focus:outline-none focus:border-sky-500 cursor-pointer"
          >
            <option value="TOUS">Tous types (QHSE)</option>
            <option value="SECURITE">Sécurité (ISO 45001)</option>
            <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
            <option value="QUALITE">Qualité (ISO 9001)</option>
          </select>

          <button
            onClick={handleOpenCreate}
            className="flex items-center space-x-2 bg-sky-600 hover:bg-sky-500 text-white px-4 py-2 rounded-xl font-bold text-sm shadow-lg shadow-sky-950 transition cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvel Objectif QHSE</span>
          </button>
        </div>
      </div>

      {/* STATS OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-4">
          <div className="text-xs text-slate-400 font-bold uppercase tracking-wider">Total Objectifs</div>
          <div className="text-2xl font-black text-white mt-1">{totalObj}</div>
        </div>
        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-4">
          <div className="text-xs text-sky-400 font-bold uppercase tracking-wider">En Cours</div>
          <div className="text-2xl font-black text-sky-400 mt-1">{enCoursObj}</div>
        </div>
        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-4">
          <div className="text-xs text-emerald-400 font-bold uppercase tracking-wider">Atteints</div>
          <div className="text-2xl font-black text-emerald-400 mt-1">{atteintsObj}</div>
        </div>
        <div className="bg-slate-900/60 rounded-2xl border border-slate-800 p-4">
          <div className="text-xs text-amber-400 font-bold uppercase tracking-wider">Suivi Inactif (&gt;3 mois)</div>
          <div className="text-2xl font-black text-amber-400 mt-1">{enRetardMaj}</div>
        </div>
      </div>

      {/* MAIN LIST / CARDS */}
      <div className="bg-slate-900/60 backdrop-blur-md rounded-2xl border border-slate-800 overflow-hidden shadow-xl">
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
          <h2 className="font-bold text-white text-sm uppercase tracking-wider">Liste des Objectifs & Progression</h2>
          <span className="text-xs text-slate-400">{objectifs.length} objectif(s) affiché(s)</span>
        </div>

        {objectifs.length === 0 ? (
          <div className="p-12 text-center text-slate-400">
            <Target className="w-12 h-12 mx-auto mb-3 text-slate-600 opacity-60" />
            <p className="text-base font-semibold text-slate-300">Aucun objectif QHSE enregistré pour ce filtre.</p>
            <p className="text-xs text-slate-500 mt-1">Cliquez sur &quot;Nouvel Objectif QHSE&quot; pour définir une cible mesurable.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-800/60">
            {objectifs.map((obj) => {
              const progress = calculateProgress(obj.valeurActuelle, obj.valeurCible);
              const isOverdue = obj.statut === 'EN_COURS' && obj.dateEcheance < todayStr;
              const isLaggingMaj = obj.statut === 'EN_COURS' && (!obj.dateDerniereMaj || obj.dateDerniereMaj < threeMonthsAgoStr);

              return (
                <div key={obj.id} className="p-5 hover:bg-slate-800/30 transition">
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg text-xs font-black bg-slate-800 text-slate-200 border border-slate-700">
                          {obj.site}
                        </span>
                        {getTypeRisqueBadge(obj.typeRisque)}
                        <span className="text-xs font-semibold text-sky-400 bg-sky-500/10 px-2 py-0.5 rounded">
                          Clause {obj.clauseLiee || '6.2'}
                        </span>
                        {getStatusBadge(obj.statut)}
                        {isOverdue && (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">
                            Échéance dépassée
                          </span>
                        )}
                        {isLaggingMaj && (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">
                            Non révisé &gt; 3 mois
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-white">{obj.intitule}</h3>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-slate-400">
                        <div>
                          <span className="text-slate-500">Indicateur:</span> <span className="text-slate-200 font-semibold">{obj.indicateur}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Responsable:</span> <span className="text-slate-200 font-semibold">{obj.responsable}</span>
                        </div>
                        <div>
                          <span className="text-slate-500">Échéance:</span> <span className="text-slate-200 font-semibold">{obj.dateEcheance}</span>
                        </div>
                      </div>

                      {/* CAPA liés */}
                      {obj.planActionIds && obj.planActionIds.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-xs text-slate-500 font-semibold">Plans d&apos;actions liés:</span>
                          {obj.planActionIds.map(capaId => {
                            const found = allCapas.find(c => c.id === capaId);
                            return (
                              <span key={capaId} className="px-2 py-0.5 rounded text-xs bg-slate-800 text-slate-300 border border-slate-700">
                                {found ? `[${found.site}] ${found.description.slice(0, 30)}...` : capaId}
                              </span>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {/* PROGRESS BAR & ACTIONS */}
                    <div className="w-full lg:w-72 flex flex-col justify-between gap-3 bg-slate-950/60 p-4 rounded-xl border border-slate-800">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-slate-400 font-semibold">Progression</span>
                          <span className="text-white font-black">{obj.valeurActuelle} / {obj.valeurCible} {obj.uniteCible} ({progress}%)</span>
                        </div>
                        <div className="w-full bg-slate-800 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              obj.statut === 'ATTEINT'
                                ? 'bg-emerald-500'
                                : obj.statut === 'NON_ATTEINT'
                                ? 'bg-rose-500'
                                : obj.statut === 'ABANDONNE'
                                ? 'bg-slate-600'
                                : 'bg-sky-500'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-500 mt-1">
                          <span>Début: {obj.dateDebut}</span>
                          <span>Màj: {obj.dateDerniereMaj || obj.createdAt.slice(0, 10)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-800">
                        <button
                          onClick={() => handleOpenQuickUpdate(obj)}
                          className="px-2.5 py-1 text-xs font-bold rounded-lg bg-sky-500/20 text-sky-400 hover:bg-sky-500/30 border border-sky-500/30 transition cursor-pointer"
                          title="Mise à jour rapide de la valeur et statut"
                        >
                          Progression
                        </button>
                        <button
                          onClick={() => handleOpenEdit(obj)}
                          className="p-1 text-slate-400 hover:text-white transition cursor-pointer"
                          title="Modifier"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(obj.id)}
                          className="p-1 text-slate-400 hover:text-rose-400 transition cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* QUICK UPDATE PROGRESS MODAL */}
      {quickTarget && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Mise à jour progression</h3>
                <p className="text-xs text-slate-400">{quickTarget.intitule}</p>
              </div>
              <button
                onClick={() => setQuickTarget(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickSave} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                  Valeur Actuelle (Cible : {quickTarget.valeurCible} {quickTarget.uniteCible})
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={quickValeur}
                  onChange={(e) => setQuickValeur(Number(e.target.value))}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-bold text-lg focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Statut</label>
                <select
                  value={quickStatut}
                  onChange={(e) => setQuickStatut(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-semibold focus:outline-none focus:border-sky-500"
                >
                  <option value="EN_COURS">EN COURS</option>
                  <option value="ATTEINT">ATTEINT</option>
                  <option value="NON_ATTEINT">NON ATTEINT</option>
                  <option value="ABANDONNE">ABANDONNÉ</option>
                </select>
              </div>

              <div className="pt-3 border-t border-slate-800 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setQuickTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer hover:bg-slate-700 text-sm"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-lg shadow-sky-950 cursor-pointer"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FULL CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl max-w-2xl w-full p-6 shadow-2xl my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-5">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-sky-500/20 text-sky-400 rounded-xl">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-white">
                    {editingObjectif ? 'Modifier l\'Objectif QHSE' : 'Créer un Objectif QHSE'}
                  </h3>
                  <p className="text-xs text-slate-400">Clause ISO 45001 / ISO 14001 / ISO 9001 - 6.2 Planification des objectifs mesurables</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-white rounded-xl hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Chantier / Site *</label>
                  <select
                    value={formSite}
                    onChange={(e) => {
                      const newSite = e.target.value as Site;
                      setFormSite(newSite);
                      // Filtrer les CAPA sélectionnés si le site change
                      setFormPlanActionIds(prev => prev.filter(id => {
                        const capa = allCapas.find(c => c.id === id);
                        return capa && capa.site === newSite;
                      }));
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="SMI">SMI</option>
                    <option value="OUMEJRANE">Oumejrane</option>
                    <option value="KOUDIA">Koudia</option>
                    <option value="OUANSIMI">Ouansimi</option>
                    <option value="BOU-AZZER">Bou-Azzer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Type d&apos;objectif *</label>
                  <select
                    value={formTypeRisque}
                    onChange={(e) => {
                      const newType = e.target.value as 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE';
                      setFormTypeRisque(newType);
                      if (!editingObjectif) {
                        setFormClauseLiee(CLAUSES_PAR_NORME[newType][0].value);
                      }
                    }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="SECURITE">Sécurité (ISO 45001)</option>
                    <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
                    <option value="QUALITE">Qualité (ISO 9001)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Clause ISO liée</label>
                  <select
                    value={formClauseLiee}
                    onChange={(e) => setFormClauseLiee(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  >
                    {(CLAUSES_PAR_NORME[formTypeRisque] || CLAUSES_PAR_NORME.SECURITE).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                    {formClauseLiee &&
                      !(CLAUSES_PAR_NORME[formTypeRisque] || CLAUSES_PAR_NORME.SECURITE).some(
                        (opt) => opt.value === formClauseLiee
                      ) && (
                        <option value={formClauseLiee}>
                          {formClauseLiee} (Personnalisée / Existant)
                        </option>
                      )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Intitulé de l&apos;Objectif *</label>
                <input
                  type="text"
                  required
                  value={formIntitule}
                  onChange={(e) => setFormIntitule(e.target.value)}
                  placeholder="Ex: Réduire le taux de fréquence des accidents avec arrêt à zéro"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-slate-400 font-semibold mb-1">Indicateur de mesure *</label>
                <input
                  type="text"
                  required
                  value={formIndicateur}
                  onChange={(e) => setFormIndicateur(e.target.value)}
                  placeholder="Ex: Taux de Fréquence TF, Nombre de sensibilisations, Taux de conformité VGP"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Valeur Cible *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formValeurCible}
                    onChange={(e) => setFormValeurCible(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Unité Cible *</label>
                  <input
                    type="text"
                    required
                    value={formUniteCible}
                    onChange={(e) => setFormUniteCible(e.target.value)}
                    placeholder="%, h, ppm, accidents"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Valeur Actuelle *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formValeurActuelle}
                    onChange={(e) => setFormValeurActuelle(Number(e.target.value))}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date de début *</label>
                  <input
                    type="date"
                    required
                    value={formDateDebut}
                    onChange={(e) => setFormDateDebut(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date d&apos;échéance cible *</label>
                  <input
                    type="date"
                    required
                    value={formDateEcheance}
                    onChange={(e) => setFormDateEcheance(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Responsable *</label>
                  <input
                    type="text"
                    required
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    placeholder="Ex: Yahya O. (Directeur HSE)"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Statut *</label>
                  <select
                    value={formStatut}
                    onChange={(e) => setFormStatut(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-sky-500"
                  >
                    <option value="EN_COURS">EN COURS</option>
                    <option value="ATTEINT">ATTEINT</option>
                    <option value="NON_ATTEINT">NON ATTEINT</option>
                    <option value="ABANDONNE">ABANDONNÉ</option>
                  </select>
                </div>
              </div>

              {/* SÉLECTION MULTIPLE DE PLANS D'ACTIONS CAPA (FILTRÉS STRICTEMENT PAR SITE) */}
              <div>
                <label className="block text-slate-400 font-semibold mb-1">
                  Plans d&apos;action CAPA associés (Filtrés sur le site {formSite})
                </label>
                <div className="bg-slate-950 border border-slate-800 rounded-xl p-3 max-h-36 overflow-y-auto space-y-2">
                  {allCapas.filter(c => c.site === formSite).length === 0 ? (
                    <div className="text-xs text-slate-500">Aucun plan d&apos;action CAPA disponible pour le site {formSite}.</div>
                  ) : (
                    allCapas.filter(c => c.site === formSite).map((capa) => {
                      const isChecked = formPlanActionIds.includes(capa.id);
                      return (
                        <label key={capa.id} className="flex items-center space-x-2 text-xs text-slate-300 hover:text-white cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormPlanActionIds([...formPlanActionIds, capa.id]);
                              } else {
                                setFormPlanActionIds(formPlanActionIds.filter(id => id !== capa.id));
                              }
                            }}
                            className="rounded bg-slate-900 border-slate-700 text-sky-500 focus:ring-0 cursor-pointer"
                          />
                          <span>[{capa.site}] {capa.description.slice(0, 55)}...</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              {/* FOOTER ACTIONS */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer hover:bg-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-sky-950 cursor-pointer"
                >
                  {editingObjectif ? 'Enregistrer les modifications' : 'Créer l\'objectif SSE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function ChangementsSmeModule() {
  const [filterSite, setFilterSite] = useState<Site | 'TOUS'>('TOUS');
  const [filterType, setFilterType] = useState<'TOUS' | 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE'>('TOUS');
  const [filterStatut, setFilterStatut] = useState<'TOUS' | 'PLANIFIE' | 'EN_COURS' | 'MIS_EN_OEUVRE' | 'ANNULE'>('TOUS');
  const [filterNature, setFilterNature] = useState<'TOUS' | 'PROCEDE' | 'EQUIPEMENT' | 'ORGANISATION' | 'REGLEMENTAIRE' | 'AUTRE'>('TOUS');
  const [searchTerm, setSearchTerm] = useState('');
  const [changements, setChangments] = useState<ChangementSME[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChangement, setEditingChangement] = useState<ChangementSME | null>(null);

  // Form states
  const [formSite, setFormSite] = useState<Site | 'TOUS'>('SMI');
  const [formType, setFormType] = useState<'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE'>('ENVIRONNEMENT');
  const [formTypeChangement, setFormTypeChangement] = useState<'PLANIFIE' | 'NON_PLANIFIE'>('PLANIFIE');
  const [formNature, setFormNature] = useState<'PROCEDE' | 'EQUIPEMENT' | 'ORGANISATION' | 'REGLEMENTAIRE' | 'AUTRE'>('PROCEDE');
  const [formIntitule, setFormIntitule] = useState('');
  const [formMotif, setFormMotif] = useState('');
  const [formConsequences, setFormConsequences] = useState('');
  const [formRessources, setFormRessources] = useState('');
  const [formResponsabilites, setFormResponsabilites] = useState('');
  const [formRisquesOpportunites, setFormRisquesOpportunites] = useState('');
  const [formDateEvaluation, setFormDateEvaluation] = useState(new Date().toISOString().slice(0, 10));
  const [formDateMiseEnOeuvre, setFormDateMiseEnOeuvre] = useState(new Date().toISOString().slice(0, 10));
  const [formStatut, setFormStatut] = useState<'PLANIFIE' | 'EN_COURS' | 'MIS_EN_OEUVRE' | 'ANNULE'>('PLANIFIE');
  const [formEfficaciteVerifiee, setFormEfficaciteVerifiee] = useState(false);
  const [formResponsable, setFormResponsable] = useState('');

  const loadData = useCallback(() => {
    const list = db.getChangementsSme();
    setChangments(list);
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleOpenCreate = () => {
    setEditingChangement(null);
    setFormSite(filterSite === 'TOUS' ? 'SMI' : filterSite);
    setFormType('ENVIRONNEMENT');
    setFormTypeChangement('PLANIFIE');
    setFormNature('PROCEDE');
    setFormIntitule('');
    setFormMotif('');
    setFormConsequences('');
    setFormRessources('');
    setFormResponsabilites('');
    setFormRisquesOpportunites('');
    setFormDateEvaluation(new Date().toISOString().slice(0, 10));
    setFormDateMiseEnOeuvre(new Date().toISOString().slice(0, 10));
    setFormStatut('PLANIFIE');
    setFormEfficaciteVerifiee(false);
    setFormResponsable('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ch: ChangementSME) => {
    setEditingChangement(ch);
    setFormSite(ch.site);
    setFormType(ch.typeRisque);
    setFormTypeChangement(ch.typeChangement || 'PLANIFIE');
    setFormNature(ch.natureChangement);
    setFormIntitule(ch.intitule);
    setFormMotif(ch.motif);
    setFormConsequences(ch.consequencesPotentielles);
    setFormRessources(ch.ressourcesNecessaires);
    setFormResponsabilites(ch.responsabilitesRealloques);
    setFormRisquesOpportunites(ch.risquesOpportunitesLies || '');
    setFormDateEvaluation(ch.dateEvaluation);
    setFormDateMiseEnOeuvre(ch.dateMiseEnOeuvre);
    setFormStatut(ch.statut);
    setFormEfficaciteVerifiee(ch.efficaciteVerifiee);
    setFormResponsable(ch.responsable);
    setIsModalOpen(true);
  };

  const handleDelete = async (id: string, intitule: string) => {
    if (confirm(`Confirmez-vous la suppression du changement "${intitule}" ?`)) {
      await db.deleteChangementSme(id);
      loadData();
    }
  };

  const handleToggleEfficacite = async (ch: ChangementSME) => {
    const nextVal = !ch.efficaciteVerifiee;
    await db.updateChangementSme(ch.id, {
      efficaciteVerifiee: nextVal,
      statut: nextVal ? 'MIS_EN_OEUVRE' : ch.statut
    });
    loadData();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formIntitule.trim() || !formMotif.trim() || !formConsequences.trim() || !formResponsable.trim()) {
      alert("Veuillez renseigner tous les champs obligatoires (Intitulé, Motif, Conséquences potentielles, Responsable).");
      return;
    }

    if (editingChangement) {
      await db.updateChangementSme(editingChangement.id, {
        site: formSite,
        typeRisque: formType,
        typeChangement: formTypeChangement,
        natureChangement: formNature,
        intitule: formIntitule.trim(),
        motif: sanitizeInput(formMotif),
        consequencesPotentielles: sanitizeInput(formConsequences),
        ressourcesNecessaires: formRessources.trim(),
        responsabilitesRealloques: formResponsabilites.trim(),
        risquesOpportunitesLies: formRisquesOpportunites.trim(),
        dateEvaluation: formDateEvaluation,
        dateMiseEnOeuvre: formDateMiseEnOeuvre,
        statut: formStatut,
        efficaciteVerifiee: formEfficaciteVerifiee,
        responsable: formResponsable.trim(),
      });
    } else {
      await db.createChangementSme({
        site: formSite,
        typeRisque: formType,
        typeChangement: formTypeChangement,
        natureChangement: formNature,
        intitule: formIntitule.trim(),
        motif: sanitizeInput(formMotif),
        consequencesPotentielles: sanitizeInput(formConsequences),
        ressourcesNecessaires: formRessources.trim(),
        responsabilitesRealloques: formResponsabilites.trim(),
        risquesOpportunitesLies: formRisquesOpportunites.trim(),
        dateEvaluation: formDateEvaluation,
        dateMiseEnOeuvre: formDateMiseEnOeuvre,
        statut: formStatut,
        efficaciteVerifiee: formEfficaciteVerifiee,
        responsable: formResponsable.trim(),
      });
    }

    setIsModalOpen(false);
    loadData();
  };

  // Filter logic
  const filtered = changements.filter(c => {
    if (filterSite !== 'TOUS' && c.site !== 'TOUS' && c.site !== filterSite) return false;
    if (filterType !== 'TOUS' && c.typeRisque !== filterType) return false;
    if (filterStatut !== 'TOUS' && c.statut !== filterStatut) return false;
    if (filterNature !== 'TOUS' && c.natureChangement !== filterNature) return false;
    if (searchTerm.trim()) {
      const q = searchTerm.toLowerCase();
      const matchText = (c.intitule + ' ' + c.motif + ' ' + c.responsable + ' ' + c.ressourcesNecessaires + ' ' + (c.risquesOpportunitesLies || '')).toLowerCase();
      if (!matchText.includes(q)) return false;
    }
    return true;
  });

  // KPIs
  const totalCount = changements.length;
  const misEnOeuvreCount = changements.filter(c => c.statut === 'MIS_EN_OEUVRE').length;
  const enCoursCount = changements.filter(c => c.statut === 'EN_COURS' || c.statut === 'PLANIFIE').length;
  const efficaciteCount = changements.filter(c => c.efficaciteVerifiee).length;
  const ratioEfficacite = totalCount > 0 ? Math.round((efficaciteCount / totalCount) * 100) : 100;

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'SECURITE':
        return { bg: 'bg-rose-500/20 text-rose-400 border-rose-500/30', label: 'SÉCURITÉ (SST)' };
      case 'ENVIRONNEMENT':
        return { bg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', label: 'ENVIRONNEMENT (SME)' };
      case 'QUALITE':
        return { bg: 'bg-blue-500/20 text-blue-400 border-blue-500/30', label: 'QUALITÉ (SMQ)' };
      case 'MULTIPLE':
      default:
        return { bg: 'bg-purple-500/20 text-purple-400 border-purple-500/30', label: 'MULTIDISCIPLINAIRE' };
    }
  };

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case 'PLANIFIE':
        return { bg: 'bg-slate-500/20 text-slate-300 border-slate-500/30', label: 'PLANIFIÉ' };
      case 'EN_COURS':
        return { bg: 'bg-amber-500/20 text-amber-300 border-amber-500/30', label: 'EN COURS' };
      case 'MIS_EN_OEUVRE':
        return { bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', label: 'MIS EN ŒUVRE' };
      case 'ANNULE':
      default:
        return { bg: 'bg-rose-500/20 text-rose-300 border-rose-500/30', label: 'ANNULÉ' };
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-100">
      {/* HEADER BANNER */}
      <div className="relative rounded-[2.5rem] overflow-hidden border border-slate-800 bg-slate-900 shadow-2xl p-8">
        <div className="absolute inset-0 opacity-10 bg-gradient-to-r from-teal-600 via-emerald-600 to-sky-600 pointer-events-none" />
        
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-teal-500/20 text-teal-300 border border-teal-500/40 flex items-center gap-1.5">
                <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
                ISO 14001:2026 (Clause 6.3)
              </span>
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40">
                ISO 45001 (6.3 & 8.1.3)
              </span>
              <span className="px-3 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-blue-500/20 text-blue-300 border border-blue-500/40">
                ISO 9001:2015 (6.3)
              </span>
            </div>
            
            <h2 className="text-2xl md:text-3xl font-black uppercase tracking-tight text-white flex items-center gap-3">
              <Sliders className="w-8 h-8 text-teal-400" />
              PLANIFICATION DES CHANGEMENTS (MOC)
            </h2>
            <p className="text-xs text-slate-400 max-w-3xl leading-relaxed">
              Maîtrise et traçabilité des modifications impactant les procédés miniers, équipements critiques, organisations et obligations légales. Conforme à la nouvelle exigence normative ISO 14001:2026.
            </p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-6 py-3.5 rounded-2xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-teal-950/50 flex items-center gap-2 transition-all cursor-pointer hover:scale-105 active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Nouveau Changement
          </button>
        </div>
      </div>

      {/* KPI STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-black uppercase tracking-wider">
            <span>Total Changements</span>
            <Layers className="w-4 h-4 text-teal-400" />
          </div>
          <p className="text-2xl font-black text-white">{totalCount}</p>
          <p className="text-[10px] text-slate-500">Enregistrés dans le groupe Hydromines</p>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-black uppercase tracking-wider">
            <span>Mis en œuvre</span>
            <CheckCircle className="w-4 h-4 text-emerald-400" />
          </div>
          <p className="text-2xl font-black text-emerald-400">{misEnOeuvreCount}</p>
          <p className="text-[10px] text-slate-500">Changements déployés sur site</p>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-black uppercase tracking-wider">
            <span>En cours / Planifiés</span>
            <Clock className="w-4 h-4 text-amber-400" />
          </div>
          <p className="text-2xl font-black text-amber-400">{enCoursCount}</p>
          <p className="text-[10px] text-slate-500">En phase d&apos;instruction ou déploiement</p>
        </div>

        <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-1 shadow-lg">
          <div className="flex items-center justify-between text-slate-400 text-[10px] font-black uppercase tracking-wider">
            <span>Efficacité Vérifiée</span>
            <Award className="w-4 h-4 text-teal-400" />
          </div>
          <p className="text-2xl font-black text-teal-400">{ratioEfficacite}%</p>
          <p className="text-[10px] text-slate-500">{efficaciteCount} validé(s) post-implémentation</p>
        </div>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="p-5 rounded-3xl bg-slate-900/80 border border-slate-800 space-y-4 shadow-lg">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-500 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher par intitulé, motif, responsable, ressources..."
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-teal-500"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Site */}
            <select
              value={filterSite}
              onChange={(e) => setFilterSite(e.target.value as any)}
              className="px-3 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 focus:outline-none focus:border-teal-500"
            >
              <option value="TOUS">Tous les sites</option>
              {SITES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            {/* Type */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-3 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 focus:outline-none focus:border-teal-500"
            >
              <option value="TOUS">Tous les domaines</option>
              <option value="SECURITE">Sécurité (SST)</option>
              <option value="ENVIRONNEMENT">Environnement (SME)</option>
              <option value="QUALITE">Qualité (SMQ)</option>
              <option value="MULTIPLE">Multidisciplinaire</option>
            </select>

            {/* Nature */}
            <select
              value={filterNature}
              onChange={(e) => setFilterNature(e.target.value as any)}
              className="px-3 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 focus:outline-none focus:border-teal-500"
            >
              <option value="TOUS">Toutes natures</option>
              <option value="PROCEDE">Procédé</option>
              <option value="EQUIPEMENT">Équipement</option>
              <option value="ORGANISATION">Organisation</option>
              <option value="REGLEMENTAIRE">Réglementaire</option>
              <option value="AUTRE">Autre</option>
            </select>

            {/* Statut */}
            <select
              value={filterStatut}
              onChange={(e) => setFilterStatut(e.target.value as any)}
              className="px-3 py-2.5 rounded-2xl bg-slate-950 border border-slate-800 text-xs font-bold text-slate-300 focus:outline-none focus:border-teal-500"
            >
              <option value="TOUS">Tous statuts</option>
              <option value="PLANIFIE">Planifié</option>
              <option value="EN_COURS">En cours</option>
              <option value="MIS_EN_OEUVRE">Mis en œuvre</option>
              <option value="ANNULE">Annulé</option>
            </select>
          </div>
        </div>
      </div>

      {/* LIST OF CHANGEMENTS */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-slate-900/50 border border-dashed border-slate-800 space-y-3">
          <Sliders className="w-12 h-12 text-slate-600 mx-auto" />
          <h4 className="text-sm font-black uppercase text-slate-400">Aucun changement répertorié</h4>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Aucun enregistrement de changement ne correspond aux critères de filtre sélectionnés. Cliquez sur &quot;Nouveau Changement&quot; pour en ajouter un.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
          {filtered.map((ch) => {
            const typeInfo = getTypeBadge(ch.typeRisque);
            const statutInfo = getStatutBadge(ch.statut);

            return (
              <div
                key={ch.id}
                className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 shadow-xl space-y-5 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* TOP BADGES */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider bg-slate-800 text-teal-300 border border-slate-700 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-teal-400" />
                        {ch.site === 'TOUS' ? 'GROUPE (TOUS)' : `SITE ${ch.site}`}
                      </span>

                      <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border ${typeInfo.bg}`}>
                        {typeInfo.label}
                      </span>

                      <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider bg-slate-950 text-slate-400 border border-slate-800">
                        {ch.natureChangement}
                      </span>

                      {ch.typeChangement === 'NON_PLANIFIE' && (
                        <span className="px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center gap-1 shadow-sm">
                          <AlertTriangle className="w-3 h-3 text-amber-400" />
                          NON PLANIFIÉ (APRÈS COUP)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border ${statutInfo.bg}`}>
                        {statutInfo.label}
                      </span>
                    </div>
                  </div>

                  {/* INTITULÉ & MOTIF */}
                  <div className="space-y-1">
                    <h3 className="text-base font-black text-white leading-snug">
                      {ch.intitule}
                    </h3>
                    <p className="text-xs text-slate-400 leading-relaxed font-semibold">
                      <strong className="text-slate-300">Motif & Objectif :</strong> {ch.motif}
                    </p>
                  </div>

                  {/* CONSÉQUENCES & RESSOURCES */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-400 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3" />
                        Conséquences Potentielles
                      </span>
                      <p className="text-slate-300 text-[11px] leading-relaxed">
                        {ch.consequencesPotentielles}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-950 border border-slate-800 space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-sky-400 flex items-center gap-1">
                        <Layers className="w-3 h-3" />
                        Ressources & Responsabilités
                      </span>
                      <p className="text-slate-300 text-[11px] leading-relaxed">
                        {ch.ressourcesNecessaires || 'Ressources internes standards'}
                        {ch.responsabilitesRealloques && ` • ${ch.responsabilitesRealloques}`}
                      </p>
                    </div>
                  </div>

                  {/* RISQUES ET OPPORTUNITES LIES */}
                  {ch.risquesOpportunitesLies && (
                    <div className="p-3 rounded-2xl bg-slate-950/60 border border-slate-800/80 text-xs text-slate-400">
                      <strong className="text-teal-400 text-[10px] font-black uppercase tracking-wider block mb-0.5">
                        Risques & Opportunités Associés :
                      </strong>
                      <span className="text-[11px] text-slate-300 leading-relaxed">{ch.risquesOpportunitesLies}</span>
                    </div>
                  )}

                  {/* METADATA FOOTER (DATES & RESPONSABLE) */}
                  <div className="flex items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800/80 flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <span>Évalué le : <strong className="text-slate-200">{ch.dateEvaluation}</strong></span>
                      <span>Déploiement : <strong className="text-slate-200">{ch.dateMiseEnOeuvre}</strong></span>
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-teal-400" />
                      <span>Resp : <strong className="text-slate-200">{ch.responsable}</strong></span>
                    </div>
                  </div>
                </div>

                {/* BOTTOM ACTIONS BAR */}
                <div className="pt-3 border-t border-slate-800 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggleEfficacite(ch)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer flex items-center gap-1.5 ${
                      ch.efficaciteVerifiee
                        ? 'bg-teal-500/20 text-teal-300 border-teal-500/40 hover:bg-teal-500/30'
                        : 'bg-slate-800 text-slate-400 border-slate-700 hover:text-white'
                    }`}
                  >
                    <Check className={`w-3.5 h-3.5 ${ch.efficaciteVerifiee ? 'text-teal-400' : 'text-slate-500'}`} />
                    {ch.efficaciteVerifiee ? 'Efficacité validée' : 'Vérifier l\'efficacité'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(ch)}
                      className="p-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 transition-all cursor-pointer"
                      title="Modifier le changement"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(ch.id, ch.intitule)}
                      className="p-2 rounded-xl bg-slate-800 text-rose-400 hover:text-rose-300 hover:bg-rose-950/40 transition-all cursor-pointer"
                      title="Supprimer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 md:p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl text-slate-100 animate-scale-up">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-teal-400">
                  ISO 14001:2026 / ISO 45001 / ISO 9001 (Clause 6.3)
                </span>
                <h3 className="text-xl font-black uppercase text-white">
                  {editingChangement ? 'Modifier la fiche de changement' : 'Nouvelle Planification de Changement (MOC)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Ligne 1: Site, Domaine, Type de Changement, Nature */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Site / Périmètre *</label>
                  <select
                    value={formSite}
                    onChange={(e) => setFormSite(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500 font-bold"
                  >
                    <option value="TOUS">GROUPE ENTIER (TOUS)</option>
                    {SITES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Domaine d&apos;impact *</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500 font-bold"
                  >
                    <option value="ENVIRONNEMENT">Environnement (SME - ISO 14001)</option>
                    <option value="SECURITE">Santé & Sécurité (SST - ISO 45001)</option>
                    <option value="QUALITE">Qualité (SMQ - ISO 9001)</option>
                    <option value="MULTIPLE">Multidisciplinaire (SSE/SMQ)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Type de changement *</label>
                  <select
                    value={formTypeChangement}
                    onChange={(e) => setFormTypeChangement(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500 font-bold"
                  >
                    <option value="PLANIFIE">Planifié (en amont)</option>
                    <option value="NON_PLANIFIE">Non planifié (après coup / accidentel)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Nature du changement *</label>
                  <select
                    value={formNature}
                    onChange={(e) => setFormNature(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500 font-bold"
                  >
                    <option value="PROCEDE">Procédé minier / Méthode</option>
                    <option value="EQUIPEMENT">Équipement / Installation</option>
                    <option value="ORGANISATION">Organisationnel / RH</option>
                    <option value="REGLEMENTAIRE">Réglementaire / Normatif</option>
                    <option value="AUTRE">Autre modification</option>
                  </select>
                </div>
              </div>

              {/* Ligne 2: Intitulé du changement */}
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Intitulé du changement *</label>
                <input
                  type="text"
                  required
                  value={formIntitule}
                  onChange={(e) => setFormIntitule(e.target.value)}
                  placeholder="Ex: Remplacement du floculant chimique par un réactif éco-certifié"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              {/* Ligne 3: Motif & Objectif */}
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Motif & Objectif du changement *</label>
                <textarea
                  rows={2}
                  required
                  value={formMotif}
                  onChange={(e) => setFormMotif(e.target.value)}
                  placeholder="Justification technique, opérationnelle ou réglementaire du changement..."
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              {/* Ligne 4: Évaluation préalable des conséquences (ISO 6.3 requirement) */}
              <div>
                <label className="block text-amber-400 font-bold mb-1 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  Évaluation préalable des conséquences potentielles (Exigence ISO Clause 6.3) *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formConsequences}
                  onChange={(e) => setFormConsequences(e.target.value)}
                  placeholder="Analyse d'impact : rejets environnementaux, sécurité des mineurs, continuité de production, conformité..."
                  className="w-full bg-slate-950 border border-amber-500/40 rounded-xl p-3 text-white focus:outline-none focus:border-amber-400"
                />
              </div>

              {/* Ligne 5: Ressources nécessaires & Responsabilités réallouées */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Ressources nécessaires (matérielles, financières, formation)</label>
                  <input
                    type="text"
                    value={formRessources}
                    onChange={(e) => setFormRessources(e.target.value)}
                    placeholder="Ex: Budget 150 kMAD, formation des opérateurs, 2 capteurs"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Attribution / Réallocation des responsabilités</label>
                  <input
                    type="text"
                    value={formResponsabilites}
                    onChange={(e) => setFormResponsabilites(e.target.value)}
                    placeholder="Ex: Chef de laverie, Superviseur HSE site"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500"
                  />
                </div>
              </div>

              {/* Ligne 6: Risques & Opportunités liés */}
              <div>
                <label className="block text-slate-400 font-semibold mb-1">Risques & Opportunités associés (Optionnel)</label>
                <input
                  type="text"
                  value={formRisquesOpportunites}
                  onChange={(e) => setFormRisquesOpportunites(e.target.value)}
                  placeholder="Ex: Réduction de 40% de la toxicité des boues / Risque de temps d'adaptation initial"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500"
                />
              </div>

              {/* Ligne 7: Dates, Responsable, Statut */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date évaluation *</label>
                  <input
                    type="date"
                    required
                    value={formDateEvaluation}
                    onChange={(e) => setFormDateEvaluation(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date déploiement *</label>
                  <input
                    type="date"
                    required
                    value={formDateMiseEnOeuvre}
                    onChange={(e) => setFormDateMiseEnOeuvre(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Responsable *</label>
                  <input
                    type="text"
                    required
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    placeholder="Nom du pilote"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Statut *</label>
                  <select
                    value={formStatut}
                    onChange={(e) => setFormStatut(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-teal-500 font-bold"
                  >
                    <option value="PLANIFIE">Planifié</option>
                    <option value="EN_COURS">En cours</option>
                    <option value="MIS_EN_OEUVRE">Mis en œuvre</option>
                    <option value="ANNULE">Annulé</option>
                  </select>
                </div>
              </div>

              {/* Ligne 8: Efficacité post-implémentation */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-teal-500/30 flex items-center justify-between">
                <div className="space-y-0.5">
                  <span className="text-teal-400 font-bold block">Vérification de l&apos;efficacité post-implémentation</span>
                  <p className="text-[11px] text-slate-400">
                    Cochez cette case dès que le changement a été évalué sur le terrain et que ses objectifs environnementaux/sécuritaires sont confirmés.
                  </p>
                </div>
                <input
                  type="checkbox"
                  checked={formEfficaciteVerifiee}
                  onChange={(e) => setFormEfficaciteVerifiee(e.target.checked)}
                  className="w-5 h-5 rounded bg-slate-900 border-slate-700 text-teal-500 focus:ring-0 cursor-pointer shrink-0"
                />
              </div>

              {/* FOOTER ACTIONS */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer hover:bg-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-teal-500 hover:bg-teal-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-teal-950 cursor-pointer"
                >
                  {editingChangement ? 'Enregistrer les modifications' : 'Créer la fiche de changement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

// ==========================================
// MODULE 4: GESTION & ÉVALUATION DES FOURNISSEURS / PRESTATAIRES EXTERNES (ISO 9001:2015 Clause 8.4)
// ==========================================
export function FournisseursModule() {
  const [fournisseurs, setFournisseurs] = useState<Fournisseur[]>([]);
  const [plansActions, setPlansActions] = useState<PlanAction[]>([]);
  const [selectedSite, setSelectedSite] = useState<Site | 'TOUS'>('TOUS');
  const [selectedCriticite, setSelectedCriticite] = useState<string>('TOUTES');
  const [selectedStatut, setSelectedStatut] = useState<string>('TOUS');
  const [selectedTypeRisque, setSelectedTypeRisque] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFournisseur, setEditingFournisseur] = useState<Fournisseur | null>(null);

  // Form states
  const [formRaisonSociale, setFormRaisonSociale] = useState('');
  const [formTypeRisque, setFormTypeRisque] = useState<Fournisseur['typeRisque']>('QUALITE');
  const [formTypePrestation, setFormTypePrestation] = useState<Fournisseur['typePrestation']>('FOURNITURE_MATERIEL');
  const [formSite, setFormSite] = useState<Site | 'TOUS'>('TOUS');
  const [formCriticite, setFormCriticite] = useState<Fournisseur['criticite']>('MOYENNE');
  const [formDateEvaluation, setFormDateEvaluation] = useState(new Date().toISOString().slice(0, 10));
  const [formDelai, setFormDelai] = useState<number>(3);
  const [formQualite, setFormQualite] = useState<number>(3);
  const [formSecurite, setFormSecurite] = useState<number>(3);
  const [formPrix, setFormPrix] = useState<number>(3);
  const [formStatut, setFormStatut] = useState<Fournisseur['statut']>('APPROUVE');
  const [formDateProchaineReevaluation, setFormDateProchaineReevaluation] = useState(() => {
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    return d.toISOString().slice(0, 10);
  });
  const [formPlanActionId, setFormPlanActionId] = useState<string>('');
  const [formResponsable, setFormResponsable] = useState('');

  const loadData = useCallback(() => {
    setFournisseurs(db.getFournisseurs());
    setPlansActions(db.getPlanActions());
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Score live dans le formulaire
  const currentLiveScore = Math.round(((formDelai + formQualite + formSecurite + formPrix) / 20) * 100);

  const resetForm = () => {
    setEditingFournisseur(null);
    setFormRaisonSociale('');
    setFormTypeRisque('QUALITE');
    setFormTypePrestation('FOURNITURE_MATERIEL');
    setFormSite('TOUS');
    setFormCriticite('MOYENNE');
    setFormDateEvaluation(new Date().toISOString().slice(0, 10));
    setFormDelai(3);
    setFormQualite(3);
    setFormSecurite(3);
    setFormPrix(3);
    setFormStatut('APPROUVE');
    const d = new Date();
    d.setFullYear(d.getFullYear() + 1);
    setFormDateProchaineReevaluation(d.toISOString().slice(0, 10));
    setFormPlanActionId('');
    setFormResponsable('');
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (f: Fournisseur) => {
    setEditingFournisseur(f);
    setFormRaisonSociale(f.raisonSociale);
    setFormTypeRisque(f.typeRisque || 'QUALITE');
    setFormTypePrestation(f.typePrestation);
    setFormSite(f.site);
    setFormCriticite(f.criticite);
    setFormDateEvaluation(f.dateEvaluation);
    setFormDelai(f.criteresEvaluation?.delaiLivraison ?? 3);
    setFormQualite(f.criteresEvaluation?.qualitePrestation ?? 3);
    setFormSecurite(f.criteresEvaluation?.conformiteSecurite ?? 3);
    setFormPrix(f.criteresEvaluation?.prixCompetitivite ?? 3);
    setFormStatut(f.statut);
    setFormDateProchaineReevaluation(f.dateProchaineReevaluation);
    setFormPlanActionId(f.planActionId || '');
    setFormResponsable(f.responsable);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formRaisonSociale.trim()) {
      alert("Veuillez saisir la raison sociale du fournisseur.");
      return;
    }

    const payload = {
      raisonSociale: sanitizeInput(formRaisonSociale),
      typeRisque: formTypeRisque,
      typePrestation: formTypePrestation,
      site: formSite,
      criticite: formCriticite,
      dateEvaluation: formDateEvaluation,
      criteresEvaluation: {
        delaiLivraison: Number(formDelai),
        qualitePrestation: Number(formQualite),
        conformiteSecurite: Number(formSecurite),
        prixCompetitivite: Number(formPrix)
      },
      statut: formStatut,
      dateProchaineReevaluation: formDateProchaineReevaluation,
      planActionId: (formStatut === 'REJETE' || formStatut === 'A_REEVALUER') ? (formPlanActionId || undefined) : undefined,
      responsable: sanitizeInput(formResponsable) || 'Responsable Achats/HSE'
    };

    if (editingFournisseur) {
      await db.updateFournisseur(editingFournisseur.id, payload);
    } else {
      await db.createFournisseur(payload);
    }

    loadData();
    setIsModalOpen(false);
    resetForm();
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Confirmez-vous la suppression du fournisseur "${name}" ?`)) {
      await db.deleteFournisseur(id);
      loadData();
    }
  };

  // Création rapide d'un CAPA lié au fournisseur
  const handleQuickCreateCapa = async () => {
    const targetSite: Site = formSite === 'TOUS' ? 'SMI' : formSite;
    const desc = `[NC Fournisseur] Traitement et plan de redressement pour le prestataire : ${formRaisonSociale || 'Inconnu'} (Statut: ${formStatut})`;
    const capaId = `capa-fournisseur-${Date.now()}`;
    const newAction: PlanAction = {
      id: capaId,
      description: desc,
      responsable: formResponsable || 'Responsable Achats / Auditeur HSE',
      delai: new Date(Date.now() + 30 * 24 * 3600 * 1000).toISOString().slice(0, 10),
      statut: 'A FAIRE',
      originId: editingFournisseur?.id || 'NOUVEAU',
      originType: 'FOURNISSEUR',
      site: targetSite,
      typeMesure: 'ORGANISATIONNELLE'
    };
    await db.addPlanAction(newAction);
    setFormPlanActionId(capaId);
    loadData();
    alert(`Plan d'action correctif (CAPA) créé avec succès et rattaché à ce fournisseur (Réf: #${capaId.slice(-6)}).`);
  };

  // Alertes critiques (> 30 jours de retard)
  const todayStr = new Date().toISOString().slice(0, 10);
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysAgoStr = thirtyDaysAgo.toISOString().slice(0, 10);

  const fournisseursCritiquesEnRetard30j = fournisseurs.filter(f => 
    f.criticite === 'CRITIQUE' &&
    f.dateProchaineReevaluation &&
    f.dateProchaineReevaluation < thirtyDaysAgoStr &&
    (f.statut === 'APPROUVE' || f.statut === 'APPROUVE_SOUS_CONDITION')
  );

  // Filtrage et Tri par défaut : criticité décroissante (CRITIQUE > MOYENNE > FAIBLE), puis date de réévaluation la plus proche
  const criticiteWeight: Record<Fournisseur['criticite'], number> = {
    'CRITIQUE': 3,
    'MOYENNE': 2,
    'FAIBLE': 1
  };

  const filteredFournisseurs = fournisseurs
    .filter(f => {
      const matchSite = selectedSite === 'TOUS' || f.site === selectedSite || f.site === 'TOUS';
      const matchCrit = selectedCriticite === 'TOUTES' || f.criticite === selectedCriticite;
      const matchStat = selectedStatut === 'TOUS' || f.statut === selectedStatut;
      const matchTypeRisque = selectedTypeRisque === 'TOUS' || (f.typeRisque || 'QUALITE') === selectedTypeRisque;
      const matchSearch = searchQuery.trim() === '' || 
        f.raisonSociale.toLowerCase().includes(searchQuery.toLowerCase()) ||
        f.responsable.toLowerCase().includes(searchQuery.toLowerCase());
      return matchSite && matchCrit && matchStat && matchTypeRisque && matchSearch;
    })
    .sort((a, b) => {
      const weightDiff = (criticiteWeight[b.criticite] || 0) - (criticiteWeight[a.criticite] || 0);
      if (weightDiff !== 0) return weightDiff;
      return (a.dateProchaineReevaluation || '').localeCompare(b.dateProchaineReevaluation || '');
    });

  // KPI calculés
  const totalF = fournisseurs.length;
  const totalApprouves = fournisseurs.filter(f => f.statut === 'APPROUVE').length;
  const totalSousCondition = fournisseurs.filter(f => f.statut === 'APPROUVE_SOUS_CONDITION').length;
  const totalRejetes = fournisseurs.filter(f => f.statut === 'REJETE' || f.statut === 'A_REEVALUER').length;
  const totalCritiques = fournisseurs.filter(f => f.criticite === 'CRITIQUE').length;

  const getCriticiteBadge = (c: Fournisseur['criticite']) => {
    switch (c) {
      case 'CRITIQUE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-400 border border-rose-500/30">CRITIQUE</span>;
      case 'MOYENNE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-400 border border-amber-500/30">MOYENNE</span>;
      case 'FAIBLE':
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-700/50 text-slate-300 border border-slate-600/40">FAIBLE</span>;
    }
  };

  const getStatutBadge = (s: Fournisseur['statut']) => {
    switch (s) {
      case 'APPROUVE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">APPROUVÉ</span>;
      case 'APPROUVE_SOUS_CONDITION':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">SOUS CONDITION</span>;
      case 'REJETE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">REJETÉ</span>;
      case 'A_REEVALUER':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">À RÉÉVALUER</span>;
    }
  };

  const getTypePrestationLabel = (t: Fournisseur['typePrestation']) => {
    switch (t) {
      case 'FOURNITURE_MATERIEL': return 'Fourniture & Équipements';
      case 'SOUS_TRAITANCE_TRAVAUX': return 'Sous-traitance Travaux Miniers';
      case 'SERVICE_EXTERNE': return 'Service Externe / Conseil';
      case 'TRANSPORT': return 'Transport & Logistique';
      case 'AUTRE': default: return 'Autre Prestation';
    }
  };

  // Liste des plans d'action filtrée selon le site sélectionné
  const availablePlansActions = plansActions.filter(p => {
    if (formSite === 'TOUS') return true;
    return p.site === formSite;
  });

  return (
    <div className="space-y-6 pb-16">
      {/* BANNIÈRE NORMATIVE ISO 9001:2015 Clause 8.4 */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-amber-950/40 via-slate-900 to-slate-900 border border-amber-500/30 shadow-2xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-amber-500/5 blur-3xl pointer-events-none" />
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-2xl bg-amber-500/20 border border-amber-500/40 text-amber-400">
                <Truck className="w-6 h-6" />
              </div>
              <div>
                <span className="text-[11px] font-black uppercase tracking-widest text-amber-400">ISO 9001:2015 — Clause 8.4</span>
                <h1 className="text-2xl font-black text-white tracking-tight">Maîtrise des Prestataires Externes & Sous-Traitants</h1>
              </div>
            </div>
            <p className="text-xs text-slate-300 max-w-3xl leading-relaxed">
              Exigence de sélection, évaluation continue et réévaluation périodique des fournisseurs et sous-traitants miniers selon leur impact critique sur la sécurité, la conformité opérationnelle et la qualité globale.
            </p>
          </div>
          <button
            onClick={handleOpenCreate}
            className="flex items-center gap-2 px-5 py-3 rounded-2xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider transition-all shadow-lg shadow-amber-950 shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Évaluer un Fournisseur
          </button>
        </div>
      </div>

      {/* BANDEAU D'ALERTE CRITIQUE (> 30 JOURS DE RETARD DE RÉÉVALUATION) */}
      {fournisseursCritiquesEnRetard30j.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-2xl bg-rose-950/60 border border-rose-500/50 shadow-xl flex items-start gap-4"
        >
          <div className="p-2 rounded-xl bg-rose-500/20 text-rose-400 border border-rose-500/30 shrink-0 mt-0.5">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div className="space-y-1 flex-1">
            <h4 className="text-sm font-black text-rose-200">
              ALERTE CRITIQUE : {fournisseursCritiquesEnRetard30j.length} prestataire(s) à criticité CRITIQUE en retard de réévaluation (&gt; 30 jours)
            </h4>
            <p className="text-xs text-rose-300/90 leading-relaxed">
              Conformément à la clause 8.4 ISO 9001:2015, les prestataires critiques ayant un impact direct sur les opérations ou la sécurité doivent faire l&apos;objet d&apos;un audit/réévaluation strict au moins tous les 12 mois.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {fournisseursCritiquesEnRetard30j.map(fc => (
                <span key={fc.id} className="px-2.5 py-1 rounded-lg bg-rose-900/60 border border-rose-700/50 text-rose-200 text-xs font-semibold">
                  {fc.raisonSociale} (Site: {fc.site}, Échéance: {fc.dateProchaineReevaluation})
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* KPIS DE COUVERTURE & PERFORMANCE */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">Total Prestataires</span>
          <div className="text-2xl font-black text-white">{totalF}</div>
          <span className="text-[10px] text-slate-400">Tous sites confondus</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-rose-400 uppercase tracking-wider block">Criticité Critique</span>
          <div className="text-2xl font-black text-rose-400">{totalCritiques}</div>
          <span className="text-[10px] text-slate-400">Suivi strict &lt; 12 mois</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider block">Approuvés</span>
          <div className="text-2xl font-black text-emerald-400">{totalApprouves}</div>
          <span className="text-[10px] text-slate-400">Conformes aux exigences</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-amber-400 uppercase tracking-wider block">Sous Condition</span>
          <div className="text-2xl font-black text-amber-400">{totalSousCondition}</div>
          <span className="text-[10px] text-slate-400">Plan d&apos;amélioration requis</span>
        </div>

        <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-sky-400 uppercase tracking-wider block">Rejetés / Rééval.</span>
          <div className="text-2xl font-black text-sky-400">{totalRejetes}</div>
          <span className="text-[10px] text-slate-400">Traçabilité CAPA obligatoire</span>
        </div>
      </div>

      {/* FILTRES & RECHERCHE */}
      <div className="p-4 rounded-2xl bg-slate-900/60 border border-slate-800 flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Site */}
          <select
            value={selectedSite}
            onChange={(e) => setSelectedSite(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-slate-200 focus:outline-none focus:border-amber-500"
          >
            <option value="TOUS">Tous les sites</option>
            {SITES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* Criticité */}
          <select
            value={selectedCriticite}
            onChange={(e) => setSelectedCriticite(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-slate-200 focus:outline-none focus:border-amber-500"
          >
            <option value="TOUTES">Toutes les criticités</option>
            <option value="CRITIQUE">Critique</option>
            <option value="MOYENNE">Moyenne</option>
            <option value="FAIBLE">Faible</option>
          </select>

          {/* Statut */}
          <select
            value={selectedStatut}
            onChange={(e) => setSelectedStatut(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-slate-200 focus:outline-none focus:border-amber-500"
          >
            <option value="TOUS">Tous les statuts</option>
            <option value="APPROUVE">Approuvé</option>
            <option value="APPROUVE_SOUS_CONDITION">Approuvé sous condition</option>
            <option value="REJETE">Rejeté</option>
            <option value="A_REEVALUER">À réévaluer</option>
          </select>

          {/* Type Risque */}
          <select
            value={selectedTypeRisque}
            onChange={(e) => setSelectedTypeRisque(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs font-semibold text-slate-200 focus:outline-none focus:border-amber-500"
          >
            <option value="TOUS">Tous les types de risque</option>
            <option value="SECURITE">Sécurité (ISO 45001)</option>
            <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
            <option value="QUALITE">Qualité (ISO 9001)</option>
            <option value="MULTIPLE">Intégré / Multiple</option>
          </select>
        </div>

        {/* Recherche */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Rechercher raison sociale..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500 placeholder:text-slate-500"
          />
        </div>
      </div>

      {/* TABLE / LISTE DES FOURNISSEURS */}
      <div className="overflow-x-auto rounded-2xl border border-slate-800 bg-slate-900/40">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-800 bg-slate-950/80 text-[11px] font-black uppercase text-slate-400 tracking-wider">
              <th className="p-3.5">Fournisseur / Raison Sociale</th>
              <th className="p-3.5">Type & Site</th>
              <th className="p-3.5">Criticité</th>
              <th className="p-3.5">Score Global</th>
              <th className="p-3.5">Statut</th>
              <th className="p-3.5">Dernière Éval.</th>
              <th className="p-3.5">Prochaine Échéance</th>
              <th className="p-3.5">CAPA Associé</th>
              <th className="p-3.5 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-800/60 text-xs">
            {filteredFournisseurs.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-8 text-center text-slate-400">
                  Aucun prestataire externe enregistré pour les filtres sélectionnés.
                </td>
              </tr>
            ) : (
              filteredFournisseurs.map((f) => {
                const isOverdue = f.dateProchaineReevaluation && f.dateProchaineReevaluation < todayStr;
                const hasCapa = Boolean(f.planActionId && f.planActionId.trim());

                return (
                  <tr key={f.id} className="hover:bg-slate-800/30 transition-colors">
                    <td className="p-3.5 font-bold text-white">
                      <div>{f.raisonSociale}</div>
                      <div className="text-[11px] font-normal text-slate-400">Resp: {f.responsable}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="text-slate-200 font-medium">{getTypePrestationLabel(f.typePrestation)}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-amber-400/90 font-bold tracking-wider">{f.site}</span>
                        <span className={`px-1.5 py-0.2 rounded text-[9px] font-bold ${
                          (f.typeRisque || 'QUALITE') === 'SECURITE' ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' :
                          (f.typeRisque || 'QUALITE') === 'ENVIRONNEMENT' ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30' :
                          (f.typeRisque || 'QUALITE') === 'MULTIPLE' ? 'bg-purple-500/20 text-purple-300 border border-purple-500/30' :
                          'bg-sky-500/20 text-sky-300 border border-sky-500/30'
                        }`}>
                          {f.typeRisque === 'SECURITE' ? 'SÉCURITÉ SST' :
                           f.typeRisque === 'ENVIRONNEMENT' ? 'ENVIRONNEMENT' :
                           f.typeRisque === 'MULTIPLE' ? 'MULTIPLE' : 'QUALITÉ'}
                        </span>
                      </div>
                    </td>
                    <td className="p-3.5">{getCriticiteBadge(f.criticite)}</td>
                    <td className="p-3.5">
                      <div className="flex items-center gap-2">
                        <span className={`text-sm font-black ${
                          f.scoreGlobal >= 75 ? 'text-emerald-400' :
                          f.scoreGlobal >= 50 ? 'text-amber-400' : 'text-rose-400'
                        }`}>
                          {f.scoreGlobal}%
                        </span>
                        <span className="text-[10px] text-slate-500">
                          (D:{f.criteresEvaluation?.delaiLivraison || 0} Q:{f.criteresEvaluation?.qualitePrestation || 0} S:{f.criteresEvaluation?.conformiteSecurite || 0} P:{f.criteresEvaluation?.prixCompetitivite || 0})
                        </span>
                      </div>
                    </td>
                    <td className="p-3.5">{getStatutBadge(f.statut)}</td>
                    <td className="p-3.5 text-slate-300">{f.dateEvaluation || '-'}</td>
                    <td className="p-3.5">
                      <span className={`font-semibold ${isOverdue ? 'text-rose-400 underline decoration-rose-500/50' : 'text-slate-300'}`}>
                        {f.dateProchaineReevaluation || '-'}
                      </span>
                      {isOverdue && <span className="block text-[10px] text-rose-400 font-bold">En retard</span>}
                    </td>
                    <td className="p-3.5">
                      {hasCapa ? (
                        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-teal-400 bg-teal-500/10 border border-teal-500/30 px-2 py-0.5 rounded-md">
                          <CheckCircle className="w-3 h-3" /> CAPA #{f.planActionId?.slice(-4)}
                        </span>
                      ) : (f.statut === 'REJETE' || f.statut === 'A_REEVALUER') ? (
                        <span className="text-[10px] font-bold text-rose-400 bg-rose-500/10 border border-rose-500/30 px-2 py-0.5 rounded-md">
                          Sans CAPA (Non-Conforme)
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-600">-</span>
                      )}
                    </td>
                    <td className="p-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(f)}
                          className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition-colors cursor-pointer"
                          title="Modifier"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(f.id, f.raisonSociale)}
                          className="p-1.5 rounded-lg bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 hover:text-rose-300 transition-colors cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* MODAL FORMULAIRE CRÉATION / ÉDITION */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-3xl rounded-3xl bg-slate-900 border border-slate-800 shadow-2xl p-6 space-y-6 my-8">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/20 border border-amber-500/40 text-amber-400">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-white">
                    {editingFournisseur ? 'Modifier l\'évaluation du prestataire' : 'Nouvelle fiche d\'évaluation fournisseur (Clause 8.4)'}
                  </h3>
                  <span className="text-[11px] text-slate-400">Critères ISO 9001:2015 & Exigences Sécurité Minière</span>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Ligne 1: Raison sociale & Périmètre/Type de Risque */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Raison Sociale / Nom du Prestataire *</label>
                  <input
                    type="text"
                    required
                    value={formRaisonSociale}
                    onChange={(e) => setFormRaisonSociale(e.target.value)}
                    placeholder="Ex: Atlas Mining Services, Managem Supply..."
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Périmètre / Type de Risque Évalué *</label>
                  <select
                    value={formTypeRisque}
                    onChange={(e) => setFormTypeRisque(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="SECURITE">Sécurité SST (ISO 45001 Clause 8.1.4)</option>
                    <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
                    <option value="QUALITE">Qualité SMQ (ISO 9001 Clause 8.4)</option>
                    <option value="MULTIPLE">Intégré / Multiple (SST, ENV & Qualité)</option>
                  </select>
                </div>
              </div>

              {/* Ligne 2: Type de prestation */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-300">Type de Prestation</label>
                <select
                  value={formTypePrestation}
                  onChange={(e) => setFormTypePrestation(e.target.value as any)}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                >
                  <option value="FOURNITURE_MATERIEL">Fourniture de Matériel & Équipements</option>
                  <option value="SOUS_TRAITANCE_TRAVAUX">Sous-traitance Travaux Miniers (Fond/Jour)</option>
                  <option value="SERVICE_EXTERNE">Service Externe / Conseil / Ingénierie</option>
                  <option value="TRANSPORT">Transport & Logistique Minerais/Personnel</option>
                  <option value="AUTRE">Autre Prestation</option>
                </select>
              </div>

              {/* Ligne 2: Site, Criticité & Responsable */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Site d&apos;affectation</label>
                  <select
                    value={formSite}
                    onChange={(e) => setFormSite(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="TOUS">Tous les sites (Groupe)</option>
                    {SITES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Criticité du Prestataire</label>
                  <select
                    value={formCriticite}
                    onChange={(e) => setFormCriticite(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="CRITIQUE">CRITIQUE (Impact direct sécurité / opérations)</option>
                    <option value="MOYENNE">MOYENNE (Impact indirect)</option>
                    <option value="FAIBLE">FAIBLE (Impact mineur)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Responsable / Évaluateur</label>
                  <input
                    type="text"
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    placeholder="Ex: Responsable Achats / Chef HSE"
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Ligne 3: Grille d'évaluation des 4 critères (1 à 5) avec Score en Temps Réel */}
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-amber-400" />
                    <span className="text-xs font-black uppercase tracking-wider text-slate-200">
                      Grille d&apos;Évaluation Multi-Critères (Échelle 1 à 5)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-400 font-semibold">Score Global Calculé :</span>
                    <span className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${
                      currentLiveScore >= 75 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30' :
                      currentLiveScore >= 50 ? 'bg-amber-500/20 text-amber-400 border border-amber-500/30' :
                      'bg-rose-500/20 text-rose-400 border border-rose-500/30'
                    }`}>
                      {currentLiveScore}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="space-y-1 p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <label className="text-[11px] font-bold text-slate-300 block">1. Respect Délais (1-5)</label>
                    <select
                      value={formDelai}
                      onChange={(e) => setFormDelai(Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:border-amber-500"
                    >
                      <option value={1}>1 - Très mauvais / Retards majeurs</option>
                      <option value={2}>2 - Insuffisant</option>
                      <option value={3}>3 - Acceptable / Délais tenus</option>
                      <option value={4}>4 - Bon respect</option>
                      <option value={5}>5 - Excellent / Zéro retard</option>
                    </select>
                  </div>

                  <div className="space-y-1 p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <label className="text-[11px] font-bold text-slate-300 block">2. Qualité Prestation (1-5)</label>
                    <select
                      value={formQualite}
                      onChange={(e) => setFormQualite(Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:border-amber-500"
                    >
                      <option value={1}>1 - Non-conforme / Rebuts</option>
                      <option value={2}>2 - Nombreuses réserves</option>
                      <option value={3}>3 - Conforme au CDC</option>
                      <option value={4}>4 - Qualité supérieure</option>
                      <option value={5}>5 - Excellence / Zéro défaut</option>
                    </select>
                  </div>

                  <div className="space-y-1 p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <label className="text-[11px] font-bold text-amber-400 block">3. Sécurité / HSE (1-5)</label>
                    <select
                      value={formSecurite}
                      onChange={(e) => setFormSecurite(Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:border-amber-500"
                    >
                      <option value={1}>1 - Manquements graves HSE</option>
                      <option value={2}>2 - EPI partiels / Risques</option>
                      <option value={3}>3 - Respect règles site</option>
                      <option value={4}>4 - Proactivité sécurité</option>
                      <option value={5}>5 - Culture Zéro Accident exemplaire</option>
                    </select>
                  </div>

                  <div className="space-y-1 p-2.5 rounded-xl bg-slate-900 border border-slate-800">
                    <label className="text-[11px] font-bold text-slate-300 block">4. Compétitivité Prix (1-5)</label>
                    <select
                      value={formPrix}
                      onChange={(e) => setFormPrix(Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:border-amber-500"
                    >
                      <option value={1}>1 - Hors marché / Surcoûts</option>
                      <option value={2}>2 - Peu compétitif</option>
                      <option value={3}>3 - Aligné aux prix du marché</option>
                      <option value={4}>4 - Très compétitif</option>
                      <option value={5}>5 - Meilleur rapport qualité/prix</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Ligne 4: Statut & Dates d'évaluation / réévaluation */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Statut de qualification</label>
                  <select
                    value={formStatut}
                    onChange={(e) => setFormStatut(e.target.value as any)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  >
                    <option value="APPROUVE">APPROUVÉ</option>
                    <option value="APPROUVE_SOUS_CONDITION">APPROUVÉ SOUS CONDITION</option>
                    <option value="REJETE">REJETÉ</option>
                    <option value="A_REEVALUER">À RÉÉVALUER</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Date d&apos;évaluation</label>
                  <input
                    type="date"
                    required
                    value={formDateEvaluation}
                    onChange={(e) => setFormDateEvaluation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-300">Prochaine réévaluation planifiée</label>
                  <input
                    type="date"
                    required
                    value={formDateProchaineReevaluation}
                    onChange={(e) => setFormDateProchaineReevaluation(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Ligne 5: Liaison CAPA (Conditionnelle si REJETÉ ou À RÉÉVALUER) */}
              {(formStatut === 'REJETE' || formStatut === 'A_REEVALUER') && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="p-4 rounded-2xl bg-rose-950/40 border border-rose-500/40 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black uppercase text-rose-300 block">
                        Traçabilité des Actions Correctives / CAPA (Exigence ISO 9001 Clause 8.4)
                      </span>
                      <p className="text-[11px] text-slate-300">
                        Tout prestataire rejeté ou à réévaluer doit obligatoirement être rattaché à un plan d&apos;action correctif tracé.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleQuickCreateCapa}
                      className="px-3 py-1.5 rounded-xl bg-rose-500 hover:bg-rose-400 text-slate-950 text-xs font-bold transition-colors cursor-pointer shrink-0"
                    >
                      + Créer un CAPA Fournisseur
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-200">Sélectionner un plan d&apos;action (Site: {formSite})</label>
                    <select
                      value={formPlanActionId}
                      onChange={(e) => setFormPlanActionId(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:border-rose-500"
                    >
                      <option value="">-- Aucun plan d&apos;action sélectionné --</option>
                      {availablePlansActions.map(pa => (
                        <option key={pa.id} value={pa.id}>
                          #{pa.id.slice(-6)} - {pa.description.slice(0, 60)} ({pa.statut} - {pa.responsable})
                        </option>
                      ))}
                    </select>
                  </div>
                </motion.div>
              )}

              {/* FOOTER ACTIONS */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer hover:bg-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg shadow-amber-950 cursor-pointer"
                >
                  {editingFournisseur ? 'Enregistrer les modifications' : 'Créer la fiche fournisseur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}




