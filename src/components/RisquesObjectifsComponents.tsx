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
  DocStatut, RevueDirection, DecisionRevueDirection, EvenementLog, EtapeCycleDeVie
} from "../types";
import { db, SecurityThreat, BannedUser } from "../lib/db";
import { sanitizeInput, detectThreat, validateImageFile, buildThreatReport } from "../lib/security";
import { auth, db as firestore, storage } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { doc, onSnapshot, collection } from "firebase/firestore";
import { PDFDownloadLink } from "./PDFDownloadLink";
import { ISO_DETAILS, ETAPES_CYCLE_DE_VIE, ETAPES_CYCLE_DE_VIE_LABELS } from "../constants/isoData";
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
import { DemandeSuppressionModal } from "./DemandeSuppressionModal";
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
  "Travail en hauteur sur échelles et plateformes",
  "Manutention manuelle et ergonomie en milieu exigu",
  "Risques liés aux convoyeurs et points rentrants",
  "Signalisation et communication au fond (Radio/Codes)",
  "Lutte contre la poussière : Abattage et Arrosage",
  "Premiers secours en milieu souterrain",
  "Huiles usagées et déchets dangereux",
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
  const [formTravailleursConsultes, setFormTravailleursConsultes] = useState<string>('');
  const [formSituationTravail, setFormSituationTravail] = useState<'HABITUELLE' | 'INHABITUELLE' | 'URGENCE_POTENTIELLE' | ''>('');
  const [formPersonnesExposees, setFormPersonnesExposees] = useState<('TRAVAILLEURS' | 'INTERVENANTS_EXTERIEURS' | 'VISITEURS' | 'VOISINAGE')[]>([]);

  // ISO 14001:2026 6.1.2 form states
  const [formEtapeCycleDeVie, setFormEtapeCycleDeVie] = useState<EtapeCycleDeVie | ''>('');
  const [formConditionFonctionnement, setFormConditionFonctionnement] = useState<'NORMALE' | 'ANORMALE' | 'URGENCE' | ''>('');
  const [formMaitriseOuInfluence, setFormMaitriseOuInfluence] = useState<'MAITRISE' | 'INFLUENCE' | ''>('');
  const [formAspectSignificatif, setFormAspectSignificatif] = useState<'NON_EVALUE' | 'SIGNIFICATIF' | 'NON_SIGNIFICATIF'>('NON_EVALUE');
  const [formCritereSignificativite, setFormCritereSignificativite] = useState<string>('');
  const [formSignificativiteError, setFormSignificativiteError] = useState<string | null>(null);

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
    setFormTravailleursConsultes('');
    setFormSituationTravail('');
    setFormPersonnesExposees([]);
    setFormEtapeCycleDeVie('');
    setFormConditionFonctionnement('');
    setFormMaitriseOuInfluence('');
    setFormAspectSignificatif('NON_EVALUE');
    setFormCritereSignificativite('');
    setFormSignificativiteError(null);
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
    setFormTravailleursConsultes(r.travailleursConsultes || '');
    setFormSituationTravail(r.situationTravail || '');
    setFormPersonnesExposees(r.personnesExposees || []);
    setFormEtapeCycleDeVie(r.etapeCycleDeVie || '');
    setFormConditionFonctionnement(r.conditionFonctionnement || '');
    setFormMaitriseOuInfluence(r.maitriseOuInfluence || '');
    setFormAspectSignificatif(
      r.aspectSignificatif === true ? 'SIGNIFICATIF' : r.aspectSignificatif === false ? 'NON_SIGNIFICATIF' : 'NON_EVALUE'
    );
    setFormCritereSignificativite(r.critereSignificativite || '');
    setFormSignificativiteError(null);
    setIsModalOpen(true);
  };

  const [deleteTarget, setDeleteTarget] = useState<RisqueRegistre | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDelete = (r: RisqueRegistre) => {
    setDeleteTarget(r);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const mesuresArray = formMesuresText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const isEnv = formTypeRisque === 'ENVIRONNEMENT';
    const hasSource = isEnv && formClauseOrigine && formSourceReference.trim();

    // Validation: si aspect est évalué (significatif ou non significatif), le critère est obligatoire (≥10 car.)
    if (isEnv && formAspectSignificatif !== 'NON_EVALUE') {
      if (!formCritereSignificativite || formCritereSignificativite.trim().length < 10) {
        setFormSignificativiteError("Le critère de significativité retenu est obligatoire et doit comporter au moins 10 caractères.");
        return;
      }
    }
    setFormSignificativiteError(null);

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
      natureRisqueOpportunite: formNatureRisqueOpp,
      travailleursConsultes: formTravailleursConsultes.trim() || undefined,
      situationTravail: formTypeRisque === 'SECURITE' ? (formSituationTravail || undefined) : undefined,
      personnesExposees: formTypeRisque === 'SECURITE' && formPersonnesExposees.length > 0 ? formPersonnesExposees : undefined,
      etapeCycleDeVie: isEnv && formEtapeCycleDeVie ? formEtapeCycleDeVie : undefined,
      conditionFonctionnement: isEnv && formConditionFonctionnement ? formConditionFonctionnement : undefined,
      maitriseOuInfluence: isEnv && formMaitriseOuInfluence ? formMaitriseOuInfluence : undefined,
      aspectSignificatif: isEnv && formAspectSignificatif !== 'NON_EVALUE' ? (formAspectSignificatif === 'SIGNIFICATIF') : undefined,
      critereSignificativite: isEnv && formAspectSignificatif !== 'NON_EVALUE' && formCritereSignificativite.trim() ? formCritereSignificativite.trim() : undefined,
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
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Opportunité S&ST identifiée *' : 'Danger identifié *'),
    dangerPlaceholder: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Ex: Fuite d\'huile d\'engins, consommation d\'eau de foration, poussières...'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Automatisation de la saisie des rapports, fidélisation client...' : 'Ex: Retard d\'avancement vs planning, non-respect du plan de tir...')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Adapter le poste de travail aux travailleurs, éliminer un danger à la source, améliorer l\'ergonomie d\'un poste...' : 'Ex: Chutes de pierres / Gaz toxiques CO-NO2...'),
    consequence: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Impact environnemental potentiel *'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Bénéfice attendu (satisfaction / efficience) *' : 'Impact sur la satisfaction client / non-conformité *')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Bénéfice S&ST attendu *' : 'Conséquence potentielle *'),
    consequencePlaceholder: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Ex: Contamination locale des sols, empoussièrement des galeries, gaspillage d\'eau...'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Gain de 2h/jour par agent, zéro réclamation sur les rapports...' : 'Ex: Réclamation du donneur d\'ordre, pénalités contractuelles de retard, perte de confiance client...')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Réduction de la pénibilité physique, élimination de l\'exposition, diminution des risques d\'accidents...' : 'Ex: Écrasement, traumatisme, intoxication...'),
    titreEvaluation: formTypeRisque === 'ENVIRONNEMENT'
      ? '1. Évaluation Initiale de la Significativité (Sans Mesures)'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? '1. Évaluation du Potentiel de l\'Opportunité' : '1. Évaluation Initiale du Risque Qualité (Sans Mesures)')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? '1. Évaluation du Potentiel de l\'Opportunité S&ST' : '1. Évaluation Initiale du Risque (Sans Mesures)'),
    mesures: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Mesures de maîtrise opérationnelle environnementale (une par ligne)'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Actions pour exploiter l\'opportunité (une par ligne)' : 'Dispositions préventives et contrôles qualité (une par ligne)')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Actions pour exploiter l\'opportunité S&ST (une par ligne)' : 'Mesures de maîtrise appliquées (une par ligne)'),
    mesuresPlaceholder: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Ex: Bacs de rétention étanches sous compresseurs\nPompage des venues d\'eau vers réseau donneur d\'ordre\nArrosage des pistes et foration sous eau'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Déploiement de la tablette de saisie terrain\nFormation des opérateurs de quart\nRevue mensuelle du tableau de bord' : 'Ex: Étalonnage mensuel des instruments topo\nDouble contrôle du plan de tir avant exécution\nCheck-list de fin de poste')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Adapter le poste de travail aux travailleurs\nÉliminer un danger à la source\nAméliorer l\'ergonomie d\'un poste' : 'Ex: Port du casque avec jugulaire\nContrôle obligatoire à la barre à purger\nPose de boulons d\'ancrage')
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
    <div className="space-y-6 pb-12 text-slate-900">
      {/* HEADER BANNER EXCELLENCE */}
      <div 
        className="rounded-[2.5rem] p-6 sm:p-8 border border-[#D4AF37]/40 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden text-white transition-all duration-300"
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
              ISO 45001 (6.1.2) • ISO 14001 (6.1.2) • ISO 9001 (6.1)
            </span>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wider uppercase leading-none flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <span>Registre des Risques & Aspects QHSE</span>
            </h1>
            <p className="text-amber-100/90 font-bold max-w-3xl text-xs sm:text-sm mt-3 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Identification des dangers, évaluation des risques et aspects environnementaux/qualité, et suivi des mesures de maîtrise par chantier minier.
            </p>
          </div>
        </div>

        <button
          onClick={handleOpenNew}
          className="relative z-10 flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:shadow-xl transition-all cursor-pointer self-start md:self-auto shrink-0 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Nouveau Risque Identifié
        </button>
      </div>

      {/* FILTRES ET STATISTIQUES RAPIDES */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#D4AF37]" />
            <span className="text-xs font-bold uppercase text-slate-500">Site :</span>
            <select
              value={filterSite}
              onChange={(e) => setFilterSite(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none focus:border-[#D4AF37]"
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
            <span className="text-xs font-bold uppercase text-slate-500">Type :</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="TOUS">Tous types (QHSE)</option>
              <option value="SECURITE">Sécurité (ISO 45001)</option>
              <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
              <option value="QUALITE">Qualité (ISO 9001)</option>
            </select>
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200">
            <span className="text-slate-500">Total :</span>
            <strong className="text-slate-900 font-mono">{risques.length}</strong>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200">
            <span className="text-rose-600">Critiques (≥ 9) :</span>
            <strong className="text-rose-700 font-mono">
              {risques.filter(r => (r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle)) >= 9).length}
            </strong>
          </div>
        </div>
      </div>

      {/* TABLEAU DES RISQUES */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 bg-white rounded-3xl border border-slate-200 shadow-sm animate-pulse">
          Chargement du registre des risques...
        </div>
      ) : risques.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <ShieldAlert className="w-12 h-12 text-slate-400 mx-auto" />
          <p className="text-slate-600 text-sm font-semibold">Aucun risque enregistré pour ce filtre.</p>
          <button
            onClick={handleOpenNew}
            className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-slate-950 text-xs font-black uppercase tracking-wider hover:bg-[#c49f2e] transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Ajouter un premier risque
          </button>
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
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
              <tbody className="divide-y divide-slate-100">
                {risques.map((r) => {
                  const critInit = r.criticiteInitiale ?? (r.probabiliteInitiale * r.graviteInitiale);
                  const critRes = r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle);
                  const isRetard = r.dateProchaineRevision && r.dateProchaineRevision < todayStr;
                  const capa = r.planActionId ? allCapas.find(p => p.id === r.planActionId) : null;

                  return (
                    <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 space-y-1 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-black uppercase text-[10px] border border-slate-200">
                            {r.site}
                          </span>
                          {getTypeRisqueBadge(r.typeRisque)}
                          {r.natureRisqueOpportunite === 'OPPORTUNITE' && (
                            <span className="inline-block px-2 py-0.5 rounded bg-cyan-50 text-cyan-700 border border-cyan-200 font-bold uppercase text-[10px]">
                              OPPORTUNITÉ
                            </span>
                          )}
                          {r.typeRisque === 'ENVIRONNEMENT' && r.aspectSignificatif !== undefined && (
                            r.aspectSignificatif ? (
                              <span className="inline-block px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[10px]">
                                Significatif
                              </span>
                            ) : (
                              <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-300 font-bold text-[10px]">
                                Non significatif
                              </span>
                            )
                          )}
                        </div>
                        <p className="font-bold text-slate-900 block">{r.categorie}</p>
                        {r.documentDirLie && (
                          <p className="text-[10px] text-slate-500 italic">DIR: {r.documentDirLie}</p>
                        )}
                      </td>

                      <td className="p-4 space-y-1 align-top max-w-xs">
                        <p className="font-bold text-rose-600 text-sm">{r.dangerIdentifie}</p>
                        <p className="text-slate-600 text-[11px]"><strong className="text-slate-800">Activité :</strong> {r.activiteConcernee}</p>
                        <p className="text-slate-500 text-[10px]"><strong className="text-slate-700">Conséquence :</strong> {r.consequencePotentielle}</p>
                        {r.situationTravail && (
                          <p className="text-[10px] text-indigo-700 bg-indigo-50 rounded px-1.5 py-0.5 inline-block border border-indigo-200 mr-1">
                            ⚙️ Situation : {r.situationTravail === 'HABITUELLE' ? 'Habituelle' : r.situationTravail === 'INHABITUELLE' ? 'Inhabituelle' : 'Urgence potentielle'}
                          </p>
                        )}
                        {r.personnesExposees && r.personnesExposees.length > 0 && (
                          <p className="text-[10px] text-amber-800 bg-amber-50 rounded px-1.5 py-0.5 inline-block border border-amber-200">
                            🛡️ Exposés : {r.personnesExposees.map(p => p === 'TRAVAILLEURS' ? 'Travailleurs' : p === 'INTERVENANTS_EXTERIEURS' ? 'Intervenants ext.' : p === 'VISITEURS' ? 'Visiteurs' : 'Voisinage').join(', ')}
                          </p>
                        )}
                        {r.travailleursConsultes && (
                          <p className="text-[10px] text-emerald-700 bg-emerald-50 rounded px-1.5 py-0.5 inline-block border border-emerald-200">
                            👥 Consultés (§5.4 e 2) : {r.travailleursConsultes}
                          </p>
                        )}
                        {r.typeRisque === 'ENVIRONNEMENT' && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {r.etapeCycleDeVie && (
                              <span className="text-[10px] text-teal-700 bg-teal-50 rounded px-1.5 py-0.5 border border-teal-200" title={ETAPES_CYCLE_DE_VIE_LABELS[r.etapeCycleDeVie] || r.etapeCycleDeVie}>
                                🔄 {r.etapeCycleDeVie === 'ACHATS_APPROVISIONNEMENT' ? 'Achats' : r.etapeCycleDeVie === 'ACTIVITE_GALERIE' ? 'Galerie' : r.etapeCycleDeVie === 'LOGISTIQUE_MATERIEL' ? 'Logistique' : 'Fin de vie'}
                              </span>
                            )}
                            {r.conditionFonctionnement && (
                              <span className="text-[10px] text-sky-700 bg-sky-50 rounded px-1.5 py-0.5 border border-sky-200">
                                ⚡ {r.conditionFonctionnement === 'NORMALE' ? 'Normale' : r.conditionFonctionnement === 'ANORMALE' ? 'Anormale' : 'Urgence'}
                              </span>
                            )}
                            {r.maitriseOuInfluence && (
                              <span className="text-[10px] text-emerald-700 bg-emerald-50 rounded px-1.5 py-0.5 border border-emerald-200">
                                🎯 {r.maitriseOuInfluence === 'MAITRISE' ? 'Maîtrisé' : 'Influencé'}
                              </span>
                            )}
                            {r.critereSignificativite && (
                              <span className="text-[10px] text-slate-600 bg-slate-50 rounded px-1.5 py-0.5 border border-slate-200 block w-full truncate" title={r.critereSignificativite}>
                                Critère : {r.critereSignificativite}
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="p-4 text-center align-top whitespace-nowrap">
                        <div className="space-y-1">
                          <span className="text-slate-500 font-mono text-[11px]">{r.probabiliteInitiale} × {r.graviteInitiale} =</span>
                          <div>{getCriticiteBadge(critInit)}</div>
                        </div>
                      </td>

                      <td className="p-4 align-top max-w-xs space-y-2">
                        {Array.isArray(r.mesuresMaitrise) && r.mesuresMaitrise.length > 0 ? (
                          <ul className="list-disc list-inside space-y-0.5 text-slate-700 text-[11px]">
                            {r.mesuresMaitrise.map((m, idx) => (
                              <li key={idx} className="truncate">{m}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-slate-400 italic">Aucune mesure spécifiée</span>
                        )}

                        {capa && (
                          <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-[10px] space-y-0.5">
                            <span className="text-amber-800 font-bold block">CAPA Lié :</span>
                            <p className="text-slate-700 truncate">{capa.description}</p>
                          </div>
                        )}
                      </td>

                      <td className="p-4 text-center align-top whitespace-nowrap">
                        <div className="space-y-1">
                          <span className="text-slate-500 font-mono text-[11px]">{r.probabiliteResiduelle} × {r.graviteResiduelle} =</span>
                          <div>{getCriticiteBadge(critRes)}</div>
                        </div>
                      </td>

                      <td className="p-4 align-top space-y-1 whitespace-nowrap">
                        <p className="text-slate-900 font-semibold">{r.responsable}</p>
                        <p className="text-slate-500 text-[10px]">Évalué le: {r.dateEvaluation}</p>
                        <p className={`text-[10px] font-bold ${isRetard ? 'text-rose-600' : 'text-emerald-600'}`}>
                          Révision: {r.dateProchaineRevision} {isRetard && '(EN RETARD)'}
                        </p>
                      </td>

                      <td className="p-4 text-center align-top whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            onClick={() => handleOpenEdit(r)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
                            title="Éditer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          {isAdmin && (
                            <button
                              onClick={() => handleDelete(r)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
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
                    list="categories-risques-suggestions"
                    value={formCategorie}
                    onChange={(e) => setFormCategorie(e.target.value)}
                    placeholder="Ex: Soutènement / Purge, Eaux de galerie, Contrôle qualité..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                  <datalist id="categories-risques-suggestions">
                    <option value="Soutènement / Purge" />
                    <option value="Chutes de pierres / Éboulement" />
                    <option value="Tir & Explosifs" />
                    <option value="Gaz miniers & Aérage" />
                    <option value="Circulation & Engins" />
                    <option value="Travail en hauteur" />
                    <option value="Électricité & Énergie" />
                    <option value="Manutention manuelle & Ergonomie" />
                    <option value="Organisation du travail" />
                    <option value="Charge de travail et horaires" />
                    <option value="Relations de travail (harcèlement, intimidation)" />
                    <option value="Facteurs humains" />
                    <option value="Culture de sécurité" />
                    <option value="Eaux de galerie (pompage vers le point désigné)" />
                    <option value="Contrôle qualité" />
                  </datalist>
                </div>
              </div>

              {/* SECTION SÉCURITÉ ISO 45001:2018 (Clauses 6.1.2.1/2 Risques & 6.1.2.3 Opportunités S&ST) */}
              {formTypeRisque === 'SECURITE' && (
                <div className="p-4 bg-rose-950/20 border border-rose-500/30 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-rose-400 uppercase tracking-wider text-[11px] block">
                        Exigence ISO 45001:2018 — Clauses 6.1.2.1/2 (Risques S&ST) & 6.1.2.3 (Opportunités S&ST)
                      </span>
                      <p className="text-[11px] text-slate-400">
                        Distinction formelle entre risques pour la S&ST et opportunités pour la S&ST (ex: adapter le poste aux travailleurs, éliminer un danger à la source, ergonomie)
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Nature de l&apos;élément *</label>
                      <select
                        value={formNatureRisqueOpp}
                        onChange={(e) => setFormNatureRisqueOpp(e.target.value as 'RISQUE' | 'OPPORTUNITE')}
                        className="w-full bg-slate-900 border border-rose-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-400"
                      >
                        <option value="RISQUE">Risque S&ST (Clauses 6.1.2.1 & 6.1.2.2)</option>
                        <option value="OPPORTUNITE">Opportunité S&ST (Clause 6.1.2.3)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">
                        {formNatureRisqueOpp === 'OPPORTUNITE' ? "Axe d'opportunité S&ST" : "Origine / Contexte"}
                      </label>
                      <input
                        type="text"
                        value={formSourceReference}
                        onChange={(e) => setFormSourceReference(e.target.value)}
                        placeholder={formNatureRisqueOpp === 'OPPORTUNITE' ? "Ex: Adapter le poste de travail, éliminer le danger à la source..." : "Ex: Front de taille, méthode de tir..."}
                        className="w-full bg-slate-900 border border-rose-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-400 placeholder:text-slate-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION ENVIRONNEMENT ISO 14001:2026 */}
              {formTypeRisque === 'ENVIRONNEMENT' && (
                <div className="space-y-4">
                  {/* Bloc Clause 6.1.4 (Risques & Opportunités + Traçabilité) */}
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
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">Nature de l&apos;élément *</label>
                        <select
                          value={formNatureRisqueOpp}
                          onChange={(e) => setFormNatureRisqueOpp(e.target.value as 'RISQUE' | 'OPPORTUNITE')}
                          className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-400 text-sm"
                        >
                          <option value="RISQUE">Risque environnemental</option>
                          <option value="OPPORTUNITE">Opportunité environnementale</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">Clause d&apos;origine</label>
                        <select
                          value={formClauseOrigine}
                          onChange={(e) => setFormClauseOrigine(e.target.value as any)}
                          className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-400 text-sm"
                        >
                          <option value="">-- Non spécifiée (Optionnel) --</option>
                          <option value="4.1">4.1 Contexte</option>
                          <option value="4.2">4.2 Parties intéressées</option>
                          <option value="6.1.2">6.1.2 Aspects environnementaux</option>
                          <option value="6.1.3">6.1.3 Obligations de conformité</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">
                          Référence source {formClauseOrigine === '4.1' && '(Condition 4.1)'}
                        </label>
                        {formClauseOrigine === '4.1' ? (
                          (() => {
                            const ctx = db.getContexteEnvironnemental(formSite);
                            const conditionsOui = (ctx?.conditions || []).filter((c) => c.pertinence === 'OUI');
                            if (conditionsOui.length === 0) {
                              return (
                                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                                  Déterminez d&apos;abord les conditions environnementales dans la page Cartographie des processus
                                </div>
                              );
                            }
                            return (
                              <select
                                value={formSourceReference}
                                onChange={(e) => setFormSourceReference(e.target.value)}
                                className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-400 text-sm"
                              >
                                <option value="">-- Sélectionner la condition environnementale déterminée --</option>
                                {conditionsOui.map((c) => (
                                  <option key={c.code} value={c.code}>
                                    {c.libelle ? `${c.libelle} (${c.code})` : c.code}
                                  </option>
                                ))}
                              </select>
                            );
                          })()
                        ) : (
                          <input
                            type="text"
                            value={formSourceReference}
                            onChange={(e) => setFormSourceReference(e.target.value)}
                            placeholder="Ex: Analyse de contexte 4.1, Registre des PI 4.2..."
                            className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-400 placeholder:text-slate-500 text-sm"
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bloc Aspect environnemental (ISO 14001 6.1.2) */}
                  <div className="p-4 bg-teal-950/20 border border-teal-500/30 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-teal-400 uppercase tracking-wider text-[11px] block">
                          Aspect environnemental (ISO 14001 6.1.2)
                        </span>
                        <p className="text-[11px] text-slate-400">
                          Perspective de cycle de vie, conditions de fonctionnement, maîtrise/influence et significativité
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Étape du cycle de vie */}
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">Étape du cycle de vie</label>
                        <select
                          value={formEtapeCycleDeVie}
                          onChange={(e) => setFormEtapeCycleDeVie(e.target.value as any)}
                          className="w-full bg-slate-900 border border-teal-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-teal-400 text-sm"
                        >
                          <option value="">Non renseignée</option>
                          {ETAPES_CYCLE_DE_VIE.map((etape) => (
                            <option key={etape} value={etape}>
                              {ETAPES_CYCLE_DE_VIE_LABELS[etape]}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Condition de fonctionnement */}
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">Condition de fonctionnement</label>
                        <select
                          value={formConditionFonctionnement}
                          onChange={(e) => setFormConditionFonctionnement(e.target.value as any)}
                          className="w-full bg-slate-900 border border-teal-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-teal-400 text-sm"
                        >
                          <option value="">Non spécifiée</option>
                          <option value="NORMALE">Normale</option>
                          <option value="ANORMALE">Anormale</option>
                          <option value="URGENCE">Situation d&apos;urgence</option>
                        </select>
                      </div>

                      {/* Maîtrisé ou influencé */}
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">Maîtrisé ou influencé par Hydromines</label>
                        <select
                          value={formMaitriseOuInfluence}
                          onChange={(e) => setFormMaitriseOuInfluence(e.target.value as any)}
                          className="w-full bg-slate-900 border border-teal-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-teal-400 text-sm"
                        >
                          <option value="">Non spécifié</option>
                          <option value="MAITRISE">Maîtrisé</option>
                          <option value="INFLUENCE">Influencé</option>
                        </select>
                      </div>
                    </div>

                    {/* Évaluation de la significativité & critère */}
                    <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3">
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">
                          Évaluation de la significativité (ISO 14001 §6.1.2)
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setFormAspectSignificatif('NON_EVALUE');
                              setFormSignificativiteError(null);
                            }}
                            className={`p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                              formAspectSignificatif === 'NON_EVALUE'
                                ? 'bg-slate-800 text-white border-slate-600 ring-2 ring-slate-500/50'
                                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
                            }`}
                          >
                            ⚪ Non encore évalué
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormAspectSignificatif('SIGNIFICATIF');
                              setFormSignificativiteError(null);
                            }}
                            className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                              formAspectSignificatif === 'SIGNIFICATIF'
                                ? 'bg-rose-950/60 text-rose-300 border-rose-500 ring-2 ring-rose-500/50'
                                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-rose-400'
                            }`}
                          >
                            🔴 Aspect significatif
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormAspectSignificatif('NON_SIGNIFICATIF');
                              setFormSignificativiteError(null);
                            }}
                            className={`p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                              formAspectSignificatif === 'NON_SIGNIFICATIF'
                                ? 'bg-slate-700 text-slate-200 border-slate-500 ring-2 ring-slate-500/50'
                                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
                            }`}
                          >
                            🔘 Évalué non significatif
                          </button>
                        </div>
                      </div>

                      {formAspectSignificatif !== 'NON_EVALUE' && (
                        <div className="space-y-1.5 pt-1">
                          <label className="block text-slate-300 font-semibold text-xs">
                            Critère de significativité retenu * <span className="text-slate-400 font-normal">(minimum 10 caractères)</span>
                          </label>
                          <input
                            type="text"
                            value={formCritereSignificativite}
                            onChange={(e) => {
                              setFormCritereSignificativite(e.target.value);
                              if (e.target.value.trim().length >= 10) {
                                setFormSignificativiteError(null);
                              }
                            }}
                            placeholder="Ex: Criticité brute ≥ 9, obligation légale de rejet, plainte riverains..."
                            className="w-full bg-slate-900 border border-teal-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-teal-400 placeholder:text-slate-500 text-sm"
                          />
                          {formSignificativiteError && (
                            <p className="text-xs text-rose-400 font-medium">
                              ⚠️ {formSignificativiteError}
                            </p>
                          )}
                          <p className="text-[11px] text-slate-400">
                            Précisez la règle décisionnelle ayant conduit à classer cet aspect comme {formAspectSignificatif === 'SIGNIFICATIF' ? 'significatif' : 'non significatif'}.
                          </p>
                        </div>
                      )}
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

                {formTypeRisque === 'SECURITE' && (
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-rose-400 text-xs uppercase tracking-wider">
                        ISO 45001 §6.1.2.1 — Situation de travail & Personnes concernées
                      </span>
                      <span className="text-[10px] text-slate-500">Optionnel</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 font-semibold mb-1 text-sm">
                          Situation de travail (ISO 45001 §6.1.2.1 b, d)
                        </label>
                        <select
                          value={formSituationTravail}
                          onChange={(e) => setFormSituationTravail(e.target.value as any)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500 text-sm"
                        >
                          <option value="">Sélectionner une situation...</option>
                          <option value="HABITUELLE">Habituelle</option>
                          <option value="INHABITUELLE">Inhabituelle</option>
                          <option value="URGENCE_POTENTIELLE">Situation d'urgence potentielle</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-400 font-semibold mb-1 text-sm">
                          Personnes exposées (ISO 45001 §6.1.2.1 e)
                        </label>
                        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                          {[
                            { id: 'TRAVAILLEURS', label: 'Travailleurs' },
                            { id: 'INTERVENANTS_EXTERIEURS', label: 'Intervenants extérieurs' },
                            { id: 'VISITEURS', label: 'Visiteurs' },
                            { id: 'VOISINAGE', label: 'Voisinage du lieu de travail' }
                          ].map(item => (
                            <label key={item.id} className="flex items-center space-x-1.5 cursor-pointer text-slate-300 hover:text-white">
                              <input
                                type="checkbox"
                                checked={formPersonnesExposees.includes(item.id as any)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setFormPersonnesExposees([...formPersonnesExposees, item.id as any]);
                                  } else {
                                    setFormPersonnesExposees(formPersonnesExposees.filter(x => x !== item.id));
                                  }
                                }}
                                className="rounded border-slate-700 bg-slate-900 text-rose-600 focus:ring-rose-500"
                              />
                              <span>{item.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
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

              {/* Consultation des travailleurs (ISO 45001 §5.4 e 2) */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                <label className="block text-slate-400 font-semibold mb-1">
                  Travailleurs consultés sur l'évaluation (5.4 e 2)
                </label>
                <textarea
                  rows={2}
                  value={formTravailleursConsultes}
                  onChange={(e) => setFormTravailleursConsultes(e.target.value)}
                  placeholder="Noms, fonctions ou représentants non-encadrants consultés lors de l'identification et l'évaluation..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500 text-xs"
                />
                <p className="text-[10px] text-slate-500 italic">
                  Traçabilité ISO 45001 §5.4 e 2 : consultation des travailleurs non encadrants (min. 5 caractères pour validation du ratio).
                </p>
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

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTarget && (
        <DemandeSuppressionModal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          collection="registre_risques"
          recordId={deleteTarget.id}
          libelle={deleteTarget.activiteProcessus ? `${deleteTarget.activiteProcessus} — ${deleteTarget.dangerAspect}` : deleteTarget.dangerAspect}
          site={deleteTarget.site}
          currentUser={currentUser}
          onDirectDelete={async () => {
            const ok = await db.deleteRisqueRegistre(deleteTarget.id);
            if (ok) {
              loadData();
            }
            return ok;
          }}
          onSuccess={(msg) => {
            showToast(msg);
            loadData();
          }}
        />
      )}

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-[300] bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 text-xs font-bold flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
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
  const [formRessourcesNecessaires, setFormRessourcesNecessaires] = useState('');
  const [formDateCommunication, setFormDateCommunication] = useState('');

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
    setFormRessourcesNecessaires('');
    setFormDateCommunication('');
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
    setFormRessourcesNecessaires(obj.ressourcesNecessaires || '');
    setFormDateCommunication(obj.dateCommunication || '');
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
        statut: formStatut,
        ressourcesNecessaires: formRessourcesNecessaires.trim(),
        dateCommunication: formDateCommunication.trim()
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
        statut: formStatut,
        ressourcesNecessaires: formRessourcesNecessaires.trim(),
        dateCommunication: formDateCommunication.trim()
      });
    }
    setIsModalOpen(false);
    loadData();
  };

  const [deleteTarget, setDeleteTarget] = useState<ObjectifCible | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDelete = (obj: ObjectifCible) => {
    setDeleteTarget(obj);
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
    <div className="space-y-6 pb-12 text-slate-900">
      {/* 1. Header Section - Excellence Banner */}
      <div 
        className="rounded-[2.5rem] p-6 sm:p-8 border border-[#D4AF37]/40 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden text-white transition-all duration-300"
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
              ISO 45001 / ISO 14001 / ISO 9001 • Clause 6.2
            </span>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wider uppercase leading-none flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <Target className="w-7 h-7" />
              </div>
              <span>Objectifs & Cibles QHSE</span>
            </h1>
            <p className="text-amber-100/90 font-bold max-w-3xl text-xs sm:text-sm mt-3 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Planification des actions pour atteindre les objectifs QHSE et suivi des indicateurs clés de performance par chantier minier.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          <select
            value={filterSite}
            onChange={(e) => setFilterSite(e.target.value)}
            className="bg-white/95 border border-[#D4AF37]/40 rounded-xl px-4 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#D4AF37] cursor-pointer shadow-sm"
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
            className="bg-white/95 border border-[#D4AF37]/40 rounded-xl px-4 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#D4AF37] cursor-pointer shadow-sm"
          >
            <option value="TOUS">Tous types (QHSE)</option>
            <option value="SECURITE">Sécurité (ISO 45001)</option>
            <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
            <option value="QUALITE">Qualité (ISO 9001)</option>
          </select>

          <button
            onClick={handleOpenCreate}
            className="flex items-center space-x-2 bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg hover:shadow-xl transition cursor-pointer active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvel Objectif QHSE</span>
          </button>
        </div>
      </div>

      {/* STATS OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Objectifs</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{totalObj}</div>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs text-sky-600 font-bold uppercase tracking-wider">En Cours</div>
          <div className="text-2xl font-black text-sky-600 mt-1">{enCoursObj}</div>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs text-emerald-600 font-bold uppercase tracking-wider">Atteints</div>
          <div className="text-2xl font-black text-emerald-600 mt-1">{atteintsObj}</div>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs text-amber-600 font-bold uppercase tracking-wider">Suivi Inactif (&gt;3 mois)</div>
          <div className="text-2xl font-black text-amber-600 mt-1">{enRetardMaj}</div>
        </div>
      </div>

      {/* MAIN LIST / CARDS */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Liste des Objectifs & Progression</h2>
          <span className="text-xs text-slate-500">{objectifs.length} objectif(s) affiché(s)</span>
        </div>

        {objectifs.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Target className="w-12 h-12 mx-auto mb-3 text-slate-400 opacity-60" />
            <p className="text-base font-semibold text-slate-700">Aucun objectif QHSE enregistré pour ce filtre.</p>
            <p className="text-xs text-slate-400 mt-1">Cliquez sur &quot;Nouvel Objectif QHSE&quot; pour définir une cible mesurable.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {objectifs.map((obj) => {
              const progress = calculateProgress(obj.valeurActuelle, obj.valeurCible);
              const isOverdue = obj.statut === 'EN_COURS' && obj.dateEcheance < todayStr;
              const isLaggingMaj = obj.statut === 'EN_COURS' && (!obj.dateDerniereMaj || obj.dateDerniereMaj < threeMonthsAgoStr);

              return (
                <div key={obj.id} className="p-5 hover:bg-slate-50/60 transition">
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg text-xs font-black bg-slate-100 text-slate-800 border border-slate-200">
                          {obj.site}
                        </span>
                        {getTypeRisqueBadge(obj.typeRisque)}
                        <span className="text-xs font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                          Clause {obj.clauseLiee || '6.2'}
                        </span>
                        {getStatusBadge(obj.statut)}
                        {isOverdue && (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-50 text-rose-600 border border-rose-200">
                            Échéance dépassée
                          </span>
                        )}
                        {isLaggingMaj && (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            Non révisé &gt; 3 mois
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-slate-900">{obj.intitule}</h3>

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-slate-500">
                        <div>
                          <span className="text-slate-400">Indicateur:</span> <span className="text-slate-800 font-semibold">{obj.indicateur}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Responsable:</span> <span className="text-slate-800 font-semibold">{obj.responsable}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Échéance:</span> <span className="text-slate-800 font-semibold">{obj.dateEcheance}</span>
                        </div>
                      </div>

                      {/* CAPA liés */}
                      {obj.planActionIds && obj.planActionIds.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-xs text-slate-500 font-semibold">Plans d&apos;actions liés:</span>
                          {obj.planActionIds.map(capaId => {
                            const found = allCapas.find(c => c.id === capaId);
                            return (
                              <span key={capaId} className="px-2 py-0.5 rounded text-xs bg-slate-100 text-slate-700 border border-slate-200">
                                {found ? `[${found.site}] ${found.description.slice(0, 30)}...` : capaId}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {/* Ressources et Communication (Clause 6.2) */}
                      {(obj.ressourcesNecessaires || obj.dateCommunication) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-1">
                          {obj.ressourcesNecessaires && (
                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                              <span className="text-slate-400 block text-[10px] font-semibold uppercase">Ressources allouées (6.2.2 b):</span>
                              <span className="text-slate-700 font-medium">{obj.ressourcesNecessaires}</span>
                            </div>
                          )}
                          {obj.dateCommunication && (
                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                              <span className="text-slate-400 block text-[10px] font-semibold uppercase">Communication aux travailleurs (6.2.1 e):</span>
                              <span className="text-emerald-700 font-semibold">Diffusé le {obj.dateCommunication}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* PROGRESS BAR & ACTIONS */}
                    <div className="w-full lg:w-72 flex flex-col justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-slate-500 font-semibold">Progression</span>
                          <span className="text-slate-900 font-black">{obj.valeurActuelle} / {obj.valeurCible} {obj.uniteCible} ({progress}%)</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              obj.statut === 'ATTEINT'
                                ? 'bg-emerald-500'
                                : obj.statut === 'NON_ATTEINT'
                                ? 'bg-rose-500'
                                : obj.statut === 'ABANDONNE'
                                ? 'bg-slate-400'
                                : 'bg-sky-500'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                          <span>Début: {obj.dateDebut}</span>
                          <span>Màj: {obj.dateDerniereMaj || obj.createdAt.slice(0, 10)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                        <button
                          onClick={() => handleOpenQuickUpdate(obj)}
                          className="px-2.5 py-1 text-xs font-bold rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 transition cursor-pointer"
                          title="Mise à jour rapide de la valeur et statut"
                        >
                          Progression
                        </button>
                        <button
                          onClick={() => handleOpenEdit(obj)}
                          className="p-1 text-slate-500 hover:text-slate-800 transition cursor-pointer"
                          title="Modifier"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(obj)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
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
        <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-8 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-sky-50 text-sky-600 rounded-xl border border-sky-100">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {editingObjectif ? 'Modifier l\'Objectif QHSE' : 'Créer un Objectif QHSE'}
                  </h3>
                  <p className="text-xs text-slate-500">Clause ISO 45001 / ISO 14001 / ISO 9001 - 6.2 Planification des objectifs mesurables</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-900 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Chantier / Site *</label>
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
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  >
                    <option value="SMI">SMI</option>
                    <option value="OUMEJRANE">Oumejrane</option>
                    <option value="KOUDIA">Koudia</option>
                    <option value="OUANSIMI">Ouansimi</option>
                    <option value="BOU-AZZER">Bou-AZZER</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Type d&apos;objectif *</label>
                  <select
                    value={formTypeRisque}
                    onChange={(e) => {
                      const newType = e.target.value as 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE';
                      setFormTypeRisque(newType);
                      if (!editingObjectif) {
                        setFormClauseLiee(CLAUSES_PAR_NORME[newType][0].value);
                      }
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  >
                    <option value="SECURITE">Sécurité (ISO 45001)</option>
                    <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
                    <option value="QUALITE">Qualité (ISO 9001)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Clause ISO liée</label>
                  <select
                    value={formClauseLiee}
                    onChange={(e) => setFormClauseLiee(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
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
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Intitulé de l&apos;Objectif *</label>
                <input
                  type="text"
                  required
                  value={formIntitule}
                  onChange={(e) => setFormIntitule(e.target.value)}
                  placeholder="Ex: Réduire le taux de fréquence des accidents avec arrêt à zéro"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Indicateur de mesure *</label>
                <input
                  type="text"
                  required
                  value={formIndicateur}
                  onChange={(e) => setFormIndicateur(e.target.value)}
                  placeholder="Ex: Taux de Fréquence TF, Nombre de sensibilisations, Taux de conformité VGP"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Valeur Cible *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formValeurCible}
                    onChange={(e) => setFormValeurCible(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Unité Cible *</label>
                  <input
                    type="text"
                    required
                    value={formUniteCible}
                    onChange={(e) => setFormUniteCible(e.target.value)}
                    placeholder="%, h, ppm, accidents"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Valeur Actuelle *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formValeurActuelle}
                    onChange={(e) => setFormValeurActuelle(Number(e.target.value))}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Date de début *</label>
                  <input
                    type="date"
                    required
                    value={formDateDebut}
                    onChange={(e) => setFormDateDebut(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Date d&apos;échéance cible *</label>
                  <input
                    type="date"
                    required
                    value={formDateEcheance}
                    onChange={(e) => setFormDateEcheance(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Responsable *</label>
                  <input
                    type="text"
                    required
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    placeholder="Ex: Yahya O. (Directeur HSE)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Statut *</label>
                  <select
                    value={formStatut}
                    onChange={(e) => setFormStatut(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  >
                    <option value="EN_COURS">EN COURS</option>
                    <option value="ATTEINT">ATTEINT</option>
                    <option value="NON_ATTEINT">NON ATTEINT</option>
                    <option value="ABANDONNE">ABANDONNÉ</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Ressources nécessaires (6.2.2 b)</label>
                <textarea
                  rows={2}
                  value={formRessourcesNecessaires}
                  onChange={(e) => setFormRessourcesNecessaires(e.target.value)}
                  placeholder="Moyens matériels de fond, détecteurs de gaz, outillage, effectifs qualifiés, budget..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Date de communication aux travailleurs (6.2.1 e)</label>
                <input
                  type="date"
                  value={formDateCommunication}
                  onChange={(e) => setFormDateCommunication(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                />
              </div>

              {/* SÉLECTION MULTIPLE DE PLANS D'ACTIONS CAPA (FILTRÉS STRICTEMENT PAR SITE) */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">
                  Plans d&apos;action CAPA associés (Filtrés sur le site {formSite})
                </label>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 max-h-36 overflow-y-auto space-y-2">
                  {allCapas.filter(c => c.site === formSite).length === 0 ? (
                    <div className="text-xs text-slate-500">Aucun plan d&apos;action CAPA disponible pour le site {formSite}.</div>
                  ) : (
                    allCapas.filter(c => c.site === formSite).map((capa) => {
                      const isChecked = formPlanActionIds.includes(capa.id);
                      return (
                        <label key={capa.id} className="flex items-center space-x-2 text-xs text-slate-700 hover:text-slate-900 cursor-pointer">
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
                            className="rounded bg-white border-slate-300 text-sky-600 focus:ring-0 cursor-pointer"
                          />
                          <span>[{capa.site}] {capa.description.slice(0, 55)}...</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              {/* FOOTER ACTIONS */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold cursor-pointer hover:bg-slate-200 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs uppercase tracking-wider shadow-md cursor-pointer transition-all"
                >
                  {editingObjectif ? 'Enregistrer les modifications' : 'Créer l\'objectif SSE'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTarget && (
        <DemandeSuppressionModal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          collection="objectifs_cibles"
          recordId={deleteTarget.id}
          libelle={deleteTarget.indicateur ? `${deleteTarget.libelle} (${deleteTarget.indicateur})` : deleteTarget.libelle}
          site={deleteTarget.site}
          currentUser={currentUser}
          onDirectDelete={async () => {
            const ok = await db.deleteObjectifCible(deleteTarget.id);
            if (ok) {
              loadData();
            }
            return ok;
          }}
          onSuccess={(msg) => {
            showToast(msg);
            loadData();
          }}
        />
      )}

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-[300] bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 text-xs font-bold flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

export function ChangementsSmeModule() {
  const currentUser = db.getCurrentUser();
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
  const [formCommunication, setFormCommunication] = useState('');
  const [formRevueResultats, setFormRevueResultats] = useState('');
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
    setFormCommunication('');
    setFormRevueResultats('');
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
    setFormCommunication(ch.communicationChangement || '');
    setFormRevueResultats(ch.revueResultats || '');
    setFormDateEvaluation(ch.dateEvaluation);
    setFormDateMiseEnOeuvre(ch.dateMiseEnOeuvre);
    setFormStatut(ch.statut);
    setFormEfficaciteVerifiee(ch.efficaciteVerifiee);
    setFormResponsable(ch.responsable);
    setIsModalOpen(true);
  };

  const [deleteTarget, setDeleteTarget] = useState<ChangementSME | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDelete = (ch: ChangementSME) => {
    setDeleteTarget(ch);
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
      showToast("Veuillez renseigner tous les champs obligatoires (Intitulé, Motif, Conséquences potentielles, Responsable).");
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
        communicationChangement: formCommunication.trim() || undefined,
        revueResultats: formStatut === 'MIS_EN_OEUVRE' ? (formRevueResultats.trim() || undefined) : undefined,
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
        communicationChangement: formCommunication.trim() || undefined,
        revueResultats: formStatut === 'MIS_EN_OEUVRE' ? (formRevueResultats.trim() || undefined) : undefined,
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
    <div className="space-y-8 animate-fade-in text-slate-900 pb-12">
      {/* HEADER BANNER EXCELLENCE */}
      <div 
        className="rounded-[2.5rem] p-6 sm:p-8 border border-[#D4AF37]/40 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden text-white transition-all duration-300"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 w-full">
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[9px] font-black bg-slate-900/60 text-amber-200 px-3.5 py-1.5 rounded-full uppercase tracking-widest backdrop-blur-sm border border-[#D4AF37]/50">
                Standard Haute Sécurité d'Excellence
              </span>
              <span className="text-[9px] font-black bg-white/90 text-slate-900 px-3.5 py-1.5 rounded-full uppercase tracking-widest border border-[#D4AF37]/40 backdrop-blur-md shadow-sm">
                ISO 14001:2026 §6.3 / ISO 9001:2026 §6.3 / ISO 45001:2018 §8.1.3
              </span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wider uppercase leading-none flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <Sliders className="w-7 h-7" />
              </div>
              <span>Planification des Changements (MOC)</span>
            </h2>
            <p className="text-amber-100/90 font-bold max-w-3xl text-xs sm:text-sm mt-3 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Maîtrise et traçabilité des modifications impactant les procédés miniers, équipements critiques, organisations et obligations légales. Conforme aux 7 critères normatifs ISO 9001:2026 et ISO 14001:2026.
            </p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-6 py-3.5 rounded-2xl bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:shadow-xl flex items-center gap-2 transition-all cursor-pointer active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Nouveau Changement
          </button>
        </div>
      </div>

      {/* KPI STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-black uppercase tracking-wider">
            <span>Total Changements</span>
            <Layers className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totalCount}</p>
          <p className="text-[10px] text-slate-400">Enregistrés dans le groupe Hydromines</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-black uppercase tracking-wider">
            <span>Mis en œuvre</span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-600">{misEnOeuvreCount}</p>
          <p className="text-[10px] text-slate-400">Changements déployés sur site</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-black uppercase tracking-wider">
            <span>En cours / Planifiés</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-amber-600">{enCoursCount}</p>
          <p className="text-[10px] text-slate-400">En phase d&apos;instruction ou déploiement</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-black uppercase tracking-wider">
            <span>Efficacité Vérifiée</span>
            <Award className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-2xl font-black text-teal-600">{ratioEfficacite}%</p>
          <p className="text-[10px] text-slate-400">{efficaciteCount} validé(s) post-implémentation</p>
        </div>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-4 shadow-sm">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Rechercher par intitulé, motif, responsable, ressources..."
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Site */}
            <select
              value={filterSite}
              onChange={(e) => setFilterSite(e.target.value as any)}
              className="px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="TOUS">Tous les sites</option>
              {SITES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            {/* Type */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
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
              className="px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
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
              className="px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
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
        <div className="p-12 text-center rounded-3xl bg-white border border-dashed border-slate-200 space-y-3 shadow-sm">
          <Sliders className="w-12 h-12 text-slate-400 mx-auto" />
          <h4 className="text-sm font-black uppercase text-slate-600">Aucun changement répertorié</h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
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
                className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-slate-300 shadow-sm space-y-5 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* TOP BADGES */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-800 border border-slate-200 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#D4AF37]" />
                        {ch.site === 'TOUS' ? 'GROUPE (TOUS)' : `SITE ${ch.site}`}
                      </span>

                      <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border ${typeInfo.bg}`}>
                        {typeInfo.label}
                      </span>

                      <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider bg-slate-50 text-slate-600 border border-slate-200">
                        {ch.natureChangement}
                      </span>

                      {ch.typeChangement === 'NON_PLANIFIE' && (
                        <span className="px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1 shadow-sm">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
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
                    <h3 className="text-base font-black text-slate-900 leading-snug">
                      {ch.intitule}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                      <strong className="text-slate-800">Motif & Objectif :</strong> {ch.motif}
                    </p>
                  </div>

                  {/* CONSÉQUENCES & RESSOURCES */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                        Conséquences Potentielles
                      </span>
                      <p className="text-slate-700 text-[11px] leading-relaxed">
                        {ch.consequencesPotentielles}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200/80 space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-sky-800 flex items-center gap-1">
                        <Layers className="w-3 h-3 text-sky-600" />
                        Ressources & Responsabilités
                      </span>
                      <p className="text-slate-700 text-[11px] leading-relaxed">
                        {ch.ressourcesNecessaires || 'Ressources internes standards'}
                        {ch.responsabilitesRealloques && ` • ${ch.responsabilitesRealloques}`}
                      </p>
                    </div>
                  </div>

                  {/* RISQUES ET OPPORTUNITES LIES */}
                  {ch.risquesOpportunitesLies && (
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                      <strong className="text-teal-700 text-[10px] font-black uppercase tracking-wider block mb-0.5">
                        Risques & Opportunités Associés :
                      </strong>
                      <span className="text-[11px] text-slate-700 leading-relaxed">{ch.risquesOpportunitesLies}</span>
                    </div>
                  )}

                  {/* COMMUNICATION DU CHANGEMENT (6.3 e) */}
                  {ch.communicationChangement && (
                    <div className="p-3 rounded-2xl bg-sky-50/50 border border-sky-200 text-xs text-slate-600">
                      <strong className="text-sky-800 text-[10px] font-black uppercase tracking-wider block mb-0.5">
                        Communication du changement {ch.typeRisque === 'SECURITE' ? '(ISO 45001 §8.1.3)' : '(6.3 e)'} :
                      </strong>
                      <span className="text-[11px] text-slate-700 leading-relaxed">{ch.communicationChangement}</span>
                    </div>
                  )}

                  {/* REVUE DES RESULTATS (6.3 g) */}
                  {ch.revueResultats && (
                    <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-200 text-xs text-slate-600">
                      <strong className="text-teal-800 text-[10px] font-black uppercase tracking-wider block mb-0.5">
                        Revue des résultats {ch.typeRisque === 'SECURITE' ? '(ISO 45001 §8.1.3)' : '(6.3 g)'} :
                      </strong>
                      <span className="text-[11px] text-slate-700 leading-relaxed">{ch.revueResultats}</span>
                    </div>
                  )}

                  {/* METADATA FOOTER (DATES & RESPONSABLE) */}
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <span>Évalué le : <strong className="text-slate-800">{ch.dateEvaluation}</strong></span>
                      <span>Déploiement : <strong className="text-slate-800">{ch.dateMiseEnOeuvre}</strong></span>
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Resp : <strong className="text-slate-800">{ch.responsable}</strong></span>
                    </div>
                  </div>
                </div>

                {/* BOTTOM ACTIONS BAR */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  <button
                    type="button"
                    onClick={() => handleToggleEfficacite(ch)}
                    className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer flex items-center gap-1.5 ${
                      ch.efficaciteVerifiee
                        ? 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100'
                        : 'bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900'
                    }`}
                  >
                    <Check className={`w-3.5 h-3.5 ${ch.efficaciteVerifiee ? 'text-teal-600' : 'text-slate-400'}`} />
                    {ch.efficaciteVerifiee ? 'Efficacité validée' : 'Vérifier l\'efficacité'}
                  </button>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(ch)}
                      className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-all cursor-pointer border border-slate-200"
                      title="Modifier le changement"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(ch)}
                      className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:text-rose-700 hover:bg-rose-100 transition-all cursor-pointer border border-rose-200"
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
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl text-slate-900 animate-scale-up my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-teal-600">
                  ISO 14001:2026 §6.3 / ISO 9001:2026 §6.3 / ISO 45001:2018 §8.1.3
                </span>
                <h3 className="text-xl font-black uppercase text-slate-900">
                  {editingChangement ? 'Modifier la fiche de changement' : 'Nouvelle Planification de Changement (MOC)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              {/* Ligne 1: Site, Domaine, Type de Changement, Nature */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Site / Périmètre *</label>
                  <select
                    value={formSite}
                    onChange={(e) => setFormSite(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  >
                    <option value="TOUS">GROUPE ENTIER (TOUS)</option>
                    {SITES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Domaine d&apos;impact *</label>
                  <select
                    value={formType}
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  >
                    <option value="ENVIRONNEMENT">Environnement (SME - ISO 14001)</option>
                    <option value="SECURITE">Santé & Sécurité (SST - ISO 45001)</option>
                    <option value="QUALITE">Qualité (SMQ - ISO 9001)</option>
                    <option value="MULTIPLE">Multidisciplinaire (SSE/SMQ)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Type de changement *</label>
                  <select
                    value={formTypeChangement}
                    onChange={(e) => setFormTypeChangement(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  >
                    <option value="PLANIFIE">Planifié (en amont)</option>
                    <option value="NON_PLANIFIE">Non planifié (après coup / accidentel)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Nature du changement *</label>
                  <select
                    value={formNature}
                    onChange={(e) => setFormNature(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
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
                <label className="block text-slate-700 font-semibold mb-1">Intitulé du changement *</label>
                <input
                  type="text"
                  required
                  value={formIntitule}
                  onChange={(e) => setFormIntitule(e.target.value)}
                  placeholder="Ex: Remplacement du floculant chimique par un réactif éco-certifié"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-medium"
                />
              </div>

              {/* Ligne 3: Motif & Objectif */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Motif & Objectif du changement *</label>
                <textarea
                  rows={2}
                  required
                  value={formMotif}
                  onChange={(e) => setFormMotif(e.target.value)}
                  placeholder="Justification technique, opérationnelle ou réglementaire du changement..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-medium"
                />
              </div>

              {/* Ligne 4: Évaluation préalable des conséquences (ISO 6.3 requirement) */}
              <div>
                <label className="block text-amber-700 font-bold mb-1 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  Évaluation préalable des conséquences potentielles {formType === 'SECURITE' ? '(ISO 45001 §8.1.3)' : '(Exigence ISO Clause 6.3)'} *
                </label>
                <textarea
                  rows={3}
                  required
                  value={formConsequences}
                  onChange={(e) => setFormConsequences(e.target.value)}
                  placeholder="Analyse d'impact : déversements, déchets, consommations, sécurité des mineurs, continuité de production, conformité..."
                  className="w-full bg-amber-50/50 border border-amber-300 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white font-medium"
                />
              </div>

              {/* Ligne 5: Ressources nécessaires & Responsabilités réallouées */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Ressources nécessaires (matérielles, financières, formation)</label>
                  <input
                    type="text"
                    value={formRessources}
                    onChange={(e) => setFormRessources(e.target.value)}
                    placeholder="Ex: Budget 150 kMAD, formation des opérateurs, 2 capteurs"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Attribution / Réallocation des responsabilités</label>
                  <input
                    type="text"
                    value={formResponsabilites}
                    onChange={(e) => setFormResponsabilites(e.target.value)}
                    placeholder="Ex: Chef de chantier, Superviseur HSE site"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-medium"
                  />
                </div>
              </div>

              {/* Communication du changement (Critère e, ISO 9001:2026) */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Communication du changement (parties concernées — ISO 9001:2026 Clause 6.3 e)</label>
                <input
                  type="text"
                  value={formCommunication}
                  onChange={(e) => setFormCommunication(e.target.value)}
                  placeholder="Ex. : Diffusion en réunion de poste, équipes concernées, date de communication..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-medium"
                />
              </div>

              {/* Ligne 6: Risques & Opportunités liés */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Risques & Opportunités associés (Optionnel)</label>
                <input
                  type="text"
                  value={formRisquesOpportunites}
                  onChange={(e) => setFormRisquesOpportunites(e.target.value)}
                  placeholder="Ex: Réduction de 40% de la toxicité des boues / Risque de temps d'adaptation initial"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-medium"
                />
              </div>

              {/* Ligne 7: Dates, Responsable, Statut */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Date évaluation *</label>
                  <input
                    type="date"
                    required
                    value={formDateEvaluation}
                    onChange={(e) => setFormDateEvaluation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Date déploiement *</label>
                  <input
                    type="date"
                    required
                    value={formDateMiseEnOeuvre}
                    onChange={(e) => setFormDateMiseEnOeuvre(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Responsable *</label>
                  <input
                    type="text"
                    required
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    placeholder="Nom du pilote"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Statut *</label>
                  <select
                    value={formStatut}
                    onChange={(e) => setFormStatut(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  >
                    <option value="PLANIFIE">Planifié</option>
                    <option value="EN_COURS">En cours</option>
                    <option value="MIS_EN_OEUVRE">Mis en œuvre</option>
                    <option value="ANNULE">Annulé</option>
                  </select>
                </div>
              </div>

              {/* Ligne 8: Efficacité post-implémentation & Revue des résultats (Critères f/g, ISO 9001:2026) */}
              <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-teal-800 font-bold block">Vérification de l&apos;efficacité post-implémentation (Critère f)</span>
                    <p className="text-[11px] text-teal-700/80">
                      Cochez cette case dès que le changement a été évalué sur le terrain et que ses objectifs environnementaux/sécuritaires/qualité sont confirmés.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formEfficaciteVerifiee}
                    onChange={(e) => setFormEfficaciteVerifiee(e.target.checked)}
                    className="w-5 h-5 rounded bg-white border-slate-300 text-teal-600 focus:ring-0 cursor-pointer shrink-0"
                  />
                </div>

                {formStatut === 'MIS_EN_OEUVRE' && (
                  <div className="pt-3 border-t border-teal-200">
                    <label className="block text-teal-900 font-bold mb-1">
                      Revue des résultats obtenus (Critère g, ISO 9001:2026 Clause 6.3)
                    </label>
                    <textarea
                      rows={2}
                      value={formRevueResultats}
                      onChange={(e) => setFormRevueResultats(e.target.value)}
                      placeholder="Ex. : Constat après mise en œuvre, écarts observés, date de clôture de la revue..."
                      className="w-full bg-white border border-teal-300 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 text-xs font-medium"
                    />
                  </div>
                )}
              </div>

              {/* FOOTER ACTIONS */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold cursor-pointer hover:bg-slate-200 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white font-black text-xs uppercase tracking-wider shadow-md cursor-pointer transition-all"
                >
                  {editingChangement ? 'Enregistrer les modifications' : 'Créer la fiche de changement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTarget && (
        <DemandeSuppressionModal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          collection="changements_sme"
          recordId={deleteTarget.id}
          libelle={deleteTarget.intitule}
          site={deleteTarget.site}
          currentUser={currentUser}
          onDirectDelete={async () => {
            const ok = await db.deleteChangementSme(deleteTarget.id);
            if (ok) {
              loadData();
            }
            return ok;
          }}
          onSuccess={(msg) => {
            showToast(msg);
            loadData();
          }}
        />
      )}

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-[300] bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 text-xs font-bold flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

// ==========================================
// MODULE 4: GESTION & ÉVALUATION DES FOURNISSEURS / PRESTATAIRES EXTERNES (ISO 9001:2026 Clause 8.4)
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
  const [formExigencesEnvCommuniquees, setFormExigencesEnvCommuniquees] = useState(false);
  const [formDateCommunicationExigencesEnv, setFormDateCommunicationExigencesEnv] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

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
    setFormExigencesEnvCommuniquees(false);
    setFormDateCommunicationExigencesEnv('');
    setFormError(null);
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
    setFormExigencesEnvCommuniquees(f.exigencesEnvCommuniquees ?? false);
    setFormDateCommunicationExigencesEnv(f.dateCommunicationExigencesEnv || '');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!formRaisonSociale.trim()) {
      setFormError("Veuillez saisir la raison sociale du fournisseur.");
      return;
    }
    if ((formTypeRisque === 'ENVIRONNEMENT' || formTypeRisque === 'MULTIPLE') && formExigencesEnvCommuniquees && !formDateCommunicationExigencesEnv.trim()) {
      setFormError("Veuillez renseigner la date de communication des exigences environnementales.");
      return;
    }

    const isEnv = formTypeRisque === 'ENVIRONNEMENT' || formTypeRisque === 'MULTIPLE';

    const payload: Partial<Fournisseur> = {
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
      responsable: sanitizeInput(formResponsable) || 'Responsable Achats/HSE',
      exigencesEnvCommuniquees: isEnv ? formExigencesEnvCommuniquees : undefined,
      dateCommunicationExigencesEnv: isEnv && formExigencesEnvCommuniquees ? formDateCommunicationExigencesEnv : undefined
    };

    if (editingFournisseur) {
      await db.updateFournisseur(editingFournisseur.id, payload);
    } else {
      await db.createFournisseur(payload as any);
    }

    loadData();
    setIsModalOpen(false);
    resetForm();
  };

  const currentUser = db.getCurrentUser();
  const [deleteTarget, setDeleteTarget] = useState<Fournisseur | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDelete = (f: Fournisseur) => {
    setDeleteTarget(f);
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
      site: targetSite
    };
    await db.addPlanAction(newAction);
    setFormPlanActionId(capaId);
    loadData();
    showToast(`Plan d'action correctif (CAPA) créé avec succès et rattaché à ce fournisseur (Réf: #${capaId.slice(-6)}).`);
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
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-50 text-rose-700 border border-rose-200">CRITIQUE</span>;
      case 'MOYENNE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">MOYENNE</span>;
      case 'FAIBLE':
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">FAIBLE</span>;
    }
  };

  const getStatutBadge = (s: Fournisseur['statut']) => {
    switch (s) {
      case 'APPROUVE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">APPROUVÉ</span>;
      case 'APPROUVE_SOUS_CONDITION':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">SOUS CONDITION</span>;
      case 'REJETE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">REJETÉ</span>;
      case 'A_REEVALUER':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">À RÉÉVALUER</span>;
    }
  };

  const getTypePrestationLabel = (t: Fournisseur['typePrestation']) => {
    switch (t) {
      case 'FOURNITURE_MATERIEL': return 'Fourniture & Équipements';
      case 'SOUS_TRAITANCE_TRAVAUX': return 'Sous-traitance Travaux Miniers';
      case 'SERVICE_EXTERNE': return 'Service Externe / Conseil';
      case 'TRANSPORT': return 'Transport & Logistique (Matériaux/Personnel)';
      case 'AUTRE': default: return 'Autre Prestation';
    }
  };

  // Liste des plans d'action filtrée selon le site sélectionné
  const availablePlansActions = plansActions.filter(p => {
    if (formSite === 'TOUS') return true;
    return p.site === formSite;
  });

  return (
    <div className="space-y-6 pb-16 text-slate-900">
      {/* HEADER BANNER EXCELLENCE */}
      <div 
        className="rounded-[2.5rem] p-6 sm:p-8 border border-[#D4AF37]/40 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden text-white transition-all duration-300"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 w-full">
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[9px] font-black bg-slate-900/60 text-amber-200 px-3.5 py-1.5 rounded-full uppercase tracking-widest backdrop-blur-sm border border-[#D4AF37]/50">
                Standard Haute Sécurité d'Excellence
              </span>
              <span className="text-[9px] font-black bg-white/90 text-slate-900 px-3.5 py-1.5 rounded-full uppercase tracking-widest border border-[#D4AF37]/40 backdrop-blur-md shadow-sm">
                ISO 9001:2026 • Clause 8.4 (Prestataires Externes)
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wider uppercase leading-none flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <Truck className="w-7 h-7" />
              </div>
              <span>Maîtrise des Fournisseurs & Prestataires</span>
            </h1>
            <p className="text-amber-100/90 font-bold max-w-3xl text-xs sm:text-sm mt-3 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Sélection, évaluation continue et réévaluation périodique des fournisseurs et sous-traitants miniers selon leur impact critique sur la sécurité, la conformité opérationnelle et la qualité globale.
            </p>
          </div>

          <button
            onClick={handleOpenCreate}
            className="px-6 py-3.5 rounded-2xl bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:shadow-xl flex items-center gap-2 transition-all cursor-pointer active:scale-95 shrink-0"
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
          className="p-5 rounded-3xl bg-rose-50 border border-rose-200 shadow-sm flex items-start gap-4"
        >
          <div className="p-2.5 rounded-2xl bg-rose-100 text-rose-600 border border-rose-200 shrink-0 mt-0.5">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div className="space-y-1 flex-1">
            <h4 className="text-sm font-black text-rose-800">
              ALERTE CRITIQUE : {fournisseursCritiquesEnRetard30j.length} prestataire(s) à criticité CRITIQUE en retard de réévaluation (&gt; 30 jours)
            </h4>
            <p className="text-xs text-rose-700/90 leading-relaxed font-medium">
              Conformément à la clause 8.4 ISO 9001:2026, les prestataires critiques ayant un impact direct sur les opérations ou la sécurité doivent faire l&apos;objet d&apos;un audit/réévaluation strict au moins tous les 12 mois.
            </p>
            <div className="flex flex-wrap gap-2 pt-2">
              {fournisseursCritiquesEnRetard30j.map(fc => (
                <span key={fc.id} className="px-2.5 py-1 rounded-xl bg-white border border-rose-200 text-rose-700 text-xs font-bold shadow-sm">
                  {fc.raisonSociale} (Site: {fc.site}, Échéance: {fc.dateProchaineReevaluation})
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* KPIS DE COUVERTURE & PERFORMANCE */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Total Prestataires</span>
          <div className="text-2xl font-black text-slate-900">{totalF}</div>
          <span className="text-[10px] text-slate-400">Tous sites confondus</span>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block">Criticité Critique</span>
          <div className="text-2xl font-black text-rose-600">{totalCritiques}</div>
          <span className="text-[10px] text-slate-400">Suivi strict &lt; 12 mois</span>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">Approuvés</span>
          <div className="text-2xl font-black text-emerald-600">{totalApprouves}</div>
          <span className="text-[10px] text-slate-400">Conformes aux exigences</span>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">Sous Condition</span>
          <div className="text-2xl font-black text-amber-600">{totalSousCondition}</div>
          <span className="text-[10px] text-slate-400">Plan d&apos;amélioration requis</span>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-sky-600 uppercase tracking-wider block">Rejetés / Rééval.</span>
          <div className="text-2xl font-black text-sky-600">{totalRejetes}</div>
          <span className="text-[10px] text-slate-400">Traçabilité CAPA obligatoire</span>
        </div>
      </div>

      {/* FILTRES & RECHERCHE */}
      <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Site */}
          <select
            value={selectedSite}
            onChange={(e) => setSelectedSite(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="TOUS">Tous les sites</option>
            {SITES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* Criticité */}
          <select
            value={selectedCriticite}
            onChange={(e) => setSelectedCriticite(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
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
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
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
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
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
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] placeholder:text-slate-400 font-medium"
          />
        </div>
      </div>

      {/* TABLE / LISTE DES FOURNISSEURS */}
      <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-black uppercase text-slate-500 tracking-wider">
              <th className="p-4">Fournisseur / Raison Sociale</th>
              <th className="p-4">Type & Site</th>
              <th className="p-4">Criticité</th>
              <th className="p-4">Score Global</th>
              <th className="p-4">Statut</th>
              <th className="p-4">Dernière Éval.</th>
              <th className="p-4">Prochaine Échéance</th>
              <th className="p-4">CAPA Associé</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredFournisseurs.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-12 text-center text-slate-400">
                  <Truck className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                  Aucun prestataire externe enregistré pour les filtres sélectionnés.
                </td>
              </tr>
            ) : (
              filteredFournisseurs.map((f) => {
                const isOverdue = f.dateProchaineReevaluation && f.dateProchaineReevaluation < todayStr;
                const hasCapa = Boolean(f.planActionId && f.planActionId.trim());

                return (
                  <tr key={f.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 font-bold text-slate-900">
                      <div>{f.raisonSociale}</div>
                      <div className="text-[11px] font-normal text-slate-500">Resp: {f.responsable}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-slate-800 font-semibold">{getTypePrestationLabel(f.typePrestation)}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-amber-700 font-bold tracking-wider">{f.site}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          (f.typeRisque || 'QUALITE') === 'SECURITE' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                          (f.typeRisque || 'QUALITE') === 'ENVIRONNEMENT' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          (f.typeRisque || 'QUALITE') === 'MULTIPLE' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                          'bg-sky-50 text-sky-700 border border-sky-200'
                        }`}>
                          {f.typeRisque === 'SECURITE' ? 'SÉCURITÉ SST' :
                           f.typeRisque === 'ENVIRONNEMENT' ? 'ENVIRONNEMENT' :
                           f.typeRisque === 'MULTIPLE' ? 'MULTIPLE' : 'QUALITÉ'}
                        </span>
                      </div>
                      {(f.typeRisque === 'ENVIRONNEMENT' || f.typeRisque === 'MULTIPLE') && (
                        <div className="text-[9px] mt-1 font-bold">
                          {f.exigencesEnvCommuniquees ? (
                            <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              ✓ Exigences transmises ({f.dateCommunicationExigencesEnv || 'oui'})
                            </span>
                          ) : (
                            <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                              ⚠️ Exigences non transmises
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="p-4">{getCriticiteBadge(f.criticite)}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded-xl text-xs font-black ${
                          (f.scoreGlobal ?? 0) >= 75 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          (f.scoreGlobal ?? 0) >= 50 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                          'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {f.scoreGlobal ?? 0}%
                        </span>
                        <span className="text-[10px] text-slate-400">
                          (D:{f.criteresEvaluation?.delaiLivraison || 0} Q:{f.criteresEvaluation?.qualitePrestation || 0} S:{f.criteresEvaluation?.conformiteSecurite || 0} P:{f.criteresEvaluation?.prixCompetitivite || 0})
                        </span>
                      </div>
                    </td>
                    <td className="p-4">{getStatutBadge(f.statut)}</td>
                    <td className="p-4 text-slate-600 font-medium">{f.dateEvaluation || '-'}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 font-semibold ${
                        isOverdue ? 'text-rose-600 font-black' : 'text-slate-700'
                      }`}>
                        {isOverdue && <AlertOctagon className="w-3.5 h-3.5 text-rose-500" />}
                        {f.dateProchaineReevaluation || '-'}
                      </span>
                      {isOverdue && <span className="block text-[10px] text-rose-600 font-bold">En retard</span>}
                    </td>
                    <td className="p-4">
                      {hasCapa ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
                          <CheckCircle className="w-3 h-3 text-sky-500" /> CAPA #{f.planActionId?.slice(-6)}
                        </span>
                      ) : (f.statut === 'REJETE' || f.statut === 'A_REEVALUER') ? (
                        <span className="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-lg">
                          Sans CAPA (Non-Conforme)
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">-</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handleOpenEdit(f)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-[#D4AF37]/20 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                          title="Modifier"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(f)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-600 transition-colors cursor-pointer"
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
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-3xl rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-6 text-slate-900 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {editingFournisseur ? 'Modifier l\'évaluation du prestataire' : 'Nouvelle fiche d\'évaluation fournisseur (Clause 8.4)'}
                  </h3>
                  <span className="text-[11px] text-slate-500">Critères ISO 9001:2026 & Exigences Sécurité Minière</span>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {/* Ligne 1: Raison sociale & Périmètre/Type de Risque */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Raison Sociale / Nom du Prestataire *</label>
                  <input
                    type="text"
                    required
                    value={formRaisonSociale}
                    onChange={(e) => setFormRaisonSociale(e.target.value)}
                    placeholder="Ex: Atlas Mining Services, Managem Supply..."
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Périmètre / Type de Risque Évalué *</label>
                  <select
                    value={formTypeRisque}
                    onChange={(e) => setFormTypeRisque(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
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
                <label className="text-xs font-bold text-slate-700">Type de Prestation</label>
                <select
                  value={formTypePrestation}
                  onChange={(e) => setFormTypePrestation(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                >
                  <option value="FOURNITURE_MATERIEL">Fourniture de Matériel & Équipements</option>
                  <option value="SOUS_TRAITANCE_TRAVAUX">Sous-traitance Travaux Miniers (Fond/Jour)</option>
                  <option value="SERVICE_EXTERNE">Service Externe / Conseil / Ingénierie</option>
                  <option value="TRANSPORT">Transport & Logistique (Matériaux/Personnel)</option>
                  <option value="AUTRE">Autre Prestation</option>
                </select>
              </div>

              {/* Ligne 2: Site, Criticité & Responsable */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Site d&apos;affectation</label>
                  <select
                    value={formSite}
                    onChange={(e) => setFormSite(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  >
                    <option value="TOUS">Tous les sites (Groupe)</option>
                    {SITES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Criticité du Prestataire</label>
                  <select
                    value={formCriticite}
                    onChange={(e) => setFormCriticite(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  >
                    <option value="CRITIQUE">CRITIQUE (Impact direct sécurité / opérations)</option>
                    <option value="MOYENNE">MOYENNE (Impact indirect)</option>
                    <option value="FAIBLE">FAIBLE (Impact mineur)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Responsable / Évaluateur</label>
                  <input
                    type="text"
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    placeholder="Ex: Responsable Achats / Chef HSE"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  />
                </div>
              </div>

              {/* Ligne 3: Grille d'évaluation des 4 critères (1 à 5) avec Score en Temps Réel */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-[#D4AF37]" />
                    <span className="text-xs font-black uppercase tracking-wider text-slate-800">
                      Grille d&apos;Évaluation Multi-Critères (Échelle 1 à 5)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-semibold">Score Global Calculé :</span>
                    <span className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${
                      currentLiveScore >= 75 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      currentLiveScore >= 50 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      {currentLiveScore}%
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="space-y-1 p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <label className="text-[11px] font-bold text-slate-700 block">1. Respect Délais (1-5)</label>
                    <select
                      value={formDelai}
                      onChange={(e) => setFormDelai(Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:border-[#D4AF37]"
                    >
                      <option value={1}>1 - Très mauvais / Retards majeurs</option>
                      <option value={2}>2 - Insuffisant</option>
                      <option value={3}>3 - Acceptable / Délais tenus</option>
                      <option value={4}>4 - Bon respect</option>
                      <option value={5}>5 - Excellent / Zéro retard</option>
                    </select>
                  </div>

                  <div className="space-y-1 p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <label className="text-[11px] font-bold text-slate-700 block">2. Qualité Prestation (1-5)</label>
                    <select
                      value={formQualite}
                      onChange={(e) => setFormQualite(Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:border-[#D4AF37]"
                    >
                      <option value={1}>1 - Non-conforme / Rebuts</option>
                      <option value={2}>2 - Nombreuses réserves</option>
                      <option value={3}>3 - Conforme au CDC</option>
                      <option value={4}>4 - Qualité supérieure</option>
                      <option value={5}>5 - Excellence / Zéro défaut</option>
                    </select>
                  </div>

                  <div className="space-y-1 p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <label className="text-[11px] font-bold text-amber-700 block">3. Sécurité / HSE (1-5)</label>
                    <select
                      value={formSecurite}
                      onChange={(e) => setFormSecurite(Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:border-[#D4AF37]"
                    >
                      <option value={1}>1 - Manquements graves HSE</option>
                      <option value={2}>2 - EPI partiels / Risques</option>
                      <option value={3}>3 - Respect règles site</option>
                      <option value={4}>4 - Proactivité sécurité</option>
                      <option value={5}>5 - Culture Zéro Accident exemplaire</option>
                    </select>
                  </div>

                  <div className="space-y-1 p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <label className="text-[11px] font-bold text-slate-700 block">4. Compétitivité Prix (1-5)</label>
                    <select
                      value={formPrix}
                      onChange={(e) => setFormPrix(Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:border-[#D4AF37]"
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
                  <label className="text-xs font-bold text-slate-700">Statut de qualification</label>
                  <select
                    value={formStatut}
                    onChange={(e) => setFormStatut(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  >
                    <option value="APPROUVE">APPROUVÉ</option>
                    <option value="APPROUVE_SOUS_CONDITION">APPROUVÉ SOUS CONDITION</option>
                    <option value="REJETE">REJETÉ</option>
                    <option value="A_REEVALUER">À RÉÉVALUER</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Date d&apos;évaluation</label>
                  <input
                    type="date"
                    required
                    value={formDateEvaluation}
                    onChange={(e) => setFormDateEvaluation(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Prochaine réévaluation planifiée</label>
                  <input
                    type="date"
                    required
                    value={formDateProchaineReevaluation}
                    onChange={(e) => setFormDateProchaineReevaluation(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  />
                </div>
              </div>

              {/* Ligne 5: Liaison CAPA (Conditionnelle si REJETÉ ou À RÉÉVALUER) */}
              {(formStatut === 'REJETE' || formStatut === 'A_REEVALUER') && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black uppercase text-rose-800 block">
                        Traçabilité des Actions Correctives / CAPA (Exigence ISO 9001 Clause 8.4)
                      </span>
                      <p className="text-[11px] text-rose-700/90 font-medium">
                        Tout prestataire rejeté ou à réévaluer doit obligatoirement être rattaché à un plan d&apos;action correctif tracé.
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={handleQuickCreateCapa}
                      className="px-3 py-1.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-sm"
                    >
                      + Créer un CAPA Fournisseur
                    </button>
                  </div>

                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Sélectionner un plan d&apos;action (Site: {formSite})</label>
                    <select
                      value={formPlanActionId}
                      onChange={(e) => setFormPlanActionId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:border-rose-500 font-medium"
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

              {/* Section Exigences environnementales transmises (ISO 14001:2026 § 8.1) */}
              {(formTypeRisque === 'ENVIRONNEMENT' || formTypeRisque === 'MULTIPLE') && (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-emerald-700" />
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-900">
                      Exigences environnementales transmises (ISO 14001:2026 § 8.1)
                    </span>
                  </div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formExigencesEnvCommuniquees}
                      onChange={(e) => {
                        setFormExigencesEnvCommuniquees(e.target.checked);
                        if (e.target.checked && !formDateCommunicationExigencesEnv) {
                          setFormDateCommunicationExigencesEnv(new Date().toISOString().slice(0, 10));
                        }
                      }}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300"
                    />
                    <span className="text-xs font-bold text-slate-800">
                      Exigences environnementales communiquées au prestataire
                    </span>
                  </label>
                  {formExigencesEnvCommuniquees && (
                    <div className="space-y-1 pt-1">
                      <label className="text-[11px] font-bold text-emerald-900 block">
                        Date de communication des exigences (obligatoire) <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="date"
                        required
                        value={formDateCommunicationExigencesEnv}
                        onChange={(e) => setFormDateCommunicationExigencesEnv(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2 rounded-xl bg-white border border-emerald-200 text-xs text-slate-800 font-medium focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Message d'erreur formulaire */}
              {formError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {/* FOOTER ACTIONS */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold cursor-pointer hover:bg-slate-200 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 font-black text-xs uppercase tracking-wider shadow-md cursor-pointer transition-all"
                >
                  {editingFournisseur ? 'Enregistrer les modifications' : 'Créer la fiche fournisseur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTarget && (
        <DemandeSuppressionModal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          collection="fournisseurs"
          recordId={deleteTarget.id}
          libelle={deleteTarget.raisonSociale}
          site={deleteTarget.site as Site}
          currentUser={currentUser}
          onDirectDelete={async () => {
            const ok = await db.deleteFournisseur(deleteTarget.id);
            if (ok) {
              loadData();
            }
            return ok;
          }}
          onSuccess={(msg) => {
            showToast(msg);
            loadData();
          }}
        />
      )}

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-[300] bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 text-xs font-bold flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}




