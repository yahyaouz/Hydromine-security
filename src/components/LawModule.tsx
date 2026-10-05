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
  DocStatut, RevueDirection, DecisionRevueDirection, EvenementLog, LoiEvaluation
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

export function LawModule() {
  const [laws] = useState<LegalReference[]>(LAWS_DATA);
  const [filter, setFilter] = useState<LawCategory | "TOUS">("TOUS");
  const [search, setSearch] = useState("");

  const [selectedSite, setSelectedSite] = useState<Site>("SMI");
  const [evaluations, setEvaluations] = useState<LoiEvaluation[]>(() => db.getLoiEvaluations());

  // Formulaire d'édition par loi
  const [draftPreuves, setDraftPreuves] = useState<Record<string, string>>({});
  const [draftApplicables, setDraftApplicables] = useState<Record<string, 'OUI' | 'NON' | 'A_DETERMINER'>>({});
  const [draftStatuts, setDraftStatuts] = useState<Record<string, 'CONFORME' | 'NON_CONFORME' | 'NON_EVALUE'>>({});
  const [validationErrors, setValidationErrors] = useState<Record<string, string>>({});
  const [savingId, setSavingId] = useState<string | null>(null);

  const [checkedPoints, setCheckedPoints] = useState<
    Record<string, Record<number, boolean>>
  >(() => {
    const saved = localStorage.getItem("excellence_laws_points");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Ignorer l'erreur
      }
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

  const handleSaveEvaluation = async (lawId: string) => {
    const ev = getEvaluationForLaw(lawId);
    const applicable = draftApplicables[lawId] !== undefined ? draftApplicables[lawId] : ev.applicable;
    const statutConformite = draftStatuts[lawId] !== undefined ? draftStatuts[lawId] : ev.statutConformite;
    const preuve = draftPreuves[lawId] !== undefined ? draftPreuves[lawId] : (ev.preuve || '');

    if (statutConformite === 'CONFORME' && preuve.trim().length < 15) {
      setValidationErrors(prev => ({
        ...prev,
        [lawId]: 'Preuve obligatoire (min. 15 caractères) pour valider la conformité.'
      }));
      return;
    }

    setSavingId(lawId);
    const todayStr = new Date().toISOString().slice(0, 10);
    const dateDetermination = (applicable === 'OUI' || applicable === 'NON') ? (ev.dateDetermination || todayStr) : undefined;
    const dateEvaluation = (statutConformite === 'CONFORME' || statutConformite === 'NON_CONFORME') ? (ev.dateEvaluation || todayStr) : undefined;

    await db.saveLoiEvaluation({
      id: ev.id,
      lawId,
      site: selectedSite,
      applicable,
      dateDetermination,
      statutConformite,
      dateEvaluation,
      preuve: preuve.trim(),
      planActionId: ev.planActionId
    });

    setEvaluations(db.getLoiEvaluations());
    setSavingId(null);
  };

  const handleCreateCAPA = async (law: LegalReference) => {
    const ev = getEvaluationForLaw(law.id);
    const paId = `pa-loi-${selectedSite}-${law.id}-${Date.now().toString().slice(-4)}`;
    const newPA: PlanAction = {
      id: paId,
      description: `Mise en conformité légale : ${law.title} (${selectedSite})`,
      responsable: "Responsable HSE Site",
      delai: new Date(Date.now() + 30 * 86400000).toISOString().slice(0, 10),
      statut: "A FAIRE",
      originId: law.id,
      originType: "MANUEL",
      site: selectedSite,
      createdAt: new Date().toISOString()
    };

    await db.addPlanAction(newPA);
    const todayStr = new Date().toISOString().slice(0, 10);
    await db.saveLoiEvaluation({
      id: ev.id,
      lawId: law.id,
      site: selectedSite,
      applicable: ev.applicable === 'A_DETERMINER' ? 'OUI' : ev.applicable,
      dateDetermination: ev.dateDetermination || todayStr,
      statutConformite: 'NON_CONFORME',
      dateEvaluation: ev.dateEvaluation || todayStr,
      preuve: ev.preuve,
      planActionId: paId
    });

    setEvaluations(db.getLoiEvaluations());
  };

  const togglePoint = (lawId: string, idx: number) => {
    const lawPoints = { ...(checkedPoints[lawId] || {}) };
    lawPoints[idx] = !lawPoints[idx];
    const updated = { ...checkedPoints, [lawId]: lawPoints };
    setCheckedPoints(updated);
    localStorage.setItem("excellence_laws_points", JSON.stringify(updated));
    // Les points clés restent une aide de lecture et ne valent pas conformité (règle ISO 45001 §6.1.3/9.1.2)
  };

  const lawsCheckedCount = (lawId: string) => {
    return Object.values(checkedPoints[lawId] || {}).filter(Boolean).length;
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
    const matchesSearch =
      l.title.toLowerCase().includes(search.toLowerCase()) ||
      l.officialName.toLowerCase().includes(search.toLowerCase()) ||
      l.category.toLowerCase().includes(search.toLowerCase()) ||
      l.keyPoints.some((kp) => kp.toLowerCase().includes(search.toLowerCase()));
    return matchesFilter && matchesSearch;
  });

  const lawOfMonth = laws.find((l) => l.isLawOfMonth);

  // Statistiques de conformité dynamiques par site
  const currentSiteEvaluations = evaluations.filter((e) => e.site === selectedSite);
  const complianceStates: Record<string, boolean> = {};
  laws.forEach((l) => {
    const ev = currentSiteEvaluations.find((e) => e.lawId === l.id);
    complianceStates[l.id] = ev?.statutConformite === "CONFORME";
  });
  const totalCount = laws.length;
  const compliantCount = laws.filter((l) => complianceStates[l.id]).length;
  const complianceScore =
    totalCount > 0 ? (compliantCount / totalCount) * 100 : 0;

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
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
              {Math.round(complianceScore)}%
            </div>
            <div>
              <p className="text-[9px] font-black text-slate-500 uppercase tracking-widest leading-none">
                Taux de Conformité ({selectedSite})
              </p>
              <p className="text-xs font-bold text-slate-900 mt-1">
                {compliantCount} / {totalCount} Textes Validés
              </p>
            </div>
          </div>

          <button
            onClick={() =>
              generateLegalAuditPDF(laws, complianceStates, complianceScore)
            }
            className="px-4 py-3 bg-slate-900 hover:bg-slate-800 text-white border border-[#D4AF37]/50 rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center justify-center gap-2"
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
            EXCELLENCE HSE COMPLIANCE STANDARD v2.1
          </div>
        </div>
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
          {SITES.map((s) => (
            <button
              key={s}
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

      {lawOfMonth && (
        <div className="bg-slate-900 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
          <div className="relative z-10 space-y-6">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black text-hydro uppercase tracking-[0.3em] bg-hydro/10 px-4 py-2 rounded-full border border-hydro/20 flex items-center gap-2">
                <Award className="w-4 h-4" /> Focus Réglementaire du Mois
              </span>
              <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest">
                {lawOfMonth.category}
              </span>
            </div>
            <div className="space-y-2">
              <h3 className="text-3xl font-black text-white tracking-tighter italic leading-tight">
                {lawOfMonth.title}
              </h3>
              <p className="text-xs text-hydro font-black uppercase tracking-widest">
                {lawOfMonth.officialName}
              </p>
            </div>
            <div className="bg-white/5 p-6 rounded-[2rem] border border-white/10 backdrop-blur-sm">
              <p className="text-slate-300 font-medium italic leading-relaxed">
                "{lawOfMonth.decisionSummary}"
              </p>
            </div>
            <div className="flex gap-4">
              {lawOfMonth.keyPoints.slice(0, 2).map((kp, i) => (
                <div
                  key={i}
                  className="px-4 py-2 bg-white/5 rounded-xl border border-white/5 text-[9px] font-bold text-slate-400 uppercase tracking-widest"
                >
                  {kp}
                </div>
              ))}
            </div>
          </div>
          <div className="absolute -bottom-20 -right-20 w-96 h-96 bg-hydro/20 blur-[120px] rounded-full" />
        </div>
      )}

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
                  <span className="text-[10px] font-bold text-slate-300 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />{" "}
                    {new Date(law.date).getFullYear()}
                  </span>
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
                </div>
              </div>
              <button className="p-4 bg-slate-50 text-slate-400 rounded-2xl hover:bg-slate-900 hover:text-white transition-all group/btn">
                <ExternalLink className="w-5 h-5 group-hover/btn:scale-110 transition-transform" />
              </button>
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
                        checkedPoints[law.id] && checkedPoints[law.id][idx]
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
                  const statutVal = draftStat !== undefined ? draftStat : ev.statutConformite;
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
                        <label className="block text-[9px] font-black uppercase text-slate-500 tracking-wider mb-1">
                          Applicable à nos activités ? (Clause 6.1.3)
                        </label>
                        <select
                          value={applicableVal}
                          onChange={(e) => handleApplicableChange(law.id, e.target.value as any)}
                          className="w-full text-xs font-bold rounded-xl border border-slate-200 p-2.5 bg-white text-slate-800 focus:outline-none focus:border-hydro"
                        >
                          <option value="A_DETERMINER">À déterminer</option>
                          <option value="OUI">Oui (Applicable)</option>
                          <option value="NON">Non (Non applicable)</option>
                        </select>
                      </div>

                      {/* Select 2 : Conformité */}
                      <div>
                        <label className="block text-[9px] font-black uppercase text-slate-500 tracking-wider mb-1">
                          Conformité réglementaire (Clause 9.1.2)
                        </label>
                        <select
                          value={statutVal}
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
                          ev.planActionId ? (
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
                            <button
                              onClick={() => handleCreateCAPA(law)}
                              className="w-full py-2 px-3 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                            >
                              <AlertTriangle className="w-3.5 h-3.5 text-white" />
                              <span>Créer une CAPA</span>
                            </button>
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

      {/* RAPPORT DES SUGGESTIONS DE MODIFICATIONS (EXPERT HSE SENIOR) */}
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
            EXPERT HSE SENIOR
          </span>
        </div>

        {/* Audit Core Analysis */}
        {laws.filter((l) => !complianceStates[l.id]).length === 0 ? (
          <div className="text-center py-10 space-y-4">
            <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto" />
            <div>
              <h4 className="text-lg font-black uppercase text-slate-800 font-tech">
                STATUT GÉNÉRAL DE SÉCURITÉ : CONFORMITÉ ABSOLUE
              </h4>
              <p className="text-xs text-slate-500 mt-2 max-w-xl mx-auto leading-relaxed font-sans">
                Félicitations ! L'évaluation montre un alignement total des opérations de <strong>EXCELLENCE</strong> avec le cadre législatif marocain et les normes internationales.
              </p>
            </div>
            {/* Arabic RTL Banner */}
            <div dir="rtl" className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50 max-w-xl mx-auto space-y-1">
              <p className="text-sm font-extrabold text-[#10B981]">تحقيق المطابقة القانونية الكاملة - EXCELLENCE</p>
              <p className="text-xs text-slate-600 font-semibold">
                جميع تدابير السلامة، التهوية، ومقاومة تساقط الأحجار ومراقبة الآلات مطابقة لدفاتر التحملات والقوانين الجاري بها العمل.
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="p-5 bg-amber-50 border border-amber-200/50 rounded-3xl flex items-start gap-4">
              <AlertTriangle className="w-6 h-6 text-amber-600 shrink-0 mt-0.5" />
              <div>
                <h4 className="text-sm font-black uppercase text-slate-900 font-tech">
                  {laws.filter((l) => !complianceStates[l.id]).length} Diagnostic(s) critique(s) en suspens
                </h4>
                <p className="text-xs text-slate-600 font-medium mt-1 leading-relaxed font-sans">
                  L'audit montre des écarts réglementaires actifs. En tant qu'<strong>Expert HSE Senior</strong>, je vous prescris les modifications et rectifications immédiates ci-dessous pour protéger juridiquement et techniquement le site minier de <strong>EXCELLENCE</strong>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {laws.filter((l) => !complianceStates[l.id]).map((law) => {
                // Determine a specific technical / legal recommendation based on ID
                let rec = "Mettre à jour l'audit complet de ce registre ou procéder à l'inspection immédiate par un organisme certifié.";
                let recDarija = "يجب تسوية الوضعية القانونية ومراقبة المعايير التقنية فورا.";
                
                if (law.id === 'L1') {
                  rec = "Nommer formellement un agent de sécurité civile et consigner la responsabilité civile de l'état-major.";
                  recDarija = "تعيين المسؤول المدني وتأمين السلامة الشاملة للعمال.";
                } else if (law.id === 'L2') {
                  rec = "Renforcer l'aérage forcé (débit minimum 50L/s par homme) et systématiser la purge avant toute reprise pour bloquer les risques de تساقط الأحجار.";
                  recDarija = "تأمين التهوئة الكافية وتحصين الأسقف بالدعم الإجباري لتفادي خطر تساقط الأحجار.";
                } else if (law.id === 'L3_Water') {
                  rec = "Installer d'urgence des piézomètres certifiés par l'Agence de Bassin Hydraulique (ABH) pour contrôler la nappe.";
                  recDarija = "تثبيت أجهزة قياس مستوى المياه الجوفية والحد من تسرب المياه الحمضية.";
                } else if (law.id === 'L5') {
                  rec = "Mettre sous scellés séparés les détonateurs et les explosifs en présence de la Gendarmerie Royale.";
                  recDarija = "الفصل التام للمتفجرات عن الصواعق تحت حراسة الدرك الملكي وإيقاف أي تلاعب بالملفات.";
                } else if (law.id === 'L6') {
                  rec = "Activer formellement les réunions mensuelles du Comité de Sécurité et d'Hygiène (CSH des 4 derniers trimestres).";
                  recDarija = "تفعيل لجنة السلامة وحفظ الصحة وتدريب العمال على حق الانسحاب عند الخطر.";
                } else if (law.id === 'L10_Statut') {
                  rec = "Organiser des élections transparentes pour nommer les Délégués à la Sécurité des Mineurs de fond.";
                  recDarija = "انتخاب مناديب السلامة وعمال المنجم لمراقبة الآبار والأنفاق أسبوعيا.";
                } else if (law.id === 'L11_Secours') {
                  rec = "Acquérir des Appareils Respiratoires Isolants (ARI) Dräger pour le corps de sauvetage et faire une simulation d'asphyxie.";
                  recDarija = "توفير أقنعة التنفس المستقلة في الملاجئ وإجراء تمرين إخلاء سنوي يحاكي الاختناق.";
                } else if (law.id === 'L12_OIT') {
                  rec = "Intégrer les chartes de leadership participatif OIT 176 dans les sessions de causeries (Toolbox meetings).";
                  recDarija = "احترام المعايير الدولية لمنظمة العمل الدولية وإشراك العمال في اتخاذ القرار وتأمين الوقاية.";
                } else if (law.id === 'L13_Loi49') {
                  rec = "Réaliser une simulation acoustique et sismique de dynamitage pour mitiger le mécontentement local.";
                  recDarija = "قياس مستويات الضجيج والاهتزازات الناتجة عن التفجير لحماية التجمعات السكنية المجاورة.";
                } else if (law.id === 'L14_Classed') {
                  rec = "Déclarer légalement vos installations classées (stockage de carburant, groupes électrogènes) en Préfecture au titre de la 1ère classe.";
                  recDarija = "ترخيص مخازن الوقود والمولدات الكبرى لدى السلطات الإقليمية.";
                }

                return (
                  <div key={law.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-black bg-[#E82127]/10 text-[#E82127] border border-[#E82127]/20 px-2 py-0.5 rounded-md uppercase">
                        ÉCART : {law.title}
                      </span>
                      <span className="text-[9px] font-mono text-slate-400 font-bold">
                        ID: {law.id}
                      </span>
                    </div>
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-[#E82127] uppercase tracking-wider font-tech">
                        MODIFICATION PRESCRITE (EXPERT HSE) :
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
                <Globe className="w-4 h-4" /> Ministère des Mines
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
            <h3 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic">
              Valeurs Limites d'Exposition (VLEP Maroc)
            </h3>
            <p className="text-slate-500 font-medium text-sm">
              Seuils réglementaires officiels pour les gaz en milieu minier
              (Arrêté 147-08)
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
                    <p className="text-xs font-bold text-slate-900 mt-1">
                      Norme Marocaine NM
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                      VLEP (ppm)
                    </p>
                    <p className="text-2xl font-black text-slate-900">
                      {v.vlep_ppm}{" "}
                      <sub className="text-xs font-medium text-slate-400 uppercase">
                        ppm
                      </sub>
                    </p>
                  </div>
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-1">
                      VLEP (mg/m³)
                    </p>
                    <p className="text-2xl font-black text-slate-900">
                      {v.vlep_mgm3}{" "}
                      <sub className="text-xs font-medium text-slate-400 uppercase">
                        mg/m³
                      </sub>
                    </p>
                  </div>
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

      {/* Expert Advice Section */}
      <div className="bg-amber-900 p-12 rounded-[3.5rem] text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col md:flex-row items-center gap-10">
          <div className="space-y-6">
            <div className="flex items-center gap-3">
              <div className="p-3 bg-hydro rounded-2xl">
                <Lightbulb className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-2xl font-black tracking-tighter uppercase italic">
                Conseil d'Expert : Préparer un audit DRE
              </h3>
            </div>
            <div className="space-y-4 text-amber-100 font-medium leading-relaxed">
              <p>
                Lors d'une visite de la Direction Régionale de l'Énergie (DRE),
                l'animateur HSE doit avoir les documents suivants prêts et
                classés :
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  "Le Règlement Général d'Exploitation (RGE) à jour",
                  "Le registre du personnel habilité (Artificiers, Conducteurs)",
                  "Les rapports de VGP récents des treuils et compresseurs",
                  "Le plan d'aérage avec mesures de gaz hebdomadaires",
                  "Le registre des tirs et de consommation d'explosifs",
                  "Les comptes rendus du CSH des 4 derniers trimestres",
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

