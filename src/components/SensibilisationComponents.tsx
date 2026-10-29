import { compressImage } from "./SettingsModule";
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
  Upload, X, Target, Check, Layers
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  Site, AuditSection, Sensibilisation, Evenement, Avertissement, StatsHeures, Travailleur, Audit,
  PlanAction, UserProfile, Anomaly, EmergencyAlert, Take5, VehicleCheck, EnvMonitoring, LockedMonth,
  LegalReference, LawCategory, SafetyFlash, SafetyToolTemplate, EnrichedSafetyTheme, SafetyQuizQuestion,
  Witness, RisqueRegistre, ObjectifCible, NiveauProbabilite, NiveauGravite, VLEP, SiteConfig,
  ChecklistItemConfig, AuditPointage, PointageExplanation, PlannedDay, DialogueEditLog, HierarchyCategory,
  MessageOfficiel, MessageReponse, IsoNorme, IsoScoreStatus, IsoClauseScore, IsoScoreResult, HseWeeklyReport,
  IsoObligation, ObligationFrequence, ObligationStatut, ObligationEcheance, DocumentIso, DocCategorie,
  DocStatut, RevueDirection, DecisionRevueDirection, EvenementLog, ExerciceUrgence, SujetConsultationSST, DialogueSecurite
} from "../types";
import { db, SecurityThreat, BannedUser } from "../lib/db";
import { sanitizeInput, detectThreat, validateImageFile, buildThreatReport } from "../lib/security";
import { auth, db as firestore, storage } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { doc, onSnapshot, collection } from "firebase/firestore";
import { PDFDownloadLink } from "./PDFDownloadLink";
import { DemandeSuppressionModal } from "./DemandeSuppressionModal";
import { ISO_DETAILS } from "../constants/isoData";
import { ISO_CLAUSES_MAP, getIsoScoreStatus, getIsoScoreColor, getIsoScoreLabel } from "../constants/isoMapping";
import { DOCUMENTS_OBLIGATOIRES, getDocumentsManquants, DocumentTemplate, calculerDateRevision } from "../constants/documentsObligatoires";
import { LAWS_DATA } from "../constants/laws";
import { VLEP_DATA } from "../constants/vlep";
import { SAFETY_FLASHES, SAFETY_TOOLS, ENRICHED_THEMES } from "../constants/safetyCulture";
import { SUJETS_73_CONFIG, SUJETS_ENV_CONFIG } from "../constants/sensibilisation";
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
import { getCurrentLocalDateTimeString } from "../lib/dateUtils";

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
  "Gestion des huiles usagées et des déversements",
  "Vérification des engins avant poste (Prise en main)",
  "Consignes en cas de perte de visibilité (Fumée/Poussière)",
  "Sécurité du personnel en zone de tir",
  "Gestion des déchets et propreté des galeries",
];

const THEMES_QUALITE = [
  "Politique Qualité et objectifs du SMQ",
  "Culture Qualité et comportement éthique (ISO 9001:2026)",
  "Satisfaction client et exigences produit/service",
  "Traitement des non-conformités et actions correctives",
  "Maîtrise documentaire et informations documentées",
  "Rôle et responsabilités qualité de chacun",
];

const THEMES_ENVIRONNEMENT = [
  "Politique environnementale et objectifs",
  "Gestion des déchets et pollution",
  "Situations d'urgence environnementale",
];

export function SensibilisationModule() {
  const FormComponent = SensibilisationForm as any;
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Sensibilisation | null>(null);
  const [showJournal, setShowJournal] = useState(false);
  const [historyLogs, setHistoryLogs] = useState<DialogueEditLog[]>(
    db.getDialogueEditLogs()
  );
  const [search, setSearch] = useState("");
  const [filterSite, setFilterSite] = useState<string>("TOUS");
  const [filterNorme, setFilterNorme] = useState<string>("TOUS");
  const [items, setItems] = useState<Sensibilisation[]>(
    db.getSensibilisations(),
  );
  const [activeTab, setActiveTab] = useState<"SENSIBILISATIONS" | "EXERCICES">("SENSIBILISATIONS");
  const [exercices, setExercices] = useState<ExerciceUrgence[]>(db.getExercicesUrgence());
  const [showExerciceModal, setShowExerciceModal] = useState(false);
  const [selectedExerciceForCapa, setSelectedExerciceForCapa] = useState<ExerciceUrgence | null>(null);

  // Form state for new ExerciceUrgence
  const [exDate, setExDate] = useState(getCurrentLocalDateTimeString().slice(0, 10));
  const currentUser = db.getCurrentUser();
  const [exSite, setExSite] = useState<Site>((currentUser?.site && currentUser.site !== "TOUS" ? currentUser.site : "SMI") as Site);
  const [exType, setExType] = useState<'SUR_TABLE' | 'SIMULATION' | 'EVACUATION' | 'URGENCE_REELLE'>('SUR_TABLE');
  const [exTypeUrgence, setExTypeUrgence] = useState<'SST' | 'ENVIRONNEMENT' | 'MIXTE'>('SST');
  const [exScenario, setExScenario] = useState('');
  const [exParticipants, setExParticipants] = useState<number>(10);
  const [exObservations, setExObservations] = useState('');
  const [exPlanRevise, setExPlanRevise] = useState(false);
  const [exPartiesExternes, setExPartiesExternes] = useState(false);
  const [exError, setExError] = useState('');

  // Quick CAPA modal state
  const [capaDesc, setCapaDesc] = useState('');
  const [capaResp, setCapaResp] = useState('Commandement Secours / Superviseur HSE');
  const [capaDelai, setCapaDelai] = useState('');
  const [capaError, setCapaError] = useState('');
  const isHseAdmin = !!(currentUser && (currentUser.role === "ADMIN_HSE" || (currentUser as any).actualRole === "SUPER_ADMIN" || (currentUser as any).actualRole === "ADMIN"));

  const refresh = () => {
    setItems(db.getSensibilisations());
    setHistoryLogs(db.getDialogueEditLogs());
    setExercices(db.getExercicesUrgence());
  };

  useEffect(() => {
    db.onChange(refresh);
  }, []);

  const filteredItems = items
    .filter((item) => filterSite === "TOUS" || item.site === filterSite)
    .filter((item) => {
      if (filterNorme === "TOUS") return true;
      const itemNorme = item.norme || "SECURITE";
      return itemNorme === filterNorme;
    })
    .filter((item) => (item.theme || "").toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const filteredExercices = exercices
    .filter((e) => filterSite === "TOUS" || e.site === filterSite)
    .filter((e) => {
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        (e.scenario && e.scenario.toLowerCase().includes(q)) ||
        (e.observations && e.observations.toLowerCase().includes(q)) ||
        (e.type && e.type.toLowerCase().includes(q))
      );
    })
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const handleCreateExercice = async (e: React.FormEvent) => {
    e.preventDefault();
    setExError('');
    if (!exScenario.trim() || exScenario.trim().length < 15) {
      setExError("Le scénario doit comporter au moins 15 caractères (règle de saisie de l'application pour documenter l'exercice, ISO 45001 §8.2).");
      return;
    }
    if (!exParticipants || exParticipants < 1) {
      setExError("Le nombre de participants doit être un entier supérieur ou égal à 1.");
      return;
    }
    if (!exObservations.trim() || exObservations.trim().length < 15) {
      setExError("Les observations et retours d'expérience doivent comporter au moins 15 caractères (règle de saisie de l'application).");
      return;
    }

    const newEx: ExerciceUrgence = {
      id: `ex-urg-${Date.now()}`,
      site: exSite,
      date: exDate,
      type: exType,
      typeUrgence: exTypeUrgence,
      scenario: exScenario.trim(),
      participants: Math.round(Number(exParticipants)),
      observations: exObservations.trim(),
      planRevise: exPlanRevise,
      partiesExternesInformees: exPartiesExternes,
      createdAt: getCurrentLocalDateTimeString().slice(0, 10),
    };

    await db.addExerciceUrgence(newEx);
    refresh();
    setShowExerciceModal(false);
    setExScenario('');
    setExObservations('');
    setExParticipants(10);
    setExPlanRevise(false);
    setExPartiesExternes(false);
  };

  const [deleteTargetItem, setDeleteTargetItem] = useState<{ id: string; libelle: string; site: Site; collection: string; directDelete: () => Promise<boolean | void> } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDeleteExercice = (ex: ExerciceUrgence) => {
    setDeleteTargetItem({
      id: ex.id,
      libelle: `Exercice d'urgence ${ex.type} (${ex.date})`,
      site: ex.site,
      collection: 'exercices_urgence',
      directDelete: async () => {
        const ok = await db.deleteExerciceUrgence(ex.id);
        if (ok) {
          refresh();
        }
        return ok;
      }
    });
  };

  const handleDeleteSensibilisation = (item: Sensibilisation) => {
    setDeleteTargetItem({
      id: item.id,
      libelle: `Causerie : ${item.theme} (${item.date})`,
      site: item.site,
      collection: 'sensibilisations',
      directDelete: async () => {
        const ok = await db.deleteSensibilisation(item.id);
        if (ok) {
          refresh();
        }
        return ok;
      }
    });
  };

  const handleCreateCapaForExercice = async (e: React.FormEvent) => {
    e.preventDefault();
    setCapaError('');
    if (!selectedExerciceForCapa) return;
    if (!capaDesc.trim() || capaDesc.trim().length < 10) {
      setCapaError("La description de l'action CAPA est obligatoire (au moins 10 caractères).");
      return;
    }
    if (!capaResp.trim()) {
      setCapaError("Veuillez désigner un responsable pour cette action.");
      return;
    }

    const newCapaId = `capa-urg-${Date.now()}`;
    const newCapa: PlanAction = {
      id: newCapaId,
      description: capaDesc.trim(),
      responsable: capaResp.trim(),
      delai: capaDelai || new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10),
      statut: 'A FAIRE',
      site: selectedExerciceForCapa.site,
      originType: 'URGENCE',
      originId: selectedExerciceForCapa.id,
      typeMesure: 'ORGANISATIONNELLE',
      justificationHierarchie: "Action corrective issue du débriefing de l'exercice d'urgence minier",
      createdAt: getCurrentLocalDateTimeString().slice(0, 10),
    };

    await db.addPlanAction(newCapa);
    await db.updateExerciceUrgence(selectedExerciceForCapa.id, { planActionId: newCapaId });
    refresh();
    setSelectedExerciceForCapa(null);
    setCapaDesc('');
    setCapaDelai('');
  };

  const updateStatus = (
    id: string,
    statut: "A FAIRE" | "EN COURS" | "FAIT",
  ) => {
    db.updateSensibilisation(id, { statut });
    refresh();
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div 
        className="p-6 rounded-[2rem] border border-[#D4AF37]/40 flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all duration-300 relative overflow-hidden shadow-md text-slate-900"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="flex items-center gap-3.5 relative z-10">
          <div className="p-3 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md">
            {activeTab === "SENSIBILISATIONS" ? <Users className="w-6 h-6 font-bold" /> : <ShieldAlert className="w-6 h-6 font-bold text-rose-400" />}
          </div>
          <div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              {activeTab === "SENSIBILISATIONS" ? "Dialogues de Sécurité & Causeries" : "Exercices d'Urgence & Simulations"}
            </h2>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-200/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              {activeTab === "SENSIBILISATIONS" ? "Sensibilisations terrain & rituels HSE" : "Clause ISO 45001 / 14001 §8.2 • Essais périodiques & retours d'expérience"}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 relative z-10">
          <button
            onClick={() => setShowJournal(true)}
            className="flex items-center gap-2 px-4 py-3 bg-white/90 hover:bg-white text-slate-900 border border-[#D4AF37]/40 rounded-xl font-black text-[10px] uppercase tracking-wider shadow-sm transition-all cursor-pointer active:scale-95 shrink-0 backdrop-blur-md"
            title="Journal des modifications"
          >
            <History className="w-4 h-4 text-[#B8960C]" />
            <span>Journal des Modifs ({historyLogs.length})</span>
          </button>
          <button
            onClick={() => {
              if (activeTab === "SENSIBILISATIONS") {
                setEditingItem(null);
                setShowForm(true);
              } else {
                setExScenario('');
                setExObservations('');
                setExError('');
                setExSite((filterSite !== "TOUS" ? filterSite : (currentUser?.site !== "TOUS" ? currentUser?.site : "SMI")) as Site);
                setShowExerciceModal(true);
              }
            }}
            className="w-12 h-12 bg-mines text-white rounded-xl flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer border border-[#D4AF37]/50"
            title={activeTab === "SENSIBILISATIONS" ? "Nouvelle sensibilisation" : "Nouvel exercice d'urgence"}
          >
            <Plus className="w-6 h-6 font-black" />
          </button>
        </div>
      </div>

      {/* Sélecteur d'onglets principaux */}
      <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm max-w-xl">
        <button
          onClick={() => setActiveTab("SENSIBILISATIONS")}
          className={`flex-1 py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "SENSIBILISATIONS"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Users className="w-4 h-4 text-[#D4AF37]" />
          <span>Causeries ({items.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("EXERCICES")}
          className={`flex-1 py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "EXERCICES"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-rose-500" />
          <span>Exercices d'urgence ({exercices.length})</span>
        </button>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            placeholder={activeTab === "SENSIBILISATIONS" ? "RECHERCHER UNE CAUSERIE..." : "RECHERCHER UN EXERCICE (SCÉNARIO, OBSERVATIONS)..."}
            className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
            {["TOUS", ...SITES].map((s) => (
              <button
                key={s}
                onClick={() => setFilterSite(s)}
                className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all shrink-0 ${filterSite === s ? "bg-slate-900 border-slate-900 text-white shadow-md" : "bg-white border-slate-100 text-slate-400"}`}
              >
                {s}
              </button>
            ))}
          </div>
          {activeTab === "SENSIBILISATIONS" && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">Norme :</span>
              {["TOUS", "SECURITE", "QUALITE", "ENVIRONNEMENT", "MULTIPLE"].map((n) => (
                <button
                  key={n}
                  onClick={() => setFilterNorme(n)}
                  className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all shrink-0 ${filterNorme === n ? "bg-slate-900 border-slate-900 text-white shadow-sm" : "bg-white border-slate-100 text-slate-400 hover:text-slate-600"}`}
                >
                  {n}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {activeTab === "SENSIBILISATIONS" ? (
        <div className="space-y-4">
        <Pagination
          items={filteredItems}
          itemsPerPage={5}
          renderItem={(item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="p-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm hover:shadow-md transition-all relative overflow-hidden group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[8px] font-black bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full uppercase tracking-widest">
                      {item.site}
                    </span>
                    <span className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ${
                      item.norme === 'QUALITE' ? 'bg-purple-50 text-purple-600'
                      : item.norme === 'ENVIRONNEMENT' ? 'bg-green-50 text-green-600'
                      : item.norme === 'MULTIPLE' ? 'bg-amber-50 text-amber-600'
                      : 'bg-blue-50 text-blue-600'
                    }`}>
                      {item.norme || 'SECURITE'}
                    </span>
                    {item.objet && (
                      <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        item.objet === 'COMPETENCE'
                          ? 'bg-blue-100/80 text-blue-800 border border-blue-200'
                          : item.objet === 'SENSIBILISATION_SST'
                          ? 'bg-amber-100/80 text-amber-800 border border-amber-200'
                          : item.objet === 'SENSIBILISATION_ENV'
                          ? 'bg-emerald-100/80 text-emerald-800 border border-emerald-200'
                          : 'bg-red-100/80 text-red-800 border border-red-200'
                      }`}>
                        {item.objet === 'COMPETENCE'
                          ? 'Compétence §7.2'
                          : item.objet === 'SENSIBILISATION_SST'
                          ? `SST §7.3 (${item.sujets73?.length || 0}/6)`
                          : item.objet === 'SENSIBILISATION_ENV'
                          ? `ENV §7.3 (${item.sujetsEnv?.length || 0}/4)`
                          : 'Urgence'}
                      </span>
                    )}
                    {item.objet === 'COMPETENCE' && item.efficaciteEvaluee && (
                      <span className="text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Efficacité validée §7.2c
                      </span>
                    )}
                    {item.sujetConsultation && (
                      <span className="text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider bg-indigo-100 text-indigo-800 border border-indigo-200" title={`Sujet de consultation ISO 45001 §5.4 : ${item.sujetConsultation}`}>
                        Consultation §5.4 : {item.sujetConsultation}
                      </span>
                    )}
                    <span className="text-[9px] font-bold text-gray-300 font-mono italic">
                      {new Date(item.date).toLocaleDateString()}
                    </span>
                    <select
                      value={item.statut || "FAIT"}
                      onChange={(e) =>
                        updateStatus(item.id, e.target.value as any)
                      }
                      className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-widest border-0 cursor-pointer ${
                        item.statut === "FAIT"
                          ? "bg-emerald-50 text-emerald-600"
                          : item.statut === "EN COURS"
                            ? "bg-orange-50 text-orange-600"
                            : "bg-slate-50 text-slate-400"
                      }`}
                    >
                      <option value="A FAIRE">À FAIRE</option>
                      <option value="EN COURS">EN COURS</option>
                      <option value="FAIT">FAIT</option>
                    </select>
                  </div>
                  <h4 className="font-black text-gray-800 text-sm leading-tight mt-2">
                    {item.theme}
                  </h4>
                </div>
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                  <PDFDownloadLink
                    generateFn={() => generateSensibilisationPDF(item, true)}
                    filename={`${item.norme === 'QUALITE' ? 'CQ' : item.norme === 'ENVIRONNEMENT' ? 'CE' : item.norme === 'MULTIPLE' ? 'CHSE' : 'TBT'}_${(item.theme || 'thematique').replace(/[\/\\?%*:|"<>]/g, '_')}_${item.site || 'site'}.pdf`}
                    className="relative overflow-hidden flex items-center gap-2 px-5 py-3 bg-white text-slate-800 border border-slate-200/80 rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-sm hover:shadow-md hover:border-slate-300 transition-all cursor-pointer group active:scale-95 shrink-0"
                  >
                    {/* Continuous white/sky luminous sweep effect */}
                    <motion.div
                      className="absolute inset-0 w-[200%] h-full bg-gradient-to-r from-transparent via-white/80 via-amber-100/40 via-white/80 to-transparent -skew-x-12"
                      initial={{ x: "-100%" }}
                      animate={{ x: "100%" }}
                      transition={{
                        repeat: Infinity,
                        repeatType: "loop",
                        duration: 2.5,
                        ease: "easeInOut",
                      }}
                    />
                    <FileDown className="w-4 h-4 text-mines shrink-0 z-10 group-hover:scale-110 transition-transform" />
                    <span className="relative z-10 font-bold text-slate-700">Télécharger PDF</span>
                  </PDFDownloadLink>

                  <button
                    onClick={() => {
                      setEditingItem(item);
                      setShowForm(true);
                    }}
                    className="flex items-center gap-2 px-5 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-sm hover:shadow-md transition-all cursor-pointer active:scale-95 shrink-0"
                  >
                    <Edit className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-bold">Modifier</span>
                  </button>

                  {isHseAdmin && (
                    <button
                      onClick={() => handleDeleteSensibilisation(item)}
                      className="p-3 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-200 rounded-2xl transition-all shadow-sm cursor-pointer active:scale-95 shrink-0"
                      title="Supprimer définitivement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400">
                    <Users className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-black text-gray-600">
                    {item.presents}{" "}
                    <span className="text-[8px] opacity-40 uppercase">
                      Agents
                    </span>
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400">
                    <Clock className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-black text-gray-600">
                    {item.duree}
                    <span className="text-[8px] opacity-40 uppercase">min</span>
                  </span>
                </div>
              </div>

              {/* standard 4 steps and photo view inside lists */}
              {item.details && (Object.values(item.details).some(v => v)) && (
                <div className="mt-4 border-t border-dashed border-slate-200 pt-4 space-y-3">
                  <p className="text-[9px] font-black uppercase text-mines tracking-wider">Plan en 4 étapes associé :</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                    {item.details.esprit && (
                      <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <p className="text-[8px] font-black uppercase text-slate-400 tracking-wider">🛡️ 1. Esprit de sécurité</p>
                        <p className="text-[11px] font-semibold text-slate-800 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.esprit}</p>
                      </div>
                    )}
                    {item.details.risques && (
                      <div className="bg-red-50/40 p-3 rounded-2xl border border-red-100">
                        <p className="text-[8px] font-black uppercase text-red-500 tracking-wider">⚠️ 2. Analyse des Risques du Sujet</p>
                        <p className="text-[11px] font-semibold text-red-900 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.risques}</p>
                      </div>
                    )}
                    {item.details.prevention && (
                      <div className="bg-emerald-50/40 p-3 rounded-2xl border border-emerald-100">
                        <p className="text-[8px] font-black uppercase text-emerald-600 tracking-wider">🔍 3. Actions de Prévention & Consignes</p>
                        <p className="text-[11px] font-semibold text-emerald-900 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.prevention}</p>
                      </div>
                    )}
                    {item.details.urgence && (
                      <div className="bg-amber-50/40 p-3 rounded-2xl border border-amber-100">
                        <p className="text-[8px] font-black uppercase text-amber-600 tracking-wider">🚨 4. Conduite à Tenir en Cas d'Urgence</p>
                        <p className="text-[11px] font-semibold text-amber-900 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.urgence}</p>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {item.photo && (
                <div className="mt-4 rounded-3xl overflow-hidden max-h-60 border border-slate-100 shadow-inner">
                  <img
                    src={item.photo}
                    className="w-full h-full object-cover"
                    alt="Preuve terrain photographique de sensibilisation"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity pointer-events-none">
                <BookOpen className="w-24 h-24" />
              </div>
            </motion.div>
          )}
        />
      </div>
      ) : (
        <div className="space-y-4">
          {filteredExercices.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-[2.5rem] border border-slate-200 space-y-3 shadow-sm">
              <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-slate-900 uppercase">
                Aucun exercice d'urgence enregistré pour ce site
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto font-medium">
                Conformément aux clauses ISO 45001 §8.2 et ISO 14001 §8.2, réalisez des exercices sur table, simulations ou évacuations périodiques pour tester la réactivité opérationnelle.
              </p>
              <button
                onClick={() => {
                  setExScenario('');
                  setExObservations('');
                  setExError('');
                  setExSite((filterSite !== "TOUS" ? filterSite : (currentUser?.site !== "TOUS" ? currentUser?.site : "SMI")) as Site);
                  setShowExerciceModal(true);
                }}
                className="mt-4 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Consigner un exercice d'urgence
              </button>
            </div>
          ) : (
            <Pagination
              items={filteredExercices}
              itemsPerPage={5}
              renderItem={(ex) => (
                <motion.div
                  key={ex.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm hover:shadow-md transition-all relative overflow-hidden group space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[8px] font-black bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full uppercase tracking-widest">
                          {ex.site}
                        </span>
                        <span className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border ${
                          ex.type === 'SUR_TABLE' ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          : ex.type === 'SIMULATION' ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : ex.type === 'EVACUATION' ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {ex.type === 'SUR_TABLE' ? 'Exercice sur table'
                            : ex.type === 'SIMULATION' ? 'Simulation terrain'
                            : ex.type === 'EVACUATION' ? 'Évacuation fond'
                            : 'Urgence réelle'}
                        </span>
                        <span className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border ${
                          ex.typeUrgence === 'ENVIRONNEMENT' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : ex.typeUrgence === 'MIXTE' ? 'bg-cyan-50 text-cyan-700 border-cyan-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {ex.typeUrgence || 'SST'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 pt-1 text-xs text-slate-500 font-bold">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {ex.date}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          {ex.participants} participant(s)
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      {isHseAdmin && (
                        <button
                          onClick={() => handleDeleteExercice(ex)}
                          className="p-3 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-200 rounded-2xl transition-all shadow-sm cursor-pointer active:scale-95 shrink-0"
                          title="Supprimer l'exercice"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Scénario */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">🎯 Scénario testé :</p>
                    <p className="text-xs font-semibold text-slate-800 leading-relaxed whitespace-pre-wrap">{ex.scenario}</p>
                  </div>

                  {/* Observations & Retours d'expérience */}
                  <div className="bg-amber-50/40 p-4 rounded-2xl border border-amber-100/80 space-y-1">
                    <p className="text-[9px] font-black uppercase text-amber-700 tracking-wider">📋 Constats & Retours d'expérience :</p>
                    <p className="text-xs font-semibold text-slate-800 leading-relaxed whitespace-pre-wrap">{ex.observations}</p>
                  </div>

                  {/* Statuts conformité & CAPA */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                        ex.planRevise
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {ex.planRevise ? <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                        {ex.planRevise ? 'Plan d\'urgence révisé' : 'Plan d\'urgence non révisé'}
                      </span>

                      <span className={`text-[10px] font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                        ex.partiesExternesInformees
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {ex.partiesExternesInformees ? <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> : <Info className="w-3.5 h-3.5 text-slate-400" />}
                        {ex.partiesExternesInformees ? 'Services de secours / Tiers associés' : 'Tiers non associés'}
                      </span>
                    </div>

                    {!ex.planRevise && (
                      <div className="flex items-center gap-2">
                        {ex.planActionId ? (
                          <span className="text-[10px] font-black bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-blue-600" />
                            CAPA #{ex.planActionId.slice(-6)} rattachée
                          </span>
                        ) : (
                          <button
                            onClick={() => {
                              setSelectedExerciceForCapa(ex);
                              setCapaDesc(`Action corrective suite à l'exercice (${ex.type}) : ${ex.scenario.slice(0, 100)}`);
                              setCapaResp('Superviseur HSE / Commandement Secours');
                              setCapaDelai(new Date(Date.now() + 15 * 86400000).toISOString().slice(0, 10));
                              setCapaError('');
                            }}
                            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                          >
                            <Plus className="w-3.5 h-3.5" /> Créer une CAPA
                          </button>
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            />
          )}
        </div>
      )}

      {/* Modal de création d'exercice d'urgence */}
      <AnimatePresence>
        {showExerciceModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4 md:p-8 flex justify-center items-center"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-2xl bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-6 md:p-8 space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-rose-50 rounded-2xl text-rose-600 border border-rose-100">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 uppercase">
                      Nouvel Exercice d'Urgence (ISO 45001 / 14001 §8.2)
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      Simulation, exercice sur table ou évacuation fond
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowExerciceModal(false)}
                  className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-black hover:bg-slate-200 transition-all cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {exError && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{exError}</span>
                </div>
              )}

              <form onSubmit={handleCreateExercice} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Date de l'exercice *</label>
                    <input
                      type="date"
                      required
                      value={exDate}
                      onChange={(e) => setExDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Site minier *</label>
                    <select
                      value={exSite}
                      onChange={(e) => setExSite(e.target.value as Site)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                    >
                      {SITES.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Type d'exercice *</label>
                    <select
                      value={exType}
                      onChange={(e) => setExType(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                    >
                      <option value="SUR_TABLE">SUR_TABLE — Exercice sur table (État-major)</option>
                      <option value="SIMULATION">SIMULATION — Simulation terrain pratique</option>
                      <option value="EVACUATION">EVACUATION — Exercice d'évacuation fond</option>
                      <option value="URGENCE_REELLE">URGENCE_REELLE — Événement / Urgence réelle</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Thématique d'urgence *</label>
                    <select
                      value={exTypeUrgence}
                      onChange={(e) => setExTypeUrgence(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                    >
                      <option value="SST">SST — Sécurité & Santé au Travail</option>
                      <option value="ENVIRONNEMENT">ENVIRONNEMENT — Urgence environnementale</option>
                      <option value="MIXTE">MIXTE — SST & Environnement combinés</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Nombre de participants *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={exParticipants}
                    onChange={(e) => setExParticipants(parseInt(e.target.value, 10) || 1)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">
                    Scénario testé (≥ 15 caractères) *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Ex: Simulation d'incendie sur chargeuse en rampe -150m avec mise en œuvre des auto-sauveteurs et repli en chambre de refuge..."
                    value={exScenario}
                    onChange={(e) => setExScenario(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-800 leading-relaxed"
                  />
                  <span className="text-[10px] text-slate-400 font-bold">{exScenario.trim().length}/15 car. min</span>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">
                    Observations & retours d'expérience (≥ 15 caractères) *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Ex: Évacuation réalisée en 4 minutes. Bonne étanchéité de la chambre de refuge. Dysfonctionnement mineur détecté sur une valve d'air comprimé..."
                    value={exObservations}
                    onChange={(e) => setExObservations(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-800 leading-relaxed"
                  />
                  <span className="text-[10px] text-slate-400 font-bold">{exObservations.trim().length}/15 car. min</span>
                </div>

                {/* Questions booléennes normatives */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exPlanRevise}
                      onChange={(e) => setExPlanRevise(e.target.checked)}
                      className="w-5 h-5 rounded text-slate-900 border-slate-300 focus:ring-slate-900"
                    />
                    <div>
                      <span className="text-xs font-black uppercase text-slate-800 block">Plan d'urgence révisé suite à l'exercice ?</span>
                      <span className="text-[10px] text-slate-500 font-medium">Cochez si le PUI ou les fiches réflexes ont été mis à jour suite au débriefing.</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer pt-2 border-t border-slate-200/60">
                    <input
                      type="checkbox"
                      checked={exPartiesExternes}
                      onChange={(e) => setExPartiesExternes(e.target.checked)}
                      className="w-5 h-5 rounded text-slate-900 border-slate-300 focus:ring-slate-900"
                    />
                    <div>
                      <span className="text-xs font-black uppercase text-slate-800 block">Services d'urgence, donneur d'ordre ou intervenants informés ou associés ?</span>
                      <span className="text-[10px] text-slate-500 font-medium">Exigence ISO 45001 §8.2 d : communication et association des parties externes aux exercices.</span>
                    </div>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowExerciceModal(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-black text-xs uppercase tracking-wider hover:bg-slate-100 transition-all cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer"
                  >
                    Consigner l'exercice
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Quick CAPA pour Exercice */}
      <AnimatePresence>
        {selectedExerciceForCapa && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4 md:p-8 flex justify-center items-center"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-6 md:p-8 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-50 rounded-2xl text-amber-600 border border-amber-100">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 uppercase">
                      Créer une CAPA post-exercice
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      Exigence ISO 45001 §8.2 : Plan d'action correctif
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedExerciceForCapa(null)}
                  className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-black hover:bg-slate-200 transition-all cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {capaError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold">
                  {capaError}
                </div>
              )}

              <form onSubmit={handleCreateCapaForExercice} className="space-y-4">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs text-slate-600">
                  <span className="font-bold text-slate-800">Exercice concerné :</span> {selectedExerciceForCapa.scenario.slice(0, 80)}... ({selectedExerciceForCapa.site})
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Description de l'action corrective *</label>
                  <textarea
                    required
                    rows={3}
                    value={capaDesc}
                    onChange={(e) => setCapaDesc(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Responsable désigné *</label>
                  <input
                    type="text"
                    required
                    value={capaResp}
                    onChange={(e) => setCapaResp(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Échéance limite (Délai) *</label>
                  <input
                    type="date"
                    required
                    value={capaDelai}
                    onChange={(e) => setCapaDelai(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedExerciceForCapa(null)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-black text-xs uppercase hover:bg-slate-100 transition-all cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer"
                  >
                    Valider et créer la CAPA
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black/60 shadow-2xl pt-20"
          >
            <div className="min-h-full">
              <div className="sticky top-0 p-4 flex justify-end">
                <button
                  onClick={() => {
                    setShowForm(false);
                    setEditingItem(null);
                  }}
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black text-xl hover:bg-white/30 transition-all shadow-lg"
                >
                  ✕
                </button>
              </div>
              <FormComponent
                key={editingItem ? `edit-${editingItem.id}` : "new-sensib"}
                editingItem={editingItem}
                onSuccess={() => {
                  setShowForm(false);
                  setEditingItem(null);
                  refresh();
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showJournal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4 md:p-12 flex justify-center items-center"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="w-full max-w-5xl bg-white border border-slate-200 shadow-2xl rounded-[2.5rem] flex flex-col max-h-[85vh] overflow-hidden"
            >
              {/* Header */}
              <div className="p-6 md:p-8 border-b border-slate-100 flex items-center justify-between bg-slate-50">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-50 rounded-2xl text-amber-600 border border-amber-100">
                    <History className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-xl md:text-2xl font-black text-slate-900 uppercase tracking-tight font-tech">
                      Journal des Modifications • Dialogues de sécurité
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                      Registre des actions d'édition • Traçabilité HSE EXCELLENCE
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowJournal(false)}
                  className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black rounded-xl text-[9px] uppercase tracking-wider cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 shadow-sm"
                >
                  ✕ Quitter
                </button>
              </div>

              {/* Table / Content */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-4 custom-scrollbar">
                {historyLogs.length === 0 ? (
                  <div className="py-20 text-center space-y-3">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300 animate-pulse">
                      <History className="w-8 h-8" />
                    </div>
                    <p className="text-sm font-bold uppercase tracking-wider text-slate-400">
                      Aucun enregistrement de modification trouvé
                    </p>
                    <p className="text-[10px] text-slate-300 uppercase tracking-widest font-black">
                      Les futures éditions de séances s'afficheront ici de manière transparente.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-3xl border border-slate-150 bg-white shadow-inner">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-150 text-[9px] font-black uppercase tracking-widest text-slate-400 font-tech">
                          <th className="p-4 pl-6">Date de Modif</th>
                          <th className="p-4">Modifié Par</th>
                          <th className="p-4">Dialogue Concerné</th>
                          <th className="p-4">Détails des Changements</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                        {historyLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/30 transition-colors">
                            <td className="p-4 pl-6 font-mono text-[9.5px] text-slate-500 font-bold whitespace-nowrap">
                              {new Date(log.modifiedAt).toLocaleString("fr-FR")}
                            </td>
                            <td className="p-4 font-black text-rose-700 text-[10px] uppercase tracking-tight whitespace-nowrap">
                              👤 {log.modifiedBy}
                            </td>
                            <td className="p-4 space-y-1">
                              <span className="text-[8px] font-black bg-blue-50 text-blue-600 px-2 rounded-full uppercase tracking-widest inline-block">{log.site}</span>
                              <p className="font-extrabold text-[11px] text-slate-800 uppercase leading-tight">{log.theme}</p>
                            </td>
                            <td className="p-4">
                              <div className="space-y-1.5 max-w-md">
                                {log.changes.map((ch, idx) => (
                                  <div key={idx} className="bg-amber-50/30 border border-amber-100 rounded-lg p-2 flex flex-col gap-1 text-[9.5px]">
                                    <span className="font-black text-[8px] uppercase tracking-wider text-amber-700">{ch.field}</span>
                                    <div className="flex items-center gap-1.5 font-semibold text-slate-600 flex-wrap">
                                      <span className="line-through text-slate-400 bg-slate-50 px-1 py-0.5 rounded border border-slate-100">{ch.oldVal}</span>
                                      <span className="text-slate-400 font-bold">➔</span>
                                      <span className="text-emerald-700 font-extrabold bg-emerald-50 px-1 py-0.5 rounded border border-emerald-100">{ch.newVal}</span>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>

              {/* Footer */}
              <div className="p-6 md:p-8 border-t border-slate-100 flex justify-end bg-slate-50 gap-3">
                <button
                  onClick={() => setShowJournal(false)}
                  className="px-8 py-4 bg-slate-900 hover:bg-slate-800 text-white font-black rounded-2xl text-[10px] uppercase tracking-widest shadow-xl cursor-pointer transition-all active:scale-95 flex items-center gap-2"
                >
                  Retourner aux Dialogues
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTargetItem && (
        <DemandeSuppressionModal
          isOpen={!!deleteTargetItem}
          onClose={() => setDeleteTargetItem(null)}
          collection={deleteTargetItem.collection}
          recordId={deleteTargetItem.id}
          libelle={deleteTargetItem.libelle}
          site={deleteTargetItem.site}
          currentUser={currentUser}
          onDirectDelete={deleteTargetItem.directDelete}
          onSuccess={(msg) => {
            showToast(msg);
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

export const THEME_PRESETS_QUALITE: Record<string, { risques: string[]; prevention: string[]; urgence: string }> = {
  "Politique Qualité et objectifs du SMQ": {
    risques: [
      "Méconnaissance de la politique qualité et des objectifs SMQ par le personnel de terrain.",
      "Décisions opérationnelles prises sans lien avec les priorités qualité de l'organisme.",
    ],
    prevention: [
      "Afficher et rappeler régulièrement la politique qualité et ses objectifs mesurables.",
      "Relier chaque poste de travail à un objectif qualité concret et compréhensible.",
    ],
    urgence: "Tout écart constaté par rapport à la politique qualité doit être signalé sans délai à l'encadrement."
  },
  "Culture Qualité et comportement éthique (ISO 9001:2026)": {
    risques: [
      "Pratiques contraires à l'éthique professionnelle (falsification de données, dissimulation d'anomalies).",
      "Absence de culture qualité partagée menant à des comportements individuels non alignés.",
    ],
    prevention: [
      "Rappeler les valeurs et le comportement éthique attendu par la direction.",
      "Encourager le signalement transparent de toute anomalie sans crainte de représailles.",
    ],
    urgence: "Toute suspicion de manquement à l'éthique doit être remontée immédiatement à la hiérarchie."
  },
  "Satisfaction client et exigences produit/service": {
    risques: [
      "Écart entre le service rendu et les attentes réelles du client ou donneur d'ordre.",
      "Absence de prise en compte des retours clients dans les pratiques quotidiennes.",
    ],
    prevention: [
      "Rappeler les exigences contractuelles et les attentes explicites du client.",
      "Encourager la remontée systématique des retours et réclamations clients.",
    ],
    urgence: "Toute réclamation ou insatisfaction client doit être tracée et transmise sans délai au référent qualité."
  },
  "Traitement des non-conformités et actions correctives": {
    risques: [
      "Non-conformité non détectée ou non traitée, risquant de se reproduire.",
      "Action corrective engagée sans analyse de cause racine, donc inefficace.",
    ],
    prevention: [
      "Documenter systématiquement toute non-conformité dès sa détection.",
      "Rechercher la cause racine avant de définir une action corrective durable.",
    ],
    urgence: "Toute non-conformité critique doit être isolée immédiatement pour éviter sa propagation."
  },
  "Maîtrise documentaire et informations documentées": {
    risques: [
      "Utilisation d'un document périmé ou non validé sur le terrain.",
      "Absence de traçabilité des révisions et mises à jour documentaires.",
    ],
    prevention: [
      "Vérifier systématiquement que le document utilisé est bien la version en vigueur.",
      "Signaler toute incohérence ou obsolescence documentaire au responsable qualité.",
    ],
    urgence: "En cas de doute sur la validité d'un document, suspendre son usage et vérifier auprès du service qualité."
  },
  "Rôle et responsabilités qualité de chacun": {
    risques: [
      "Confusion sur les rôles et responsabilités qualité au sein de l'équipe.",
      "Tâches qualité non réalisées faute de responsable clairement identifié.",
    ],
    prevention: [
      "Rappeler à chacun son rôle précis dans le système de management qualité.",
      "Clarifier les responsabilités en cas de doute avec l'encadrement direct.",
    ],
    urgence: "Toute ambiguïté sur une responsabilité qualité doit être clarifiée avant de poursuivre l'activité concernée."
  }
};

export const THEME_PRESETS: Record<string, { risques: string[]; prevention: string[]; urgence: string }> = {
  "Gestion des parois et purge (Puits/Galeries)": {
    risques: [
      "Éboulements rocheux imprévus avec chutes de blocs depuis la voûte.",
      "Instabilité des parements non purgés sous l'effet du temps ou des infiltrations.",
      "Vibrations intenses induites par le passage répété des engins lourds de fond."
    ],
    prevention: [
      "Purger méticuleusement du haut vers le bas, toujours à l'abri d'un réseau soutenu.",
      "Arroser abondamment les parements avant la purge pour détecter les fissures masquées.",
      "Mettre en place un balisage rouge d'exclusion physique strict pour la zone."
    ],
    urgence: "Excellence exige un retrait instantané face à tout bruit suspect de la roche au front. Ne travaillez jamais seul ou sous une zone non purgée !"
  },
  "Risques Gaz : CO, NO2 et méthane au fond": {
    risques: [
      "Intoxication mortelle rapide par les gaz inodores et invisibles du tir (CO, NO2).",
      "Asphyxie instantanée au front par chute brutale du taux d'oxygène disponible.",
      "Risque d'inflammation ou explosion du méthane accumulé en cul-de-sac souterrain."
    ],
    prevention: [
      "Attendre au moins 30 minutes après le tir avant d'autoriser l'accès au chantier.",
      "Étalonner et tester quotidiennement le bon état des détecteurs multigaz portatifs.",
      "S'assurer du débit d'air et du fonctionnement continu de la ventilation secondaire."
    ],
    urgence: "En cas d'alarme de détection de gaz ou de malaise, évacuez instantanément le chantier vers la galerie principale d'entrée d'air frais !"
  },
  "Ventilation : Circuit d'air et barrages": {
    risques: [
      "Stagnation de chaleur excessive et d'émanations viciées au front de taille.",
      "Court-circuit aérologique majeur causé par une porte ou un barrage laissé ouvert.",
      "Perte subite du débit de renouvellement d'air aux chantiers les plus profonds."
    ],
    prevention: [
      "Fermer systématiquement toutes les portes d'aérage de sas après chaque passage.",
      "Inspecter quotidiennement les gaines de ventilation et scotcher toute déchirure.",
      "Remonter immédiatement à l'encadrement toute sensation de baisse notable d'aérage."
    ],
    urgence: "En cas d'arrêt prolongé des ventilateurs de surface, arrêtez les engins diesel et regroupez-vous calmement à l'entrée d'air principale."
  },
  "Manipulation des explosifs et tirs de mine": {
    risques: [
      "Explosion soudaine lors du transport, de la manipulation ou de la pose des tirs.",
      "Impact mortel par projection de blocs rocheux dans le réseau de galeries voisines.",
      "Présence critique de ratés de tir non détonés restés dans le front après coup."
    ],
    prevention: [
      "Autoriser uniquement le boutefeu qualifié à manipuler et connecter les détonateurs.",
      "Balisier physiquement et poster des gardiens inflexibles à chaque accès au secteur.",
      "Laver copieusement le front à l'eau sous pression après le tir pour déceler les ratés."
    ],
    urgence: "Au moindre doute sur la présence d'un raté après un tir, interdisez l'accès et relancez la procédure sécurisée avec le boutefeu agréé."
  },
  "Consignation et Lock-Out électrique": {
    risques: [
      "Contact électrique direct provoquant des brûlures ou une électrocution fatale.",
      "Redémarrage intempestif de l'engin ou de la pompe pendant la phase de maintenance.",
      "Départ d'incendie technique dans les armoires ou coffrets de distribution du fond."
    ],
    prevention: [
      "Appliquer impérativement son cadenas personnel sur l'organe d'isolement principal.",
      "Réaliser systématiquement une vérification d'absence de tension (VAT) avant d'opérer.",
      "Suspendre et protéger tous les câbles d'alimentation pour éviter l'écrasement par engin."
    ],
    urgence: "Chez Excellence, pas de consignation, pas de travail ! Verrouiller les énergies à la source est notre absolue loi de sécurité active."
  },
  "Circulation des engins en rampe et galeries": {
    risques: [
      "Collision mortelle avec un compagnon à pied liée à la visibilité restreinte en cabine.",
      "Perte de contrôle motrice ou de freinage lors de la descente ou montée en rampe.",
      "Écrasement de personnel par manque d'espace de dégagement ou repli latéral."
    ],
    prevention: [
      "Établir un signal visuel ou un accord radio limpide avant d'approcher un engin de mine.",
      "Tester impérativement les freins, le klaxon et le gyrophare au début de chaque quart.",
      "Se replier systématiquement dans les niches de sécurité lors du passage de véhicules."
    ],
    urgence: "Gardez à l'esprit que le piéton a toujours la priorité absolue de passage ! Veillez à ce que vos vestes rétroréflechissantes soient propres."
  },
  "Soutènement : Boulonnage, Grillage et Gunitage": {
    risques: [
      "Effondrement brutal de la voûte en l'absence de consolidation rapide du rocher.",
      "Glissement de plaques de roche et rupture des boulons d'ancrage défectueux.",
      "Chutes de béton projeté ou projection de grillage sous tension élastique au toit."
    ],
    prevention: [
      "Suivre scrupuleusement le plan géotechnique d'espacement des boulons prescrit au site.",
      "Respecter sans déviation le temps de malaxage chimique et de prise de la résine.",
      "Toujours avancer de manière rétrograde, en se tenant constamment sous toit renforcé."
    ],
    urgence: "Ne faites jamais de reconnaissance, de travail ou même un passage sous un toit non soutenu. Le soutènement sauve nos vies !"
  },
  "Incendie au fond : Utilisation des auto-sauveteurs": {
    risques: [
      "Asphyxie fulgurante par inhalation des fumées grasses issues de feux moteurs ou pneus.",
      "Perte totale d'orientation thermique suite à l'opacité extrême du nuage de suie.",
      "Risque d'asphyxie au monoxyde de carbone pour le personnel démuni de protection."
    ],
    prevention: [
      "Conserver son auto-sauveteur de protection accroché obligatoirement à la ceinture.",
      "S'exercer régulièrement pour maîtriser la pose réglementaire en moins de 15 secondes.",
      "Connaître l'emplacement des lignes de vie et le chemin des chambres de refuge du secteur."
    ],
    urgence: "En cas de perception d'émanation de fumée noire au fond : ouvrez l'auto-sauveteur, serrez le pince-nez et évacuez sans panique !"
  },
  "Travail en hauteur sur échelles et plateformes": {
    risques: [
      "Chute de hauteur mortelle due à une glissade, une perte d'appui ou un déséquilibre.",
      "Chute accidentelle d'accouplements ou outils lourds sur les mineurs au rez-de-chaussée.",
      "Renversement de plateforme mobile mal calée ou chargée au-delà des limites admises."
    ],
    prevention: [
      "S'ancrer systématiquement à l'aide d'un harnais double longe sur un point d'ancrage testé.",
      "Équiper toutes les structures surélevées de plinthes, rails et garde-corps rigides.",
      "Balisier rigoureusement les abords au sol pour interdire le passage sous la zone."
    ],
    urgence: "Tout dépassement d'une hauteur de 1,80m sans harnais de sécurité est formellement proscrit. Votre vie dépend de cet ancrage !"
  },
  "Manutention manuelle et ergonomie en milieu exigu": {
    risques: [
      "Lumbagos, hernies ou affections articulaires aiguës par effort brutal au dos.",
      "Écrasement ou coincement des mains lors de l'assemblage de barres ou de tuyauteries.",
      "Fatigue physique par l'adoption prolongée de postures forcées ou inconfortables."
    ],
    prevention: [
      "Fléchir les jambes et garder le dos rectiligne pour soulever les matériels de fond.",
      "Savoir demander de l'aide à son équipe ou privilégier les appareils de levage.",
      "Porter des gants renforcés de manutention et s'accorder de courtes pauses d'étirement."
    ],
    urgence: "Respectez les capacités physiques de votre corps ! Pour toute manipulation de charge supérieure de 25 kg, l'aide mécanique est obligatoire."
  },
  "Risques liés aux convoyeurs et points rentrants": {
    risques: [
      "Happement corporel irréversible par contact direct avec les tambours en rotation active.",
      "Chute de blocs minéralisés défilant à haute cadence le long de la bande transporteuse.",
      "Départ d'incendie dû au frottement anormal du tapis de gomme sur un tambour grippé."
    ],
    prevention: [
      "Garantir la présence de grilles et cages de protection sur l'ensemble des points d'engrènement.",
      "Interdire le nettoyage manuel ou la maintenance tant que le convoyeur est en service.",
      "S'assurer du fonctionnement et de l'accessibilité permanente du cordon de déclenchement d'urgence."
    ],
    urgence: "Au moindre frottement suspect ou signe d'accumulation sur le tapis : tirez sans délai le câble d'arrêt d'urgence et signalez !"
  },
  "Signalisation et communication au fond (Radio/Codes)": {
    risques: [
      "Incompréhension des consignes radio provoquant des comportements accidentogènes.",
      "Collision aux intersections de galeries par omission d'annonce radio obligatoire.",
      "Retard de détection d'alertes dues au brouillage ou à la non-maîtrise du matériel."
    ],
    prevention: [
      "Suivre la règle de la communication fermée : répéter la consigne entendue avant d'agir.",
      "S'annoncer systématiquement par son nom et son engin à chaque approche stratégique.",
      "Respecter scrupuleusement le code normalisé des coups de klaxon avant tout mouvement."
    ],
    urgence: "La radio est le lien opérationnel direct avec la sécurité générale. Laissez les canaux d'appel dégagés de toute conversation secondaire."
  },
  "Lutte contre la poussière : Abattage et Arrosage": {
    risques: [
      "Inhalation de silice cristalline invisible à long terme causant la silicose de mineur.",
      "Perte de visibilité critique pour les conducteurs d'engins dans les chantiers de marinage.",
      "Encrassement rapide des équipements et risques d'aspiration de poussières combustibles."
    ],
    prevention: [
      "Utiliser continuellement les buses d'arrosage et brumisateurs lors de l'abattage.",
      "Arroser à grande eau le front de taille après le tir pour fixer les microparticules au sol.",
      "Porter son demi-masque respiratoire de classe FFP3 avec rigueur tout au long du poste."
    ],
    urgence: "La poussière de silice est un danger silencieux et irréversible. Protégez vos poumons aujourd'hui pour être en bonne santé demain !"
  },
  "Premiers secours en milieu souterrain": {
    risques: [
      "Aggravation d'un traumatisme médullaire lors de déplacements intempestifs d'une victime.",
      "Retard de déploiement des secours extérieurs liée à une description floue du sinistre.",
      "Infection ou contamination du personnel blessé suite au manque d'hygiène locale."
    ],
    prevention: [
      "Mémoriser l'emplacement des brancards, valises médicales et trousses de secours.",
      "Former chaque poste pour maintenir au moins deux secouristes du travail (SST) actifs.",
      "Formuler une alerte radio structurée : Qui ? Où précisément ? Quel type d'atteinte ? Combien de blessés ?"
    ],
    urgence: "Face à l'accident : sécurisez le lieu (sécurité d'abord), protégez le blessé contre d'autres chutes, puis lancez l'appel d'urgence."
  },
  "Gestion des huiles usagées et des déversements": {
    risques: [
      "Infiltration irrémédiable d'hydrocarbures altérant la qualité des sols et nappes d'eau souterraine.",
      "Accumulation de graisses et huiles combustibles à proximité des zones de mécanique du fond.",
      "Chutes et glissades de compagnons par pellicule d'huile projetée sur la piste."
    ],
    prevention: [
      "Placer des plateaux et cuves d'égouttage sous les engins lors de chaque vidange.",
      "Entreposer tous les fûts d'huiles et liquides techniques dans les zones de rétention étanches.",
      "Épandre des absorbants d'origine minérale sur toute flaque résiduelle ou fuite décelée.",
      "Assurer la récupération et la traçabilité complète des huiles usagées."
    ],
    urgence: "Notre devoir de mineur intègre la protection de l'environnement de travail. Contenez toute fuite d'huile ou déversement par des absorbants ou de la sciure !"
  },
  "Vérification des engins avant poste (Prise en main)": {
    risques: [
      "Perte subite des capacités de freinage ou d'articulation de la machine en rampe d'accès.",
      "Départ de feu compartiment moteur par frottement ou tuyau de lubrification fuyard.",
      "Défaut d'éclairage empêchant le repérage à temps de compagnons à pied au fond."
    ],
    prevention: [
      "Compléter soigneusement et sans omettre de ligne son livret d'autonomie (Take 5).",
      "Éprouver l'efficacité des freins de service, d'urgence, du klaxon et de l'extincteur.",
      "Alerter sans attendre le contremaître mécanique pour tout dommage ou fuite d'huile."
    ],
    urgence: "Une machine défectueuse ou présentant un défaut de freinage ne doit en aucun cas rouler au fond. Bloquez l'engin et alertez !"
  },
  "Consignes en cas de perte de visibilité (Fumée/Poussière)": {
    risques: [
      "Collisions graves entre matériels mobiles du fond ou écrasement de piétons à pied.",
      "Désorientation totale au sein des chantiers adjacents et asphyxie par les gaz.",
      "Inquiétude collective menant à des manœuvres hâtives ou dangereuses d'engins."
    ],
    prevention: [
      "Ralentir ou garer l'équipement en sécurité latérale, gyrophares allumés de suite.",
      "Pour s'évacuer, suivre toujours visuellement ou manuellement la conduite principale d'air.",
      "Se déplacer à vitesse contrôlée, tête baissée, sous l'éclairage de sa lampe individuelle."
    ],
    urgence: "Si l'atmosphère devient brumeuse avec présence avérée de gaz de combustion : ouvrez l'auto-sauveteur, ajustez le pince-nez et évacuez !"
  },
  "Sécurité du personnel en zone de tir": {
    risques: [
      "Destruction tissulaire ou mort par surpression de l'onde de détonation de tir.",
      "Projections de roche et de déblais propulsés à haute énergie par le tir de développement.",
      "Intoxication violente par exposition soudaine aux fumées de dynamitage de front."
    ],
    prevention: [
      "Évacuer la zone d'influence et se poster au point de ralliement réglementaire.",
      "Mettre en place des têtes de barrière constituées de gardiens physiques inamovibles.",
      "Attendre la levée d'alerte ainsi que le feu vert formel et écrit du boutefeu en chef."
    ],
    urgence: "La zone de tir est un espace mortel tant que l'autorisation de retour n'est pas proclamée. Ne franchissez jamais les balises de tir !"
  },
  "Gestion des déchets et propreté des galeries": {
    risques: [
      "Chutes de plain-pied, entorses ou lésions par encombrement des voies par des ferrailles.",
      "Propagation accélérée d'incendie favorisée par le stockage sauvage de détritus secs.",
      "Développement de parasites attirés par des résidus organiques de repas laissés."
    ],
    prevention: [
      "Éliminer les restes d'emballages de produits ou de repas à chaque fin de poste actif.",
      "Entreposer sélectivement les déchets métalliques et plastiques dans les bacs du garage.",
      "Garantir le désencombrement total et permanent des accès de secours et des refuges."
    ],
    urgence: "L'ordre et la netteté évitent les chutes de plain-pied et facilitent une évacuation rapide. Rangez méthodiquement vos chantiers !"
  }
};

// Table de rétro-compatibilité en lecture pour les anciens libellés de thèmes hors métier
export const THEME_LEGACY_MAP: Record<string, string> = {
  'Gestion des effluents et huiles usagées': 'Gestion des huiles usagées et des déversements',
};

export const normalizeTheme = (theme?: string | null): string => {
  if (!theme) return '';
  return THEME_LEGACY_MAP[theme] || theme;
};

// Rétro-compatibilité : assurer que l'ancien libellé pointe vers le nouveau contenu
for (const [oldTheme, newTheme] of Object.entries(THEME_LEGACY_MAP)) {
  if (THEME_PRESETS[newTheme]) {
    THEME_PRESETS[oldTheme] = THEME_PRESETS[newTheme];
  }
}

export function SensibilisationForm({ onSuccess, editingItem }: { onSuccess: () => void; editingItem: any }) {
  const [data, setData] = useState<Partial<Sensibilisation>>(() => {
    if (editingItem) {
      return {
        ...editingItem,
        norme: editingItem.norme || 'SECURITE',
        objet: editingItem.objet || undefined,
        sujets73: editingItem.sujets73 || [],
        sujetsEnv: editingItem.sujetsEnv || [],
        efficaciteEvaluee: editingItem.efficaciteEvaluee ?? false,
        sujetConsultation: editingItem.sujetConsultation || undefined,
        details: {
          esprit: editingItem.details?.esprit || "",
          risques: editingItem.details?.risques || "",
          prevention: editingItem.details?.prevention || "",
          urgence: editingItem.details?.urgence || "",
        },
      };
    }
    return {
      site: "SMI",
      date: getCurrentLocalDateTimeString(),
      norme: 'SECURITE',
      objet: undefined,
      sujets73: [],
      sujetsEnv: [],
      efficaciteEvaluee: false,
      sujetConsultation: undefined,
      theme: THEMES[0],
      duree: 15,
      presents: 0,
      statut: "FAIT",
      details: {
        esprit: "",
        risques: "",
        prevention: "",
        urgence: "",
      },
      photo: null,
    };
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [customFieldsTouched, setCustomFieldsTouched] = useState({
    esprit: !!editingItem,
    risques: !!editingItem,
    prevention: !!editingItem,
    urgence: !!editingItem,
  });

  const [lastTheme, setLastTheme] = useState<string>("Soutènement de galeries");

  // Charger le thème discuté lors de la dernière sensibilisation
  useEffect(() => {
    try {
      const all = db.getSensibilisations();
      if (all && all.length > 0) {
        const sorted = [...all].sort((a, b) => (b.date || "").localeCompare(a.date || ""));
        setLastTheme(sorted[0].theme);
      }
    } catch (e) {
      console.warn(e);
    }
  }, []);

  // Détermination dynamique des modèles de textes pré-remplis
  const dateObj = new Date(data.date || "");
  const formattedDate = isNaN(dateObj.getTime())
    ? new Date().toLocaleDateString("fr-FR")
    : dateObj.toLocaleDateString("fr-FR");
  const formattedTime = !isNaN(dateObj.getTime())
    ? dateObj.toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' }).replace(':', 'H')
    : "14H00";

  const isQualite = data.norme === 'QUALITE';

  const defaultEsprit = isQualite
    ? `• CADRE & CONTEXTE DE LA SÉANCE QUALITÉ :
Dans le cadre de l'animation de notre culture Qualité et de l'amélioration continue (ISO 9001:2026), nous avons tenu notre causerie sur le thème prioritaire : « ${data.theme || ""} ». La séance du ${formattedDate} à ${formattedTime} GMT s'est déroulée de manière interactive et constructive. Nous avons rappelé l'importance de l'excellence opérationnelle et de la conformité aux exigences clients.

• ANIMATION & ÉCHANGES PARTICIPATIFS :
La séance s'est tenue en présence de ${data.presents || 0} participants. Les discussions ont favorisé une prise de parole libre pour partager les retours d'expérience sur la maîtrise des processus et les bonnes pratiques.`
    : `• CADRE & CONTEXTE DE LA SÉANCE :
Dans le cadre de l'animation active de notre culture « Zéro Accident » chez EXCELLENCE, nous avons tenu notre causerie hebdomadaire sur le thème prioritaire : « ${data.theme || ""} ». La séance du ${formattedDate} à ${formattedTime} GMT s'est déroulée de manière interactive et constructive pour un retour d'expérience optimal. Nous avons débuté par une récapitulation des engagements pris lors du thème précédent (« ${lastTheme} ») afin d'assurer un suivi continu et robuste de nos actions Sécurité sur le terrain.

• ANIMATION & ÉCHANGES PARTICIPATIFS :
La séance s'est tenue en présence de ${data.presents || 0} agents de poste. Les discussions ont favorisé une prise de parole libre et proactive de la part de l'ensemble de l'équipe. Chacun a pu contribuer activement en partageant ses observations opérationnelles directes et ses remarques pragmatiques sur les meilleures pratiques de terrain.`;

  const effectiveTheme = normalizeTheme(data.theme);
  const preset = THEME_PRESETS[effectiveTheme] || THEME_PRESETS[data.theme || ""] || null;
  const presetQualite = THEME_PRESETS_QUALITE[data.theme || ""] || null;

  const defaultRisques = isQualite
    ? (presetQualite
      ? `📋 ANALYSE DU PROBLÈME / NON-CONFORMITÉ :
• Écart potentiel ou anomalie constatée : ${presetQualite.risques[0]}
• Cause racine ou facteur d'apparition : ${presetQualite.risques[1] || "Non spécifié"}`
      : `📋 ANALYSE DU PROBLÈME / NON-CONFORMITÉ :
• Écart potentiel ou anomalie constatée : Risque de dérive processus, non-respect des spécifications produit/service ou défaut de traçabilité.
• Cause racine identifiée : Défaut d'application de procédure, information documentée non à jour ou communication insuffisante.
• Impact potentiel sur la satisfaction client : Retouche, retard de livraison ou réclamation client.`)
    : (preset
      ? `⚠️ DIAGNOSTIC DES RISQUES MAJEURS & IMPACTS SÉCURITÉ :
• Danger ou menace principale identifiée : ${preset.risques[0]}
• Facteur d'exposition ou action risquée au chantier : ${preset.risques[1]}
• Impact redouté sur la santé et l'intégrité de l'agent : ${preset.risques[2] || "Non spécifié"}`
      : `⚠️ DIAGNOSTIC DES RISQUES MAJEURS & IMPACTS SÉCURITÉ :
• Danger ou menace principale identifiée : Risque majeur de chute de roches, glissement de blocs ou éboulis depuis le toit ou les parements.
• Facteur d'exposition ou action risquée au chantier : Travail actif sous toit non purgé, manque de vigilance ou coactivité mal régulée au front.
• Impact redouté sur la santé et l'intégrité de l'agent : Blessures corporelles graves par écrasement matériel, choc physique direct, ou lésions articulaires sévères.`);

  const defaultPrevention = isQualite
    ? (presetQualite
      ? `🎯 ACTIONS CORRECTIVES & BONNES PRATIQUES :
• Action de maîtrise immédiate : ${presetQualite.prevention[0]}
• Action corrective pérenne / standard : ${presetQualite.prevention[1] || "Non spécifié"}`
      : `🎯 ACTIONS CORRECTIVES & BONNES PRATIQUES :
• Action de maîtrise immédiate : Isolement des éléments non conformes et application stricte des contrôles à la source.
• Action corrective pérenne : Mise à jour de la documentation opérationnelle et diffusion des standards de travail.
• Auto-contrôle individuel : Vérification méthodique avant transmission à l'étape suivante du processus.`)
    : (preset
      ? `🔍 BARRIÈRES DE DÉFENSE & DISPOSITIFS DE MAÎTRISE :
• Élimination collective (Sécurisation de la zone) : ${preset.prevention[0]}
• Consigne opérationnelle systématique : ${preset.prevention[1]}
• Protection individuelle et auto-contrôle de l'agent : ${preset.prevention[2] || "Non spécifié"}`
      : `🔍 BARRIÈRES DE DÉFENSE & DISPOSITIFS DE MAÎTRISE :
• Élimination collective (Sécurisation de la zone) : Foration et arrosage systématique de la zone pour tasser la poussière, couplés à une purge soignée et rigoureuse.
• Consigne opérationnelle systématique : Respect rigoureux du plan géotechnique et pose rapide de soutènement adéquat (Split Set, grillage).
• Protection individuelle et auto-contrôle de l'agent : Signalement en temps réel de toute anomalie détectée au chef de section et port strict et continu des EPI adéquats.`);

  const defaultUrgence = isQualite
    ? (presetQualite
      ? `📈 SUIVI & VÉRIFICATION D'EFFICACITÉ :
• Règle de signalement / Réflexe immédiat : ${presetQualite.urgence}
• Engagement collectif de l'équipe : Chacun s'engage à être acteur de la conformité qualité et à signaler immédiatement toute dérive.`
      : `📈 SUIVI & VÉRIFICATION D'EFFICACITÉ :
• Critères de suivi et indicateurs : Contrôle régulier à 30 jours pour vérifier la disparition complète de la non-conformité.
• Engagement collectif de l'équipe : Chacun s'engage à être acteur de la conformité qualité et à signaler immédiatement toute dérive.`)
    : (preset
      ? `🚨 CONDUITE À TENIR EN CAS D'URGENCE & ENGAGEMENTS :
• Consignes de repli immédiates : ${preset.urgence}
• Engagement collectif de l'équipe : Nous réaffirmons formellement notre devoir de vigilance partagée et notre autonomie d'exercice de notre droit de retrait en cas de situation à risque non maîtrisée.`
      : `🚨 CONDUITE À TENIR EN CAS D'URGENCE & ENGAGEMENTS :
• Consignes de repli immédiates : Face à un bruit suspect ou vibrations anormales, arrêt immédiat du travail, repli ordonné sous une zone consolidée sûre et alerte instantanée de l'ingénieur de quart ou superviseur HSE.
• Engagement collectif de l'équipe : Nous réaffirmons formellement notre devoir de vigilance partagée et notre autonomie d'exercice de notre droit de retrait en cas de situation à risque non maîtrisée.`);

  // Mettre à jour dynamiquement les textes si l'utilisateur ne les a pas modifiés manuellement
  useEffect(() => {
    setData((prev) => {
      const details = { ...prev.details };
      let changed = false;

      if (!customFieldsTouched.esprit && details.esprit !== defaultEsprit) {
        details.esprit = defaultEsprit;
        changed = true;
      }
      if (!customFieldsTouched.risques && details.risques !== defaultRisques) {
        details.risques = defaultRisques;
        changed = true;
      }
      if (!customFieldsTouched.prevention && details.prevention !== defaultPrevention) {
        details.prevention = defaultPrevention;
        changed = true;
      }
      if (!customFieldsTouched.urgence && details.urgence !== defaultUrgence) {
        details.urgence = defaultUrgence;
        changed = true;
      }

      return changed ? { ...prev, details } : prev;
    });
  }, [data.date, data.presents, data.theme, lastTheme, customFieldsTouched, defaultEsprit, defaultRisques, defaultPrevention, defaultUrgence]);

  const handleDetailChange = (field: 'esprit' | 'risques' | 'prevention' | 'urgence', val: string) => {
    setCustomFieldsTouched((prev) => ({ ...prev, [field]: true }));
    setData((prev) => ({
      ...prev,
      details: {
        ...(prev.details || { esprit: "", risques: "", prevention: "", urgence: "" }),
        [field]: val,
      },
    }));
  };

  const handleCapture = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const validation = await validateImageFile(file);
      if (!validation.isValid) {
        const activeUser = db.getCurrentUser();
        await db.logSecurityThreat({
          userId: activeUser?.id || "unknown",
          userEmail: (activeUser as any)?.email || "unknown",
          userRole: (activeUser as any)?.actualRole || activeUser?.role || "unknown",
          userSite: activeUser?.site || "unknown",
          threatType: validation.threatType || "MALICIOUS_FILE_UPLOAD",
          field: "dialogue_security_photo_upload",
          rawValue: `Nom: ${file.name}, MIME: ${file.type}, Taille: ${file.size}`,
          sanitizedValue: "BLOCKED",
          blocked: true,
          severity: "HIGH",
          deviceInfo: navigator.userAgent
        });
        window.dispatchEvent(new CustomEvent("security-alert", { detail: validation.error || "Fichier malveillant ou non autorisé." }));
        return;
      }

      const reader = new FileReader();
      reader.onloadend = () => {
        const rawResult = reader.result as string;
        compressImage(rawResult).then((compressedResult) => {
          setData(prev => ({ ...prev, photo: compressedResult }));
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    setFormError(null);
    if (!data.site || !data.theme) {
      setFormError("ERREUR : Le site et le thème sont obligatoires.");
      return;
    }

    if (!data.objet) {
      setFormError("ERREUR : L'objet de la session est obligatoire (Compétence / formation, Sensibilisation SST — §7.3, Sensibilisation ENV — §7.3 ou Urgence / évacuation).");
      return;
    }

    if (data.objet === 'SENSIBILISATION_SST' && (!data.sujets73 || data.sujets73.length === 0)) {
      setFormError("ERREUR : Pour une Sensibilisation SST (§7.3), vous devez sélectionner au moins un sujet normatif parmi les 6 proposés.");
      return;
    }

    if (data.objet === 'SENSIBILISATION_ENV' && (!data.sujetsEnv || data.sujetsEnv.length === 0)) {
      setFormError("ERREUR : Pour une Sensibilisation environnementale (§7.3), vous devez sélectionner au moins un sujet normatif parmi les 4 proposés.");
      return;
    }

    if (data.date && new Date(data.date) > new Date()) {
      setFormError("ERREUR : La date de la causerie ne peut pas être située dans le futur.");
      return;
    }

    if (!data.presents || data.presents < 1) {
      setFormError("ERREUR : Le nombre de participants présents doit être d'au moins 1 personne.");
      return;
    }

    if (!data.duree || data.duree < 5) {
      setFormError("ERREUR : La durée de la sensibilisation doit être d'au moins 5 minutes.");
      return;
    }

    if (!data.photo) {
      setFormError("ERREUR CRITIQUE : Une photo preuve terrain est obligatoire pour enregistrer la causerie de sécurité.");
      return;
    }

    setIsSubmitting(true);

    try {
      if (editingItem) {
        // Detect differences for journal logs
        const changes: { field: string; oldVal: string | number; newVal: string | number }[] = [];
        if (editingItem.site !== data.site) {
          changes.push({ field: "Site", oldVal: editingItem.site, newVal: data.site || "" });
        }
        if (editingItem.objet !== data.objet) {
          changes.push({ field: "Objet de session", oldVal: editingItem.objet || "Non renseigné", newVal: data.objet || "" });
        }
        if (editingItem.theme !== data.theme) {
          changes.push({ field: "Thème", oldVal: editingItem.theme, newVal: data.theme || "" });
        }
        if (editingItem.presents !== data.presents) {
          changes.push({ field: "Présents", oldVal: editingItem.presents, newVal: data.presents || 0 });
        }
        if (editingItem.duree !== data.duree) {
          changes.push({ field: "Durée", oldVal: editingItem.duree, newVal: data.duree || 0 });
        }
        if (editingItem.statut !== data.statut) {
          changes.push({ field: "Statut", oldVal: editingItem.statut, newVal: data.statut || "" });
        }
        if (editingItem.norme !== data.norme) {
          changes.push({ field: "Norme", oldVal: editingItem.norme || "SECURITE", newVal: data.norme || "SECURITE" });
        }
        if (editingItem.photo !== data.photo) {
          changes.push({ field: "Photo", oldVal: "Ancienne Photo", newVal: "Nouvelle Photo" });
        }
        if (editingItem.details?.esprit !== data.details?.esprit) {
          changes.push({ field: "Esprit de sécurité", oldVal: "Texte modifié", newVal: "Texte modifié" });
        }
        if (editingItem.details?.risques !== data.details?.risques) {
          changes.push({ field: "Risques", oldVal: "Texte modifié", newVal: "Texte modifié" });
        }
        if (editingItem.details?.prevention !== data.details?.prevention) {
          changes.push({ field: "Prévention", oldVal: "Texte modifié", newVal: "Texte modifié" });
        }
        if (editingItem.details?.urgence !== data.details?.urgence) {
          changes.push({ field: "Urgence", oldVal: "Texte modifié", newVal: "Texte modifié" });
        }

        if (changes.length > 0) {
          const logItem: DialogueEditLog = {
            id: crypto.randomUUID(),
            dialogueId: editingItem.id,
            modifiedAt: new Date().toISOString(),
            modifiedBy: "Yahya Ouzrirou",
            site: (data.site as Site) || editingItem.site,
            theme: data.theme || editingItem.theme,
            changes,
          };
          await db.addDialogueEditLog(logItem);
        }

        const updatedItem: Sensibilisation = {
          ...editingItem,
          site: data.site as Site,
          date: data.date!,
          theme: data.theme!,
          norme: (data.norme as any) || editingItem.norme || "SECURITE",
          objet: data.objet,
          sujets73: data.objet === 'SENSIBILISATION_SST' ? (data.sujets73 || []) : undefined,
          sujetsEnv: data.objet === 'SENSIBILISATION_ENV' ? (data.sujetsEnv || []) : undefined,
          efficaciteEvaluee: data.objet === 'COMPETENCE' ? Boolean(data.efficaciteEvaluee) : undefined,
          sujetConsultation: data.sujetConsultation || undefined,
          duree: data.duree!,
          presents: data.presents!,
          statut: (data.statut as any) || "FAIT",
          details: data.details as any,
          photo: data.photo,
          synced: false,
        };
        await db.updateSensibilisation(editingItem.id, updatedItem);
        generateSensibilisationPDF(updatedItem, false);
      } else {
        const newItem: Sensibilisation = {
          id: crypto.randomUUID(),
          site: data.site as Site,
          date: data.date!,
          theme: data.theme!,
          norme: (data.norme as any) || "SECURITE",
          objet: data.objet,
          sujets73: data.objet === 'SENSIBILISATION_SST' ? (data.sujets73 || []) : undefined,
          sujetsEnv: data.objet === 'SENSIBILISATION_ENV' ? (data.sujetsEnv || []) : undefined,
          efficaciteEvaluee: data.objet === 'COMPETENCE' ? Boolean(data.efficaciteEvaluee) : undefined,
          sujetConsultation: data.sujetConsultation || undefined,
          duree: data.duree!,
          presents: data.presents!,
          statut: (data.statut as any) || "FAIT",
          details: data.details as any,
          photo: data.photo,
          synced: false,
        };

        db.addSensibilisation(newItem);
        generateSensibilisationPDF(newItem);
      }
      onSuccess();
    } catch (err: any) {
      setFormError("Erreur lors de l'enregistrement de la sensibilisation : " + (err.message || err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-6 bg-white rounded-t-3xl shadow-inner max-w-4xl mx-auto">
      <h2 className="text-xl font-bold flex items-center gap-3 text-gray-800">
        <BookOpen className="text-hydro" /> {editingItem ? "Modifier le Dialogue de sécurité" : "Nouvelle Sensibilisation"}
      </h2>

      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
              Site EXCELLENCE
            </label>
            <select
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800"
              value={data.site}
              onChange={(e) =>
                setData({ ...data, site: e.target.value as Site })
              }
            >
              {SITES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
              Date & Heure
            </label>
            <input
              type="datetime-local"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 text-xs font-medium text-slate-800"
              value={data.date}
              onChange={(e) => setData({ ...data, date: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
              Durée (min)
            </label>
            <input
              type="number"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-bold text-slate-800"
              value={data.duree}
              onChange={(e) =>
                setData({ ...data, duree: parseInt(e.target.value) || 0 })
              }
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Norme concernée
          </label>
          <div className="flex gap-2">
            {([
              { value: 'SECURITE', label: 'Sécurité' },
              { value: 'QUALITE', label: 'Qualité' },
              { value: 'ENVIRONNEMENT', label: 'Environnement' },
              { value: 'MULTIPLE', label: 'Multiple' },
            ] as const).map((n) => (
              <button
                key={n.value}
                type="button"
                onClick={() => setData({ ...data, norme: n.value, theme: '' })}
                className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${data.norme === n.value ? "bg-slate-900 border-slate-900 text-white shadow-lg" : "bg-white border-slate-100 text-slate-400"}`}
              >
                {n.label}
              </button>
            ))}
          </div>
        </div>

        {/* Objet de la session (ISO 45001 §7.2 / §7.3) */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Objet de la session *
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-300"
            value={data.objet || ''}
            onChange={(e) => {
              const val = e.target.value as any;
              setData({
                ...data,
                objet: val || undefined,
                sujets73: val === 'SENSIBILISATION_SST' ? (data.sujets73 || []) : [],
                sujetsEnv: val === 'SENSIBILISATION_ENV' ? (data.sujetsEnv || []) : [],
                efficaciteEvaluee: val === 'COMPETENCE' ? Boolean(data.efficaciteEvaluee) : false,
              });
            }}
          >
            <option value="" disabled>-- Sélectionner l'objet de la session * --</option>
            <option value="COMPETENCE">Compétence / formation</option>
            <option value="SENSIBILISATION_SST">Sensibilisation SST — §7.3</option>
            <option value="SENSIBILISATION_ENV">Sensibilisation Environnementale — §7.3</option>
            <option value="URGENCE">Urgence / évacuation</option>
          </select>

          {/* Si SENSIBILISATION_SST : multi-sélection obligatoire (≥ 1) */}
          {data.objet === 'SENSIBILISATION_SST' && (
            <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-3 mt-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black text-amber-900 uppercase tracking-wider">
                  Sujets abordés (§7.3) * (au moins 1 obligatoire)
                </label>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                  {data.sujets73?.length || 0} / 6 sélectionné(s)
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {SUJETS_73_CONFIG.map((sj) => {
                  const isSelected = data.sujets73?.includes(sj.id as any);
                  return (
                    <div
                      key={sj.id}
                      onClick={() => {
                        const current = data.sujets73 || [];
                        const next = isSelected
                          ? current.filter(x => x !== sj.id)
                          : [...current, sj.id as any];
                        setData({ ...data, sujets73: next });
                      }}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer select-none transition-all ${
                        isSelected
                          ? 'bg-amber-100/90 border-amber-400 text-amber-950 font-semibold shadow-xs'
                          : 'bg-white border-amber-200/60 text-slate-700 hover:bg-amber-50/60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        readOnly
                        checked={isSelected}
                        className="mt-0.5 rounded border-amber-400 text-[#D4AF37] focus:ring-0 cursor-pointer"
                      />
                      <span className="leading-snug text-[11px]">{sj.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Si SENSIBILISATION_ENV : multi-sélection obligatoire (≥ 1) */}
          {data.objet === 'SENSIBILISATION_ENV' && (
            <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 space-y-3 mt-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black text-emerald-900 uppercase tracking-wider">
                  Sujets environnementaux (§7.3) * (au moins 1 obligatoire)
                </label>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  {data.sujetsEnv?.length || 0} / 4 sélectionné(s)
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {SUJETS_ENV_CONFIG.map((sj) => {
                  const isSelected = data.sujetsEnv?.includes(sj.id as any);
                  return (
                    <div
                      key={sj.id}
                      onClick={() => {
                        const current = data.sujetsEnv || [];
                        const next = isSelected
                          ? current.filter(x => x !== sj.id)
                          : [...current, sj.id as any];
                        setData({ ...data, sujetsEnv: next });
                      }}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer select-none transition-all ${
                        isSelected
                          ? 'bg-emerald-100/90 border-emerald-400 text-emerald-950 font-semibold shadow-xs'
                          : 'bg-white border-emerald-200/60 text-slate-700 hover:bg-emerald-50/60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        readOnly
                        checked={isSelected}
                        className="mt-0.5 rounded border-emerald-400 text-emerald-600 focus:ring-0 cursor-pointer"
                      />
                      <span className="leading-snug text-[11px]">{sj.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Si COMPETENCE : case « Efficacité de la formation évaluée (§7.2 c) » */}
          {data.objet === 'COMPETENCE' && (
            <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-200 space-y-2 mt-2">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(data.efficaciteEvaluee)}
                  onChange={(e) => setData({ ...data, efficaciteEvaluee: e.target.checked })}
                  className="w-4 h-4 rounded border-blue-300 text-blue-600 focus:ring-0 cursor-pointer"
                />
                <span className="text-xs font-bold text-blue-950">
                  Efficacité de la formation évaluée (§7.2 c)
                </span>
              </label>
              <p className="text-[11px] text-blue-700 ml-7">
                Cochez cette case si les actions pour évaluer l'efficacité de la compétence / formation ont été réalisées et documentées.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Thématique abordée
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800"
            value={data.theme}
            onChange={(e) => setData({ ...data, theme: e.target.value })}
          >
            <option value="" disabled>Sélectionner un thème...</option>
            {data.theme && !(
              (data.norme === 'QUALITE' ? THEMES_QUALITE
                : data.norme === 'ENVIRONNEMENT' ? THEMES_ENVIRONNEMENT
                : data.norme === 'MULTIPLE' ? [...THEMES, ...THEMES_QUALITE, ...THEMES_ENVIRONNEMENT]
                : THEMES
              ).includes(data.theme)
            ) && (
              <option value={data.theme}>{data.theme}</option>
            )}
            {(data.norme === 'QUALITE' ? THEMES_QUALITE
              : data.norme === 'ENVIRONNEMENT' ? THEMES_ENVIRONNEMENT
              : data.norme === 'MULTIPLE' ? [...THEMES, ...THEMES_QUALITE, ...THEMES_ENVIRONNEMENT]
              : THEMES
            ).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        {/* Sujet de consultation (ISO 45001 §5.4) - Facultatif */}
        <div className="space-y-1">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Sujet de consultation (facultatif)
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-300"
            value={data.sujetConsultation || ''}
            onChange={(e) => {
              const val = e.target.value as SujetConsultationSST | '';
              setData({
                ...data,
                sujetConsultation: val ? (val as SujetConsultationSST) : undefined,
              });
            }}
          >
            <option value="">-- Aucun sujet de consultation spécifique (facultatif) --</option>
            <option value="POLITIQUE">Politique S&ST (POLITIQUE)</option>
            <option value="ROLES">Rôles, responsabilités et autorités (ROLES)</option>
            <option value="EXIGENCES_LEGALES">Exigences légales et autres exigences (EXIGENCES_LEGALES)</option>
            <option value="OBJECTIFS">Objectifs de S&ST et planification (OBJECTIFS)</option>
            <option value="SOUS_TRAITANTS">Maîtrise des sous-traitants et prestataires (SOUS_TRAITANTS)</option>
            <option value="SURVEILLANCE">Surveillance, mesure et évaluation (SURVEILLANCE)</option>
            <option value="AUDIT">Programme d’audit interne (AUDIT)</option>
            <option value="AMELIORATION">Amélioration continue (AMELIORATION)</option>
            <option value="AUTRE">Autre sujet de consultation (AUTRE)</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Statut du Dialogue
          </label>
          <div className="flex gap-2">
            {(["A FAIRE", "EN COURS", "FAIT"] as const).map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setData({ ...data, statut: s })}
                className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${data.statut === s ? "bg-slate-900 border-slate-900 text-white shadow-lg" : "bg-white border-slate-100 text-slate-400"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Nombre de Travailleurs
          </label>
          <input
            type="number"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-bold text-slate-800"
            placeholder="Ex: 20"
            value={data.presents || ""}
            onChange={(e) =>
              setData({ ...data, presents: parseInt(e.target.value) || 0 })
            }
          />
        </div>

        {/* Plan en 4 étapes Excellence */}
        <div className="space-y-4 pt-4 border-t border-gray-50">
          <p className="text-[10px] font-black text-hydro uppercase tracking-widest leading-none">
            {data.norme === 'QUALITE' ? "Standard de Sensibilisation Qualité en 4 Étapes" : "Standard de Sensibilisation en 4 Étapes"}
          </p>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-hydro">🛡️</span> {data.norme === 'QUALITE' ? "1. Contexte et enjeu qualité" : "1. Esprit de sécurité"}
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder={data.norme === 'QUALITE' ? "Contexte et enjeu qualité abordé..." : "Nous nous sommes réunis..."}
              value={data.details?.esprit}
              onChange={(e) => handleDetailChange('esprit', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-red-500">⚠️</span> {data.norme === 'QUALITE' ? "2. Analyse du problème / non-conformité" : "2. Analyse des Risques du Sujet"}
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder={data.norme === 'QUALITE' ? "Analyse de la non-conformité ou risque qualité..." : "Dangers et risques identifiés..."}
              value={data.details?.risques}
              onChange={(e) => handleDetailChange('risques', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-emerald-600">🔍</span> {data.norme === 'QUALITE' ? "3. Actions correctives et bonnes pratiques" : "3. Actions de Prévention & Consignes"}
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder={data.norme === 'QUALITE' ? "Actions correctives et bonnes pratiques..." : "Règles de sécurité et actions de prévention active..."}
              value={data.details?.prevention}
              onChange={(e) => handleDetailChange('prevention', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-amber-600">🚨</span> {data.norme === 'QUALITE' ? "4. Suivi et vérification d'efficacité" : "4. Conduite à Tenir en Cas d'Urgence"}
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder={data.norme === 'QUALITE' ? "Indicateurs de suivi et vérification d'efficacité..." : "Engagement permanent ou réflexe d'urgence..."}
              value={data.details?.urgence}
              onChange={(e) => handleDetailChange('urgence', e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Preuve visuelle (Obligatoire)
          </label>
          <label
            className={`w-full h-44 border-2 border-dashed rounded-3xl flex flex-col items-center justify-center gap-3 transition-all cursor-pointer overflow-hidden ${data.photo ? "border-hydro bg-hydro/5" : "border-gray-200 bg-gray-50"}`}
          >
            {data.photo ? (
              <img
                src={data.photo}
                className="w-full h-full object-cover"
                alt="Capture terrain"
              />
            ) : (
              <>
                <div className="p-4 bg-white rounded-full shadow-sm text-hydro">
                  <Camera className="w-8 h-8" />
                </div>
                <span className="text-xs text-gray-500 font-bold uppercase tracking-tight">
                  Prendre la photo du groupe
                </span>
              </>
            )}
            <input
              type="file"
              accept="image/*"
              capture="environment"
              className="hidden"
              onChange={handleCapture}
            />
          </label>
        </div>

        {formError && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-2xl text-center">
            {formError}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={isSubmitting}
          className="w-full py-5 bg-hydro text-white font-black rounded-2xl shadow-xl shadow-hydro/30 active:scale-95 transition-all mt-6 uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer text-sm"
        >
          {isSubmitting ? "Enregistrement..." : editingItem ? <>VALIDER LA MODIFICATION</> : <>AJOUTER & GÉNÉRER PDF</>}
        </button>
      </div>
    </div>
  );
}

