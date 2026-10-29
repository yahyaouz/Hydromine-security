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

export function SafetyFlashCard({ flash }: { flash: SafetyFlash }) {
  return (
    <motion.div
      layout
      className="p-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm hover:shadow-md transition-all space-y-4"
    >
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <span
            className={`text-[8px] font-black px-3 py-1 rounded-full uppercase tracking-widest ${
              flash.priority === "CRITIQUE"
                ? "bg-red-100 text-red-600"
                : flash.priority === "Haute"
                  ? "bg-orange-100 text-orange-600"
                  : "bg-blue-100 text-blue-600"
            }`}
          >
            Priorité {flash.priority}
          </span>
          <h4 className="font-black text-gray-800 text-xl tracking-tight leading-none mt-2">
            {flash.theme}
          </h4>
        </div>
        <div className="p-3 bg-slate-50 rounded-2xl">
          {flash.theme === "Aérage et Gaz" ? (
            <Wind className="w-5 h-5 text-hydro" />
          ) : flash.theme === "Risque Électrique" ? (
            <Zap className="w-5 h-5 text-amber-500" />
          ) : flash.theme === "Utilisation des Explosifs" ? (
            <Flame className="w-5 h-5 text-red-500" />
          ) : (
            <AlertTriangle className="w-5 h-5 text-slate-400" />
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-3">
          <div className="bg-red-50/30 p-4 rounded-2xl border border-red-50">
            <p className="text-[8px] font-black text-red-600 uppercase tracking-widest mb-1">
              Le Risque
            </p>
            <p className="text-xs font-bold text-slate-700 leading-relaxed">
              {flash.risk}
            </p>
          </div>
          <div className="bg-gray-50 p-4 rounded-2xl border border-gray-100">
            <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest mb-1">
              La Conséquence
            </p>
            <p className="text-xs font-medium text-slate-600 leading-relaxed">
              {flash.consequence}
            </p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="bg-emerald-50/30 p-4 rounded-2xl border border-emerald-50">
            <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">
              Règle de Sécurité (Action)
            </p>
            <p className="text-xs font-black text-emerald-700 leading-relaxed uppercase">
              {flash.action}
            </p>
          </div>
          <div className="bg-amber-50/30 p-4 rounded-2xl border border-amber-100">
            <p className="text-[8px] font-black text-amber-600 uppercase tracking-widest mb-1">
              Point de Contrôle
            </p>
            <p className="text-[10px] font-bold text-amber-800 leading-tight italic">
              <span className="mr-2">🔍</span> {flash.controlPoint}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export function ThemeDeepDive({
  theme,
  onClose,
}: {
  theme: EnrichedSafetyTheme;
  onClose: () => void;
}) {
  const [activeView, setActiveView] = useState<
    "SENSIBILISATION" | "SUMMARY" | "TECHNICAL" | "LEGAL" | "QUIZ"
  >("SENSIBILISATION");
  const [quizScore, setQuizScore] = useState<number | null>(null);
  const [language, setLanguage] = useState<"FR" | "AR">("FR");

  const associatedLaws = LAWS_DATA.filter((l) =>
    theme.legalBaseIds.includes(l.id),
  );

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col">
      {/* Header */}
      <div className="bg-white p-6 border-b border-slate-100 flex items-center justify-between sticky top-0 z-50">
        <div className="flex items-center gap-4">
          <button
            onClick={onClose}
            className="p-2 hover:bg-slate-50 rounded-xl transition-all"
          >
            <ArrowLeft className="w-5 h-5 text-slate-400" />
          </button>
          <div>
            <span className="text-[9px] font-black text-hydro uppercase tracking-widest">
              {theme.category}
            </span>
            <h3 className="text-lg font-black text-slate-900 tracking-tight leading-none">
              {theme.title}
            </h3>
          </div>
        </div>
        <div className="flex gap-1 overflow-x-auto pb-1 no-scrollbar">
          {["SENSIBILISATION", "SUMMARY", "TECHNICAL", "LEGAL", "QUIZ"].map(
            (view) => (
              <button
                key={view}
                onClick={() => setActiveView(view as any)}
                className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeView === view ? "bg-slate-900 text-white shadow-md" : "text-slate-400 hover:bg-slate-50"}`}
              >
                {view === "SENSIBILISATION" && "Sensibilisation"}
                {view === "SUMMARY" && "Résumé"}
                {view === "TECHNICAL" && "Technologie"}
                {view === "LEGAL" && "Lois"}
                {view === "QUIZ" && "Quiz"}
              </button>
            ),
          )}
        </div>
      </div>

      <div className="flex-1 p-6 md:p-12 max-w-5xl mx-auto w-full pb-24">
        <AnimatePresence mode="wait">
          {activeView === "SENSIBILISATION" && (
            <motion.div
              key="sensibilisation"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="space-y-8"
            >
              <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 relative overflow-hidden">
                <div className="relative z-10 space-y-8">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div className="flex items-center gap-4">
                      <div className="p-4 bg-hydro/10 rounded-2xl">
                        <ShieldCheck className="w-8 h-8 text-hydro" />
                      </div>
                      <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">
                        Module de Sensibilisation
                      </h2>
                    </div>

                    {/* Language Tabs */}
                    <div className="flex bg-slate-100 p-1.5 rounded-2xl w-fit">
                      <button
                        onClick={() => setLanguage("FR")}
                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${language === "FR" ? "bg-white text-hydro shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                      >
                        Français
                      </button>
                      <button
                        onClick={() => setLanguage("AR")}
                        className={`px-6 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${language === "AR" ? "bg-white text-hydro shadow-sm" : "text-slate-400 hover:text-slate-600"}`}
                      >
                        Darija
                      </button>
                    </div>
                  </div>

                  {(theme.fullSensitisation?.speech ||
                    theme.fullSensitisation?.speechDarija) && (
                    <div className="bg-slate-900 p-8 rounded-[2.5rem] relative group border-2 border-hydro/30 shadow-2xl overflow-hidden">
                      {/* Decorative elements */}
                      <div className="absolute top-0 right-0 w-64 h-64 bg-hydro/5 rounded-full -translate-y-1/2 translate-x-1/2 blur-3xl pointer-events-none"></div>

                      <div className="absolute -top-4 -left-4 bg-hydro p-4 rounded-2xl shadow-lg transform -rotate-12 group-hover:rotate-0 transition-transform duration-500 z-10">
                        <MessageSquare className="w-6 h-6 text-white" />
                      </div>
                      <div className="relative z-10 space-y-4">
                        <div className="flex items-center justify-between">
                          <p className="text-[10px] font-black text-hydro uppercase tracking-[0.2em] mb-2">
                            {language === "FR"
                              ? "Discours de l'Animateur EXCELLENCE"
                              : "خطاب منشط السلامة EXCELLENCE"}
                          </p>
                          <div className="flex items-center gap-2">
                            <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse"></span>
                            <span className="text-[9px] font-black text-emerald-500 uppercase tracking-widest">
                              {language === "FR"
                                ? "Version Vocale Prête"
                                : "النسخة الصوتية جاهزة"}
                            </span>
                          </div>
                        </div>
                        <p
                          className={`text-xl font-bold text-white leading-relaxed italic pr-4 whitespace-pre-wrap ${language === "AR" ? "text-right font-arabic" : ""}`}
                          dir={language === "AR" ? "rtl" : "ltr"}
                        >
                          "
                          {language === "FR"
                            ? theme.fullSensitisation?.speech
                            : theme.fullSensitisation?.speechDarija}
                          "
                        </p>
                      </div>
                    </div>
                  )}

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                    <div className="space-y-6">
                      <h4 className="text-xl font-black text-red-600 uppercase italic flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5" /> Les Risques
                        Majeurs
                      </h4>
                      <div className="space-y-3">
                        {theme.fullSensitisation?.risks.map((risk, i) => (
                          <div
                            key={i}
                            className="flex gap-4 p-4 bg-red-50/50 rounded-2xl border border-red-100"
                          >
                            <span className="font-black text-red-600">
                              0{i + 1}
                            </span>
                            <p className="text-sm font-bold text-slate-700">
                              {risk}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-6">
                      <h4 className="text-xl font-black text-emerald-600 uppercase italic flex items-center gap-2">
                        <CheckCircle className="w-5 h-5" /> Mesures de
                        Prévention
                      </h4>
                      <div className="space-y-3">
                        {theme.fullSensitisation?.prevention.map((prev, i) => (
                          <div
                            key={i}
                            className="flex gap-4 p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100"
                          >
                            <span className="font-black text-emerald-600">
                              {i + 1}
                            </span>
                            <p className="text-sm font-bold text-slate-700">
                              {prev}
                            </p>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="pt-8 border-t border-slate-100">
                    <h4 className="text-xl font-black text-slate-900 uppercase italic mb-6">
                      Indicateurs à suivre (exemples)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {theme.fullSensitisation?.kpis.map((kpi, i) => (
                        <div
                          key={i}
                          className="bg-slate-50 p-6 rounded-3xl border border-slate-100 text-center hover:bg-slate-100 transition-all flex flex-col justify-between"
                        >
                          <p className="text-base font-black text-slate-900 leading-snug mb-3">
                            {kpi.label}
                          </p>
                          <p className="text-xs font-bold text-amber-700 bg-amber-50 border border-amber-200/80 rounded-xl py-1.5 px-3 uppercase tracking-wider inline-block mx-auto">
                            À suivre par le chantier
                          </p>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === "SUMMARY" && (
            <motion.div
              key="summary"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="space-y-8"
            >
              <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 relative overflow-hidden">
                <div className="relative z-10 space-y-6">
                  <div className="p-4 bg-hydro/10 w-fit rounded-3xl">
                    <Lightbulb className="w-8 h-8 text-hydro" />
                  </div>
                  <h1 className="text-4xl font-black text-slate-900 tracking-tighter italic">
                    L'Essentiel en Bref
                  </h1>
                  <p className="text-xl text-slate-500 font-medium leading-relaxed italic border-l-4 border-hydro pl-6">
                    {theme.summary || theme.introduction}
                  </p>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-6">
                    <div className="p-6 bg-red-50 rounded-[2.5rem] border border-red-100 flex items-start gap-4">
                      <div className="p-3 bg-white rounded-2xl shadow-sm">
                        <AlertTriangle className="w-6 h-6 text-red-500" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-1">
                          Impact Critique
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {theme.criticalRisks[0].title}
                        </p>
                      </div>
                    </div>
                    <div className="p-6 bg-emerald-50 rounded-[2.5rem] border border-emerald-100 flex items-start gap-4">
                      <div className="p-3 bg-white rounded-2xl shadow-sm">
                        <ShieldCheck className="w-6 h-6 text-emerald-500" />
                      </div>
                      <div>
                        <p className="text-[10px] font-black text-emerald-600 uppercase tracking-widest mb-1">
                          Règle de Vie
                        </p>
                        <p className="text-sm font-bold text-slate-800">
                          {theme.goldenRules[0]}
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-slate-900 text-white p-10 rounded-[3rem] shadow-2xl relative overflow-hidden">
                <div className="relative z-10 flex items-center gap-8">
                  <div className="p-6 bg-white/10 rounded-full shrink-0">
                    <Zap className="w-10 h-10 text-hydro" />
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-hydro uppercase tracking-[0.3em] mb-2">
                      Did You Know? / Le Saviez-vous ?
                    </p>
                    <p className="text-xl font-medium text-slate-300 italic">
                      "{theme.didYouKnow}"
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === "TECHNICAL" && (
            <motion.div
              key="technical"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="space-y-6">
                  <h4 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic flex items-center gap-3">
                    <Cpu className="w-6 h-6 text-blue-500" /> Technologies
                    Déployées
                  </h4>
                  <div className="space-y-4">
                    {(theme.technology || []).map((tech, idx) => (
                      <div
                        key={idx}
                        className="p-6 bg-white rounded-[2rem] border border-slate-100 shadow-sm flex items-center gap-4 group hover:border-blue-200 transition-all"
                      >
                        <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center font-black text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-all">
                          {idx + 1}
                        </div>
                        <p className="font-black text-slate-800 uppercase text-xs">
                          {tech}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="space-y-6">
                  <h4 className="text-2xl font-black text-slate-900 tracking-tighter uppercase italic flex items-center gap-3">
                    <History className="w-6 h-6 text-amber-500" /> Méthodes de
                    Travail
                  </h4>
                  <div className="space-y-4">
                    {theme.goldenRules.map((rule, idx) => (
                      <div
                        key={idx}
                        className="p-6 bg-amber-50/50 rounded-[2rem] border border-amber-100 flex items-start gap-4"
                      >
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 font-black text-amber-600 text-xs shadow-sm">
                          {idx + 1}
                        </div>
                        <p className="text-sm font-bold text-slate-700 leading-relaxed">
                          {rule}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeView === "LEGAL" && (
            <motion.div
              key="legal"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="space-y-8"
            >
              <div className="grid grid-cols-1 gap-6">
                {(theme.laws || associatedLaws.map((l) => l.title)).map(
                  (law, idx) => {
                    const fullLaw = associatedLaws.find(
                      (l) => l.title === law || l.officialName === law,
                    );
                    return (
                      <div
                        key={idx}
                        className="p-8 bg-white rounded-[2.5rem] border border-slate-100 shadow-sm hover:shadow-md transition-all"
                      >
                        <div className="flex justify-between items-start mb-6">
                          <div className="space-y-1">
                            <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest">
                              Base Légale
                            </span>
                            <h4 className="text-xl font-black text-slate-900">
                              {fullLaw?.title || law}
                            </h4>
                          </div>
                          <Scale className="w-6 h-6 text-slate-200" />
                        </div>
                        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                          <p className="text-sm font-medium text-slate-700 leading-relaxed">
                            {fullLaw?.decisionSummary ||
                              "Référence obligatoire au Règlement de Police des Mines et aux directives de sécurité nationales."}
                          </p>
                        </div>
                      </div>
                    );
                  },
                )}
              </div>
            </motion.div>
          )}

          {activeView === "QUIZ" && (
            <motion.div
              key="quiz"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl mx-auto"
            >
              <SafetyQuiz quiz={theme.quiz} onComplete={setQuizScore} />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Branding Footer */}
        <div className="mt-12 pt-8 border-t border-slate-200 text-center">
          <p className="text-sm font-bold text-slate-400 italic">
            La vigilance est notre bouclier, la sécurité notre priorité absolue
            pour{" "}
            <span className="text-amber-400 font-extrabold uppercase tracking-tighter">
              HYDRO
            </span>
            <span className="text-red-900 font-extrabold uppercase tracking-tighter">
              MINES
            </span>
          </p>
        </div>
      </div>
    </div>
  );
}

export function SafetyQuiz({
  quiz,
  onComplete,
}: {
  quiz: SafetyQuizQuestion[];
  onComplete: (score: number) => void;
}) {
  const [currentStep, setCurrentStep] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [isAnswered, setIsAnswered] = useState(false);

  const handleOptionClick = (idx: number) => {
    if (isAnswered) return;
    setSelectedOption(idx);
    setIsAnswered(true);
    if (idx === quiz[currentStep].correctAnswer) {
      setScore((prev) => prev + 1);
    }
  };

  const handleNext = () => {
    if (currentStep < quiz.length - 1) {
      setCurrentStep((prev) => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResult(true);
      onComplete(score);
    }
  };

  if (showResult) {
    const percentage = Math.round((score / quiz.length) * 100);
    return (
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="bg-white p-12 rounded-[3.5rem] shadow-2xl border border-slate-100 text-center space-y-8"
      >
        <div
          className={`w-32 h-32 rounded-full mx-auto flex items-center justify-center text-4xl shadow-lg ${percentage >= 70 ? "bg-emerald-100 text-emerald-600" : "bg-red-100 text-red-600"}`}
        >
          {percentage >= 70 ? "🏆" : "📚"}
        </div>
        <div>
          <h3 className="text-3xl font-black text-slate-900 tracking-tighter uppercase italic">
            Résultat du Quiz
          </h3>
          <p className="text-slate-500 font-bold mt-2">
            Score : {score} / {quiz.length} ({percentage}%)
          </p>
        </div>
        <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100 italic font-medium text-slate-600">
          {percentage >= 70
            ? "Félicitations Expert ! Vous maîtrisez parfaitement ce module de sécurité."
            : "Bonne tentative. Nous vous recommandons de relire la section Sensibilisation avant de réessayer."}
        </div>
        <button
          onClick={() => {
            setShowResult(false);
            setCurrentStep(0);
            setScore(0);
            setSelectedOption(null);
            setIsAnswered(false);
          }}
          className="w-full py-5 bg-slate-900 text-white rounded-[1.5rem] font-black uppercase tracking-widest shadow-xl hover:shadow-2xl transition-all"
        >
          Recommencer le module
        </button>
      </motion.div>
    );
  }

  const currentQuestion = quiz[currentStep];

  return (
    <div className="space-y-8">
      <div className="flex justify-between items-center px-4">
        <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
          Question {currentStep + 1} sur {quiz.length}
        </span>
        <div className="flex gap-1">
          {quiz.map((_, idx) => (
            <div
              key={idx}
              className={`w-2 h-1 rounded-full transition-all ${idx === currentStep ? "w-6 bg-hydro" : idx < currentStep ? "bg-emerald-400" : "bg-slate-200"}`}
            />
          ))}
        </div>
      </div>

      <div className="bg-white p-10 rounded-[3rem] shadow-xl border border-slate-100 space-y-8">
        <h3 className="text-2xl font-black text-slate-900 leading-tight">
          {currentQuestion.question}
        </h3>

        <div className="space-y-4">
          {currentQuestion.options.map((option, idx) => {
            const isCorrect = idx === currentQuestion.correctAnswer;
            const isSelected = idx === selectedOption;

            return (
              <button
                key={idx}
                disabled={isAnswered}
                onClick={() => handleOptionClick(idx)}
                className={`w-full p-6 rounded-2xl border-2 text-left transition-all flex justify-between items-center group ${
                  isAnswered
                    ? isCorrect
                      ? "border-emerald-500 bg-emerald-50"
                      : isSelected
                        ? "border-red-500 bg-red-50"
                        : "border-slate-100 bg-slate-50 opacity-50"
                    : "border-slate-100 hover:border-hydro hover:bg-slate-50"
                }`}
              >
                <span
                  className={`font-bold ${isAnswered && isCorrect ? "text-emerald-700" : isAnswered && isSelected ? "text-red-700" : "text-slate-700"}`}
                >
                  {option}
                </span>
                {isAnswered && isCorrect && (
                  <CheckCircle className="w-5 h-5 text-emerald-500" />
                )}
                {isAnswered && isSelected && !isCorrect && (
                  <XCircle className="w-5 h-5 text-red-500" />
                )}
              </button>
            );
          })}
        </div>

        {isAnswered && (
          <motion.button
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            onClick={handleNext}
            className="w-full py-5 bg-hydro text-white rounded-[1.5rem] font-black uppercase tracking-widest shadow-lg hover:shadow-xl transition-all flex items-center justify-center gap-3"
          >
            {currentStep < quiz.length - 1
              ? "Question Suivante"
              : "Voir le Résultat"}
            <ArrowRight className="w-4 h-4" />
          </motion.button>
        )}
      </div>
    </div>
  );
}

export function SafetyCultureModule() {
  const user = db.getCurrentUser() || { name: "Animateur HSE", site: "SMI" };
  const isUserAdmin = !!(user && ((user as any).role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));
  const [flashes] = useState<SafetyFlash[]>(SAFETY_FLASHES);
  const [tools] = useState<SafetyToolTemplate[]>(SAFETY_TOOLS);
  const [enrichedThemes] = useState<EnrichedSafetyTheme[]>(ENRICHED_THEMES);
  const [search, setSearch] = useState("");
  const [activeSubTab, setActiveSubTab] = useState<
    "PASSPORT" | "EXPERTISE" | "SENSI" | "FLASH" | "ISO"
  >("EXPERTISE");
  const [selectedTheme, setSelectedTheme] =
    useState<EnrichedSafetyTheme | null>(null);

  // States for new features
  const [selectedFilterSite, setSelectedFilterSite] = useState<string>(isUserAdmin ? "TOUS" : (user?.site || "SMI"));
  const [sensiSiteFilter, setSensiSiteFilter] = useState<string>(isUserAdmin ? "TOUS" : (user?.site || "SMI"));
  const [sensiDureeFilter, setSensiDureeFilter] = useState<string>("TOUS");
  const [selectedPresentationTheme, setSelectedPresentationTheme] = useState<EnrichedSafetyTheme | null>(null);
  const [currentSlide, setCurrentSlide] = useState<number>(0);
  const [presentationLanguage, setPresentationLanguage] = useState<"FR" | "AR">("FR");
  const [registeringTheme, setRegisteringTheme] = useState<EnrichedSafetyTheme | null>(null);
  const [registerForm, setRegisterForm] = useState({
    date: new Date().toISOString().split("T")[0],
    site: (user?.site && user.site !== "TOUS" ? user.site : "SMI"),
    presents: 8
  });
  const [registerSuccess, setRegisterSuccess] = useState<boolean>(false);
  const [registerError, setRegisterError] = useState<string | null>(null);

  // ISO compliance checklist states
  const [auditChecked, setAuditChecked] = useState<boolean[]>(new Array(10).fill(false));
  const [complianceScore, setComplianceScore] = useState<number | null>(null);
  const [selectedIso, setSelectedIso] = useState<string | null>(null);

  // Local safety culture module state updates from database
  const [sensiHistory, setSensiHistory] = useState<Sensibilisation[]>([]);

  const refreshSensiHistory = () => {
    const list = db.getSensibilisations() || [];
    if (!isUserAdmin) {
      setSensiHistory(list.filter((item) => item.site === (user?.site || "SMI")));
    } else {
      if (user?.site && user.site !== "TOUS") {
        setSensiHistory(list.filter((item) => item.site === user.site));
      } else {
        setSensiHistory(list);
      }
    }
  };

  useEffect(() => {
    refreshSensiHistory();
    db.onChange(refreshSensiHistory);
  }, [user?.site]);

  // Simulated badges with clinical criteria
  const badges = [
    { 
      id: "1", 
      name: "Expert Purge", 
      icon: "⛏️", 
      unlocked: true,
      criteria: "Réussir le test de purge et soutènement avec un score minimum de 100%."
    },
    { 
      id: "2", 
      name: "Gardien Gaz", 
      icon: "🎭", 
      unlocked: true,
      criteria: "Compléter la méthode de détection des gaz CO/NO2 et d'exploitation du ventilateur secondaire."
    },
    { 
      id: "3", 
      name: "Maître LOTO", 
      icon: "🔒", 
      unlocked: false,
      criteria: "Simuler et compléter une consignation électrique sur armoire de foration ou d’exhaure."
    },
  ];

  const filteredFlashes = flashes.filter(
    (f) =>
      f.theme.toLowerCase().includes(search.toLowerCase()) ||
      f.risk.toLowerCase().includes(search.toLowerCase()) ||
      f.action.toLowerCase().includes(search.toLowerCase()),
  );

  const filteredThemesBySiteAndSearch = enrichedThemes.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase()) ||
      t.introduction.toLowerCase().includes(search.toLowerCase());
    const matchesSite = selectedFilterSite === "TOUS" || t.sites?.includes(selectedFilterSite as any);
    return matchesSearch && matchesSite;
  });

  const filteredSensis = enrichedThemes.filter((t) => {
    const matchesSearch = t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase());
    const matchesSite = sensiSiteFilter === "TOUS" || t.sites?.includes(sensiSiteFilter as any);
    let matchesDuree = true;
    if (sensiDureeFilter !== "TOUS") {
      matchesDuree = t.duree === parseInt(sensiDureeFilter);
    }
    return matchesSearch && matchesSite && matchesDuree;
  });

  const handleRegisterSensiSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!registeringTheme) return;

    if (registerForm.date && new Date(registerForm.date) > new Date()) {
      setRegisterError("ERREUR : La date de la causerie ne peut pas être dans le futur.");
      return;
    }

    const presentsCount = Number(registerForm.presents) || 0;
    if (presentsCount < 1) {
      setRegisterError("ERREUR : Le nombre de participants présents doit être d'au moins 1 personne.");
      return;
    }
    setRegisterError(null);

    const newSensi: Sensibilisation = {
      id: "sensi_" + Date.now() + "_" + Math.floor(Math.random() * 1000),
      site: registerForm.site as any,
      date: registerForm.date,
      theme: registeringTheme.title,
      duree: registeringTheme.duree || 10,
      presents: Number(registerForm.presents) || 0,
      synced: false,
      statut: "FAIT",
      details: {
        esprit: registeringTheme.fullSensitisation?.speech?.substring(0, 200) || "",
        risques: registeringTheme.fullSensitisation?.risks?.join(", ") || "",
        prevention: registeringTheme.fullSensitisation?.prevention?.join(", ") || "",
        urgence: "Intervenir selon consignes."
      }
    };

    await db.addSensibilisation(newSensi);
    setRegisterSuccess(true);
    refreshSensiHistory();
    setTimeout(() => {
      setRegisterSuccess(false);
      setRegisteringTheme(null);
    }, 1500);
  };

  const calculateCompliance = () => {
    const checkedCount = auditChecked.filter(Boolean).length;
    setComplianceScore((checkedCount / 10) * 100);
  };

  if (selectedTheme) {
    return (
      <ThemeDeepDive
        theme={selectedTheme}
        onClose={() => setSelectedTheme(null)}
      />
    );
  }

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24 font-sans">
      {/* Search and Navigation Tabs Row */}
      <div 
        className="flex flex-col xl:flex-row xl:items-center justify-between gap-6 p-6 rounded-[2.5rem] border border-[#D4AF37]/40 shadow-md text-left relative overflow-hidden transition-all duration-300"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="flex items-center gap-3.5 relative z-10">
          <div className="p-3 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md">
            <BookOpen className="w-6 h-6 font-bold" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              La Mine de Savoir & Culture HSE
            </h2>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-200/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Portail Excellence · Formations & Rituels HSE
            </p>
          </div>
        </div>

        {/* Tab Selector - scrollable horizontally */}
        <div className="flex gap-2 overflow-x-auto scrollbar-hide pb-1 relative z-10">
          {[
            { id: "PASSPORT", label: "Passeport" },
            { id: "EXPERTISE", label: "Modules Expertise" },
            { id: "SENSI", label: "Sensibilisations" },
            { id: "FLASH", label: "Fiches & Outils" },
            { id: "ISO", label: "ISO & Normes" },
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-xl font-black text-[10px] uppercase tracking-wider whitespace-nowrap transition-all cursor-pointer ${
                activeSubTab === tab.id
                  ? "bg-slate-900 text-white shadow-sm border border-slate-700"
                  : "bg-white/90 text-slate-700 hover:bg-white hover:text-slate-900 border border-[#D4AF37]/30 backdrop-blur-md shadow-sm"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Global Search Bar */}
      {activeSubTab !== "ISO" && activeSubTab !== "PASSPORT" && (
        <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 text-left">
          <div className="relative">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input
              type="text"
              placeholder="RECHERCHER PAR MOT-CLÉ, CHANTIER OU CRITÈRE..."
              className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </div>
      )}

      {/* Main Container by Active Tab */}
      <div className="space-y-6">
        
        {/* TAB 1: PASSPORT */}
        {activeSubTab === "PASSPORT" && (
          <div className="space-y-8 animate-fade-in text-left">
            {/* White Redesigned Banner with thin red/blue gradient bar */}
            <div 
              className="border border-amber-500/40 p-8 rounded-[3rem] shadow-xl relative overflow-hidden group text-slate-900"
              style={{
                backgroundImage: `url(${bannerExcellence})`,
                backgroundSize: "cover",
                backgroundPosition: "center",
              }}
            >
              <div className="bg-gradient-to-r from-[#D4AF37] to-[#B8960C] h-[4px] absolute top-0 left-0 right-0" />
              
              <div className="relative z-10 space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="p-4 bg-amber-50 rounded-2xl border border-amber-100 shadow-sm">
                      <Award className="w-8 h-8 text-[#D4AF37]" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-black tracking-tighter uppercase italic text-slate-900 leading-none">
                        {user.name}
                      </h3>
                      <p className="text-[10px] font-black text-amber-600 uppercase tracking-widest mt-2">
                        Mineur Engagé Excellence · {user.site || "SMI"}
                      </p>
                    </div>
                  </div>
                  <div className="sm:text-right bg-slate-50 py-2 px-5 rounded-2xl border border-slate-100 font-tech">
                    <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest leading-none">
                      Niveau d'Expertise
                    </p>
                    <p className="text-xl font-black text-[#E82127] italic mt-1">
                      Niveau 2
                    </p>
                  </div>
                </div>

                <div className="border-t border-slate-100 pt-6">
                  <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">
                    Mes Badges de Compétences Excellence
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                    {badges.map((badge) => (
                      <div
                        key={badge.id}
                        className={`p-5 rounded-3xl border transition-all flex flex-col gap-3 ${
                          badge.unlocked
                            ? "bg-amber-50/50 border-amber-100 text-slate-900 shadow-sm"
                            : "bg-slate-50/50 border-slate-100 text-slate-400 opacity-60 animate-pulse"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-3xl">{badge.icon}</span>
                          <span className={`text-[8px] font-black uppercase tracking-widest px-2.5 py-1 rounded-full ${
                            badge.unlocked ? "bg-emerald-50 text-emerald-700 border border-emerald-100" : "bg-slate-100 text-slate-400"
                          }`}>
                            {badge.unlocked ? "Obtenu" : "Verrouillé"}
                          </span>
                        </div>
                        <div>
                          <span className="text-xs font-black uppercase tracking-tight block">
                            {badge.name}
                          </span>
                          <p className="text-[9px] font-medium text-slate-400 mt-1 leading-relaxed">
                            {badge.criteria}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
              <div className="absolute top-0 right-0 w-64 h-64 bg-amber-500/5 blur-[80px] rounded-full pointer-events-none" />
            </div>

            {/* Sensibilisations Registered History */}
            <div className="bg-white p-8 rounded-[3rem] border border-slate-100 shadow-sm space-y-6">
              <div>
                <h3 className="text-lg font-black text-slate-900 tracking-tight uppercase font-tech">
                  Historique des Sensibilisations du Chantier
                </h3>
                <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                  Enregistrées en temps réel et synchronisées avec le serveur central
                </p>
              </div>

              {sensiHistory.length === 0 ? (
                <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                  <Clock className="w-8 h-8 text-slate-300 mx-auto mb-2" />
                  <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest px-4">
                    Aucune sensibilisation de terrain enregistrée ce mois-ci sur le chantier ({user.site && user.site !== "TOUS" ? user.site : "Excellence"})
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b border-slate-100 text-[10px] font-black text-slate-400 uppercase tracking-widest">
                        <th className="py-3">Thème Spécifique</th>
                        <th className="py-3">Chantier</th>
                        <th className="py-3">Date</th>
                        <th className="py-3">Durée</th>
                        <th className="py-3">Présents</th>
                        <th className="py-3 text-right">Statut</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-50 text-xs">
                      {sensiHistory.map((sen) => (
                        <tr key={sen.id} className="text-slate-700">
                          <td className="py-4 font-black text-slate-950">{sen.theme}</td>
                          <td className="py-4 font-bold">{sen.site}</td>
                          <td className="py-4 font-medium text-slate-400">{sen.date}</td>
                          <td className="py-4 font-bold">{sen.duree} min</td>
                          <td className="py-4">
                            <span className="bg-slate-100 text-slate-800 font-black px-2.5 py-1 rounded-md text-[10px]">
                              {sen.presents} présents
                            </span>
                          </td>
                          <td className="py-4 text-right">
                            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider bg-emerald-50 text-emerald-700 border border-emerald-100">
                              <CheckCircle className="w-3 h-3 text-emerald-600" /> FAIT
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TAB 2: MODULES EXPERTISE */}
        {activeSubTab === "EXPERTISE" && (
          <div className="space-y-6 text-left">
            {/* Site selector button bar */}
            <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-center justify-between gap-4 overflow-x-auto no-scrollbar">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest shrink-0 pl-2">
                Filtrer par Chantier :
              </span>
              <div className="flex gap-2">
                {(isUserAdmin ? ["TOUS", "SMI", "OUMEJRANE", "KOUDIA", "BOU-AZZER", "OUANSIMI"] : [user?.site || "SMI"]).map((siteName) => (
                  <button
                    key={siteName}
                    onClick={() => setSelectedFilterSite(siteName)}
                    className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                      selectedFilterSite === siteName
                        ? "bg-[#D4AF37] text-white shadow-md shadow-amber-100"
                        : "bg-slate-50 text-slate-500 hover:bg-slate-100 border border-slate-100"
                    }`}
                  >
                    {siteName}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid of expertise themes */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {filteredThemesBySiteAndSearch.map((theme) => (
                <motion.div
                  key={theme.id}
                  whileHover={{ scale: 1.01 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setSelectedTheme(theme)}
                  className="p-8 bg-white border border-slate-100 rounded-[3rem] shadow-sm hover:shadow-xl transition-all cursor-pointer relative overflow-hidden group flex flex-col justify-between min-h-[225px]"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <div className="flex gap-2">
                        <span className="text-[9px] font-black text-white bg-[#D4AF37] uppercase tracking-widest px-3 py-1 rounded-full shadow-sm animate-pulse">
                          {theme.id}
                        </span>
                        <span className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest bg-amber-50 px-3 py-1 rounded-full border border-amber-100">
                          {theme.category}
                        </span>
                      </div>
                      <ArrowRight className="w-5 h-5 text-slate-300 group-hover:text-[#D4AF37] group-hover:translate-x-1 transition-all" />
                    </div>
                    <div>
                      <h4 className="text-xl font-black text-slate-950 tracking-tight leading-tight uppercase font-tech">
                        {theme.title}
                      </h4>
                      <p className="text-[11px] font-medium text-slate-400 mt-2 line-clamp-2 leading-relaxed">
                        {theme.introduction}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-4 border-t border-slate-50 mt-4">
                    <span className="text-[9px] font-black text-slate-350 uppercase tracking-widest">
                      {theme.duree || 10} min d'apprentissage
                    </span>
                    <div className="flex gap-1">
                      {theme.sites?.map((s) => (
                        <span key={s} className="bg-slate-50 border border-slate-100 text-[8px] font-black px-1.5 py-0.5 rounded text-slate-400">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-slate-50 rounded-full group-hover:bg-[#D4AF37]/5 transition-colors" />
                </motion.div>
              ))}
            </div>

            {filteredThemesBySiteAndSearch.length === 0 && (
              <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-100">
                <Lightbulb className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  Aucun thème d'expertise ne correspond à votre filtre hse
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 3: SENSIBILISATIONS PRÊTES À L'EMPLOI */}
        {activeSubTab === "SENSI" && (
          <div className="space-y-6 text-left">
            {/* Filters Bar */}
            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Filtrer les Fiches Minutes :
              </h3>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1 space-y-2">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Chantier</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 focus:outline-none disabled:opacity-75 disabled:bg-slate-100"
                    value={sensiSiteFilter}
                    onChange={(e) => setSensiSiteFilter(e.target.value)}
                    disabled={!isUserAdmin}
                  >
                    {!isUserAdmin ? (
                      <option value={user?.site || "SMI"}>{user?.site || "SMI"}</option>
                    ) : (
                      <>
                        <option value="TOUS">TOUS LES CHANTIERS</option>
                        <option value="SMI">SMI - FORAGE & PURGE POLYMÉTAL</option>
                        <option value="OUMEJRANE">OUMEJRANE - CUIVRE FILONS</option>
                        <option value="KOUDIA">KOUDIA - ARGENT SOUFFLAGE</option>
                        <option value="BOU-AZZER">BOU-AZZER - COBALT & ARSENIC</option>
                        <option value="OUANSIMI">OUANSIMI - EXPLOITATION MINES</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="flex-1 space-y-2">
                  <label className="text-[9px] font-black text-slate-500 uppercase tracking-widest">Durée de formation</label>
                  <select
                    className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 focus:outline-none"
                    value={sensiDureeFilter}
                    onChange={(e) => setSensiDureeFilter(e.target.value)}
                  >
                    <option value="TOUS">TOUTES LES DURÉES</option>
                    <option value="5">5 MINUTES (EXCLUSIF)</option>
                    <option value="10">10 MINUTES (STANDARD)</option>
                    <option value="15">15 MINUTES (DEEP BRIEF)</option>
                  </select>
                </div>
              </div>
            </div>

            {/* List of pre-filled modules */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredSensis.map((theme) => {
                const firstRisk = theme.fullSensitisation?.risks?.[0] || "Aucun risque défini.";
                return (
                  <div
                    key={theme.id}
                    className="p-6 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm hover:shadow-md transition-all flex flex-col justify-between space-y-6"
                  >
                    <div className="space-y-4">
                      <div className="flex justify-between items-center">
                        <span className="text-[10px] font-black bg-amber-50 text-[#D4AF37] px-3 py-1 rounded-full border border-amber-100">
                          {theme.id} · {theme.duree || 10} MIN
                        </span>
                        <span className="text-[8px] font-black text-slate-300 uppercase tracking-wide">
                          {theme.category}
                        </span>
                      </div>

                      <div>
                        <h4 className="text-lg font-black text-slate-900 tracking-tight leading-snug uppercase font-tech">
                          {theme.title}
                        </h4>
                        <div className="mt-3 p-3 bg-red-50/50 border border-red-50 rounded-xl">
                          <p className="text-[9px] font-black text-[#E82127] uppercase tracking-wide">
                            Axe critique de danger :
                          </p>
                          <p className="text-[10px] font-bold text-slate-700 italic mt-0.5 leading-relaxed">
                            "{firstRisk}"
                          </p>
                        </div>
                      </div>
                    </div>

                    <div className="flex gap-2 pt-2 border-t border-slate-50">
                      <button
                        onClick={() => {
                          setSelectedPresentationTheme(theme);
                          setCurrentSlide(0);
                          setPresentationLanguage("FR");
                        }}
                        className="flex-1 py-3 bg-[#D4AF37] text-white rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-[#9A7A0A] transition-all flex items-center justify-center gap-1.5 shadow-sm"
                      >
                        <Play className="w-3 h-3" /> Lancer
                      </button>
                      <button
                        onClick={() => {
                          setRegisteringTheme(theme);
                          setRegisterForm({
                            date: new Date().toISOString().split("T")[0],
                            site: user.site && user.site !== "TOUS" ? user.site : "SMI",
                            presents: 8
                          });
                        }}
                        className="flex-1 py-3 bg-slate-50 text-slate-750 border border-slate-100 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-slate-100 transition-all flex items-center justify-center gap-1.5"
                      >
                        <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> Enregistrer
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {filteredSensis.length === 0 && (
              <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-100">
                <Lightbulb className="w-12 h-12 text-slate-200 mx-auto mb-4" />
                <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
                  Aucune sensibilisation de terrain ne correspond aux critères
                </p>
              </div>
            )}
          </div>
        )}

        {/* TAB 4: FICHES & OUTILS */}
        {activeSubTab === "FLASH" && (
          <div className="space-y-8 animate-fade-in text-left">
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
              {/* Left Column: Fiches Flash */}
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-xl font-black text-slate-900 uppercase font-tech">
                    Fiches d'Urgence Flash
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                    Analyse rapide d'incidents vécus et préconisations d'actes réflexes
                  </p>
                </div>

                <div className="space-y-6">
                  {filteredFlashes.map((flash) => (
                    <div key={flash.id}>
                      <SafetyFlashCard flash={flash} />
                    </div>
                  ))}
                  {filteredFlashes.length === 0 && (
                    <div className="bg-white p-8 text-center rounded-2xl border border-slate-100">
                      <p className="text-xs text-slate-400">Aucune fiche flash correspondante.</p>
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Outils terrain templates */}
              <div className="space-y-6">
                <div className="border-b border-slate-100 pb-3">
                  <h3 className="text-xl font-black text-slate-900 uppercase font-tech">
                    Méthodologies & Outils Terrain
                  </h3>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1">
                    Protocoles opérationnels à imprimer et déployer par équipe
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  {tools.map((tool) => (
                    <div
                      key={tool.id}
                      className="p-6 bg-white border border-slate-100 rounded-[2rem] shadow-sm hover:shadow-md transition-all flex flex-col justify-between min-h-[300px]"
                    >
                      <div className="space-y-4">
                        <div className="w-12 h-12 bg-slate-955 rounded-2xl flex items-center justify-center">
                          {tool.type === "Take 5" ? (
                            <Timer className="w-6 h-6 text-amber-400" />
                          ) : tool.type === "Toolbox Meeting" ? (
                            <Users className="w-6 h-6 text-amber-400" />
                          ) : (
                            <ClipboardCheck className="w-6 h-6 text-amber-400" />
                          )}
                        </div>
                        <div>
                          <p className="text-[9px] font-black text-[#D4AF37] uppercase tracking-widest">
                            {tool.type}
                          </p>
                          <h4 className="text-md font-black text-slate-950 tracking-tight leading-tight mt-1 uppercase font-tech">
                            {tool.title}
                          </h4>
                          <p className="text-[10px] font-medium text-slate-400 leading-relaxed mt-2 line-clamp-3">
                            {tool.description}
                          </p>
                        </div>
                      </div>
                      <button className="w-full py-3 bg-slate-50 hover:bg-slate-950 hover:text-white text-slate-800 text-[9px] font-black uppercase tracking-widest rounded-xl transition-all border border-slate-100 mt-4">
                        Imprimer Fiche Pratique
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* TAB 5: ISO & NORMES */}
        {activeSubTab === "ISO" && (
          <div className="space-y-8 animate-fade-in text-left">
            {/* Scientific documentation grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {ISO_DETAILS.map((iso) => (
                <div
                  key={iso.id}
                  onClick={() => setSelectedIso(iso.id)}
                  className="bg-white border border-slate-100 p-6 rounded-[2rem] shadow-sm space-y-4 flex flex-col justify-between hover:shadow-md transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] cursor-pointer"
                >
                  <div className="space-y-4">
                    <div className="flex justify-between items-start">
                      <span className={`text-[10px] font-black px-3 py-1 rounded-full ${iso.badgeColor}`}>
                        {iso.title}
                      </span>
                      <Scale className="w-4 h-4 text-slate-300" />
                    </div>
                    <div>
                      <h4 className="text-sm font-black text-slate-950 uppercase font-tech">{iso.subtitle}</h4>
                      <p className="text-[11px] font-medium text-slate-400 mt-2 leading-relaxed">
                        {iso.desc}
                      </p>
                    </div>
                  </div>
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest mt-3 pt-3 border-t border-slate-50">
                    {iso.sites}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>

      {/* MODAL 1: REGISTER MINUTES OF SENSIBILISATION */}
      {registeringTheme && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4">
          <div className="bg-white rounded-[3rem] p-8 max-w-md w-full border border-slate-100 shadow-2xl space-y-6 relative overflow-hidden text-left">
            <div className="bg-gradient-to-r from-[#D4AF37] to-[#B8960C] h-[4px] absolute top-0 left-0 right-0" />
            
            <div>
              <span className="text-[10px] font-black bg-amber-50 text-[#D4AF37] px-3 py-1 rounded-full border border-amber-100 uppercase tracking-widest">
                Enregistrement de Briefing de Terrain
              </span>
              <h3 className="text-xl font-black text-slate-900 mt-2 uppercase font-tech leading-none">
                {registeringTheme.title}
              </h3>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
                Enregistrer la sensibilisation pour validation
              </p>
            </div>

            {registerSuccess ? (
              <div className="py-8 text-center space-y-3 bg-emerald-50 rounded-2xl border border-emerald-100">
                <CheckCircle className="w-12 h-12 text-emerald-600 mx-auto" />
                <p className="text-xs font-black text-emerald-800 uppercase tracking-widest">
                  Enregistré avec Succès !
                </p>
              </div>
            ) : (
              <form onSubmit={handleRegisterSensiSubmit} className="space-y-4">
                {registerError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-800">
                    {registerError}
                  </div>
                )}
                <div className="space-y-1.5">
                  <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                    Chantier Minier
                  </label>
                  <select
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#D4AF37] disabled:opacity-75"
                    value={registerForm.site}
                    onChange={(e) => setRegisterForm({ ...registerForm, site: e.target.value })}
                    disabled={!isUserAdmin}
                  >
                    {!isUserAdmin ? (
                      <option value={user?.site || "SMI"}>{user?.site || "SMI"}</option>
                    ) : (
                      <>
                        <option value="SMI">SMI - MINE SÉCURISÉE</option>
                        <option value="OUMEJRANE">OUMEJRANE - CUIVRE FILONS</option>
                        <option value="KOUDIA">KOUDIA - ARGENT SOUFFLAGE</option>
                        <option value="BOU-AZZER">BOU-AZZER - COBALT / ARSENIC</option>
                        <option value="OUANSIMI">OUANSIMI - EXPLOITATION PLATS</option>
                      </>
                    )}
                  </select>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                      Date du Brief
                    </label>
                    <input
                      type="date"
                      required
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                      value={registerForm.date}
                      onChange={(e) => setRegisterForm({ ...registerForm, date: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[9px] font-black text-slate-400 uppercase tracking-widest">
                      Nombre de Présents
                    </label>
                    <input
                      type="number"
                      required
                      min={1}
                      max={100}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:outline-none focus:ring-1 focus:ring-[#D4AF37]"
                      value={registerForm.presents}
                      onChange={(e) => setRegisterForm({ ...registerForm, presents: parseInt(e.target.value) || 0 })}
                    />
                  </div>
                </div>

                <div className="pt-4 flex gap-2">
                  <button
                    type="button"
                    onClick={() => setRegisteringTheme(null)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-600 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    className="flex-1 py-3 bg-[#E82127] hover:bg-red-700 text-white rounded-xl text-[10px] font-black uppercase tracking-widest transition-all shadow-md shadow-red-100"
                  >
                    Confirmer
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}

      {/* MODAL 2: PRESENTATION MODE (SLIDE CAROUSEL OVERLAY) */}
      {selectedPresentationTheme && (
        <div className="fixed inset-0 z-[9999] bg-slate-950 flex flex-col justify-between text-white p-6 md:p-12 animate-fade-in">
          
          {/* Header section of full screen presentation */}
          <div className="flex justify-between items-center border-b border-white/10 pb-4">
            <div className="flex items-center gap-3">
              <span className="text-[10px] font-black bg-[#E82127] text-white px-3 py-1 rounded-full uppercase tracking-widest font-tech shadow-sm">
                Sensibilisation Minute Terrain ({selectedPresentationTheme.id})
              </span>
              <span className="text-xs text-slate-400 hidden sm:inline">
                Durée estimée : {selectedPresentationTheme.duree || 10} min
              </span>
            </div>

            <div className="flex items-center gap-4">
              {/* Language toggle: Darija vs French */}
              <div className="bg-white/5 p-1 rounded-xl border border-white/10 flex">
                <button
                  onClick={() => setPresentationLanguage("FR")}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                    presentationLanguage === "FR" ? "bg-[#D4AF37] text-white shadow animate-fade-in" : "text-slate-400 hover:text-white"
                  }`}
                >
                  FR
                </button>
                <button
                  onClick={() => setPresentationLanguage("AR")}
                  className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-widest transition-all ${
                    presentationLanguage === "AR" ? "bg-amber-600 text-white shadow animate-fade-in" : "text-slate-400 hover:text-white"
                  }`}
                >
                  DARIJA
                </button>
              </div>

              {/* Close Button */}
              <button
                onClick={() => setSelectedPresentationTheme(null)}
                className="p-2 hover:bg-white/10 rounded-xl transition-all text-slate-400 hover:text-white text-xs font-black uppercase tracking-widest"
              >
                Fermer ✕
              </button>
            </div>
          </div>

          {/* Central Active Slide Stage */}
          <div className="flex-1 flex flex-col justify-center max-w-4xl mx-auto w-full py-8 text-center space-y-8">
            
            {/* Slide 1 : Title Cover slide centered branding with logo.png */}
            {currentSlide === 0 && (
              <div className="space-y-8 animate-fade-in py-12">
                <div className="relative inline-block bg-white/5 p-6 rounded-[2rem] border border-white/10 shadow-lg">
                  <img
                    src="/logo.png"
                    alt="Excellence"
                    className="h-20 mx-auto object-contain brightness-0 invert"
                    referrerPolicy="no-referrer"
                  />
                </div>
                <div className="space-y-4">
                  <span className="text-[10px] font-black text-amber-400 uppercase tracking-widest block font-tech">
                    {selectedPresentationTheme.category}
                  </span>
                  <h1 className="text-4xl md:text-6xl font-black text-white tracking-tighter uppercase leading-none font-tech">
                    {selectedPresentationTheme.title}
                  </h1>
                  <p className="text-xl md:text-2xl text-slate-355 leading-relaxed max-w-3xl mx-auto mt-4">
                    {selectedPresentationTheme.introduction}
                  </p>
                </div>
              </div>
            )}

            {/* Slide 2 : Esprit de sécurité */}
            {currentSlide === 1 && (
              <div className="text-left space-y-6 animate-fade-in">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-tech text-[#E82127]">01.</span>
                  <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white font-tech">
                    Esprit de Sécurité (R-ROU7 D S-SEKURITÉ)
                  </h2>
                </div>
                
                <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 shadow-sm leading-relaxed">
                  {presentationLanguage === "AR" ? (
                    <div dir="rtl" className="text-right font-sans text-2xl md:text-4xl text-amber-400 leading-relaxed font-bold">
                      {selectedPresentationTheme.fullSensitisation?.speechDarija?.split("\n\n")?.[1] || "روح السلامة في EXCELLENCE"}
                    </div>
                  ) : (
                    <p className="text-2xl md:text-3xl text-slate-100 font-medium whitespace-pre-line leading-relaxed">
                      {selectedPresentationTheme.fullSensitisation?.speech?.split("\n\n")?.[1] || "Esprit de sécurité Excellence."}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Slide 3 : Les Risques */}
            {currentSlide === 2 && (
              <div className="text-left space-y-6 animate-fade-in">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-tech text-[#E82127]">02.</span>
                  <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white font-tech">
                    Les Risques du Terrain (L-KHATAR)
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2">
                  <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 text-left">
                    <h3 className="text-xs font-black text-red-400 uppercase tracking-widest mb-4">
                      Analyse Française :
                    </h3>
                    <ul className="space-y-4 list-disc pl-5 text-slate-100 text-lg md:text-2xl font-bold leading-normal">
                      {selectedPresentationTheme.fullSensitisation?.risks?.map((risk, index) => (
                        <li key={index}>{risk}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-amber-500/5 p-8 rounded-[2rem] border border-amber-500/10 text-right" dir="rtl">
                    <h3 className="text-xs font-black text-amber-400 uppercase tracking-widest mb-4">
                      مكامن الخطر (الدارجة المغربية) :
                    </h3>
                    <div className="text-amber-100 font-sans text-xl md:text-3xl leading-relaxed space-y-4">
                      {selectedPresentationTheme.fullSensitisation?.speechDarija?.split("\n\n")?.[2] || "تحليل المخاطر الميدانية."}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Slide 4 : Prévention */}
            {currentSlide === 3 && (
              <div className="text-left space-y-6 animate-fade-in">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-tech text-emerald-400">03.</span>
                  <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white font-tech">
                    Prévention & Règles d'or (L-WI7TAYA)
                  </h2>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pb-2">
                  <div className="bg-white/5 p-8 rounded-[2rem] border border-white/10 text-left">
                    <h3 className="text-xs font-black text-emerald-400 uppercase tracking-widest mb-4">
                      Règles de Préservation actives :
                    </h3>
                    <ul className="space-y-4 list-decimal pl-5 text-slate-100 text-lg md:text-2xl font-bold leading-normal">
                      {selectedPresentationTheme.fullSensitisation?.prevention?.map((prev, index) => (
                        <li key={index}>{prev}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bg-emerald-500/5 p-8 rounded-[2rem] border border-emerald-500/10 text-right" dir="rtl">
                    <h3 className="text-xs font-black text-emerald-300 uppercase tracking-widest mb-4">
                      شروط الوقاية (الدارجة المغربية) :
                    </h3>
                    <div className="text-emerald-100 font-sans text-xl md:text-3xl leading-relaxed space-y-4">
                      {selectedPresentationTheme.fullSensitisation?.speechDarija?.split("\n\n")?.[3] || "الوقاية الدائمة."}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Slide 5 : Cas d'exposition / Urgences */}
            {currentSlide === 4 && (
              <div className="text-left space-y-6 animate-fade-in">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-tech text-red-500">04.</span>
                  <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white font-tech">
                    Cas d'Exposition ou Urgence (ILA KAN L-KHATAR)
                  </h2>
                </div>

                <div className="bg-red-500/5 p-8 rounded-[2rem] border border-red-500/10 text-center">
                  {presentationLanguage === "AR" ? (
                    <div dir="rtl" className="text-right font-sans text-2xl md:text-4xl text-red-400 leading-relaxed font-black">
                      {selectedPresentationTheme.fullSensitisation?.speechDarija?.split("\n\n")?.[4] || "تصرف بحظر تام وسريع!"}
                    </div>
                  ) : (
                    <div className="text-2xl md:text-3xl text-slate-100 font-bold space-y-2 whitespace-pre-line leading-relaxed text-left">
                      <p>{selectedPresentationTheme.fullSensitisation?.speech?.split("\n\n")?.[4] || "Arrêtez l'extraction immédiate."}</p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Slide 6 : Mots-Clés & Conclusion */}
            {currentSlide === 5 && (
              <div className="text-left space-y-6 animate-fade-in">
                <div className="flex items-center gap-3">
                  <span className="text-3xl font-tech text-[#D4AF37]">05.</span>
                  <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tight text-white font-tech">
                    Mots-Clés & Conclusion
                  </h2>
                </div>

                {/* Section Mots-clés */}
                {selectedPresentationTheme.motsCles && selectedPresentationTheme.motsCles.length > 0 && (
                  <div className="space-y-3">
                    <h3 className="text-xs font-black text-[#D4AF37] uppercase tracking-widest font-tech">
                      Mots-Clés Majeurs du Thème :
                    </h3>
                    <div className="flex flex-wrap gap-2.5">
                      {selectedPresentationTheme.motsCles.map((keyword, index) => (
                        <span
                          key={index}
                          className="px-4 py-2 rounded-full bg-[#D4AF37]/10 border border-[#D4AF37]/30 text-[#D4AF37] font-black text-xs uppercase tracking-widest shadow-sm"
                        >
                          {keyword}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {/* Section Conclusion */}
                {selectedPresentationTheme.conclusion && (
                  <div className="bg-slate-800/50 p-8 rounded-[2.5rem] border border-slate-700/50 text-center space-y-3">
                    <h3 className="text-xs font-black text-emerald-400 uppercase tracking-widest font-tech">
                      Conclusion Excellence :
                    </h3>
                    <p className="text-xl md:text-3xl text-slate-100 font-bold leading-relaxed italic max-w-4xl mx-auto">
                      « {selectedPresentationTheme.conclusion} »
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Slide 7 : Quiz performance checking & end */}
            {currentSlide === 6 && (
              <div className="space-y-6 animate-fade-in text-center py-12">
                <CheckCircle className="w-20 h-20 text-emerald-500 mx-auto shadow-2xl animate-bounce" />
                <div className="space-y-2">
                  <h2 className="text-3xl font-black uppercase text-white font-tech">
                    Sensibilisation Terminée !
                  </h2>
                  <p className="text-sm text-slate-400 max-w-lg mx-auto font-sans">
                    Le brief minute Excellence a été exposé avec succès. Veillez à ce que l'Animateur de Poste enregistre de fait la participation.
                  </p>
                </div>

                <div className="pt-4">
                  <button
                    onClick={() => {
                      setSelectedPresentationTheme(null);
                      setRegisteringTheme(selectedPresentationTheme);
                      setRegisterForm({
                        date: new Date().toISOString().split("T")[0],
                        site: user.site && user.site !== "TOUS" ? user.site : "SMI",
                        presents: 8
                      });
                    }}
                    className="px-8 py-4 bg-[#E82127] text-white text-[11px] font-black uppercase tracking-widest rounded-2xl hover:bg-red-700 transition-all flex items-center gap-2 mx-auto shadow"
                  >
                    <CheckCircle className="w-4 h-4" /> Enregistrer la Participation
                  </button>
                </div>
              </div>
            )}

          </div>

          {/* Slide Navigation Foot Controller bar */}
          <div className="flex justify-between items-center border-t border-white/10 pt-4">
            <span className="text-[10px] font-black text-slate-500 uppercase tracking-widest font-tech">
              DIAPOSITIVE {currentSlide + 1} / 7
            </span>

            {/* Pagination Bullet Indicators */}
            <div className="flex gap-1.5">
              {Array.from({ length: 7 }).map((_, idx) => (
                <div
                  key={idx}
                  className={`h-2 rounded-full transition-all duration-300 ${
                    currentSlide === idx ? "w-6 bg-[#D4AF37]" : "w-2 bg-white/20"
                  }`}
                />
              ))}
            </div>

            <div className="flex gap-2 text-xs font-black uppercase tracking-widest">
              <button
                disabled={currentSlide === 0}
                onClick={() => setCurrentSlide(prev => Math.max(0, prev - 1))}
                className={`px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all ${
                  currentSlide === 0 ? "bg-white/5 text-slate-600 cursor-not-allowed" : "bg-white/10 hover:bg-white/20 text-white"
                }`}
              >
                Précédent
              </button>
              
              {currentSlide < 6 ? (
                <button
                  onClick={() => setCurrentSlide(prev => Math.min(6, prev + 1))}
                  className="px-5 py-3 bg-[#D4AF37] hover:bg-amber-600 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
                >
                  Suivant
                </button>
              ) : (
                <button
                  onClick={() => setSelectedPresentationTheme(null)}
                  className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all"
                >
                  Quitter
                </button>
              )}
            </div>
          </div>

        </div>
      )}

      {/* MODAL 3: ISO DETAILS VIEW */}
      {selectedIso && (() => {
        const selectedData = ISO_DETAILS.find((item) => item.id === selectedIso);
        if (!selectedData) return null;
        return (
          <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/50 backdrop-blur-sm p-4 animate-fade-in">
            <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-y-auto relative text-left">
              {/* Barre dégradée en haut */}
              <div className="bg-gradient-to-r from-[#D4AF37] to-[#B8960C] h-[4px] absolute top-0 left-0 right-0 w-full" />
              
              {/* Sticky Header Close Button & Main Meta */}
              <div className="sticky top-0 bg-white/95 backdrop-blur-sm shadow-sm border-b border-slate-100 px-8 py-6 flex justify-between items-start z-10">
                <div className="space-y-1">
                  <div className="flex items-center gap-3">
                    <img 
                      src="/logo.png" 
                      alt="Excellence" 
                      className="h-8 w-auto object-contain"
                    />
                    <span className={`text-[10px] font-black px-3 py-1 rounded-full ${selectedData.badgeColor}`}>
                      {selectedData.title}
                    </span>
                    <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                      {selectedData.sites}
                    </span>
                  </div>
                  <h3 className="text-2xl font-black text-slate-900 uppercase font-tech">
                    {selectedData.subtitle}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedIso(null)}
                  className="p-2.5 bg-slate-50 hover:bg-slate-100 border border-slate-100 rounded-full text-slate-400 hover:text-slate-700 transition-all flex items-center justify-center cursor-pointer"
                  title="Fermer"
                >
                  <XCircle className="w-5 h-5 text-slate-500 hover:text-[#E82127]" />
                </button>
              </div>

              {/* Modal body */}
              <div className="p-8 space-y-8">
                {/* Section 1 - C'est quoi ? */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest font-tech border-l-4 border-[#D4AF37] pl-3">
                    Section 1 — C'est quoi ?
                  </h4>
                  <p className="text-sm text-slate-600 font-bold leading-relaxed whitespace-pre-line">
                    {selectedData.cestQuoi}
                  </p>
                </div>

                {/* Section 2 - Exigences chantiers */}
                <div className="border-t border-slate-100 pt-8 space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest font-tech border-l-4 border-[#D4AF37] pl-3">
                    Section 2 — Ce que ça exige SUR NOS CHANTIERS
                  </h4>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-4 list-disc text-sm text-slate-600">
                    {selectedData.exigences.map((ex, i) => (
                      <li key={i} className="leading-relaxed">
                        {ex}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Section 3 - Par chantier */}
                <div className="border-t border-slate-100 pt-8 space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest font-tech border-l-4 border-[#D4AF37] pl-3">
                    Section 3 — Par chantier (Détails 5 sites)
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-4">
                    {Object.entries(selectedData.parChantier).map(([site, info]) => {
                      const isCrit = info.badge === "CRITIQUE";
                      const isPrio = info.badge === "PRIORITAIRE";
                      const badgeClass = isCrit
                        ? "bg-red-50 border-red-200 text-red-700"
                        : isPrio
                        ? "bg-amber-50 border-amber-200 text-amber-700"
                        : "bg-slate-50 border-slate-200 text-slate-650";
                      
                      return (
                        <div key={site} className="p-4 bg-slate-50/50 border border-slate-100 rounded-3xl flex flex-col justify-between space-y-3 h-auto animate-fade-in">
                          <div className="space-y-2">
                            <div className="flex justify-between items-center">
                              <span className="text-[11px] font-black text-slate-800 tracking-wider">
                                {site}
                              </span>
                              {(isCrit || isPrio) && (
                                <span className={`text-[8px] font-black px-2 py-0.5 rounded-full border uppercase ${badgeClass}`}>
                                  {info.badge === "CRITIQUE" ? "CRITIQUE ⚠️" : "PRIORITAIRE"}
                                </span>
                              )}
                            </div>
                            <p className="text-[11px] font-semibold text-slate-650 leading-relaxed">
                              {info.text}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Section 4 - Documentations */}
                <div className="border-t border-slate-100 pt-8 space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest font-tech border-l-4 border-[#D4AF37] pl-3">
                    Section 4 — Ce qu'on doit documenter
                  </h4>
                  <ul className="grid grid-cols-1 md:grid-cols-2 gap-3 pl-4 list-none text-sm text-slate-600">
                    {selectedData.documentations.map((docItem, i) => (
                      <li key={i} className="flex items-center gap-2">
                        <CheckCircle className="w-4 h-4 text-[#D4AF37] shrink-0" />
                        <span className="font-semibold leading-relaxed">{docItem}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Section 5 - KPIs */}
                <div className="border-t border-slate-100 pt-8 space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest font-tech border-l-4 border-[#D4AF37] pl-3">
                    Section 5 — Indicateurs de conformité (KPIs)
                  </h4>
                  <div className="flex flex-wrap gap-2.5">
                    {selectedData.kpis.map((kpi, i) => (
                      <span key={i} className="text-[10px] font-black px-3.5 py-1.5 rounded-full bg-amber-50 text-amber-700 border border-amber-100 uppercase tracking-wider animate-bounce-slow">
                        {kpi}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Section 6 - Modules Plateforme */}
                <div className="border-t border-slate-100 pt-8 space-y-4">
                  <h4 className="text-xs font-black text-slate-900 uppercase tracking-widest font-tech border-l-4 border-[#D4AF37] pl-3">
                    Section 6 — Liens avec nos modules plateforme
                  </h4>
                  <div className="flex flex-wrap gap-2.5">
                    {selectedData.modulesPlatforme.map((mod, i) => (
                      <span key={i} className="flex items-center gap-1.5 px-4 py-2 bg-emerald-50 border border-emerald-200 text-emerald-700 font-black text-[9px] uppercase tracking-widest rounded-xl shadow-sm">
                        <span>✓</span> {mod.replace("✓", "").trim()}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
export function HistoryView({
  item,
  onClose,
}: {
  item: Evenement;
  onClose: () => void;
}) {
  if (!item.history || item.history.length === 0) {
    return (
      <div className="p-8 text-center space-y-4 bg-white rounded-t-[2.5rem]">
        <div className="w-20 h-20 bg-gray-50 rounded-3xl flex items-center justify-center mx-auto">
          <History className="w-10 h-10 text-gray-200" />
        </div>
        <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
          Aucun historique de modification
        </p>
        <button
          onClick={onClose}
          className="text-hydro font-black text-[10px] uppercase mt-4"
        >
          Fermer
        </button>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6 bg-white rounded-t-[2.5rem] max-h-[80vh] overflow-y-auto">
      <div className="flex items-center justify-between sticky top-0 bg-white pb-4 z-10">
        <h3 className="text-xl font-black text-gray-800 tracking-tighter uppercase">
          Historique des modifications
        </h3>
        <button
          onClick={onClose}
          className="w-10 h-10 bg-gray-50 rounded-xl flex items-center justify-center font-bold"
        >
          ✕
        </button>
      </div>

      <div className="space-y-4">
        {item.history.map((log) => (
          <div
            key={log.id}
            className="relative pl-6 pb-6 border-l-2 border-gray-100 last:pb-0"
          >
            <div className="absolute left-[-9px] top-0 w-4 h-4 bg-white border-2 border-hydro rounded-full" />
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-[10px] font-black text-hydro uppercase tracking-widest">
                    {log.userName}
                  </p>
                  <p className="text-[8px] font-bold text-gray-300 uppercase">
                    {log.userId === "system" ? "Système" : "Utilisateur"}
                  </p>
                </div>
                <p className="text-[9px] font-bold text-gray-400">
                  {new Date(log.timestamp).toLocaleString("fr-FR")}
                </p>
              </div>
              <div className="bg-gray-50 p-4 rounded-2xl space-y-2 border border-gray-100 shadow-inner">
                {log.changes.map((change, idx) => (
                  <div key={idx} className="text-[10px] flex flex-col gap-1">
                    <span className="font-black uppercase text-gray-400 text-[8px]">
                      {change.field}
                    </span>
                    <div className="flex items-center gap-2">
                      <span className="text-red-500 line-through opacity-50 truncate max-w-[100px]">
                        {String(change.oldValue || "vide")}
                      </span>
                      <span className="text-slate-300">→</span>
                      <span className="text-emerald-600 font-bold">
                        {String(change.newValue || "vide")}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function BirdPyramidWidget({ site }: { site: string }) {
  const [isOpen, setIsOpen] = useState(true);
  const events = db.getEvenements().filter(e => site === "TOUS" || e.site === site);
  const anomalies = db.getAnomalies().filter(a => site === "TOUS" || a.site === site);

  const majorAccidents = events.filter(e => e.type === "ACCIDENT" && e.gravite >= 4).length;
  const minorAccidents = events.filter(e => (e.type === "ACCIDENT" && e.gravite < 4) || e.type === "SOIN").length;
  const nearMisses = events.filter(e => e.type === "INCIDENT" || e.type === "QUASI ACCIDENT").length;
  const unsafeActs = anomalies.length;

  return (
    <div className="bg-slate-900 border border-slate-950 text-white rounded-[2rem] overflow-hidden shadow-xl shadow-slate-950/20">
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-6 hover:bg-slate-800/40 transition-all focus:outline-none"
      >
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-rose-500/10 text-rose-400 rounded-xl border border-rose-500/20">
            <Triangle className="w-5 h-5 fill-rose-500/20" />
          </div>
          <div className="text-left">
            <p className="text-[9px] font-black uppercase tracking-[0.2em] text-rose-400">Statistiques Prévoyance</p>
            <h3 className="text-sm font-black uppercase tracking-tight">Pyramide d'Accidents de Bird (Temps réel)</h3>
          </div>
        </div>
        <span className="text-[9px] font-black uppercase tracking-widest bg-slate-850 border border-slate-700 px-3 py-1.5 rounded-full text-slate-300">
          {isOpen ? "Masquer ▲" : "Afficher ▼"}
        </span>
      </button>

      {isOpen && (
        <div className="p-6 pt-0 border-t border-slate-800/40 space-y-6">
          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-widest leading-relaxed max-w-xl">
             En vertu de la Loi de Heinrich et Bird, réduire drastiquement la base rouge des anomalies et situations dangereuses prévient et élimine l'apparition des accidents mortels ou graves au sommet.
          </p>

          <div className="flex flex-col lg:flex-row items-center justify-center gap-8 py-4">
            
            {/* Pyramid Graphic */}
            <div className="w-full max-w-md flex flex-col items-center gap-1.5 pt-4">
              
              {/* Layer 1: Major Accidents */}
              <div 
                className="w-[30%] bg-red-600 hover:bg-red-600 transition-all duration-300 py-3 rounded-t-xl text-center shadow-lg relative group cursor-pointer border border-red-500/40"
              >
                <div className="absolute inset-0 bg-red-500/10 rounded-t-xl animate-pulse pointer-events-none" />
                <span className="block text-sm font-black">{majorAccidents}</span>
                <span className="text-[7px] font-black uppercase tracking-wider block opacity-80">Grave / LTA</span>
                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 left-1/3 -translate-x-1/2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[8px] w-48 leading-tight font-bold hidden group-hover:block z-50 shadow-2xlBox">
                  <span className="text-red-400 block mb-1">ACCIDENTS GRAVES (GRAVITÉ ≥4)</span>
                  Événements critiques entraînant d'importantes séquelles ou arrêts prolongés. Objectif commun : ZÉRO.
                </div>
              </div>

              {/* Layer 2: Minor Accidents */}
              <div 
                className="w-[50%] bg-orange-500 hover:bg-orange-450 transition-all duration-300 py-3 text-center shadow-lg relative group cursor-pointer border border-orange-400/40"
              >
                <span className="block text-sm font-black">{minorAccidents}</span>
                <span className="text-[7px] font-black uppercase tracking-wider block opacity-80">Soins / Légers</span>
                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 left-1/3 -translate-x-1/2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[8px] w-48 leading-tight font-bold hidden group-hover:block z-50 shadow-2xl">
                  <span className="text-orange-400 block mb-1">SOINS / PREMIERS SECOURS</span>
                  Lésions mineures soignées à l'infirmerie ou incidents sans gravité physique majeure.
                </div>
              </div>

              {/* Layer 3: Near Misses */}
              <div 
                className="w-[70%] bg-amber-550 hover:bg-amber-450 transition-all duration-300 py-3 text-center shadow-lg relative group cursor-pointer border border-amber-300/40"
              >
                <span className="block text-sm font-black">{nearMisses}</span>
                <span className="text-[7px] font-black uppercase tracking-wider block opacity-80">Presqu'accidents</span>
                {/* Tooltip */}
                <div className="absolute bottom-full mb-2 left-1/2 -translate-x-1/2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[8px] w-48 leading-tight font-bold hidden group-hover:block z-50 shadow-2xl">
                  <span className="text-amber-400 block mb-1">PRESQU'ACCIDENTS & INCIDENTS</span>
                  Événement matériel ou presque-collision n'ayant pas fait de victime mais révélant un défaut grave.
                </div>
              </div>

              {/* Layer 4: Unsafe acts/conditions (Anomalies) */}
              <div 
                className="w-[90%] bg-slate-800 hover:bg-slate-700 transition-all duration-300 py-3.5 rounded-b-xl text-center shadow-lg relative group cursor-pointer border border-slate-700"
              >
                <span className="block text-sm font-black">{unsafeActs}</span>
                <span className="text-[7px] font-black uppercase tracking-wider block opacity-80">Anomalies de Terrain</span>
                {/* Tooltip */}
                <div className="absolute top-full mt-2 left-1/2 -translate-x-1/2 bg-slate-950 p-2.5 rounded-lg border border-slate-800 text-[8px] w-52 leading-tight font-bold hidden group-hover:block z-50 shadow-2xl">
                  <span className="text-slate-400 block mb-1">ANOMALIES & ACTES DANGEREUX</span>
                  Brique de base de la prévention (soutènement défectueux, absence de purge, non port d'EPI).
                </div>
              </div>

            </div>

            {/* Explanation & Site details list */}
            <div className="flex-1 space-y-4 w-full">
              <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                <span className="text-[10px] font-black uppercase tracking-widest text-slate-400">Périmètre d'Analyse : {site}</span>
                <span className="text-[8px] font-black bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-full uppercase tracking-widest animate-pulse">
                  Mise à jour en temps réel
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5">
                <div className="p-3.5 bg-slate-950/40 rounded-2xl border border-slate-800/60">
                  <p className="text-[8px] text-red-400 font-black uppercase tracking-[0.1em]">Grave / Arret LTA</p>
                  <p className="text-lg font-black font-mono">{majorAccidents}</p>
                </div>
                <div className="p-3.5 bg-slate-950/40 rounded-2xl border border-slate-800/60">
                  <p className="text-[8px] text-orange-400 font-black uppercase tracking-[0.1em]">Soins Légers</p>
                  <p className="text-lg font-black font-mono">{minorAccidents}</p>
                </div>
                <div className="p-3.5 bg-slate-950/40 rounded-2xl border border-slate-800/60">
                  <p className="text-[8px] text-amber-400 font-black uppercase tracking-[0.1em]">Presqu'accidents</p>
                  <p className="text-lg font-black font-mono">{nearMisses}</p>
                </div>
                <div className="p-3.5 bg-slate-950/40 rounded-2xl border border-slate-800/60">
                  <p className="text-[8px] text-slate-400 font-black uppercase tracking-[0.1em]">Anomalies Terrain</p>
                  <p className="text-lg font-black font-mono">{unsafeActs}</p>
                </div>
              </div>
            </div>

          </div>
        </div>
      )}
    </div>
  );
}

