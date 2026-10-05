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

export function ScoreSecuriteModule() {
  const currentUser = db.getCurrentUser();
  const isUserAdmin = !!(currentUser && (currentUser.role === "ADMIN_HSE" || (currentUser as any).actualRole === "SUPER_ADMIN" || (currentUser as any).actualRole === "ADMIN"));
  const defaultSite = isUserAdmin ? "TOUS" : (currentUser?.site || "SMI");
  const [filterSite, setFilterSite] = useState<Site | "TOUS">(defaultSite);
  const [activeSubTab, setActiveSubTab] = useState<"leaderboard" | "chefs" | "feed">("leaderboard");
  const [workers, setWorkers] = useState<Travailleur[]>([]);
  const [audits, setAudits] = useState<Audit[]>([]);
  const [exportCopied, setExportCopied] = useState(false);

  useEffect(() => {
    setWorkers(db.getTravailleurs() || []);
    setAudits(db.getAudits() || []);
  }, []);

  const refreshData = () => {
    setWorkers(db.getTravailleurs() || []);
    setAudits(db.getAudits() || []);
  };

  const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

  // Zero-accident challenge stats
  const siteWorkers = filterSite === "TOUS" ? workers : workers.filter(w => w.site === filterSite);
  
  // Sort by points desc to find "L'homme de sécurité"
  const leaderboard = [...siteWorkers].sort((a, b) => (b.points || 0) - (a.points || 0));
  const champion = leaderboard[0];

  // Helper to identify "Chefs" / Supervisors supporting performance & safety
  const isChef = (w: Travailleur) => {
    const p = (w.poste || "").toLowerCase();
    return p.includes("chef") || 
           p.includes("superviseur") || 
           p.includes("porion") || 
           p.includes("responsable") || 
           p.includes("ingénieur") || 
           p.includes("foreman") || 
           p.includes("boutefeu") ||
           p.includes("directeur");
  };

  const chefWorkers = siteWorkers.filter(isChef);
  const topChefs = [...chefWorkers].sort((a, b) => (b.points || 0) - (a.points || 0));

  // Count visits by auditeurs to find "Animateur HSE actif"
  const auditeurVisitsCount = audits.reduce((acc, au) => {
    const aud = au.auditeur || "Inconnu";
    acc[aud] = (acc[aud] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);

  const bestAnimator = Object.entries(auditeurVisitsCount)
    .sort((a, b) => (b[1] as number) - (a[1] as number))[0];

  // Global pointed behaviors feed
  const pointsFeed = workers.flatMap(w => 
    (w.pointsExplanations || []).map(exp => ({
      ...exp,
      workerName: `${w.prenom} ${w.nom}`,
      workerMatricule: w.matricule,
      workerId: w.id,
      site: w.site,
      secteur: w.secteur,
      poste: w.poste
    }))
  ).sort((a, b) => {
    const timeA = a.date ? new Date(a.date).getTime() : 0;
    const timeB = b.date ? new Date(b.date).getTime() : 0;
    return timeB - timeA;
  });

  const filteredFeed = filterSite === "TOUS" 
    ? pointsFeed 
    : pointsFeed.filter(item => item.site === filterSite);

  // Generate clean export payload
  const handleExportDataJson = () => {
    const exportData = workers.map(w => ({
      matricule: w.matricule,
      nom: w.nom,
      prenom: w.prenom,
      poste: w.poste,
      site: w.site,
      secteur: w.secteur,
      scoreSecuriteCumule: w.points || 0,
      observations: (w.pointsExplanations || []).map(exp => ({
        date: exp.date,
        rating: exp.rating,
        pointsImpact: exp.point,
        motif: exp.explanation,
        auditeur: exp.auditeur
      }))
    }));

    const jsonString = `data:text/json;charset=utf-8,${encodeURIComponent(
      JSON.stringify(exportData, null, 2)
    )}`;
    const downloadAnchor = document.createElement("a");
    downloadAnchor.setAttribute("href", jsonString);
    downloadAnchor.setAttribute("download", `excellence_scores_securite_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  const handleCopyClipboard = () => {
    const exportData = workers.map(w => ({
      matricule: w.matricule,
      nom: w.nom,
      prenom: w.prenom,
      poste: w.poste,
      site: w.site,
      score: w.points || 0
    }));
    navigator.clipboard.writeText(JSON.stringify(exportData, null, 2));
    setExportCopied(true);
    setTimeout(() => setExportCopied(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16 px-4">
      {/* Banner Header with Excellence Background */}
      <div 
        className="rounded-[2.5rem] p-8 text-slate-900 relative overflow-hidden shadow-md border border-[#D4AF37]/40 space-y-6 transition-all duration-300"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="bg-slate-900/60 text-amber-200 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-[#D4AF37]/50 backdrop-blur-sm">
              CONTRÔLE INTERNE HSE
            </span>
            <span className="bg-white/90 text-slate-900 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-[#D4AF37]/40 backdrop-blur-md shadow-sm">
              ALIGNEMENT PERFORMANCE & SÉCURITÉ
            </span>
          </div>
          <div>
            <h2 className="text-2xl sm:text-3xl font-black tracking-wider text-white uppercase [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              SUIVI HISTORIQUE & SCORES SÉCURITÉ
            </h2>
            <p className="text-xs sm:text-sm text-amber-100/90 font-bold leading-relaxed mt-2 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Le système de pointage opérationnel d'évaluation d'esprit de sécurité terrain d'
              <strong className="text-[#D4AF37]">Excellence</strong> associe intrinsèquement la <strong>productivité utile</strong> à la 
              <strong> préservation de la vie</strong>. Chaque interaction et audit donne lieu à une mise à jour directe du score individuel et collectif. Référentiel à exporter vers la plateforme de production en temps réel.
            </p>
          </div>
          
          {/* RTL Arabic rule inclusion */}
          <div className="bg-slate-900/60 p-4 rounded-3xl border border-[#D4AF37]/40 backdrop-blur-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-3" dir="rtl">
            <div className="text-right">
              <span className="text-[10px] text-[#D4AF37] font-extrabold uppercase bg-slate-900/80 px-2 py-0.5 rounded ml-2 border border-[#D4AF37]/30">ثقافة السلامة والإنتاج - EXCELLENCE</span>
              <p className="text-xs text-amber-100/90 font-bold mt-1.5 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
                رُوح السَّلامَة في <span className="text-[#D4AF37] font-black">EXCELLENCE</span> (R-ROU7 D S-SEKURITÉ) تضمن عدم فصل الأداء والإنتاجية عن الحفاظ على الأرواح ومقاومة تساقط الأحجار في المناجم.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Official Penalty & Warning system visual layout */}
      <div className="bg-white p-6 rounded-[2rem] border border-slate-150/80 shadow-sm space-y-4">
        <h3 className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-2">
          <Scale className="w-4 h-4 text-[#D4AF37]" />
          BARÈME DE POINTAGE TECHNIQUE (HSE & PRODUCTION)
        </h3>
        <p className="text-[11px] text-slate-500 leading-relaxed font-sans">
          Les animateurs de sécurité de l'entreprise de travaux miniers souterrains <span className="text-[#B8960C] font-black">Excellence</span> appliquent rigoureusement le système de notation suivant pour chaque collaborateur ou chef rencontré lors des visites terrain :
        </p>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="p-3.5 bg-emerald-50/50 rounded-2xl border border-emerald-100 flex flex-col justify-between">
            <span className="text-[10px] font-black text-emerald-800 uppercase tracking-wider">FÉLICITATIONS</span>
            <div className="mt-2">
              <span className="text-lg font-black text-emerald-700 block font-mono">+1 Point</span>
              <span className="text-[9px] text-slate-500 font-bold">Comportement exceptionnel</span>
            </div>
          </div>
          <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-100 flex flex-col justify-between">
            <span className="text-[10px] font-black text-slate-600 uppercase tracking-wider">MOYEN</span>
            <div className="mt-2">
              <span className="text-lg font-black text-slate-700 block font-mono">0 Point</span>
              <span className="text-[9px] text-slate-500 font-bold">Conformité standard attendue</span>
            </div>
          </div>
          <div className="p-3.5 bg-amber-50/50 rounded-2xl border border-amber-100 flex flex-col justify-between">
            <span className="text-[10px] font-black text-amber-800 uppercase tracking-wider">AVERTISSEMENT VERBAL</span>
            <div className="mt-2">
              <span className="text-lg font-black text-amber-700 block font-mono">-1 Point</span>
              <span className="text-[9px] text-slate-500 font-bold">Incursion mineure / Oubli</span>
            </div>
          </div>
          <div className="p-3.5 bg-rose-50/50 rounded-2xl border border-rose-100 flex flex-col justify-between">
            <span className="text-[10px] font-black text-rose-800 uppercase tracking-wider">AVERTISSEMENT ÉCRIT</span>
            <div className="mt-2">
              <span className="text-lg font-black text-rose-700 block font-mono">-2 Points</span>
              <span className="text-[9px] text-slate-500 font-bold">Écart majeur / Non-respect</span>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Roles / Badges of Honor */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Top Worker: L'homme de sécurité */}
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="p-4 bg-amber-50 rounded-2xl text-amber-600">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-black text-amber-700 uppercase tracking-widest font-mono">L'homme de Sécurité du Mois</p>
            {champion ? (
              <>
                <p className="text-base font-black text-slate-800 uppercase truncate mt-0.5">
                  {champion.prenom} {champion.nom}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black px-2 py-0.5 rounded-full">
                    {champion.points || 0} Points Cumulés
                  </span>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase truncate">
                    {champion.site} • {champion.secteur || "Souterrain"} 
                  </span>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500 font-bold italic mt-0.5">Aucun mineur enregistré</p>
            )}
          </div>
        </div>

        {/* Top Active HSE Animator */}
        <div className="bg-white p-6 rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="p-4 bg-amber-50 rounded-2xl text-[#B8960C]">
            <Award className="w-8 h-8" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-black text-[#B8960C] uppercase tracking-widest font-mono">Animateur HSE le plus Actif</p>
            {bestAnimator ? (
              <>
                <p className="text-base font-black text-slate-800 uppercase truncate mt-0.5">
                  {bestAnimator[0]}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-[#D4AF37]/15 text-[#B8960C] text-[10px] font-black px-2 py-0.5 rounded-full">
                    {bestAnimator[1]} Audits Terrain
                  </span>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase">
                    Vigilance Active
                  </span>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500 font-bold italic mt-0.5">Aucun audit enregistré</p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs navigation and Site Filters */}
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-3 flex-wrap gap-4 mt-2">
        <div className="flex gap-2.5 bg-white p-2 rounded-2xl border-2 border-slate-200/90 shadow-md shadow-slate-100/50">
          <button
            onClick={() => setActiveSubTab("leaderboard")}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase transition-all tracking-wider flex items-center gap-2 relative ${
              activeSubTab === "leaderboard"
                ? "bg-gold-excellence-active text-white shadow-xl shadow-mines/30 scale-[1.02] border border-amber-400/60 shimmer-sweep-gold"
                : "bg-white text-slate-700 hover:text-mines hover:bg-amber-50/40 border border-transparent hover:border-amber-200/50"
            }`}
          >
            <Award className={`w-4 h-4 ${activeSubTab === "leaderboard" ? "text-amber-300 animate-pulse" : "text-mines"}`} />
            <span className={activeSubTab === "leaderboard" ? "text-gold-shine-active block font-extrabold" : "block font-extrabold"}>
              Tableau d'Honneur (Mineurs)
            </span>
          </button>
          <button
            onClick={() => setActiveSubTab("chefs")}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase transition-all tracking-wider flex items-center gap-2 relative ${
              activeSubTab === "chefs"
                ? "bg-gold-excellence-active text-white shadow-xl shadow-mines/30 scale-[1.02] border border-amber-400/60 shimmer-sweep-gold"
                : "bg-white text-slate-700 hover:text-mines hover:bg-amber-50/40 border border-transparent hover:border-amber-200/50"
            }`}
          >
            <Users className={`w-4 h-4 ${activeSubTab === "chefs" ? "text-amber-300 animate-pulse" : "text-mines"}`} />
            <span className={activeSubTab === "chefs" ? "text-gold-shine-active block font-extrabold" : "block font-extrabold"}>
              Top Contributions Chefs ({topChefs.length})
            </span>
          </button>
          <button
            onClick={() => setActiveSubTab("feed")}
            className={`px-4 py-2.5 rounded-xl text-xs font-black uppercase transition-all tracking-wider flex items-center gap-2 relative ${
              activeSubTab === "feed"
                ? "bg-gold-excellence-active text-white shadow-xl shadow-mines/30 scale-[1.02] border border-amber-400/60 shimmer-sweep-gold"
                : "bg-white text-slate-700 hover:text-mines hover:bg-amber-50/40 border border-transparent hover:border-amber-200/50"
            }`}
          >
            <History className={`w-4 h-4 ${activeSubTab === "feed" ? "text-amber-300 animate-pulse" : "text-mines"}`} />
            <span className={activeSubTab === "feed" ? "text-gold-shine-active block font-extrabold" : "block font-extrabold"}>
              Archive & Export Production ({filteredFeed.length})
            </span>
          </button>
        </div>

        {/* Site filters */}
        {isUserAdmin && (
          <div className="flex gap-1 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setFilterSite("TOUS")}
              className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${
                filterSite === "TOUS" ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 font-bold"
              }`}
            >
              Tous
            </button>
            {SITES.map((s) => (
              <button
                key={s}
                onClick={() => setFilterSite(s)}
                className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase transition-all ${
                  filterSite === s ? "bg-white text-slate-900 shadow-sm" : "text-slate-500 font-bold"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Content display with Animation */}
      <AnimatePresence mode="wait">
        {activeSubTab === "leaderboard" && (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-4"
          >
            <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm">
              <div className="divide-y divide-slate-100">
                {leaderboard.length > 0 ? (
                  leaderboard.map((w, idx) => {
                    const sortedHistory = [...(w.pointsExplanations || [])].sort(
                      (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
                    );
                    return (
                      <div key={w.id} className="p-5 hover:bg-slate-50/50 transition-all space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3.5 min-w-0">
                            {/* Rank Badge */}
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center font-black text-xs ${
                              idx === 0
                                ? "bg-yellow-100 text-yellow-700 shadow-sm"
                                : idx === 1
                                ? "bg-slate-200 text-slate-800"
                                : idx === 2
                                ? "bg-amber-100 text-amber-900"
                                : "bg-slate-100 text-slate-500"
                            }`}>
                              #{idx + 1}
                            </div>
                            <div className="min-w-0">
                              <p className="font-extrabold text-slate-800 text-sm truncate uppercase">
                                {w.prenom} {w.nom}
                              </p>
                              <p className="text-[10px] text-slate-450 uppercase font-black tracking-wider flex items-center gap-2">
                                <span className="bg-rose-50 text-[#E82127] border border-rose-100 px-1 py-0.2 rounded font-mono text-[8px] font-black">{w.poste}</span>
                                <span>{w.site} ({w.secteur || "Souterrain"})</span>
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[9px] bg-slate-100/80 px-2 py-0.5 rounded font-black text-slate-500">
                              {w.matricule}
                            </span>
                            
                            {/* Score Points */}
                            <span className={`text-[11px] font-black min-w-[55px] text-center py-1 px-3 rounded-full border ${
                              (w.points || 0) > 5
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                : (w.points || 0) < 5
                                ? "bg-rose-50 text-rose-750 border-rose-100"
                                : "bg-gray-50 text-slate-500 border-slate-150"
                            }`}>
                              {w.points || 0} pts
                            </span>
                          </div>
                        </div>

                        {/* Recent History elements */}
                        {sortedHistory.length > 0 && (
                          <div className="bg-slate-50/50 p-3 rounded-2xl border border-slate-100 space-y-2">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                              HISTORIQUE DES OBSERVATIONS REGISTRE :
                            </p>
                            <div className="divide-y divide-slate-100/60 max-h-36 overflow-y-auto pr-1">
                              {sortedHistory.map((h, hIdx) => (
                                <div key={hIdx} className="py-2 text-[11px] flex justify-between items-start gap-3">
                                  <div className="space-y-0.5">
                                    <span className="text-slate-700 font-bold">"{h.explanation}"</span>
                                    <span className="text-[9px] text-slate-400 font-semibold block">
                                      Auditeur: {h.auditeur || "Animateur"} • {new Date(h.date).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase shrink-0 ${
                                    h.point > 0
                                      ? "bg-emerald-100 text-emerald-800"
                                      : h.point < 0
                                      ? "bg-rose-100 text-rose-850"
                                      : "bg-gray-200 text-slate-700"
                                  }`}>
                                    {h.rating} ({h.point > 0 ? `+${h.point}` : h.point})
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="p-12 text-center text-slate-450 font-bold italic">
                    Aucun personnel qualifié d'esprit sécurité trouvé.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {activeSubTab === "chefs" && (
          <motion.div
            key="chefs"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-4"
          >
            {/* Explanatory introduction card */}
            <div className="p-5 bg-rose-50 bg-opacity-30 border border-rose-100/50 rounded-3xl space-y-2">
              <h4 className="text-xs font-black text-[#E82127] uppercase tracking-wider flex items-center gap-2">
                <Users className="w-4 h-4" />
                ENGAGEMENT CONTRACTUEL DES CHEFS DE CHANTIER / PORIONS
              </h4>
              <p className="text-[11px] text-slate-600 leading-relaxed leading-relaxed font-sans">
                À chaque inspection et visite terrain menée par l'animateur HSE, un score est obligatoirement attribué aux superviseurs et parrains du chantier rencontrés en plus des opérateurs. Ils sont le garant final de la performance globale et de la conformité au protocole "Zéro Risque".
              </p>
            </div>

            <div className="bg-white rounded-[2rem] border border-slate-100 overflow-hidden shadow-sm">
              <div className="divide-y divide-slate-100">
                {topChefs.length > 0 ? (
                  topChefs.map((w, idx) => {
                    const sortedHistory = [...(w.pointsExplanations || [])].sort(
                      (a, b) => new Date(b.date || 0).getTime() - new Date(a.date || 0).getTime()
                    );
                    return (
                      <div key={w.id} className="p-5 hover:bg-slate-50/50 transition-all space-y-3">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3.5 min-w-0">
                            <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-black text-xs">
                              ⭐
                            </div>
                            <div className="min-w-0">
                              <div className="flex items-center gap-2">
                                <p className="font-extrabold text-slate-800 text-sm truncate uppercase">
                                  {w.prenom} {w.nom}
                                </p>
                                <span className="bg-[#E82127] text-white text-[8px] font-black px-1.5 py-0.2 rounded uppercase">
                                  CHEF
                                </span>
                              </div>
                              <p className="text-[10px] text-slate-450 uppercase font-black tracking-wider mt-0.5">
                                {w.poste} • {w.site} ({w.secteur || "Souterrain"})
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[9px] bg-slate-100/80 px-2 py-0.5 rounded font-black text-slate-500">
                              {w.matricule}
                            </span>
                            
                            <span className={`text-[11px] font-black min-w-[55px] text-center py-1 px-3 rounded-full border ${
                              (w.points || 0) > 5
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                : (w.points || 0) < 5
                                ? "bg-rose-50 text-rose-750 border-rose-100"
                                : "bg-gray-50 text-slate-500 border-slate-150"
                            }`}>
                              {w.points || 0} pts
                            </span>
                          </div>
                        </div>

                        {/* Recent History */}
                        {sortedHistory.length > 0 && (
                          <div className="bg-slate-50/50 p-3 rounded-2xl border border-slate-100 space-y-1">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                              DÉTAILS DES POINTAGES DE SUPERVISION :
                            </p>
                            <div className="divide-y divide-slate-100/60 max-h-36 overflow-y-auto pr-1">
                              {sortedHistory.map((h, hIdx) => (
                                <div key={hIdx} className="py-2 text-[11px] flex justify-between items-start gap-3">
                                  <div className="space-y-0.5">
                                    <span className="text-slate-700 font-bold">"{h.explanation}"</span>
                                    <span className="text-[9px] text-slate-400 font-semibold block">
                                      Inspecteur: {h.auditeur || "Animateur"} • {new Date(h.date).toLocaleDateString()}
                                    </span>
                                  </div>
                                  <span className={`text-[9px] font-black px-1.5 py-0.5 rounded uppercase shrink-0 ${
                                    h.point > 0
                                      ? "bg-emerald-100 text-emerald-800"
                                      : h.point < 0
                                      ? "bg-rose-100 text-rose-850"
                                      : "bg-gray-200 text-slate-700"
                                  }`}>
                                    {h.rating} ({h.point > 0 ? `+${h.point}` : h.point})
                                  </span>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div className="p-12 text-center text-slate-450 font-bold italic">
                    Aucun superviseur enregistré pour ce site ou secteur.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        )}

        {activeSubTab === "feed" && (
          <motion.div
            key="feed"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-4"
          >
            {/* Future Production Integration Panel */}
            <div className="bg-slate-900 rounded-[2rem] p-6 text-white space-y-4 shadow-xl border border-slate-800">
              <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-rose-400 uppercase tracking-widest font-mono">
                    COMPATIBILITÉ EXPORT DE PRODUCTION (BI)
                  </span>
                  <h4 className="text-lg font-black uppercase text-white tracking-tight font-tech">
                    EXPORTER LES SCORES DE SÉCURITÉ CONJOINTS
                  </h4>
                  <p className="text-xs text-slate-400 leading-relaxed font-sans">
                    Utilisez les formulaires d'extraction ci-dessous pour injecter directement le registre de pointage <strong className="text-[#E82127]">Excellence (EXCELLENCE)</strong> dans votre module ERP ou outil d'analyse de performance globale.
                  </p>
                </div>
                <div className="flex gap-2 shrink-0">
                  <button
                    onClick={handleCopyClipboard}
                    className="bg-slate-800 hover:bg-slate-700 text-white font-mono font-bold text-[10px] px-3.5 py-2.5 rounded-xl border border-slate-700 uppercase transition-all flex items-center gap-2"
                  >
                    {exportCopied ? "Données Copiées ✔" : "Copier le JSON"}
                  </button>
                  <button
                    onClick={handleExportDataJson}
                    className="bg-[#E82127] hover:bg-red-600 text-white font-mono font-black text-[10px] px-3.5 py-2.5 rounded-xl uppercase transition-all flex items-center gap-2"
                  >
                    Télécharger l'Export
                  </button>
                </div>
              </div>
            </div>

            {/* Historical list & detailed observations archive */}
            <div className="space-y-3">
              {filteredFeed.length > 0 ? (
                filteredFeed.map((feedItem, fIdx) => (
                  <div key={fIdx} className="bg-white p-5 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-4 hover:shadow-md transition-all">
                    <div className={`p-3 rounded-2xl ${
                      feedItem.point > 0
                        ? "bg-emerald-50 text-emerald-600 animate-none"
                        : feedItem.point < 0
                        ? "bg-rose-50 text-rose-600 animate-none"
                        : "bg-slate-100 text-slate-600 animate-none"
                    }`}>
                      <Trophy className="w-5 h-5" />
                    </div>
                    <div className="flex-1 min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-50 pb-2">
                        <div>
                          <p className="font-extrabold text-slate-850 text-sm uppercase leading-tight">
                            {feedItem.workerName}
                          </p>
                          <p className="text-[10px] text-slate-400 font-bold uppercase">
                            HSE {feedItem.site} • {feedItem.poste} • Matricule: {feedItem.workerMatricule}
                          </p>
                        </div>
                        <div className="text-right">
                          <span className={`text-[9px] font-black px-2.5 py-1 rounded-full uppercase ${
                            feedItem.point > 0
                              ? "bg-emerald-100 text-emerald-800"
                              : feedItem.point < 0
                              ? "bg-rose-100 text-rose-800"
                              : "bg-gray-100 text-zinc-700"
                          }`}>
                            {feedItem.rating} ({feedItem.point > 0 ? `+${feedItem.point}` : feedItem.point})
                          </span>
                        </div>
                      </div>

                      <div className="pt-2">
                        <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none mb-1">
                          EXPLICATION & CIRCONSTANCE HSE :
                        </p>
                        <p className="text-xs text-slate-700 font-bold bg-slate-50 p-3 rounded-xl border border-slate-100 mt-1.5 italic font-sans">
                          "{feedItem.explanation}"
                        </p>
                      </div>

                      <div className="flex justify-between items-center text-[10px] text-slate-400 pr-1 pt-1 font-bold">
                        <span>Inspecteur Auditeur: <strong className="text-slate-600">{feedItem.auditeur}</strong></span>
                        <span>Enregistré le: {feedItem.date ? new Date(feedItem.date).toLocaleDateString() : 'N/D'}</span>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <div className="bg-white text-center p-12 rounded-3xl border border-slate-100 text-slate-400 font-bold italic">
                  Aucun pointage n'a été enregistré pour le moment. Remplissez un audit terrain pour commencer !
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- MODULE 5: EFFECTIF (WORKFORCE) ---
