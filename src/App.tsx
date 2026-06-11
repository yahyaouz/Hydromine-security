/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, cloneElement } from "react";
import {
  Shield,
  Home,
  BookOpen,
  AlertTriangle,
  Slash,
  BarChart3,
  CheckCircle,
  RefreshCcw,
  User,
  MapPin,
  Clock,
  ChevronRight,
  TrendingDown,
  TrendingUp,
  Triangle,
  Users,
  Settings,
  Plus,
  Sparkles,
  FileText,
  Filter,
  Search,
  Trash2,
  ChartArea,
  FileDown,
  ClipboardCheck,
  Activity,
  Newspaper,
  ShieldCheck,
  BrainCircuit,
  Award,
  Camera,
  Timer,
  History,
  Edit,
  Lock,
  Globe,
  Calendar,
  Zap,
  Wind,
  Flame,
  Lightbulb,
  ArrowLeft,
  ArrowRight,
  ShieldAlert,
  Book,
  HelpCircle,
  Scale,
  ExternalLink,
  AlertOctagon,
  Mic,
  MessageSquare,
  Square,
  Play,
  Pause,
  Circle,
  RotateCcw,
  Cpu,
  XCircle,
  Bell,
  TriangleAlert,
  Moon,
  Sun,
  Trophy,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
} from "recharts";

import { AIAnalysis } from "./components/AIAnalysis";
import { AIAssistantChat } from "./components/AIAssistantChat";
import { PDFDownloadLink } from "./components/PDFDownloadLink";
import { db } from "./lib/db";
import {
  generateSensibilisationPDF,
  generateEvenementPDF,
  generateSafetyHighlightsPDF,
  generateAuditPDF,
  generateAnomalyPDF,
  generateDailyAnomalyPDF,
  generateMonthlyHSEReport,
  generateLegalAuditPDF,
} from "./lib/pdf";
import {
  Site,
  AuditSection,
  Sensibilisation,
  Evenement,
  Avertissement,
  StatsHeures,
  Travailleur,
  Audit,
  PlanAction,
  UserProfile,
  Anomaly,
  EmergencyAlert,
  Take5,
  VehicleCheck,
  EnvMonitoring,
  LockedMonth,
  LegalReference,
  LawCategory,
  SafetyFlash,
  SafetyToolTemplate,
  EnrichedSafetyTheme,
  SafetyQuizQuestion,
  Witness,
  VLEP,
  SiteConfig,
  ChecklistItemConfig,
  AuditPointage,
  PointageExplanation,
} from "./types";
import { LAWS_DATA } from "./constants/laws";
import { VLEP_DATA } from "./constants/vlep";
import {
  SAFETY_FLASHES,
  SAFETY_TOOLS,
  ENRICHED_THEMES,
} from "./constants/safetyCulture";

import { HSEExpertHub } from "./components/HSEExpertHub";
import { FieldRecordsHub } from "./components/FieldRecordsHub";
import { PilotageDashboard } from "./components/PilotageDashboard";
import { EvenementReportModal, compressAudioToWavBase64 } from "./components/EvenementReportModal";
import { MonthlyReportsModule } from "./components/MonthlyReportsModule";
import arrierePlan from "./assets/images/arriere_plan.png";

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

function Pagination({
  items,
  itemsPerPage,
  renderItem,
  noItemsMessage,
}: {
  items: any[];
  itemsPerPage: number;
  renderItem: (item: any, idx: number) => React.ReactNode;
  noItemsMessage?: string;
}) {
  const [currentPage, setCurrentPage] = useState(1);
  const totalPages = Math.ceil(items.length / itemsPerPage);

  if (items.length === 0)
    return (
      <div className="text-center py-20 text-[10px] font-black text-gray-300 uppercase tracking-widest">
        {noItemsMessage || "Aucun enregistrement"}
      </div>
    );

  const currentItems = items.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage,
  );

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {currentItems.map((item, idx) =>
          renderItem(item, (currentPage - 1) * itemsPerPage + idx),
        )}
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            disabled={currentPage === 1}
            onClick={() => setCurrentPage((p) => p - 1)}
            className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 disabled:opacity-30"
          >
            ←
          </button>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Page {currentPage} / {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 disabled:opacity-30"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}
const ZONES = [
  "Galerie Nord",
  "Galerie Sud",
  "Niveau 300",
  "Niveau 450",
  "Laverie",
  "Atelier Fond",
  "Zone Dynamitage",
  "Puits Principal",
];

export default function App() {
  const [activeTab, setActiveTab] = useState("home");
  const [teslaMode, setTeslaMode] = useState(
    () => localStorage.getItem("teslaMode") === "true",
  );
  const [unsynced, setUnsynced] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [showSuccess, setShowSuccess] = useState(false);
  const [user, setUser] = useState<UserProfile>(db.getCurrentUser());
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [auditsParent, setAuditsParent] = useState(db.getAudits());
  const [showNotifications, setShowNotifications] = useState(false);

  const notifiedIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Request permission for push notifications
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }

    const checkSync = () => setUnsynced(db.getUnsyncedCount());
    checkSync();

    // Real-time synchronization callback with notification system
    db.onChange(() => {
      checkSync();
      setAuditsParent(db.getAudits());

      // Check for new urgent items
      const anomalies = db.getAnomalies();
      const criticalAnomaly = anomalies.find(
        (a) => a.criticite === "CRITIQUE" && !notifiedIds.current.has(a.id),
      );
      if (criticalAnomaly && Notification.permission === "granted") {
        notifiedIds.current.add(criticalAnomaly.id);
        new Notification("ALERTE SÉCURITÉ CRITIQUE", {
          body: `${criticalAnomaly.site}: ${criticalAnomaly.description}`,
          icon: "/logo.png",
        });
      }

      const events = db.getEvenements();
      // Find latest un-notified urgent event
      const urgentEvent = events.find(
        (e) => e.type === "ACCIDENT" && !notifiedIds.current.has(e.id),
      );
      if (urgentEvent && Notification.permission === "granted") {
        notifiedIds.current.add(urgentEvent.id);
        new Notification("FLASH ACCIDENT", {
          body: `${urgentEvent.site}: ${urgentEvent.nom} ${urgentEvent.prenom}`,
          icon: "/logo.png",
        });
      }
    });

    const interval = setInterval(checkSync, 5000);
    return () => clearInterval(interval);
  }, []);

  const handleSync = async () => {
    if (!navigator.onLine) {
      alert("Mode hors-ligne : Synchronisation impossible.");
      return;
    }
    setIsSyncing(true);
    await db.syncAll();
    setUnsynced(0);
    setIsSyncing(false);
    triggerSuccess("Synchronisation terminée");
  };

  const triggerSuccess = (msg?: string) => {
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const pendingDeletions = auditsParent.filter((a) => a.deleteRequested);
  const pendingDeletionsCount = pendingDeletions.length;

  return (
    <div
      className={`flex min-h-screen font-sans transition-all duration-500 ${teslaMode ? "text-zinc-100" : "text-slate-800"}`}
      style={{
        backgroundImage: teslaMode
          ? `linear-gradient(to right, rgba(232, 33, 39, 0.01) 1px, transparent 1px), linear-gradient(to bottom, rgba(232, 33, 39, 0.01) 1px, transparent 1px), linear-gradient(to bottom, rgba(7, 7, 9, 0.10), rgba(10, 10, 12, 0.15)), url(${arrierePlan})`
          : `linear-gradient(to right, rgba(14, 165, 233, 0.01) 1px, transparent 1px), linear-gradient(to bottom, rgba(14, 165, 233, 0.01) 1px, transparent 1px), linear-gradient(to bottom, rgba(255, 255, 255, 0.05), rgba(255, 255, 255, 0.10)), url(${arrierePlan})`,
        backgroundSize: "32px 32px, 32px 32px, cover, cover",
        backgroundPosition: "left top, left top, center, center",
        backgroundAttachment: "scroll, scroll, fixed, fixed",
        backgroundRepeat: "repeat, repeat, no-repeat, no-repeat",
      }}
    >
      {/* Sidebar - Desktop */}
      <aside
        className={`sidebar-wrapper transition-all duration-300 ${sidebarOpen ? "translate-x-0" : "-translate-x-full lg:w-0"} backdrop-blur-md ${
          teslaMode
            ? "bg-zinc-950/15 border-zinc-900/40 text-slate-200"
            : "bg-white/15 border-slate-200/30 text-slate-800"
        }`}
      >
        <div
          className="p-4 flex items-center gap-1.5 relative overflow-hidden transition-all duration-300"
          style={{
            background:
              "linear-gradient(135deg, rgba(255, 255, 255, 1) 0%, rgba(255, 255, 255, 0.98) 60%, rgba(255, 255, 255, 0.4) 85%, rgba(255, 255, 255, 0) 100%)",
          }}
        >
          <div className="w-20 h-20 shrink-0 flex items-center justify-center overflow-hidden rounded-2xl">
            <img
              src="/logo.png"
              alt="Logo"
              className="w-32 h-32 max-w-none object-contain logo-cinematic"
              style={{ transform: "scale(1.5)" }}
            />
          </div>
          <div className="flex-1 flex flex-col justify-center min-w-0">
            <h1 className="text-[14px] font-black tracking-tighter uppercase leading-none title-shining-pulse whitespace-nowrap overflow-visible">
              <span className="text-hydro">HYDRO</span>
              <span className="text-mines">MINES</span>
            </h1>
            <p className="text-[6px] text-slate-700 font-bold uppercase tracking-[0.1em] mt-1 truncate">
              SÉCURITÉ & EXCELLENCE
            </p>
          </div>
        </div>

        <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar group">
          <p className="sidebar-category">PILOTAGE & STRATÉGIE</p>
          <SidebarNavItem
            active={activeTab === "home"}
            icon={<Home />}
            label="Espace HSE"
            onClick={() => setActiveTab("home")}
            iconColor="text-blue-500"
            teslaMode={teslaMode}
          />
          <SidebarNavItem
            active={activeTab === "audit"}
            icon={<ShieldCheck />}
            label="Visite de terrains"
            onClick={() => setActiveTab("audit")}
            iconColor="text-blue-500"
            teslaMode={teslaMode}
          />
          <SidebarNavItem
            active={activeTab === "monthly-reports"}
            icon={<FileText />}
            label="Présentations"
            onClick={() => setActiveTab("monthly-reports")}
            iconColor="text-blue-500"
            teslaMode={teslaMode}
          />

          <p className="sidebar-category">OPÉRATIONS TERRAIN</p>
          <SidebarNavItem
            active={
              activeTab === "field-hub" ||
              ["anomaly", "event", "capa", "vgp", "warnings"].includes(
                activeTab,
              )
            }
            icon={<Activity />}
            label="Registre Terrain"
            onClick={() => setActiveTab("field-hub")}
            iconColor="text-red-500"
            teslaMode={teslaMode}
          />
          <SidebarNavItem
            active={activeTab === "meeting"}
            icon={<BookOpen />}
            label="Dialogues de sécurité"
            onClick={() => setActiveTab("meeting")}
            iconColor="text-emerald-500"
            teslaMode={teslaMode}
          />

          <p className="sidebar-category">ACADEMY & CULTURE</p>
          <SidebarNavItem
            active={activeTab === "safety-culture"}
            icon={<Zap />}
            label="Culture & Formations"
            onClick={() => setActiveTab("safety-culture")}
            iconColor="text-emerald-500"
            teslaMode={teslaMode}
          />
          <SidebarNavItem
            active={activeTab === "workforce"}
            icon={<Users />}
            label="Gestion Effectifs"
            onClick={() => setActiveTab("workforce")}
            iconColor="text-emerald-500"
            teslaMode={teslaMode}
          />
          <SidebarNavItem
            active={activeTab === "score-securite"}
            icon={<Trophy />}
            label="Score Sécurité"
            onClick={() => setActiveTab("score-securite")}
            iconColor="text-emerald-500"
            teslaMode={teslaMode}
          />

          <p className="sidebar-category">INTELLIGENCE EXPERTE</p>
          <SidebarNavItem
            active={activeTab === "ai-hub"}
            icon={<BrainCircuit />}
            label="Hub Expert IA HSE"
            onClick={() => setActiveTab("ai-hub")}
            iconColor="text-amber-500"
            teslaMode={teslaMode}
          />
          <SidebarNavItem
            active={activeTab === "laws"}
            icon={<BookOpen />}
            label="Référentiel Légal"
            onClick={() => setActiveTab("laws")}
            iconColor="text-amber-500"
            teslaMode={teslaMode}
          />
          <SidebarNavItem
            active={activeTab === "settings"}
            icon={<Settings />}
            label="Paramètres"
            onClick={() => setActiveTab("settings")}
            iconColor="text-amber-500"
            teslaMode={teslaMode}
          />
        </nav>

        <div
          className={`p-6 border-t ${teslaMode ? "border-zinc-900/45 bg-transparent" : "border-slate-200/30"}`}
        >
          <div
            className={`flex items-center gap-3 p-3 rounded-2xl ${teslaMode ? "bg-zinc-900/40 border border-zinc-800/40" : "bg-slate-100/40 border border-slate-200/50"}`}
          >
            <div className="w-8 h-8 rounded-lg bg-hydro text-white flex items-center justify-center font-black text-[10px]">
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            <div className="flex-1 overflow-hidden">
              <p
                className={`text-[10px] font-black truncate relative z-10 ${teslaMode ? "text-white" : "text-slate-800"}`}
              >
                {user.name}
              </p>
              <p className="text-[8px] text-slate-400 font-bold uppercase truncate">
                {user.role}
              </p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`flex-1 flex flex-col min-w-0 transition-all duration-500 ${sidebarOpen ? "lg:pl-64" : "pl-0"}`}
      >
        <header
          className={`dashboard-header h-24 backdrop-blur-md border-b flex items-center justify-between px-8 sticky top-0 z-40 transition-all duration-500 ${
            teslaMode
              ? "bg-zinc-950/20 border-zinc-900/30 text-white"
              : "bg-white/20 border-slate-200/30 text-slate-900"
          }`}
        >
          <div className="flex items-center gap-6">
            <button
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="p-3 bg-slate-900 text-white rounded-2xl lg:hidden shadow-lg shadow-slate-200"
            >
              <Activity className="w-5 h-5" />
            </button>

            <div
              className={`hidden md:flex items-center gap-2 p-1 rounded-2xl border transition-all duration-500 ${
                teslaMode
                  ? "bg-[#030304] border-zinc-850 text-zinc-300 shadow-[inset_0_0_10px_rgba(0,0,0,0.6)]"
                  : "bg-slate-100 border-slate-200/50"
              }`}
            >
              {SITES.concat("TOUS" as any).map((s) => (
                <button
                  key={s}
                  onClick={() => {
                    const newUser = { ...user, site: s as Site | "TOUS" };
                    db.setCurrentUser(newUser);
                    setUser(newUser);
                  }}
                  className={`px-4 py-2.5 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all ${
                    user.site === s
                      ? teslaMode
                        ? "bg-gradient-to-r from-red-600 to-red-700 text-white shadow-[0_0_12px_rgba(232,33,39,0.45)]"
                        : "bg-white text-slate-900 shadow-sm ring-1 ring-slate-200"
                      : teslaMode
                        ? "text-zinc-500 hover:text-zinc-300"
                        : "text-slate-400 hover:text-slate-600"
                  }`}
                >
                  {s}
                </button>
              ))}
            </div>

            <h2
              className={`text-sm font-black uppercase tracking-tighter italic border-l pl-6 ml-2 hidden xl:block transition-all duration-500 ${
                teslaMode
                  ? "text-white border-zinc-800"
                  : "text-slate-900 border-slate-100"
              }`}
            >
              {activeTab === "home" && "ESPACE HSE - PILOTAGE DE DIRECTION"}
              {activeTab === "monthly-reports" && "Présentations"}
              {activeTab === "meeting" && "Dialogues de sécurité"}
              {activeTab === "audit" && "HSE Audits"}
              {(activeTab === "field-hub" ||
                ["anomaly", "event", "capa", "vgp", "warnings"].includes(
                  activeTab,
                )) &&
                "Registre Terrain"}
              {activeTab === "workforce" && "Effectifs"}
              {activeTab === "settings" && "Paramètres"}
              {activeTab === "ai-hub" && "HSE Expert IA"}
              {activeTab === "laws" && "Référentiel Légal"}
              {activeTab === "safety-culture" && "Safety Academy"}
            </h2>
          </div>

          <div className="flex items-center gap-4">
            {/* Night Mode Switcher */}
            <button
              id="night-mode-toggle"
              onClick={() => {
                const newVal = !teslaMode;
                setTeslaMode(newVal);
                localStorage.setItem("teslaMode", String(newVal));
              }}
              className={`relative overflow-hidden flex items-center gap-2.5 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.15em] transition-all duration-500 border cursor-pointer ${
                teslaMode
                  ? "bg-zinc-900 text-amber-500 border-zinc-800 shadow-[0_0_15px_rgba(245,158,11,0.15)] hover:text-white hover:border-[#e82127]/40 scale-[1.02]"
                  : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-sm hover:scale-[1.02]"
              }`}
            >
              {teslaMode ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-amber-500 animate-[pulse_2s_infinite]" />
                  <span className="font-tech text-amber-500">MODE NUIT 🌙</span>
                </>
              ) : (
                <>
                  <Sun className="w-3.5 h-3.5 text-amber-500 animate-[spin_8s_linear_infinite]" />
                  <span className="font-tech text-slate-700">MODE JOUR ☀️</span>
                </>
              )}
            </button>

            <button
              onClick={() => setShowNotifications(true)}
              className={`relative p-3 transition-all border rounded-2xl cursor-pointer ${
                teslaMode
                  ? "bg-zinc-900/60 text-zinc-400 hover:text-white border-zinc-800"
                  : "bg-slate-50 text-slate-400 hover:text-slate-900 border-slate-100"
              }`}
            >
              <Bell className="w-5 h-5" />
              {pendingDeletionsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white rounded-full text-[9px] font-black flex items-center justify-center animate-pulse border-2 border-white">
                  {pendingDeletionsCount}
                </span>
              )}
            </button>

            <button
              onClick={handleSync}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm ${
                unsynced > 0
                  ? "bg-mines text-white shadow-mines/20"
                  : teslaMode
                    ? "bg-emerald-950/20 text-emerald-400 border border-emerald-900/30"
                    : "bg-emerald-50 text-emerald-600 border border-emerald-100"
              }`}
            >
              <RefreshCcw
                className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`}
              />
              {unsynced > 0 ? `${unsynced} SYNC` : "SYNC OK"}
            </button>

            <div
              onClick={() => setActiveTab("settings")}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-white font-black text-sm shadow-xl cursor-pointer hover:scale-105 active:scale-95 transition-all italic border border-white/10"
            >
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

        <section className="flex-1 p-8 overflow-y-auto relative custom-scrollbar">
          {/* Quick Action FAB */}
          <div className="fixed bottom-10 right-10 z-[100] flex flex-col items-end gap-3 translate-x-4 md:translate-x-0">
            <AnimatePresence>
              {isActionMenuOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.9 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.9 }}
                  className="mb-2 space-y-3 flex flex-col items-end"
                >
                  <button
                    onClick={() => {
                      setActiveTab("anomaly");
                      setIsActionMenuOpen(false);
                    }}
                    className="bg-white text-slate-900 px-6 py-4 rounded-3xl shadow-2xl border border-slate-100 flex items-center gap-3 hover:bg-slate-50 transition-all group shrink-0 whitespace-nowrap"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      Chasser une Anomalie
                    </span>
                    <Search className="w-5 h-5 text-amber-500 group-hover:scale-110 transition-transform" />
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("event");
                      setIsActionMenuOpen(false);
                    }}
                    className="bg-white text-slate-900 px-6 py-4 rounded-3xl shadow-2xl border border-slate-100 flex items-center gap-3 hover:bg-slate-50 transition-all group shrink-0 whitespace-nowrap"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      Signaler Flash Accident
                    </span>
                    <TriangleAlert className="w-5 h-5 text-red-500 group-hover:scale-110 transition-transform" />
                  </button>
                  <button
                    onClick={() => {
                      setActiveTab("meeting");
                      setIsActionMenuOpen(false);
                    }}
                    className="bg-white text-slate-900 px-6 py-4 rounded-3xl shadow-2xl border border-slate-100 flex items-center gap-3 hover:bg-slate-50 transition-all group shrink-0 whitespace-nowrap"
                  >
                    <span className="text-[10px] font-black uppercase tracking-widest">
                      Nouveau Dialogue Sécurité
                    </span>
                    <BookOpen className="w-5 h-5 text-emerald-500 group-hover:scale-110 transition-transform" />
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
            <button
              onClick={() => setIsActionMenuOpen(!isActionMenuOpen)}
              className={`w-18 h-18 rounded-[2.5rem] flex items-center justify-center shadow-2xl transition-all active:scale-90 ${
                isActionMenuOpen
                  ? "bg-slate-900 text-white rotate-45"
                  : "bg-hydro text-slate-900 ring-4 ring-hydro/20"
              }`}
            >
              <Plus className="w-10 h-10" />
            </button>
          </div>
          {showSuccess && (
            <motion.div
              initial={{ opacity: 0, y: -20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mb-8 bg-emerald-500 text-white px-6 py-4 rounded-2xl shadow-xl flex items-center gap-3"
            >
              <CheckCircle className="w-5 h-5" />
              <p className="text-xs font-black uppercase tracking-widest">
                Opération transmise avec succès
              </p>
            </motion.div>
          )}

          <AnimatePresence mode="wait">
            {activeTab === "home" && (
              <PilotageDashboard teslaMode={teslaMode} />
            )}
            {activeTab === "field-hub" && (
              <FieldRecordsHub
                currentTab={activeTab === "field-hub" ? "anomaly" : activeTab}
                onTabChange={setActiveTab}
                renderModule={(tab) => {
                  if (tab === "anomaly") return <AnomalyModule />;
                  if (tab === "event") return <EvenementModule />;
                  if (tab === "capa") return <CAPAModule />;
                  if (tab === "vgp") return <VGPModule />;
                  if (tab === "warnings") return <AvertissementModule />;
                  return null;
                }}
              />
            )}
            {/* Fallback for deep linking if tab was set directly */}
            {["anomaly", "event", "capa", "vgp", "warnings"].includes(
              activeTab,
            ) && (
              <FieldRecordsHub
                currentTab={activeTab}
                onTabChange={setActiveTab}
                renderModule={(tab) => {
                  if (tab === "anomaly") return <AnomalyModule />;
                  if (tab === "event") return <EvenementModule />;
                  if (tab === "capa") return <CAPAModule />;
                  if (tab === "vgp") return <VGPModule />;
                  if (tab === "warnings") return <AvertissementModule />;
                  return null;
                }}
              />
            )}
            {activeTab === "meeting" && <SensibilisationModule />}
            {activeTab === "audit" && (
              <AuditModule user={user} setUser={setUser} />
            )}
            {activeTab === "monthly-reports" && (
              <MonthlyReportsModule />
            )}
            {activeTab === "workforce" && <WorkforceModule />}
            {activeTab === "score-securite" && <ScoreSecuriteModule />}
            {activeTab === "settings" && (
              <SettingsModule
                user={user}
                setUser={(u) => {
                  db.setCurrentUser(u);
                  setUser(u);
                }}
                onSuccess={triggerSuccess}
              />
            )}
            {activeTab === "ai-hub" && <HSEExpertHub teslaMode={teslaMode} />}
            {activeTab === "laws" && <LawModule />}
            {activeTab === "safety-culture" && <SafetyCultureModule />}

          </AnimatePresence>
        </section>
      </main>

      {/* Centre de Notifications HSE Modal */}
      <AnimatePresence>
        {showNotifications && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[120] bg-black/60 backdrop-blur-[2px] flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className={`w-full max-w-2xl rounded-[2.5rem] shadow-2xl border overflow-hidden ${
                teslaMode
                  ? "bg-zinc-950 border-zinc-800 text-zinc-100"
                  : "bg-white border-slate-100 text-slate-800"
              }`}
            >
              {/* Header */}
              <div
                className={`p-6 border-b flex items-center justify-between ${
                  teslaMode
                    ? "bg-zinc-900/50 border-zinc-900"
                    : "bg-slate-50 border-slate-100"
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-red-500 text-white rounded-2xl shadow-lg animate-pulse">
                    <Bell className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black uppercase tracking-tight font-sans">
                      Notifications HSE
                    </h3>
                    <p
                      className={`text-[10px] font-bold uppercase tracking-wider ${teslaMode ? "text-zinc-400" : "text-slate-400"}`}
                    >
                      {user.role === "ADMIN_HSE"
                        ? "Yahya Ouzrirou - Directeur HSE (Admin)"
                        : `${user.name} - ${user.role}`}
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowNotifications(false)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center font-black text-sm transition-all cursor-pointer ${
                    teslaMode
                      ? "bg-zinc-900 hover:bg-zinc-800 text-zinc-400"
                      : "bg-slate-100 hover:bg-slate-200 text-slate-400"
                  }`}
                >
                  ✕
                </button>
              </div>

              {/* Body Content */}
              <div className="p-6 md:p-8 space-y-4 max-h-[60vh] overflow-y-auto">
                {user.role !== "ADMIN_HSE" ? (
                  <div className="text-center py-10 space-y-4 border border-dashed rounded-[2rem] p-6 border-slate-200">
                    <ShieldCheck className="w-16 h-16 text-emerald-500 mx-auto" />
                    <div>
                      <h4 className="text-base font-black uppercase text-slate-800">
                        Validation Requise
                      </h4>
                      <p className="text-[12px] text-slate-500 mt-2 max-w-md mx-auto">
                        Seul le Directeur HSE (**Yahya Ouzrirou**) a les accès
                        requis pour exécuter la suppression définitive des
                        fiches de visite de terrain.
                      </p>
                      {pendingDeletions.length > 0 ? (
                        <div className="mt-4 p-3 bg-amber-50 text-amber-800 rounded-2xl text-[10px] inline-block font-semibold">
                          Actuellement {pendingDeletions.length} demande(s) de
                          suppression de visite de terrain transmise(s) pour
                          validation.
                        </div>
                      ) : (
                        <p className="text-[10px] text-slate-400 uppercase tracking-wider font-bold mt-2">
                          Aucune demande en cours de votre part
                        </p>
                      )}
                    </div>
                  </div>
                ) : (
                  <>
                    <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                      Demandes de suppression de Visites de Terrain (
                      {pendingDeletions.length})
                    </h4>

                    {pendingDeletions.length === 0 ? (
                      <div className="text-center py-12 space-y-4">
                        <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto" />
                        <div>
                          <h5 className="text-[13px] font-black uppercase">
                            Prêt pour audit !
                          </h5>
                          <p
                            className={`text-xs ${teslaMode ? "text-zinc-500" : "text-slate-400"} mt-1`}
                          >
                            Aucune demande de suppression en attente de
                            validation.
                          </p>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        {pendingDeletions.map((audit) => (
                          <div
                            key={audit.id}
                            className={`p-4 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                              teslaMode
                                ? "bg-zinc-900 border-zinc-800"
                                : "bg-slate-50 border-slate-100"
                            }`}
                          >
                            <div className="space-y-1">
                              <div className="flex items-center gap-2">
                                <span className="text-[8px] font-black bg-red-100 text-red-600 px-2 py-0.5 rounded-md uppercase">
                                  {audit.site}
                                </span>
                                {audit.secteur && (
                                  <span className="text-[8px] font-black bg-slate-200 text-slate-700 px-2 py-0.5 rounded-md uppercase">
                                    {audit.secteur}
                                  </span>
                                )}
                              </div>
                              <h5 className="text-[11px] font-black text-slate-900">
                                SMI Visite - Chantier {audit.chantier || "N/A"}
                              </h5>
                              <p className="text-[10px] text-slate-500">
                                Créé par: **{audit.auditeur}** (
                                {new Date(audit.date).toLocaleDateString()})
                              </p>
                              <p className="text-[10px] text-amber-700 font-bold bg-amber-50 px-2 py-1 rounded-xl inline-block mt-1">
                                Demandeur suppression: **
                                {audit.deleteRequestedBy || "Animateur"}**
                              </p>
                            </div>

                            <div className="flex gap-2 shrink-0 self-end md:self-center">
                              <button
                                onClick={async () => {
                                  if (
                                    confirm(
                                      "Voulez-vous rejeter et conserver cette visite de terrain ?",
                                    )
                                  ) {
                                    await db.updateAudit(audit.id, {
                                      deleteRequested: false,
                                    });
                                    triggerSuccess(
                                      "Demande de suppression rejetée.",
                                    );
                                  }
                                }}
                                className={`px-4 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl border transition-all cursor-pointer ${
                                  teslaMode
                                    ? "bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-300"
                                    : "bg-white hover:bg-slate-100 border-slate-200 text-slate-600"
                                }`}
                              >
                                Conserver (Refuser)
                              </button>
                              <button
                                onClick={async () => {
                                  if (
                                    confirm(
                                      "Voulez-vous valider la suppression ? Cette visite sera envoyée vers la Corbeille HSE.",
                                    )
                                  ) {
                                    await db.deleteAudit(audit.id, user.name);
                                    triggerSuccess(
                                      "Visite déplacée vers la Corbeille HSE.",
                                    );
                                  }
                                }}
                                className="px-4 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl bg-red-650 hover:bg-red-700 text-white transition-all cursor-pointer animate-pulse"
                              >
                                Valider
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function SidebarNavItem({
  active,
  icon,
  label,
  onClick,
  iconColor = "text-slate-400",
  teslaMode = false,
}: {
  active: boolean;
  icon: any;
  label: string;
  onClick: () => void;
  iconColor?: string;
  teslaMode?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      className={`sidebar-item ${
        active
          ? teslaMode
            ? "bg-zinc-900 border-[#e82127] text-white shadow-[inset_0_0_12px_rgba(232,33,39,0.1)]"
            : "sidebar-item-active"
          : teslaMode
            ? "hover:bg-zinc-900/60 text-white/60 hover:text-white border-transparent"
            : "hover:bg-white/10 text-white/80 hover:text-white border-transparent"
      }`}
    >
      <div
        className={`shrink-0 p-1.5 rounded-lg transition-colors ${
          active
            ? teslaMode
              ? "bg-[#e82127]/10"
              : "bg-white/30"
            : teslaMode
              ? "bg-zinc-900/40"
              : "bg-white/10"
        }`}
      >
        {cloneElement(icon as React.ReactElement, {
          className: `w-3.5 h-3.5 ${
            active
              ? teslaMode
                ? "text-[#e82127]"
                : "text-white"
              : teslaMode
                ? "text-zinc-500"
                : "text-white/60 group-hover:text-white"
          }`,
        })}
      </div>
      <span className="truncate">{label}</span>
    </div>
  );
}

// --- NEW MODULES ---

function CAPAModule() {
  const [actions, setActions] = useState(db.getPlanActions());
  const [filter, setFilter] = useState<"TOUS" | "A FAIRE" | "EN COURS" | "TERMINE">("TOUS");
  const [siteFilter, setSiteFilter] = useState<string>("TOUS");
  const [sourceFilter, setSourceFilter] = useState<string>("TOUS");
  const [searchQuery, setSearchQuery] = useState("");

  const refresh = () => setActions(db.getPlanActions());

  const rotateStatus = (id: string, current: string) => {
    let next: "A FAIRE" | "EN COURS" | "TERMINE" = "A FAIRE";
    if (current === "A FAIRE") next = "EN COURS";
    else if (current === "EN COURS") next = "TERMINE";
    else next = "A FAIRE";

    db.updatePlanAction(id, { statut: next });
    refresh();
  };

  const todayStr = new Date().toISOString().slice(0, 10);

  // Stats on total actions database
  const total = actions.length;
  const termine = actions.filter((a) => a.statut === "TERMINE").length;
  const enCours = actions.filter((a) => a.statut === "EN COURS").length;
  const aFaire = actions.filter((a) => a.statut === "A FAIRE").length;
  const overdue = actions.filter(
    (a) => a.statut !== "TERMINE" && a.delai && a.delai < todayStr
  ).length;
  const rate = total > 0 ? Math.round((termine / total) * 100) : 100;

  // Filter actions safely
  const filtered = actions.filter((a) => {
    const matchStatus = filter === "TOUS" || a.statut === filter;
    const matchSite = siteFilter === "TOUS" || a.site === siteFilter;
    const matchSource =
      sourceFilter === "TOUS" ||
      (sourceFilter === "INCIDENT" && a.originType === "INCIDENT") ||
      (sourceFilter === "ANOMALIE" && a.originType === "ANOMALIE") ||
      (sourceFilter === "AVERTISSEMENT" && a.originType === "AVERTISSEMENT");

    const matchSearch =
      searchQuery === "" ||
      a.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.responsable.toLowerCase().includes(searchQuery.toLowerCase());

    return matchStatus && matchSite && matchSource && matchSearch;
  });

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      {/* En-tête */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
            Plan d'Actions CAPA
          </h2>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
            Corrective and Preventive Actions Portal
          </p>
        </div>
        <div className="w-14 h-14 bg-slate-900 border border-slate-800 text-white rounded-3xl flex items-center justify-center font-black shadow-xl">
          {filtered.length}
        </div>
      </div>

      {/* Guide de Traçabilité des actions */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-hydro/10 rounded-xl">
            <BookOpen className="text-hydro w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">
            Traçabilité & Origine des Actions
          </h3>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed">
          Le plan d'actions centralisé (CAPA) d'HydroMines extrait automatiquement ses données en temps réel depuis les différents modules HSE du Registre Terrain :
        </p>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2">
          <div className="p-4 bg-red-50/50 rounded-2xl border border-red-100/50">
            <span className="text-[8px] font-black uppercase text-red-600 tracking-widest block mb-1">🚨 Flash Accidents</span>
            <p className="text-[10px] text-gray-600 leading-normal">Actions consignées immédiatement après un dysfonctionnement matériel ou incident humain.</p>
          </div>
          <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
            <span className="text-[8px] font-black uppercase text-blue-600 tracking-widest block mb-1">🔍 Anomalies Mine</span>
            <p className="text-[10px] text-gray-600 leading-normal">Chasses aux anomalies et observations directes à éliminer avant répercussion sécuritaire.</p>
          </div>
          <div className="p-4 bg-orange-50/50 rounded-2xl border border-orange-100/50">
            <span className="text-[8px] font-black uppercase text-orange-600 tracking-widest block mb-1">⚠️ Rappels à l'ordre</span>
            <p className="text-[10px] text-gray-600 leading-normal">Suivi disciplinaire et avertissements suite à des comportements à risques constatés.</p>
          </div>
        </div>
      </div>

      {/* Tableau de bord - Indicateurs Clés de Performance (Statistiques) */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3">
        <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Total Actions</span>
          <div className="flex items-baseline gap-2 pt-2">
            <span className="text-2xl font-black text-slate-900 leading-none">{total}</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] font-black text-orange-600 uppercase tracking-widest">A Faire</span>
          <div className="flex items-baseline gap-2 pt-2">
            <span className="text-2xl font-black text-orange-600 leading-none">{aFaire}</span>
            <span className="text-[10px] font-semibold text-gray-400">({total > 0 ? Math.round((aFaire / total) * 100) : 0}%)</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] font-black text-amber-600 uppercase tracking-widest">En cours</span>
          <div className="flex items-baseline gap-2 pt-2">
            <span className="text-2xl font-black text-amber-600 leading-none">{enCours}</span>
            <span className="text-[10px] font-semibold text-gray-400">({total > 0 ? Math.round((enCours / total) * 100) : 0}%)</span>
          </div>
        </div>

        <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between">
          <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">Résolues</span>
          <div className="flex items-baseline gap-2 pt-2">
            <span className="text-2xl font-black text-emerald-600 leading-none">{termine}</span>
            <span className="text-[10px] font-semibold text-gray-400">({rate}%)</span>
          </div>
        </div>

        <div className="col-span-2 lg:col-span-1 bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex flex-col justify-between relative overflow-hidden">
          <span className="text-[9px] font-black text-rose-600 uppercase tracking-widest">En Retard</span>
          <div className="flex items-baseline gap-1 pt-2">
            <span className="text-2xl font-black text-rose-600 leading-none">{overdue}</span>
            {overdue > 0 && (
              <span className="w-2.5 h-2.5 bg-rose-500 rounded-full animate-ping inline-block" />
            )}
          </div>
        </div>
      </div>

      {/* Barre de Progression de Résolution Globale */}
      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-2">
        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider">
          <span className="text-slate-500 flex items-center gap-1.5">Taux de Résolution CAPA</span>
          <span className="text-emerald-500 font-black">{rate}%</span>
        </div>
        <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${rate}%` }}
            transition={{ duration: 1 }}
            className="h-full bg-emerald-500 rounded-full"
          />
        </div>
      </div>

      {/* Section des Filtres Multi-critères */}
      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        {/* Barre de Recherche */}
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            placeholder="RECHERCHER UNE ACTION OU RESPONSABLE..."
            className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        {/* Filtres par Onglet Statut */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
          <span className="text-[8px] font-black uppercase tracking-wider text-gray-400 shrink-0">Statut:</span>
          {["TOUS", "A FAIRE", "EN COURS", "TERMINE"].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f as any)}
              className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all shrink-0 ${filter === f ? "bg-slate-900 text-white shadow" : "bg-slate-50 text-slate-400 hover:bg-slate-100"}`}
            >
              {f === "TERMINE" ? "TERMINE / RESOLU" : f}
            </button>
          ))}
        </div>

        {/* Filtres de Niveau Site & Source */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
          {/* Site */}
          <div className="space-y-1">
            <label className="text-[8px] font-black uppercase text-gray-400 block ml-1">Filtrer par Site</label>
            <select
              value={siteFilter}
              onChange={(e) => setSiteFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-bold text-gray-700"
            >
              <option value="TOUS">-- TOUS LES SITES --</option>
              {SITES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          {/* Source */}
          <div className="space-y-1">
            <label className="text-[8px] font-black uppercase text-gray-400 block ml-1">Filtrer par Origine / Source</label>
            <select
              value={sourceFilter}
              onChange={(e) => setSourceFilter(e.target.value)}
              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-bold text-gray-700"
            >
              <option value="TOUS">-- TOUTES LES SOURCES --</option>
              <option value="INCIDENT">INCIDENTS & FLASH ACCIDENTS</option>
              <option value="ANOMALIE">ANOMALIES CONSTATÉES</option>
              <option value="AVERTISSEMENT">RAPPELS À L'ORDRE</option>
            </select>
          </div>
        </div>
      </div>

      {/* Liste des Actions */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2.5rem] border border-gray-100 border-dashed">
            <ClipboardCheck className="w-12 h-12 text-gray-200 mx-auto mb-4" />
            <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
              Aucune action ne correspond à ces critères
            </p>
          </div>
        ) : (
          filtered.map((a) => {
            const isExceeded = a.statut !== "TERMINE" && a.delai && a.delai < todayStr;
            return (
              <motion.div
                key={a.id}
                layout
                className={`bg-white p-6 rounded-[2.5rem] shadow-sm border relative overflow-hidden group transition-all duration-300 ${isExceeded ? "border-rose-200 bg-rose-50/10 shadow-rose-100/50" : "border-gray-100"}`}
              >
                {/* Filigrane d'Avertissement si En Retard */}
                {isExceeded && (
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                    <AlertTriangle className="w-24 h-24 text-rose-600" />
                  </div>
                )}

                <div className="flex justify-between items-start mb-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <span
                        className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ${
                          a.originType === "INCIDENT"
                            ? "bg-red-50 text-red-600 border border-red-100"
                            : a.originType === "ANOMALIE"
                              ? "bg-blue-50 text-blue-600 border border-blue-100"
                              : "bg-orange-50 text-orange-600 border border-orange-100"
                        }`}
                      >
                        {a.originType === "INCIDENT" ? "FLASH ACCIDENT" : a.originType} • {a.site}
                      </span>

                      {isExceeded && (
                        <span className="text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest bg-rose-500 text-white animate-pulse">
                          ⚠️ EN retard / Échéance dépassée
                        </span>
                      )}
                    </div>

                    <h4 className="text-sm font-black text-gray-800 leading-tight pt-1">
                      {a.description}
                    </h4>
                  </div>

                  {/* Bouton de Changement Rapide d'État */}
                  <button
                    onClick={() => rotateStatus(a.id, a.statut)}
                    className={`p-3 rounded-xl transition-all shadow-sm ${
                      a.statut === "TERMINE"
                        ? "bg-emerald-500 text-white hover:bg-emerald-600"
                        : a.statut === "EN COURS"
                          ? "bg-amber-500 text-white animate-pulse hover:bg-amber-600"
                          : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                    }`}
                    title="Cliquer pour faire pivoter le statut de l'action"
                  >
                    {a.statut === "TERMINE" ? (
                      <CheckCircle className="w-5 h-5" />
                    ) : a.statut === "EN COURS" ? (
                      <Activity className="w-5 h-5" />
                    ) : (
                      <Clock className="w-5 h-5" />
                    )}
                  </button>
                </div>

                {/* Détails complémentaires */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-50 flex-wrap gap-3">
                  <div className="flex gap-6">
                    <div className="flex flex-col">
                      <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">
                        Responsable
                      </span>
                      <span className="text-[10px] font-bold text-gray-700">
                        {a.responsable}
                      </span>
                    </div>
                    <div className="flex flex-col">
                      <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">
                        Échéance fixée
                      </span>
                      <span className={`text-[10px] font-black ${isExceeded ? "text-rose-600 font-black" : "text-slate-700"}`}>
                        {a.delai || "Non planifiée"}
                      </span>
                    </div>
                  </div>

                  <div className="text-right flex items-center gap-2">
                    <span className="text-[8px] font-black text-gray-400 uppercase tracking-widest">Source:</span>
                    <span
                      className={`text-[8px] font-black uppercase px-2.5 py-1 rounded-lg ${
                        a.statut === "TERMINE"
                          ? "text-emerald-500 bg-emerald-50/50 border border-emerald-100"
                          : a.statut === "EN COURS"
                            ? "text-amber-500 bg-amber-50/50 border border-amber-100"
                            : "text-gray-400 bg-gray-50 border border-gray-100"
                      }`}
                    >
                      {a.statut === "TERMINE" ? "Résolu / Terminé" : a.statut}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>
    </div>
  );
}

function AuditModule({
  user,
  setUser,
}: {
  user: UserProfile;
  setUser?: (u: UserProfile) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState<Audit | null>(null);
  const [auditToEdit, setAuditToEdit] = useState<Audit | null>(null);
  const [audits, setAudits] = useState(db.getAudits());
  const [filterSite, setFilterSite] = useState<string>("TOUS");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [subTab, setSubTab] = useState<"active" | "trash">("active");
  const [confirmDeleteAudit, setConfirmDeleteAudit] = useState<Audit | null>(
    null,
  );
  const [confirmRestoreAudit, setConfirmRestoreAudit] = useState<Audit | null>(
    null,
  );
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    description?: string;
    type: "success" | "info" | "error";
  }>({ show: false, message: "", type: "success" });

  const refresh = () => setAudits(db.getAudits());

  useEffect(() => {
    db.onChange(refresh);
  }, []);

  // Set timeout to close notification
  useEffect(() => {
    if (notification.show) {
      const t = setTimeout(() => {
        setNotification((prev) => ({ ...prev, show: false }));
      }, 7000);
      return () => clearTimeout(t);
    }
  }, [notification.show]);

  const executeDeleteAudit = async (a: Audit) => {
    const userRole = user.role;
    const userName = user.name;

    if (userRole === "ADMIN_HSE") {
      try {
        await db.deleteAudit(a.id, userName);
        setNotification({
          show: true,
          message: "Rapport supprimé avec succès (Transféré) !",
          description: `Le rapport du chantier "${a.chantier || "N/A"}" a été déplacé vers le Journal de suppressions (Corbeille HSE).`,
          type: "success",
        });
      } catch (error) {
        console.error(
          "Local recovery used for delete (Firebase out of sync):",
          error,
        );
        setNotification({
          show: true,
          message: "Suppression Archivée (Mode local)",
          description: `Le rapport du chantier "${a.chantier || "N/A"}" a été déplacé vers le Journal de suppressions localement.`,
          type: "info",
        });
      } finally {
        refresh();
        setConfirmDeleteAudit(null);
      }
    } else {
      try {
        await db.updateAudit(a.id, {
          deleteRequested: true,
          deleteRequestedBy: userName,
          deleteRequestedAt: new Date().toISOString(),
        });
        setNotification({
          show: true,
          message: "Demande de suppression enregistrée !",
          description: `Votre demande pour le chantier "${a.chantier || "N/A"}" a été transmise au Directeur HSE (Yahya Ouzrirou) pour validation.`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        setNotification({
          show: true,
          message: "Demande sauvegardée localement (Hors-ligne)",
          description: `La demande de suppression pour le chantier "${a.chantier || "N/A"}" a été enregistrée localement en cache.`,
          type: "info",
        });
      } finally {
        refresh();
        setConfirmDeleteAudit(null);
      }
    }
  };

  const executeRestoreAudit = async (a: Audit) => {
    try {
      await db.restoreAudit(a.id);
      setNotification({
        show: true,
        message: "Rapport d'audit restauré avec succès !",
        description: `Le rapport du chantier "${a.chantier || "N/A"}" a été réintégré dans la liste des visites de terrain actives.`,
        type: "success",
      });
    } catch (error) {
      console.error("Local restore used (Firebase out of sync):", error);
      setNotification({
        show: true,
        message: "Restauré localement",
        description: `Le rapport de visite "${a.chantier || "N/A"}" a été réintégré localement dans vos rapports actifs.`,
        type: "info",
      });
    } finally {
      refresh();
      setConfirmRestoreAudit(null);
    }
  };

  const activeAudits = audits.filter((a) => !a.deleted);
  const deletedAudits = audits.filter((a) => a.deleted);

  const auditsToFilter = subTab === "active" ? activeAudits : deletedAudits;

  const filteredAudits = auditsToFilter
    .filter((a) => filterSite === "TOUS" || a.site === filterSite)
    .filter((a) => {
      const query = searchQuery.toLowerCase();
      return (
        a.auditeur.toLowerCase().includes(query) ||
        (a.secteur || "").toLowerCase().includes(query) ||
        (a.chantier || "").toLowerCase().includes(query) ||
        (a.objetVisite || "").toLowerCase().includes(query)
      );
    });

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
            Visite de terrains
          </h2>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Rapports des inspections de chantier et sécurité fond
            </p>
            {user.role !== "ADMIN_HSE" && (
              <button
                onClick={() => {
                  if (setUser) {
                    const updated = {
                      ...user,
                      name: "Yahya Ouzrirou",
                      role: "ADMIN_HSE" as const,
                      site: "TOUS" as const,
                    };
                    db.setCurrentUser(updated);
                    setUser(updated);
                    setNotification({
                      show: true,
                      message: "MODE DIRECTEUR HSE ACTIVÉ !",
                      description:
                        "Bienvenue Yahya Ouzrirou. Vous disposez désormais de tous les accès d'Administration HSE, de validation et de la Corbeille.",
                      type: "success",
                    });
                  }
                }}
                className="text-[8px] bg-amber-500/15 hover:bg-amber-500/25 text-amber-700 px-2 py-0.5 rounded-md font-black uppercase transition-all cursor-pointer"
                title="Cliquer pour basculer en mode Directeur HSE (Yahya Ouzrirou)"
              >
                🔑 Activer Mode Admin (Yahya)
              </button>
            )}
          </div>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="w-14 h-14 bg-hydro text-white rounded-3xl flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-8 h-8 font-black" />
        </button>
      </div>

      <AnimatePresence>
        {notification.show && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`p-5 rounded-[2rem] border flex items-start gap-4 shadow-xl ${
              notification.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                : notification.type === "error"
                  ? "bg-rose-50 border-rose-200 text-rose-950"
                  : "bg-amber-50 border-amber-200 text-amber-950"
            }`}
          >
            <div className="p-2.5 bg-white rounded-2xl shadow-sm shrink-0 mt-0.5">
              {notification.type === "success" ? (
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              ) : notification.type === "error" ? (
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              ) : (
                <Bell className="w-5 h-5 text-amber-600" />
              )}
            </div>
            <div className="flex-1 space-y-1 text-left">
              <h4 className="text-xs font-black uppercase tracking-tight">
                {notification.message}
              </h4>
              {notification.description && (
                <p className="text-[11px] opacity-90 font-medium leading-relaxed leading-tight text-slate-600">
                  {notification.description}
                </p>
              )}
              {subTab !== "trash" && notification.type === "success" && (
                <button
                  onClick={() => setSubTab("trash")}
                  className="text-[10px] text-emerald-700 font-extrabold underline cursor-pointer hover:text-emerald-800 uppercase block mt-1"
                >
                  Ouvrir le Journal des suppressions →
                </button>
              )}
            </div>
            <button
              onClick={() =>
                setNotification({ show: false, message: "", type: "success" })
              }
              className="text-xs font-black opacity-50 hover:opacity-100 p-1 cursor-pointer"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-center gap-2 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            Visites Réalisées
          </span>
          <span className="text-3xl font-black text-slate-900 tracking-tighter font-tech">
            {activeAudits.length}
          </span>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-center gap-2 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            Taux de Conformité
          </span>
          <span className="text-3xl font-black text-emerald-600 tracking-tighter font-tech">
            {activeAudits.length > 0
              ? Math.round(
                  activeAudits.reduce((acc, curr) => acc + curr.score, 0) /
                    activeAudits.length,
                )
              : 0}
            %
          </span>
        </div>
      </div>

      <div className="flex bg-white p-1.5 rounded-[2rem] border border-slate-100 shadow-sm gap-1.5 matches-tab flex-wrap md:flex-nowrap">
        <button
          onClick={() => setSubTab("active")}
          className={`flex-1 py-3 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer ${
            subTab === "active"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-400 hover:text-slate-800 hover:bg-slate-100"
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Rapports Actifs ({activeAudits.length})</span>
        </button>
        <button
          onClick={() => setSubTab("trash")}
          className={`flex-1 py-3 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer ${
            subTab === "trash"
              ? "bg-rose-600 text-white shadow-md"
              : "text-slate-400 hover:text-slate-800 hover:bg-slate-100"
          }`}
        >
          <Trash2 className="w-4 h-4" />
          <span>Journal des suppressions ({deletedAudits.length})</span>
        </button>
      </div>

      {subTab === "trash" && (
        <div className="p-5 bg-rose-50/70 border border-rose-100 rounded-[2rem] text-rose-950 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="p-3 bg-white rounded-2xl shadow-xs text-rose-600 shrink-0 self-start">
            <RotateCcw
              className="w-6 h-6 shrink-0 animate-spin text-rose-600"
              style={{ animationDuration: "4s" }}
            />
          </div>
          <div className="space-y-1 text-left">
            <h4 className="text-[11px] font-black uppercase tracking-widest text-rose-800 flex items-center gap-2">
              <span>🗑️ Journal des Suppressions ({deletedAudits.length})</span>
            </h4>
            <p className="text-[10px] text-rose-700/90 font-medium leading-relaxed uppercase tracking-wide">
              Les rapports d'inspections de terrain et sécurité fond supprimés
              ou archivés sont historisés dans cet espace sécurisé.
            </p>
            <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
              {user.role === "ADMIN_HSE" ? (
                <span>
                  En tant que Directeur / Administrateur HSE, vous disposez de
                  l'accès exclusif pour{" "}
                  <strong>Restaurer le rapport d'audit</strong> en un clic pour
                  le remettre en service actif.
                </span>
              ) : (
                <span>
                  Cet historique contient les rapports archivés. Seul le
                  Directeur HSE (Yahya Ouzrirou) est habilité à restaurer un
                  rapport supprimé en production.
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilterSite("TOUS")}
            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              filterSite === "TOUS"
                ? "bg-slate-900 text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            TOUS SITES
          </button>
          {SITES.map((s) => (
            <button
              key={s}
              onClick={() => setFilterSite(s)}
              className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                filterSite === s
                  ? "bg-hydro text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {s}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher par Animateur, Secteur, Chantier..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-5 py-3 text-xs bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-hydro/30 transition-all text-slate-800"
          />
        </div>
      </div>

      <div className="space-y-4">
        {filteredAudits.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2.5rem] border border-gray-100 border-dashed">
            {subTab === "trash" ? (
              <>
                <Trash2 className="w-12 h-12 text-rose-200 mx-auto mb-4" />
                <p className="text-[10px] font-black text-rose-300 uppercase tracking-widest">
                  La corbeille HSE est vide
                </p>
              </>
            ) : (
              <>
                <ShieldCheck className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">
                  Aucun rapport d'audit correspondant
                </p>
              </>
            )}
          </div>
        ) : (
          filteredAudits
            .sort((a, b) =>
              subTab === "trash"
                ? (b.deletedAt || "").localeCompare(a.deletedAt || "")
                : b.date.localeCompare(a.date),
            )
            .map((a) => (
              <motion.div
                key={a.id}
                layout
                className={`p-6 bg-white border ${subTab === "trash" ? "border-rose-200 bg-rose-50/5" : a.deleteRequested ? "border-amber-300 bg-amber-50/10" : "border-gray-100"} rounded-[2.5rem] shadow-sm relative overflow-hidden group hover:border-slate-200 transition-all`}
              >
                {subTab === "trash" && (
                  <div className="mb-6 bg-rose-50 border border-rose-100 text-rose-800 rounded-3xl px-5 py-3 text-[10px] font-bold flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="uppercase font-black text-rose-800">
                        RAPPORT D'AUDIT SUPPRIMÉ (Archivé)
                      </span>
                    </div>
                    <div className="text-[9px] text-rose-600 font-semibold uppercase tracking-wider">
                      Supprimé par :{" "}
                      <strong className="font-extrabold">
                        {a.deletedBy || "Yahya Ouzrirou"}
                      </strong>{" "}
                      • Le{" "}
                      {a.deletedAt
                        ? new Date(a.deletedAt).toLocaleDateString("fr-FR") +
                          " à " +
                          new Date(a.deletedAt).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Date Inconnue"}
                    </div>
                  </div>
                )}

                {!a.deleted && a.deleteRequested && (
                  <div className="mb-4 bg-amber-100 border border-amber-200 text-amber-800 rounded-2xl px-4 py-2.5 text-[10px] font-bold flex items-center gap-1.5 animate-pulse">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>
                      DEMANDE DE SUPPRESSION EN ATTENTE (Par:{" "}
                      {a.deleteRequestedBy || "Animateur"})
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <span className="text-[8px] font-black bg-hydro/10 text-hydro px-3 py-1 rounded-full uppercase tracking-widest">
                      {a.site}
                    </span>
                    {a.secteur && (
                      <span className="text-[8px] font-black bg-slate-100 text-slate-700 px-3 py-1 rounded-full uppercase tracking-widest ml-1">
                        {a.secteur}
                      </span>
                    )}
                    <h4 className="text-sm font-black text-gray-900 pt-3 tracking-tight">
                      SMI Visite - Chantier {a.chantier || "N/A"}
                    </h4>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">
                      Par: {a.auditeur} •{" "}
                      {new Date(a.date).toLocaleDateString()}
                    </p>
                  </div>
                  <div
                    className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-black text-xs shadow-inner ${a.score >= 80 ? "text-emerald-500 bg-emerald-50 border border-emerald-100" : a.score >= 50 ? "text-orange-500 bg-orange-50 border border-orange-100" : "text-red-500 bg-red-50 border border-red-100"}`}
                  >
                    <span className="text-[7px] font-black text-gray-400 uppercase">
                      SCORE
                    </span>
                    <span className="text-xs font-black">{a.score}%</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-2 text-[10px] font-bold text-gray-500 bg-slate-50 p-3 rounded-2xl">
                    <div className="flex-1">
                      <span className="block text-[8px] text-gray-400 font-black uppercase">
                        TYPE TRAVAUX
                      </span>
                      <span className="text-slate-800 line-clamp-1">
                        {a.typeTravaux || "Audit Standard"}
                      </span>
                    </div>
                    <div className="w-[1px] bg-gray-200" />
                    <div className="flex-1 pl-2">
                      <span className="block text-[8px] text-gray-400 font-black uppercase">
                        PERSONNES
                      </span>
                      <span className="text-slate-800 line-clamp-1">
                        {a.personnesRencontrees || "Équipe"}
                      </span>
                    </div>
                  </div>

                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    Aperçu des écarts
                  </p>
                  <div className="grid grid-cols-1 gap-1">
                    {a.sections
                      .flatMap((s) => s.items)
                      .slice(0, 3)
                      .map((p, idx) => (
                        <div
                          key={idx}
                          className="flex items-center justify-between text-[10px] font-medium p-2 bg-gray-50 rounded-xl"
                        >
                          <span className="text-gray-700 truncate max-w-[80%]">
                            {p.label}
                          </span>
                          {p.conforme ? (
                            <CheckCircle className="w-3.5 h-3.5 text-emerald-500 shrink-0" />
                          ) : (
                            <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          )}
                        </div>
                      ))}
                  </div>

                  {subTab === "trash" ? (
                    <div className="pt-2 font-sans flex flex-col gap-2">
                      <button
                        onClick={() => setSelectedAudit(a)}
                        className="py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-xs"
                      >
                        <FileText className="w-4 h-4" /> Visualiser les détails
                      </button>
                      {user.role === "ADMIN_HSE" ? (
                        <button
                          onClick={() => setConfirmRestoreAudit(a)}
                          className="w-full py-3.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-700 rounded-2xl text-[9.5px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-sm"
                        >
                          <RotateCcw className="w-4 h-4 text-emerald-600" />{" "}
                          Restaurer le rapport d'audit
                        </button>
                      ) : (
                        <div className="w-full py-3 bg-slate-50 border border-slate-100 text-slate-400 rounded-2xl text-[8.5px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-not-allowed">
                          <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />{" "}
                          Restauration réservée à l'Admin
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-b border-gray-100 pb-3">
                        <button
                          onClick={() => setSelectedAudit(a)}
                          className="py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-xs"
                        >
                          <FileText className="w-4 h-4" /> Rapport Interactif
                        </button>
                        <PDFDownloadLink
                          generateFn={() => generateAuditPDF(a, true)}
                          filename={`VT_${a.site}_${(a.secteur || 'Fond').trim().replace(/[^a-zA-Z0-9]/g, '_')}_${(a.chantier || 'principal').replace(/[^a-zA-Z0-9]/g, '_')}_${a.date || new Date().toISOString().slice(0, 10)}.pdf`}
                          className="py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                        >
                          <FileDown className="w-4 h-4" /> Télécharger PDF
                        </PDFDownloadLink>
                      </div>

                      {/* Modification / Deletion buttons row */}
                      <div className="grid grid-cols-2 gap-2 pt-1 font-sans">
                        <button
                          onClick={() => {
                            setAuditToEdit(a);
                            setShowForm(true);
                          }}
                          className="py-2.5 bg-sky-50 hover:bg-sky-100 border border-sky-100 text-sky-700 rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
                        >
                          <Edit className="w-3.5 h-3.5" /> Modifier la Visite
                        </button>
                        <button
                          onClick={() => setConfirmDeleteAudit(a)}
                          className={`py-2.5 ${
                            a.deleteRequested
                              ? "bg-amber-100 border border-amber-300 text-amber-800 cursor-not-allowed animate-pulse"
                              : "bg-red-50 hover:bg-red-100 border border-red-100 text-red-700 cursor-pointer active:scale-95"
                          } rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all`}
                          disabled={!!a.deleteRequested}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {a.deleteRequested ? "En attente" : "Supprimer"}
                        </button>
                      </div>
                    </>
                  )}
                </div>
              </motion.div>
            ))
        )}
      </div>

      {/* Interactive Detail Modal matching real report visual print format */}
      <AnimatePresence>
        {selectedAudit && (
          <AuditDetailModal
            audit={selectedAudit}
            onClose={() => setSelectedAudit(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 bg-black/60 pt-10 overflow-y-auto"
          >
            <div className="min-h-full pb-10">
              <div className="sticky top-0 p-4 flex justify-end z-10">
                <button
                  onClick={() => {
                    setShowForm(false);
                    setAuditToEdit(null);
                  }}
                  className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black cursor-pointer transition-all"
                >
                  ✕
                </button>
              </div>
              <AuditForm
                auditToEdit={auditToEdit}
                onSuccess={() => {
                  refresh();
                  setShowForm(false);
                  setAuditToEdit(null);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialogue de confirmation de suppression custom */}
      <AnimatePresence>
        {confirmDeleteAudit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-[2rem] border border-slate-100 max-w-md w-full p-6 shadow-2xl overflow-hidden relative text-center"
            >
              <div className="absolute top-0 left-0 right-0 h-2 bg-red-500" />
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-red-50 rounded-2xl text-red-600">
                  <Trash2 className="w-8 h-8 shrink-0" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                    {user.role === "ADMIN_HSE"
                      ? "Confirmer la mise à la corbeille"
                      : "Demande de suppression HSE"}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    {user.role === "ADMIN_HSE"
                      ? `Voulez-vous déplacer le rapport d'audit pour le chantier "${
                          confirmDeleteAudit.chantier || ""
                        }" vers le Journal des suppressions ?`
                      : `Une demande de suppression va être transmise à Yahya Ouzrirou (Directeur HSE) pour validation. Voulez-vous continuer ?`}
                  </p>
                </div>

                {/* Moroccan Darija Section Rule 4 & 5 */}
                <div
                  className="w-full bg-slate-50 p-4 rounded-2xl text-right dir-rtl space-y-1 border border-slate-100"
                  style={{ direction: "rtl" }}
                >
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                    Traduction de sécurité (Darija Minière)
                  </span>
                  <p className="text-[12px] font-bold text-slate-800 leading-normal">
                    {user.role === "ADMIN_HSE"
                      ? "هل تريد إرسال تقرير هيدرومين إلى سلة المهملات بأمان؟ الترجمة واسترجاع البيانات ممكنة دائما من طرف المشرف."
                      : "سيتم إرسال طلب حذف هذا التقرير لمدير هيدرومين يحيى أوزريرو للموافقة."}
                  </p>
                </div>

                <div className="flex gap-3 w-full pt-2">
                  <button
                    onClick={() => setConfirmDeleteAudit(null)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => executeDeleteAudit(confirmDeleteAudit)}
                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all shadow-md shadow-red-200"
                  >
                    {user.role === "ADMIN_HSE" ? "Archiver" : "Envoyer"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialogue de confirmation de restauration custom */}
      <AnimatePresence>
        {confirmRestoreAudit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-[2rem] border border-slate-100 max-w-md w-full p-6 shadow-2xl overflow-hidden relative text-center"
            >
              <div className="absolute top-0 left-0 right-0 h-2 bg-emerald-500" />
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-600">
                  <RotateCcw className="w-8 h-8 shrink-0" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                    Restaurer le Rapport d'Audit
                  </h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    Voulez-vous réintégrer le rapport d'audit pour le chantier{" "}
                    <strong className="text-slate-800">
                      "{confirmRestoreAudit.chantier || ""}"
                    </strong>{" "}
                    dans la liste active ? Il sera immédiatement visible par l'ensemble
                    des collaborateurs.
                  </p>
                </div>

                {/* Moroccan Darija Section Rule 4 & 5 */}
                <div
                  className="w-full bg-slate-50 p-4 rounded-2xl text-right dir-rtl space-y-1 border border-slate-100"
                  style={{ direction: "rtl" }}
                >
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                    Traduction de restauration
                  </span>
                  <p className="text-[12px] font-bold text-slate-800 leading-normal">
                    هل تريد استرجاع تقرير هيدرومين النشط للموقع؟ سيعود التقرير فوراً للعمل.
                  </p>
                </div>

                <div className="flex gap-3 w-full pt-2">
                  <button
                    onClick={() => setConfirmRestoreAudit(null)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => executeRestoreAudit(confirmRestoreAudit)}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all shadow-md shadow-emerald-200"
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AuditDetailModal({
  audit,
  onClose,
}: {
  audit: Audit;
  onClose: () => void;
}) {
  const [report, setReport] = useState<string>("");
  const [loading, setLoading] = useState<boolean>(false);
  const [validationStatus, setValidationStatus] = useState<string>("");

  const nonConformities = audit.sections
    .flatMap((s) => s.items)
    .filter((i) => {
      const listCh = audit.chantier
        ? audit.chantier
            .split(",")
            .map((s) => s.trim())
            .filter(Boolean)
        : [];
      if (listCh.length > 1 && i.chantiersStatuses) {
        return listCh.some((ch) => !i.chantiersStatuses?.[ch]?.conforme);
      }
      return !i.conforme;
    });

  const formatAIReport = (rawText: string) => {
    return rawText.split("\n").map((line, idx) => {
      let content = line.trim();
      if (!content) return <div key={idx} className="h-2" />;

      let isHeading =
        content.startsWith("#") ||
        (content.startsWith("**") &&
          content.endsWith("**") &&
          content.length < 50);
      let isListItem =
        content.startsWith("-") ||
        content.startsWith("*") ||
        /^\d+\./.test(content);

      content = content
        .replace(/^#+\s*/, "")
        .replace(/^\*+\s*/, "")
        .replace(/^-\s*/, "");

      if (isHeading) {
        return (
          <h5
            key={idx}
            className="text-xs font-black text-rose-500 tracking-tight mt-4 mb-2 uppercase"
          >
            {content}
          </h5>
        );
      }
      if (isListItem) {
        return (
          <div key={idx} className="flex gap-2 text-[11px] text-gray-300 py-1">
            <span className="text-hydro font-bold shrink-0">•</span>
            <span className="leading-snug">{content}</span>
          </div>
        );
      }
      return (
        <p key={idx} className="text-[11px] leading-relaxed text-gray-400 mb-2">
          {content}
        </p>
      );
    });
  };

  const generateAIProposals = async () => {
    setLoading(true);
    setReport("");
    try {
      const response = await fetch("/api/analyze-safety", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          data: {
            auditTitle: `Rapport de Visite de Terrain - ${audit.secteur} - Chantier ${audit.chantier}`,
            auditeur: audit.auditeur,
            nonConformities: nonConformities.map((i) => ({
              control: i.label,
              observation: i.commentaire || "Écart détecté",
            })),
            context: {
              site: audit.site,
              secteur: audit.secteur,
              chantier: audit.chantier,
              personnes: audit.personnesRencontrees,
              travaux: audit.typeTravaux,
            },
          },
        }),
      });
      const resData = await response.json();
      if (resData.analysis) {
        setReport(resData.analysis);
      } else {
        throw new Error("No suggestions");
      }
    } catch (e) {
      const mockResult = `### RAPPORT DES SUGGESTIONS DE MODIFICATIONS
**EXPERT HSE SENIOR - HYDROMINES**

Suite à l'audit du chantier **${audit.chantier || "1328 AC"}** (Secteur **${audit.secteur || "IMITER 1"}**), des écarts techniques ont été observés. En vue de garantir la culture "Zéro Accident" d'Hydromine, voici le plan d'action d'urgence immédiat décliné selon les 4 étapes réglementaires :

#### 1. Esprit de sécurité
- **Rappel de Vigilance Minier** : Sensibilisation immédiate des équipes rencontrées (${audit.personnesRencontrees}) sur l'importance vitale du contrôle préventif des toits et des parements par la pince à purger. 
- **Sécurité Hydromine** : Rappeler à l'aide et au mineur que toute exposition au danger est interdite et que la sécurité prime sur la production.

#### 2. Identification des Risques
${nonConformities
  .map((item, idx) => {
    if (item.label.includes("Carré four")) {
      return `- **Risque majeur d'éboulement localisé (Chute de blocs)** : La non-conformité de boulonnage du Carré four présente une menace directe d'effondrement des blocs suspendus sous les vibrations futures du forage.`;
    }
    if (
      item.label.includes("Accès principal") ||
      item.label.includes("inondation")
    ) {
      return `- **Risque lié à l'inondation & décompression d'air** : Les fuites d'eau comprimée détectées réduisent l'énergie mécanique requise pour les perforateurs et risquent d'inonder la rampe de roulage et noyer le bas-recette.`;
    }
    return `- **Risque opérationnel sur ${item.label}** : ${item.commentaire || "Écart de conformité réduisant la sécurité de la zone."}`;
  })
  .join("\n")}

#### 3. Mesures de Prévention
${nonConformities
  .map((item, idx) => {
    if (item.label.includes("Carré four")) {
      return `- **Priorité technique Boulonnage** : Suspendre le forage à proximité immédiate. Planifier en urgence une équipe de boulonnage (Boulons d'ancrage filet d'araignée de 1.8m minimum) plus grillage de protection sur le Carré four avant le prochain tir de boutefeu.`;
    }
    if (
      item.label.includes("Accès principal") ||
      item.label.includes("inondation")
    ) {
      return `- **Plan d'intervention Fluides** : Isolation temporaire de la conduite d'alimentation, remplacement complet des manchons à écrous défectueux sur la recette Puit I, et fixation de colliers de sécurité anti-fouettage sur chaque raccord d'air.`;
    }
    return `- **Action préconisée** : Réhabiliter ${item.label} conformément aux règles de l'art d'Hydromine.`;
  })
  .join("\n")}

#### 4. Conduite en cas d'exposition ou d'Urgence
- **En cas d'instabilité brute ou chute de pierres** : Évacuation immédiate de l'hale vers la zone de repli sécurisée près de la recette stabilisée du Puit I.
- **Ventilation** : Couper les travaux et replier l'équipe vers la rampe ventilée en cas d'accumulation anormale ou suspecte de gaz de tir (CO/NO2).`;
      setReport(mockResult);
    } finally {
      setLoading(false);
    }
  };

  const registerPlanActions = () => {
    setValidationStatus("Enregistrement...");
    setTimeout(() => {
      nonConformities.forEach((item) => {
        const desc = item.label.includes("Carré four")
          ? "Boulonnage et grillage à planifier sur Carré four"
          : item.label.includes("Accès principal")
            ? "Réparer 5 fuites d'eau comprimée recette Puit I"
            : `Reprendre écart : ${item.label} (${item.commentaire})`;

        db.addAnomaly({
          id: crypto.randomUUID(),
          ref: `ANO-AUD-${audit.chantier || "fond"}-${Date.now().toString().slice(-4)}`,
          site: audit.site,
          date: new Date().toISOString().split("T")[0],
          heure: new Date().toLocaleTimeString("fr-FR", {
            hour: "2-digit",
            minute: "2-digit",
          }),
          description: desc,
          zone: `Secteur ${audit.secteur || "Fond"} • Chantier ${audit.chantier || "Mine"}`,
          categorie: item.label.includes("Carré four")
            ? "Soutènement"
            : item.label.includes("Accès")
              ? "Chute de blocs"
              : "Ventilation",
          criticite: "Haute",
          responsable: "Superviseur de Secteur",
          actionCorrective: item.label.includes("Carré")
            ? "Pose de boulons filet d'araignée"
            : "Remplacement de manchons",
          delai: new Date(Date.now() + 86400000 * 3)
            .toISOString()
            .split("T")[0],
          statut: "A FAIRE",
          synced: false,
        });
      });
      setValidationStatus("Actions ajoutées avec succès dans le Registre !");
    }, 800);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        className="bg-slate-900 w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col my-8 border border-white/10"
      >
        {/* Header bar */}
        <div className="px-6 py-4 bg-slate-950 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-hydro" />
            <span className="text-[10px] font-black tracking-[0.2em] text-gray-400">
              FEUILLE D'AUDIT INTERNE
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white font-black text-sm p-2 bg-white/5 hover:bg-white/10 rounded-full transition-all cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 max-h-[80vh]">
          {/* Paper Document Layout styling */}
          <div className="bg-white text-slate-900 p-6 md:p-10 rounded-[2rem] shadow-lg border border-gray-100 max-w-3xl mx-auto space-y-8">
            {/* Upper Brand Header */}
            <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5">
              <div>
                <h3 className="text-[20px] font-black text-slate-900 uppercase tracking-tighter">
                  HYDRO<span className="text-red-700">MINE</span>
                </h3>
                <p className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">
                  Mines - eau - environnement
                </p>
              </div>
              <div className="text-right flex flex-col items-end">
                <span className="text-[20px] font-black text-slate-800 tracking-tighter block font-sans">
                  HYDROMINES
                </span>
                <span className="text-[7px] text-gray-400 font-bold tracking-widest uppercase">
                  Sécurité et Environnement
                </span>
              </div>
            </div>

            {/* Document Title Row */}
            <div className="text-center bg-slate-50 py-4 px-2 rounded-xl border border-slate-100">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                RAPPORT DE VISITE DE TERRAIN MINIÈRE
              </span>
              <span className="text-[10px] text-gray-400 font-black tracking-widest uppercase">
                SMI - HSE SERVICE - {audit.site}
              </span>
            </div>

            {/* Metadata 2-Column Table */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium border-b border-gray-100 pb-6">
              <div className="space-y-2">
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Animateur HSE :
                  </span>
                  <span className="text-slate-800 font-black">
                    {audit.auditeur}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Secteur Mine :
                  </span>
                  <span className="text-slate-800 font-black">
                    {audit.secteur || "SMI - FOND"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50 flex-wrap">
                  <span className="text-gray-400 font-bold">
                    Chantiers Visités :
                  </span>
                  <span className="text-red-700 font-black">
                    {audit.chantier || "N/A"}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Date de Visite :
                  </span>
                  <span className="text-slate-800 font-black">
                    {new Date(audit.date).toLocaleDateString()}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Poste de Travail :
                  </span>
                  <span className="text-sky-700 font-black uppercase">
                    {audit.poste || "Premier Poste"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Personnes rencontrées :
                  </span>
                  <span
                    className="text-slate-800 font-bold truncate max-w-[200px]"
                    title={audit.personnesRencontrees}
                  >
                    {audit.personnesRencontrees || "Équipe"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Type de travaux :
                  </span>
                  <span
                    className="text-slate-800 font-bold truncate max-w-[200px]"
                    title={audit.typeTravaux}
                  >
                    {audit.typeTravaux || "Standard"}
                  </span>
                </div>
              </div>
            </div>

            {/* Main Inspection Grid Table */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest border-l-4 border-slate-900 pl-2">
                  État des chantiers (Tableau d'évaluation)
                </h4>
                <span className="text-[10px] bg-slate-900 text-white font-black py-1 px-3 rounded-full">
                  Score Global: {audit.score}%
                </span>
              </div>

              {(() => {
                const listChantiers = audit.chantier
                  ? audit.chantier
                      .split(",")
                      .map((s) => s.trim())
                      .filter(Boolean)
                  : ["Chantier principal"];
                return (
                  <div className="border border-slate-200 rounded-3xl overflow-hidden overflow-x-auto shadow-sm">
                    <table className="w-full text-[11px] text-left border-collapse min-w-[650px]">
                      <thead>
                        <tr className="bg-slate-900 text-white text-[9px] font-black uppercase tracking-wider">
                          <th className="p-4 w-[280px] border-r border-slate-800">
                            Point de Contrôle / Sécurité
                          </th>
                          {listChantiers.map((ch, idx) => (
                            <th
                              key={idx}
                              className="p-4 text-center border-r border-slate-800 last:border-r-0 bg-slate-950"
                            >
                              <span className="block text-slate-400 text-[7px] font-medium uppercase tracking-widest">
                                Chantier
                              </span>
                              <span className="text-white text-[10px] font-black tracking-tight">
                                {ch}
                              </span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {audit.sections.map((sec, sIdx) => (
                          <React.Fragment key={sIdx}>
                            <tr className="bg-slate-100 border-b border-slate-200">
                              <td
                                colSpan={1 + listChantiers.length}
                                className="p-3 font-black text-[9px] uppercase tracking-widest text-[#0ea5e9] bg-slate-50 font-tech"
                              >
                                {sec.title}
                              </td>
                            </tr>
                            {sec.items.map((item, iIdx) => (
                              <tr
                                key={iIdx}
                                className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors"
                              >
                                <td className="p-4 font-bold text-slate-800 border-r border-slate-100 bg-white">
                                  {item.label}
                                </td>
                                {listChantiers.map((ch, cIdx) => {
                                  const chStatus = item.chantiersStatuses?.[
                                    ch
                                  ] || {
                                    conforme: item.conforme,
                                    commentaire: item.commentaire,
                                  };
                                  return (
                                    <td
                                      key={cIdx}
                                      className="p-4 text-center border-r border-slate-100 last:border-r-0 bg-white min-w-[150px]"
                                    >
                                      {chStatus.conforme ? (
                                        <div className="space-y-1 flex flex-col items-center">
                                          <span className="inline-flex items-center gap-1 text-[8px] font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                            ✓ Conforme
                                          </span>
                                          {chStatus.commentaire &&
                                            !chStatus.commentaire.startsWith(
                                              "[",
                                            ) && (
                                              <p className="text-[9px] text-emerald-600 line-clamp-2 italic font-medium">
                                                {chStatus.commentaire}
                                              </p>
                                            )}
                                        </div>
                                      ) : (
                                        <div className="space-y-1 flex flex-col items-center">
                                          <span className="inline-flex items-center gap-1 text-[8px] font-black bg-rose-50 text-rose-700 px-2 py-0.5 rounded-md uppercase tracking-wider font-tag font-bold">
                                            ✗ Écart
                                          </span>
                                          {chStatus.commentaire ? (
                                            <p
                                              className="text-[9px] text-rose-600 font-bold max-w-[150px]"
                                              style={{
                                                wordBreak: "break-word",
                                              }}
                                            >
                                              {chStatus.commentaire.includes(
                                                `[${ch}]:`,
                                              )
                                                ? chStatus.commentaire
                                                    .replace(`[${ch}]:`, "")
                                                    .trim()
                                                : chStatus.commentaire}
                                            </p>
                                          ) : (
                                            <span className="text-[8px] text-rose-350 italic font-bold uppercase tracking-wider">
                                              Sans observation
                                            </span>
                                          )}
                                        </div>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </React.Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>

            {/* Signature section */}
            <div className="grid grid-cols-2 gap-4 pt-10 text-[9px] font-black uppercase tracking-widest text-slate-400">
              <div>
                <span>Chef de Chantier / Mineur</span>
                <div className="h-14 border border-dashed border-gray-200 rounded-xl mt-2 flex items-center justify-center text-gray-300">
                  Signature
                </div>
              </div>
              <div className="text-right">
                <span>Animateur de Sécurité</span>
                <div className="h-14 border border-dashed border-gray-200 rounded-xl mt-2 flex items-center justify-center text-gray-300 font-bold">
                  {audit.auditeur}
                </div>
              </div>
            </div>
          </div>

          {/* Expert HSE Senior AI Suggestions Section (Rule 5 Compliance) */}
          <div className="max-w-3xl mx-auto bg-slate-950 p-6 md:p-8 rounded-[2rem] border border-white/10 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="p-3 bg-hydro/20 text-hydro rounded-xl shadow-inner">
                  <BrainCircuit className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h4 className="text-sm font-black text-white uppercase tracking-wider">
                    EXPERT HSE SENIOR IA • HYDROMINES
                  </h4>
                  <p className="text-[10px] text-gray-400 font-medium font-tech">
                    Suggestions Techniques & de Remédiation Instantanées
                  </p>
                </div>
              </div>

              {nonConformities.length > 0 ? (
                <button
                  onClick={generateAIProposals}
                  disabled={loading}
                  className="px-5 py-3 bg-hydro hover:bg-hydro-dark text-white rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-2 cursor-pointer transition-all disabled:opacity-50"
                >
                  {loading
                    ? "Analyse en cours... (Gemini)"
                    : "Générer rapport d'expert"}
                </button>
              ) : (
                <span className="text-[10px] text-emerald-400 font-black uppercase tracking-wider bg-emerald-950 px-4 py-2 rounded-xl">
                  ✓ Aucun écart détecté
                </span>
              )}
            </div>

            {nonConformities.length > 0 && !report && !loading && (
              <p className="text-xs text-gray-400 bg-white/5 p-4 rounded-xl text-center">
                Cliquez pour lancer le diagnostic technique et obtenir un{" "}
                <strong className="text-white">
                  Rapport des suggestions de modifications
                </strong>{" "}
                d'après les normes d'Hydromine.
              </p>
            )}

            {loading && (
              <div className="py-12 flex flex-col items-center justify-center gap-3 text-gray-400">
                <div className="w-10 h-10 border-4 border-t-hydro border-r-transparent border-b-transparent border-l-transparent rounded-full animate-spin" />
                <span className="text-[10px] font-black tracking-widest uppercase animate-pulse">
                  L'expert technique analyse les écarts du terrain...
                </span>
              </div>
            )}

            {report && (
              <div className="space-y-4 bg-white/5 p-6 rounded-2xl border border-white/5 overflow-hidden">
                <div className="prose max-w-none text-slate-300">
                  {formatAIReport(report)}
                </div>

                <div className="pt-4 border-t border-white/5 flex justify-end gap-2">
                  <button
                    onClick={registerPlanActions}
                    className="px-5 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition duration-200 shadow-sm"
                  >
                    Valider & Injecter au plan d'actions
                  </button>
                </div>
                {validationStatus && (
                  <p
                    className={`text-[10px] font-black text-center py-2 rounded-xl ${validationStatus.includes("succès") ? "text-emerald-400 bg-emerald-950/50" : "text-gray-400 bg-white/5 animate-pulse"}`}
                  >
                    {validationStatus}
                  </p>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Footer actions scale */}
        <div className="px-6 py-4 bg-slate-950 border-t border-white/5 flex justify-end gap-2">
          <PDFDownloadLink
            generateFn={() => generateAuditPDF(audit, true)}
            filename={`VT_${audit.site}_${(audit.secteur || 'Fond').trim().replace(/[^a-zA-Z0-9]/g, '_')}_${(audit.chantier || 'principal').replace(/[^a-zA-Z0-9]/g, '_')}_${audit.date || new Date().toISOString().slice(0, 10)}.pdf`}
            className="px-5 py-3.5 bg-hydro hover:bg-hydro-dark text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 cursor-pointer transition-all"
          >
            <FileDown className="w-4 h-4" /> Exporter PDF Officiel
          </PDFDownloadLink>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3.5 bg-gray-600 hover:bg-gray-550 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all"
          >
            Fermer
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

// Helper to compile site configuration checklist points into sections
const compileChecklistToSections = (
  checklist: ChecklistItemConfig[],
  testChantiers: string[],
  sectorName?: string,
): AuditSection[] => {
  const categoriesMap: Record<string, ChecklistItemConfig[]> = {};
  checklist.forEach((item) => {
    if (!categoriesMap[item.category]) {
      categoriesMap[item.category] = [];
    }
    categoriesMap[item.category].push(item);
  });

  return Object.entries(categoriesMap).map(([category, items]) => {
    return {
      title: category,
      items: items.map((item) => {
        const chantiersStatuses: Record<
          string,
          { conforme: boolean; commentaire: string }
        > = {};
        testChantiers.forEach((ch) => {
          chantiersStatuses[ch] = {
            conforme: true,
            commentaire: item.conformeDefault,
          };
        });

        let labelText = item.label;
        if (
          labelText.includes("Accès principal") ||
          labelText.includes("Imiter 1 (puit I)")
        ) {
          labelText = sectorName
            ? `Accès principal et cage : ${sectorName}`
            : "Accès principal et cage";
        }

        return {
          label: labelText,
          conforme: true,
          commentaire: item.conformeDefault,
          chantiersStatuses,
          conformeDefault: item.conformeDefault,
          ecartDefault: item.ecartDefault,
        } as any;
      }),
    };
  });
};

function AuditForm({
  onSuccess,
  auditToEdit,
}: {
  onSuccess: () => void;
  auditToEdit?: Audit | null;
}) {
  const [site, setSite] = useState<Site>(
    auditToEdit ? auditToEdit.site : "SMI",
  );
  const [secteur, setSecteur] = useState<string>(
    auditToEdit ? auditToEdit.secteur || "" : "IMITER 1",
  );
  const [chantier, setChantier] = useState<string>(
    auditToEdit ? auditToEdit.chantier || "" : "1328 AC, 1203 AC",
  );
  const [personnes, setPersonnes] = useState<string>(
    auditToEdit
      ? auditToEdit.personnesRencontrees || ""
      : "Un mineur et son aide (Mr.Imaghri et Mr.Ouhdi)",
  );
  const [pointagesList, setPointagesList] = useState<AuditPointage[]>(
    auditToEdit && auditToEdit.pointages ? auditToEdit.pointages : []
  );
  const [searchWorkerQuery, setSearchWorkerQuery] = useState("");
  const [showAllWorkersSearch, setShowAllWorkersSearch] = useState(false);

  // Sync personas string automatically when pointed list changes
  useEffect(() => {
    if (pointagesList.length > 0) {
      const names = pointagesList
        .map((p) => `${p.nomComplet} (${p.rating}${p.point !== 0 ? ` ${p.point > 0 ? "+" : ""}${p.point}` : ""})`)
        .join(", ");
      setPersonnes(names);
    }
  }, [pointagesList]);
  const [objet, setObjet] = useState<string>(
    auditToEdit
      ? auditToEdit.objetVisite || ""
      : "Contrôle des terrains et sensibilisations",
  );
  const [travaux, setTravaux] = useState<string>(
    auditToEdit
      ? auditToEdit.typeTravaux || ""
      : "Forage (relevage des bosses)",
  );
  const [date, setDate] = useState<string>(
    auditToEdit ? auditToEdit.date : new Date().toISOString().slice(0, 16),
  );
  const [auditeur, setAuditeur] = useState<string>(
    auditToEdit ? auditToEdit.auditeur : db.getCurrentUser().name,
  );
  const [poste, setPoste] = useState<string>(
    auditToEdit ? auditToEdit.poste || "" : "Premier Poste",
  );

  const chsSeparated = (chVal: string = chantier) => {
    return chVal
      ? chVal
          .split(",")
          .map((s) => s.trim())
          .filter(Boolean)
      : ["Chantier principal"];
  };

  const [sections, setSections] = useState<AuditSection[]>(
    auditToEdit ? auditToEdit.sections : [],
  );

  const isEdit = !!auditToEdit;
  const firstMount = useRef(true);

  // 1. Set site defaults
  useEffect(() => {
    if (isEdit && firstMount.current) {
      return;
    }
    const config = db.getSiteConfig(site);
    if (site === "SMI") {
      setSecteur("IMITER 1");
      setChantier("1328 AC, 1203 AC");
      setPersonnes("Un mineur et son aide (Mr.Imaghri et Mr.Ouhdi)");
      setObjet("Contrôle des terrains et sensibilisations");
      setTravaux("Forage (relevage des bosses)");
    } else {
      setSecteur(config.secteurs[0] || "");
      setChantier("Chantier Principal");
      setPersonnes("");
      setObjet("Visite de sécurité terrain");
      setTravaux("Forage / Abattage");
    }
  }, [site]);

  // 2. Compute dynamic checklist compilation and keep chantiers in sync
  useEffect(() => {
    if (isEdit && firstMount.current) {
      firstMount.current = false;
      return;
    }
    const config = db.getSiteConfig(site);
    const activeChs = chsSeparated();
    const compiled = compileChecklistToSections(
      config.checklist,
      activeChs,
      secteur,
    );

    setSections((prev) => {
      if (!prev || prev.length === 0) return compiled;
      return compiled.map((newSec) => {
        const matchingPrevSec = prev.find((p) => p.title === newSec.title);
        return {
          ...newSec,
          items: newSec.items.map((newItem) => {
            const matchingPrevItem = matchingPrevSec?.items.find(
              (pi) =>
                pi.conformeDefault === newItem.conformeDefault &&
                pi.ecartDefault === newItem.ecartDefault,
            );

            const nextStatuses: Record<
              string,
              { conforme: boolean; commentaire: string }
            > = {};
            activeChs.forEach((ch) => {
              if (matchingPrevItem?.chantiersStatuses?.[ch]) {
                nextStatuses[ch] = matchingPrevItem.chantiersStatuses[ch];
              } else {
                nextStatuses[ch] = {
                  conforme: true,
                  commentaire: newItem.conformeDefault || "Sain et fonctionnel",
                };
              }
            });

            return {
              ...newItem,
              chantiersStatuses: nextStatuses,
            };
          }),
        };
      });
    });
  }, [site, secteur, chantier]);

  const toggleItem = (sIdx: number, iIdx: number) => {
    const nextArr = [...sections];
    const item = nextArr[sIdx].items[iIdx] as any;
    const newConforme = !item.conforme;
    item.conforme = newConforme;
    item.commentaire = newConforme
      ? item.conformeDefault || "Conforme"
      : item.ecartDefault || "Écart";
    setSections(nextArr);
  };

  const updateItemComment = (sIdx: number, iIdx: number, text: string) => {
    const nextArr = [...sections];
    nextArr[sIdx].items[iIdx].commentaire = text;
    setSections(nextArr);
  };

  const loadPreset = () => {
    const config = db.getSiteConfig(site);
    const activeChs = chsSeparated();
    const compiled = compileChecklistToSections(
      config.checklist,
      activeChs,
      secteur,
    );
    setSections(compiled);

    if (site === "SMI") {
      setSecteur("IMITER 1");
      setChantier("1328 AC, 1203 AC");
      setPersonnes("Un mineur et son aide (Mr.Imaghri et Mr.Ouhdi)");
      setObjet("Contrôle des terrains et sensibilisations");
      setTravaux("Forage (relevage des bosses)");
    } else {
      setSecteur(config.secteurs[0] || "");
      setChantier("Chantier Principal");
      setPersonnes("");
      setObjet("Visite de sécurité terrain");
      setTravaux("Forage / Abattage");
    }
  };

  const handleSave = () => {
    const activeChantiers = chsSeparated();
    let totalEvaluated = 0;
    let totalConforme = 0;

    sections.forEach((sec) => {
      sec.items.forEach((item) => {
        activeChantiers.forEach((ch) => {
          totalEvaluated++;
          const chStatus = item.chantiersStatuses?.[ch] || {
            conforme: item.conforme,
          };
          if (chStatus.conforme) {
            totalConforme++;
          }
        });
      });
    });

    const score =
      totalEvaluated > 0
        ? Math.round((totalConforme / totalEvaluated) * 100)
        : 100;

    const auditId = isEdit && auditToEdit ? auditToEdit.id : crypto.randomUUID();
    
    // Helper function to update worker points in database
    const updateTravailleurPoints = (
      newPointages: AuditPointage[],
      oldPointages: AuditPointage[] = [],
      aId: string,
      dateStr: string,
      auditedBy: string,
    ) => {
      const currentTravailleurs = db.getTravailleurs();
      
      // 1. Rollback old points
      oldPointages.forEach((oldP) => {
        const trav = currentTravailleurs.find((t) => t.id === oldP.travailleurId || t.matricule === oldP.matricule);
        if (trav) {
          trav.points = (trav.points || 0) - oldP.point;
          if (trav.pointsExplanations) {
            trav.pointsExplanations = trav.pointsExplanations.filter(
              (exp) => exp.auditId !== aId,
            );
          }
        }
      });

      // 2. Apply new points
      newPointages.forEach((newP) => {
        const trav = currentTravailleurs.find((t) => t.id === newP.travailleurId || t.matricule === newP.matricule);
        if (trav) {
          trav.points = (trav.points || 0) + newP.point;
          if (!trav.pointsExplanations) trav.pointsExplanations = [];
          
          // Only push explanation if it is not already logged for this audit to prevent duplicates
          const alreadyLogged = trav.pointsExplanations.some(e => e.auditId === aId);
          if (!alreadyLogged) {
            trav.pointsExplanations.push({
              date: dateStr,
              point: newP.point,
              rating: newP.rating,
              explanation: newP.explanation || `Pointage ${newP.rating} - Esprit de Sécurité`,
              auditId: aId,
              auditeur: auditedBy,
            });
          }
        }
      });

      db.save("travailleurs", currentTravailleurs);
    };

    if (isEdit && auditToEdit) {
      db.updateAudit(auditToEdit.id, {
        site,
        secteur: secteur,
        chantier,
        personnesRencontrees: personnes,
        objetVisite: objet,
        typeTravaux: travaux,
        date,
        auditeur,
        score,
        sections,
        poste,
        pointages: pointagesList,
      });
      updateTravailleurPoints(pointagesList, auditToEdit.pointages || [], auditToEdit.id, date, auditeur);
    } else {
      db.addAudit({
        id: auditId,
        site,
        secteur: secteur,
        chantier,
        personnesRencontrees: personnes,
        objetVisite: objet,
        typeTravaux: travaux,
        date,
        auditeur,
        score,
        sections,
        synced: false,
        poste,
        pointages: pointagesList,
      });
      updateTravailleurPoints(pointagesList, [], auditId, date, auditeur);
    }
    onSuccess();
  };

  return (
    <div className="p-6 bg-white rounded-t-[2.5rem] shadow-2xl space-y-8 pb-12 max-w-4xl mx-auto border border-gray-100">
      {/* Header Form */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-4 bg-hydro text-white rounded-2xl shadow-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-gray-900 tracking-tighter uppercase">
              {isEdit ? "Modification de l'Audit" : "Nouvel Audit de Terrain"}
            </h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              {isEdit
                ? `Modification du rapport SMI - Chantier ${auditToEdit?.chantier}`
                : "Rédaction de rapport de visite de conformité"}
            </p>
          </div>
        </div>

        {/* Quick Presets Loader */}
        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => loadPreset()}
            className="px-4 py-2 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 cursor-pointer hover:bg-slate-800 transition shadow-sm"
          >
            <Sparkles className="w-3.5 h-3.5 text-hydro" /> Recharger le Modèle
            original
          </button>
        </div>
      </div>

      {/* Inputs block */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Site / Compagnie
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800"
            value={site}
            onChange={(e) => setSite(e.target.value as any)}
          >
            {SITES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Secteur Mine (Liste des Zones)
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 uppercase"
            value={secteur}
            onChange={(e) => setSecteur(e.target.value)}
          >
            {db.getSiteConfig(site).secteurs.map((sec) => (
              <option key={sec} value={sec}>
                {sec}
              </option>
            ))}
            {db.getSiteConfig(site).secteurs.length === 0 && (
              <option value="">Aucun secteur configuré</option>
            )}
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Chantier d'inspection (Ex: 1328 AC)
          </label>
          <input
            type="text"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-red-700"
            value={chantier}
            onChange={(e) => setChantier(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Poste de Travail (Équipe)
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 uppercase"
            value={poste}
            onChange={(e) => setPoste(e.target.value)}
          >
            <option value="Premier Poste">Premier Poste (Poste 1)</option>
            <option value="Deuxième Poste">Deuxième Poste (Poste 2)</option>
            <option value="Troisième Poste">Troisième Poste (Poste 3)</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Date & Heure de Visite
          </label>
          <input
            type="datetime-local"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-medium text-slate-800"
            value={date}
            onChange={(e) => setDate(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Object de visite
          </label>
          <input
            type="text"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-medium text-slate-800"
            value={objet}
            onChange={(e) => setObjet(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Type de Travaux
          </label>
          <input
            type="text"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-medium text-slate-800"
            value={travaux}
            onChange={(e) => setTravaux(e.target.value)}
          />
        </div>

        <div className="space-y-4 md:col-span-2 pt-4 border-t border-dashed border-gray-150">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">
              Personnes rencontrées & Pointage de Sécurité (Challenge Homme du Mois)
            </label>
            <p className="text-[10px] text-slate-500 font-semibold mb-3">
              Le pointage est automatiquement comptabilisé pour désigner "L'homme de Sécurité du Mois". 
              Sélectionnez d'abord l'effectif, puis attribuez le pointage de comportement.
            </p>
          </div>

          {/* Quick Selection: Local Sector Workers */}
          <div className="space-y-2">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
              Effectif du secteur actuel ({secteur || 'Souterrain'}) ({(() => {
                const tw = db.getTravailleurs() || [];
                return tw.filter(w => w.site === site && (secteur ? w.secteur === secteur : true)).length;
              })()}) :
            </p>
            {(() => {
              const tw = db.getTravailleurs() || [];
              const locals = tw.filter(w => w.site === site && (secteur ? w.secteur === secteur : true));
              
              if (locals.length > 0) {
                return (
                  <div className="flex flex-wrap gap-2">
                    {locals.map((w) => {
                      const isSelected = pointagesList.some(p => p.travailleurId === w.id);
                      return (
                        <button
                          key={w.id}
                          type="button"
                          disabled={isSelected}
                          onClick={() => {
                            const newP: AuditPointage = {
                              travailleurId: w.id,
                              nomComplet: `${w.prenom} ${w.nom}`,
                              matricule: w.matricule,
                              rating: 'Moyen',
                              point: 0,
                              explanation: ''
                            };
                            setPointagesList([...pointagesList, newP]);
                          }}
                          className={`text-[10px] font-bold px-3 py-1.5 rounded-full border transition-all ${
                            isSelected
                              ? "bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed"
                              : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700 active:scale-95"
                          }`}
                        >
                          + {w.prenom} {w.nom} ({w.matricule})
                        </button>
                      );
                    })}
                  </div>
                );
              }
              return (
                <p className="text-[10px] text-amber-600 font-semibold italic">
                  Aucun effectif pré-enregistré sur le secteur {secteur}. Sélectionnez "Ouvrir la recherche" pour chercher d'autres mines.
                </p>
              );
            })()}
          </div>

          {/* Search other workers */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-700 uppercase tracking-wider">
                Chercher d'autres collaborateurs (Tous sites/secteurs)
              </span>
              <button
                type="button"
                onClick={() => setShowAllWorkersSearch(!showAllWorkersSearch)}
                className="text-[10px] text-hydro font-black uppercase hover:underline"
              >
                {showAllWorkersSearch ? "Masquer la recherche" : "Ouvrir la recherche"}
              </button>
            </div>

            {showAllWorkersSearch && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Saisissez un nom, prénom ou matricule pour chercher..."
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800"
                  value={searchWorkerQuery}
                  onChange={(e) => setSearchWorkerQuery(e.target.value)}
                />
                
                {/* Search result suggestions */}
                {searchWorkerQuery.trim().length > 0 && (
                  <div className="bg-white border border-slate-100 rounded-xl divide-y divide-slate-50 shadow-sm max-h-40 overflow-y-auto">
                    {(() => {
                      const query = searchWorkerQuery.toLowerCase().trim();
                      const tw = db.getTravailleurs() || [];
                      const matches = tw.filter(w => 
                        (w.prenom + ' ' + w.nom).toLowerCase().includes(query) ||
                        w.matricule.toLowerCase().includes(query)
                      );
                      
                      if (matches.length === 0) {
                        return (
                          <div className="p-3 text-center">
                            <p className="text-[10px] text-slate-400 font-medium mb-1">Aucun collaborateur trouvé.</p>
                            <button
                              type="button"
                              onClick={() => {
                                // Create a custom ad-hoc pointage with random UUID
                                const adHocId = crypto.randomUUID();
                                const adHocWorker: Travailleur = {
                                  id: adHocId,
                                  nom: searchWorkerQuery.toUpperCase(),
                                  prenom: "Ouvrier",
                                  poste: "Équipe",
                                  site: site,
                                  secteur: secteur || "Chantier",
                                  matricule: "HM-EXT-" + Math.floor(100 + Math.random() * 900),
                                  actif: true,
                                  points: 0,
                                  pointsExplanations: []
                                };
                                db.addTravailleur(adHocWorker);
                                if (!pointagesList.some(p => p.travailleurId === adHocId)) {
                                  setPointagesList([...pointagesList, {
                                    travailleurId: adHocId,
                                    nomComplet: `${adHocWorker.prenom} ${adHocWorker.nom}`,
                                    matricule: adHocWorker.matricule,
                                    rating: 'Moyen',
                                    point: 0,
                                    explanation: ''
                                  }]);
                                }
                                setSearchWorkerQuery("");
                              }}
                              className="text-[10px] bg-indigo-50 border border-indigo-150 text-indigo-700 font-bold px-3 py-1.5 rounded-lg hover:bg-indigo-100"
                            >
                              Ajouter "{searchWorkerQuery}" comme nouveau collaborateur
                            </button>
                          </div>
                        );
                      }
                      
                      return matches.map(w => {
                        const isSelected = pointagesList.some(p => p.travailleurId === w.id);
                        return (
                          <button
                            key={w.id}
                            type="button"
                            disabled={isSelected}
                            onClick={() => {
                              if (!isSelected) {
                                setPointagesList([...pointagesList, {
                                  travailleurId: w.id,
                                  nomComplet: `${w.prenom} ${w.nom}`,
                                  matricule: w.matricule,
                                  rating: 'Moyen',
                                  point: 0,
                                  explanation: ''
                                }]);
                              }
                              setSearchWorkerQuery("");
                            }}
                            className="w-full text-left p-3 hover:bg-slate-50 flex justify-between items-center transition-all disabled:opacity-40"
                          >
                            <div>
                              <p className="text-xs font-bold text-slate-800">{w.prenom} {w.nom}</p>
                              <p className="text-[9px] text-slate-400 font-semibold uppercase">{w.poste} • Site: {w.site} ({w.secteur || 'Autre'})</p>
                            </div>
                            <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                              {w.matricule}
                            </span>
                          </button>
                        );
                      });
                    })()}
                  </div>
                )}
              </div>
            )}
          </div>

          {/* List of currently pointed of Esprit de Sécurité */}
          {pointagesList.length > 0 && (
            <div className="space-y-3">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1">
                Collaborateurs audités & Pointage de Comportement ({pointagesList.length}) :
              </p>
              <div className="space-y-3">
                {pointagesList.map((p, idx) => {
                  const tw = db.getTravailleurs() || [];
                  const resolvedW = tw.find(w => w.id === p.travailleurId);
                  return (
                    <div key={idx} className="bg-white p-4 rounded-2xl border border-gray-150/80 shadow-sm flex flex-col gap-3">
                      <div className="flex justify-between items-center bg-slate-50/50 p-2 rounded-xl border border-slate-100">
                        <div>
                          <span className="bg-[#e82127]/10 text-[#e82127] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase mr-2 font-mono">
                            {p.matricule || 'N/A'}
                          </span>
                          <span className="text-xs font-black text-slate-800 uppercase">
                            {p.nomComplet}
                          </span>
                          <span className="text-[10px] text-slate-400 italic font-medium ml-2">
                            ({resolvedW?.secteur || secteur || 'Chantier'})
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            setPointagesList(pointagesList.filter((_, i) => i !== idx));
                          }}
                          className="text-red-500 hover:text-red-700 text-xs font-bold px-2 py-1"
                        >
                          Retirer
                        </button>
                      </div>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase">
                            Esprit de Sécurité (Pointage) :
                          </label>
                          <select
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:ring-1 focus:ring-hydro"
                            value={p.rating}
                            onChange={(e) => {
                              const val = e.target.value;
                              let pts = 0;
                              if (val === 'Excellent') pts = 1;
                              if (val === 'Moyen') pts = 0;
                              if (val === 'Avertissement verbal') pts = -1;
                              if (val === 'Avertissement écrit') pts = -2;
                              
                              const newList = [...pointagesList];
                              newList[idx] = { ...newList[idx], rating: val, point: pts };
                              setPointagesList(newList);
                            }}
                          >
                            <option value="Excellent">Excellent (+1 point)</option>
                            <option value="Moyen">Moyen (+0 points)</option>
                            <option value="Avertissement verbal">Avertissement verbal (-1 point)</option>
                            <option value="Avertissement écrit">Avertissement écrit (-2 points)</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase">
                            Explication (Motif) :
                          </label>
                          <input
                            type="text"
                            placeholder="Saisissez les explications / circonstances observées..."
                            className="w-full bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800 placeholder:text-slate-400 focus:ring-1 focus:ring-hydro"
                            value={p.explanation}
                            onChange={(e) => {
                              const newList = [...pointagesList];
                              newList[idx] = { ...newList[idx], explanation: e.target.value };
                              setPointagesList(newList);
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Legacy Summary View & backup direct inputs */}
          <div className="space-y-1 bg-amber-50/20 p-4 rounded-2xl border border-amber-100/40">
            <label className="text-[9px] font-black text-amber-800 uppercase ml-1 flex items-center gap-1.5 font-bold">
              <span>⚠️</span> Copie brute de l'entête : personnes rencontrées
            </label>
            <input
              type="text"
              readOnly={pointagesList.length > 0}
              placeholder="Sélectionnez les salariés dans la liste ci-dessus"
              className="w-full bg-white/70 border border-gray-150 rounded-xl px-4 py-3 text-xs font-semibold text-slate-600 focus:outline-none"
              value={personnes}
              onChange={(e) => setPersonnes(e.target.value)}
            />
          </div>
        </div>
      </div>

      {/* Checklist section */}
      <div className="space-y-6 pt-4 border-t border-gray-100">
        <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest pl-1 border-l-4 border-hydro ml-1">
          Grille d'Évaluation Opérationnelle
        </h4>

        <div className="space-y-8">
          {sections.map((section, sIdx) => {
            const activeChs = chsSeparated();
            return (
              <div
                key={sIdx}
                className="space-y-4 bg-slate-50 p-5 rounded-3xl border border-slate-100"
              >
                <div className="flex justify-between items-center px-1 ml-1">
                  <p className="text-[10px] font-black text-hydro uppercase tracking-widest">
                    {section.title}
                  </p>
                </div>

                {activeChs.length <= 1 ? (
                  // Traditional list when only 1 chantier is configured
                  <div className="space-y-3">
                    {section.items.map((item, iIdx) => (
                      <div
                        key={iIdx}
                        className="bg-white p-5 rounded-3xl border border-gray-150/80 flex flex-col sm:flex-row sm:items-center gap-4 shadow-sm pb-5"
                      >
                        <div className="flex-1">
                          <span className="text-xs font-black text-slate-800 uppercase tracking-tight block mb-2">
                            {item.label}
                          </span>
                          <input
                            type="text"
                            placeholder="Note/Commentaire de visite (OK, Écart, etc.)"
                            value={item.commentaire || ""}
                            onChange={(e) =>
                              updateItemComment(sIdx, iIdx, e.target.value)
                            }
                            className="w-full bg-slate-50 border border-gray-150 rounded-xl px-4 py-3 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-hydro text-slate-800"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={() => toggleItem(sIdx, iIdx)}
                          className={`px-4 py-3 rounded-xl text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer transition ${
                            item.conforme
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100/55"
                              : "bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100/55"
                          }`}
                        >
                          {item.conforme ? (
                            <CheckCircle className="w-4 h-4" />
                          ) : (
                            <AlertTriangle className="w-4 h-4" />
                          )}
                          {item.conforme ? "Conforme" : "Écart"}
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  // Responsive HTML Table for Multi-Chantier Column-wise adding layout
                  <div className="overflow-x-auto border border-gray-150 rounded-3xl bg-white shadow-sm">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100/80 border-b border-gray-200">
                          <th className="p-4 text-[10px] font-black text-slate-700 uppercase tracking-wider min-w-[260px]">
                            Point de Contrôle
                          </th>
                          {activeChs.map((ch, idx) => (
                            <th
                              key={idx}
                              className="p-4 text-[10px] font-black text-rose-700 uppercase tracking-wider text-center min-w-[160px] border-l border-gray-150 bg-rose-50/20"
                            >
                              Chantier : {ch}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-150">
                        {section.items.map((item, iIdx) => {
                          return (
                            <tr
                              key={iIdx}
                              className="hover:bg-slate-50/50 transition"
                            >
                              <td className="p-4 align-middle">
                                <div className="text-xs font-black text-slate-800 uppercase tracking-tight">
                                  {item.label}
                                </div>
                              </td>
                              {activeChs.map((ch, idx) => {
                                const chStatus = item.chantiersStatuses?.[
                                  ch
                                ] || {
                                  conforme: true,
                                  commentaire: item.conformeDefault || "",
                                };
                                const isConforme = chStatus.conforme;
                                return (
                                  <td
                                    key={idx}
                                    className="p-4 text-center space-y-2 align-middle border-l border-gray-150 bg-slate-50/20"
                                  >
                                    <div className="flex justify-center">
                                      <button
                                        type="button"
                                        onClick={() => {
                                          const nextArr = [...sections];
                                          const it = nextArr[sIdx].items[iIdx];
                                          if (!it.chantiersStatuses)
                                            it.chantiersStatuses = {};
                                          if (!it.chantiersStatuses[ch]) {
                                            it.chantiersStatuses[ch] = {
                                              conforme: !isConforme,
                                              commentaire: isConforme
                                                ? it.ecartDefault || "Écart"
                                                : it.conformeDefault ||
                                                  "Sain et fonctionnel",
                                            };
                                          } else {
                                            const curMode =
                                              it.chantiersStatuses[ch].conforme;
                                            it.chantiersStatuses[ch].conforme =
                                              !curMode;
                                            it.chantiersStatuses[
                                              ch
                                            ].commentaire = !curMode
                                              ? it.conformeDefault ||
                                                "Sain et fonctionnel"
                                              : it.ecartDefault || "Écart";
                                          }

                                          // Combined state fallback calculations
                                          const chList = chsSeparated();
                                          it.conforme = chList.every(
                                            (c) =>
                                              it.chantiersStatuses?.[c]
                                                ?.conforme ?? it.conforme,
                                          );
                                          it.commentaire = chList
                                            .map((c) => {
                                              const cCom =
                                                it.chantiersStatuses?.[c]
                                                  ?.commentaire;
                                              return cCom
                                                ? `[${c}]: ${cCom}`
                                                : "";
                                            })
                                            .filter(Boolean)
                                            .join(" | ");

                                          setSections(nextArr);
                                        }}
                                        className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider flex items-center justify-center gap-1 cursor-pointer transition ${
                                          isConforme
                                            ? "bg-emerald-50 text-emerald-700 border border-emerald-100 hover:bg-emerald-100/50"
                                            : "bg-rose-50 text-rose-700 border border-rose-100 hover:bg-rose-100/50"
                                        }`}
                                      >
                                        {isConforme ? (
                                          <CheckCircle className="w-3.5 h-3.5 text-emerald-600" />
                                        ) : (
                                          <AlertTriangle className="w-3.5 h-3.5 text-rose-600" />
                                        )}
                                        {isConforme ? "Conforme" : "Écart"}
                                      </button>
                                    </div>
                                    <div>
                                      <input
                                        type="text"
                                        placeholder="Observations..."
                                        value={chStatus.commentaire || ""}
                                        onChange={(e) => {
                                          const nextArr = [...sections];
                                          const it = nextArr[sIdx].items[iIdx];
                                          if (!it.chantiersStatuses)
                                            it.chantiersStatuses = {};
                                          if (!it.chantiersStatuses[ch]) {
                                            it.chantiersStatuses[ch] = {
                                              conforme: isConforme,
                                              commentaire: e.target.value,
                                            };
                                          } else {
                                            it.chantiersStatuses[
                                              ch
                                            ].commentaire = e.target.value;
                                          }

                                          // Combine comments
                                          const chList = chsSeparated();
                                          it.commentaire = chList
                                            .map((c) => {
                                              const cCom =
                                                it.chantiersStatuses?.[c]
                                                  ?.commentaire;
                                              return cCom
                                                ? `[${c}]: ${cCom}`
                                                : "";
                                            })
                                            .filter(Boolean)
                                            .join(" | ");

                                          setSections(nextArr);
                                        }}
                                        className="w-full max-w-[150px] mx-auto text-center bg-white border border-gray-200 px-2 py-1.5 rounded-xl text-[9.5px] font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-hydro"
                                      />
                                    </div>
                                  </td>
                                );
                              })}
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>

      <button
        type="button"
        onClick={handleSave}
        className="w-full py-5 bg-hydro text-white font-black rounded-3xl shadow-xl uppercase tracking-[0.2em] hover:bg-hydro-dark active:scale-95 cursor-pointer transition-all text-xs"
      >
        {isEdit
          ? "Enregistrer les modifications"
          : "Valider et Enregistrer le Rapport de Visite"}
      </button>
    </div>
  );
}

function SettingsModule({
  user,
  setUser,
  onSuccess,
}: {
  user: UserProfile;
  setUser: (u: UserProfile) => void;
  onSuccess?: (m: string) => void;
}) {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [site, setSite] = useState(user.site);

  const [stats, setStats] = useState<StatsHeures[]>(db.getStatsHeures());
  const [locked, setLocked] = useState<LockedMonth[]>(db.getLockedMonths());
  
  const [hoursFilterSite, setHoursFilterSite] = useState<string>('TOUS');
  const [hoursFilterYear, setHoursFilterYear] = useState<string>('TOUS');

  const [monthToLock, setMonthToLock] = useState(
    new Date().toISOString().slice(0, 7),
  );
  const [siteHours, setSiteHours] = useState<Record<Site, number>>({
    SMI: 0,
    OUMEJRANE: 0,
    KOUDIA: 0,
    OUANSIMI: 0,
    "BOU-AZZER": 0,
  });

  // Site Config variables
  const [configSite, setConfigSite] = useState<Site>("SMI");
  const [currentConfig, setCurrentConfig] = useState<SiteConfig>(
    db.getSiteConfig("SMI"),
  );

  // Sync current config when selected site changes
  useEffect(() => {
    setCurrentConfig(db.getSiteConfig(configSite));
  }, [configSite]);

  // States to add new items
  const [newSector, setNewSector] = useState("");
  const [newItemCategory, setNewItemCategory] = useState(
    "Génie Minier & Soutènement",
  );
  const [newItemLabel, setNewItemLabel] = useState("");
  const [newItemConforme, setNewItemConforme] = useState("");
  const [newItemEcart, setNewItemEcart] = useState("");

  // Handlers
  const handleAddSector = () => {
    const trimmed = newSector.trim();
    if (!trimmed) return;
    if (
      currentConfig.secteurs
        .map((s) => s.toUpperCase())
        .includes(trimmed.toUpperCase())
    ) {
      alert("Ce secteur existe déjà !");
      return;
    }
    const updated: SiteConfig = {
      ...currentConfig,
      secteurs: [...currentConfig.secteurs, trimmed],
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
    setNewSector("");
    if (onSuccess)
      onSuccess(`Secteur "${trimmed}" ajouté avec succès pour ${configSite}`);
  };

  const handleDeleteSector = (secToDelete: string) => {
    if (!confirm(`Voulez-vous supprimer le secteur "${secToDelete}" ?`)) return;
    const updated: SiteConfig = {
      ...currentConfig,
      secteurs: currentConfig.secteurs.filter((s) => s !== secToDelete),
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
    if (onSuccess) onSuccess("Secteur supprimé et sauvegardé");
  };

  const handleAddChecklistItem = () => {
    const trimmedLabel = newItemLabel.trim();
    if (!trimmedLabel) return;
    const newItem: ChecklistItemConfig = {
      id: crypto.randomUUID(),
      category: newItemCategory,
      label: trimmedLabel,
      conformeDefault: newItemConforme.trim() || "Conforme",
      ecartDefault: newItemEcart.trim() || "boulonnage à planifier",
    };
    const updated: SiteConfig = {
      ...currentConfig,
      checklist: [...currentConfig.checklist, newItem],
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
    setNewItemLabel("");
    setNewItemConforme("");
    setNewItemEcart("");
    if (onSuccess) onSuccess("Point de contrôle ajouté et sauvegardé");
  };

  const handleUpdateChecklistItem = (
    id: string,
    field: "label" | "conformeDefault" | "ecartDefault" | "category",
    value: string,
  ) => {
    const updated: SiteConfig = {
      ...currentConfig,
      checklist: currentConfig.checklist.map((item) => {
        if (item.id === id) {
          return { ...item, [field]: value };
        }
        return item;
      }),
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
  };

  const handleDeleteChecklistItem = (idToDelete: string) => {
    if (!confirm("Voulez-vous supprimer ce point de contrôle ?")) return;
    const updated: SiteConfig = {
      ...currentConfig,
      checklist: currentConfig.checklist.filter(
        (item) => item.id !== idToDelete,
      ),
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
    if (onSuccess) onSuccess("Point de contrôle supprimé");
  };

  const refresh = () => {
    setStats(db.getStatsHeures());
    setLocked(db.getLockedMonths());
  };

  useEffect(() => {
    db.onChange(refresh);
  }, []);

  useEffect(() => {
    const hours = db.getStatsHeures().filter((h) => h.periode === monthToLock);
    const newSiteHours = {
      SMI: 0,
      OUMEJRANE: 0,
      KOUDIA: 0,
      OUANSIMI: 0,
      "BOU-AZZER": 0,
    };
    hours.forEach((h) => {
      newSiteHours[h.site] = h.heures;
    });
    setSiteHours(newSiteHours);
  }, [monthToLock]);

  const saveHours = () => {
    SITES.forEach((s) => {
      if (siteHours[s] > 0) {
        db.saveStatsHeure({
          id: `${s}_${monthToLock}`,
          site: s,
          periode: monthToLock,
          heures: siteHours[s],
          joursPerdus: 0,
        });
      }
    });
    refresh();
    alert("Heures enregistrées pour la période " + monthToLock);
  };

  const handleLock = () => {
    if (
      confirm(
        "Voulez-vous clore le mois " +
          monthToLock +
          " ? Cette action protégera les données contre toute modification.",
      )
    ) {
      db.lockMonth(monthToLock, user.name);
      refresh();
      if (onSuccess) onSuccess("Mois " + monthToLock + " clôturé avec succès");
    }
  };

  const handleGenerateMonthly = () => {
    const data = {
      sites: SITES,
      getSiteStats: (s: Site | "TOUS") => ({
        score: db.getSafetyScore(s),
        tf1: db.getTF1(s),
        tf2: 0,
        daysSinceLast: db.getDaysSinceLastAccident(s),
      }),
      sensibs: db
        .getSensibilisations()
        .filter((s) => s.date.startsWith(monthToLock)),
      anomalies: db
        .getAnomalies()
        .filter((a) => a.date.startsWith(monthToLock)),
      events: db.getEvenements().filter((e) => e.date.startsWith(monthToLock)),
      averts: db
        .getAvertissements()
        .filter((a) => a.date.startsWith(monthToLock)),
      plans: db.getPlanActions(),
    };
    generateMonthlyHSEReport(monthToLock, data);
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center gap-3">
        <div className="p-3 bg-slate-900 rounded-xl text-white shadow-lg">
          <Settings className="w-5 h-5" />
        </div>
        <h2 className="text-2xl font-black text-slate-900 tracking-tighter uppercase leading-none">
          Administration Système HSE
        </h2>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <User className="w-3 h-3 text-hydro" /> Mon Profil Expert
          </h3>
          <button
            onClick={() => db.login()}
            className="flex items-center gap-2 px-4 py-2 bg-white border border-slate-200 rounded-xl text-[9px] font-black text-slate-600 hover:bg-slate-50 transition-all shadow-sm"
          >
            <img
              src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg"
              alt=""
              className="w-3 h-3"
            />
            AUTHENTIFICATION GOOGLE
          </button>
        </div>
        <div className="flex items-center gap-6">
          <div className="w-16 h-16 bg-slate-900 text-hydro rounded-2xl flex items-center justify-center text-xl font-black shadow-xl">
            {name
              .split(" ")
              .map((n) => n[0])
              .join("")}
          </div>
          <div className="flex-1 space-y-4">
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">
                Nom complet
              </label>
              <input
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-slate-50 border-transparent rounded-xl px-4 py-3 text-xs font-black"
                placeholder="NOM COMPLET"
              />
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">
                Rôle HSE
              </label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as any)}
                className="w-full bg-slate-50 border-transparent rounded-xl px-4 py-3 text-[10px] font-black uppercase"
              >
                <option value="ADMIN_HSE">
                  ADMINISTRATEUR HSE (YAHYA OUZRIROU)
                </option>
                <option value="CHEF_SITE">CHEF DE SITE</option>
                <option value="INSPECTEUR">ANIMATEUR HSE / INSPECTEUR</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">
                Affectation Site
              </label>
              <select
                value={site}
                onChange={(e) => setSite(e.target.value as any)}
                className="w-full bg-slate-50 border-transparent rounded-xl px-4 py-3 text-[10px] font-black uppercase"
              >
                <option value="TOUS">TOUS LES SITES</option>
                {SITES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <button
              onClick={() => {
                setUser({ ...user, name, role, site: site as any });
                if (onSuccess)
                  onSuccess("Profil mis à jour : " + name + " (" + role + ")");
              }}
              className="w-full py-2.5 bg-hydro hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer"
            >
              Mettre à jour le profil
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
        <div className="flex items-center justify-between">
          <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
            <Clock className="w-3 h-3 text-orange-500" /> Saisie des Heures &
            Clôture
          </h3>
          <input
            type="month"
            value={monthToLock}
            onChange={(e) => setMonthToLock(e.target.value)}
            className="bg-slate-50 border-transparent rounded-lg px-3 py-1.5 text-[9px] font-black"
          />
        </div>

        <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
          {SITES.map((s) => (
            <div key={s} className="p-3 bg-slate-50 rounded-xl space-y-1">
              <p className="text-[8px] font-black text-slate-400 uppercase">
                {s}
              </p>
              <input
                type="number"
                placeholder="H. Travail"
                className="w-full bg-white border border-slate-100 rounded-lg px-3 py-2 text-[10px] font-black"
                value={siteHours[s] || 0}
                onChange={(e) =>
                  setSiteHours({
                    ...siteHours,
                    [s]: parseInt(e.target.value) || 0,
                  })
                }
              />
            </div>
          ))}
        </div>

        <div className="flex gap-2 pt-2">
          <button
            onClick={saveHours}
            className="flex-1 py-4 bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2"
          >
            <ClipboardCheck className="w-4 h-4" /> Sauver Heures
          </button>
          <button
            onClick={handleLock}
            disabled={db.isMonthLocked(monthToLock + "-01")}
            className={`flex-1 py-4 border-2 text-[9px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 transition-all ${
              db.isMonthLocked(monthToLock + "-01")
                ? "border-emerald-100 bg-emerald-50 text-emerald-500"
                : "border-slate-100 bg-white text-slate-400 hover:border-mines hover:text-mines"
            }`}
          >
            <ShieldCheck className="w-4 h-4" />{" "}
            {db.isMonthLocked(monthToLock + "-01")
              ? "MOIS CLÔTURÉ"
              : "CLÔTURER MOIS"}
          </button>
        </div>
      </div>

      {/* Dynamic tracking list for entered hours & locked status */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
          <div className="space-y-1">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <ClipboardCheck className="w-3.5 h-3.5 text-mines" /> Historique des Saisies & Clôtures
            </h3>
            <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
              Consulter, filtrer et gérer les heures de travail par chantier
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {/* Filter by Site */}
            <select
              value={hoursFilterSite}
              onChange={(e) => setHoursFilterSite(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[9px] font-black uppercase text-slate-700 outline-none"
            >
              <option value="TOUS">CHANTIER: TOUS</option>
              {SITES.map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            {/* Filter by Year */}
            <select
              value={hoursFilterYear}
              onChange={(e) => setHoursFilterYear(e.target.value)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[9px] font-black uppercase text-slate-700 outline-none"
            >
              <option value="TOUS">ANNÉE: TOUTES</option>
              <option value="2026">2026</option>
              <option value="2025">2025</option>
              <option value="2024">2024</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto rounded-2xl border border-slate-100">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-100">
                <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Chantier</th>
                <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Période</th>
                <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Heures de Travail</th>
                <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Statut Clôture</th>
                {user.role === 'ADMIN_HSE' && <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider text-right">Actions</th>}
              </tr>
            </thead>
            <tbody>
              {stats.filter(s => {
                const sSite = hoursFilterSite === 'TOUS' || s.site === hoursFilterSite;
                const sYear = hoursFilterYear === 'TOUS' || s.periode.startsWith(hoursFilterYear);
                return sSite && sYear;
              }).sort((a,b) => b.periode.localeCompare(a.periode) || a.site.localeCompare(b.site))
              .map((st) => {
                const isLocked = locked.some(l => l.periode === st.periode);
                return (
                  <tr key={st.id} className="border-b border-slate-50 hover:bg-slate-50/50 transition-colors">
                    <td className="py-3 px-4 text-xs font-black text-slate-900">{st.site}</td>
                    <td className="py-3 px-4 text-xs font-medium text-slate-600 font-mono">{st.periode}</td>
                    <td className="py-3 px-4 text-xs font-black text-slate-800">{st.heures.toLocaleString()} h</td>
                    <td className="py-3 px-4">
                      {isLocked ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-600 text-[8px] font-black uppercase tracking-wider">
                          <CheckCircle className="w-3 h-3" /> Clôturé
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-orange-50 text-orange-600 text-[8px] font-black uppercase tracking-wider">
                          <Clock className="w-3 h-3" /> Disponible
                        </span>
                      )}
                    </td>
                    {user.role === 'ADMIN_HSE' && (
                      <td className="py-3 px-4 text-right">
                        <button
                          disabled={isLocked}
                          onClick={async () => {
                            if (window.confirm(`Voulez-vous supprimer l'enregistrement des heures de ${st.site} pour ${st.periode} ?`)) {
                              await db.deleteStatsHeure(st.id);
                              refresh();
                              if (onSuccess) onSuccess("Enregistrement d'heures supprimé.");
                            }
                          }}
                          className={`p-1.5 rounded-lg border transition-all ${
                            isLocked 
                              ? 'border-slate-100 text-slate-200 cursor-not-allowed' 
                              : 'border-rose-150 text-rose-555 hover:bg-rose-50 border-rose-200'
                          }`}
                          title={isLocked ? "Verrouillé car le mois est clôturé" : "Supprimer"}
                        >
                          <Trash2 className="w-3.5 h-3.5 text-rose-500" />
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
              {stats.filter(s => {
                const sSite = hoursFilterSite === 'TOUS' || s.site === hoursFilterSite;
                const sYear = hoursFilterYear === 'TOUS' || s.periode.startsWith(hoursFilterYear);
                return sSite && sYear;
              }).length === 0 && (
                <tr>
                  <td colSpan={user.role === 'ADMIN_HSE' ? 5 : 4} className="py-8 text-center text-[10px] text-slate-400 font-bold uppercase italic">
                    Aucune saisie d'heures trouvée pour les filtres sélectionnés
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Dynamic Sectors and Checklists Config Panel */}
      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-8">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-5">
          <div className="space-y-1">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <Settings className="w-3.5 h-3.5 text-mines" /> Paramétrage des
              Visites de Terrains
            </h3>
            <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
              Zones de travail & Points de contrôle critiques
            </p>
          </div>

          {/* Site tabs selector */}
          <div className="flex flex-wrap gap-1 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
            {SITES.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setConfigSite(s)}
                className={`px-4 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl transition ${
                  configSite === s
                    ? "bg-slate-900 text-white shadow-sm"
                    : "text-slate-500 hover:text-slate-900 hover:bg-slate-200/50"
                }`}
              >
                {s}
              </button>
            ))}
          </div>
        </div>

        {/* Secteurs (Zones) Area */}
        <div className="space-y-4">
          <h4 className="text-[10px] font-black text-mines uppercase tracking-wider flex items-center gap-2 px-1">
            <MapPin className="w-3 h-3" /> Secteurs de la Mine ({configSite})
          </h4>

          <div className="flex flex-wrap gap-2">
            {currentConfig.secteurs.map((sec, idx) => (
              <span
                key={idx}
                className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl text-[10px] font-bold uppercase transition hover:bg-rose-50 hover:text-rose-600 cursor-pointer group"
                onClick={() => handleDeleteSector(sec)}
                title="Cliquer pour supprimer"
              >
                {sec}
                <Trash2 className="w-3.5 h-3.5 text-slate-400 group-hover:text-rose-500" />
              </span>
            ))}
            {currentConfig.secteurs.length === 0 && (
              <p className="text-[10px] text-slate-400 font-bold uppercase italic p-1">
                Aucun secteur configuré pour ce chantier
              </p>
            )}
          </div>

          <div className="flex gap-2 max-w-md pt-1">
            <input
              type="text"
              placeholder="Ex: IMITER 2, IMITER EST..."
              value={newSector}
              onChange={(e) => setNewSector(e.target.value)}
              className="flex-1 bg-slate-50 border border-slate-150 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-mines text-slate-800"
            />
            <button
              onClick={handleAddSector}
              className="px-4 py-2.5 bg-slate-800 text-white text-[9px] font-black uppercase tracking-wider rounded-xl flex items-center gap-1.5 hover:bg-slate-900 active:scale-95 transition"
            >
              <Plus className="w-3.5 h-3.5" /> Ajouter
            </button>
          </div>
        </div>

        {/* Checklists Area */}
        <div className="space-y-6 pt-4 border-t border-slate-50">
          <h4 className="text-[10px] font-black text-mines uppercase tracking-wider flex items-center gap-2 px-1">
            <CheckCircle className="w-3 h-3" /> Grille de Contrôle ({configSite}
            )
          </h4>

          {/* Checklist Items list inline-editable */}
          <div className="space-y-4">
            {/* Group checklist by categories */}
            {[
              "Aérage & Environnement",
              "Génie Minier & Soutènement",
              "Matériels & Équipements de Sécurité",
              "Risques Généraux",
            ].map((cat) => {
              const catItems = currentConfig.checklist.filter(
                (item) => item.category === cat,
              );
              return (
                <div
                  key={cat}
                  className="space-y-2 bg-slate-50/70 p-4 rounded-3xl border border-slate-100"
                >
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest pl-1">
                    {cat}
                  </p>

                  <div className="space-y-2">
                    {catItems.map((item) => (
                      <div
                        key={item.id}
                        className="bg-white p-3 rounded-2xl border border-slate-150 flex flex-col sm:flex-row items-stretch sm:items-center gap-3"
                      >
                        {/* Point Label */}
                        <div className="flex-1 min-w-[200px]">
                          <input
                            type="text"
                            value={item.label}
                            onChange={(e) =>
                              handleUpdateChecklistItem(
                                item.id,
                                "label",
                                e.target.value,
                              )
                            }
                            className="w-full bg-transparent border-b border-transparent hover:border-slate-200 focus:border-slate-400 focus:outline-none text-xs font-black text-slate-800 uppercase"
                          />
                        </div>

                        {/* Default comments */}
                        <div className="flex flex-col sm:flex-row gap-2">
                          <div className="flex items-center gap-1 bg-emerald-50 px-2.5 py-1 rounded-xl">
                            <span className="text-[8px] font-black text-emerald-600 uppercase">
                              OUI:
                            </span>
                            <input
                              type="text"
                              value={item.conformeDefault}
                              onChange={(e) =>
                                handleUpdateChecklistItem(
                                  item.id,
                                  "conformeDefault",
                                  e.target.value,
                                )
                              }
                              className="bg-transparent border-0 focus:ring-0 p-0 text-[10px] font-bold text-emerald-800 w-28 placeholder-emerald-400/60"
                              placeholder="Conforme"
                            />
                          </div>

                          <div className="flex items-center gap-1 bg-red-50 px-2.5 py-1 rounded-xl">
                            <span className="text-[8px] font-black text-red-600 uppercase">
                              NON:
                            </span>
                            <input
                              type="text"
                              value={item.ecartDefault}
                              onChange={(e) =>
                                handleUpdateChecklistItem(
                                  item.id,
                                  "ecartDefault",
                                  e.target.value,
                                )
                              }
                              className="bg-transparent border-0 focus:ring-0 p-0 text-[10px] font-bold text-red-800 w-28 placeholder-red-400/60"
                              placeholder="Écart"
                            />
                          </div>
                        </div>

                        {/* Actions */}
                        <button
                          type="button"
                          onClick={() => handleDeleteChecklistItem(item.id)}
                          className="p-2 text-slate-400 hover:text-red-600 transition self-center"
                          title="Supprimer ce point"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                    {catItems.length === 0 && (
                      <p className="text-[9px] text-slate-400 italic pl-1">
                        Aucun point de contrôle pour cette catégorie
                      </p>
                    )}
                  </div>
                </div>
              );
            })}
          </div>

          {/* Form to add point */}
          <div className="bg-slate-50/70 p-5 rounded-[2rem] border border-slate-100 space-y-4">
            <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider">
              Ajouter un nouveau point de contrôle
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="text-[8px] font-black text-slate-400 uppercase pl-1">
                  Libellé / Point de contrôle
                </label>
                <input
                  type="text"
                  placeholder="Ex: Carré four boulonné"
                  value={newItemLabel}
                  onChange={(e) => setNewItemLabel(e.target.value)}
                  className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[8px] font-black text-slate-400 uppercase pl-1">
                  Catégorie
                </label>
                <select
                  value={newItemCategory}
                  onChange={(e) => setNewItemCategory(e.target.value)}
                  className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-black uppercase"
                >
                  <option value="Aérage & Environnement">
                    Aérage & Environnement
                  </option>
                  <option value="Génie Minier & Soutènement">
                    Génie Minier & Soutènement
                  </option>
                  <option value="Matériels & Équipements de Sécurité">
                    Matériels & Équipements de Sécurité
                  </option>
                  <option value="Risques Généraux">Risques Généraux</option>
                </select>
              </div>

              <div className="space-y-1">
                <label className="text-[8px] font-black text-emerald-600 uppercase pl-1">
                  Texte automatique si OUI (Conforme)
                </label>
                <input
                  type="text"
                  placeholder="Ex: Boulonné"
                  value={newItemConforme}
                  onChange={(e) => setNewItemConforme(e.target.value)}
                  className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[8px] font-black text-red-600 uppercase pl-1">
                  Texte automatique si NON (Écart)
                </label>
                <input
                  type="text"
                  placeholder="Ex: Boulonnage à planifier"
                  value={newItemEcart}
                  onChange={(e) => setNewItemEcart(e.target.value)}
                  className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none"
                />
              </div>
            </div>

            <button
              onClick={handleAddChecklistItem}
              className="px-4 py-2 bg-slate-800 text-white text-[9px] font-black uppercase tracking-wider rounded-xl hover:bg-slate-900 transition flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Enregistrer ce point de contrôle
            </button>
          </div>
        </div>
      </div>

      <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
        <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
          <FileDown className="w-3 h-3 text-mines" /> Rapports HSE Officiels
        </h3>
        <button
          onClick={handleGenerateMonthly}
          className="w-full py-6 bg-mines text-white text-[10px] font-black uppercase tracking-widest rounded-[2rem] shadow-xl shadow-mines/20 flex items-center justify-center gap-4 transition-transform active:scale-95"
        >
          <FileText className="w-6 h-6" /> Générer Rapport Mensuel Professionnel
        </button>
        <p className="text-[8px] text-slate-400 font-bold uppercase text-center italic">
          Priorité Sécurité & Excellence Opérationnelle -{" "}
          <span className="text-sky-400">Hydro</span>
          <span className="text-red-900">Mines</span> Group
        </p>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 space-y-4">
        <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest px-2">
          Tableau des KPIs ({monthToLock})
        </h4>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[10px]">
            <thead>
              <tr className="border-b border-slate-50 text-slate-400">
                <th className="py-2 font-black uppercase tracking-widest">
                  Site
                </th>
                <th className="py-2 font-black uppercase tracking-widest text-center">
                  Score Sécurité
                </th>
                <th className="py-2 font-black uppercase tracking-widest text-center">
                  Taux Fréquence
                </th>
                <th className="py-2 font-black uppercase tracking-widest text-center">
                  J. Sans Acc.
                </th>
              </tr>
            </thead>
            <tbody>
              {SITES.map((s) => (
                <tr key={s} className="border-b border-slate-50 last:border-0">
                  <td className="py-3 font-black text-slate-800">{s}</td>
                  <td className="py-3 text-center font-black text-emerald-600">
                    {db.getSafetyScore(s)} %
                  </td>
                  <td className="py-3 text-center font-black text-slate-600">
                    {db.getTF1(s)}
                  </td>
                  <td className="py-3 text-center font-black text-emerald-500">
                    {db.getDaysSinceLastAccident(s)} j
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// --- UTILS: COMPRESSION D'IMAGE POUR FIRESTORE ---
/**
 * Compresse une image Base64 en utilisant l'API Canvas de manière asynchrone.
 * Requis pour s'assurer que les documents Firestore ne dépassent jamais la limite physique de 1 Mo.
 */
function compressImage(base64Str: string, maxWidth = 800, maxHeight = 600, quality = 0.7): Promise<string> {
  return new Promise((resolve) => {
    if (!base64Str || !base64Str.startsWith("data:image/")) {
      resolve(base64Str);
      return;
    }
    const img = new Image();
    img.src = base64Str;
    img.onload = () => {
      let width = img.width;
      let height = img.height;

      if (width > height) {
        if (width > maxWidth) {
          height = Math.round((height * maxWidth) / width);
          width = maxWidth;
        }
      } else {
        if (height > maxHeight) {
          width = Math.round((width * maxHeight) / height);
          height = maxHeight;
        }
      }

      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(base64Str);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      try {
        const url = canvas.toDataURL("image/jpeg", quality);
        resolve(url);
      } catch (e) {
        resolve(base64Str);
      }
    };
    img.onerror = () => {
      resolve(base64Str);
    };
  });
}

// --- MODULE 1: SENSIBILISATION (DIALOGUES DE SÉCURITÉ) ---
function SensibilisationModule() {
  const [showForm, setShowForm] = useState(false);
  const [search, setSearch] = useState("");
  const [filterSite, setFilterSite] = useState<string>("TOUS");
  const [items, setItems] = useState<Sensibilisation[]>(
    db.getSensibilisations(),
  );

  const refresh = () => setItems(db.getSensibilisations());

  useEffect(() => {
    db.onChange(refresh);
  }, []);

  const filteredItems = items
    .filter((item) => filterSite === "TOUS" || item.site === filterSite)
    .filter((item) => item.theme.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => b.date.localeCompare(a.date));

  const updateStatus = (
    id: string,
    statut: "A FAIRE" | "EN COURS" | "FAIT",
  ) => {
    db.updateSensibilisation(id, { statut });
    refresh();
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase font-tech leading-none">
          Dialogues de sécurité
        </h2>
        <button
          onClick={() => setShowForm(true)}
          className="w-14 h-14 bg-mines text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all"
        >
          <Plus className="w-8 h-8 font-black" />
        </button>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            placeholder="RECHERCHER UNE CAUSERIE..."
            className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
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
      </div>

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
                <PDFDownloadLink
                  generateFn={() => generateSensibilisationPDF(item, true)}
                  filename={`TBT_${(item.theme || 'thematique').replace(/[\/\\?%*:|"<>]/g, '_')}_${item.site || 'site'}.pdf`}
                  className="relative overflow-hidden flex items-center gap-2 px-5 py-3 bg-white text-slate-800 border border-slate-200/80 rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-sm hover:shadow-md hover:border-slate-300 transition-all cursor-pointer group active:scale-95 shrink-0"
                >
                  {/* Continuous white/sky luminous sweep effect */}
                  <motion.div
                    className="absolute inset-0 w-[200%] h-full bg-gradient-to-r from-transparent via-white/80 via-sky-100/40 via-white/80 to-transparent -skew-x-12"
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
                    alt="Preuve terrain photoraphique de sensibilisation"
                    referrerPolicy="no-referrer"
                  />
                </div>
              )}

              <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                <BookOpen className="w-24 h-24" />
              </div>
            </motion.div>
          )}
        />
      </div>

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
                  onClick={() => setShowForm(false)}
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black text-xl hover:bg-white/30 transition-all shadow-lg"
                >
                  ✕
                </button>
              </div>
              <SensibilisationForm
                onSuccess={() => {
                  setShowForm(false);
                  refresh();
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

const THEME_PRESETS: Record<string, { risques: string[]; prevention: string[]; urgence: string }> = {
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
    urgence: "HydroMines exige un retrait instantané face à tout bruit suspect de la roche au front. Ne travaillez jamais seul ou sous une zone non purgée !"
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
    urgence: "Chez HydroMines, pas de consignation, pas de travail ! Verrouiller les énergies à la source est notre absolue loi de sécurité active."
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
  "Stabilité des haldes et versements": {
    risques: [
      "Rupture de talus extérieur ou glissement en masse suite à des pluies ou surcharges.",
      "Basculement du dumper lors du déchargement sur une falaise friable ou instable.",
      "Déstabilisation du terrain de fondation sous le poids élevé des chargeurs en action."
    ],
    prevention: [
      "Conserver un merlon de retenue solide à la crête, d'au moins la mi-hauteur des pneus.",
      "Déverser impérativement les matériaux en retrait de la bordure et pousser au bouteur.",
      "Observer quotidiennement l'apparition d'éventuelles fissures de traction à la crête."
    ],
    urgence: "Si des crevasses ou des affaissements anormaux se forment à la crête active, stoppez instantanément la co-activité et évacuez les abords."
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
  "Gestion des effluents et huiles usagées": {
    risques: [
      "Infiltration irrémédiable d'hydrocarbures altérant la qualité de l'eau souterraine.",
      "Accumulation de graisses combustibles à proximité des zones de mécanique du fond.",
      "Chutes et glissades de compagnons par pellicule d'huile projetée sur la piste."
    ],
    prevention: [
      "Placer des plateaux et cuves d'égouttage sous les engins lors de chaque vidange.",
      "Entreposer tous les fûts de liquides techniques dans les zones de rétention étanches.",
      "Épandre des absorbants d'origine minérale sur toute flaque résiduelle décelée."
    ],
    urgence: "Notre de devoir de mineur intègre la protection de la nappe hydraulique. Contenez toute fuite d'huile d'engin par de la sciure !"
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
      "Projections de minerais propulsés à haute énergie par le tir de développement.",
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

function SensibilisationForm({ onSuccess }: { onSuccess: () => void }) {
  const [data, setData] = useState<Partial<Sensibilisation>>({
    site: "SMI",
    date: new Date().toISOString().slice(0, 16),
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
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customFieldsTouched, setCustomFieldsTouched] = useState({
    esprit: false,
    risques: false,
    prevention: false,
    urgence: false,
  });

  const [lastTheme, setLastTheme] = useState<string>("Soutènement de galeries");

  // Charger le thème discuté lors de la dernière sensibilisation
  useEffect(() => {
    try {
      const all = db.getSensibilisations();
      if (all && all.length > 0) {
        const sorted = [...all].sort((a, b) => b.date.localeCompare(a.date));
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

  const defaultEsprit = `• CADRE & CONTEXTE DE LA SÉANCE :
Dans le cadre de l'animation active de notre culture « Zéro Accident » chez HYDROMINES, nous avons tenu notre causerie hebdomadaire sur le thème prioritaire : « ${data.theme || ""} ». La séance du ${formattedDate} à ${formattedTime} GMT s'est déroulée de manière interactive et constructive pour un retour d'expérience optimal. Nous avons débuté par une récapitulation des engagements pris lors du thème précédent (« ${lastTheme} ») afin d'assurer un suivi continu et robuste de nos actions Sécurité sur le terrain.

• ANIMATION & ÉCHANGES PARTICIPATIFS :
La séance s'est tenue en présence de ${data.presents || 0} agents de poste. Les discussions ont favorisé une prise de parole libre et proactive de la part de l'ensemble de l'équipe. Chacun a pu contribuer activement en partageant ses observations opérationnelles directes et ses remarques pragmatiques sur les meilleures pratiques de terrain.`;

  const preset = THEME_PRESETS[data.theme || ""] || null;

  const defaultRisques = preset
    ? `⚠️ DIAGNOSTIC DES RISQUES MAJEURS & IMPACTS SÉCURITÉ :
• Danger ou menace principale identifiée : ${preset.risques[0]}
• Facteur d'exposition ou action risquée au chantier : ${preset.risques[1]}
• Impact redouté sur la santé et l'intégrité de l'agent : ${preset.risques[2] || "Non spécifié"}`
    : `⚠️ DIAGNOSTIC DES RISQUES MAJEURS & IMPACTS SÉCURITÉ :
• Danger ou menace principale identifiée : Risque majeur de chute de roches, glissement de blocs ou éboulis depuis le toit ou les parements.
• Facteur d'exposition ou action risquée au chantier : Travail actif sous toit non purgé, manque de vigilance ou coactivité mal régulée au front.
• Impact redouté sur la santé et l'intégrité de l'agent : Blessures corporelles graves par écrasement matériel, choc physique direct, ou lésions articulaires sévères.`;

  const defaultPrevention = preset
    ? `🔍 BARRIÈRES DE DÉFENSE & DISPOSITIFS DE MAÎTRISE :
• Élimination collective (Sécurisation de la zone) : ${preset.prevention[0]}
• Consigne opérationnelle systématique : ${preset.prevention[1]}
• Protection individuelle et auto-contrôle de l'agent : ${preset.prevention[2] || "Non spécifié"}`
    : `🔍 BARRIÈRES DE DÉFENSE & DISPOSITIFS DE MAÎTRISE :
• Élimination collective (Sécurisation de la zone) : Foration et arrosage systématique de la zone pour tasser la poussière, couplés à une purge soignée et rigoureuse.
• Consigne opérationnelle systématique : Respect rigoureux du plan géotechnique et pose rapide de soutènement adéquat (Split Set, grillage).
• Protection individuelle et auto-contrôle de l'agent : Signalement en temps réel de toute anomalie détectée au chef de section et port strict et continu des EPI adéquats.`;

  const defaultUrgence = preset
    ? `🚨 CONDUITE À TENIR EN CAS D'URGENCE & ENGAGEMENTS :
• Consignes de repli immédiates : ${preset.urgence}
• Engagement collectif de l'équipe : Nous réaffirmons formellement notre devoir de vigilance partagée et notre autonomie d'exercice de notre droit de retrait en cas de situation à risque non maîtrisée.`
    : `🚨 CONDUITE À TENIR EN CAS D'URGENCE & ENGAGEMENTS :
• Consignes de repli immédiates : Face à un bruit suspect ou vibrations anormales, arrêt immédiat du travail, repli ordonné sous une zone consolidée sûre et alerte instantanée de l'ingénieur de quart ou superviseur HSE.
• Engagement collectif de l'équipe : Nous réaffirmons formellement notre devoir de vigilance partagée et notre autonomie d'exercice de notre droit de retrait en cas de situation à risque non maîtrisée.`;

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
        ...prev.details!,
        [field]: val,
      },
    }));
  };

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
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
    if (!data.site || !data.theme) {
      alert("ERREUR : Le site et le thème sont obligatoires.");
      return;
    }

    setIsSubmitting(true);

    try {
      const newItem: Sensibilisation = {
        id: crypto.randomUUID(),
        site: data.site as Site,
        date: data.date!,
        theme: data.theme!,
        duree: data.duree!,
        presents: data.presents!,
        statut: (data.statut as any) || "FAIT",
        details: data.details as any,
        photo: data.photo,
        synced: false,
      };

      db.addSensibilisation(newItem);
      generateSensibilisationPDF(newItem);
      onSuccess();
    } catch (err) {
      alert("Erreur lors de l'enregistrement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-6 bg-white rounded-t-3xl shadow-inner max-w-4xl mx-auto">
      <h2 className="text-xl font-bold flex items-center gap-3 text-gray-800">
        <BookOpen className="text-hydro" /> Nouvelle Sensibilisation
      </h2>

      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
              Site HYDROMINES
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
            Thématique abordée
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800"
            value={data.theme}
            onChange={(e) => setData({ ...data, theme: e.target.value })}
          >
            {THEMES.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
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

        {/* Plan en 4 étapes Hydromine */}
        <div className="space-y-4 pt-4 border-t border-gray-50">
          <p className="text-[10px] font-black text-hydro uppercase tracking-widest leading-none">
            Standard de Sensibilisation en 4 Étapes
          </p>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-hydro">🛡️</span> 1. Esprit de sécurité
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Nous nous sommes réunis..."
              value={data.details?.esprit}
              onChange={(e) => handleDetailChange('esprit', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-red-500">⚠️</span> 2. Analyse des Risques du Sujet
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Dangers et risques identifiés..."
              value={data.details?.risques}
              onChange={(e) => handleDetailChange('risques', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-emerald-600">🔍</span> 3. Actions de Prévention & Consignes
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Règles de sécurité et actions de prévention active..."
              value={data.details?.prevention}
              onChange={(e) => handleDetailChange('prevention', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-amber-600">🚨</span> 4. Conduite à Tenir en Cas d'Urgence
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Engagement permanent ou réflexe d'urgence..."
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

        <button
          onClick={handleSave}
          disabled={isSubmitting}
          className="w-full py-5 bg-hydro text-white font-black rounded-2xl shadow-xl shadow-hydro/30 active:scale-95 transition-all mt-6 uppercase tracking-widest flex items-center justify-center gap-2"
        >
          {isSubmitting ? "Enregistrement..." : <>AJOUTER & GÉNÉRER PDF</>}
        </button>
      </div>
    </div>
  );
}

function LawModule() {
  const [laws] = useState<LegalReference[]>(LAWS_DATA);
  const [filter, setFilter] = useState<LawCategory | "TOUS">("TOUS");
  const [search, setSearch] = useState("");

  // Charger la conformité interactive depuis le stockage local ou les valeurs par défaut
  const [complianceStates, setComplianceStates] = useState<
    Record<string, boolean>
  >(() => {
    const saved = localStorage.getItem("hydromines_laws_compliance");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Ignorer l'erreur
      }
    }
    const initial: Record<string, boolean> = {};
    LAWS_DATA.forEach((l) => {
      initial[l.id] = l.isCompliant;
    });
    return initial;
  });

  const [checkedPoints, setCheckedPoints] = useState<
    Record<string, Record<number, boolean>>
  >(() => {
    const saved = localStorage.getItem("hydromines_laws_points");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        // Ignorer l'erreur
      }
    }
    return {};
  });

  const toggleCompliance = (id: string) => {
    const updated = { ...complianceStates, [id]: !complianceStates[id] };
    setComplianceStates(updated);
    localStorage.setItem("hydromines_laws_compliance", JSON.stringify(updated));
  };

  const togglePoint = (lawId: string, idx: number) => {
    const lawPoints = { ...(checkedPoints[lawId] || {}) };
    lawPoints[idx] = !lawPoints[idx];
    const updated = { ...checkedPoints, [lawId]: lawPoints };
    setCheckedPoints(updated);
    localStorage.setItem("hydromines_laws_points", JSON.stringify(updated));

    // Si tous les points clés (4 points) sont cochés, on valide automatiquement la conformité
    const law = laws.find((l) => l.id === lawId);
    if (law) {
      const allChecked = law.keyPoints.every((_, i) => lawPoints[i]);
      if (allChecked && !complianceStates[lawId]) {
        const nextCompliance = { ...complianceStates, [lawId]: true };
        setComplianceStates(nextCompliance);
        localStorage.setItem(
          "hydromines_laws_compliance",
          JSON.stringify(nextCompliance),
        );
      }
    }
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

  // Statistiques de conformité dynamiques
  const totalCount = laws.length;
  const compliantCount = laws.filter((l) => complianceStates[l.id]).length;
  const complianceScore =
    totalCount > 0 ? (compliantCount / totalCount) * 100 : 100;

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      {/* 1. Header Section - 100% White Background with Sky Blue & Red Touches */}
      <div className="bg-white border-t-8 border-t-hydro rounded-[2.5rem] p-8 shadow-sm space-y-6 relative overflow-hidden">
        {/* Top brand line representing sky blue (hydro) & deep red (mines) */}
        <div className="absolute top-0 left-0 w-2/3 h-1 bg-hydro" />
        <div className="absolute top-0 right-0 w-1/3 h-1 bg-mines" />

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <span className="text-[9px] font-black bg-mines/10 text-mines px-3.5 py-1.5 rounded-full uppercase tracking-widest font-tech">
                Standard Haute Sécurité d'Hydromine
              </span>
              <span className="text-[9px] font-black bg-hydro/10 text-hydro px-3.5 py-1.5 rounded-full uppercase tracking-widest font-tech">
                Plateforme Juridique Active
              </span>
            </div>
            <div>
              <h2 className="text-4xl font-extrabold text-slate-900 tracking-tighter uppercase font-tech leading-none flex items-center gap-4">
                <Scale className="w-9 h-9 text-hydro" /> Référentiel Légal
              </h2>
              <p className="text-slate-500 font-medium max-w-3xl text-sm mt-3 leading-relaxed">
                La conformité réglementaire est le socle de la culture{" "}
                <span className="font-bold text-mines">
                  "Zéro Accident" de هيدرومين
                </span>
                . Ce portail interactif synthétise les textes majeurs de la
                législation marocaine (Code Minier, Règlement des Mines, Lois
                sur l'Eau) et offre des outils d'audit terrain en temps réel.
              </p>
            </div>
          </div>

          {/* Dynamic score card in header */}
          <div className="flex flex-col sm:flex-row items-stretch gap-4 shrink-0">
            <div className="p-5 bg-slate-50 rounded-3xl border border-slate-100 flex items-center gap-4">
              <div
                className={`w-14 h-14 rounded-2xl flex items-center justify-center font-tech font-black text-xl shadow-inner ${complianceScore >= 80 ? "bg-emerald-100 text-emerald-800" : "bg-amber-100 text-amber-800"}`}
              >
                {Math.round(complianceScore)}%
              </div>
              <div>
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                  Taux de Conformité
                </p>
                <p className="text-xs font-bold text-slate-800 mt-1">
                  {compliantCount} / {totalCount} Textes Validés
                </p>
                <p className="text-[9px] text-slate-400 font-medium">
                  Auto-évaluation interactive
                </p>
              </div>
            </div>

            <button
              onClick={() =>
                generateLegalAuditPDF(laws, complianceStates, complianceScore)
              }
              className="px-6 py-4 bg-slate-950 text-white font-black rounded-3xl shadow-xl shadow-slate-900/10 hover:bg-mines hover:shadow-mines/10 active:scale-95 transition-all text-xs uppercase tracking-widest flex items-center justify-center gap-2 border-b-4 border-b-slate-950 shrink-0"
            >
              <FileDown className="w-5 h-5 text-hydro animate-pulse" />
              <span>Générer Bilan (PDF)</span>
            </button>
          </div>
        </div>

        {/* Bilingual Arabic Rule 4 inclusion in header */}
        <div
          className="border-t border-slate-100 pt-5 flex flex-col md:flex-row items-center justify-between gap-4"
          dir="rtl"
        >
          <div className="text-right space-y-1">
            <p className="text-xl font-extrabold text-slate-900 leading-tight">
              المنصة القانونية والمطابقة التنظيمية - هيدرومين
            </p>
            <p className="text-xs font-bold text-slate-400">
              إدارة معايير السلامة المهنية، القوانين المائية والتحكم في مخاطر
              تساقط الأحجار بالوسط المنجمي
            </p>
          </div>
          <div className="text-[10px] font-mono text-slate-400 tracking-wider font-semibold">
            HYDROMINES HSE COMPLIANCE STANDARD v2.1
          </div>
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
                  {complianceStates[law.id] ? (
                    <span className="text-[9px] font-black bg-emerald-50 text-emerald-600 px-3 py-1.5 rounded-full flex items-center gap-2 border border-emerald-100 italic">
                      <ShieldCheck className="w-3.5 h-3.5" /> CONFORME
                    </span>
                  ) : (
                    <span className="text-[9px] font-black bg-amber-50 text-amber-600 px-3 py-1.5 rounded-full flex items-center gap-2 border border-amber-100 italic">
                      <AlertTriangle className="w-3.5 h-3.5" /> ÉCART IDENTIFIÉ
                    </span>
                  )}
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
                <div className="bg-sky-50 p-6 rounded-[2rem] border border-sky-100/50 flex-1 relative">
                  <div className="absolute top-6 right-6 opacity-10">
                    <HelpCircle className="w-12 h-12 text-sky-900" />
                  </div>
                  <p className="text-[10px] font-black text-sky-600 uppercase tracking-[0.2em] mb-4 italic font-tech">
                    Synthèse Décisionnelle
                  </p>
                  <p className="text-[13px] font-semibold text-slate-800 leading-relaxed italic relative z-10">
                    "{law.decisionSummary}"
                  </p>
                </div>

                {/* Audit toggle trigger */}
                <div className="p-4 rounded-[2rem] border flex items-center justify-between gap-4 transition-all bg-slate-50 border-slate-100">
                  <div className="space-y-1">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                      Diagnostic Audit
                    </p>
                    <p
                      className={`text-xs font-bold font-tech mt-1 ${complianceStates[law.id] ? "text-emerald-600" : "text-amber-600"}`}
                    >
                      {complianceStates[law.id]
                        ? "CONFORME (CONTRÔLE OK)"
                        : "ÉCART / ACTION REQUIS"}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleCompliance(law.id)}
                    className={`px-4 py-2.5 rounded-xl font-bold text-[9px] uppercase tracking-widest transition-all ${complianceStates[law.id] ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/10" : "bg-amber-100 text-amber-800 border border-amber-200"}`}
                  >
                    {complianceStates[law.id] ? "✓ Validé" : "⚠ Déclarer Écart"}
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        ))}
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
              <div className="absolute top-0 right-0 p-4 opacity-5 group-hover:opacity-10 transition-opacity">
                <Wind className="w-24 h-24 text-red-900" />
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Expert Advice Section */}
      <div className="bg-sky-900 p-12 rounded-[3.5rem] text-white relative overflow-hidden">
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
            <div className="space-y-4 text-sky-100 font-medium leading-relaxed">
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

function SafetyFlashCard({ flash }: { flash: SafetyFlash }) {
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
          <div className="bg-sky-50/30 p-4 rounded-2xl border border-sky-100">
            <p className="text-[8px] font-black text-sky-600 uppercase tracking-widest mb-1">
              Point de Contrôle
            </p>
            <p className="text-[10px] font-bold text-sky-800 leading-tight italic">
              <span className="mr-2">🔍</span> {flash.controlPoint}
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function ThemeDeepDive({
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
                              ? "Discours de l'Animateur HYDROMINES"
                              : "خطاب منشط السلامة هيدرومين"}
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
                      Indicateurs de Performance (KPIs)
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
                      {theme.fullSensitisation?.kpis.map((kpi, i) => (
                        <div
                          key={i}
                          className="bg-slate-50 p-6 rounded-3xl border border-slate-100 text-center hover:bg-slate-100 transition-all"
                        >
                          <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">
                            {kpi.label}
                          </p>
                          <p className="text-4xl font-black text-slate-900 tracking-tighter">
                            {kpi.value}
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
                    <History className="w-6 h-6 text-sky-500" /> Méthodes de
                    Travail
                  </h4>
                  <div className="space-y-4">
                    {theme.goldenRules.map((rule, idx) => (
                      <div
                        key={idx}
                        className="p-6 bg-sky-50/50 rounded-[2rem] border border-sky-100 flex items-start gap-4"
                      >
                        <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center shrink-0 font-black text-sky-600 text-xs shadow-sm">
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
                            <span className="text-[9px] font-black text-sky-600 uppercase tracking-widest">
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
            <span className="text-sky-400 font-extrabold uppercase tracking-tighter">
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

function SafetyQuiz({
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

function SafetyCultureModule() {
  const [flashes] = useState<SafetyFlash[]>(SAFETY_FLASHES);
  const [tools] = useState<SafetyToolTemplate[]>(SAFETY_TOOLS);
  const [enrichedThemes] = useState<EnrichedSafetyTheme[]>(ENRICHED_THEMES);
  const [search, setSearch] = useState("");
  const [activeSubTab, setActiveSubTab] = useState<
    "EXPERTISE" | "FLASH" | "TOOLS"
  >("EXPERTISE");
  const [selectedTheme, setSelectedTheme] =
    useState<EnrichedSafetyTheme | null>(null);

  // Simulated badges based on quiz performance
  const badges = [
    { id: "1", name: "Expert Purge", icon: "⛏️", unlocked: true },
    { id: "2", name: "Gardien Gaz", icon: "🎭", unlocked: true },
    { id: "3", name: "Maître LOTO", icon: "🔒", unlocked: false },
    { id: "4", name: "Vigilant Engins", icon: "🚜", unlocked: false },
  ];

  const filteredFlashes = flashes.filter(
    (f) =>
      f.theme.toLowerCase().includes(search.toLowerCase()) ||
      f.risk.toLowerCase().includes(search.toLowerCase()) ||
      f.action.toLowerCase().includes(search.toLowerCase()),
  );

  const filteredThemes = enrichedThemes.filter(
    (t) =>
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      t.category.toLowerCase().includes(search.toLowerCase()),
  );

  if (selectedTheme) {
    return (
      <ThemeDeepDive
        theme={selectedTheme}
        onClose={() => setSelectedTheme(null)}
      />
    );
  }

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      {/* Profil Mineur & Badges Engagement */}
      <div className="bg-slate-900 p-8 rounded-[3rem] shadow-2xl text-white relative overflow-hidden group">
        <div className="relative z-10">
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-4">
              <div className="p-4 bg-hydro/20 rounded-2xl border border-hydro/30 shadow-lg shadow-hydro/5">
                <Award className="w-8 h-8 text-hydro" />
              </div>
              <div>
                <h3 className="text-2xl font-black tracking-tighter uppercase italic">
                  Mon Passeport Sécurité
                </h3>
                <p className="text-[10px] font-black text-hydro uppercase tracking-widest mt-1">
                  Mineur Engagé HydroMine
                </p>
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
                Niveau
              </p>
              <p className="text-2xl font-black text-white font-tech italic">
                Niveau 2
              </p>
            </div>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-2 no-scrollbar">
            {badges.map((badge) => (
              <div
                key={badge.id}
                className={`flex-none p-4 rounded-3xl border-2 transition-all flex flex-col items-center gap-2 min-w-[100px] ${badge.unlocked ? "bg-white/10 border-hydro/40 shadow-lg shadow-hydro/5" : "bg-white/5 border-white/5 opacity-40 grayscale"}`}
              >
                <span className="text-3xl">{badge.icon}</span>
                <span className="text-[8px] font-black uppercase tracking-widest text-center">
                  {badge.name}
                </span>
              </div>
            ))}
          </div>
        </div>
        <div className="absolute top-0 right-0 w-64 h-64 bg-hydro/10 blur-[80px] rounded-full pointer-events-none" />
      </div>

      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase font-tech leading-none">
            Culture Sécurité
          </h2>
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-2">
            Excellence Opérationnelle & Prévention
          </p>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          <button
            onClick={() => setActiveSubTab("EXPERTISE")}
            className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeSubTab === "EXPERTISE" ? "bg-hydro text-white shadow-lg" : "bg-white text-slate-400 border border-slate-100"}`}
          >
            Modules Expertise
          </button>
          <button
            onClick={() => setActiveSubTab("FLASH")}
            className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeSubTab === "FLASH" ? "bg-hydro text-white shadow-lg" : "bg-white text-slate-400 border border-slate-100"}`}
          >
            Fiches Flash
          </button>
          <button
            onClick={() => setActiveSubTab("TOOLS")}
            className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all whitespace-nowrap ${activeSubTab === "TOOLS" ? "bg-hydro text-white shadow-lg" : "bg-white text-slate-400 border border-slate-100"}`}
          >
            Outils Terrain
          </button>
        </div>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            placeholder="RECHERCHER UN THÈME, UN RISQUE OU UNE LOI..."
            className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-6">
        {activeSubTab === "EXPERTISE" && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredThemes.map((theme) => (
              <motion.div
                key={theme.id}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => setSelectedTheme(theme)}
                className="p-8 bg-white border border-slate-100 rounded-[3rem] shadow-sm hover:shadow-xl transition-all cursor-pointer relative overflow-hidden group"
              >
                <div className="relative z-10 space-y-4">
                  <div className="flex justify-between items-start">
                    <span className="text-[9px] font-black text-hydro uppercase tracking-widest bg-hydro/5 px-3 py-1 rounded-full border border-hydro/10">
                      {theme.category}
                    </span>
                    <ArrowRight className="w-5 h-5 text-slate-200 group-hover:text-hydro group-hover:translate-x-1 transition-all" />
                  </div>
                  <div>
                    <h4 className="text-xl font-black text-slate-900 tracking-tight leading-tight">
                      {theme.title}
                    </h4>
                    <p className="text-[11px] font-medium text-slate-400 mt-2 line-clamp-2">
                      {theme.introduction}
                    </p>
                  </div>
                  <div className="flex items-center gap-4 pt-2">
                    <div className="flex -space-x-2">
                      <div className="w-6 h-6 rounded-full bg-emerald-100 border-2 border-white flex items-center justify-center">
                        <ShieldCheck className="w-3 h-3 text-emerald-600" />
                      </div>
                      <div className="w-6 h-6 rounded-full bg-sky-100 border-2 border-white flex items-center justify-center">
                        <BookOpen className="w-3 h-3 text-sky-600" />
                      </div>
                      <div className="w-6 h-6 rounded-full bg-amber-100 border-2 border-white flex items-center justify-center">
                        <HelpCircle className="w-3 h-3 text-amber-600" />
                      </div>
                    </div>
                    <span className="text-[9px] font-black text-slate-300 uppercase tracking-widest">
                      Contenu Interactif
                    </span>
                  </div>
                </div>
                <div className="absolute -bottom-10 -right-10 w-32 h-32 bg-slate-50 rounded-full group-hover:bg-hydro/5 transition-colors" />
              </motion.div>
            ))}
          </div>
        )}

        {activeSubTab === "FLASH" && (
          <div className="grid grid-cols-1 gap-6">
            {filteredFlashes.map((flash) => (
              <div key={flash.id}>
                <SafetyFlashCard flash={flash} />
              </div>
            ))}
          </div>
        )}

        {activeSubTab === "TOOLS" && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {tools.map((tool) => (
              <div
                key={tool.id}
                className="p-8 bg-white border border-slate-100 rounded-[3rem] shadow-sm hover:shadow-md transition-all space-y-6 flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="w-16 h-16 bg-slate-900 rounded-3xl flex items-center justify-center">
                    {tool.type === "Take 5" ? (
                      <Timer className="w-8 h-8 text-hydro" />
                    ) : tool.type === "Toolbox Meeting" ? (
                      <Users className="w-8 h-8 text-hydro" />
                    ) : (
                      <ClipboardCheck className="w-8 h-8 text-hydro" />
                    )}
                  </div>
                  <div>
                    <p className="text-[10px] font-black text-hydro uppercase tracking-widest">
                      {tool.type}
                    </p>
                    <h4 className="text-xl font-black text-slate-900 tracking-tight leading-tight mt-1">
                      {tool.title}
                    </h4>
                    <p className="text-[11px] font-medium text-slate-400 leading-relaxed mt-2">
                      {tool.description}
                    </p>
                  </div>
                  <div className="space-y-2 pt-4">
                    {tool.content.map((item, idx) => (
                      <div key={idx} className="flex gap-3 items-start">
                        <div className="w-5 h-5 rounded-full bg-slate-50 flex items-center justify-center shrink-0 text-[10px] font-bold text-slate-400 border border-slate-100">
                          {idx + 1}
                        </div>
                        <p className="text-[11px] font-bold text-slate-600 italic">
                          "{item}"
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
                <button className="w-full py-4 bg-slate-50 text-slate-900 text-[10px] font-black uppercase tracking-widest rounded-2xl hover:bg-slate-900 hover:text-white transition-all">
                  Imprimer fiche terrain
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {activeSubTab === "FLASH" && filteredFlashes.length === 0 && (
        <div className="text-center py-20 bg-white rounded-[3rem] border border-slate-100">
          <Lightbulb className="w-12 h-12 text-slate-200 mx-auto mb-4" />
          <p className="text-[10px] font-black text-slate-300 uppercase tracking-widest">
            Aucune fiche ne correspond à votre recherche
          </p>
        </div>
      )}
    </div>
  );
}
function HistoryView({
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

function EvenementModule() {
  const user = db.getCurrentUser();
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Evenement | null>(null);
  const [viewHistory, setViewHistory] = useState<Evenement | null>(null);
  const [viewingReport, setViewingReport] = useState<Evenement | null>(null);
  const [items, setItems] = useState<Evenement[]>(db.getEvenements());
  const [filterSite, setFilterSite] = useState<string>("TOUS");
  const [search, setSearch] = useState("");

  const refresh = () => setItems(db.getEvenements());

  const getElapsedHours = (item: Evenement) => {
    let dateObj: Date;
    if (item.createdAt) {
      dateObj = new Date(item.createdAt);
    } else {
      const [year, month, day] = item.date.split("-").map(Number);
      const [hours, minutes] = (item.heure || "12:00").split(":").map(Number);
      dateObj = new Date(year, month - 1, day, hours, minutes);
    }
    const now = new Date().getTime();
    return (now - dateObj.getTime()) / (1000 * 60 * 60);
  };

  useEffect(() => {
    db.onChange(refresh);
  }, []);

  const filteredItems = items
    .filter((item) => filterSite === "TOUS" || item.site === filterSite)
    .filter(
      (item) =>
        item.localisation.toLowerCase().includes(search.toLowerCase()) ||
        item.nom.toLowerCase().includes(search.toLowerCase()) ||
        item.type.toLowerCase().includes(search.toLowerCase()),
    )
    .sort((a, b) => b.date.localeCompare(a.date));

  const toggleStatut = (id: string) => {
    const item = items.find((i) => i.id === id);
    if (item && item.planAction) {
      const newStatus = item.planAction.statut === "FAIT" ? "A FAIRE" : "FAIT";
      db.updateEvenement(id, {
        planAction: { ...item.planAction, statut: newStatus },
        statut: newStatus === "FAIT" ? "CLOTURE" : "OUVERT",
      });
      refresh();
    }
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase font-tech leading-none">
          Flash Alertes Accidents
        </h2>
        <button
          onClick={() => {
            setEditingItem(null);
            setShowForm(true);
          }}
          className="w-14 h-14 bg-mines text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all"
        >
          <Plus className="w-8 h-8 font-black" />
        </button>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            placeholder="RECHERCHER UNE ALERTE..."
            className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {["TOUS", ...SITES].map((s) => (
            <button
               key={s}
              onClick={() => setFilterSite(s)}
              className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all shrink-0 ${filterSite === s ? "bg-mines border-mines text-white shadow-md" : "bg-white border-slate-100 text-slate-400"}`}
            >
              {s}
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-4">
        <Pagination
          items={filteredItems}
          itemsPerPage={5}
          renderItem={(item) => (
            <motion.div
              key={item.id}
              layout
              className="p-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm relative overflow-hidden group"
            >
              <div className="flex justify-between items-start mb-6">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ${
                        item.type === "ACCIDENT"
                          ? "bg-red-50 text-red-600"
                          : "bg-orange-50 text-orange-600"
                      }`}
                    >
                      {item.type}
                    </span>
                    <span className="text-[9px] font-black text-gray-300 uppercase tracking-widest">
                      {item.site}
                    </span>
                  </div>
                  <h4 className="font-black text-gray-800 text-sm leading-tight mt-2">
                    {item.nom} {item.prenom}
                  </h4>
                  <div className="flex items-center gap-3">
                    <p className="text-[10px] text-gray-400 font-medium flex items-center gap-1">
                      <MapPin className="w-3 h-3" /> {item.localisation}
                    </p>
                    {item.descriptionAudio && (
                      <div className="flex items-center gap-1 px-2 py-0.5 bg-red-50 rounded-lg">
                        <Mic className="w-2.5 h-2.5 text-red-500 animate-pulse" />
                        <span className="text-[7px] font-black text-red-500 uppercase tracking-widest">
                          Dictée Audio
                        </span>
                      </div>
                    )}
                    {item.temoins && item.temoins.length > 0 && (
                      <div className="flex items-center gap-1 px-2 py-0.5 bg-blue-50 rounded-lg">
                        <Users className="w-2.5 h-2.5 text-blue-500" />
                        <span className="text-[7px] font-black text-blue-500 uppercase tracking-widest">
                          {item.temoins.length} Témoins
                        </span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex flex-col items-end gap-2">
                  <div className="flex items-center gap-1">
                    {user.role === "ADMIN_HSE" &&
                      item.history &&
                      item.history.length > 0 && (
                        <button
                          onClick={() => setViewHistory(item)}
                          className="p-2 bg-hydro/10 text-hydro rounded-lg hover:bg-hydro hover:text-white transition-all shadow-sm"
                          title="Historique des modifications"
                        >
                          <History className="w-3.5 h-3.5" />
                        </button>
                      )}
                    {(() => {
                      const elapsed = getElapsedHours(item);
                      const isEditable = user.role === "ADMIN_HSE" || elapsed <= 48;
                      if (!isEditable) {
                        return (
                          <button
                            onClick={() => alert("Désolé mon ami, la modification de cet accident après 48h est verrouillée. Seul l'administrateur HSE a le droit de modifier ce rapport.")}
                            className="p-2 bg-slate-100/50 text-slate-300 rounded-lg cursor-not-allowed"
                            title="Verrouillé après 48h (Droit d'accès réservé à l'Admin)"
                          >
                            <Lock className="w-3.5 h-3.5" />
                          </button>
                        );
                      }
                      return (
                        <button
                          onClick={() => {
                            setEditingItem(item);
                            setShowForm(true);
                          }}
                          className="p-2 bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition-all shadow-sm"
                          title="Modifier"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                      );
                    })()}
                    <PDFDownloadLink
                      generateFn={() => generateEvenementPDF(item, true)}
                      filename={`Event_${item.type}_${(item.id || 'err').slice(0,5)}.pdf`}
                      className="p-2 bg-gray-50 text-gray-900 rounded-lg hover:bg-red-600 hover:text-white transition-all shadow-sm flex items-center justify-center"
                    >
                      <FileDown className="w-3.5 h-3.5" />
                    </PDFDownloadLink>
                    {user.role === "ADMIN_HSE" && (
                      <button
                        onClick={async () => {
                          if (window.confirm("Êtes-vous sûr de vouloir supprimer définitivement ce rapport d'accident ? Cette action est irréversible et supprimera le rapport de la base de données.")) {
                            await db.deleteEvenement(item.id);
                            refresh();
                          }
                        }}
                        className="p-2 bg-red-50 text-red-500 rounded-lg hover:bg-red-600 hover:text-white transition-all shadow-sm"
                        title="Supprimer définitivement"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                  <span
                    className={`text-[8px] font-black px-3 py-1.5 rounded-full ${item.statut === "CLOTURE" ? "bg-emerald-50 text-emerald-600" : "bg-red-50 text-red-600"}`}
                  >
                    {item.statut || "OUVERT"}
                  </span>
                </div>
              </div>

              <div className="p-4 bg-gray-50 rounded-2xl space-y-3">
                <p className="text-[11px] text-gray-600 font-medium leading-relaxed italic">
                  "{item.causeDirecte}"
                </p>

                {item.planAction && (
                  <div className="pt-3 border-t border-gray-200 mt-2 space-y-3">
                    <div className="flex items-center justify-between">
                      <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                        Plan d'action
                      </p>
                      <button
                        onClick={() => toggleStatut(item.id)}
                        className={`text-[8px] font-black px-3 py-1 rounded-full transition-all border ${
                          item.planAction.statut === "FAIT"
                            ? "bg-emerald-500 border-emerald-500 text-white"
                            : "bg-white border-gray-300 text-gray-500"
                        }`}
                      >
                        {item.planAction.statut === "FAIT"
                          ? "RÉSOLU"
                          : "MARQUER RÉALISÉE"}
                      </button>
                    </div>
                    <p className="text-[10px] font-black text-gray-800">
                      {item.planAction.description}
                    </p>
                    <div className="flex gap-4">
                      <span className="text-[8px] font-bold text-gray-400 uppercase">
                        Resp: {item.planAction.responsable}
                      </span>
                      <span className="text-[8px] font-bold text-gray-400 uppercase">
                        Délai: {item.planAction.delai}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t border-gray-100/80 flex items-center justify-between">
                <button
                  onClick={() => setViewingReport(item)}
                  className="flex items-center gap-1.5 px-4 py-2 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-widest hover:bg-mines hover:text-white transition-all shadow-sm active:scale-95"
                >
                  <BookOpen className="w-3.5 h-3.5" /> Consulter l'Étude d'Accident
                </button>
                <span className="text-[8px] font-bold text-gray-400 font-mono tracking-wide">
                  Enregistré : {item.date} • {item.heure}
                </span>
              </div>

              <div className="absolute top-0 right-0 p-8 opacity-[0.02] group-hover:opacity-[0.05] transition-opacity">
                <AlertTriangle className="w-24 h-24" />
              </div>
            </motion.div>
          )}
        />
      </div>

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
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black"
                >
                  ✕
                </button>
              </div>
              <EvenementForm
                initialData={editingItem || undefined}
                onSuccess={() => {
                  refresh();
                  setShowForm(false);
                  setEditingItem(null);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewHistory && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black/60 shadow-2xl pt-20"
          >
            <HistoryView
              item={viewHistory}
              onClose={() => setViewHistory(null)}
            />
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {viewingReport && (
          <EvenementReportModal
            item={viewingReport}
            onClose={() => setViewingReport(null)}
            onEdit={() => {
              setEditingItem(viewingReport);
              setViewingReport(null);
              setShowForm(true);
            }}
            isEditable={user.role === "ADMIN_HSE" || getElapsedHours(viewingReport) <= 48}
            generatePDF={generateEvenementPDF}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
function VoiceRecorder({
  onRecordingComplete,
  label,
}: {
  onRecordingComplete: (base64: string) => void;
  label: string;
}) {
  const [isRecording, setIsRecording] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [duration, setDuration] = useState(0);
  const timerRef = useRef<any>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  const startRecording = async () => {
    try {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        throw new Error(
          "L'API MediaDevices n'est pas supportée par ce navigateur.",
        );
      }
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mimeType = MediaRecorder.isTypeSupported("audio/webm")
        ? "audio/webm"
        : "audio/mp4";
      const mediaRecorder = new MediaRecorder(stream, { mimeType });
      mediaRecorderRef.current = mediaRecorder;
      chunksRef.current = [];

      mediaRecorder.ondataavailable = (e) => {
        if (e.data.size > 0) chunksRef.current.push(e.data);
      };

      mediaRecorder.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: "audio/webm" });
        const url = URL.createObjectURL(audioBlob);
        setAudioUrl(url);

        try {
          const compressed = await compressAudioToWavBase64(audioBlob);
          onRecordingComplete(compressed);
        } catch (e) {
          console.error("Failed to compress voice, falling back to raw reader:", e);
          const reader = new FileReader();
          reader.readAsDataURL(audioBlob);
          reader.onloadend = () => {
            onRecordingComplete(reader.result as string);
          };
        }
      };

      mediaRecorder.start();
      setIsRecording(true);
      setDuration(0);
      timerRef.current = setInterval(() => setDuration((d) => d + 1), 1000);
    } catch (err: any) {
      console.error("Mic error:", err);
      alert(
        `Erreur micro : ${err.message || "Assurez-vous d'autoriser l'accès au micro."}`,
      );
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream
        .getTracks()
        .forEach((track) => track.stop());
      setIsRecording(false);
      clearInterval(timerRef.current);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  return (
    <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex flex-col gap-3 group/voice transition-all hover:bg-slate-100/50">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Mic
            className={`w-3 h-3 ${isRecording ? "text-red-600" : "text-slate-400"}`}
          />
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            {label}
          </span>
        </div>
        {isRecording && (
          <div className="flex items-center gap-2 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
            <div className="w-1.5 h-1.5 bg-red-600 rounded-full animate-pulse" />
            <span className="text-[10px] font-black text-red-600 tabular-nums">
              {formatTime(duration)}
            </span>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2">
        {!isRecording ? (
          <button
            type="button"
            onClick={startRecording}
            className="p-4 bg-white border border-slate-200 text-slate-900 rounded-[1.5rem] shadow-sm hover:shadow-md hover:border-hydro/30 transition-all flex items-center justify-center gap-3 flex-1 group/btn"
          >
            <div className="w-8 h-8 rounded-full bg-hydro/10 flex items-center justify-center group-hover/btn:bg-hydro group-hover/btn:text-white transition-all">
              <Mic className="w-4 h-4" />
            </div>
            <div className="text-left">
              <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-0.5">
                Démarrer la dictée
              </p>
              <p className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">
                Autorisez le micro si demandé
              </p>
            </div>
          </button>
        ) : (
          <button
            type="button"
            onClick={stopRecording}
            className="p-4 bg-slate-900 text-white rounded-[1.5rem] shadow-xl hover:bg-slate-800 transition-all flex items-center justify-center gap-3 flex-1 animate-shimmer"
          >
            <div className="w-8 h-8 rounded-full bg-white/10 flex items-center justify-center">
              <Square className="w-4 h-4 fill-white" />
            </div>
            <div className="text-left">
              <p className="text-[10px] font-black uppercase tracking-widest leading-none mb-0.5">
                Arrêter & Sauvegarder
              </p>
              <p className="text-[8px] font-bold text-white/50 uppercase tracking-tighter">
                Enregistrement en cours...
              </p>
            </div>
          </button>
        )}

        {audioUrl && !isRecording && (
          <div className="flex items-center gap-2">
            <audio src={audioUrl} controls className="h-10 rounded-lg w-40" />
            <button
              type="button"
              onClick={() => {
                setAudioUrl(null);
              }}
              className="p-3 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-all"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

function EvenementForm({
  onSuccess,
  initialData,
}: {
  onSuccess: () => void;
  initialData?: Evenement;
}) {
  const [workers] = useState<Travailleur[]>(db.getTravailleurs());
  const [isSaving, setIsSaving] = useState(false);
  const [manualWorkerMode, setManualWorkerMode] = useState(() => {
    if (!initialData) return false;
    const initialNom = (initialData.nom || "").trim().toLowerCase();
    const initialPrenom = (initialData.prenom || "").trim().toLowerCase();
    if (!initialNom && !initialPrenom) return true;
    return !workers.some(w => {
      const wNom = (w.nom || "").trim().toLowerCase();
      const wPrenom = (w.prenom || "").trim().toLowerCase();
      return wNom === initialNom && wPrenom === initialPrenom;
    });
  });
  
  const [data, setData] = useState<Partial<Evenement>>(() => {
    if (initialData) {
      return {
        ...initialData,
        nom: initialData.nom || "",
        prenom: initialData.prenom || "",
        localisation: initialData.localisation || "",
        date: initialData.date || new Date().toISOString().slice(0, 10),
        heure: initialData.heure || "12:00",
        causeDirecte: initialData.causeDirecte || "",
        causeRacine: initialData.causeRacine || "",
        equipement: initialData.equipement || "",
        photo: initialData.photo || "",
        temoins: initialData.temoins || [],
      };
    }
    return {
      type: "ACCIDENT",
      site: "SMI",
      gravite: 1,
      estLTA: false,
      date: new Date().toISOString().slice(0, 10),
      heure: new Date().toTimeString().slice(0, 5),
      nom: "",
      prenom: "",
      localisation: "",
      causeDirecte: "",
      causeRacine: "",
      equipement: "",
      photo: "",
      temoins: [],
    };
  });

  const [newWitness, setNewWitness] = useState<Partial<Witness>>({
    nomComplet: "",
    fonction: "",
    matricule: "",
    telephone: "",
    statut: "En attente",
  });

  const addWitness = () => {
    if (!newWitness.nomComplet) return;
    const witness: Witness = {
      id: crypto.randomUUID(),
      nomComplet: newWitness.nomComplet!,
      fonction: newWitness.fonction || "",
      matricule: newWitness.matricule || "",
      telephone: newWitness.telephone || "",
      statut: (newWitness.statut as any) || "En attente",
      audioDescription: newWitness.audioDescription,
    };
    setData({ ...data, temoins: [...(data.temoins || []), witness] });
    setNewWitness({
      nomComplet: "",
      fonction: "",
      matricule: "",
      telephone: "",
      statut: "En attente",
    });
  };

  const removeWitness = (id: string) => {
    setData({
      ...data,
      temoins: (data.temoins || []).filter((w) => w.id !== id),
    });
  };

  const siteWorkers = workers.filter((w) => w.site === data.site);

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const rawResult = reader.result as string;
        compressImage(rawResult).then((compressedResult) => {
          setData({ ...data, photo: compressedResult });
        });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleWorkerSelect = (fullName: string) => {
    const [prenom, ...rest] = fullName.split(" ");
    const nom = rest.join(" ");
    setData({ ...data, prenom, nom });
  };

  const handleSave = async () => {
    if (!data.nom) {
      alert("ERREUR : Le nom de la personne concernée est obligatoire.");
      return;
    }

    setIsSaving(true);
    try {
      const newItem: Evenement = {
        id: initialData?.id || crypto.randomUUID(),
        type: data.type as any,
        site: data.site as Site,
        nom: data.nom!,
        prenom: data.prenom!,
        localisation: data.localisation || "Secteur non spécifié",
        date: data.date!,
        heure: data.heure!,
        causeDirecte: data.causeDirecte!,
        causeRacine: data.causeRacine!,
        gravite: data.gravite!,
        estLTA: data.type === "ACCIDENT" ? !!data.estLTA : false,
        joursPerdus:
          data.type === "ACCIDENT" && data.estLTA
            ? Number(data.joursPerdus) || 0
            : 0,
        equipement: data.equipement!,
        photo: data.photo || undefined,
        descriptionAudio: data.descriptionAudio,
        temoins: data.temoins || [],
        statut: (initialData?.statut as any) || "OUVERT",
        planAction: data.planAction?.description
          ? ({
              id: initialData?.planAction?.id || crypto.randomUUID(),
              originId: initialData?.id || "",
              originType: "INCIDENT",
              site: data.site as Site,
              description: data.planAction.description,
              responsable: data.planAction.responsable || "A désigner",
              delai: data.planAction.delai || data.date!,
              statut: initialData?.planAction?.statut || "A FAIRE",
            } as any)
          : null,
        synced: false,
        history: initialData?.history || [],
        createdAt: initialData?.createdAt || new Date().toISOString(),
      };

      if (initialData) {
        await db.updateEvenement(initialData.id, newItem);
      } else {
        await db.addEvenement(newItem);
      }

      generateEvenementPDF(newItem);
      onSuccess();
    } catch (e: any) {
      console.error("Error saving accident report:", e);
      alert(`Erreur lors de l'enregistrement de l'accident: ${e.message || e}`);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div className="p-4 space-y-6 bg-white rounded-t-[2.5rem] shadow-[0_-10px_40px_rgba(0,0,0,0.05)] scroll-smooth mb-10">
      <div className="flex items-center justify-between px-2">
        <h2 className="text-xl font-black flex items-center gap-3 text-gray-800 tracking-tighter">
          <div className="p-2 bg-mines/10 rounded-xl">
            <AlertTriangle className="text-mines w-5 h-5" />
          </div>
          Déclaration Terrain
        </h2>
        <span className="text-[10px] font-black bg-red-50 text-red-600 px-3 py-1.5 rounded-full uppercase tracking-widest border border-red-100">
          Flash
        </span>
      </div>

      <div className="space-y-6 pb-10">
        <div className="space-y-3">
          <label className="block text-[10px] font-black text-gray-400 uppercase tracking-widest ml-1">
            Nature de l'événement
          </label>
          <div className="grid grid-cols-2 gap-2">
            {["ACCIDENT", "INCIDENT", "QUASI ACCIDENT", "SOIN"].map((t) => (
              <button
                key={t}
                onClick={() => setData({ ...data, type: t as any })}
                className={`py-4 rounded-2xl border-2 transition-all text-[10px] font-black tracking-tight ${
                  data.type === t
                    ? "bg-mines border-mines text-white shadow-xl shadow-mines/20 scale-[1.02]"
                    : "bg-gray-50 border-transparent text-gray-400"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100 space-y-5">
          <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest mb-4">
            Informations primaires
          </p>

          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Site
            </label>
            <select
              className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-gray-700 shadow-sm"
              value={data.site}
              onChange={(e) =>
                setData({
                  ...data,
                  site: e.target.value as Site,
                  nom: "",
                  prenom: "",
                })
              }
            >
              {SITES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between pb-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
                Salarié impliqué
              </label>
              <button
                type="button"
                onClick={() => {
                  setData({ ...data, nom: "", prenom: "" });
                  setManualWorkerMode(!manualWorkerMode);
                }}
                className="text-[9px] font-black text-mines uppercase tracking-wider underline"
              >
                {manualWorkerMode ? "Sélectionner par liste" : "Saisir manuellement"}
              </button>
            </div>
            
            {!manualWorkerMode ? (
              <select
                className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-gray-700 shadow-sm"
                value={data.nom ? `${data.prenom} ${data.nom}` : ""}
                onChange={(e) => handleWorkerSelect(e.target.value)}
              >
                <option value="">-- Sélectionner dans les effectifs --</option>
                {siteWorkers.map((w) => (
                  <option key={w.id} value={`${w.prenom} ${w.nom}`}>
                    {w.prenom} {w.nom} ({w.poste})
                  </option>
                ))}
              </select>
            ) : (
              <div className="grid grid-cols-2 gap-3 mt-2">
                <input
                  type="text"
                  placeholder="Prénom"
                  className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-xs"
                  value={data.prenom || ""}
                  onChange={(e) => setData({ ...data, prenom: e.target.value })}
                />
                <input
                  type="text"
                  placeholder="Nom"
                  className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-xs"
                  value={data.nom || ""}
                  onChange={(e) => setData({ ...data, nom: e.target.value })}
                />
              </div>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
                Date
              </label>
              <input
                type="date"
                className="w-full bg-white border border-gray-100 rounded-[1.25rem] px-5 py-3 text-xs font-bold shadow-sm"
                value={data.date}
                onChange={(e) => setData({ ...data, date: e.target.value })}
              />
            </div>
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
                Heure
              </label>
              <input
                type="time"
                className="w-full bg-white border border-gray-100 rounded-[1.25rem] px-5 py-3 text-xs font-bold shadow-sm"
                value={data.heure}
                onChange={(e) => setData({ ...data, heure: e.target.value })}
              />
            </div>
          </div>

          <div className="space-y-1 pt-2">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Gravité réelle (1-5)
            </label>
            <div className="flex gap-1 h-12">
              {[1, 2, 3, 4, 5].map((v) => (
                <button
                  key={v}
                  type="button"
                  onClick={() => setData({ ...data, gravite: v })}
                  className={`flex-1 rounded-xl font-black text-xs transition-all ${
                    data.gravite === v
                      ? "ring-4 ring-gray-900/10 scale-105 z-10"
                      : "opacity-30 grayscale"
                  }`}
                  style={{
                    backgroundColor:
                      v < 3 ? "#10b981" : v < 5 ? "#f59e0b" : "#ef4444",
                    color: "white",
                  }}
                >
                  {v}
                </button>
              ))}
            </div>
          </div>
        </div>

        {data.type === "ACCIDENT" && (
          <div className="bg-amber-50 p-6 rounded-[2rem] border border-amber-100 flex items-center justify-between">
            <div>
              <p className="text-[10px] font-black text-amber-700 uppercase tracking-widest leading-none">
                Accident avec arrêt (LTA)
              </p>
              <p className="text-[9px] text-amber-600 font-medium mt-1">
                Cochez si l'accident entraîne des jours d'arrêt de travail.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setData({ ...data, estLTA: !data.estLTA })}
              className={`w-14 h-8 rounded-full p-1 transition-all ${data.estLTA ? "bg-amber-500" : "bg-gray-200"}`}
            >
              <div
                className={`w-6 h-6 bg-white rounded-full shadow-sm transition-transform ${data.estLTA ? "translate-x-6" : "translate-x-0"}`}
              />
            </button>
          </div>
        )}

        {data.type === "ACCIDENT" && data.estLTA && (
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Jours perdus déclarés
            </label>
            <input
              type="number"
              className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-gray-700 shadow-sm"
              value={data.joursPerdus || ""}
              placeholder="Nombre de jours..."
              onChange={(e) =>
                setData({ ...data, joursPerdus: parseInt(e.target.value) || 0 })
              }
            />
          </div>
        )}

        {/* Voice Dictation for Description */}
        <div className="space-y-3">
          <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">
            Dictée Vocale : Description des Faits
          </label>
          <VoiceRecorder
            label="Enregistrement Animateur HSE"
            onRecordingComplete={(audio) =>
              setData({ ...data, descriptionAudio: audio })
            }
          />
        </div>

        <div className="space-y-5">
          <div className="space-y-2">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Si vous disposez d'une photographie de l'événement, veuillez la
              joindre ici
            </label>
            <label
              className={`w-full h-48 border-2 border-dashed rounded-[2rem] flex flex-col items-center justify-center gap-3 transition-all cursor-pointer overflow-hidden ${data.photo ? "border-mines bg-mines/5" : "border-gray-200 bg-gray-50"}`}
            >
              {data.photo ? (
                <img
                  src={data.photo}
                  className="w-full h-full object-cover"
                  alt="Preuve"
                />
              ) : (
                <>
                  <Camera className="w-10 h-10 text-gray-300" />
                  <span className="text-[10px] text-gray-400 font-black uppercase tracking-widest">
                    Prendre une photo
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

          <div className="space-y-5">
            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">
                Localisation précise
              </label>
              <div className="relative">
                <MapPin className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input
                  type="text"
                  placeholder="Ex: Galerie 400, Niveau 2"
                  className="w-full bg-white border border-gray-100 rounded-2xl pl-14 pr-5 py-5 font-bold shadow-sm text-gray-700"
                  value={data.localisation}
                  onChange={(e) =>
                    setData({ ...data, localisation: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">
                Équipement impliqué
              </label>
              <div className="relative">
                <Settings className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-300" />
                <input
                  type="text"
                  placeholder="Ex: Chargeuse LHD-02"
                  className="w-full bg-white border border-gray-100 rounded-2xl pl-14 pr-5 py-5 font-bold shadow-sm text-gray-700"
                  value={data.equipement}
                  onChange={(e) =>
                    setData({ ...data, equipement: e.target.value })
                  }
                />
              </div>
            </div>
          </div>
        </div>

        <div className="space-y-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1 tracking-widest">
              Description des faits
            </label>
            <textarea
              className="w-full bg-white border border-gray-100 rounded-[2rem] px-6 py-6 h-32 text-sm font-medium shadow-sm"
              placeholder="Décrivez l'enchaînement des événements..."
              value={data.causeDirecte}
              onChange={(e) =>
                setData({ ...data, causeDirecte: e.target.value })
              }
            />
          </div>

          {/* Witnesses Section */}
          <div className="bg-slate-50 p-6 rounded-[2.5rem] border border-slate-100 space-y-6">
            <div className="flex items-center justify-between">
              <p className="text-[10px] font-black text-slate-900 uppercase tracking-[0.2em] flex items-center gap-2">
                <Users className="w-3.5 h-3.5" /> Témoins & Déclarations
              </p>
              <span className="text-[10px] font-bold text-slate-400">
                {(data.temoins || []).length} Témoin(s)
              </span>
            </div>

            <div className="space-y-4">
              {/* Added Witnesses List */}
              {(data.temoins || []).map((w) => (
                <div
                  key={w.id}
                  className="bg-white p-4 rounded-2xl border border-slate-200 flex justify-between items-center shadow-sm"
                >
                  <div className="space-y-1">
                    <p className="text-xs font-black text-slate-900">
                      {w.nomComplet}
                    </p>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">
                      {w.fonction} • {w.matricule}
                    </p>
                    {w.audioDescription && (
                      <div className="flex items-center gap-1 text-emerald-600">
                        <Mic className="w-3 h-3" />
                        <span className="text-[8px] font-black uppercase">
                          Témoignage Audio Enregistré
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="flex items-center gap-2">
                    <span
                      className={`text-[8px] font-black px-2 py-1 rounded-full uppercase ${w.statut === "Déclaration recueillie" ? "bg-emerald-50 text-emerald-600" : "bg-amber-50 text-amber-600"}`}
                    >
                      {w.statut}
                    </span>
                    <button
                      onClick={() => removeWitness(w.id)}
                      className="p-2 text-red-300 hover:text-red-600"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              ))}

              {/* Add New Witness Form */}
              <div className="bg-white p-6 rounded-3xl border-2 border-dashed border-slate-200 space-y-4">
                <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest italic">
                  Nouveau Témoin
                </p>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    placeholder="Nom Complet"
                    className="col-span-2 bg-slate-50 border-none rounded-xl px-4 py-3 text-xs font-bold"
                    value={newWitness.nomComplet}
                    onChange={(e) =>
                      setNewWitness({
                        ...newWitness,
                        nomComplet: e.target.value,
                      })
                    }
                  />
                  <input
                    placeholder="Fonction"
                    className="bg-slate-50 border-none rounded-xl px-4 py-3 text-xs font-bold"
                    value={newWitness.fonction}
                    onChange={(e) =>
                      setNewWitness({ ...newWitness, fonction: e.target.value })
                    }
                  />
                  <input
                    placeholder="Matricule"
                    className="bg-slate-50 border-none rounded-xl px-4 py-3 text-xs font-bold"
                    value={newWitness.matricule}
                    onChange={(e) =>
                      setNewWitness({
                        ...newWitness,
                        matricule: e.target.value,
                      })
                    }
                  />
                  <input
                    placeholder="Téléphone"
                    className="bg-slate-50 border-none rounded-xl px-4 py-3 text-xs font-bold"
                    value={newWitness.telephone}
                    onChange={(e) =>
                      setNewWitness({
                        ...newWitness,
                        telephone: e.target.value,
                      })
                    }
                  />
                </div>

                <VoiceRecorder
                  label="Dictée Vocale du Témoin"
                  onRecordingComplete={(audio) =>
                    setNewWitness({
                      ...newWitness,
                      audioDescription: audio,
                      statut: "Déclaration recueillie",
                    })
                  }
                />

                <button
                  type="button"
                  onClick={addWitness}
                  className="w-full py-4 bg-slate-900 text-white text-[10px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2"
                >
                  <Plus className="w-4 h-4" /> Ajouter ce Témoin au Dossier
                </button>
              </div>
            </div>
          </div>

          <div className="bg-mines/[0.03] border border-mines/5 p-6 rounded-[2.5rem] space-y-4">
            <p className="text-[10px] font-black text-mines uppercase tracking-[0.2em] flex items-center gap-2">
              <Shield className="w-3.5 h-3.5" /> Analyse de l'expert HSE
            </p>
            <div className="space-y-1">
              <label className="block text-[9px] font-bold text-mines/60 uppercase ml-1">
                Cause Racine (RCA)
              </label>
              <textarea
                className="w-full bg-white border border-mines/10 rounded-2xl px-5 py-5 h-24 text-sm font-medium text-mines"
                placeholder="Pourquoi est-ce arrivé ? (ex: défaut de calage)"
                value={data.causeRacine}
                onChange={(e) =>
                  setData({ ...data, causeRacine: e.target.value })
                }
              />
            </div>

            <div className="bg-white p-5 rounded-2xl border border-mines/10 space-y-4 shadow-sm">
              <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">
                Plan d'Action Corrective (CAPA)
              </p>
              <div className="space-y-3">
                <input
                  placeholder="Action à entreprendre..."
                  className="w-full bg-gray-50 border-transparent rounded-xl px-4 py-3 text-xs font-bold"
                  value={data.planAction?.description || ""}
                  onChange={(e) =>
                    setData({
                      ...data,
                      planAction: {
                        ...(data.planAction || {
                          description: "",
                          responsable: "",
                          delai: "",
                          statut: "A FAIRE",
                        }),
                        description: e.target.value,
                      },
                    })
                  }
                />
                <div className="grid grid-cols-2 gap-2">
                  <input
                    placeholder="Responsable"
                    className="w-full bg-gray-50 border-transparent rounded-xl px-4 py-3 text-[10px] font-bold"
                    value={data.planAction?.responsable || ""}
                    onChange={(e) =>
                      setData({
                        ...data,
                        planAction: {
                          ...(data.planAction || {
                            description: "",
                            responsable: "",
                            delai: "",
                            statut: "A FAIRE",
                          }),
                          responsable: e.target.value,
                        },
                      })
                    }
                  />
                  <input
                    type="date"
                    className="w-full bg-gray-50 border-transparent rounded-xl px-4 py-3 text-[10px] font-bold"
                    value={data.planAction?.delai || ""}
                    onChange={(e) =>
                      setData({
                        ...data,
                        planAction: {
                          ...(data.planAction || {
                            description: "",
                            responsable: "",
                            delai: "",
                            statut: "A FAIRE",
                          }),
                          delai: e.target.value,
                        },
                      })
                    }
                  />
                </div>
              </div>
            </div>
          </div>
        </div>

        <button
          onClick={handleSave}
          disabled={isSaving}
          className={`w-full py-6 text-white font-black rounded-3xl shadow-2xl active:scale-95 transition-all mt-4 uppercase tracking-[0.25em] text-xs flex items-center justify-center gap-3 ${isSaving ? "bg-slate-400 cursor-wait shadow-none" : "bg-mines shadow-mines/30"}`}
        >
          {isSaving ? (
            <>
              <Clock className="w-5 h-5 animate-spin" /> Enregistrement dans la base Firebase...
            </>
          ) : (
            <>
              <FileText className="w-5 h-5" /> {initialData ? "Enregistrer les modifications" : "Diffuser le Rapport de Flash"}
            </>
          )}
        </button>
      </div>
    </div>
  );
}

// --- MODULE 3: AVERTISSEMENTS ---
// --- MODULE: ANOMALIE (CHASSE AUX ANOMALIES) ---
function AnomalyModule() {
  const [showForm, setShowForm] = useState(false);
  const [mode, setMode] = useState<"individual" | "journalier">("individual");
  const [items, setItems] = useState<Anomaly[]>(db.getAnomalies());
  const [filter, setFilter] = useState<
    "TOUS" | "A FAIRE" | "EN COURS" | "RESOLU"
  >("TOUS");

  const refresh = () => setItems(db.getAnomalies());

  useEffect(() => {
    db.onChange(refresh);
  }, []);

  const filtered = items.filter(
    (i) => filter === "TOUS" || i.statut === filter,
  );

  // Group by Site & Date for daily consolidated reports
  const groupedReportsMap: Record<string, { site: Site; date: string; anomalies: Anomaly[] }> = {};
  items.forEach((ano) => {
    const site = ano.site || "SMI";
    const dateStr = ano.date || new Date().toISOString().slice(0, 10);
    const key = `${site}_${dateStr}`;
    if (!groupedReportsMap[key]) {
      groupedReportsMap[key] = { site, date: dateStr, anomalies: [] };
    }
    groupedReportsMap[key].anomalies.push(ano);
  });

  const groupedReportsList = Object.values(groupedReportsMap).sort(
    (a, b) => b.date.localeCompare(a.date)
  );

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
          Anomalies Mine
        </h2>
        <button
          onClick={() => setShowForm(true)}
          className="w-14 h-14 bg-hydro text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all"
        >
          <Plus className="w-8 h-8 font-black" />
        </button>
      </div>

      {/* Mode selectors */}
      <div className="flex bg-white p-1 rounded-2xl border border-slate-200/80 max-w-md shadow-sm">
        <button
          onClick={() => setMode("individual")}
          className={`flex-1 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${mode === "individual" ? "bg-slate-900 text-white shadow-md font-black" : "text-slate-400"}`}
        >
          Saisies Individuelles
        </button>
        <button
          onClick={() => setMode("journalier")}
          className={`flex-1 py-3 text-[10px] font-black uppercase tracking-wider rounded-xl transition-all ${mode === "journalier" ? "bg-slate-900 text-white shadow-md font-black" : "text-slate-400"}`}
        >
          Rapports Journaliers
        </button>
      </div>

      {mode === "individual" ? (
        <>
          <div className="flex gap-2 overflow-x-auto pb-4 scrollbar-hide">
            {["TOUS", "A FAIRE", "EN COURS", "RESOLU"].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f as any)}
                className={`px-8 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all shrink-0 ${filter === f ? "bg-slate-900 border-slate-900 text-white shadow-xl" : "bg-white border-slate-100 text-slate-400"}`}
              >
                {f}
              </button>
            ))}
          </div>

          <div className="space-y-4">
            <Pagination
              items={filtered}
              itemsPerPage={5}
              renderItem={(a) => (
                <motion.div
                  key={a.id}
                  layout
                  className="p-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm relative overflow-hidden"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="space-y-1">
                      <span className="text-[8px] font-black bg-gray-900 text-white px-3 py-1 rounded-full uppercase tracking-widest">
                        {a.ref}
                      </span>
                      <p className="text-[10px] text-gray-400 font-bold uppercase pt-2">
                        {a.zone} • {a.site}
                      </p>
                      <h4 className="text-sm font-black text-gray-800 leading-tight">
                        {a.description}
                      </h4>
                    </div>
                    <div
                      className={`px-3 py-1.5 rounded-xl font-black text-[9px] uppercase ${
                        a.criticite === "CRITIQUE"
                          ? "bg-red-600 text-white shadow-lg"
                          : a.criticite === "Haute"
                            ? "bg-orange-500 text-white"
                            : a.criticite === "Moyenne"
                              ? "bg-yellow-400 text-gray-900"
                              : "bg-green-500 text-white"
                      }`}
                    >
                      {a.criticite}
                    </div>
                  </div>

                  <div className="mt-4 flex flex-col justify-between py-1">
                    <div className="space-y-1">
                      <p className="text-[9px] font-black text-gray-400 uppercase">
                        Responsable
                      </p>
                      <p className="text-[11px] font-bold text-gray-800">
                        {a.responsable}
                      </p>
                    </div>
                    <div className="space-y-1 mt-4">
                      <p className="text-[9px] font-black text-gray-400 uppercase">
                        Statut
                      </p>
                      <select
                        value={a.statut}
                        onChange={(e) => {
                          db.updateAnomaly(a.id, { statut: e.target.value as any });
                          setItems(db.getAnomalies());
                        }}
                        className={`w-full py-4 text-[10px] font-black uppercase rounded-2xl border-transparent ${
                          a.statut === "RESOLU"
                            ? "bg-emerald-500 text-white"
                            : "bg-gray-100 text-gray-400"
                        }`}
                      >
                        <option value="A FAIRE">À FAIRE</option>
                        <option value="EN COURS">EN COURS</option>
                        <option value="RESOLU">RÉSOLU</option>
                      </select>
                    </div>
                  </div>

                  <div className="mt-6 pt-4 border-t border-gray-50 flex justify-between items-center">
                    <span className="text-[9px] font-black text-gray-300 uppercase">
                      Délai: <span className="text-mines">{a.delai}</span>
                    </span>
                    <PDFDownloadLink
                      generateFn={() => generateAnomalyPDF(a, true)}
                      filename={`Rapport_Anomalie_${a.ref}_${a.site}.pdf`}
                      className="flex items-center gap-2 text-[9px] font-black text-hydro uppercase tracking-widest cursor-pointer"
                    >
                      <FileDown className="w-3 h-3" /> Fiche PDF
                    </PDFDownloadLink>
                  </div>
                </motion.div>
              )}
            />
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {groupedReportsList.length === 0 ? (
            <div className="p-8 text-center text-slate-400 font-bold bg-white rounded-3xl border border-slate-100 col-span-full">
              Aucun rapport journalier disponible
            </div>
          ) : (
            groupedReportsList.map((r, idx) => (
              <motion.div
                key={`${r.site}_${r.date}`}
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: idx * 0.05 }}
                className="p-6 bg-white border border-slate-100 rounded-[2.5rem] shadow-sm flex flex-col justify-between min-h-[160px] relative overflow-hidden"
              >
                <div>
                  <div className="flex justify-between items-start mb-3">
                    <span className="text-[9px] font-black bg-hydro/15 text-hydro px-3 py-1 rounded-full uppercase tracking-widest">
                      {r.site}
                    </span>
                    <span className="text-[10px] text-slate-500 font-bold flex items-center gap-1 font-mono">
                      <Calendar className="w-3.5 h-3.5" />
                      {r.date}
                    </span>
                  </div>
                  <h4 className="text-sm font-black text-slate-800 tracking-tight pt-1">
                    RAPPORT JOURNALIER CAA
                  </h4>
                  <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wide mt-1">
                    {r.anomalies.length} CHASSE(S) AUX ANOMALIES ENREGISTRÉE(S)
                  </p>
                </div>
                
                <div className="mt-6 pt-4 border-t border-slate-50 flex justify-end">
                  <PDFDownloadLink
                    generateFn={() => generateDailyAnomalyPDF(r.site, r.date, r.anomalies, true)}
                    filename={`Hydromines-CAA-${r.date.replace(/[\/\\?%*:|"<>]/g, '-')}-${r.site}.pdf`}
                    className="flex items-center gap-2 text-[10px] font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 hover:bg-emerald-100/80 px-4 py-2.5 rounded-xl transition-all shadow-sm cursor-pointer"
                  >
                    <FileDown className="w-3.5 h-3.5" /> Rapport Journalier (PDF)
                  </PDFDownloadLink>
                </div>
              </motion.div>
            ))
          )}
        </div>
      )}

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 bg-black/60 pt-20 overflow-y-auto"
          >
            <div className="min-h-full">
              <div className="sticky top-0 p-4 flex justify-end">
                <button
                  onClick={() => setShowForm(false)}
                  className="w-12 h-12 bg-white/40 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black"
                >
                  ✕
                </button>
              </div>
              <AnomalyForm
                onSuccess={() => {
                  refresh();
                  setShowForm(false);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AnomalyForm({ onSuccess }: { onSuccess: () => void }) {
  const [workers] = useState<Travailleur[]>(db.getTravailleurs());
  const [manualResponsable, setManualResponsable] = useState(false);
  const [sessionAnomalies, setSessionAnomalies] = useState<Partial<Anomaly>[]>([]);

  const currentUser = db.getCurrentUser();
  const isHseAdmin = currentUser.role === "ADMIN_HSE" || currentUser.site === "TOUS";
  const userSite = isHseAdmin ? "SMI" : (currentUser.site as string);
  const availableSites = isHseAdmin ? SITES : [userSite as Site];

  const getZonesForSite = (siteName: string) => {
    if (siteName === "SMI") {
      return ["Imiter 1", "Imiter 2", "Imiter Est"];
    }
    return [
      "Galerie Nord",
      "Galerie Sud",
      "Niveau 300",
      "Niveau 450",
      "Laverie",
      "Atelier Fond",
      "Zone Dynamitage",
      "Puits Principal"
    ];
  };

  const initialSite = isHseAdmin ? "SMI" : (userSite as Site);
  const initialZones = getZonesForSite(initialSite);

  const [data, setData] = useState<Partial<Anomaly>>({
    site: initialSite as any,
    date: new Date().toISOString().slice(0, 10),
    heure: new Date().toTimeString().slice(0, 5),
    description: "",
    zone: initialZones[0],
    categorie: "Chute de blocs",
    criticite: "Faible",
    responsable: "",
    actionCorrective: "",
    delai: new Date(Date.now() + 86400000 * 7).toISOString().slice(0, 10),
    statut: "A FAIRE",
    photo: "",
  });

  const handleCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const rawResult = reader.result as string;
        compressImage(rawResult).then((compressedResult) => {
          setData((prev) => ({ ...prev, photo: compressedResult }));
        });
      };
      reader.readAsDataURL(file);
    }
  };

  // Filter workers based on the selected site
  const filteredWorkers = workers.filter(w => w.site === data.site);
  const displayWorkers = filteredWorkers.length > 0 ? filteredWorkers : workers;

  const handleAddAnomalyToSession = () => {
    if (!data.description) {
      alert("ERREUR : La description de l'anomalie est obligatoire.");
      return;
    }

    const ref = `ANO-${data.site}-${new Date().getFullYear()}-${Math.floor(Math.random() * 900) + 100}`;
    const newAnomaly: Partial<Anomaly> = {
      ...(data as any),
      id: crypto.randomUUID(),
      ref,
      responsable: data.responsable || "SMI - À désigner",
      synced: false,
    };

    setSessionAnomalies((prev) => [...prev, newAnomaly]);

    // Keep fields like site, zone, date, workers, delay etc. but RESET description, actionCorrective and photo so they can quickly type the next one!
    setData((prev) => ({
      ...prev,
      description: "",
      actionCorrective: "",
      photo: "",
    }));
  };

  const handleRemoveFromSession = (index: number) => {
    setSessionAnomalies((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFinalSave = () => {
    const finalSession = [...sessionAnomalies];
    // If user filled out description on screen, treat it as the last anomaly of the session
    if (data.description) {
      const ref = `ANO-${data.site}-${new Date().getFullYear()}-${Math.floor(Math.random() * 900) + 100}`;
      finalSession.push({
        ...(data as any),
        id: crypto.randomUUID(),
        ref,
        responsable: data.responsable || "SMI - À désigner",
        synced: false,
      });
    }

    if (finalSession.length === 0) {
      alert("ERREUR : Veuillez d'abord consigner au moins une anomalie avec une description.");
      return;
    }

    // Save all of them to the local DB / firebase!
    finalSession.forEach((ano) => {
      db.addAnomaly(ano as Anomaly);
    });

    onSuccess();
  };

  const activeZones = getZonesForSite(data.site || "SMI");

  return (
    <div className="p-6 bg-white rounded-t-[2.5rem] shadow-2xl space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <div className="p-4 bg-hydro text-white rounded-2xl shadow-lg">
          <Search className="w-6 h-6" />
        </div>
        <h3 className="text-xl font-black text-slate-900 tracking-tighter uppercase">
          Chasse aux Anomalies (CAA)
        </h3>
      </div>

      <div className="space-y-4">
        {/* Site & Zone */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Site d'intervention
            </label>
            <select
              className="w-full bg-slate-900 text-white font-black rounded-2xl px-5 py-4 text-xs focus:outline-none focus:ring-2 focus:ring-hydro border-transparent shadow animate-pulse"
              style={{ color: '#ffffff' }}
              value={data.site}
              onChange={(e) => {
                const s = e.target.value;
                const nextZones = getZonesForSite(s);
                setData({ ...data, site: s as any, zone: nextZones[0] });
              }}
            >
              {availableSites.map((s) => (
                <option key={s} value={s} className="bg-slate-900 text-white font-bold">
                  {s} {s === "SMI" ? "(SAISIE AUTO)" : ""}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Zone / Quartier
            </label>
            <select
              className="w-full bg-white border border-slate-200 text-slate-900 rounded-2xl px-5 py-4 font-black focus:outline-none focus:ring-2 focus:ring-hydro text-xs shadow-sm"
              value={data.zone}
              onChange={(e) => setData({ ...data, zone: e.target.value })}
            >
              {activeZones.map((z) => (
                <option key={z} value={z}>
                  {z}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Categorie & Criticite */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Catégorie HSE
            </label>
            <select
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro focus:border-hydro"
              value={data.categorie}
              onChange={(e) => setData({ ...data, categorie: e.target.value as any })}
            >
              <option value="Chute de blocs">Chute de blocs</option>
              <option value="Soutènement">Soutènement</option>
              <option value="Électricité">Électricité</option>
              <option value="Incendie">Incendie</option>
              <option value="Engins">Engins</option>
              <option value="Explosifs">Explosifs</option>
              <option value="Ventilation">Ventilation</option>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Criticité
            </label>
            <select
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro focus:border-hydro"
              value={data.criticite}
              onChange={(e) =>
                setData({ ...data, criticite: e.target.value as any })
              }
            >
              <option value="Faible">Faible</option>
              <option value="Moyenne">Moyenne</option>
              <option value="Haute">Haute</option>
              <option value="CRITIQUE">CRITIQUE</option>
            </select>
          </div>
        </div>

        {/* Description */}
        <div className="space-y-1">
          <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
            Description Technique constatée
          </label>
          <textarea
            className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-medium text-slate-800 text-xs h-20 focus:outline-none focus:ring-2 focus:ring-hydro"
            placeholder="Décrivez précisément l'anomalie... (ex: Absence de grillage, purges à effectuer, défaut électrique)"
            value={data.description}
            onChange={(e) => setData({ ...data, description: e.target.value })}
          />
        </div>

        {/* Responsable & Photo Option */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="space-y-1">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
                Responsable de l'action
              </label>
              <button
                type="button"
                onClick={() => {
                  setData({ ...data, responsable: "" });
                  setManualResponsable(!manualResponsable);
                }}
                className="text-[9px] font-black text-hydro uppercase tracking-wider underline hover:text-sky-600 transition-colors"
              >
                {manualResponsable ? "Sélection" : "Saisie Manuel"}
              </button>
            </div>
            
            {!manualResponsable ? (
              <select
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro focus:border-hydro"
                value={data.responsable || ""}
                onChange={(e) => setData({ ...data, responsable: e.target.value })}
              >
                <option value="">-- Choisir un responsable --</option>
                {displayWorkers.map((w) => (
                  <option key={w.id} value={`${w.prenom} ${w.nom}`}>
                    {w.prenom} {w.nom} ({w.poste})
                  </option>
                ))}
              </select>
            ) : (
              <input
                className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
                placeholder="Prénom & Nom du responsable"
                value={data.responsable || ""}
                onChange={(e) =>
                  setData({ ...data, responsable: e.target.value })
                }
              />
            )}
          </div>

          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Preuve Visuelle (Optionnelle)
            </label>
            <label
              className="w-full h-[52px] border-2 border-dashed rounded-2xl flex items-center justify-center gap-3 transition-all cursor-pointer overflow-hidden bg-slate-50 border-slate-200 hover:border-hydro"
            >
              {data.photo ? (
                <div className="flex items-center gap-2 px-3 w-full h-full bg-slate-100">
                  <img
                    src={data.photo}
                    className="w-10 h-10 object-cover rounded-lg border border-slate-350"
                    alt="Preuve"
                  />
                  <span className="text-[10px] text-emerald-600 font-bold block truncate max-w-[120px]">✓ Photo ajoutée</span>
                  <button 
                    type="button" 
                    onClick={(e) => { e.preventDefault(); setData({...data, photo: ""}); }} 
                    className="ml-auto text-[9px] font-black text-red-500 bg-red-150 px-2 py-1 rounded"
                  >
                    Effacer
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-3">
                  <Camera className="w-5 h-5 text-slate-400" />
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-wide">
                    Associer une photo
                  </span>
                </div>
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
        </div>

        {/* Action corrective & Délai */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Action Corrective Immédiate
            </label>
            <input
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              placeholder="Ce qui doit être fait..."
              value={data.actionCorrective}
              onChange={(e) =>
                setData({ ...data, actionCorrective: e.target.value })
              }
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Délai de Résolution
            </label>
            <input
              type="date"
              className="w-full bg-white border border-slate-200 text-slate-850 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              value={data.delai}
              onChange={(e) => setData({ ...data, delai: e.target.value })}
            />
          </div>
        </div>

        {/* Session anomalies list */}
        {sessionAnomalies.length > 0 && (
          <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-[2.2rem] space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[9px] font-black text-slate-700 uppercase tracking-wider block">
                📋 Séance : {sessionAnomalies.length} Anomalie(s) en attente
              </span>
              <button
                type="button"
                onClick={() => setSessionAnomalies([])}
                className="text-[9px] font-black text-red-600 uppercase underline"
              >
                Tout vider
              </button>
            </div>
            <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
              {sessionAnomalies.map((ano, idx) => (
                <div key={ano.id || idx} className="bg-white p-3 rounded-xl border border-slate-100 flex items-center justify-between gap-3 shadow-xs">
                  <div className="min-w-0 flex-1">
                    <p className="text-[10px] font-black text-slate-800 line-clamp-1 truncate">
                      <span className="text-hydro mr-1 font-mono">[{ano.zone}]</span> {ano.description}
                    </p>
                    <p className="text-[8px] text-slate-400 font-bold font-mono">
                      Catégorie : {ano.categorie} · Resp : {ano.responsable}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleRemoveFromSession(idx)}
                    className="text-[9px] font-black text-red-500 hover:text-red-700 px-2 py-1 bg-red-50 rounded-lg shrink-0"
                  >
                    Effacer
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
          <button
            type="button"
            onClick={handleAddAnomalyToSession}
            className="py-5 bg-slate-900 text-white font-black rounded-3xl shadow-md uppercase tracking-wider text-[11px] hover:bg-slate-800 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 font-black" /> Consigner & ajouter une autre
          </button>
          
          <button
            type="button"
            onClick={handleFinalSave}
            className="py-5 bg-hydro text-white font-black rounded-3xl shadow-xl uppercase tracking-wider text-[11px] hover:bg-sky-600 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4" /> Enregistrer & Quitter ({sessionAnomalies.length + (data.description ? 1 : 0)})
          </button>
        </div>
      </div>
    </div>
  );
}

function AvertissementModule() {
  const [view, setView] = useState<"form" | "history">("form");
  const [items, setItems] = useState<Avertissement[]>(db.getAvertissements());
  const [search, setSearch] = useState("");
  const [filterSite, setFilterSite] = useState<Site | "TOUS">("TOUS");

  const refresh = () => setItems(db.getAvertissements());
  const filtered = (
    filterSite === "TOUS" ? items : items.filter((i) => i.site === filterSite)
  ).filter((i) => i.nom.toLowerCase().includes(search.toLowerCase()));

  return (
    <div className="space-y-4">
      <div className="flex p-4 pb-0 gap-2">
        <button
          onClick={() => setView("form")}
          className={`flex-1 py-3 rounded-xl font-bold text-sm ${view === "form" ? "bg-orange-600 text-white shadow-lg" : "bg-gray-100 text-gray-500"}`}
        >
          ÉMETTRE
        </button>
        <button
          onClick={() => {
            setView("history");
            refresh();
          }}
          className={`flex-1 py-3 rounded-xl font-bold text-sm ${view === "history" ? "bg-orange-600 text-white shadow-lg" : "bg-gray-100 text-gray-500"}`}
        >
          HISTORIQUE ({items.length})
        </button>
      </div>

      <AnimatePresence mode="wait">
        {view === "form" ? (
          <AvertissementForm
            onSuccess={() => {
              refresh();
              setView("history");
            }}
          />
        ) : (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="px-4 pb-10 space-y-3"
          >
            <div className="space-y-2 sticky top-0 bg-white pt-2 z-10 pb-2">
              <input
                type="text"
                placeholder="Rechercher un salarié..."
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                <button
                  onClick={() => setFilterSite("TOUS")}
                  className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all shrink-0 ${filterSite === "TOUS" ? "bg-orange-500 border-orange-500 text-white" : "bg-white border-gray-200 text-gray-500"}`}
                >
                  TOUS
                </button>
                {SITES.map((s) => (
                  <button
                    key={s}
                    onClick={() => setFilterSite(s)}
                    className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all shrink-0 ${filterSite === s ? "bg-orange-500 border-orange-500 text-white" : "bg-white border-gray-200 text-gray-500"}`}
                  >
                    {s}
                  </button>
                ))}
              </div>
            </div>
            {filtered.length === 0 ? (
              <div className="text-center py-20 text-gray-400">
                Aucun avertissement trouvé.
              </div>
            ) : (
              filtered
                .sort((a, b) => b.date.localeCompare(a.date))
                .map((item) => (
                  <div
                    key={item.id}
                    className="bg-white border border-orange-100 rounded-xl p-4 shadow-sm"
                  >
                    <div className="flex justify-between items-start">
                      <div>
                        <span className="text-[10px] bg-orange-100 text-orange-600 px-2 py-0.5 rounded font-bold uppercase">
                          {item.site}
                        </span>
                        <h4 className="font-bold text-sm mt-1">{item.nom}</h4>
                        <p className="text-xs text-mines mt-1">
                          {item.manquement}
                        </p>
                      </div>
                      <p className="text-[10px] text-gray-400">{item.date}</p>
                    </div>
                    <div className="mt-2 pt-2 border-t border-orange-50 flex justify-between items-center">
                      <span className="text-[10px] font-bold text-gray-400 italic">
                        Sanction: {item.sanction}
                      </span>
                    </div>
                  </div>
                ))
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function AvertissementForm({ onSuccess }: { onSuccess: () => void }) {
  const [workers] = useState<Travailleur[]>(db.getTravailleurs());
  const [data, setData] = useState<Partial<Avertissement>>({
    site: "SMI",
    nom: "",
    manquement: "EPI non portés",
    date: new Date().toISOString().slice(0, 10),
    sanction: "",
    planAction: {
      description: "",
      responsable: "",
      delai: "",
      statut: "A FAIRE",
    },
  });

  const siteWorkers = workers.filter((w) => w.site === data.site);
  const history = db
    .getAvertissements()
    .filter(
      (a) => a.nom.toLowerCase() === data.nom?.toLowerCase() && data.nom !== "",
    );

  const handleSave = () => {
    if (!data.nom || !data.sanction) {
      alert("Veuillez remplir les informations.");
      return;
    }
    const id = crypto.randomUUID();
    db.addAvertissement({
      id,
      nom: data.nom!,
      site: data.site as Site,
      manquement: data.manquement!,
      date: data.date!,
      sanction: data.sanction!,
      planAction: data.planAction?.description
        ? {
            ...(data.planAction as any),
            id: crypto.randomUUID(),
            originId: id,
            originType: "AVERTISSEMENT",
            site: data.site as Site,
          }
        : null,
      synced: false,
    });
    onSuccess();
  };

  return (
    <div className="p-4 space-y-6 bg-white rounded-t-[2.5rem] shadow-2xl">
      <div className="bg-orange-50 border border-orange-100 p-6 rounded-[2rem] flex items-center gap-4">
        <div className="bg-orange-500 p-3 rounded-2xl shadow-lg">
          <AlertTriangle className="text-white w-6 h-6" />
        </div>
        <p className="text-[10px] text-orange-900 font-bold leading-tight uppercase tracking-tight">
          Respectez la procédure HSE : l'entretien préalable est obligatoire
          avant sanction.
        </p>
      </div>

      <div className="space-y-6">
        <div className="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100 space-y-5">
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Site
            </label>
            <select
              className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-gray-700 shadow-sm"
              value={data.site}
              onChange={(e) =>
                setData({ ...data, site: e.target.value as Site, nom: "" })
              }
            >
              {SITES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Salarié concerné
            </label>
            <select
              className="w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-gray-700 shadow-sm"
              value={data.nom}
              onChange={(e) => setData({ ...data, nom: e.target.value })}
            >
              <option value="">-- Sélectionner --</option>
              {siteWorkers.map((w) => (
                <option key={w.id} value={`${w.prenom} ${w.nom}`}>
                  {w.prenom} {w.nom} ({w.poste})
                </option>
              ))}
            </select>
          </div>
        </div>

        {history.length > 0 && (
          <div className="p-6 bg-red-50 border-2 border-red-100 rounded-[2rem] space-y-3">
            <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em] flex items-center gap-2">
              <Clock className="w-4 h-4" /> Récidive ({history.length}{" "}
              antécédents)
            </p>
            {history.map((h, i) => (
              <div
                key={i}
                className="text-[11px] flex justify-between border-b border-red-200/50 py-2 text-red-900 font-medium"
              >
                <span>{h.date}</span>
                <span className="font-black uppercase">{h.manquement}</span>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-5">
          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Nature du Manquement
            </label>
            <select
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 font-bold"
              value={data.manquement}
              onChange={(e) => setData({ ...data, manquement: e.target.value })}
            >
              <option>EPI non portés</option>
              <option>Comportement dangereux</option>
              <option>Zone interdite</option>
              <option>Utilisation mobile au volant</option>
              <option>Manquement au plan de tir</option>
              <option>Consommation interdite</option>
            </select>
          </div>

          <div className="space-y-1">
            <label className="block text-[10px] font-black text-gray-400 uppercase ml-1">
              Sanction émise
            </label>
            <input
              type="text"
              placeholder="Ex: Mise à pied 3j, Avertissement 1..."
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 font-bold text-red-600"
              value={data.sanction}
              onChange={(e) => setData({ ...data, sanction: e.target.value })}
            />
          </div>
        </div>

        <div className="bg-gray-900 p-6 rounded-[2.5rem] space-y-4 shadow-xl">
          <p className="text-[10px] font-black text-hydro uppercase tracking-[0.2em] flex items-center gap-2">
            <Shield className="w-3.5 h-3.5" /> Mesure de remédiation (Action)
          </p>
          <textarea
            placeholder="Action de sensibilisation spécifique ou formation..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 h-24 text-sm font-medium text-white placeholder:text-gray-600"
            value={data.planAction?.description}
            onChange={(e) =>
              setData({
                ...data,
                planAction: {
                  ...(data.planAction || {
                    description: "",
                    responsable: "",
                    delai: "",
                    statut: "A FAIRE",
                  }),
                  description: e.target.value,
                },
              })
            }
          />
        </div>

        <button
          onClick={handleSave}
          disabled={!data.nom}
          className="w-full py-6 bg-orange-600 text-white font-black rounded-3xl shadow-xl shadow-orange-600/30 active:scale-95 transition-all mt-4 uppercase tracking-widest text-xs disabled:opacity-50"
        >
          CONFIRMER LA SANCTION DISCIPLINAIRE
        </button>
      </div>
    </div>
  );
}

// --- MODULE: SCORE SÉCURITÉ ---
function ScoreSecuriteModule() {
  const [filterSite, setFilterSite] = useState<Site | "TOUS">("TOUS");
  const [activeSubTab, setActiveSubTab] = useState<"leaderboard" | "feed">("leaderboard");
  const [workers, setWorkers] = useState<Travailleur[]>([]);
  const [audits, setAudits] = useState<Audit[]>([]);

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

  // Count visits by auditeurs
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
      secteur: w.secteur
    }))
  ).sort((a, b) => {
    const timeA = a.date ? new Date(a.date).getTime() : 0;
    const timeB = b.date ? new Date(b.date).getTime() : 0;
    return timeB - timeA;
  });

  return (
    <div className="space-y-6 max-w-4xl mx-auto pb-16 px-4">
      {/* Cinematic Banner */}
      <div className="bg-gradient-to-r from-gray-900 via-slate-800 to-gray-900 rounded-[2.5rem] p-6 text-white relative overflow-hidden shadow-2xl border border-white/5">
        <div className="absolute top-0 right-0 p-8 opacity-10 pointer-events-none">
          <Trophy className="w-48 h-48 text-yellow-400 rotate-12" />
        </div>
        <div className="relative z-10 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <span className="bg-yellow-400/20 text-yellow-400 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-yellow-400/30">
              CHALLENGE MENSUEL HSE
            </span>
            <span className="bg-emerald-500/20 text-emerald-400 text-[10px] font-black px-3 py-1 rounded-full uppercase tracking-widest border border-emerald-500/20">
              ZÉRO ACCIDENT • هيدرومين
            </span>
          </div>
          <div>
            <h2 className="text-2xl font-black tracking-tight uppercase">
              LE CHALLENGE HOMME SÉCURITÉ
            </h2>
            <p className="text-xs text-slate-300 font-medium leading-relaxed">
              Chaque mineur de l'équipe d'<strong>Hydromine (هيدرومين)</strong> est évalué sur son esprit de sécurité terrain.
              Le collaborateur avec le meilleur score à la fin du mois remporte le trophée d'honneur d'Hydromine !
            </p>
          </div>
          
          {/* RTL Arabic rule inclusion */}
          <div className="bg-black/35 p-4 rounded-2xl border border-white/5 flex flex-col md:flex-row justify-between items-start md:items-center gap-3" dir="rtl">
            <div className="text-right">
              <span className="text-[10px] text-yellow-400 font-extrabold uppercase bg-yellow-400/15 px-2 py-0.5 rounded ml-2">ثقافة السلامة أولاً</span>
              <p className="text-xs text-slate-200 font-black mt-1.5 leading-relaxed">
                رُوح السَّلامَة (R-ROU7 D S-SEKURITÉ) : عَمَلُنَا يَرْتَكِزُ عَلَى لَحْظَةِ صِدْقٍ تُحَافِظُ عَلَى حَيَاةِ الجَمِيعِ وَتَمْنَعُ تَسَاقُطَ الأَحْجَارِ فِي هَيْدُرُومِين.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Hero Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Leader worker card */}
        <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="p-4 bg-yellow-50 rounded-2xl text-yellow-600">
            <Trophy className="w-8 h-8" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-wider">L'homme de Sécurité (Leader)</p>
            {champion ? (
              <>
                <p className="text-base font-black text-slate-800 uppercase truncate mt-0.5">
                  {champion.prenom} {champion.nom}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-emerald-50 text-emerald-700 text-[10px] font-black px-2 py-0.5 rounded-full">
                    {champion.points || 0} Points
                  </span>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase truncate">
                    {champion.site} • {champion.secteur || "Souterrain"} 
                  </span>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500 font-bold italic mt-0.5">Aucun collaborateur enregistré</p>
            )}
          </div>
        </div>

        {/* Leader animator card */}
        <div className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm flex items-center gap-4 hover:shadow-md transition-all">
          <div className="p-4 bg-indigo-50 rounded-2xl text-indigo-600">
            <Award className="w-8 h-8" />
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-[9px] font-black text-gray-400 uppercase tracking-wider">Animateur HSE Actif (Visites)</p>
            {bestAnimator ? (
              <>
                <p className="text-base font-black text-slate-800 uppercase truncate mt-0.5">
                  {bestAnimator[0]}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="bg-indigo-50 text-indigo-700 text-[10px] font-black px-2 py-0.5 rounded-full">
                    {bestAnimator[1]} Visites
                  </span>
                  <span className="text-[10px] text-slate-400 font-extrabold uppercase">
                    Audits Réalisés
                  </span>
                </div>
              </>
            ) : (
              <p className="text-xs text-slate-500 font-bold italic mt-0.5">Aucun audit enregistré</p>
            )}
          </div>
        </div>
      </div>

      {/* Tabs list */}
      <div className="flex items-center justify-between border-b border-gray-100 pb-2 flex-wrap gap-2">
        <div className="flex gap-2">
          <button
            onClick={() => setActiveSubTab("leaderboard")}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all tracking-wider ${
              activeSubTab === "leaderboard"
                ? "bg-gray-900 text-white shadow-md animate-none"
                : "text-slate-500 hover:text-slate-950"
            }`}
          >
            Tableau d'Honneur
          </button>
          <button
            onClick={() => setActiveSubTab("feed")}
            className={`px-4 py-2 rounded-xl text-xs font-black uppercase transition-all tracking-wider ${
              activeSubTab === "feed"
                ? "bg-gray-900 text-white shadow-md animate-none"
                : "text-slate-500 hover:text-slate-950"
            }`}
          >
            Fil de Sécurité ({pointsFeed.length})
          </button>
        </div>

        {/* Site filters */}
        <div className="flex gap-1.5 bg-slate-100 p-1 rounded-xl">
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
      </div>

      {/* Content display */}
      <AnimatePresence mode="wait">
        {activeSubTab === "leaderboard" ? (
          <motion.div
            key="leaderboard"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-4"
          >
            <div className="bg-white rounded-[2rem] border border-gray-100 overflow-hidden shadow-sm">
              <div className="divide-y divide-gray-100">
                {leaderboard.length > 0 ? (
                  leaderboard.map((w, idx) => {
                    const sortedHistory = [...(w.pointsExplanations || [])].sort(
                      (a, b) => new Date(b.date).getTime() - new Date(a.date).getTime()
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
                              <p className="text-[10px] text-slate-450 uppercase font-black tracking-wider">
                                {w.poste} • {w.site} ({w.secteur || "Souterrain"})
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-3">
                            <span className="font-mono text-[9px] bg-slate-100/80 px-2 py-0.5 rounded font-black text-slate-400">
                              {w.matricule}
                            </span>
                            
                            {/* Score Points */}
                            <span className={`text-[11px] font-black min-w-[50px] text-center py-1 px-2.5 rounded-full border ${
                              (w.points || 0) > 0
                                ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                : (w.points || 0) < 0
                                ? "bg-rose-50 text-rose-750 border-rose-100"
                                : "bg-gray-50 text-slate-500 border-slate-100"
                            }`}>
                              {(w.points || 0) > 0 ? `+${w.points}` : w.points || 0} pts
                            </span>
                          </div>
                        </div>

                        {/* Expandable score history details */}
                        {sortedHistory.length > 0 && (
                          <div className="bg-slate-50/70 p-3 rounded-2xl border border-slate-100 space-y-2">
                            <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest leading-none">
                              Historique récent des observations :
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
                                      ? "bg-rose-100 text-rose-800"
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
                  <div className="p-12 text-center text-slate-400 font-bold italic">
                    Aucun personnel qualifié n'a été trouvé.
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        ) : (
          <motion.div
            key="feed"
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -15 }}
            className="space-y-3"
          >
            {pointsFeed.length > 0 ? (
              pointsFeed.map((feedItem, fIdx) => (
                <div key={fIdx} className="bg-white p-5 rounded-3xl border border-gray-100 shadow-sm flex items-start gap-4 hover:shadow-md transition-all">
                  {/* Visual rating impact badge */}
                  <div className={`p-3 rounded-2xl ${
                    feedItem.point > 0
                      ? "bg-emerald-50 text-emerald-600"
                      : feedItem.point < 0
                      ? "bg-rose-50 text-rose-600"
                      : "bg-slate-100 text-slate-600"
                  }`}>
                    <Trophy className="w-5 h-5" />
                  </div>
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-gray-50 pb-2">
                      <div>
                        <p className="font-extrabold text-slate-850 text-sm uppercase leading-tight">
                          {feedItem.workerName}
                        </p>
                        <p className="text-[10px] text-slate-400 font-bold uppercase">
                          HSE {feedItem.site} • {feedItem.secteur || 'Souterrain'} • Matricule: {feedItem.workerMatricule}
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
                      <p className="text-[9px] font-black text-slate-405 uppercase tracking-widest leading-none mb-1">
                        Explication & Circonstance HSE :
                      </p>
                      <p className="text-xs text-slate-705 font-bold bg-slate-50 p-3 rounded-xl border border-slate-100 mt-1.5 italic">
                        "{feedItem.explanation}"
                      </p>
                    </div>

                    <div className="flex justify-between items-center text-[10px] text-slate-400 pr-1 pt-1 font-bold">
                      <span>Auditeur: {feedItem.auditeur}</span>
                      <span>{feedItem.date ? new Date(feedItem.date).toLocaleDateString() : 'N/D'}</span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="bg-white text-center p-12 rounded-3xl border border-gray-100 text-slate-400 font-bold italic">
                Aucun pointage n'a été enregistré pour le moment. Remplissez un audit terrain pour commencer !
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- MODULE 5: EFFECTIF (WORKFORCE) ---
function WorkforceModule() {
  const [filterSite, setFilterSite] = useState<Site>("SMI");
  const [showAdd, setShowAdd] = useState(false);
  const [search, setSearch] = useState("");
  const [workers, setWorkers] = useState<Travailleur[]>(db.getTravailleurs());
  const [newWorker, setNewWorker] = useState<Partial<Travailleur>>({
    nom: "",
    prenom: "",
    poste: "",
    matricule: "",
    secteur: "",
    actif: true,
  });

  const refresh = () => setWorkers(db.getTravailleurs());

  const filteredWorkers = workers
    .filter((w) => w.site === filterSite)
    .filter((w) =>
      (w.prenom + " " + w.nom).toLowerCase().includes(search.toLowerCase()),
    );

  const handleAdd = () => {
    if (!newWorker.nom || !newWorker.prenom || !newWorker.poste) {
      alert("Veuillez remplir les informations obligatoires.");
      return;
    }
    const defaultSecteur = db.getSiteConfig(filterSite).secteurs[0] || "Souterrain";
    const worker: Travailleur = {
      id: crypto.randomUUID(),
      nom: (newWorker.nom || "").toUpperCase(),
      prenom:
        (newWorker.prenom || "").charAt(0).toUpperCase() +
        (newWorker.prenom || "").slice(1).toLowerCase(),
      poste: newWorker.poste || "Non spécifié",
      matricule: newWorker.matricule || "",
      site: filterSite,
      secteur: newWorker.secteur || defaultSecteur,
      actif: true,
      points: 0,
      pointsExplanations: [],
    };
    db.addTravailleur(worker);
    refresh();
    setShowAdd(false);
    setNewWorker({
      nom: "",
      prenom: "",
      poste: "",
      matricule: "",
      secteur: "",
      actif: true,
    });
  };

  const deleteWorker = (id: string) => {
    if (!confirm("Supprimer ce collaborateur ?")) return;
    db.removeTravailleur(id);
    refresh();
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
          Effectifs Site
        </h2>
        <button
          onClick={() => setShowAdd(true)}
          className="w-14 h-14 bg-mines text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all"
        >
          <Plus className="w-8 h-8" />
        </button>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
          {SITES.map((s) => (
            <button
              key={s}
              onClick={() => setFilterSite(s)}
              className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${filterSite === s ? "bg-slate-900 border-slate-900 text-white shadow-md" : "bg-white border-slate-100 text-slate-400"}`}
            >
              {s}
            </button>
          ))}
        </div>
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            placeholder="RECHERCHE SALARIÉ..."
            className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </div>

      <div className="space-y-3">
        <h3 className="text-[10px] font-black text-gray-400 uppercase tracking-[0.25em] flex items-center gap-3 px-2">
          <div className="w-2 h-2 rounded-full bg-hydro"></div>
          Effectif {filterSite} ({filteredWorkers.length})
        </h3>

        <Pagination
          items={filteredWorkers}
          itemsPerPage={5}
          noItemsMessage="Aucun personnel enregistré"
          renderItem={(w) => (
            <motion.div
              key={w.id}
              layout
              className="bg-white p-5 rounded-[2rem] border border-gray-100 shadow-sm group hover:shadow-md transition-all space-y-4"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-gray-900 rounded-2xl flex items-center justify-center text-hydro font-black text-xs shadow-lg">
                    {w.prenom[0]}
                    {w.nom[0]}
                  </div>
                  <div>
                    <p className="font-black text-gray-800 text-sm leading-tight uppercase">
                      {w.prenom} {w.nom}
                    </p>
                    <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                      {w.poste} • <span className="text-hydro font-black">{w.secteur || "Souterrain"}</span>
                    </p>
                    <div className="flex gap-2 mt-1.5">
                       <span className={`text-[9px] font-black px-2 py-0.5 rounded-full ${
                         (w.points || 0) > 0 ? "bg-emerald-50 text-emerald-700" : (w.points || 0) < 0 ? "bg-rose-50 text-rose-700" : "bg-gray-100 text-slate-600"
                       }`}>
                         {(w.points || 0) > 0 ? `+${w.points}` : w.points || 0} pts sécurité
                       </span>
                    </div>
                  </div>
                </div>
                <div className="flex items-center gap-4">
                  <div className="hidden sm:block text-right">
                    <p className="text-[9px] font-black text-gray-300 uppercase leading-none mb-1">
                      Matricule
                    </p>
                    <p className="text-[11px] font-mono font-black text-gray-600">
                      {w.matricule || "-----"}
                    </p>
                  </div>
                  <button
                    onClick={() => deleteWorker(w.id)}
                    className="p-3 bg-red-50 text-red-100 hover:text-red-500 hover:bg-red-100 rounded-xl transition-all shadow-sm"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </motion.div>
          )}
        />
      </div>

      <AnimatePresence>
        {showAdd && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 overflow-y-auto bg-black/60 pt-20"
          >
            <div className="min-h-full">
              <div className="sticky top-0 p-4 flex justify-end">
                <button
                  onClick={() => setShowAdd(false)}
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black"
                >
                  ✕
                </button>
              </div>
              <div className="p-4 space-y-6 bg-white rounded-t-[2.5rem] shadow-2xl">
                <div className="flex items-center gap-3 px-2">
                  <div className="p-3 bg-hydro/10 rounded-2xl text-hydro">
                    <Users className="w-6 h-6" />
                  </div>
                  <h3 className="text-xl font-black text-gray-900 tracking-tighter uppercase">
                    Nouveau Dossier RH
                  </h3>
                </div>

                <div className="space-y-6">
                  <div className="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100 space-y-5">
                    <p className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                      Identité Individuelle
                    </p>
                    <div className="grid grid-cols-2 gap-4">
                      <input
                        placeholder="Prénom"
                        className="bg-white border border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold shadow-sm"
                        value={newWorker.prenom}
                        onChange={(e) =>
                          setNewWorker({ ...newWorker, prenom: e.target.value })
                        }
                      />
                      <input
                        placeholder="NOM"
                        className="bg-white border border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold uppercase shadow-sm"
                        value={newWorker.nom}
                        onChange={(e) =>
                          setNewWorker({ ...newWorker, nom: e.target.value })
                        }
                      />
                    </div>
                  </div>

                  <div className="space-y-5">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
                        Poste & Fonction
                      </label>
                      <input
                        placeholder="Ex: Opérateur Jumbo, Ingénieur HSE..."
                        className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-5 text-sm font-black text-gray-800"
                        value={newWorker.poste}
                        onChange={(e) =>
                          setNewWorker({ ...newWorker, poste: e.target.value })
                        }
                      />
                    </div>
                    <div className="space-y-1 font-semibold">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1 block">
                        Matricule Interne
                      </label>
                      <input
                        placeholder="Ex: SM-2024-001"
                        className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-5 text-sm font-black text-gray-800"
                        value={newWorker.matricule}
                        onChange={(e) =>
                          setNewWorker({
                            ...newWorker,
                            matricule: e.target.value,
                          })
                        }
                      />
                    </div>
                    <div className="space-y-1 font-semibold">
                      <label className="text-[10px] font-black text-gray-400 uppercase ml-1 block">
                        Secteur d'Affectation du Chantier
                      </label>
                      <select
                        className="w-full bg-gray-50 border border-transparent rounded-2xl px-5 py-5 text-sm font-black text-slate-800 uppercase"
                        value={newWorker.secteur || ""}
                        onChange={(e) =>
                          setNewWorker({
                            ...newWorker,
                            secteur: e.target.value,
                          })
                        }
                      >
                        <option value="">-- Sélectionner un secteur --</option>
                        {db.getSiteConfig(filterSite).secteurs.map((sec) => (
                          <option key={sec} value={sec}>
                            {sec}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <button
                    onClick={handleAdd}
                    className="w-full py-6 bg-hydro text-white font-black rounded-3xl shadow-2xl shadow-hydro/30 active:scale-95 transition-all mt-4 uppercase tracking-[0.25em] text-xs"
                  >
                    Enregistrer le Collaborateur
                  </button>
                </div>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// --- MODULE 6: ADVANCED HSE DASHBOARD ---
function DashboardView() {
  const [filterSite, setFilterSite] = useState<string>("TOUS");
  const [periode, setPeriode] = useState(new Date().toISOString().slice(0, 7));
  const [heuresSaisies, setHeuresSaisies] = useState(10000);
  const [joursPerdus, setJoursPerdus] = useState(0);

  const allEvents = db.getEvenements();
  const allAverts = db.getAvertissements();
  const allSensib = db.getSensibilisations();

  const filteredEvents =
    filterSite === "TOUS"
      ? allEvents
      : allEvents.filter((e) => e.site === filterSite);
  const filteredAverts =
    filterSite === "TOUS"
      ? allAverts
      : allAverts.filter((e) => e.site === filterSite);
  const filteredSensib =
    filterSite === "TOUS"
      ? allSensib
      : allSensib.filter((e) => e.site === filterSite);

  const quasiAccidents = filteredEvents.filter(
    (e) => e.type === "QUASI ACCIDENT",
  ).length;
  const incidents = filteredEvents.filter((e) => e.type === "INCIDENT").length;
  const accidents = filteredEvents.filter((e) => e.type === "ACCIDENT").length;

  const tf =
    heuresSaisies > 0
      ? ((accidents * 1000000) / heuresSaisies).toFixed(2)
      : "0.00";
  const tg =
    heuresSaisies > 0
      ? ((joursPerdus * 1000) / heuresSaisies).toFixed(2)
      : "0.00";

  const chartData = SITES.map((s) => ({
    name: s,
    count: allEvents.filter((e) => e.site === s).length,
  }));

  const handleGenerateReport = () => {
    const stats: StatsHeures[] = [
      {
        id: crypto.randomUUID(),
        site: filterSite === "TOUS" ? "SMI" : (filterSite as Site),
        periode: periode,
        heures: heuresSaisies,
        joursPerdus: joursPerdus,
      },
    ];

    generateSafetyHighlightsPDF(
      filterSite as any,
      periode,
      stats,
      filteredEvents,
      filteredAverts,
      filteredSensib,
    );
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50 pb-24 min-h-screen">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="p-4 bg-slate-900 rounded-2xl text-white shadow-xl">
            <BarChart3 className="w-8 h-8" />
          </div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
            Pilotage Stratégique HSE
          </h2>
        </div>
        <select
          value={filterSite}
          onChange={(e) => setFilterSite(e.target.value)}
          className="bg-white border border-slate-100 rounded-xl text-[10px] font-black px-6 py-3 shadow-sm focus:border-hydro transition-all"
        >
          <option value="TOUS">VUE GLOBALE</option>
          {SITES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <StatCard
          label="Taux de Fréquence"
          value={tf}
          trend={parseFloat(tf) > 1 ? "up" : "down"}
          unit="TF"
        />
        <StatCard
          label="Taux de Gravité"
          value={tg}
          trend={parseFloat(tg) > 0.1 ? "up" : "down"}
          unit="TG"
        />
      </div>

      <div className="bg-gray-900 rounded-[2.5rem] p-8 text-white space-y-6 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col items-center">
          <h3 className="text-[11px] font-black text-hydro uppercase tracking-[0.25em] mb-12">
            Pyramide de Bird (Site: {filterSite})
          </h3>

          <div className="relative w-full max-w-[220px] flex flex-col items-center">
            <div className="w-[50px] h-12 bg-red-600 rounded-t-2xl flex items-center justify-center text-white font-black shadow-[0_10px_30px_rgba(220,38,38,0.3)] mb-[4px] relative active:scale-110 transition-transform cursor-pointer">
              {accidents}
              <div className="absolute left-[120%] text-[8px] font-black text-red-400 uppercase whitespace-nowrap">
                Fatals / Graves
              </div>
            </div>

            <div className="w-[100px] h-14 bg-orange-500 flex items-center justify-center text-white font-black shadow-[0_10px_30px_rgba(249,115,22,0.3)] mb-[4px] relative active:scale-110 transition-transform cursor-pointer">
              {incidents}
              <div className="absolute right-[120%] text-[8px] font-black text-orange-400 uppercase whitespace-nowrap">
                Incidents Matériels
              </div>
            </div>

            <div className="w-[150px] h-16 bg-yellow-400 flex items-center justify-center text-gray-900 font-black shadow-[0_10px_30px_rgba(250,204,21,0.3)] mb-[4px] relative active:scale-110 transition-transform cursor-pointer">
              {quasiAccidents}
              <div className="absolute left-[110%] text-[8px] font-black text-yellow-300 uppercase whitespace-nowrap">
                Presque Accidents
              </div>
            </div>

            <div className="w-[200px] h-20 bg-emerald-500 rounded-b-2xl flex items-center justify-center text-white font-black shadow-[0_10px_30px_rgba(16,185,129,0.3)] relative active:scale-110 transition-transform cursor-pointer">
              {filteredAverts.length}
              <div className="absolute right-[110%] text-[8px] font-black text-emerald-400 uppercase whitespace-nowrap">
                Manquements EPI / Comportementaux
              </div>
            </div>
          </div>

          <div className="mt-12 flex items-start gap-4 p-4 bg-white/5 rounded-2xl border border-white/5 backdrop-blur-sm">
            <Triangle className="w-5 h-5 text-hydro shrink-0" />
            <p className="text-[10px] text-gray-400 font-medium leading-relaxed italic">
              "En agissant sur la base (comportements), on éradique
              statistiquement le sommet (accidents graves)."
            </p>
          </div>
        </div>
        <div className="absolute top-0 right-0 p-8 text-white/5">
          <Shield className="w-32 h-32" />
        </div>
      </div>

      <div className="bg-white p-7 rounded-[2.5rem] shadow-sm border border-gray-100">
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-2">
            <div className="w-2 h-2 rounded-full bg-hydro"></div>
            <h3 className="text-[11px] font-black text-gray-400 uppercase tracking-widest">
              Répartition des risques
            </h3>
          </div>
          <TrendingUp className="w-4 h-4 text-gray-200" />
        </div>

        <div className="h-56 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid
                strokeDasharray="3 3"
                vertical={false}
                stroke="#f1f5f9"
              />
              <XAxis
                dataKey="name"
                fontSize={9}
                stroke="#64748b"
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                fontSize={9}
                stroke="#64748b"
                axisLine={false}
                tickLine={false}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: "#111827",
                  border: "none",
                  borderRadius: "16px",
                  fontSize: "10px",
                  color: "#fff",
                  padding: "12px",
                }}
                cursor={{ fill: "#f8fafc", radius: 12 }}
              />
              <Bar dataKey="count" radius={[12, 12, 12, 12]} barSize={25}>
                {chartData.map((entry, index) => (
                  <Cell
                    key={`cell-${index}`}
                    fill={
                      SITES[index % SITES.length] === filterSite
                        ? "#105bd8"
                        : "#e2e8f0"
                    }
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="bg-white p-7 rounded-[2.5rem] shadow-sm border border-emerald-100 space-y-6">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
              <Activity className="w-4 h-4" />
            </div>
            <h3 className="text-[11px] font-black text-gray-900 uppercase tracking-widest">
              Dashboard Environnemental (Prop 19)
            </h3>
          </div>
          <span className="text-[10px] font-black text-emerald-500 bg-emerald-50 px-2.5 py-1 rounded-full uppercase">
            ISO 14001
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="p-5 bg-slate-50 rounded-2xl space-y-1">
            <p className="text-[8px] font-black text-gray-400 uppercase">
              Consommation Eau
            </p>
            <p className="text-xl font-black text-blue-600 font-tech">
              450 <span className="text-[10px]">m³</span>
            </p>
          </div>
          <div className="p-5 bg-slate-50 rounded-2xl space-y-1">
            <p className="text-[8px] font-black text-gray-400 uppercase">
              Gasoil Engins
            </p>
            <p className="text-xl font-black text-slate-900 font-tech">
              12.5k <span className="text-[10px]">L</span>
            </p>
          </div>
          <div className="p-5 bg-slate-50 rounded-2xl space-y-1">
            <p className="text-[8px] font-black text-gray-400 uppercase">
              Poussières (TSP)
            </p>
            <p className="text-xl font-black text-orange-500 font-tech">
              0.12 <span className="text-[10px]">mg/m³</span>
            </p>
          </div>
          <div className="p-5 bg-slate-50 rounded-2xl space-y-1">
            <p className="text-[8px] font-black text-gray-400 uppercase">
              Déchets Triés
            </p>
            <p className="text-xl font-black text-emerald-600 font-tech">
              85 <span className="text-[10px]">%</span>
            </p>
          </div>
        </div>
      </div>

      <div className="bg-white p-7 rounded-[2.5rem] shadow-sm border border-gray-100 space-y-6">
        <p className="text-[11px] font-black text-gray-900 uppercase tracking-widest flex items-center gap-3">
          <FileDown className="text-hydro" /> Reporting PDF Mensuel
        </p>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <p className="text-[9px] font-black text-gray-400 uppercase ml-1">
              Période
            </p>
            <input
              type="month"
              value={periode}
              onChange={(e) => setPeriode(e.target.value)}
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 text-xs font-black text-gray-800"
            />
          </div>
          <div className="space-y-1">
            <p className="text-[9px] font-black text-gray-400 uppercase ml-1">
              H. Travaillées
            </p>
            <input
              type="number"
              value={heuresSaisies}
              onChange={(e) => setHeuresSaisies(parseInt(e.target.value) || 0)}
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 text-xs font-black text-gray-800"
            />
          </div>
        </div>

        <button
          onClick={handleGenerateReport}
          className="w-full py-5 bg-hydro text-white font-black rounded-3xl shadow-xl shadow-hydro/20 active:scale-95 transition-all text-xs uppercase tracking-[0.2em] flex items-center justify-center gap-3"
        >
          <FileText className="w-5 h-5" /> Générer Rapport Complet
        </button>
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  trend,
  unit,
}: {
  label: string;
  value: string;
  trend: "up" | "down";
  unit?: string;
}) {
  return (
    <div className="bg-white p-8 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-2 relative overflow-hidden group">
      <p className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] leading-none">
        {label}
      </p>
      <div className="flex items-baseline gap-2">
        <span className="text-3xl font-black text-slate-900 tracking-tighter font-tech leading-none">
          {value}
        </span>
        {unit && (
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            {unit}
          </span>
        )}
      </div>
      <div
        className={`flex items-center gap-1 text-[9px] font-black uppercase tracking-widest ${trend === "up" ? "text-emerald-500" : "text-mines"}`}
      >
        {trend === "up" ? (
          <TrendingUp className="w-3 h-3" />
        ) : (
          <TrendingDown className="w-3 h-3" />
        )}
        {trend === "up" ? "+2.4%" : "-1.2%"}
      </div>
      <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-125 transition-transform">
        <Activity className="w-16 h-16" />
      </div>
    </div>
  );
}

// --- NEW HSE EXPERT MODULES ---

function EmergencyBanner({ site }: { site: Site | "TOUS" }) {
  const [alerts, setAlerts] = useState<EmergencyAlert[]>(
    db.getEmergencyAlerts(),
  );

  useEffect(() => {
    const check = () => setAlerts(db.getEmergencyAlerts());
    const interval = setInterval(check, 3000);
    return () => clearInterval(interval);
  }, []);

  const activeAlerts = alerts.filter(
    (a) => a.site === "TOUS" || a.site === site,
  );

  if (activeAlerts.length === 0) return null;

  return (
    <div className="space-y-2 mb-4">
      {activeAlerts.map((alert) => (
        <motion.div
          key={alert.id}
          initial={{ x: -20, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          className={`p-4 rounded-2xl border-2 flex items-center gap-4 shadow-lg ${
            alert.niveau === "CRITIQUE"
              ? "bg-red-600 border-red-500 text-white"
              : alert.niveau === "URGENT"
                ? "bg-orange-500 border-orange-400 text-white"
                : "bg-hydro border-hydro text-white"
          }`}
        >
          <div className="p-2 bg-white/20 rounded-xl">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="flex-1">
            <p className="text-[10px] font-black uppercase tracking-widest opacity-80">
              {alert.niveau} • Site {alert.site}
            </p>
            <p className="text-xs font-bold leading-tight">{alert.message}</p>
          </div>
        </motion.div>
      ))}
    </div>
  );
}

function VGPModule() {
  const [showForm, setShowForm] = useState(false);
  const [items, setItems] = useState<VehicleCheck[]>(db.getVehicleChecks());

  const refresh = () => setItems(db.getVehicleChecks());

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
          Contrôles VGP (Matériel)
        </h2>
        <button
          onClick={() => setShowForm(true)}
          className="w-14 h-14 bg-orange-600 text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all"
        >
          <Plus className="w-8 h-8" />
        </button>
      </div>

      <div className="space-y-4">
        <Pagination
          items={items}
          itemsPerPage={5}
          renderItem={(item) => (
            <div
              key={item.id}
              className="p-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm space-y-4"
            >
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-[8px] font-black bg-orange-50 text-orange-600 px-3 py-1 rounded-full uppercase tracking-widest">
                    {item.site}
                  </span>
                  <h4 className="text-sm font-black text-gray-800 pt-2">
                    {item.vehiculeId}
                  </h4>
                  <p className="text-[10px] text-gray-400 font-bold uppercase">
                    {item.inspecteur} • {item.date}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-[10px] font-black text-gray-400 uppercase">
                    Horamètre
                  </p>
                  <p className="text-xs font-black text-gray-900">
                    {item.kilometrage}
                  </p>
                </div>
              </div>
            </div>
          )}
        />
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 bg-black/60 pt-20 overflow-y-auto"
          >
            <div className="min-h-full">
              <div className="sticky top-0 p-4 flex justify-end">
                <button
                  onClick={() => setShowForm(false)}
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black"
                >
                  ✕
                </button>
              </div>
              <VGPForm
                onSuccess={() => {
                  refresh();
                  setShowForm(false);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function VGPForm({ onSuccess }: { onSuccess: () => void }) {
  const [data, setData] = useState<Partial<VehicleCheck>>({
    site: "SMI",
    date: new Date().toISOString().slice(0, 10),
    inspecteur: db.getCurrentUser().name,
    vehiculeId: "",
    kilometrage: 0,
    items: [
      { label: "Niveau Huile & Eau", conforme: true },
      { label: "État des Pneus / Train", conforme: true },
      { label: "Klaxon & Signalisation SONORE", conforme: true },
      { label: "Éclairage & Gyrophare", conforme: true },
      { label: "Système de FREINAGE", conforme: true },
      { label: "Direction & Directionnel", conforme: true },
      { label: "Extincteur présent & vérifié", conforme: true },
    ],
  });

  const handleSave = () => {
    if (!data.vehiculeId) {
      alert("ERREUR : ID Véhicule obligatoire.");
      return;
    }
    db.addVehicleCheck({
      ...(data as any),
      id: crypto.randomUUID(),
      synced: false,
    });
    onSuccess();
  };

  return (
    <div className="p-6 bg-white rounded-t-[2.5rem] shadow-2xl space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <div className="p-4 bg-orange-600 text-white rounded-2xl shadow-lg">
          <Activity />
        </div>
        <h3 className="text-xl font-black text-gray-900 tracking-tighter uppercase">
          Inspection VGP Engins
        </h3>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
              ID Engin / Matos
            </label>
            <input
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 font-black"
              placeholder="Ex: LHD-45"
              value={data.vehiculeId}
              onChange={(e) => setData({ ...data, vehiculeId: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
              Horamètre / Km
            </label>
            <input
              type="number"
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 font-black"
              value={data.kilometrage}
              onChange={(e) =>
                setData({ ...data, kilometrage: parseInt(e.target.value) || 0 })
              }
            />
          </div>
        </div>

        <div className="space-y-2">
          <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest pl-2 border-l-2 border-orange-500">
            Checklist Sécurité VGP
          </p>
          {data.items?.map((item, idx) => (
            <button
              key={idx}
              onClick={() => {
                const ni = [...data.items!];
                ni[idx].conforme = !ni[idx].conforme;
                setData({ ...data, items: ni });
              }}
              className={`w-full p-4 rounded-2xl flex items-center justify-between border transition-all ${item.conforme ? "bg-emerald-50 border-emerald-100 text-emerald-900" : "bg-red-50 border-red-100 text-red-900"}`}
            >
              <span className="text-xs font-bold text-left">{item.label}</span>
              {item.conforme ? (
                <CheckCircle className="w-5 h-5" />
              ) : (
                <AlertTriangle className="w-5 h-5" />
              )}
            </button>
          ))}
        </div>

        <button
          onClick={handleSave}
          className="w-full py-6 bg-orange-600 text-white font-black rounded-3xl shadow-xl uppercase tracking-widest text-xs"
        >
          Valider le Contrôle VGP
        </button>
      </div>
    </div>
  );
}
