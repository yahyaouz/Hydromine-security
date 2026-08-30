/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, cloneElement, useCallback } from "react";
import {
  Shield,
  Home,
  BookOpen,
  AlertTriangle,
  Slash,
  BarChart2,
  BarChart3,
  CheckCircle,
  RefreshCcw,
  User,
  MapPin,
  Clock,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  PlusCircle,
  Edit2,
  UserPlus,
  FolderTree,
  Move,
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
  Sliders,
  PanelLeftOpen,
  PanelLeftClose,
  LogOut,
  Send,
  Eye,
  Megaphone,
  Info,
  Mail,
  Monitor,
  Smartphone,
  Wifi,
  WifiOff,
  RefreshCw,
  FolderOpen,
  Paperclip,
  ChevronUp,
  Upload,
  X,
  Target,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  BarChart,
  Bar,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Cell,
  ReferenceLine,
} from "recharts";

import { PDFDownloadLink } from "./components/PDFDownloadLink";
import { ISO_DETAILS } from "./constants/isoData";
import { ISO_CLAUSES_MAP, getIsoScoreStatus, getIsoScoreColor, getIsoScoreLabel } from "./constants/isoMapping";
import { db, SecurityThreat, BannedUser } from "./lib/db";
import { sanitizeInput, detectThreat, validateImageFile, buildThreatReport } from "./lib/security";
import { auth, db as firestore, storage } from "./lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { onAuthStateChanged } from "firebase/auth";
import { doc, onSnapshot, collection } from "firebase/firestore";
import { LoginPage } from "./components/LoginPage";
import excellenceLogo from "./assets/images/excellence_logo.webp";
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
  RisqueRegistre,
  ObjectifCible,
  NiveauProbabilite,
  NiveauGravite,
  VLEP,
  SiteConfig,
  ChecklistItemConfig,
  AuditPointage,
  PointageExplanation,
  PlannedDay,
  DialogueEditLog,
  HierarchyCategory,
  MessageOfficiel,
  MessageReponse,
  IsoNorme,
  IsoScoreStatus,
  IsoClauseScore,
  IsoScoreResult,
  HseWeeklyReport,
  IsoObligation,
  ObligationFrequence,
  ObligationStatut,
  ObligationEcheance,
  DocumentIso,
  DocCategorie,
  DocStatut,
  RevueDirection,
  DecisionRevueDirection,
} from "./types";
import { DOCUMENTS_OBLIGATOIRES, getDocumentsManquants, DocumentTemplate, calculerDateRevision } from "./constants/documentsObligatoires";
import { generateHseWeeklyReport } from "./lib/hseAnalytics";
import { LAWS_DATA } from "./constants/laws";
import { VLEP_DATA } from "./constants/vlep";
import {
  SAFETY_FLASHES,
  SAFETY_TOOLS,
  ENRICHED_THEMES,
} from "./constants/safetyCulture";

import { FieldRecordsHub } from "./components/FieldRecordsHub";
import { PilotageDashboard } from "./components/PilotageDashboard";
import { EvenementReportModal, compressAudioToWavBase64 } from "./components/EvenementReportModal";
import { MonthlyReportsModule } from "./components/MonthlyReportsModule";
import { OnboardingPage } from "./components/OnboardingPage";
import { PendingApprovalPage } from "./components/PendingApprovalPage";
import arrierePlan from "./assets/images/arriere_plan.webp";
import bannerExcellence from "./assets/images/Banner excellence.jpg";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
const THEMES = [
  "Gestion des parois et purge (Puits/Galeries)",
  "Risques Gaz : CO, NO2 et m√©thane au fond",
  "Ventilation : Circuit d'air et barrages",
  "Manipulation des explosifs et tirs de mine",
  "Consignation et Lock-Out √©lectrique",
  "Circulation des engins en rampe et galeries",
  "Sout√®nement : Boulonnage, Grillage et Gunitage",
  "Incendie au fond : Utilisation des auto-sauveteurs",
  "Stabilit√© des haldes et versements",
  "Travail en hauteur sur √©chelles et plateformes",
  "Manutention manuelle et ergonomie en milieu exigu",
  "Risques li√©s aux convoyeurs et points rentrants",
  "Signalisation et communication au fond (Radio/Codes)",
  "Lutte contre la poussi√®re : Abattage et Arrosage",
  "Premiers secours en milieu souterrain",
  "Gestion des effluents et huiles usag√©es",
  "V√©rification des engins avant poste (Prise en main)",
  "Consignes en cas de perte de visibilit√© (Fum√©e/Poussi√®re)",
  "S√©curit√© du personnel en zone de tir",
  "Gestion des d√©chets et propret√© des galeries",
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
            ‚Üê
          </button>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Page {currentPage} / {totalPages}
          </span>
          <button
            disabled={currentPage === totalPages}
            onClick={() => setCurrentPage((p) => p + 1)}
            className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 disabled:opacity-30"
          >
            ‚Üí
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
  const [workforceSearch, setWorkforceSearch] = useState("");
  const [teslaMode, setTeslaMode] = useState(
    () => localStorage.getItem("teslaMode") === "true",
  );
  const [unsynced, setUnsynced] = useState(0);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isOnline, setIsOnline] = useState(typeof navigator !== 'undefined' ? navigator.onLine : true);
  const [showSuccess, setShowSuccess] = useState(false);
  const [successMessage, setSuccessMessage] = useState("Op√©ration transmise avec succ√®s");
  const [user, setUser] = useState<UserProfile>(db.getCurrentUser());
  const [fbUser, setFbUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);
  const [deactivatedError, setDeactivatedError] = useState<string | null>(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isActionMenuOpen, setIsActionMenuOpen] = useState(false);
  const [auditsParent, setAuditsParent] = useState(db.getAudits());
  const [showNotifications, setShowNotifications] = useState(false);
  const [pendingAccounts, setPendingAccounts] = useState<any[]>([]);
  const [pendingRequests, setPendingRequests] = useState<any[]>([]);
  const [messagesOfficiels, setMessagesOfficiels] = useState<MessageOfficiel[]>([]);
  const [messagesReponses, setMessagesReponses] = useState<MessageReponse[]>([]);
  const [activeMsgDetail, setActiveMsgDetail] = useState<MessageOfficiel | null>(null);
  const [showReplyForm, setShowReplyForm] = useState(false);
  const [replyText, setReplyText] = useState("");
  const [isSendingReply, setIsSendingReply] = useState(false);
  const [replySuccess, setReplySuccess] = useState("");

  // Custom onboarding and pending approval states
  const [onboardingNeeded, setOnboardingNeeded] = useState(false);
  const [pendingApproval, setPendingApproval] = useState(false);
  const [accountDetails, setAccountDetails] = useState<any>(null);

  // States for Mobile / Desktop simulation mode
  const [forceDesktop, setForceDesktop] = useState(
    () => localStorage.getItem("forceDesktop") === "true"
  );
  const [isMobileDevice, setIsMobileDevice] = useState(false);
  const [showMobileBanner, setShowMobileBanner] = useState(false);
  const [securityToast, setSecurityToast] = useState<string | null>(null);

  // Real-time Banned Users Kick Out Hook
  useEffect(() => {
    if (!fbUser || !fbUser.email) return;
    const emailLower = fbUser.email.toLowerCase().trim();
    const docId = emailLower.replace(/[^a-z0-9]/g, '_');
    
    // Subscribe to this specific banned user document in real-time
    const banRef = doc(firestore, 'banned_users', docId);
    const unsubscribe = onSnapshot(banRef, (docSnap) => {
      if (docSnap.exists()) {
        const banReason = docSnap.data().reason || "Non sp√©cifi√©e";
        auth.signOut().then(() => {
          alert(`Votre acc√®s a √©t√© r√©voqu√© par l'administration. Raison: ${banReason}`);
          window.location.reload();
        });
      }
    });

    return () => unsubscribe();
  }, [fbUser]);

  useEffect(() => {
    if (securityToast) {
      const timer = setTimeout(() => {
        setSecurityToast(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [securityToast]);

  useEffect(() => {
    const handleGlobalAlert = (e: Event) => {
      const detail = (e as CustomEvent).detail;
      if (detail) {
        setSecurityToast(detail);
      }
    };
    window.addEventListener("security-alert", handleGlobalAlert);
    return () => window.removeEventListener("security-alert", handleGlobalAlert);
  }, []);

  // --- TRA√áABILIT√â INT√âGRALE EXCELLENCE HSE ---
  const trackActivity = (action: string, detail: string) => {
    if (!user || !user.id) return;
    const email = (user as any).email || user.name || "agent_excellence";
    
    try {
      const historyKey = "excellence_trace_" + user.id;
      const currentTraces = JSON.parse(localStorage.getItem(historyKey) || "[]");
      currentTraces.unshift({
        action,
        detail,
        timestamp: new Date().toISOString()
      });
      localStorage.setItem(historyKey, JSON.stringify(currentTraces.slice(0, 100)));
      window.dispatchEvent(new CustomEvent("trace-updated"));
    } catch (e) {
      console.error("Local trace storage error", e);
    }

    db.logAuditEvent(action, email).catch(err => console.error("Trace log error:", err));
  };

  // 1. Suivi des changements d'onglets du Dashboard principal
  useEffect(() => {
    if (!user || !user.id) return;
    trackActivity("NAVIGATION_ONGLET", `Navigation vers l'onglet : ${activeTab}`);
  }, [activeTab, user?.id]);

  // 2. Tra√ßabilit√© globale de tous les clics sur les boutons / √©l√©ments interactifs de la plateforme
  useEffect(() => {
    const handleGlobalClick = (e: MouseEvent) => {
      if (!user || !user.id) return;
      const target = e.target as HTMLElement;
      if (!target) return;
      
      const clickable = target.closest("button, a, [role='button']");
      if (clickable) {
        const textValue = (clickable.textContent || "").trim().substring(0, 40);
        const elementId = clickable.id || clickable.className?.split(" ")[0] || "element";
        trackActivity("CLIC_ACTION", `Clic sur l'√©l√©ment : "${textValue}" (ID/Classe: ${elementId})`);
      }
    };
    document.addEventListener("click", handleGlobalClick);
    return () => document.removeEventListener("click", handleGlobalClick);
  }, [user?.id]);

  // 3. Compteur actif et synchronisation des minutes pass√©es sur l'App
  useEffect(() => {
    if (!user || !user.id) return;
    
    const timingKey = "excellence_active_sec_" + user.id;
    if (!localStorage.getItem(timingKey)) {
      localStorage.setItem(timingKey, "0");
    }

    const interval = setInterval(() => {
      if (document.hidden) return; // Ne compte que si l'onglet est au premier plan
      
      const currentSeconds = Number(localStorage.getItem(timingKey) || "0") + 10;
      localStorage.setItem(timingKey, currentSeconds.toString());
      
      // Synchronisation avec Firestore toutes les 20 secondes
      if (currentSeconds % 20 === 0) {
        db.updateAccountActiveTime(user.id, currentSeconds).then(() => {
          window.dispatchEvent(new CustomEvent("time-synced"));
        });
      }
    }, 10000);

    return () => clearInterval(interval);
  }, [user?.id]);

  // 4. D√©tecteur de texte et analyse cyber-vigilance en temps r√©el (Key logging / Draft Scanner)
  useEffect(() => {
    if (!user || !user.id) return;

    const handleInput = (e: Event) => {
      const target = e.target as HTMLInputElement | HTMLTextAreaElement;
      if (!target || !target.tagName || !["INPUT", "TEXTAREA"].includes(target.tagName)) return;
      if (target.type === "password") return;
      
      const val = target.value;
      const fieldId = target.id || target.name || "champ_formulaire";
      
      // D√©tection de menaces √† la vol√©e
      const threatRes = detectThreat(val);
      if (threatRes.isThreat) {
        const activeUser = user;
        db.logSecurityThreat({
          userId: activeUser?.id || "unknown",
          userEmail: (activeUser as any)?.email || "unknown",
          userRole: (activeUser as any)?.actualRole || activeUser?.role || "unknown",
          userSite: activeUser?.site || "unknown",
          threatType: threatRes.type,
          field: `frappe_directe_${fieldId}`,
          rawValue: val,
          sanitizedValue: sanitizeInput(val),
          blocked: false, // On ne bloque pas la frappe physique, on trace
          severity: "HIGH",
          deviceInfo: navigator.userAgent
        }).then(() => {
          window.dispatchEvent(new CustomEvent("security-alert", { 
            detail: `üõ°Ô∏è CYBER-VIGILE : Tentative d'injection bloqu√©e ou suspect√©e dans "${fieldId}"` 
          }));
        }).catch(err => console.error("Error logging security threat:", err));
      }
      
      // Stockage de la saisie en cours d'√©criture
      try {
        const traceKey = "excellence_typing_draft";
        const valTruncated = val.length > 120 ? val.substring(0, 120) + "..." : val;
        localStorage.setItem(traceKey, JSON.stringify({
          userId: user.id,
          userName: user.name,
          userEmail: (user as any).email || "unknown",
          field: fieldId,
          text: valTruncated,
          length: val.length,
          timestamp: new Date().toISOString()
        }));
        window.dispatchEvent(new CustomEvent("typing-updated"));
      } catch (err) {}
    };
    
    document.addEventListener("input", handleInput);
    return () => document.removeEventListener("input", handleInput);
  }, [user?.id]);

  useEffect(() => {
    const checkMobile = () => {
      const ua = navigator.userAgent || navigator.vendor || (window as any).opera;
      const isMobileUA = /android|iphone|ipad|ipod|blackberry|iemobile|opera mini/i?.test(ua);
      const isNarrowMobile = window.innerWidth < 1024;
      setIsMobileDevice(isMobileUA || isNarrowMobile);
      
      const bannerDismissed = localStorage.getItem("dismissMobileBanner") === "true";
      if ((isMobileUA || isNarrowMobile) && !bannerDismissed && !localStorage.getItem("forceDesktop")) {
        setShowMobileBanner(true);
      }
    };
    checkMobile();
    window.addEventListener("resize", checkMobile);
    return () => window.removeEventListener("resize", checkMobile);
  }, []);

  useEffect(() => {
    const metaViewport = document.querySelector('meta[name="viewport"]');
    if (metaViewport) {
      if (forceDesktop) {
        metaViewport.setAttribute('content', 'width=1366, initial-scale=0.3, maximum-scale=5.0, user-scalable=yes');
      } else {
        metaViewport.setAttribute('content', 'width=device-width, initial-scale=1.0');
      }
    }
  }, [forceDesktop]);

  useEffect(() => {
    let unsubscribeAccountSnap: (() => void) | null = null;

    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      setAuthLoading(true);
      setDeactivatedError(null);
      setAuthError(null);
      setOnboardingNeeded(false);
      setPendingApproval(false);
      setAccountDetails(null);

      if (unsubscribeAccountSnap) {
        unsubscribeAccountSnap();
        unsubscribeAccountSnap = null;
      }

      if (firebaseUser) {
        setFbUser(firebaseUser);
        const email = firebaseUser.email || "";
        const isSuperAdmin = email.toLowerCase() === "yahyaouzrirou@gmail.com";

        try {
          if (isSuperAdmin) {
            // Super admin bypasses onboarding & has automatic active status
            const profile = await db.syncAndOnboardUser(
              firebaseUser,
              "Ouzrirou Yahya",
              "TOUS" as any
            );
            setUser(profile);
            db.setupRealtimeSync();
            setAuthLoading(false);
          } else {
            // Listen in real-time to the normal user's account document
            const accountRef = doc(firestore, 'accounts', firebaseUser.uid);
            unsubscribeAccountSnap = onSnapshot(accountRef, (docSnap) => {
              if (!docSnap.exists()) {
                const isAlreadyOnboarded = localStorage.getItem('onboarded_' + firebaseUser.uid) === 'true';
                if (isAlreadyOnboarded) {
                  // User has completed onboarding, but their Firestore doc is missing => Rejected/Refused!
                  setPendingApproval(true);
                  setAccountDetails({ name: firebaseUser.displayName || 'Collaborateur', rejected: true });
                  setUser(null as any);
                } else {
                  // Complete profile is field
                  setOnboardingNeeded(true);
                  setUser(null as any);
                }
              } else {
                const account = docSnap.data();
                setAccountDetails(account);
                
                if (account.active === false) {
                  // Wait for approval
                  setPendingApproval(true);
                  setUser(null as any);
                } else {
                  // Account is active! Approve user and set up session
                  const userProfile: UserProfile = {
                    id: firebaseUser.uid,
                    name: account.name,
                    role: (account.role === 'SUPER_ADMIN' || account.role === 'ADMIN') ? 'ADMIN_HSE' : 'INSPECTEUR',
                    site: account.site,
                    avatar: '',
                  };
                  (userProfile as any).actualRole = account.role;
                  (userProfile as any).active = account.active;
                  (userProfile as any).email = account.email;
                  (userProfile as any).fonction = account.fonction || '';
                  
                  db.saveSessionDirectly(userProfile);
                  setUser(userProfile);
                  db.setupRealtimeSync();
                  setPendingApproval(false);
                  setOnboardingNeeded(false);
                }
              }
              setAuthLoading(false);
            }, (error) => {
              console.error("Error listening to user doc", error);
              setAuthError("Erreur de synchronisation profile: " + error.message);
              setAuthLoading(false);
            });
          }
        } catch (e: any) {
          setAuthError("Erreur d'authentification: " + e.message);
          setAuthLoading(false);
        }
      } else {
        setFbUser(null);
        setUser(null as any);
        setAuthLoading(false);
      }
    });

    return () => {
      unsubscribe();
      if (unsubscribeAccountSnap) {
        unsubscribeAccountSnap();
      }
    };
  }, []);

  const notifiedIds = useRef<Set<string>>(new Set());

  useEffect(() => {
    // Request permission for push notifications
    if (Notification.permission === "default") {
      Notification.requestPermission();
    }

    const checkSync = () => setUnsynced(db.getUnsyncedCount());
    checkSync();

    // Listen for connection changes
    const handleNetworkChange = (e: any) => {
      if (e && e.type === "network-status") {
        setIsOnline(e.detail.online);
      } else {
        setIsOnline(navigator.onLine);
      }
      checkSync();
    };

    window.addEventListener("online", handleNetworkChange);
    window.addEventListener("offline", handleNetworkChange);
    window.addEventListener("network-status" as any, handleNetworkChange);

    // Real-time synchronization callback with notification system
    db.onChange(() => {
      checkSync();
      setAuditsParent(db.getAudits());

      // Update pending accounts for admin if logged in
      const profile = db.getCurrentUser();
      const userRole = (profile as any)?.actualRole;
      if (userRole === 'SUPER_ADMIN' || userRole === 'ADMIN') {
        const localAccounts = db.getAccountsLocal();
        const pending = localAccounts.filter((acc: any) => acc.active === false);
        setPendingAccounts(pending);

        // Push notification of the pending registration to admin
        pending.forEach((acc: any) => {
          if (!notifiedIds.current.has(acc.uid)) {
            notifiedIds.current.add(acc.uid);
            if (Notification.permission === "granted") {
              new Notification("NOUVELLE INSCRIPTION EN ATTENTE", {
                body: `${acc.name} (${acc.fonction}) - Site: ${acc.site}`,
                icon: "/logo.png",
              });
            }
          }
        });
      }

      // Check for new urgent items
      const anomalies = db.getAnomalies();
      const criticalAnomaly = anomalies.find(
        (a) => a.criticite === "CRITIQUE" && !notifiedIds.current.has(a.id),
      );
      if (criticalAnomaly && Notification.permission === "granted") {
        notifiedIds.current.add(criticalAnomaly.id);
        new Notification("ALERTE S√âCURIT√â CRITIQUE", {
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

    const interval = setInterval(checkSync, 5050);
    return () => {
      clearInterval(interval);
      window.removeEventListener("online", handleNetworkChange);
      window.removeEventListener("offline", handleNetworkChange);
      window.removeEventListener("network-status" as any, handleNetworkChange);
    };
  }, []);

  const handleSync = async () => {
    if (!isOnline) {
      alert("Mode hors-ligne : Synchronisation impossible.");
      return;
    }
    setIsSyncing(true);
    await db.syncAll();
    setUnsynced(db.getUnsyncedCount());
    setIsSyncing(false);
    triggerSuccess("Synchronisation des donn√©es HSE termin√©e avec succ√®s !");
  };

  const isUserAdmin = !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));
  const isSuperAdmin = !!(user && ((user as any).actualRole === "SUPER_ADMIN" || (user.role as string) === "SUPER_ADMIN" || (user as any).email === "yahyaouzrirou@gmail.com" || user.name === "Ouzrirou Yahya"));
  const isDirectionAllowed = isSuperAdmin || !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "ADMIN_HSE"));

  useEffect(() => {
    if (activeTab === "direction" && !isDirectionAllowed) {
      setActiveTab("home");
    }
  }, [activeTab, isDirectionAllowed]);

  // Real-time listener for pending_requests
  useEffect(() => {
    if (!isUserAdmin) {
      setPendingRequests([]);
      return;
    }
    
    const unsubscribe = onSnapshot(
      collection(firestore, "pending_requests"),
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => {
          const req = doc.data();
          if (req.status === 'PENDING') {
            list.push({ uid: doc.id, ...req });
          }
        });
        setPendingRequests(list);

        // Push micro-notification to the session list and browser
        list.forEach((req: any) => {
          const key = `pending_req_${req.uid}`;
          if (!notifiedIds.current.has(key)) {
            notifiedIds.current.add(key);
            if (Notification.permission === "granted") {
              new Notification("Nouvelle demande d'acc√®s", {
                body: `Compte en attente : ${req.name} souhaite rejoindre ${req.site}`,
                icon: "/logo.png",
              });
            }
          }
        });
      },
      (error) => {
        console.error("Error subscribing to pending_requests:", error);
      }
    );

    return () => unsubscribe();
  }, [isUserAdmin]);

  // Real-time listener for messages_officiels
  useEffect(() => {
    if (!fbUser || !user) {
      setMessagesOfficiels([]);
      return;
    }

    const unsubscribe = db.onMessagesChange(() => {
      const currentSite = user.site || 'SMI';
      const isUserAdmin = !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));
      const userSiteArg = isUserAdmin ? 'TOUS' : currentSite;
      const msgs = db.getMessagesOfficiels(userSiteArg, user.id, (user as any).email);
      setMessagesOfficiels(msgs);

      // Check for incoming CRITIQUE notifications
      msgs.forEach((msg) => {
        if (msg.importance === 'CRITIQUE') {
          const key = `critical_msg_${msg.id}`;
          const isRecipient = msg.destinataires === 'TOUS' || 
                              msg.destinataires === currentSite || 
                              msg.destinataires === user.id || 
                              ((user as any).email && msg.destinataires.toLowerCase() === (user as any).email.toLowerCase());
          const isNotReadYet = !msg.lu.includes(user.id);
          
          if (isRecipient && isNotReadYet && !notifiedIds.current.has(key)) {
            notifiedIds.current.add(key);
            if (Notification.permission === "granted") {
              new Notification("‚ö†Ô∏è MESSAGE CRITIQUE EXCELLENCE", {
                body: msg.titre,
                icon: "/logo.png",
              });
            }
          }
        }
      });
    });

    return () => unsubscribe();
  }, [fbUser, user]);

  // Real-time listener for messages responses (replies)
  useEffect(() => {
    if (!fbUser || !user) {
      setMessagesReponses([]);
      return;
    }

    const unsubscribe = db.onReponsesChange(() => {
      setMessagesReponses(db.getMessageReponses());
    });

    return () => unsubscribe();
  }, [fbUser, user]);

  const triggerSuccess = (msg?: string) => {
    setSuccessMessage(msg || "Op√©ration transmise avec succ√®s");
    setShowSuccess(true);
    setTimeout(() => setShowSuccess(false), 3000);
  };

  const pendingDeletions = auditsParent.filter((a) => a.deleteRequested);
  const pendingDeletionsCount = pendingDeletions.length;
  const unreadMessagesCount = messagesOfficiels.filter(m => !m.lu.includes(user?.id || '')).length;
  const totalPendingNotifications = pendingDeletionsCount + (isUserAdmin ? pendingRequests.length : 0) + unreadMessagesCount;

  if (authLoading) {
    return (
      <div className="min-h-screen bg-zinc-950 flex flex-col items-center justify-center text-slate-100 p-6 font-sans">
        <div className="relative flex flex-col items-center p-8 bg-zinc-900/60 rounded-3xl border border-zinc-800/80 backdrop-blur-sm shadow-2xl max-w-sm w-full text-center">
          <div className="absolute inset-0 bg-gradient-to-tr from-red-600/5 via-transparent to-transparent pointer-events-none rounded-3xl animate-pulse" />
          <div className="w-10 h-10 border-4 border-red-600 border-t-transparent rounded-full animate-spin mb-6" />
          <h2 className="text-[14px] font-black uppercase tracking-widest text-[#E82127] mb-1">HYDRO<span className="text-amber-500">MINES</span></h2>
          <p className="text-[10px] uppercase font-mono tracking-wider text-slate-400">Restauration de session...</p>
        </div>
      </div>
    );
  }

  if (fbUser && onboardingNeeded) {
    return (
      <OnboardingPage 
        fbUser={fbUser} 
        onComplete={async (submittedDetails) => {
          setAuthLoading(true);
          try {
            localStorage.setItem('onboarded_' + fbUser.uid, 'true');
            const acc = await db.registerNewAccount(
              fbUser.uid,
              fbUser.email || '',
              submittedDetails.name,
              submittedDetails.fonction,
              submittedDetails.site
            );
            setAccountDetails(acc);
            setOnboardingNeeded(false);
            setPendingApproval(true);
          } catch (err: any) {
            localStorage.removeItem('onboarded_' + fbUser.uid);
            setAuthError("Erreur d'enregistrement: " + err.message);
          } finally {
            setAuthLoading(false);
          }
        }}
        onCancel={async () => {
          setAuthLoading(true);
          await db.logout();
          setOnboardingNeeded(false);
          setPendingApproval(false);
          setAuthLoading(false);
        }}
      />
    );
  }

  if (fbUser && pendingApproval) {
    return (
      <PendingApprovalPage 
        accountDetails={accountDetails} 
        onCancel={async () => {
          setAuthLoading(true);
          await db.logout();
          setOnboardingNeeded(false);
          setPendingApproval(false);
          setAuthLoading(false);
        }}
      />
    );
  }

  if (!user) {
    return (
      <LoginPage 
        deactivatedError={deactivatedError} 
        authError={authError} 
        setAuthError={setAuthError} 
      />
    );
  }

  return (
    <div
      className={`flex min-h-screen font-sans transition-all duration-500 ${
        forceDesktop ? "min-w-[1366px] overflow-x-auto" : "w-full"
      } ${teslaMode ? "text-zinc-100" : "text-slate-800"}`}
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
      {securityToast && (
        <div className="fixed bottom-6 right-6 z-50 bg-red-600 border border-red-500/50 text-white rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-4 max-w-md backdrop-blur-md">
          <div className="w-10 h-10 bg-black/20 rounded-xl flex items-center justify-center shrink-0">
            <ShieldAlert className="w-6 h-6 text-white animate-pulse" />
          </div>
          <div className="flex-1">
            <h4 className="font-bold text-xs uppercase tracking-widest text-red-100 font-sans">Alerte S√©curit√© HSE</h4>
            <p className="text-sm font-semibold">{securityToast}</p>
          </div>
        </div>
      )}

      {/* Dynamic Offline / Smart Sync Layer Toast */}
      {(!isOnline || unsynced > 0) && (
        <div 
          id="sync-status-toast" 
          className={`fixed bottom-6 left-6 z-50 rounded-2xl px-5 py-4 shadow-2xl border flex items-center gap-4 max-w-md backdrop-blur-md transition-all duration-300 ${
            !isOnline 
              ? "bg-amber-950/90 border-amber-500/40 text-amber-100" 
              : "bg-emerald-950/90 border-emerald-500/40 text-emerald-100"
          }`}
        >
          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
            !isOnline ? "bg-amber-500/20 text-amber-400" : "bg-emerald-500/20 text-emerald-400"
          }`}>
            {!isOnline ? (
              <WifiOff className="w-5 h-5 animate-pulse" />
            ) : isSyncing ? (
              <RefreshCcw className="w-5 h-5 animate-spin" />
            ) : (
              <Wifi className="w-5 h-5 text-emerald-400" />
            )}
          </div>
          <div className="flex-1">
            <div className="flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 rounded-full animate-ping bg-current" />
              <h4 className="font-bold text-[10px] uppercase tracking-widest opacity-80 font-mono">
                {!isOnline ? "MODE HORS-LIGNE" : "SYNCHRONISATION EN ATTENTE"}
              </h4>
            </div>
            <p className="text-xs font-semibold mt-0.5">
              {!isOnline 
                ? "Mode local actif. Vos rapports sont enregistr√©s sur votre appareil." 
                : `${unsynced} modification(s) en attente.`}
            </p>
          </div>
          {isOnline && unsynced > 0 && (
            <button
              onClick={handleSync}
              disabled={isSyncing}
              className="px-3 py-1.5 bg-emerald-500 hover:bg-emerald-600 disabled:bg-emerald-700 text-black font-bold text-[11px] uppercase tracking-wider rounded-lg transition-all active:scale-95 disabled:scale-100 flex items-center gap-1 shrink-0 cursor-pointer"
            >
              {isSyncing ? (
                <>
                  <RefreshCcw className="w-3 h-3 animate-spin" />
                  Saisie...
                </>
              ) : (
                <>
                  <RefreshCcw className="w-3 h-3" />
                  Synchroniser
                </>
              )}
            </button>
          )}
        </div>
      )}
      {/* Sidebar - Desktop */}
      <aside
        className={`fixed top-0 left-0 h-full border-r flex flex-col z-50 transition-all duration-300 backdrop-blur-md ${
          sidebarOpen ? "w-64 translate-x-0" : "w-20 -translate-x-full lg:translate-x-0"
        } ${
          teslaMode
            ? "bg-zinc-950/20 border-zinc-900/40 text-slate-200"
            : "bg-white/20 border-slate-200/30 text-slate-800"
        }`}
      >
        <div
          className={`h-24 px-4 flex items-center justify-center relative overflow-hidden transition-all duration-300 border-b border-[#D4AF37]/30 w-[calc(100%+1px)] -mr-px z-30`}
          style={{
            backgroundImage: `url(${bannerExcellence})`,
            backgroundSize: "cover",
            backgroundPosition: "left center",
          }}
        >
          <div className="absolute inset-0 bg-white/20 backdrop-blur-[0.5px] z-0" />

          <div
            onClick={() => setSidebarOpen(!sidebarOpen)}
            title={sidebarOpen ? "Masquer le menu" : "Afficher le menu"}
            className="flex items-center justify-center overflow-hidden transition-all cursor-pointer hover:opacity-90 active:scale-95 h-16 w-full z-10 relative"
          >
            <img
              src={excellenceLogo}
              alt="Excellence Logo"
              className="h-14 max-h-full w-auto object-contain logo-cinematic transition-all filter drop-shadow-md"
            />
          </div>

          {sidebarOpen && (
            <button
              onClick={() => setSidebarOpen(false)}
              title="Masquer le menu"
              className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 rounded-xl transition-all active:scale-95 z-20 cursor-pointer flex items-center justify-center bg-white/85 hover:bg-white text-slate-700 hover:text-slate-900 border border-[#D4AF37]/40 shadow-sm backdrop-blur-md"
            >
              <PanelLeftClose className="w-4.5 h-4.5" />
            </button>
          )}
        </div>

        <nav className="flex-1 overflow-y-auto py-4 custom-scrollbar group">
          {sidebarOpen ? (
            <p className="sidebar-category">PILOTAGE & STRAT√âGIE</p>
          ) : (
            <div className="mx-4 my-2 border-t border-white/10" />
          )}
          {isDirectionAllowed && (
            <SidebarNavItem
              active={activeTab === "direction"}
              icon={<BarChart2 />}
              label="Direction"
              onClick={() => setActiveTab("direction")}
              iconColor="text-[#D4AF37]"
              teslaMode={teslaMode}
              sidebarOpen={sidebarOpen}
            />
          )}
          <SidebarNavItem
            active={activeTab === "home"}
            icon={<Home />}
            label="Espace HSE"
            onClick={() => setActiveTab("home")}
            iconColor="text-blue-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "audit"}
            icon={<ShieldCheck />}
            label="Visites de terrain"
            onClick={() => setActiveTab("audit")}
            iconColor="text-blue-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "monthly-reports"}
            icon={<FileText />}
            label="Pr√©sentations"
            onClick={() => setActiveTab("monthly-reports")}
            iconColor="text-blue-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />

          {sidebarOpen ? (
            <p className="sidebar-category">OP√âRATIONS TERRAIN</p>
          ) : (
            <div className="mx-4 my-2 border-t border-white/10" />
          )}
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
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "meeting"}
            icon={<BookOpen />}
            label="Dialogues de s√©curit√©"
            onClick={() => setActiveTab("meeting")}
            iconColor="text-emerald-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />

          {sidebarOpen ? (
            <p className="sidebar-category">ACADEMY & CULTURE</p>
          ) : (
            <div className="mx-4 my-2 border-t border-white/10" />
          )}
          <SidebarNavItem
            active={activeTab === "safety-culture"}
            icon={<Zap />}
            label="Culture & Formations"
            onClick={() => setActiveTab("safety-culture")}
            iconColor="text-emerald-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "score-securite"}
            icon={<Trophy />}
            label="Score S√©curit√©"
            onClick={() => setActiveTab("score-securite")}
            iconColor="text-emerald-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "workforce"}
            icon={<Users />}
            label="Gestion Effectifs"
            onClick={() => setActiveTab("workforce")}
            iconColor="text-emerald-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />

          {sidebarOpen ? (
            <p className="sidebar-category">INTELLIGENCE EXPERTE</p>
          ) : (
            <div className="mx-4 my-2 border-t border-white/10" />
          )}
          <SidebarNavItem
            active={activeTab === "laws"}
            icon={<BookOpen />}
            label="R√©f√©rentiel L√©gal"
            onClick={() => setActiveTab("laws")}
            iconColor="text-amber-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "iso"}
            icon={<Award />}
            label="Certification ISO"
            onClick={() => setActiveTab("iso")}
            iconColor="text-[#D4AF37]"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "documents"}
            icon={<FolderOpen />}
            label="Gestion Documentaire"
            onClick={() => setActiveTab("documents")}
            iconColor="text-amber-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "risks"}
            icon={<ShieldAlert />}
            label="Registre des Risques"
            onClick={() => setActiveTab("risks")}
            iconColor="text-rose-500"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          <SidebarNavItem
            active={activeTab === "objectifs"}
            icon={<Target />}
            label="Objectifs & Cibles"
            onClick={() => setActiveTab("objectifs")}
            iconColor="text-sky-400"
            teslaMode={teslaMode}
            sidebarOpen={sidebarOpen}
          />
          {isSuperAdmin && (
            <SidebarNavItem
              active={activeTab === "settings"}
              icon={<Settings />}
              label="Param√®tres"
              onClick={() => setActiveTab("settings")}
              iconColor="text-amber-500"
              teslaMode={teslaMode}
              sidebarOpen={sidebarOpen}
            />
          )}
        </nav>

        <div
          className={`${sidebarOpen ? "p-6" : "p-3"} border-t ${
            teslaMode ? "border-zinc-900/45 bg-transparent" : "border-slate-200/30"
          }`}
        >
          <div
            className={`flex items-center gap-3 ${
              sidebarOpen ? "p-3 rounded-2xl" : "p-1.5 rounded-xl justify-center"
            } ${
              teslaMode
                ? "bg-zinc-900/40 border border-zinc-800/40"
                : "bg-slate-100/40 border border-slate-200/50"
            }`}
          >
            <div className="w-8 h-8 rounded-lg bg-hydro text-white flex items-center justify-center font-black text-[10px] shrink-0">
              {user.name
                .split(" ")
                .map((n) => n[0])
                .join("")}
            </div>
            {sidebarOpen && (
              <div className="flex-1 overflow-hidden animate-fadeIn">
                <p
                  className={`text-[10px] font-black truncate relative z-10 ${
                    teslaMode ? "text-white" : "text-slate-800"
                  }`}
                >
                  {user.name}
                </p>
                <p className="text-[8px] text-slate-400 font-bold uppercase truncate">
                  {user.role}
                </p>
              </div>
            )}
            {sidebarOpen && (
              <button
                onClick={async () => {
                  await db.logout();
                  setUser(null as any);
                  setFbUser(null);
                  setOnboardingNeeded(false);
                  setPendingApproval(false);
                }}
                className={`p-1.5 rounded-lg border transition-all cursor-pointer hover:scale-105 active:scale-95 shrink-0 ${
                  teslaMode
                    ? "bg-red-950/20 border-red-900/30 text-red-400 hover:bg-red-900/40"
                    : "bg-red-50 border-red-100 text-[#e22d30] hover:bg-red-100"
                }`}
                title="Se d√©connecter"
              >
                <LogOut className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
          {!sidebarOpen && (
            <button
              onClick={async () => {
                await db.logout();
                setUser(null as any);
                setFbUser(null);
                setOnboardingNeeded(false);
                setPendingApproval(false);
              }}
              className={`mt-2 p-1.5 w-full rounded-lg border transition-all cursor-pointer hover:scale-105 active:scale-95 flex items-center justify-center ${
                teslaMode
                  ? "bg-red-950/20 border-red-900/35 text-red-400 hover:bg-red-900/45"
                  : "bg-red-50 border-red-100 text-[#e22d30] hover:bg-red-100"
              }`}
              title="Se d√©connecter"
            >
              <LogOut className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </aside>

      {/* Main Content */}
      <main
        className={`flex-1 flex flex-col min-w-0 transition-all duration-300 ${sidebarOpen ? "lg:pl-64" : "lg:pl-20 pl-0"}`}
      >
        <header
          className="dashboard-header h-24 border-b flex items-center justify-between px-8 sticky top-0 z-40 transition-all duration-500 overflow-hidden relative text-white border-[#D4AF37]/30"
          style={{
            backgroundImage: `url(${bannerExcellence})`,
            backgroundSize: "cover",
            backgroundPosition: "left center",
          }}
        >
          <div className="absolute inset-0 bg-white/20 backdrop-blur-[0.5px] z-0 pointer-events-none" />
          <div className="flex items-center gap-6 relative z-10">
            {!sidebarOpen ? (
              <button
                onClick={() => setSidebarOpen(true)}
                title="Afficher le menu"
                className={`p-3 rounded-2xl flex items-center justify-center transition-all duration-300 shadow-md active:scale-95 border cursor-pointer ${
                  teslaMode
                    ? "bg-zinc-900 border-zinc-800 text-white hover:bg-zinc-800"
                    : "bg-white border-slate-200 text-slate-700 hover:bg-slate-50 shadow-sm"
                }`}
              >
                <PanelLeftOpen className="w-5 h-5" />
              </button>
            ) : (
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-3 bg-slate-900 text-white rounded-2xl lg:hidden shadow-lg shadow-slate-200"
                title="Masquer le menu"
              >
                <Activity className="w-5 h-5" />
              </button>
            )}

            {isUserAdmin ? (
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
            ) : (
              <div
                className={`px-5 py-3 rounded-2xl border text-[10px] font-black uppercase tracking-widest ${
                  teslaMode
                    ? "bg-zinc-950/40 border-zinc-800 text-zinc-300"
                    : "bg-slate-50 border-slate-200 text-slate-800"
                }`}
              >
                Chantier Actif : <span className="text-hydro font-black">{user?.site || "SMI"}</span>
              </div>
            )}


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
              className={`relative overflow-hidden flex items-center justify-center transition-all duration-500 border cursor-pointer ${
                teslaMode
                  ? "gap-2.5 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.15em] bg-zinc-900 text-amber-500 border-zinc-800 shadow-[0_0_15px_rgba(245,158,11,0.15)] hover:text-white hover:border-[#e82127]/40 scale-[1.02]"
                  : "p-3 rounded-2xl bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-sm hover:scale-[1.02]"
              }`}
            >
              {teslaMode ? (
                <>
                  <Moon className="w-3.5 h-3.5 text-amber-500 animate-[pulse_2s_infinite]" />
                  <span className="font-tech text-amber-500 font-bold">MODE NUIT üåô</span>
                </>
              ) : (
                <Sun className="w-3.5 h-3.5 text-amber-500 animate-[spin_8s_linear_infinite]" />
              )}
            </button>

            {/* Desktop Mode Toggle (Visible only if a mobile device or narrow screen is detected) */}
            {isMobileDevice && (
              <button
                id="desktop-mode-toggle"
                onClick={() => {
                  const newVal = !forceDesktop;
                  setForceDesktop(newVal);
                  localStorage.setItem("forceDesktop", String(newVal));
                }}
                className={`relative overflow-hidden flex items-center gap-2.5 px-5 py-3 rounded-2xl text-[10px] font-black uppercase tracking-[0.14em] transition-all duration-500 border cursor-pointer ${
                  forceDesktop
                    ? teslaMode
                      ? "bg-[#E82127] text-white border-[#E82127] shadow-[0_0_15px_rgba(232,33,39,0.3)] scale-[1.02]"
                      : "bg-slate-950 text-white border-slate-900 shadow-lg scale-[1.02]"
                    : teslaMode
                      ? "bg-zinc-900 text-zinc-400 border-zinc-800 hover:text-white"
                      : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50 hover:text-slate-900 shadow-sm"
                }`}
                title={forceDesktop ? "Retourner √† la version Mobile" : "Forcer la version Ordinateur (Desktop)"}
              >
                {forceDesktop ? (
                  <>
                    <Smartphone className="w-3.5 h-3.5" />
                    <span className="font-bold">VERSION MOBILE üì±</span>
                  </>
                ) : (
                  <>
                    <Monitor className="w-3.5 h-3.5" />
                    <span className="font-bold">VERSION ORDINATEUR üíª</span>
                  </>
                )}
              </button>
            )}

            <button
              onClick={() => setShowNotifications(true)}
              className={`relative p-3 transition-all border rounded-2xl cursor-pointer ${
                teslaMode
                  ? "bg-zinc-900/60 text-zinc-400 hover:text-white border-zinc-800"
                  : "bg-slate-50 text-slate-400 hover:text-slate-900 border-slate-100"
              }`}
            >
              <Bell className="w-5 h-5" />
              {totalPendingNotifications > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-600 text-white rounded-full text-[9px] font-black flex items-center justify-center animate-pulse border-2 border-white">
                  {totalPendingNotifications}
                </span>
              )}
            </button>

            <button
              onClick={handleSync}
              disabled={!isOnline}
              className={`flex items-center gap-2 px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-sm ${
                !isOnline
                  ? "bg-amber-950/20 text-amber-500 border border-amber-900/30 cursor-not-allowed"
                  : unsynced > 0
                    ? "bg-mines text-white shadow-mines/20"
                    : teslaMode
                      ? "bg-emerald-950/20 text-emerald-400 border border-emerald-900/30"
                      : "bg-emerald-50 text-emerald-600 border border-emerald-100"
              }`}
            >
              {isOnline ? (
                <RefreshCcw
                  className={`w-3.5 h-3.5 ${isSyncing ? "animate-spin" : ""}`}
                />
              ) : (
                <WifiOff className="w-3.5 h-3.5 animate-pulse" />
              )}
              {!isOnline ? "HORS-LIGNE" : unsynced > 0 ? `${unsynced} SYNC` : "SYNC OK"}
            </button>

            <div
              onClick={() => isSuperAdmin && setActiveTab("settings")}
              className="w-12 h-12 rounded-2xl bg-gradient-to-br from-slate-800 to-slate-900 flex items-center justify-center text-white font-black text-sm shadow-xl cursor-pointer hover:scale-105 active:scale-95 transition-all italic border border-white/10"
            >
              {user.name.charAt(0)}
            </div>
          </div>
        </header>

        <section className="flex-1 p-8 overflow-y-auto relative custom-scrollbar">
          {/* Mobile Suggestion Banner */}
          <AnimatePresence>
            {showMobileBanner && !forceDesktop && (
              <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className={`mb-6 p-4 rounded-3xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-all ${
                  teslaMode
                    ? "bg-zinc-950/80 border-zinc-805 text-zinc-300 shadow-[0_4px_30px_rgba(0,0,0,0.5)]"
                    : "bg-[#fcf8e3] border-[#fbeed5] text-[#c29c50] shadow-md shadow-slate-150"
                }`}
              >
                <div className="flex gap-3">
                  <div className={`p-2 rounded-xl shrink-0 ${teslaMode ? "bg-zinc-900 text-amber-500 animate-pulse" : "bg-[#f5e79e] text-[#b48028]"}`}>
                    <Smartphone className="w-5 h-5" />
                  </div>
                  <div className="text-left">
                    <h4 className="text-[11px] font-black uppercase tracking-wider mb-0.5">
                      üì± APPARENCE MOBILE D√âTECT√âE
                    </h4>
                    <p className="text-[10px] sm:text-[11px] leading-relaxed font-semibold opacity-90">
                      Pour une visibilit√© parfaite et sans distorsion de toutes vos dashboards, activez le <strong>Mode Bureau (Version Ordinateur)</strong> directement dans l'application.
                    </p>
                  </div>
                </div>
                <div className="flex gap-2 self-end md:self-center shrink-0">
                  <button
                    onClick={() => {
                      setForceDesktop(true);
                      localStorage.setItem("forceDesktop", "true");
                    }}
                    className={`px-4 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                      teslaMode
                        ? "bg-[#E82127] hover:bg-red-700 text-white shadow-lg"
                        : "bg-slate-900 hover:bg-slate-800 text-white shadow-sm"
                    }`}
                  >
                    Activer
                  </button>
                  <button
                    onClick={() => {
                      setShowMobileBanner(false);
                      localStorage.setItem("dismissMobileBanner", "true");
                    }}
                    className={`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest transition-all cursor-pointer ${
                      teslaMode
                        ? "bg-zinc-900 border border-zinc-800 text-zinc-400 hover:text-white"
                        : "bg-slate-100 text-slate-550 hover:bg-slate-200"
                    }`}
                  >
                    Ignorer
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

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
                      Nouveau Dialogue S√©curit√©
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
                {successMessage}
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
                  if (tab === "anomaly") return <AnomalyModule onTabChange={setActiveTab} />;
                  if (tab === "event") return <EvenementModule />;
                  if (tab === "capa") return <CAPAModule />;
                  if (tab === "vgp") return <VGPModule />;
                  if (tab === "warnings") return (
                    <AvertissementModule
                      onViewWorkforce={(name) => {
                        setWorkforceSearch(name);
                        setActiveTab("workforce");
                      }}
                    />
                  );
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
                  if (tab === "anomaly") return <AnomalyModule onTabChange={setActiveTab} />;
                  if (tab === "event") return <EvenementModule />;
                  if (tab === "capa") return <CAPAModule />;
                  if (tab === "vgp") return <VGPModule />;
                  if (tab === "warnings") return (
                    <AvertissementModule
                      onViewWorkforce={(name) => {
                        setWorkforceSearch(name);
                        setActiveTab("workforce");
                      }}
                    />
                  );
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
            {activeTab === "workforce" && (
              <WorkforceModule
                initialSearch={workforceSearch}
                onClearSearch={() => setWorkforceSearch("")}
              />
            )}
            {activeTab === "score-securite" && <ScoreSecuriteModule />}
            {activeTab === "settings" && isSuperAdmin && (
              <SettingsModule
                user={user}
                setUser={(u) => {
                  db.setCurrentUser(u);
                  setUser(u);
                }}
                onSuccess={triggerSuccess}
                messagesOfficiels={messagesOfficiels}
                messagesReponses={messagesReponses}
              />
            )}
            {activeTab === "laws" && <LawModule />}
            {activeTab === "safety-culture" && <SafetyCultureModule />}
            {activeTab === "iso" && <CertificationIsoModule onNavigate={(tab) => setActiveTab(tab)} teslaMode={teslaMode} />}
            {activeTab === "documents" && <DocumentsModule />}
            {activeTab === "risks" && <RegistreRisquesModule />}
            {activeTab === "objectifs" && <ObjectifsCiblesModule />}
            {activeTab === "direction" && isDirectionAllowed && <DirectionDashboard user={user} />}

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
                  ‚úï
                </button>
              </div>

              {/* Body Content */}
              <div className="p-6 md:p-8 space-y-4 max-h-[60vh] overflow-y-auto">
                
                {/* BLOC: MESSAGES OFFICIELS NON LUS */}
                {(() => {
                  const unreadMessages = messagesOfficiels.filter(m => !m.lu.includes(user?.id || ''));
                  if (unreadMessages.length === 0) return null;

                  return (
                    <div className="space-y-3 pb-6 border-b border-dashed border-slate-200 text-left">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-[#E82127] flex items-center gap-1.5">
                          <Megaphone className="w-3.5 h-3.5 text-[#E82127]" />
                          MESSAGES DE L'ADMINISTRATION ({unreadMessages.length})
                        </h4>
                      </div>

                      <div className="space-y-3">
                        {unreadMessages.map((msg) => {
                          return (
                            <div
                              key={msg.id}
                              onClick={() => {
                                setActiveMsgDetail(msg);
                                setShowReplyForm(false);
                                setReplyText("");
                                setReplySuccess("");
                              }}
                              className="p-4 bg-white hover:bg-slate-50 border border-slate-100 rounded-[1.5rem] cursor-pointer flex items-center justify-between transition-all group shadow-xs animate-fade-in"
                            >
                              <div className="flex items-center gap-3">
                                <div className="p-2.5 bg-red-50 text-[#E82127] rounded-xl group-hover:scale-105 transition-transform">
                                  <Mail className="w-5 h-5 text-[#E82127]" />
                                </div>
                                <div>
                                  <p className="text-xs font-black text-slate-800">Un message de la part de l'administration.</p>
                                  <p className="text-[8px] font-mono font-black text-slate-400 mt-0.5 uppercase">
                                    RE√áU LE {new Date(msg.dateEnvoi).toLocaleDateString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                                  </p>
                                </div>
                              </div>
                              <div className="w-8 h-8 rounded-full bg-slate-50 hover:bg-slate-100 flex items-center justify-center text-slate-400 group-hover:text-[#E82127] transition-colors">
                                <ArrowRight className="w-4 h-4" />
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })()}

                {user.role !== "ADMIN_HSE" ? (
                  <div className="text-center py-10 space-y-4 border border-dashed rounded-[2rem] p-6 border-slate-200">
                    <ShieldCheck className="w-16 h-16 text-emerald-500 mx-auto" />
                    <div>
                      <h4 className="text-base font-black uppercase text-slate-800">
                        Validation Requise
                      </h4>
                      <p className="text-[12px] text-slate-500 mt-2 max-w-md mx-auto">
                        Seul le Directeur HSE (**Yahya Ouzrirou**) a les acc√®s
                        requis pour ex√©cuter la suppression d√©finitive des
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
                    {/* Block 1: Demandes de cr√©ation de compte en attente */}
                    <div className="space-y-3 pb-6 border-b border-dashed border-slate-200">
                      <div className="flex items-center justify-between">
                        <h4 className="text-[10px] font-black uppercase tracking-widest text-[#E82127]">
                          Demandes de cr√©ation de compte ({pendingRequests.length})
                        </h4>
                        <span className="text-[10.5px] font-black text-rose-600 bg-rose-50 px-2 py-0.5 rounded-lg border border-rose-100 font-mono">
                          HSE SECURITY GATE
                        </span>
                      </div>

                      {pendingRequests.length === 0 ? (
                        <div className="text-center py-6 border border-dashed rounded-[2rem] border-slate-200 bg-slate-50/50">
                          <CheckCircle className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
                          <h5 className="text-[11px] font-black uppercase text-slate-800">
                            Aucune inscription en attente
                          </h5>
                          <p className={`text-[10px] ${teslaMode ? "text-zinc-500" : "text-slate-400"} mt-0.5`}>
                            Tous les collaborateurs ont √©t√© approuv√©s par l'administration.
                          </p>
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-[250px] overflow-y-auto pr-1">
                          {pendingRequests.map((account) => (
                            <div
                              key={account.uid}
                              className={`p-4 rounded-3xl border flex flex-col md:flex-row md:items-center justify-between gap-4 transition-all ${
                                teslaMode
                                  ? "bg-zinc-900 border-zinc-800"
                                  : "bg-slate-50 border-slate-100"
                              }`}
                            >
                              <div className="space-y-1">
                                <div className="flex items-center gap-2">
                                  <span className="text-[8px] font-black bg-blue-100 text-blue-800 px-2 py-0.5 rounded-md uppercase">
                                    {account.site}
                                  </span>
                                  <span className="text-[8px] font-black bg-purple-100 text-purple-700 px-2 py-0.5 rounded-md uppercase">
                                    {account.role || 'HSE_AGENT'}
                                  </span>
                                </div>
                                <h5 className="text-[12px] font-black text-slate-950">
                                  {account.name}
                                </h5>
                                <p className="text-[10px] text-slate-500 font-medium font-sans">
                                  Email: <span className="font-mono font-medium">{account.email}</span>
                                </p>
                                {account.fonction && (
                                  <p className="text-[10px] text-slate-500 font-medium">
                                    Fonction HSE: <strong className="text-slate-700">{account.fonction}</strong>
                                  </p>
                                )}
                                {account.requestedAt && (
                                  <p className="text-[9px] text-slate-400 font-medium">
                                    Inscrit le : {new Date(account.requestedAt).toLocaleDateString()}
                                  </p>
                                )}
                              </div>

                              <div className="flex gap-2 shrink-0 self-end md:self-center">
                                <button
                                  onClick={async () => {
                                    if (confirm(`√ätes-vous s√ªr de vouloir refuser et supprimer le compte de ${account.name} ?`)) {
                                      await db.rejectUser(account.uid);
                                      triggerSuccess(`Demande de ${account.name} rejet√©e.`);
                                    }
                                  }}
                                  className={`px-3 py-2 text-[9px] font-bold uppercase tracking-wider rounded-xl transition-all cursor-pointer border ${
                                    teslaMode
                                      ? "bg-zinc-800 hover:bg-zinc-700 border-zinc-700 text-zinc-300"
                                      : "bg-white hover:bg-rose-50 border-rose-200 text-rose-600 hover:text-rose-700"
                                  }`}
                                >
                                  Refuser
                                </button>
                                <button
                                  onClick={async () => {
                                    await db.approveUser(account.uid);
                                    triggerSuccess(`Compte approuv√© ‚Äî ${account.name} a √©t√© activ√© sur ${account.site}`);
                                    db.logAuditEvent("APPROBATION_COMPTE", `${account.name} (${account.uid}) activ√© pour site ${account.site}`);
                                  }}
                                  className="px-3 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white transition-all cursor-pointer shadow-sm"
                                >
                                  Approuver
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Block 2: Demandes de suppression de Visites de Terrain */}
                    <div className="space-y-3 pt-4">
                      <h4 className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                        Demandes de suppression de Visites de Terrain ({pendingDeletions.length})
                      </h4>

                      {pendingDeletions.length === 0 ? (
                        <div className="text-center py-12 space-y-4">
                          <CheckCircle className="w-16 h-16 text-emerald-500 mx-auto" />
                          <div>
                            <h5 className="text-[13px] font-black uppercase">
                              Pr√™t pour audit !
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
                                  Cr√©√© par: **{audit.auditeur}** (
                                  {new Date(audit.date).toLocaleDateString()})
                                </p>
                                <p className="text-[10px] text-amber-700 font-bold bg-amber-50 px-2 py-1 rounded-xl inline-block mt-1 font-sans">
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
                                        "Demande de suppression rejet√©e.",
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
                                        "Voulez-vous valider la suppression ? Cette visite sera envoy√©e vers la Corbeille HSE.",
                                      )
                                    ) {
                                      await db.deleteAudit(audit.id, user.name);
                                      triggerSuccess(
                                        "Visite d√©plac√©e vers la Corbeille HSE.",
                                      );
                                    }
                                  }}
                                  className="px-4 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl bg-red-600 hover:bg-red-700 text-white transition-all cursor-pointer animate-pulse"
                                >
                                  Valider
                                </button>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dynamic Official Message Modal with Reply Functionality */}
      <AnimatePresence>
        {activeMsgDetail && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[200] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white text-slate-800 w-full max-w-lg rounded-[2.5rem] shadow-2xl relative overflow-hidden flex flex-col max-h-[90vh]"
            >
              {/* Top Excellence Logo Header */}
              <div className="flex flex-col items-center justify-center pt-8 pb-4 border-b border-gray-100 bg-slate-50/50 animate-fade-in">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full bg-[#E82127]" />
                  <span className="font-extrabold text-sm tracking-widest text-slate-900 uppercase">EXCELLENCE HSE</span>
                </div>
                <p className="text-[8px] font-black text-rose-600 uppercase tracking-widest mt-1 font-mono">S√âCURIT√â SANS ACCIDENT</p>
              </div>

              {/* Message Content Area */}
              <div className="p-6 md:p-8 space-y-6 overflow-y-auto">
                <div className="space-y-2 text-center animate-fade-in">
                  <span className="text-[9px] font-black uppercase font-mono px-2 py-0.5 rounded-full bg-rose-50 text-rose-600 border border-rose-100">
                    CONSIGNE OFFICIELLE ‚Ä¢ {activeMsgDetail.importance}
                  </span>
                  <h3 className="text-base font-black uppercase text-slate-900 tracking-tight leading-snug">
                    {activeMsgDetail.titre}
                  </h3>
                  <p className="text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest">
                    RE√áU LE {new Date(activeMsgDetail.dateEnvoi).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                  </p>
                </div>

                <div className="p-5 bg-slate-50 rounded-[1.5rem] border border-gray-150/50 text-slate-700 text-xs font-semibold whitespace-pre-wrap leading-relaxed text-left font-sans">
                  {activeMsgDetail.contenu}
                </div>

                <div className="flex items-center justify-between border-t border-gray-100 pt-4 text-xs font-bold text-slate-500">
                  <span>Auteur : <strong className="text-slate-800">{activeMsgDetail.auteur}</strong></span>
                  <span className="text-[9px] font-mono px-2 py-0.5 bg-slate-100 text-slate-600 rounded">ID USER: {activeMsgDetail.auteurUid.substring(0, 5)}...</span>
                </div>

                {/* Reply section */}
                {showReplyForm ? (
                  <div className="space-y-3 bg-red-50/40 p-4 rounded-3xl border border-red-100 text-left animate-fade-in">
                    <label className="block text-[10px] font-black uppercase tracking-wider text-rose-700">
                      R√©diger votre r√©ponse √† l'administration
                    </label>
                    <textarea
                      rows={3}
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="√âcrivez votre message en fran√ßais simple..."
                      className="w-full text-xs p-3 rounded-2xl bg-white border border-rose-100 focus:outline-none focus:ring-1 focus:ring-[#E82127] placeholder-slate-400 font-semibold"
                    />
                    {replySuccess && (
                      <p className="text-[11px] font-black text-emerald-600">
                        {replySuccess}
                      </p>
                    )}
                    <div className="flex gap-2">
                      <button
                        type="button"
                        disabled={isSendingReply}
                        onClick={async () => {
                          if (!replyText.trim()) return;
                          setIsSendingReply(true);
                          try {
                            await db.createMessageReponse({
                              messageId: activeMsgDetail.id,
                              messageTitre: activeMsgDetail.titre,
                              userId: user.id,
                              userName: user.name,
                              userSite: user.site || 'SMI',
                              contenu: replyText
                            });
                            setReplySuccess("‚úì R√©ponse transmise avec succ√®s √† l'administration");
                            setReplyText("");
                            setTimeout(() => {
                              setShowReplyForm(false);
                              setReplySuccess("");
                            }, 2000);
                          } catch (err) {
                            console.error("Error replying:", err);
                          } finally {
                            setIsSendingReply(false);
                          }
                        }}
                        className="flex-1 bg-[#E82127] hover:bg-red-700 text-white py-2 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-sm font-sans"
                      >
                        <Send className="w-3.5 h-3.5 text-white" />
                        TRANSMETTRE LA R√âPONSE
                      </button>
                      <button
                        onClick={() => setShowReplyForm(false)}
                        className="bg-slate-100 hover:bg-slate-200 text-slate-500 py-2 px-3 rounded-xl text-[10px] font-black uppercase tracking-wider transition-colors cursor-pointer"
                      >
                        ANNULER
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={() => setShowReplyForm(true)}
                    className="w-full bg-slate-100 hover:bg-red-50 text-slate-700 hover:text-[#E82127] py-2.5 px-4 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer border border-dashed border-slate-200"
                  >
                    <MessageSquare className="w-3.5 h-3.5" />
                    R√âPONDRE √Ä CE MESSAGE
                  </button>
                )}
              </div>

              {/* Actions Footer */}
              <div className="p-6 border-t border-gray-100 flex gap-3 bg-slate-50/50">
                <button
                  type="button"
                  onClick={async () => {
                    await db.markMessageAsRead(activeMsgDetail.id, user.id);
                    setActiveMsgDetail(null);
                    triggerSuccess("Accus√© de r√©ception enregistr√©.");
                  }}
                  className="flex-1 bg-slate-900 hover:bg-black text-white text-[10px] font-black uppercase tracking-widest py-3 rounded-2xl flex items-center justify-center gap-1.5 cursor-pointer shadow-md transition-all"
                >
                  <CheckCircle className="w-4 h-4 text-emerald-400" />
                  ACCUSER R√âCEPTION ET FERMER
                </button>
                <button
                  type="button"
                  onClick={() => setActiveMsgDetail(null)}
                  className="px-4 py-3 bg-slate-200 hover:bg-slate-300 text-slate-700 text-[10px] font-black uppercase tracking-widest rounded-2xl cursor-pointer transition-colors"
                >
                  FERMER
                </button>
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
  sidebarOpen = true,
}: {
  active: boolean;
  icon: any;
  label: string;
  onClick: () => void;
  iconColor?: string;
  teslaMode?: boolean;
  sidebarOpen?: boolean;
}) {
  return (
    <div
      onClick={onClick}
      title={!sidebarOpen ? label : undefined}
      className={`sidebar-item transition-all duration-200 ${
        active
          ? teslaMode
            ? "bg-zinc-900 border-[#e82127] text-white shadow-[inset_0_0_12px_rgba(232,33,39,0.1)]"
            : "sidebar-item-active"
          : teslaMode
            ? "hover:bg-zinc-900/60 text-white/60 hover:text-white border-transparent"
            : "hover:bg-white/10 text-white/80 hover:text-white border-transparent"
      } ${!sidebarOpen ? "justify-center px-0 border-l-0" : ""}`}
    >
      <div
        className={`shrink-0 p-2.5 rounded-xl transition-all duration-200 ${
          active
            ? teslaMode
              ? "bg-[#e82127]/10"
              : "bg-white/30"
            : teslaMode
              ? "bg-zinc-900/40 hover:scale-110"
              : "bg-white/10 hover:scale-110"
        }`}
      >
        {cloneElement(icon as React.ReactElement, {
          className: `w-4.5 h-4.5 transition-transform duration-200 ${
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
      {sidebarOpen && <span className="truncate transition-all duration-300 animate-fadeIn">{label}</span>}
    </div>
  );
}

function CAPAModule() {
  const [actions, setActions] = useState(db.getPlanActions());
  const [filter, setFilter] = useState<"TOUS" | "A FAIRE" | "EN COURS" | "TERMINE">("TOUS");
  
  const user = db.getCurrentUser();
  const isUserAdmin = !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));
  const defaultSite = isUserAdmin ? "TOUS" : (user?.site || "SMI");

  const [siteFilter, setSiteFilter] = useState<string>(defaultSite);
  const [sourceFilter, setSourceFilter] = useState<string>("TOUS");
  const [searchQuery, setSearchQuery] = useState("");

  // States for requested improvements
  // 1. Manual Creation State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newDesc, setNewDesc] = useState("");
  const [newResp, setNewResp] = useState("");
  const [newDelai, setNewDelai] = useState("");
  const [newSite, setNewSite] = useState<Site>((user?.site && user.site !== "TOUS" ? user.site : "SMI") as Site);

  // 2. Proof of Closure State
  const [showClosureModal, setShowClosureModal] = useState(false);
  const [closingActionId, setClosingActionId] = useState<string | null>(null);
  const [closureComment, setClosureComment] = useState("");
  const [closureError, setClosureError] = useState("");

  // General Notification System
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: "success" | "warning" | "error";
  }>({ show: false, message: "", type: "success" });

  const refresh = () => setActions(db.getPlanActions());

  // Auto close notification after 6s
  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(() => {
        setNotification(prev => ({ ...prev, show: false }));
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [notification.show]);

  const todayStr = new Date().toISOString().slice(0, 10);

  const getDaysDifference = (today: string, delai: string) => {
    if (!delai) return 0;
    const t = new Date(today);
    const d = new Date(delai);
    t.setHours(0, 0, 0, 0);
    d.setHours(0, 0, 0, 0);
    const diffTime = t.getTime() - d.getTime();
    return Math.floor(diffTime / (1000 * 60 * 60 * 24));
  };

  // 3. Status rotation click wrapper with backward blocking
  const handleStatusChangeClick = (a: PlanAction) => {
    if (a.statut === "TERMINE") {
      // Trying to move backward from Closed -> Admin check
      if (user.role !== "ADMIN_HSE") {
        setNotification({
          show: true,
          message: "üîí Action Cl√¥tur√©e : Seul un Administrateur HSE (ADMIN) poss√®de les permissions requises pour annuler la cl√¥ture d'une action.",
          type: "error"
        });
        return;
      }
      // ADMIN is allowed to reopen
      db.updatePlanAction(a.id, {
        statut: "A FAIRE",
        commentaireCloture: "",
        cloturePar: "",
        clotureDate: ""
      });
      setNotification({
        show: true,
        message: "L'administrateur a r√©ouvert l'action avec succ√®s.",
        type: "success"
      });
      refresh();
    } else if (a.statut === "A FAIRE") {
      db.updatePlanAction(a.id, { statut: "EN COURS" });
      refresh();
    } else if (a.statut === "EN COURS") {
      // Must prompt for closure proof written comment
      setClosingActionId(a.id);
      setClosureComment("");
      setClosureError("");
      setShowClosureModal(true);
    }
  };

  // 1. Manual Creation Handler
  const handleCreateCAPA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newDesc.trim()) {
      setNotification({ show: true, message: "La description de l'action est obligatoire.", type: "error" });
      return;
    }
    if (!newResp.trim()) {
      setNotification({ show: true, message: "Le responsable d√©sign√© est obligatoire.", type: "error" });
      return;
    }
    if (!newDelai) {
      setNotification({ show: true, message: "L'√©ch√©ance de d√©lai est obligatoire.", type: "error" });
      return;
    }

    const newAction: PlanAction = {
      id: crypto.randomUUID(),
      description: newDesc.trim(),
      responsable: newResp.trim(),
      delai: newDelai,
      statut: "A FAIRE",
      originId: crypto.randomUUID(),
      originType: "MANUEL",
      site: newSite,
      commentaireCloture: "",
      cloturePar: "",
      clotureDate: "",
      createdAt: todayStr
    };

    await db.addPlanAction(newAction);
    setNewDesc("");
    setNewResp("");
    setNewDelai("");
    setShowCreateModal(false);
    setNotification({
      show: true,
      message: "Action corrective (CAPA) manuelle cr√©√©e avec succ√®s dans le registre centralis√© !",
      type: "success"
    });
    refresh();
  };

  // 2. Closure Written Comment Submit Handler
  const handleClosureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!closureComment.trim() || closureComment.trim().length < 5) {
      setClosureError("Une preuve de cl√¥ture avec un commentaire √©crit d'au moins 5 caract√®res est obligatoire pour fermer l'action.");
      return;
    }

    if (closingActionId) {
      await db.updatePlanAction(closingActionId, {
        statut: "TERMINE",
        commentaireCloture: closureComment.trim(),
        cloturePar: user.name,
        clotureDate: todayStr
      });

      setNotification({
        show: true,
        message: "Action valid√©e et cl√¥tur√©e avec succ√®s avec preuve √©crite !",
        type: "success"
      });

      setShowClosureModal(false);
      setClosingActionId(null);
      setClosureComment("");
      refresh();
    }
  };

  // 5. CSV Export Utility
  const handleExportCSV = () => {
    const headers = [
      "ID",
      "Source d'Origine",
      "Site",
      "Qualit√© / Description Action",
      "Responsable D√©sign√©",
      "Ech√©ance Fix√©e",
      "Statut Actuel",
      "Preuve √©crite Cl√¥ture",
      "Cl√¥tur√© Par (Validateur)",
      "Date Cl√¥ture"
    ];

    const rows = filtered.map(a => [
      a.id,
      a.originType === "MANUEL" ? "CONSIGNATION DIRECTE" : a.originType,
      a.site,
      `"${a.description.replace(/"/g, '""')}"`,
      `"${a.responsable.replace(/"/g, '""')}"`,
      a.delai || "N/C",
      a.statut,
      a.commentaireCloture ? `"${a.commentaireCloture.replace(/"/g, '""')}"` : "N/A",
      a.cloturePar || "N/A",
      a.clotureDate || "N/A"
    ]);

    const csvContent = "data:text/csv;charset=utf-8,\uFEFF"
      + [headers.join(","), ...rows.map(e => e.join(","))].join("\n");

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `EXPORT_PLAN_ACTIONS_CAPA_EXCELLENCE_${todayStr}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    setNotification({
      show: true,
      message: "Exportation du registre CAPA au format Excel/CSV compl√©t√©e.",
      type: "success"
    });
  };

  // Stats on total actions database
  const total = actions.length;
  const termine = actions.filter((a) => a.statut === "TERMINE").length;
  const enCours = actions.filter((a) => a.statut === "EN COURS").length;
  const aFaire = actions.filter((a) => a.statut === "A FAIRE").length;
  const overdue = actions.filter(
    (a) => a.statut !== "TERMINE" && a.delai && a.delai < todayStr
  ).length;
  
  // 4. Escalated delays > 7 days
  const escalatedActions = actions.filter(
    (a) => a.statut !== "TERMINE" && a.delai && getDaysDifference(todayStr, a.delai) > 7
  );
  const escalatedCount = escalatedActions.length;

  const rate = total > 0 ? Math.round((termine / total) * 100) : 100;

  // Filter actions safely
  const filtered = actions.filter((a) => {
    const matchStatus = filter === "TOUS" || a.statut === filter;
    const matchSite = siteFilter === "TOUS" || a.site === siteFilter;
    const matchSource =
      sourceFilter === "TOUS" ||
      (sourceFilter === "INCIDENT" && a.originType === "INCIDENT") ||
      (sourceFilter === "ANOMALIE" && a.originType === "ANOMALIE") ||
      (sourceFilter === "AVERTISSEMENT" && a.originType === "AVERTISSEMENT") ||
      (sourceFilter === "MANUEL" && a.originType === "MANUEL");

    const matchSearch =
      searchQuery === "" ||
      a.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      a.responsable.toLowerCase().includes(searchQuery.toLowerCase());

    return matchStatus && matchSite && matchSource && matchSearch;
  });

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      {/* Dynamic Popups/Notifications Banner */}
      <AnimatePresence>
        {notification.show && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className={`fixed top-4 right-4 z-50 p-4 rounded-2xl shadow-xl border flex items-center gap-3 max-w-sm md:max-w-md ${
              notification.type === "error"
                ? "bg-rose-50 border-rose-200 text-rose-800"
                : notification.type === "warning"
                  ? "bg-amber-50 border-amber-200 text-amber-800"
                  : "bg-emerald-50 border-emerald-200 text-emerald-800"
            }`}
          >
            {notification.type === "error" ? (
              <ShieldAlert className="w-5 h-5 shrink-0" />
            ) : notification.type === "warning" ? (
              <AlertTriangle className="w-5 h-5 shrink-0" />
            ) : (
              <CheckCircle className="w-5 h-5 shrink-0" />
            )}
            <p className="text-xs font-black uppercase tracking-tight leading-relaxed">
              {notification.message}
            </p>
            <button
              onClick={() => setNotification(p => ({ ...p, show: false }))}
              className="text-[10px] font-black uppercase hover:opacity-75 shrink-0 ml-auto pl-2"
            >
              Fermer
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* En-t√™te */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
            Plan d'Actions CAPA
          </h2>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
            Corrective and Preventive Actions Portal ‚Ä¢ Niveau d'acc√®s : {user.role} ({user.name})
          </p>
        </div>

        {/* Action Buttons: Manual Creation & CSV Export */}
        <div className="flex items-center gap-2.5 flex-wrap">
          <button
            onClick={() => {
              setNewDesc("");
              setNewResp("");
              setNewDelai("");
              setShowCreateModal(true);
            }}
            className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] uppercase tracking-widest px-4 py-3 rounded-2xl shadow-md transition-all flex items-center gap-1.5"
          >
            <Plus className="w-4 h-4" /> Consigner action CAPA
          </button>

          <button
            onClick={handleExportCSV}
            className="bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] uppercase tracking-widest px-4 py-3 rounded-2xl shadow-md transition-all flex items-center gap-1.5 border border-slate-800"
          >
            <FileDown className="w-4 h-4" /> Exporter CSV
          </button>
        </div>
      </div>

      {/* 4. Escalade Retard +7J (Notification visible √† l'ADMIN) */}
      {user.role === "ADMIN_HSE" && escalatedCount > 0 && (
        <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white p-5 rounded-[2rem] border border-red-500/30 shadow-lg relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 animate-pulse">
          <div className="space-y-1 relative z-10">
            <span className="text-[8px] font-black uppercase tracking-[0.2em] bg-white/20 text-white px-2.5 py-1 rounded-full border border-white/10">
              üö® Escalade Retard Critique (+7 Jours) des Actions Terrain
            </span>
            <h3 className="text-sm font-black uppercase tracking-tight pt-1">
              Rapport d'infraction : {escalatedCount} action(s) CAPA en surcharge de d√©lai d√©pass√©e depuis plus d'une semaine !
            </h3>
            <p className="text-[10px] text-red-100 font-bold max-w-2xl leading-normal">
              Les actions ci-dessous requi√®rent une intervention manag√©riale imm√©diate avec les chefs de chantier concern√©s pour r√©tablir la conformit√© et supprimer tout risque r√©siduel.
            </p>
          </div>
          <div className="font-extrabold font-mono text-3xl md:text-5xl tracking-tighter shrink-0 bg-black/20 px-5 py-2.5 rounded-2xl">
            +{escalatedCount} Action(s)
          </div>
        </div>
      )}

      {/* Guide de Tra√ßabilit√© des actions */}
      <div className="bg-white p-6 rounded-[2.5rem] border border-gray-100 shadow-sm space-y-4">
        <div className="flex items-center gap-3">
          <div className="p-2 bg-hydro/10 rounded-xl">
            <BookOpen className="text-hydro w-5 h-5" />
          </div>
          <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">
            Tra√ßabilit√© & Origine des Actions
          </h3>
        </div>
        <p className="text-xs text-gray-600 leading-relaxed">
          Le plan d'actions centralis√© (CAPA) d'Excellence extrait automatiquement ses donn√©es en temps r√©el depuis les diff√©rents modules HSE du Registre Terrain :
        </p>
         <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
          <div className="p-4 bg-red-50/50 rounded-2xl border border-red-100/50">
            <span className="text-[8px] font-black uppercase text-red-600 tracking-widest block mb-1">üö® Flash Accidents</span>
            <p className="text-[10px] text-gray-600 leading-normal">Actions consign√©es imm√©diatement apr√®s un dysfonctionnement mat√©riel ou incident humain.</p>
          </div>
          <div className="p-4 bg-blue-50/50 rounded-2xl border border-blue-100/50">
            <span className="text-[8px] font-black uppercase text-blue-600 tracking-widest block mb-1">üîç Anomalies Mine</span>
            <p className="text-[10px] text-gray-600 leading-normal">Chasses aux anomalies et observations directes √† √©liminer avant r√©percussion s√©curitaire.</p>
          </div>
          <div className="p-4 bg-orange-50/50 rounded-2xl border border-orange-100/50">
            <span className="text-[8px] font-black uppercase text-orange-600 tracking-widest block mb-1">‚ö†Ô∏è Rappels √† l'ordre</span>
            <p className="text-[10px] text-gray-600 leading-normal">Suivi disciplinaire et avertissements suite √† des comportements √† risques constat√©s.</p>
          </div>
          <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
            <span className="text-[8px] font-black uppercase text-emerald-600 tracking-widest block mb-1">üõ†Ô∏è Consignations Directes</span>
            <p className="text-[10px] text-gray-600 leading-normal">Am√©liorations directes et CAPA manuelles prescrites par l'encadrement sup√©rieur.</p>
          </div>
        </div>
      </div>

      {/* Tableau de bord - Indicateurs Cl√©s de Performance */}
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
          <span className="text-[9px] font-black text-emerald-600 uppercase tracking-widest">R√©solues</span>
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

      {/* Barre de Progression de R√©solution Globale */}
      <div className="bg-white p-6 rounded-[2rem] border border-gray-100 shadow-sm space-y-2">
        <div className="flex justify-between items-center text-[10px] font-black uppercase tracking-wider">
          <span className="text-slate-500 flex items-center gap-1.5">Taux de R√©solution CAPA</span>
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

      {/* Section des Filtres Multi-crit√®res */}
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
              className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-bold text-gray-700 disabled:opacity-75 disabled:bg-slate-100"
              disabled={!isUserAdmin}
            >
              {!isUserAdmin ? (
                <option value={user?.site || "SMI"}>{user?.site || "SMI"}</option>
              ) : (
                <>
                  <option value="TOUS">-- TOUS LES SITES --</option>
                  {SITES.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </>
              )}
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
              <option value="ANOMALIE">ANOMALIES CONSTAT√âES</option>
              <option value="AVERTISSEMENT">RAPPELS √Ä L'ORDRE</option>
              <option value="MANUEL">CONSIGNATIONS MANUELLES DIRECTES</option>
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
              Aucune action ne correspond √† ces crit√®res
            </p>
          </div>
        ) : (
          filtered.map((a) => {
            const isExceeded = a.statut !== "TERMINE" && a.delai && a.delai < todayStr;
            const delayDays = a.delai ? getDaysDifference(todayStr, a.delai) : 0;
            const isEscalated = a.statut !== "TERMINE" && delayDays > 7;

            return (
              <motion.div
                key={a.id}
                layout
                className={`bg-white p-6 rounded-[2.5rem] shadow-sm border relative overflow-hidden group transition-all duration-300 ${
                  isEscalated 
                    ? "border-red-400 bg-red-50/10 shadow-red-200/50 ring-2 ring-red-500/20" 
                    : isExceeded 
                      ? "border-rose-200 bg-rose-50/10 shadow-rose-100/50" 
                      : "border-gray-100"
                }`}
              >
                {/* Filigrane d'Avertissement si En Retard / Escalad√© */}
                {(isExceeded || isEscalated) && (
                  <div className="absolute top-0 right-0 p-8 opacity-[0.03] pointer-events-none">
                    <AlertTriangle className="w-24 h-24 text-rose-600 animate-pulse" />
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
                              : a.originType === "AVERTISSEMENT"
                                ? "bg-orange-50 text-orange-600 border border-orange-100"
                                : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                        }`}
                      >
                        {a.originType === "INCIDENT" ? "FLASH ACCIDENT" : a.originType === "MANUEL" ? "CONSIGNATION DIRECTE" : a.originType} ‚Ä¢ {a.site}
                      </span>

                      {/* Overdue/Escalation Badges */}
                      {isEscalated ? (
                        <span className="text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest bg-red-600 text-white animate-pulse flex items-center gap-1 shrink-0">
                          ‚öôÔ∏è ESCALADE RETARD CRITIQUE (+{delayDays} jours)
                        </span>
                      ) : isExceeded ? (
                        <span className="text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest bg-amber-500 text-white animate-pulse flex items-center gap-1 shrink-0">
                          ‚ö†Ô∏è EN Retard ({delayDays} jours)
                        </span>
                      ) : null}
                    </div>

                    <h4 className="text-sm font-black text-gray-800 leading-tight pt-1">
                      {a.description}
                    </h4>
                  </div>

                  {/* 3. Bouton de Changement Rapide d'√âtat with protection */}
                  <button
                    onClick={() => handleStatusChangeClick(a)}
                    className={`p-3 rounded-xl transition-all shadow-sm flex items-center justify-center ${
                      a.statut === "TERMINE"
                        ? "bg-emerald-500 text-white hover:bg-emerald-600"
                        : a.statut === "EN COURS"
                          ? "bg-amber-500 text-white animate-pulse hover:bg-amber-600"
                          : "bg-slate-100 text-slate-400 hover:bg-slate-200"
                    }`}
                    title={
                      a.statut === "TERMINE"
                        ? "Action Cl√¥tur√©e (Verrouill√©e. Double-clic par Admin requis pour r√©ouvrir)"
                        : "Cliquer pour incr√©menter l'√©tat"
                    }
                  >
                    {a.statut === "TERMINE" ? (
                      <div className="flex items-center gap-1">
                        {user.role !== "ADMIN_HSE" && <Lock className="w-3 h-3 text-emerald-100 shrink-0" />}
                        <CheckCircle className="w-5 h-5 shrink-0" />
                      </div>
                    ) : a.statut === "EN COURS" ? (
                      <Activity className="w-5 h-5 shrink-0" />
                    ) : (
                      <Clock className="w-5 h-5 shrink-0" />
                    )}
                  </button>
                </div>

                {/* Show Proof of closure details if terminee */}
                {a.statut === "TERMINE" && a.commentaireCloture && (
                  <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl my-3 text-emerald-800 space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 leading-none">
                      ‚úÖ PREUVE DE CL√îTURE S√âCURIS√âE (COMMENTAIRE OBLIGATOIRE ENREGISTR√â)
                    </p>
                    <p className="text-xs italic font-medium">
                      "{a.commentaireCloture}"
                    </p>
                    <div className="text-[8px] font-black uppercase text-emerald-600/80 pt-1 leading-none">
                      Validateur : {a.cloturePar || "HSE Expert"} ‚Ä¢ Date de cl√¥ture : {a.clotureDate || a.delai}
                    </div>
                  </div>
                )}

                {/* D√©tails compl√©mentaires */}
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
                        √âch√©ance fix√©e
                      </span>
                      <span className={`text-[10px] font-black ${isExceeded ? "text-rose-600 font-black" : "text-slate-700"}`}>
                        {a.delai || "Non planifi√©e"}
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
                      {a.statut === "TERMINE" ? "R√©solu / Termin√©" : a.statut}
                    </span>
                  </div>
                </div>
              </motion.div>
            );
          })
        )}
      </div>

      {/* Modal 1: Mandatory Proof of Closure Written Comment */}
      {showClosureModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[2.5rem] border border-slate-100 max-w-lg w-full overflow-hidden shadow-2xl p-6 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-850 uppercase tracking-tight">
                    Preuve de Cl√¥ture Obligatoire
                  </h3>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    Commentaire √©crit exig√© conforme aux normes HSE
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowClosureModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleClosureSubmit} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Saisir la preuve √©crite des mesures correctives appliqu√©es (Min. 5 caract.)
                </label>
                <textarea
                  required
                  placeholder="ex: Les roches instables ont √©t√© purg√©es et un ancrage d'appoint de 3m a √©t√© install√© par l'√©quipe de sout√®nement..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold h-28 text-slate-800 placeholder:text-slate-350 focus:ring-1 focus:ring-emerald-500"
                  value={closureComment}
                  onChange={(e) => {
                    setClosureComment(e.target.value);
                    if (closureError) setClosureError("");
                  }}
                />
                {closureError && (
                  <p className="text-[9px] font-extrabold text-rose-650 ml-1 uppercase">
                    ‚ùå {closureError}
                  </p>
                )}
              </div>

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-[10px] text-slate-500 space-y-1">
                <span className="font-extrabold text-slate-700 block uppercase tracking-wide">üîç Signature num√©rique de l'action</span>
                En validant, l'action sera dat√©e au <span className="font-bold text-slate-800 font-mono">{todayStr}</span> au nom de l'agent <span className="font-bold text-slate-800">{user.name}</span>.
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowClosureModal(false)}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-xs font-black text-slate-500 hover:bg-slate-50 uppercase tracking-wider"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-emerald-600 text-white text-xs font-black hover:bg-emerald-500 hover:shadow-lg transition-all uppercase tracking-wider"
                >
                  Confirmer la Cl√¥ture ‚úÖ
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Modal 2: Manual Direct CAPA Creation Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[2.5rem] border border-slate-100 max-w-lg w-full overflow-hidden shadow-2xl p-6 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <Plus className="w-5 h-5 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-850 uppercase tracking-tight">
                    Consignation d'action CAPA Directe
                  </h3>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    Cr√©ation manuelle hors anomalies/incident
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCreateModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleCreateCAPA} className="space-y-4">
              {/* Site Selection */}
              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Site Excellence concern√©
                </label>
                <select
                  value={newSite}
                  onChange={(e) => setNewSite(e.target.value as Site)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-700 disabled:opacity-75 disabled:bg-slate-100"
                  disabled={!isUserAdmin}
                >
                  {!isUserAdmin ? (
                    <option value={user?.site || "SMI"}>{user?.site || "SMI"}</option>
                  ) : (
                    SITES.map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))
                  )}
                </select>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Description de l'action corrective / pr√©ventive prescrite
                </label>
                <textarea
                  required
                  placeholder="ex: Installer des grilles de protection lat√©rales sur la section perforatrice..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold h-20 text-slate-850 placeholder:text-slate-350 focus:ring-1 focus:ring-emerald-500"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
              </div>

              {/* Responsable & Ech√©ance Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Responsable d√©sign√©
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="ex: Chef √âlectricien / Ouzri"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 placeholder:text-slate-350"
                    value={newResp}
                    onChange={(e) => setNewResp(e.target.value)}
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Date d'√©ch√©ance (D√©lai de r√©solution)
                  </label>
                  <input
                    type="date"
                    required
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800"
                    value={newDelai}
                    onChange={(e) => setNewDelai(e.target.value)}
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-xs font-black text-slate-500 hover:bg-slate-50 uppercase tracking-wider"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-slate-900 text-white text-xs font-black hover:bg-slate-800 hover:shadow-lg transition-all uppercase tracking-wider"
                >
                  Ajouter au Registre üõ†Ô∏è
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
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
  const [filterPortee, setFilterPortee] = useState<string>("TOUS");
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

  const [plannedDays, setPlannedDays] = useState<PlannedDay[]>(db.getPlannedDays());
  const [showCalendar, setShowCalendar] = useState<boolean>(true);
  const [isEditingSchedule, setIsEditingSchedule] = useState<boolean>(false);
  const [tempPlannedDays, setTempPlannedDays] = useState<PlannedDay[] | null>(null);

  const refresh = () => {
    setAudits(db.getAudits());
    setPlannedDays(db.getPlannedDays());
  };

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
          message: "Rapport supprim√© avec succ√®s (Transf√©r√©) !",
          description: `Le rapport du chantier "${a.chantier || "N/A"}" a √©t√© d√©plac√© vers le Journal de suppressions (Corbeille HSE).`,
          type: "success",
        });
      } catch (error) {
        console.error(
          "Local recovery used for delete (Firebase out of sync):",
          error,
        );
        setNotification({
          show: true,
          message: "Suppression Archiv√©e (Mode local)",
          description: `Le rapport du chantier "${a.chantier || "N/A"}" a √©t√© d√©plac√© vers le Journal de suppressions localement.`,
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
          message: "Demande de suppression enregistr√©e !",
          description: `Votre demande pour le chantier "${a.chantier || "N/A"}" a √©t√© transmise au Directeur HSE (Yahya Ouzrirou) pour validation.`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        setNotification({
          show: true,
          message: "Demande sauvegard√©e localement (Hors-ligne)",
          description: `La demande de suppression pour le chantier "${a.chantier || "N/A"}" a √©t√© enregistr√©e localement en cache.`,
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
        message: "Rapport d'audit restaur√© avec succ√®s !",
        description: `Le rapport du chantier "${a.chantier || "N/A"}" a √©t√© r√©int√©gr√© dans la liste des visites de terrain actives.`,
        type: "success",
      });
    } catch (error) {
      console.error("Local restore used (Firebase out of sync):", error);
      setNotification({
        show: true,
        message: "Restaur√© localement",
        description: `Le rapport de visite "${a.chantier || "N/A"}" a √©t√© r√©int√©gr√© localement dans vos rapports actifs.`,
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
      if (filterPortee === "TOUS") return true;
      const p = a.portee || "SECURITE";
      return p === filterPortee;
    })
    .filter((a) => {
      const query = searchQuery.toLowerCase();
      return (
        a.auditeur.toLowerCase().includes(query) ||
        (a.secteur || "").toLowerCase().includes(query) ||
        (a.chantier || "").toLowerCase().includes(query) ||
        (a.objetVisite || "").toLowerCase().includes(query) ||
        (a.typeTravaux || "").toLowerCase().includes(query) ||
        (a.personnesRencontrees || "").toLowerCase().includes(query) ||
        (a.poste || "").toLowerCase().includes(query)
      );
    });

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
            Visites de terrain
          </h2>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Rapports des inspections de chantier et s√©curit√© fond
            </p>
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
                  Ouvrir le Journal des suppressions ‚Üí
                </button>
              )}
            </div>
            <button
              onClick={() =>
                setNotification({ show: false, message: "", type: "success" })
              }
              className="text-xs font-black opacity-50 hover:opacity-100 p-1 cursor-pointer"
            >
              ‚úï
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-center gap-2 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            Visites R√©alis√©es
          </span>
          <span className="text-3xl font-black text-slate-900 tracking-tighter font-tech">
            {activeAudits.length}
          </span>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-center gap-2 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            Taux de Conformit√©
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
              <span>üóëÔ∏è Journal des Suppressions ({deletedAudits.length})</span>
            </h4>
            <p className="text-[10px] text-rose-700/90 font-medium leading-relaxed uppercase tracking-wide">
              Les rapports d'inspections de terrain et s√©curit√© fond supprim√©s
              ou archiv√©s sont historis√©s dans cet espace s√©curis√©.
            </p>
            <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
              {user.role === "ADMIN_HSE" ? (
                <span>
                  En tant que Directeur / Administrateur HSE, vous disposez de
                  l'acc√®s exclusif pour{" "}
                  <strong>Restaurer le rapport d'audit</strong> en un clic pour
                  le remettre en service actif.
                </span>
              ) : (
                <span>
                  Cet historique contient les rapports archiv√©s. Seul le
                  Directeur HSE (Yahya Ouzrirou) est habilit√© √† restaurer un
                  rapport supprim√© en production.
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

        {/* Filtre par Port√©e d audit */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100">
          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mr-1">Port√©e :</span>
          {[
            { id: "TOUS", label: "TOUTES PORT√âES", color: "bg-slate-900" },
            { id: "SECURITE", label: "S√âCURIT√â SST", color: "bg-emerald-600" },
            { id: "QUALITE", label: "QUALIT√â (ISO 9001)", color: "bg-purple-600" },
            { id: "ENVIRONNEMENT", label: "ENVIRONNEMENT (ISO 14001)", color: "bg-teal-600" },
            { id: "MULTIPLE", label: "MULTIDISCIPLINAIRE", color: "bg-amber-600" }
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setFilterPortee(p.id)}
              className={`px-2.5 py-1 rounded-xl text-[8px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                filterPortee === p.id
                  ? p.color + " text-white shadow-xs"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher par Animateur, Secteur, Chantier, Travaux, √âquipe..."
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
                : (b.date || "").localeCompare(a.date || ""),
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
                        RAPPORT D'AUDIT SUPPRIM√â (Archiv√©)
                      </span>
                    </div>
                    <div className="text-[9px] text-rose-600 font-semibold uppercase tracking-wider">
                      Supprim√© par :{" "}
                      <strong className="font-extrabold">
                        {a.deletedBy || "Yahya Ouzrirou"}
                      </strong>{" "}
                      ‚Ä¢ Le{" "}
                      {a.deletedAt
                        ? new Date(a.deletedAt).toLocaleDateString("fr-FR") +
                          " √† " +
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
                    <span className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ml-1 ${
                      (a.portee || "SECURITE") === "QUALITE"
                        ? "bg-purple-100 text-purple-700 border border-purple-200"
                        : (a.portee || "SECURITE") === "ENVIRONNEMENT"
                          ? "bg-teal-100 text-teal-700 border border-teal-200"
                          : (a.portee || "SECURITE") === "MULTIPLE"
                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                            : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                    }`}>
                      {(a.portee || "SECURITE") === "QUALITE"
                        ? "Qualit√©"
                        : (a.portee || "SECURITE") === "ENVIRONNEMENT"
                          ? "Environnement"
                          : (a.portee || "SECURITE") === "MULTIPLE"
                            ? "Multi-domaines"
                            : "SST / S√©curit√©"}
                    </span>
                    <h4 className="text-sm font-black text-gray-900 pt-3 tracking-tight">
                      SMI Visite - Chantier {a.chantier || "N/A"}
                    </h4>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">
                      Par: {a.auditeur} ‚Ä¢{" "}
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
                        {a.personnesRencontrees || "√âquipe"}
                      </span>
                    </div>
                  </div>

                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    Aper√ßu des √©carts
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
                        <FileText className="w-4 h-4" /> Visualiser les d√©tails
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
                          Restauration r√©serv√©e √† l'Admin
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
                          <FileDown className="w-4 h-4" /> T√©l√©charger PDF
                        </PDFDownloadLink>
                      </div>

                      {/* Modification / Deletion buttons row */}
                      <div className="grid grid-cols-2 gap-2 pt-1 font-sans">
                        <button
                          onClick={() => {
                            setAuditToEdit(a);
                            setShowForm(true);
                          }}
                          className="py-2.5 bg-amber-50 hover:bg-amber-100 border border-amber-100 text-amber-700 rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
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
                  ‚úï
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
                      ? "Confirmer la mise √† la corbeille"
                      : "Demande de suppression HSE"}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    {user.role === "ADMIN_HSE"
                      ? `Voulez-vous d√©placer le rapport d'audit pour le chantier "${
                          confirmDeleteAudit.chantier || ""
                        }" vers le Journal des suppressions ?`
                      : `Une demande de suppression va √™tre transmise √† Yahya Ouzrirou (Directeur HSE) pour validation. Voulez-vous continuer ?`}
                  </p>
                </div>

                {/* Moroccan Darija Section Rule 4 & 5 */}
                <div
                  className="w-full bg-slate-50 p-4 rounded-2xl text-right dir-rtl space-y-1 border border-slate-100"
                  style={{ direction: "rtl" }}
                >
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                    Traduction de s√©curit√© (Darija Mini√®re)
                  </span>
                  <p className="text-[12px] font-bold text-slate-800 leading-normal">
                    {user.role === "ADMIN_HSE"
                      ? "ŸáŸÑ ÿ™ÿ±ŸäÿØ ÿ•ÿ±ÿ≥ÿßŸÑ ÿ™ŸÇÿ±Ÿäÿ± EXCELLENCE ÿ•ŸÑŸâ ÿ≥ŸÑÿ© ÿßŸÑŸÖŸáŸÖŸÑÿßÿ™ ÿ®ÿ£ŸÖÿßŸÜÿü ÿßŸÑÿ™ÿ±ÿ¨ŸÖÿ© Ÿàÿßÿ≥ÿ™ÿ±ÿ¨ÿßÿπ ÿßŸÑÿ®ŸäÿßŸÜÿßÿ™ ŸÖŸÖŸÉŸÜÿ© ÿØÿßÿ¶ŸÖÿß ŸÖŸÜ ÿ∑ÿ±ŸÅ ÿßŸÑŸÖÿ¥ÿ±ŸÅ."
                      : "ÿ≥Ÿäÿ™ŸÖ ÿ•ÿ±ÿ≥ÿßŸÑ ÿ∑ŸÑÿ® ÿ≠ÿ∞ŸÅ Ÿáÿ∞ÿß ÿßŸÑÿ™ŸÇÿ±Ÿäÿ± ŸÑŸÖÿØŸäÿ± EXCELLENCE Ÿäÿ≠ŸäŸâ ÿ£Ÿàÿ≤ÿ±Ÿäÿ±Ÿà ŸÑŸÑŸÖŸàÿßŸÅŸÇÿ©."}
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
                    Voulez-vous r√©int√©grer le rapport d'audit pour le chantier{" "}
                    <strong className="text-slate-800">
                      "{confirmRestoreAudit.chantier || ""}"
                    </strong>{" "}
                    dans la liste active ? Il sera imm√©diatement visible par l'ensemble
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
                    ŸáŸÑ ÿ™ÿ±ŸäÿØ ÿßÿ≥ÿ™ÿ±ÿ¨ÿßÿπ ÿ™ŸÇÿ±Ÿäÿ± EXCELLENCE ÿßŸÑŸÜÿ¥ÿ∑ ŸÑŸÑŸÖŸàŸÇÿπÿü ÿ≥ŸäÿπŸàÿØ ÿßŸÑÿ™ŸÇÿ±Ÿäÿ± ŸÅŸàÿ±ÿßŸã ŸÑŸÑÿπŸÖŸÑ.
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

      {/* 5. EDITING SCHEDULE MODAL OVERLAY (Requirement 5) */}
      <AnimatePresence>
        {isEditingSchedule && tempPlannedDays && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/70"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white rounded-[2.5rem] border border-slate-100 max-w-4xl w-full p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-fadeIn"
            >
              <div className="absolute top-0 left-0 right-0 h-2 bg-slate-900" />
              
              <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-6">
                <div>
                  <h3 className="text-base font-black text-slate-900 uppercase tracking-wider">
                    Saisir et √âditer la planification hebdomadaire
                  </h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                    Planification de la semaine pour l'animateur HSE (Optionnel)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditingSchedule(false)}
                  className="text-gray-400 hover:text-slate-800 font-black text-xs p-1.5 bg-slate-50 hover:bg-slate-100 rounded-full cursor-pointer transition text-center"
                >
                  ‚úï
                </button>
              </div>

              <div className="space-y-4">
                {tempPlannedDays.map((dayPlan, idx) => {
                  let siteSectors: string[] = [];
                  if (dayPlan.site === "SMI") {
                    siteSectors = ["IMITER 1", "IMITER 2", "IMITER EST", "PARC HYDRO"];
                  } else if (dayPlan.site && dayPlan.site !== "PAS_DE_VISITE") {
                    const dbSecteurs = db.getSiteConfig(dayPlan.site as any)?.secteurs || [];
                    siteSectors = dbSecteurs.filter(
                      (s) =>
                        !s.toUpperCase().includes("IMITER") &&
                        !s.toUpperCase().includes("SMI") &&
                        !s.toUpperCase().includes("PARC")
                    );
                  }
                  
                  const isPredefinedSite = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"].includes(dayPlan.site);
                  
                  return (
                    <div key={dayPlan.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-150 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 flex items-center justify-center bg-slate-900 text-white font-black text-[9px] rounded-md shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                          {dayPlan.dayName}
                        </span>
                      </div>

                      <div>
                        <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                          Site d'audit
                        </label>
                        <select
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
                          value={dayPlan.site}
                          onChange={(e) => {
                            const val = e.target.value;
                            const copy = [...tempPlannedDays];
                            copy[idx].site = val;
                            if (val === "SMI") {
                              copy[idx].secteur = "IMITER 1";
                            } else {
                              const dbSecteurs = db.getSiteConfig(val as any)?.secteurs || [];
                              const filtered = dbSecteurs.filter(
                                (s) =>
                                  !s.toUpperCase().includes("IMITER") &&
                                  !s.toUpperCase().includes("SMI") &&
                                  !s.toUpperCase().includes("PARC")
                              );
                              copy[idx].secteur = filtered[0] || "";
                            }
                            copy[idx].customZone = "";
                            setTempPlannedDays(copy);
                          }}
                        >
                          {SITES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                          <option value="PARC_EXCELLENCE">üöú PARC EXCELLENCE</option>
                          <option value="PAS_DE_VISITE">üè† BUREAU / REPOS (PAS DE VISITE)</option>
                        </select>
                      </div>

                      <div>
                        {isPredefinedSite ? (
                          <div className="space-y-2">
                            <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                              Secteur pr√©d√©fini ou Zone libre
                            </label>
                            <select
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] font-bold text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
                              value={dayPlan.secteur || "AUTRE"}
                              onChange={(e) => {
                                const val = e.target.value;
                                const copy = [...tempPlannedDays];
                                if (val === "AUTRE") {
                                  copy[idx].secteur = "";
                                } else {
                                  copy[idx].secteur = val;
                                  copy[idx].customZone = "";
                                }
                                setTempPlannedDays(copy);
                              }}
                            >
                              {siteSectors.map((sect) => (
                                <option key={sect} value={sect}>{sect}</option>
                              ))}
                              <option value="AUTRE">‚úçÔ∏è ZONE AUDIT√âE CR√âATIVEMENT</option>
                            </select>

                            {(!dayPlan.secteur) && (
                              <input
                                type="text"
                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] font-bold text-slate-700 placeholder-slate-350 focus:outline-none"
                                placeholder="Saisir zone (ex: Imiter East, Imiter 2...)"
                                value={dayPlan.customZone || ""}
                                onChange={(e) => {
                                  const copy = [...tempPlannedDays];
                                  copy[idx].customZone = e.target.value;
                                  copy[idx].secteur = "";
                                  setTempPlannedDays(copy);
                                }}
                              />
                            )}
                          </div>
                        ) : dayPlan.site === "PARC_EXCELLENCE" ? (
                          <div>
                            <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                              Secteur du Parc
                            </label>
                            <input
                              type="text"
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-800 focus:outline-none"
                              placeholder="ex: Atelier m√©canique, Station, Parc..."
                              value={dayPlan.customZone || ""}
                              onChange={(e) => {
                                const copy = [...tempPlannedDays];
                                copy[idx].customZone = e.target.value;
                                copy[idx].secteur = "";
                                setTempPlannedDays(copy);
                              }}
                            />
                          </div>
                        ) : (
                          <div className="text-gray-400 opacity-60 text-[9px] italic text-center py-2">
                            Aucun secteur √† configurer
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                          Indication HSE / Note libre
                        </label>
                        <input
                          type="text"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-800 placeholder-slate-350 focus:outline-none"
                          placeholder="Indication pour la journ√©e (ex: repos, r√©daction...)"
                          value={dayPlan.note || ""}
                          onChange={(e) => {
                            const copy = [...tempPlannedDays];
                            copy[idx].note = e.target.value;
                            setTempPlannedDays(copy);
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-3 justify-end pt-6 mt-6 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditingSchedule(false)}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[9px] font-black uppercase tracking-widest rounded-xl transition cursor-pointer"
                >
                  Annuler l'√©dition
                </button>
                <button
                  type="button"
                  onClick={() => {
                    db.savePlannedDays(tempPlannedDays);
                    setPlannedDays(tempPlannedDays);
                    setIsEditingSchedule(false);
                    setNotification({
                      show: true,
                      message: "PLANIFICATION ENREGISTR√âE AVEC SUCC√àS ! üìÖ",
                      description: "Le calendrier de l'Animateur HSE a √©t√© synchronis√©.",
                      type: "success"
                    });
                  }}
                  className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition cursor-pointer shadow-md"
                >
                  Sauvegarder le planning
                </button>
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


  // 1 & 6. HISTORICAL AUDITS FOR THE SAME CHANTIER / SITE
  const allAudits = db.getAudits();
  const sameChantierAudits = allAudits
    .filter((a) => a.site === audit.site && a.chantier === audit.chantier && !a.deleted)
    .sort((a, b) => (a.date || "").localeCompare(b.date || "")); // chronological order

  const currentAuditIndex = sameChantierAudits.findIndex((a) => a.id === audit.id);

  // previous 5 audits before the current one
  const previousAudits = currentAuditIndex !== -1
    ? sameChantierAudits.slice(Math.max(0, currentAuditIndex - 5), currentAuditIndex)
    : sameChantierAudits.filter((a) => a.id !== audit.id).slice(-5);

  const prevScoresCount = previousAudits.length;
  const avgPrevScore = prevScoresCount > 0
    ? Math.round(previousAudits.reduce((acc, curr) => acc + curr.score, 0) / prevScoresCount)
    : null;

  // Evolution vs the previous audit
  const lastAudit = previousAudits[previousAudits.length - 1];
  const scoreDiff = lastAudit ? audit.score - lastAudit.score : null;

  // Chart data for evolution over time (same chantier audits, maximum 6 audits including actual one)
  const evolutionHistory = currentAuditIndex !== -1
    ? sameChantierAudits.slice(Math.max(0, currentAuditIndex - 5), currentAuditIndex + 1)
    : [...previousAudits, audit];

  const chartData = evolutionHistory.map((a) => ({
    date: new Date(a.date).toLocaleDateString("fr-FR", { month: "short", day: "numeric" }),
    score: a.score,
    label: `${a.score}%`,
  }));

  // 2. RECURRENCY ANALYSIS FUNCTION
  const checkRecurrency = (itemLabel: string): { isRecurring: boolean; count: number } => {
    if (currentAuditIndex === -1) return { isRecurring: false, count: 0 };
    const auditsToInspect = sameChantierAudits.slice(0, currentAuditIndex + 1).reverse(); // newest first
    let failCount = 0;
    for (const aud of auditsToInspect) {
      let itemConforme = true;
      for (const s of aud.sections) {
        const matchingItem = s.items.find((i) => i.label === itemLabel);
        if (matchingItem) {
          const listChForAud = aud.chantier
            ? aud.chantier.split(",").map((s) => s.trim()).filter(Boolean)
            : [];
          if (listChForAud.length > 1 && matchingItem.chantiersStatuses) {
            const activeCh = audit.chantier || "";
            if (matchingItem.chantiersStatuses[activeCh]) {
              itemConforme = matchingItem.chantiersStatuses[activeCh].conforme;
            } else {
              itemConforme = matchingItem.conforme;
            }
          } else {
            itemConforme = matchingItem.conforme;
          }
          break;
        }
      }
      if (!itemConforme) {
        failCount++;
      } else {
        break;
      }
    }
    return {
      isRecurring: failCount >= 3,
      count: failCount,
    };
  };

  // 3. SECTION SCORE BREAKDOWN
  const listChantiersForScore = audit.chantier
    ? audit.chantier.split(",").map((s) => s.trim()).filter(Boolean)
    : ["Chantier principal"];

  const sectionScores = audit.sections.map((sec) => {
    let totalEval = 0;
    let totalConf = 0;
    sec.items.forEach((item) => {
      listChantiersForScore.forEach((ch) => {
        totalEval++;
        const chStatus = item.chantiersStatuses?.[ch] || { conforme: item.conforme };
        if (chStatus.conforme) {
          totalConf++;
        }
      });
    });
    const pct = totalEval > 0 ? Math.round((totalConf / totalEval) * 100) : 100;
    return {
      title: sec.title,
      conforme: totalConf,
      total: totalEval,
      pct,
    };
  });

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
            ‚úï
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
                  EXCELLENCE
                </span>
                <span className="text-[7px] text-gray-400 font-bold tracking-widest uppercase">
                  S√©curit√© et Environnement
                </span>
              </div>
            </div>

            {/* Document Title Row */}
            <div className="text-center bg-slate-50 py-4 px-2 rounded-xl border border-slate-100">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                RAPPORT DE VISITE DE TERRAIN MINI√àRE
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
                    Chantiers Visit√©s :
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
                  <span className="text-amber-700 font-black uppercase">
                    {audit.poste || "Premier Poste"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Personnes rencontr√©es :
                  </span>
                  <span
                    className="text-slate-800 font-bold truncate max-w-[200px]"
                    title={audit.personnesRencontrees}
                  >
                    {audit.personnesRencontrees || "√âquipe"}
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

            {/* I - Performance & √âvolution Historique du Chantier (Benchmark) */}
            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
              <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
                <ShieldCheck className="w-4 h-4 text-hydro" />
                <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest leading-none">
                  Performance & √âvolution Historique du Chantier (6 Mois)
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-4 text-left">
                  <div className="flex justify-between items-baseline">
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">Score de cette visite :</span>
                    <span className="text-2xl font-black text-slate-900 tracking-tighter">{audit.score}%</span>
                  </div>
                  {avgPrevScore !== null ? (
                    <div className="space-y-2">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className="text-gray-500 uppercase">Moyenne des {prevScoresCount} audits pr√©c√©dents :</span>
                        <span className="text-slate-800">{avgPrevScore}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div className="bg-slate-700 h-full" style={{ width: `${avgPrevScore}%` }} />
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[9px] text-gray-400 font-bold uppercase">Situation :</span>
                        {scoreDiff !== null && (
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${scoreDiff > 0 ? "bg-emerald-50 text-emerald-700" : scoreDiff < 0 ? "bg-rose-50 text-rose-700" : "bg-gray-100 text-gray-700"}`}>
                            {scoreDiff > 0 ? `+${scoreDiff}% d'am√©lioration üìà` : scoreDiff < 0 ? `${scoreDiff}% en baisse üìâ` : "Constant"}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-white rounded-xl border border-dashed border-gray-200 text-center text-gray-400">
                      <span className="text-[10px] font-black uppercase tracking-wider">Aucune visite historique trouv√©e pour ce chantier</span>
                    </div>
                  )}
                </div>
                
                {/* Score Evolution Chart */}
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center block mb-2">Historique des Scores (%)</span>
                  <div className="h-[120px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 8, fontWeight: 700, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 8, fontWeight: 700, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ fontSize: '9px', borderRadius: '8px', zIndex: 100 }} />
                        <Bar dataKey="score" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={30}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.score >= 85 ? '#10b981' : entry.score >= 70 ? '#f59e0b' : '#ef4444'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* II - Score Section par Section */}
            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-3">
              <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
                <Sliders className="w-4 h-4 text-hydro" />
                <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest leading-none">
                  Scores Th√©matiques D√©taill√©s (Section par Section)
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {sectionScores.map((secScore, sIdx) => {
                  const color = secScore.pct >= 85 ? 'bg-emerald-500' : secScore.pct >= 70 ? 'bg-amber-500' : 'bg-rose-500';
                  const textColor = secScore.pct >= 85 ? 'text-emerald-700' : secScore.pct >= 70 ? 'text-amber-700' : 'text-rose-700';
                  const bgColor = secScore.pct >= 85 ? 'bg-emerald-50/70' : secScore.pct >= 70 ? 'bg-amber-50/70' : 'bg-rose-50/70';
                  return (
                    <div key={sIdx} className="bg-white p-3 border border-gray-150 rounded-2xl flex flex-col justify-between space-y-2 shadow-xs">
                      <div className="flex justify-between items-start gap-1">
                        <span className="font-extrabold text-[10px] text-slate-800 uppercase tracking-tight leading-tight line-clamp-2" title={secScore.title}>
                          {secScore.title}
                        </span>
                        <span className={`font-black text-[10px] px-1.5 py-0.5 rounded ${textColor} ${bgColor} shrink-0`}>
                          {secScore.pct}%
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div className={`h-full ${color}`} style={{ width: `${secScore.pct}%` }} />
                        </div>
                        <div className="text-[8px] text-slate-400 font-bold uppercase tracking-tight">
                          {secScore.conforme} / {secScore.total} conformes
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Main Inspection Grid Table */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest border-l-4 border-slate-900 pl-2">
                  √âtat des chantiers (Tableau d'√©valuation)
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
                            Point de Contr√¥le / S√©curit√©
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
                                            ‚úì Conforme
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
                                            ‚úó √âcart
                                          </span>
                                          {(() => {
                                            const rec = checkRecurrency(item.label);
                                            if (rec.isRecurring) {
                                              return (
                                                <span className="inline-flex items-center gap-1 text-[8px] font-black bg-[#fef2f2] text-red-600 border border-red-200 px-2 py-0.5 rounded-md uppercase tracking-wider animate-pulse">
                                                  üö® NC R√©currente ({rec.count}x)
                                                </span>
                                              );
                                            }
                                            return null;
                                          })()}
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
                <span>Animateur de S√©curit√©</span>
                <div className="h-14 border border-dashed border-gray-200 rounded-xl mt-2 flex items-center justify-center text-gray-300 font-bold">
                  {audit.auditeur}
                </div>
              </div>
            </div>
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
          labelText.includes("Acc√®s principal") ||
          labelText.includes("Imiter 1 (puit I)")
        ) {
          labelText = sectorName
            ? `Acc√®s principal et cage : ${sectorName}`
            : "Acc√®s principal et cage";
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
      : "Contr√¥le des terrains et sensibilisations",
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
  const [portee, setPortee] = useState<'SECURITE' | 'QUALITE' | 'ENVIRONNEMENT' | 'MULTIPLE'>(
    auditToEdit?.portee || "SECURITE",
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
      setObjet("Contr√¥le des terrains et sensibilisations");
      setTravaux("Forage (relevage des bosses)");
    } else {
      setSecteur(config.secteurs[0] || "");
      setChantier("Chantier Principal");
      setPersonnes("");
      setObjet("Visite de s√©curit√© terrain");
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
      : item.ecartDefault || "√âcart";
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
      setObjet("Contr√¥le des terrains et sensibilisations");
      setTravaux("Forage (relevage des bosses)");
    } else {
      setSecteur(config.secteurs[0] || "");
      setChantier("Chantier Principal");
      setPersonnes("");
      setObjet("Visite de s√©curit√© terrain");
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
              explanation: newP.explanation || `Pointage ${newP.rating} - Esprit de S√©curit√©`,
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
        portee,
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
        portee,
        pointages: pointagesList,
      });
      updateTravailleurPoints(pointagesList, [], auditId, date, auditeur);
    }

    // Auto-generate CAPAs for high-criticality non-conformities (Requirement 4)
    sections.forEach((sec) => {
      sec.items.forEach((item) => {
        activeChantiers.forEach((ch) => {
          const chStatus = item.chantiersStatuses?.[ch] || {
            conforme: item.conforme,
            commentaire: item.commentaire,
          };
          if (!chStatus.conforme) {
            const labelLower = item.label.toLowerCase();
            const catLower = sec.title.toLowerCase();
            const isHighCriticality =
              catLower.includes("sout√®nement") ||
              catLower.includes("g√©nie minier") ||
              labelLower.includes("purge") ||
              labelLower.includes("bloc") ||
              labelLower.includes("boulon") ||
              labelLower.includes("gaz") ||
              labelLower.includes("√©lectr") ||
              labelLower.includes("ventil") ||
              labelLower.includes("radon");

            if (isHighCriticality) {
              const labelSanitized = item.label.substring(0, 15).replace(/[^a-zA-Z0-9]/g, "-");
              const capaId = `capa-${auditId}-${labelSanitized}-${ch}`;
              db.addPlanAction({
                id: capaId,
                description: `CAPA Auto (Audit ${site} - ${secteur} - Chantier ${ch}) : ${item.label}. √âcart constat√© : ${chStatus.commentaire || item.ecartDefault || "Non conforme"}`,
                responsable: "Superviseur de Secteur / Chef de Chantier",
                delai: new Date(Date.now() + 86400000 * 3).toISOString().split("T")[0], // 3 jours de d√©lai
                statut: "A FAIRE",
                originId: auditId,
                originType: "AUDIT",
                site: site,
                createdAt: new Date().toISOString()
              } as any);
            }
          }
        });
      });
    });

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
                : "R√©daction de rapport de visite de conformit√©"}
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
            <Sparkles className="w-3.5 h-3.5 text-hydro" /> Recharger le Mod√®le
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
              <option value="">Aucun secteur configur√©</option>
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
            Poste de Travail (√âquipe)
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 uppercase"
            value={poste}
            onChange={(e) => setPoste(e.target.value)}
          >
            <option value="Premier Poste">Premier Poste (Poste 1)</option>
            <option value="Deuxi√®me Poste">Deuxi√®me Poste (Poste 2)</option>
            <option value="Troisi√®me Poste">Troisi√®me Poste (Poste 3)</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1">
            Port√©e de l'audit
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 uppercase"
            value={portee}
            onChange={(e) => setPortee(e.target.value as any)}
          >
            <option value="SECURITE">SANT√â & S√âCURIT√â AU TRAVAIL (ISO 45001)</option>
            <option value="QUALITE">MANAGEMENT DE LA QUALIT√â (ISO 9001)</option>
            <option value="ENVIRONNEMENT">ENVIRONNEMENT (ISO 14001)</option>
            <option value="MULTIPLE">AUDIT MULTIDISCIPLINAIRE (SMI / TOUTES NORMES)</option>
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
              Personnes rencontr√©es & Pointage de S√©curit√© (Challenge Homme du Mois)
            </label>
            <p className="text-[10px] text-slate-500 font-semibold mb-3">
              Le pointage est automatiquement comptabilis√© pour d√©signer "L'homme de S√©curit√© du Mois". 
              S√©lectionnez d'abord l'effectif, puis attribuez le pointage de comportement.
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
                  Aucun effectif pr√©-enregistr√© sur le secteur {secteur}. S√©lectionnez "Ouvrir la recherche" pour chercher d'autres mines.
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
                  placeholder="Saisissez un nom, pr√©nom ou matricule pour chercher..."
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
                            <p className="text-[10px] text-slate-400 font-medium mb-1">Aucun collaborateur trouv√©.</p>
                            <button
                              type="button"
                              onClick={() => {
                                // Create a custom ad-hoc pointage with random UUID
                                const adHocId = crypto.randomUUID();
                                const adHocWorker: Travailleur = {
                                  id: adHocId,
                                  nom: searchWorkerQuery.toUpperCase(),
                                  prenom: "Ouvrier",
                                  poste: "√âquipe",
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
                              <p className="text-[9px] text-slate-400 font-semibold uppercase">{w.poste} ‚Ä¢ Site: {w.site} ({w.secteur || 'Autre'})</p>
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

          {/* List of currently pointed of Esprit de S√©curit√© */}
          {pointagesList.length > 0 && (
            <div className="space-y-3">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1">
                Collaborateurs audit√©s & Pointage de Comportement ({pointagesList.length}) :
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
                            Esprit de S√©curit√© (Pointage) :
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
                              if (val === 'Avertissement √©crit') pts = -2;
                              
                              const newList = [...pointagesList];
                              newList[idx] = { ...newList[idx], rating: val, point: pts };
                              setPointagesList(newList);
                            }}
                          >
                            <option value="Excellent">Excellent (+1 point)</option>
                            <option value="Moyen">Moyen (+0 points)</option>
                            <option value="Avertissement verbal">Avertissement verbal (-1 point)</option>
                            <option value="Avertissement √©crit">Avertissement √©crit (-2 points)</option>
                          </select>
                        </div>

                        <div className="space-y-1">
                          <label className="text-[9px] font-black text-slate-400 uppercase">
                            Explication (Motif) :
                          </label>
                          <input
                            type="text"
                            placeholder="Saisissez les explications / circonstances observ√©es..."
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
              <span>‚ö†Ô∏è</span> Copie brute de l'ent√™te : personnes rencontr√©es
            </label>
            <input
              type="text"
              readOnly={pointagesList.length > 0}
              placeholder="S√©lectionnez les salari√©s dans la liste ci-dessus"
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
          Grille d'√âvaluation Op√©rationnelle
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
                            placeholder="Note/Commentaire de visite (OK, √âcart, etc.)"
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
                          {item.conforme ? "Conforme" : "√âcart"}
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
                            Point de Contr√¥le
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
                                                ? it.ecartDefault || "√âcart"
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
                                              : it.ecartDefault || "√âcart";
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
                                        {isConforme ? "Conforme" : "√âcart"}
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
  messagesOfficiels = [],
  messagesReponses = [],
}: {
  user: UserProfile;
  setUser: (u: UserProfile) => void;
  onSuccess?: (m: string) => void;
  messagesOfficiels?: MessageOfficiel[];
  messagesReponses?: MessageReponse[];
}) {
  const [name, setName] = useState(user.name);
  const [role, setRole] = useState(user.role);
  const [site, setSite] = useState(user.site);

  const [accounts, setAccounts] = useState<any[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<"PROFIL" | "ACCES" | "HEURES" | "CHANTIERS" | "MESSAGERIE" | "CYBER" | "IA_ANALYSE">("PROFIL");

  // Cybersecurity Admin States
  const [securityThreats, setSecurityThreats] = useState<SecurityThreat[]>([]);
  const [selectedThreatDetails, setSelectedThreatDetails] = useState<SecurityThreat | null>(null);
  const [auditLogs, setAuditLogs] = useState<any[]>([]);
  const [bannedList, setBannedList] = useState<BannedUser[]>([]);
  const [threatFilterSeverity, setThreatFilterSeverity] = useState<string>("TOUS");
  const [threatFilterType, setThreatFilterType] = useState<string>("TOUS");
  const [banEmail, setBanEmail] = useState("");
  const [banReason, setBanReason] = useState("");
  const [selectedTraceUser, setSelectedTraceUser] = useState<string>("TOUS");
  const [selectedLeaderboardUser, setSelectedLeaderboardUser] = useState<string | null>(null);
  const [leaderboardMonthFilter, setLeaderboardMonthFilter] = useState<string>("TOUS");

  const isSuperAdmin = (user as any).actualRole === "SUPER_ADMIN" || (user.role as string) === "SUPER_ADMIN" || (user as any).email === "yahyaouzrirou@gmail.com" || user.name === "Ouzrirou Yahya";
  const isUserAdmin = !!(user && (user.role === "ADMIN_HSE" || (user as any).actualRole === "SUPER_ADMIN" || (user as any).actualRole === "ADMIN"));

  // Load real-time stats for Cybersecurity
  useEffect(() => {
    if (!isSuperAdmin) return;
    setSecurityThreats(db.getSecurityThreats());
    setBannedList(db.getBannedUsers());

    const unsubThreats = db.onSecurityThreatsChange(() => {
      setSecurityThreats(db.getSecurityThreats());
    });
    const unsubBanned = db.onBannedUsersChange(() => {
      setBannedList(db.getBannedUsers());
    });

    // Listen to audit logs for Module 4/5 view
    const auditLogsRef = collection(firestore, "auditLogs");
    const unsubAudits = onSnapshot(auditLogsRef, (snap) => {
      const logs: any[] = [];
      snap.forEach((doc) => {
        logs.push({ id: doc.id, ...doc.data() });
      });
      // Sort by timestamp desc
      logs.sort((a, b) => {
        const tA = (a.timestamp && a.timestamp.seconds) || (a.timestamp && a.timestamp.getTime ? a.timestamp.getTime() / 1000 : 0) || 0;
        const tB = (b.timestamp && b.timestamp.seconds) || (b.timestamp && b.timestamp.getTime ? b.timestamp.getTime() / 1000 : 0) || 0;
        return tB - tA;
      });
      setAuditLogs(logs);
    });

    return () => {
      unsubThreats();
      unsubBanned();
      unsubAudits();
    };
  }, [isSuperAdmin]);

  const handleBanUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!banEmail.trim() || !banReason.trim()) return;
    try {
      await db.rawBanEmail(banEmail.trim().toLowerCase(), banReason.trim(), (user as any).email || user.name, true);
      setBanEmail("");
      setBanReason("");
      alert(`L'utilisateur ${banEmail} a √©t√© banni avec succ√®s.`);
    } catch (e: any) {
      alert(`Erreur lors du bannissement: ${e.message}`);
    }
  };

  const handleUnbanUser = async (email: string) => {
    if (!confirm(`Voulez-vous r√©habiliter (d√©bannir) ${email} ?`)) return;
    try {
      await db.rawUnbanEmail(email);
      alert(`L'utilisateur ${email} a √©t√© r√©habilit√©.`);
    } catch (e: any) {
      alert(`Erreur lors du d√©bannissement: ${e.message}`);
    }
  };

  const [msgTitre, setMsgTitre] = useState("");
  const [msgContenu, setMsgContenu] = useState("");
  const [msgImportance, setMsgImportance] = useState<"INFO" | "URGENT" | "CRITIQUE">("INFO");
  const [msgDestinataires, setMsgDestinataires] = useState<"TOUS" | Site>("TOUS");
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const [composerBanner, setComposerBanner] = useState("");

  const [activeTracksMsgId, setActiveTracksMsgId] = useState<string | null>(null);
  const [activeRepliesMsgId, setActiveRepliesMsgId] = useState<string | null>(null);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgTitre.trim() || !msgContenu.trim()) {
      alert("Veuillez remplir le titre et le contenu du message.");
      return;
    }

    const sanitizedTitre = sanitizeInput(msgTitre.trim());
    const sanitizedContenu = sanitizeInput(msgContenu.trim());

    // Threat detection before submission
    const threatTitre = detectThreat(sanitizedTitre);
    const threatContenu = detectThreat(sanitizedContenu);
    if (threatTitre.isThreat || threatContenu.isThreat) {
      const threatType = threatTitre.isThreat ? threatTitre.type : threatContenu.type;
      const threatField = threatTitre.isThreat ? "msgTitre" : "msgContenu";
      const rawVal = threatTitre.isThreat ? msgTitre : msgContenu;
      
      await db.logSecurityThreat({
        userId: user.id || "unknown",
        userEmail: (user as any).email || "unknown",
        userRole: (user as any).actualRole || user.role || "unknown",
        userSite: user.site || "unknown",
        threatType: threatType,
        field: `settings_messages_${threatField}`,
        rawValue: rawVal,
        sanitizedValue: sanitizeInput(rawVal),
        blocked: true,
        severity: "CRITICAL",
        deviceInfo: navigator.userAgent
      });
      alert(`üö® ACTIVIT√â SUSPECTE BLOQU√âE\n\nTentative de ${threatType} d√©tect√©e sur le champ "${threatField}". L'incident a √©t√© trac√© et signal√© √† l'administrateur.`);
      return;
    }
    
    setIsSendingMsg(true);
    setComposerBanner("");
    try {
      await db.sendMessageOfficiel({
        titre: sanitizedTitre.slice(0, 100),
        contenu: sanitizedContenu.slice(0, 1000),
        importance: msgImportance,
        auteur: user.name || "Administrateur HSE",
        auteurUid: user.id || "admin",
        destinataires: msgDestinataires,
      });

      // Log HSE Audit Event
      await db.logAuditEvent(
        "ENVOI_MESSAGE_OFFICIEL",
        `Diffusion de message [${msgImportance}] - "${sanitizedTitre.slice(0, 30)}..." vers ${msgDestinataires}`
      );

      // On Success
      const destLabel = msgDestinataires === "TOUS" ? "TOUS LES SITES" : msgDestinataires;
      setComposerBanner(`‚úì Message envoy√© √† ${destLabel}`);
      if (onSuccess) onSuccess(`‚úì Message envoy√© √† ${destLabel}`);
      
      // Clear Form Fields
      setMsgTitre("");
      setMsgContenu("");
      setMsgImportance("INFO");
      setMsgDestinataires("TOUS");
      
      // Clear banner after 3000 ms
      setTimeout(() => {
        setComposerBanner("");
      }, 3000);
    } catch (error) {
      console.error("Error sending official message:", error);
      alert("Erreur lors de la publication du message.");
    } finally {
      setIsSendingMsg(false);
    }
  };

  const loadAccounts = async () => {
    setAccountsLoading(true);
    const list = await db.getAccounts();
    setAccounts(list);
    setAccountsLoading(false);
  };

  const handleUpdateAccount = async (uid: string, field: string, value: any) => {
    let success = false;
    if (field === "active") {
      success = await db.updateAccount(uid, "active", value);
      if (success) {
        // Enregistrer la d√©sactivation ou l'activation manuelle pour distinguer de l'attente initiale
        await db.updateAccount(uid, "deactivatedManually", !value);
      }
    } else {
      success = await db.updateAccount(uid, field, value);
    }

    if (success) {
      db.logAuditEvent(`MODIFICATION_COMPTE_${field.toUpperCase()}`, `${uid}: ${value}`);
      if (onSuccess) onSuccess("Compte mis √† jour !");
    } else {
      alert("Erreur lors de la mise √† jour");
    }
  };

  const handleApproveUser = async (uid: string, name: string, site: string) => {
    try {
      await db.approveUser(uid);
      if (onSuccess) onSuccess(`Compte approuv√© ‚Äî ${name} a √©t√© activ√© sur ${site}`);
      db.logAuditEvent("APPROBATION_COMPTE", `${name} (${uid}) activ√© pour site ${site}`);
    } catch (e: any) {
      console.error("Error approving user:", e);
      alert("Erreur lors de l'approbation du compte");
    }
  };

  const handleRejectUser = async (uid: string, name: string) => {
    if (confirm(`√ätes-vous s√ªr de vouloir refuser et supprimer le compte de ${name} ?`)) {
      try {
        await db.rejectUser(uid);
        if (onSuccess) onSuccess(`Compte refus√© ‚Äî Le compte de ${name} a √©t√© supprim√©.`);
        db.logAuditEvent("REFUS_COMPTE", `Compte de ${name} (${uid}) a √©t√© supprim√©.`);
      } catch (e: any) {
        console.error("Error rejecting user:", e);
        alert("Erreur lors du refus du compte");
      }
    }
  };

  useEffect(() => {
    setAccountsLoading(true);
    const unsubscribe = onSnapshot(
      collection(firestore, "accounts"),
      (snapshot) => {
        const list: any[] = [];
        snapshot.forEach((doc) => {
          list.push({ uid: doc.id, ...doc.data() });
        });
        setAccounts(list);
        setAccountsLoading(false);
      },
      (error) => {
        console.error("Error setting up dynamic accounts listener:", error);
        setAccountsLoading(false);
      }
    );
    return () => unsubscribe();
  }, []);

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
    "G√©nie Minier & Sout√®nement",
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
      alert("Ce secteur existe d√©j√† !");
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
      onSuccess(`Secteur "${trimmed}" ajout√© avec succ√®s pour ${configSite}`);
  };

  const handleDeleteSector = (secToDelete: string) => {
    if (!confirm(`Voulez-vous supprimer le secteur "${secToDelete}" ?`)) return;
    const updated: SiteConfig = {
      ...currentConfig,
      secteurs: currentConfig.secteurs.filter((s) => s !== secToDelete),
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
    if (onSuccess) onSuccess("Secteur supprim√© et sauvegard√©");
  };

  const handleAddChecklistItem = () => {
    const trimmedLabel = newItemLabel.trim();
    if (!trimmedLabel) return;
    const newItem: ChecklistItemConfig = {
      id: crypto.randomUUID(),
      category: newItemCategory,
      label: trimmedLabel,
      conformeDefault: newItemConforme.trim() || "Conforme",
      ecartDefault: newItemEcart.trim() || "boulonnage √† planifier",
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
    if (onSuccess) onSuccess("Point de contr√¥le ajout√© et sauvegard√©");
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
    if (!confirm("Voulez-vous supprimer ce point de contr√¥le ?")) return;
    const updated: SiteConfig = {
      ...currentConfig,
      checklist: currentConfig.checklist.filter(
        (item) => item.id !== idToDelete,
      ),
    };
    setCurrentConfig(updated);
    db.saveSiteConfig(updated);
    if (onSuccess) onSuccess("Point de contr√¥le supprim√©");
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
    alert("Heures enregistr√©es pour la p√©riode " + monthToLock);
  };

  const handleLock = () => {
    if (
      confirm(
        "Voulez-vous clore le mois " +
          monthToLock +
          " ? Cette action prot√©gera les donn√©es contre toute modification.",
      )
    ) {
      db.lockMonth(monthToLock, user.name);
      refresh();
      if (onSuccess) onSuccess("Mois " + monthToLock + " cl√¥tur√© avec succ√®s");
    }
  };

  const handleGenerateMonthly = async () => {
    const data = {
      sites: SITES,
      getSiteStats: (s: Site | "TOUS") => ({
        score: db.getSafetyScore(s, monthToLock),
        tf1: db.getTF1(s, monthToLock),
        tf2: 0,
        daysSinceLast: db.getDaysSinceLastAccident(s, monthToLock),
      }),
      sensibs: db
        .getSensibilisations()
        .filter((s) => s.date && s.date.startsWith(monthToLock)),
      anomalies: db
        .getAnomalies()
        .filter((a) => a.date && a.date.startsWith(monthToLock)),
      events: db
        .getEvenements()
        .filter((e) => e.date && e.date.startsWith(monthToLock)),
      averts: db
        .getAvertissements()
        .filter((a) => a.date && a.date.startsWith(monthToLock)),
      plans: db.getPlanActions(),
      audits: db
        .getAudits()
        .filter((au) => au.date && au.date.startsWith(monthToLock)),
    };
    await generateMonthlyHSEReport(monthToLock, data);
  };

  const pendingCount = accounts.filter(
    (acc) =>
      acc.active === false &&
      acc.email !== "yahyaouzrirou@gmail.com" &&
      !acc.deactivatedManually
  ).length;

  const pendingActivation = accounts.filter(
    (acc) =>
      acc.active === false &&
      acc.email !== "yahyaouzrirou@gmail.com" &&
      !acc.deactivatedManually
  );

  const deactivatedAccounts = accounts.filter(
    (acc) =>
      acc.active === false &&
      acc.email !== "yahyaouzrirou@gmail.com" &&
      acc.deactivatedManually === true
  );

  const activeAccounts = accounts.filter(
    (acc) =>
      acc.active === true || acc.email === "yahyaouzrirou@gmail.com"
  );

  // Stats calculations for Cybersecurity Shield
  const totalThreats = securityThreats.length;
  const threats24h = securityThreats.filter(t => {
    const timestamp = t.timestamp && (t.timestamp as any).toDate ? (t.timestamp as any).toDate() : new Date(t.timestamp);
    return Date.now() - timestamp.getTime() < 86400000;
  });
  const criticalThreats = securityThreats.filter(t => t.severity === "CRITICAL" || t.severity === "HIGH").length;
  
  // Find most targeted field
  const fieldCounts: Record<string, number> = {};
  securityThreats.forEach(t => {
    if (t.field) fieldCounts[t.field] = (fieldCounts[t.field] || 0) + 1;
  });
  let mostTargetedField = "Aucun";
  let maxFieldCount = 0;
  Object.entries(fieldCounts).forEach(([f, count]) => {
    if (count > maxFieldCount) {
      mostTargetedField = f;
      maxFieldCount = count;
    }
  });

  // Filter threats for Cyber Tab and security analysis
  const filteredThreats = securityThreats.filter(t => {
    const matchSeverity = threatFilterSeverity === "TOUS" || t.severity === threatFilterSeverity;
    const matchType = threatFilterType === "TOUS" || t.threatType === threatFilterType;
    return matchSeverity && matchType;
  });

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
            <Settings className="w-6 h-6 font-bold" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              Administration Syst√®me & S√©curit√© HSE
            </h2>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-200/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Gouvernance, comptes utilisateurs, cyber-protection & configuration
            </p>
          </div>
        </div>
      </div>

      {/* Sub-tabs bar - Scrollable and responsive */}
      <div 
        className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-none" 
        style={{ WebkitOverflowScrolling: "touch" }}
      >
        <button
          onClick={() => setActiveTab("PROFIL")}
          className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
            activeTab === "PROFIL"
              ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-950/20"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
        >
          <User className="w-3.5 h-3.5" />
          MON PROFIL
        </button>

        <button
          onClick={() => setActiveTab("ACCES")}
          className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
            activeTab === "ACCES"
              ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-950/20"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          ACC√àS {pendingCount > 0 ? `(${pendingCount})` : ""}
        </button>

        <button
          onClick={() => setActiveTab("HEURES")}
          className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
            activeTab === "HEURES"
              ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-950/20"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          HEURES & CL√îTURES
        </button>

        <button
          onClick={() => setActiveTab("CHANTIERS")}
          className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
            activeTab === "CHANTIERS"
              ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-950/20"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          CONFIGURATION
        </button>

        <button
          onClick={() => setActiveTab("MESSAGERIE")}
          className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
            activeTab === "MESSAGERIE"
              ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-950/20"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
        >
          <MessageSquare className="w-3.5 h-3.5" />
          MESSAGERIE
        </button>

        {isSuperAdmin && (
          <button
            onClick={() => setActiveTab("CYBER")}
            className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
              activeTab === "CYBER"
                ? "bg-slate-950 border-slate-950 text-red-500 shadow-md shadow-slate-950/20"
                : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
            }`}
          >
            <Shield className="w-3.5 h-3.5 text-red-505 animate-pulse" />
            üîí CYBERS√âCURIT√â
          </button>
        )}

        {isSuperAdmin && (
          <button
            onClick={() => setActiveTab("IA_ANALYSE")}
            className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
              activeTab === "IA_ANALYSE"
                ? "bg-slate-950 border-slate-950 text-cyan-400 shadow-md shadow-slate-950/20"
                : "bg-white border-slate-200 text-indigo-500 hover:bg-indigo-50"
            }`}
          >
            <BrainCircuit className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            ü§ñ EXPERT IA & TRA√áABILIT√â
          </button>
        )}
      </div>

      {/* Tab 1: Mon Profil */}
      {activeTab === "PROFIL" && (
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
            <div className="w-16 h-16 bg-slate-900 text-hydro rounded-2xl flex items-center justify-center text-xl font-black shadow-xl shrink-0">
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
                  R√¥le HSE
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
                    onSuccess("Profil mis √† jour : " + name + " (" + role + ")");
                }}
                className="w-full py-2.5 bg-hydro hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition-all cursor-pointer"
              >
                Mettre √† jour le profil
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Gestion des Acc√®s with automatic snapshot update */}
      {activeTab === "ACCES" && (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-hydro" />
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">
                Gestion de Comptes Souterrains & R√¥les
              </h3>
            </div>
            <div className="px-3 py-1 bg-emerald-50 text-emerald-700 font-mono text-[9px] font-bold rounded-lg uppercase select-none flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              Synchronis√© en Temps R√©el
            </div>
          </div>

          {accountsLoading ? (
            <div className="py-8 text-center text-xs text-slate-400">
              Chargement des comptes utilisateurs depuis Firestore...
            </div>
          ) : (
            <div className="space-y-8">
              {/* Demandes en attente first with Orange/Amber badges */}
              {pendingActivation.length > 0 ? (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-amber-500 uppercase tracking-wider pl-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500"></span>
                    Demandes d'activation en attente d'approbation ({pendingActivation.length})
                  </h4>
                  <div className="divide-y divide-slate-100 bg-amber-50/10 border border-amber-200/50 rounded-3xl p-4">
                    {pendingActivation.map((acc: any) => (
                      <div key={acc.uid} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-800">{acc.name}</span>
                            <span className="px-2 py-0.5 rounded-full text-[8px] font-bold font-mono bg-amber-100 text-amber-800 border border-amber-200/40 tracking-wider uppercase animate-pulse">
                              En attente
                            </span>
                          </div>
                          {acc.fonction && (
                            <div className="text-[9px] font-black uppercase text-amber-605 bg-amber-50 px-2 py-0.5 rounded-md inline-block border border-amber-200/30">
                              {acc.fonction}
                            </div>
                          )}
                          <p className="text-[10px] text-slate-400 italic">{acc.email}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          {/* Site assigned */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Site Minier</span>
                            <select
                              value={acc.site || "SMI"}
                              onChange={(e) => handleUpdateAccount(acc.uid, "site", e.target.value)}
                              className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                            >
                              <option value="TOUS">TOUS LES SITES</option>
                              <option value="SMI">SMI</option>
                              <option value="BOU-AZZER">BOU-AZZER</option>
                              <option value="KOUDIA">KOUDIA</option>
                              <option value="OUANSIMI">OUANSIMI</option>
                              <option value="OUMEJRANE">OUMEJRANE</option>
                            </select>
                          </div>

                          {/* Role assigned */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Privil√®ges</span>
                            <select
                              value={acc.role || "HSE_AGENT"}
                              onChange={(e) => handleUpdateAccount(acc.uid, "role", e.target.value)}
                              className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                            >
                              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                              <option value="ADMIN">ADMIN</option>
                              <option value="HSE_AGENT">HSE_AGENT</option>
                            </select>
                          </div>

                          {/* Options */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Actions d'acc√®s</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleApproveUser(acc.uid, acc.name, acc.site || "SMI")}
                                className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg text-[9px] font-black uppercase cursor-pointer whitespace-nowrap shadow-sm transition-all"
                              >
                                Approuver
                              </button>
                              <button
                                type="button"
                                onClick={() => handleRejectUser(acc.uid, acc.name)}
                                className="px-3 py-1.5 bg-red-50 text-red-600 hover:bg-red-100 border border-red-200 rounded-lg text-[9px] font-black uppercase cursor-pointer whitespace-nowrap transition-all"
                              >
                                Refuser
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl text-center text-xs text-slate-500 font-medium">
                  Aucun compte utilisateur en attente d'approbation.
                </div>
              )}

              {/* Comptes actifs */}
              <div className="space-y-3">
                <h4 className="text-[10px] font-black text-emerald-600 uppercase tracking-wider pl-1 flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-emerald-500"></span>
                  Comptes Actifs ({activeAccounts.length})
                </h4>
                <div className="divide-y divide-slate-100 bg-white border border-slate-100 rounded-3xl p-4">
                  {activeAccounts.map((acc: any) => (
                    <div key={acc.uid} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-black text-slate-800">{acc.name}</span>
                          <span className="px-2 py-0.5 rounded-full text-[8px] font-bold font-mono tracking-wider bg-emerald-100 text-emerald-800 uppercase">
                            Compte Actif
                          </span>
                        </div>
                        {acc.fonction && (
                          <div className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md inline-block border border-amber-250/30">
                            {acc.fonction}
                          </div>
                        )}
                        <p className="text-[10px] text-slate-400 italic">{acc.email}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        {/* Site assigned */}
                        <div className="space-y-1">
                          <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Site Minier</span>
                          <select
                            value={acc.site || "SMI"}
                            disabled={acc.email === 'yahyaouzrirou@gmail.com'}
                            onChange={(e) => handleUpdateAccount(acc.uid, "site", e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                          >
                            <option value="TOUS">TOUS LES SITES</option>
                            <option value="SMI">SMI</option>
                            <option value="BOU-AZZER">BOU-AZZER</option>
                            <option value="KOUDIA">KOUDIA</option>
                            <option value="OUANSIMI">OUANSIMI</option>
                            <option value="OUMEJRANE">OUMEJRANE</option>
                          </select>
                        </div>

                        {/* Role assigned (SUPER_ADMIN, ADMIN, HSE_AGENT) */}
                        <div className="space-y-1">
                          <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Privil√®ges</span>
                          <select
                            value={acc.role || "HSE_AGENT"}
                            disabled={acc.email === 'yahyaouzrirou@gmail.com'}
                            onChange={(e) => handleUpdateAccount(acc.uid, "role", e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                          >
                            <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                            <option value="ADMIN">ADMIN</option>
                            <option value="HSE_AGENT">HSE_AGENT</option>
                          </select>
                        </div>

                        {/* Activation Toggle (active: true/false) */}
                        <div className="space-y-1">
                          <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Activation</span>
                          <button
                            type="button"
                            disabled={acc.email === 'yahyaouzrirou@gmail.com'}
                            onClick={() => handleUpdateAccount(acc.uid, "active", !acc.active)}
                            className="px-3 py-1.5 text-[9px] font-bold rounded-lg uppercase cursor-pointer bg-red-50 text-red-600 hover:bg-red-100 border border-red-200/50"
                          >
                            D√©sactiver
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comptes D√©sactiv√©s */}
              {deactivatedAccounts.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-red-600 uppercase tracking-wider pl-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    Comptes D√©sactiv√©s ({deactivatedAccounts.length})
                  </h4>
                  <div className="divide-y divide-slate-100 bg-red-50/5 border border-red-100/50 rounded-3xl p-4">
                    {deactivatedAccounts.map((acc: any) => (
                      <div key={acc.uid} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-800">{acc.name}</span>
                            <span className="px-2 py-0.5 rounded-full text-[8px] font-bold font-mono tracking-wider bg-red-100 text-red-850 uppercase border border-red-200/30">
                              D√©sactiv√©
                            </span>
                          </div>
                          {acc.fonction && (
                            <div className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md inline-block border border-amber-250/30">
                              {acc.fonction}
                            </div>
                          )}
                          <p className="text-[10px] text-slate-400 italic">{acc.email}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          {/* Site assigned */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Site Minier</span>
                            <select
                              value={acc.site || "SMI"}
                              onChange={(e) => handleUpdateAccount(acc.uid, "site", e.target.value)}
                              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                            >
                              <option value="TOUS">TOUS LES SITES</option>
                              <option value="SMI">SMI</option>
                              <option value="BOU-AZZER">BOU-AZZER</option>
                              <option value="KOUDIA">KOUDIA</option>
                              <option value="OUANSIMI">OUANSIMI</option>
                              <option value="OUMEJRANE">OUMEJRANE</option>
                            </select>
                          </div>

                          {/* Role assigned */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Privil√®ges</span>
                            <select
                              value={acc.role || "HSE_AGENT"}
                              onChange={(e) => handleUpdateAccount(acc.uid, "role", e.target.value)}
                              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                            >
                              <option value="SUPER_ADMIN">SUPER_ADMIN</option>
                              <option value="ADMIN">ADMIN</option>
                              <option value="HSE_AGENT">HSE_AGENT</option>
                            </select>
                          </div>

                          {/* Activation Toggle */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Activation</span>
                            <button
                              type="button"
                              onClick={() => handleUpdateAccount(acc.uid, "active", true)}
                              className="px-3 py-1.5 text-[9px] font-bold rounded-lg uppercase cursor-pointer bg-emerald-50 text-emerald-600 hover:bg-emerald-100 border border-emerald-200"
                            >
                              R√©activer
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: Heures de Travail & Cl√¥ture */}
      {activeTab === "HEURES" && (
        <div className="space-y-8 animate-fade-in">
          {/* Saisie heures block */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-3 h-3 text-orange-500" /> Saisie des Heures & Cl√¥ture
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
                className="flex-1 py-4 bg-slate-800 hover:bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 cursor-pointer transition-all"
              >
                <ClipboardCheck className="w-4 h-4" /> Sauver Heures
              </button>
              <button
                onClick={handleLock}
                disabled={db.isMonthLocked(monthToLock + "-01")}
                className={`flex-1 py-4 border-2 text-[9px] font-black uppercase tracking-widest rounded-2xl flex items-center justify-center gap-2 transition-all cursor-pointer ${
                  db.isMonthLocked(monthToLock + "-01")
                    ? "border-emerald-100 bg-emerald-50 text-emerald-500 cursor-not-allowed"
                    : "border-slate-100 bg-white text-slate-400 hover:border-mines hover:text-mines"
                }`}
              >
                <ShieldCheck className="w-4 h-4" />{" "}
                {db.isMonthLocked(monthToLock + "-01")
                  ? "MOIS CL√îTUR√â"
                  : "CL√îTURER MOIS"}
              </button>
            </div>
          </div>

          {/* Historique block */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
              <div className="space-y-1">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <ClipboardCheck className="w-3.5 h-3.5 text-mines" /> Historique des Saisies & Cl√¥tures
                </h3>
                <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                  Consulter, filtrer et g√©rer les heures de travail par chantier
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
                  <option value="TOUS">ANN√âE: TOUTES</option>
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
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">P√©riode</th>
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Heures de Travail</th>
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Statut Cl√¥ture</th>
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
                              <CheckCircle className="w-3 h-3" /> Cl√¥tur√©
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
                                  if (onSuccess) onSuccess("Enregistrement d'heures supprim√©.");
                                }
                              }}
                              className={`p-1.5 rounded-lg border transition-all ${
                                isLocked 
                                  ? 'border-slate-100 text-slate-200 cursor-not-allowed' 
                                  : 'border-rose-200 text-rose-500 hover:bg-rose-50 cursor-pointer'
                              }`}
                              title={isLocked ? "Verrouill√© car le mois est cl√¥tur√©" : "Supprimer"}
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
                      <td colSpan={user.role === 'ADMIN_HSE' ? 5 : 4} className="py-8 text-center text-[10px] text-slate-400 font-bold uppercase italic0">
                        Aucune saisie d'heures trouv√©e pour les filtres s√©lectionn√©s
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Configuration Chantiers */}
      {activeTab === "CHANTIERS" && (
        <div className="space-y-8 animate-fade-in">
          {/* Visites of terrain parameters block */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-5">
              <div className="space-y-1">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Settings className="w-3.5 h-3.5 text-mines" /> Param√©trage des Visites de Terrains
                </h3>
                <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                  Zones de travail & Points de contr√¥le critiques
                </p>
              </div>

              {/* Site tabs selector */}
              <div className="flex flex-wrap gap-1 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                {SITES.map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setConfigSite(s)}
                    className={`px-4 py-2 text-[9px] font-black uppercase tracking-wider rounded-xl transition cursor-pointer ${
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

            {/* Secteurs area */}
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
                    Aucun secteur configur√© pour ce chantier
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
                  className="px-4 py-2.5 bg-slate-800 text-white text-[9px] font-black uppercase tracking-wider rounded-xl flex items-center gap-1.5 hover:bg-slate-900 active:scale-95 transition cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Ajouter
                </button>
              </div>
            </div>

            {/* Grille de Contr√¥le checklist */}
            <div className="space-y-6 pt-4 border-t border-slate-50">
              <h4 className="text-[10px] font-black text-mines uppercase tracking-wider flex items-center gap-2 px-1">
                <CheckCircle className="w-3 h-3" /> Grille de Contr√¥le ({configSite})
              </h4>

              <div className="space-y-4">
                {[
                  "A√©rage & Environnement",
                  "G√©nie Minier & Sout√®nement",
                  "Mat√©riels & √âquipements de S√©curit√©",
                  "Risques G√©n√©raux",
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
                                  placeholder="√âcart"
                                />
                              </div>
                            </div>

                            <button
                              type="button"
                              onClick={() => handleDeleteChecklistItem(item.id)}
                              className="p-2 text-slate-400 hover:text-red-600 transition self-center cursor-pointer"
                              title="Supprimer ce point"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        ))}
                        {catItems.length === 0 && (
                          <p className="text-[9px] text-slate-400 italic pl-1">
                            Aucun point de contr√¥le pour cette cat√©gorie
                          </p>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Form to add control point */}
              <div className="bg-slate-50/70 p-5 rounded-[2rem] border border-slate-100 space-y-4">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider">
                  Ajouter un nouveau point de contr√¥le
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase pl-1">
                      Libell√© / Point de contr√¥le
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Carr√© four boulonn√©"
                      value={newItemLabel}
                      onChange={(e) => setNewItemLabel(e.target.value)}
                      className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase pl-1">
                      Cat√©gorie
                    </label>
                    <select
                      value={newItemCategory}
                      onChange={(e) => setNewItemCategory(e.target.value)}
                      className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-black uppercase"
                    >
                      <option value="A√©rage & Environnement">A√©rage & Environnement</option>
                      <option value="G√©nie Minier & Sout√®nement">G√©nie Minier & Sout√®nement</option>
                      <option value="Mat√©riels & √âquipements de S√©curit√©">Mat√©riels & √âquipements de S√©curit√©</option>
                      <option value="Risques G√©n√©raux">Risques G√©n√©raux</option>
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-emerald-600 uppercase pl-1">
                      Texte automatique si OUI (Conforme)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Boulonn√©"
                      value={newItemConforme}
                      onChange={(e) => setNewItemConforme(e.target.value)}
                      className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-red-600 uppercase pl-1">
                      Texte automatique si NON (√âcart)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Boulonnage √† planifier"
                      value={newItemEcart}
                      onChange={(e) => setNewItemEcart(e.target.value)}
                      className="w-full bg-white border border-slate-150 rounded-xl px-3.5 py-2 text-xs font-semibold focus:outline-none"
                    />
                  </div>
                </div>

                <button
                  onClick={handleAddChecklistItem}
                  className="px-4 py-2 bg-slate-800 text-white text-[9px] font-black uppercase tracking-wider rounded-xl hover:bg-slate-900 transition flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Enregistrer ce point de contr√¥le
                </button>
              </div>
            </div>
          </div>

          {/* Rapports HSE Officiels */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
              <FileDown className="w-3 h-3 text-mines" /> Rapports HSE Officiels
            </h3>
            <button
              onClick={handleGenerateMonthly}
              className="w-full py-6 bg-mines hover:bg-red-750 text-white text-[10px] font-black uppercase tracking-widest rounded-[2rem] shadow-xl shadow-mines/20 flex items-center justify-center gap-4 transition-transform active:scale-95 cursor-pointer"
            >
              <FileText className="w-6 h-6" /> G√©n√©rer Rapport Souterrain Professionnel
            </button>
            <p className="text-[8px] text-slate-400 font-bold uppercase text-center italic">
              Priorit√© S√©curit√© & Excellence Op√©rationnelle -{" "}
              <span className="text-amber-400">Hydro</span>
              <span className="text-red-900">Mines</span> Group
            </p>
          </div>

          {/* KPIs table block */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 space-y-4">
            <h4 className="text-[10px] font-black text-slate-900 uppercase tracking-widest px-2">
              Tableau des KPIs ({monthToLock})
            </h4>
            <div className="overflow-x-auto">
              <table className="w-full text-left text-[10px]">
                <thead>
                  <tr className="border-b border-slate-50 text-slate-400">
                    <th className="py-2 font-black uppercase tracking-widest">Site</th>
                    <th className="py-2 font-black uppercase tracking-widest text-center">Score S√©curit√©</th>
                    <th className="py-2 font-black uppercase tracking-widest text-center">Taux Fr√©quence</th>
                    <th className="py-2 font-black uppercase tracking-widest text-center">J. Sans Acc.</th>
                  </tr>
                </thead>
                <tbody>
                  {SITES.map((s) => (
                    <tr key={s} className="border-b border-slate-50 last:border-0 font-extrabold text-slate-800">
                      <td className="py-3 font-black text-slate-800">{s}</td>
                      <td className="py-3 text-center font-black text-emerald-600">
                        {db.getSafetyScore(s, monthToLock)} %
                      </td>
                      <td className="py-3 text-center font-black text-slate-600">
                        {db.getTF1(s, monthToLock)}
                      </td>
                      <td className="py-3 text-center font-black text-emerald-500">
                        {db.getDaysSinceLastAccident(s, monthToLock)} j
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab 5: Messagerie Officielle (Fully functional Composer or Inbox based on roles) */}
      {activeTab === "MESSAGERIE" && (
        <div className="space-y-6">
          {user && ((user.role as any) === 'SUPER_ADMIN' || user.role === 'ADMIN_HSE' || (user as any).actualRole === 'SUPER_ADMIN' || (user as any).actualRole === 'ADMIN') ? (
            // ADMIN SENDER VIEW
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
              {/* Compose Form col-span-5 */}
              <div className="lg:col-span-5 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-dashed border-slate-150">
                  <div className="p-2.5 bg-red-50 rounded-xl text-[#E82127]">
                    <Megaphone className="w-5 h-5 animate-bounce" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">DIFFUSION S√âCURIS√âE</h3>
                    <p className="text-[9px] font-bold text-[#E82127] uppercase">Messagerie Officielle Trac√©e</p>
                  </div>
                </div>

                {composerBanner && (
                  <motion.div 
                    initial={{ opacity: 0, y: -5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded-xl text-[10px] font-black uppercase text-center"
                  >
                    {composerBanner}
                  </motion.div>
                )}

                <form onSubmit={handleSendMessage} className="space-y-4">
                  {/* Titre */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400">
                      <label htmlFor="msg-title" className="cursor-pointer">Titre du Message</label>
                      <span>{msgTitre.length}/100</span>
                    </div>
                    <input
                      id="msg-title"
                      type="text"
                      required
                      maxLength={100}
                      placeholder="Ex: Arr√™t imm√©diat de la purge manuelle"
                      value={msgTitre}
                      onChange={(e) => setMsgTitre(e.target.value)}
                      className="w-full text-xs font-bold px-4 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                    />
                  </div>

                  {/* Destinataires */}
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Destinataires</span>
                    <div className="flex flex-wrap gap-1">
                      {["TOUS", "SMI", "OUMEJRANE", "KOUDIA", "BOU-AZZER", "OUANSIMI"].map((siteDest) => (
                        <button
                          key={siteDest}
                          type="button"
                          onClick={() => setMsgDestinataires(siteDest as any)}
                          className={`px-3 py-1.5 text-[8.5px] font-black uppercase tracking-wider rounded-lg border transition-all cursor-pointer ${
                            msgDestinataires === siteDest
                              ? "bg-slate-900 border-slate-900 text-white shadow-sm"
                              : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {siteDest === "TOUS" ? "TOUS LES SITES" : siteDest}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Importance */}
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Degr√© de Priorit√©</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: "INFO", label: "INFO", color: "border-blue-200 text-blue-600 bg-blue-50/50", active: "bg-blue-600 border-blue-600 text-white shadow-sm" },
                        { val: "URGENT", label: "URGENT", color: "border-amber-200 text-amber-600 bg-amber-50/50", active: "bg-amber-600 border-amber-600 text-white shadow-sm" },
                        { val: "CRITIQUE", label: "üö® CRITIQUE", color: "border-red-200 text-red-600 bg-red-50/50 animate-pulse", active: "bg-red-600 border-red-600 text-white shadow-sm animate-pulse" },
                      ].map((imp) => (
                        <button
                          key={imp.val}
                          type="button"
                          onClick={() => setMsgImportance(imp.val as any)}
                          className={`py-2 text-[9px] font-black uppercase tracking-wider rounded-xl border text-center transition-all cursor-pointer ${
                            msgImportance === imp.val ? imp.active : `${imp.color} hover:opacity-80`
                          }`}
                        >
                          {imp.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Contenu */}
                  <div className="space-y-1">
                    <div className="flex justify-between items-center text-[9px] font-black uppercase tracking-widest text-slate-400">
                      <label htmlFor="msg-content" className="cursor-pointer">Contenu du Message Officiel</label>
                      <span>{msgContenu.length}/1000</span>
                    </div>
                    <textarea
                      id="msg-content"
                      required
                      rows={5}
                      maxLength={1000}
                      placeholder="Saisissez les consignes imp√©ratives..."
                      value={msgContenu}
                      onChange={(e) => setMsgContenu(e.target.value)}
                      className="w-full text-xs font-medium px-4 py-3 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro leading-relaxed"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={isSendingMsg}
                    className={`w-full py-4 rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 shadow-md transition-all ${
                      isSendingMsg 
                        ? "bg-slate-300 text-slate-500 cursor-not-allowed" 
                        : "bg-[#E82127] hover:bg-red-700 text-white cursor-pointer"
                    }`}
                  >
                    {isSendingMsg ? (
                      <>
                        <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        PUBLICATION FIRESTORE...
                      </>
                    ) : (
                      <>
                        <Send className="w-3.5 h-3.5" />
                        DIFFUSER LE MESSAGE TRAC√â
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* History Sent Panel col-span-7 */}
              <div className="lg:col-span-7 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-150">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">REGISTRE DES TRANSMISSIONS</h3>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Suivi en temps r√©el des accus√©s de lecture</p>
                  </div>
                  <span className="px-3 py-1 bg-slate-50 border rounded-lg text-[9px] font-mono font-black text-slate-500">
                    {messagesOfficiels.length} MESSAGES
                  </span>
                </div>

                {messagesOfficiels.length === 0 ? (
                  <div className="text-center py-24 border border-dashed border-slate-150 rounded-[2rem] bg-slate-50/50">
                    <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-bold uppercase">Aucun message envoy√© actuellement</p>
                  </div>
                ) : (
                  <div className="space-y-4 max-h-[550px] overflow-y-auto pr-1">
                    {messagesOfficiels.map((msg) => {
                      const activeOnSite = accounts.filter(acc => acc.active === true && (msg.destinataires === 'TOUS' || acc.site === msg.destinataires));
                      const totalConcerned = activeOnSite.length;
                      const activeUids = activeOnSite.map(a => a.uid);
                      const readCount = msg.lu ? msg.lu.filter(uid => activeUids.includes(uid)).length : 0;
                      const readRate = totalConcerned > 0 ? Math.round((readCount / totalConcerned) * 100) : 0;

                      return (
                        <div key={msg.id} className="p-4 rounded-3xl border border-slate-100 hover:shadow-xs transition-all space-y-3">
                          <div className="flex items-start justify-between gap-2 text-left">
                            <div className="space-y-1">
                              <div className="flex flex-wrap items-center gap-1.5">
                                <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase font-mono tracking-wider ${
                                  msg.importance === 'CRITIQUE'
                                    ? "bg-[#E82127] text-white animate-pulse"
                                    : msg.importance === 'URGENT'
                                    ? "bg-amber-500 text-white"
                                    : "bg-blue-600 text-white"
                                }`}>
                                  {msg.importance}
                                </span>
                                <span className="px-2 py-0.5 bg-slate-100 text-slate-500 rounded text-[8px] font-black uppercase font-mono">
                                  {msg.destinataires === 'TOUS' ? 'TOUS LES SITES' : msg.destinataires}
                                </span>
                              </div>
                              <h4 className="text-[11px] font-black text-slate-800 tracking-tight uppercase">
                                {msg.titre}
                              </h4>
                            </div>
                            <span className="text-[8px] font-mono text-slate-400 font-black shrink-0">
                              {new Date(msg.dateEnvoi).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          <p className="text-[10px] text-slate-600 font-medium leading-relaxed whitespace-pre-wrap text-left">
                            {msg.contenu}
                          </p>

                          <div className="pt-3 border-t border-dashed border-slate-100 flex flex-col md:flex-row md:items-center justify-between gap-3 bg-slate-50/50 p-2.5 rounded-2xl">
                            <span className="text-[9px] text-slate-400 font-bold uppercase">
                              Auteur: <strong className="text-slate-600">{msg.auteur}</strong>
                            </span>

                            <div className="flex items-center gap-3 shrink-0">
                              <div className="w-20 bg-slate-150 h-1.5 rounded-full overflow-hidden">
                                <div 
                                  className={`h-full rounded-full ${readRate === 100 ? 'bg-emerald-500' : 'bg-hydro'}`}
                                  style={{ width: `${readRate}%` }}
                                />
                              </div>
                              <span className="text-[9px] font-black text-slate-700 font-mono tracking-wider uppercase">
                                Lu par {readCount} / {totalConcerned} agents ({readRate}%)
                              </span>
                            </div>
                          </div>

                          {/* Action Buttons: Tracking & Responses */}
                          <div className="flex gap-2 pt-1 border-t border-slate-50">
                            <button
                              type="button"
                              onClick={() => {
                                setActiveTracksMsgId(activeTracksMsgId === msg.id ? null : msg.id);
                                setActiveRepliesMsgId(null);
                              }}
                              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[8.5px] font-black uppercase rounded-xl tracking-wider border cursor-pointer transition-all ${
                                activeTracksMsgId === msg.id
                                  ? "bg-slate-900 border-slate-350 text-white shadow-xs"
                                  : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              <Eye className="w-3.5 h-3.5" />
                              Suivi des Lectures
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setActiveRepliesMsgId(activeRepliesMsgId === msg.id ? null : msg.id);
                                setActiveTracksMsgId(null);
                              }}
                              className={`flex-1 flex items-center justify-center gap-1.5 py-1.5 text-[8.5px] font-black uppercase rounded-xl tracking-wider border cursor-pointer transition-all ${
                                activeRepliesMsgId === msg.id
                                  ? "bg-slate-900 border-slate-350 text-white shadow-xs"
                                  : "bg-slate-50 border-slate-100 text-slate-600 hover:bg-slate-100"
                              }`}
                            >
                              <MessageSquare className="w-3.5 h-3.5" />
                              R√©ponses ({messagesReponses.filter(r => r.messageId === msg.id).length})
                            </button>
                          </div>

                          {/* Option C: Panel Suivi des Lectures */}
                          <AnimatePresence>
                            {activeTracksMsgId === msg.id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden border-t border-slate-100 pt-3 space-y-2.5 text-left"
                              >
                                <div className="flex justify-between items-center bg-slate-50 px-3 py-1.5 rounded-xl border border-dashed border-slate-150">
                                  <span className="text-[9px] font-black uppercase text-slate-600 tracking-wider">Statut D√©taill√© par Agent</span>
                                  <span className="text-[8.5px] font-mono font-black text-slate-500">CONCERN√âS: {totalConcerned}</span>
                                </div>
                                
                                {activeOnSite.length === 0 ? (
                                  <p className="text-[9px] font-black uppercase text-center text-slate-400 py-3">Aucun agent configur√© pour ce p√©rim√®tre</p>
                                ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
                                    {activeOnSite.map((acc) => {
                                      const lu = msg.lu?.includes(acc.uid);
                                      return (
                                        <div key={acc.uid} className="flex items-center justify-between p-2 rounded-xl bg-slate-50/50 border border-slate-100">
                                          <div className="min-w-0">
                                            <p className="text-[9px] font-black uppercase text-slate-700 truncate">{acc.name || acc.email}</p>
                                            <p className="text-[8px] font-semibold text-slate-400 uppercase tracking-tight">{acc.role} ‚Ä¢ {acc.site}</p>
                                          </div>
                                          {lu ? (
                                            <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[7.5px] font-mono font-black rounded-md shrink-0">
                                              LU ‚úì
                                            </span>
                                          ) : (
                                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 text-slate-400 text-[7.5px] font-mono font-black rounded-md shrink-0">
                                              NON LU
                                            </span>
                                          )}
                                        </div>
                                      );
                                    })}
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>

                          {/* Option A: Panel R√©ponses Re√ßues */}
                          <AnimatePresence>
                            {activeRepliesMsgId === msg.id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden border-t border-slate-100 pt-3 space-y-2 text-left"
                              >
                                <div className="flex justify-between items-center bg-slate-50 px-3 py-1.5 rounded-xl border border-dashed border-slate-150">
                                  <span className="text-[9px] font-black uppercase text-slate-600 tracking-wider">R√©ponses re√ßues des Mineurs</span>
                                  <span className="text-[8.5px] font-mono font-black text-slate-500">TOTAL: {messagesReponses.filter(r => r.messageId === msg.id).length}</span>
                                </div>

                                {messagesReponses.filter(r => r.messageId === msg.id).length === 0 ? (
                                  <div className="text-center py-6 border border-dashed border-slate-150 rounded-2xl bg-slate-50/50">
                                    <MessageSquare className="w-5 h-5 text-slate-300 mx-auto mb-1" />
                                    <p className="text-[9px] text-slate-400 font-bold uppercase">Aucune r√©ponse √©crite pour cette directive</p>
                                  </div>
                                ) : (
                                  <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                                    {messagesReponses
                                      .filter((r) => r.messageId === msg.id)
                                      .map((rep) => {
                                        const isArabic = /[\u0600-\u06FF]/.test(rep.contenu);
                                        return (
                                          <div key={rep.id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5">
                                            <div className="flex items-center justify-between text-[8px] font-black uppercase text-slate-400 font-mono">
                                              <span>{rep.userName} ‚Ä¢ {rep.userSite}</span>
                                              <span>{new Date(rep.dateReponse).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</span>
                                            </div>
                                            <p 
                                              className="text-[9.5px] text-slate-700 font-bold leading-relaxed pr-1"
                                              style={{ direction: isArabic ? "rtl" : "ltr", textAlign: isArabic ? "right" : "left" }}
                                            >
                                              {rep.contenu}
                                            </p>
                                          </div>
                                        );
                                      })}
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </AnimatePresence>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          ) : (
            // REGULAR AGENT VIEW
            <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4 text-left">
              <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-150">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-gradient-to-tr from-[#E82127] to-amber-500 text-white rounded-xl">
                    <Megaphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">MESSAGES OFFICIELS</h3>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Alertes et directives HSE de l'Administration</p>
                  </div>
                </div>
                <span className="px-3 py-1 bg-slate-50 border rounded-lg text-[9px] font-mono font-black text-slate-500">
                  {messagesOfficiels.length} RE√áUS
                </span>
              </div>

              {messagesOfficiels.length === 0 ? (
                <div className="text-center py-24 border border-dashed border-slate-150 rounded-[2rem] bg-slate-50/50">
                  <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-tight">Aucun message officiel</h4>
                  <p className="text-[10px] text-slate-500 font-medium max-w-sm mx-auto mt-1 text-center">
                    Les directives et alertes critiques adress√©es √† votre site s'afficheront en temps r√©el dans cet onglet.
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {messagesOfficiels.map((msg) => {
                    const hasRead = msg.lu?.includes(user?.id || "");
                    return (
                      <div 
                        key={msg.id} 
                        className={`p-5 rounded-[2rem] border transition-all relative overflow-hidden flex flex-col justify-between gap-4 ${
                          hasRead 
                            ? "bg-white border-slate-100" 
                            : msg.importance === 'CRITIQUE'
                            ? "bg-red-50/60 border-red-200 shadow-sm" 
                            : msg.importance === 'URGENT'
                            ? "bg-amber-50/40 border-amber-200 shadow-sm" 
                            : "bg-blue-50/20 border-blue-100 shadow-sm"
                        }`}
                      >
                        {!hasRead && (
                          <div className="absolute top-0 right-0 bg-[#E82127] text-white text-[7px] font-black uppercase px-3 py-1 rounded-bl-3xl tracking-widest animate-pulse">
                            Nouveau
                          </div>
                        )}
                        
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase font-mono tracking-wider ${
                              msg.importance === 'CRITIQUE'
                                ? "bg-[#E82127] text-white animate-pulse"
                                : msg.importance === 'URGENT'
                                ? "bg-amber-500 text-white"
                                : "bg-blue-600 text-white"
                            }`}>
                              {msg.importance}
                            </span>
                            <span className="text-[9px] font-mono text-slate-400 font-bold">
                              {new Date(msg.dateEnvoi).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>

                          <h4 className="text-xs font-black text-slate-800 uppercase tracking-tight">
                            {msg.titre}
                          </h4>

                          <p className="text-xs text-slate-600 font-medium leading-relaxed whitespace-pre-wrap">
                            {msg.contenu}
                          </p>
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-3 border-t border-dashed border-slate-100">
                          <span className="text-[9px] text-slate-400 font-bold uppercase">
                            Auteur Admin: <strong className="text-slate-600">{msg.auteur}</strong>
                          </span>

                          {!hasRead && (
                            <button
                              type="button"
                              onClick={async () => {
                                await db.markMessageAsRead(msg.id, user.id);
                                if (onSuccess) onSuccess("‚úì Lecture valid√©e");
                              }}
                              className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer flex items-center gap-1.5 transition-all shadow-xs"
                            >
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                              ACCUSER R√âCEPTION
                            </button>
                          )}
                          {hasRead && (
                            <span className="text-[9px] text-emerald-600 font-black uppercase tracking-widest font-mono flex items-center gap-1 select-none">
                              ‚úì Lu & Valid√©
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {activeTab === "CYBER" && isSuperAdmin && (
        <div className="space-y-6 text-left font-sans">
          {/* Dashboard Header Banner */}
          <div 
            className="text-slate-100 p-6 rounded-[2.5rem] border border-amber-500/40 shadow-2xl relative overflow-hidden"
            style={{
              backgroundImage: `url(${bannerExcellence})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute top-4 right-6 flex items-center gap-2">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 mr-0.5"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-mono tracking-widest text-emerald-400 font-bold uppercase">
                SHIELD SECURE CONNECTED
              </span>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-red-500 animate-pulse" />
                  <h3 className="text-sm font-mono tracking-widest text-slate-100 font-black uppercase">
                    EXCELLENCE ‚Ä¢ CYBER SHIELD
                  </h3>
                </div>
                <p className="text-[10px] text-slate-400 uppercase font-mono">
                  Console d'administration de cybers√©curit√© op√©rationnelle en temps r√©el
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className="px-3 py-1 bg-red-950/40 border border-red-900/50 rounded-lg text-[9px] font-mono text-red-500 font-bold">
                  SUPER_ADMIN ACTIVE ACCESS
                </span>
              </div>
            </div>
          </div>

          {/* Real-time stats Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Total Threats */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Menaces D√©tect√©es</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-mono font-black text-white">{totalThreats}</span>
                <span className="text-[9px] font-mono text-emerald-400 font-bold">BLOCKED ‚úì</span>
              </div>
            </div>

            {/* Last 24h Alerts */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Alertes R√©centes (24h)</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-mono font-black text-white">{threats24h.length}</span>
                {threats24h.length > 0 ? (
                  <span className="px-2 py-0.5 bg-red-950 border border-red-800 text-red-400 text-[8px] font-mono rounded animate-pulse">
                    ATTENTION ‚ö†Ô∏è
                  </span>
                ) : (
                  <span className="text-[9px] font-mono text-slate-500 font-medium">Aucune</span>
                )}
              </div>
            </div>

            {/* Critical/High Threats */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Niveau √âlev√© / Critique</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-mono font-black text-red-500">{criticalThreats}</span>
                <span className="text-[9px] font-mono text-red-500 font-bold">RISQUE S√âCURIT√â</span>
              </div>
            </div>

            {/* Most Targeted Field */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32 min-w-0">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Champ le Plus Vis√©</span>
              <div className="space-y-0.5">
                <p className="text-xs font-mono font-black text-amber-500 truncate">{mostTargetedField}</p>
                <p className="text-[8px] font-mono text-slate-500 uppercase">{maxFieldCount} tentatives bloqu√©es</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Threat Logger Panel (col-span-8) */}
            <div className="lg:col-span-8 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-dashed">
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">LOG DES TENTATIVES DE PIRATAGE</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Trac√© immuable des requ√™tes de menaces intercept√©es</p>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2">
                  <select 
                    value={threatFilterSeverity} 
                    onChange={(e) => setThreatFilterSeverity(e.target.value)}
                    className="bg-slate-50 border px-2.5 py-1.5 rounded-lg text-[9px] font-bold text-slate-700"
                  >
                    <option value="TOUS">GRAVIT√â (TOUS)</option>
                    <option value="CRITICAL">CRITIQUE</option>
                    <option value="HIGH">√âLEV√â</option>
                    <option value="MEDIUM">MOYEN</option>
                    <option value="LOW">BAS</option>
                  </select>
                </div>
              </div>

              {filteredThreats.length === 0 ? (
                <div className="text-center py-24 border border-dashed rounded-[2rem] bg-slate-50/50">
                  <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                  <p className="text-xs font-black uppercase text-slate-500">Aucun incident de s√©curit√© enregistr√©</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-500">
                    <thead>
                      <tr className="border-b uppercase text-[9px] font-black tracking-widest text-slate-400">
                        <th className="py-2.5">Date / Heure</th>
                        <th>Type / Champ</th>
                        <th>Utilisateur</th>
                        <th>Gravit√©</th>
                        <th>Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y font-mono">
                      {filteredThreats.map((threat) => {
                        const date = threat.timestamp?.toDate ? threat.timestamp.toDate() : new Date(threat.timestamp);
                        return (
                          <tr key={threat.id} className="hover:bg-slate-50/50 text-[11px]">
                            <td className="py-3 font-mono font-semibold">
                              {date.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })}
                            </td>
                            <td>
                              <div>
                                <span className="font-mono font-bold text-red-650 uppercase bg-red-50 px-1.5 py-0.5 rounded text-[9px] border border-red-200">
                                  {threat.threatType}
                                </span>
                                <p className="text-[9px] text-slate-400 font-mono mt-0.5 font-bold">{threat.field}</p>
                              </div>
                            </td>
                            <td>
                              <div>
                                <p className="font-semibold text-slate-750 truncate max-w-[120px]">{threat.userEmail}</p>
                                <p className="text-[8px] uppercase font-bold text-slate-400">{threat.userSite}</p>
                              </div>
                            </td>
                            <td>
                              <span className={`px-2 py-0.5 rounded font-mono font-black text-[8px] uppercase ${
                                threat.severity === "CRITICAL"
                                  ? "bg-red-600 text-white animate-pulse"
                                  : threat.severity === "HIGH"
                                  ? "bg-red-100 border border-red-205 text-red-850"
                                  : "bg-amber-100 border border-amber-205 text-amber-855"
                              }`}>
                                {threat.severity}
                              </span>
                            </td>
                            <td>
                              <button
                                type="button"
                                onClick={() => setSelectedThreatDetails(threat)}
                                className="px-2.5 py-1 text-white bg-slate-900 hover:bg-black rounded-lg text-[9px] font-bold uppercase tracking-wider text-center cursor-pointer"
                              >
                                Analyser
                              </button>
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Ban list & Controls Panel (col-span-4) */}
            <div className="lg:col-span-4 space-y-6">
              {/* Ban Form */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center gap-2 pb-2 border-b border-dashed">
                  <Lock className="w-4 h-4 text-red-600" />
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">PROSCRIRE UN UTILISATEUR</h4>
                </div>

                <form onSubmit={handleBanUser} className="space-y-4 text-xs font-semibold">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Email Cible</label>
                    <input 
                      type="email" 
                      required
                      placeholder="Ex: hacker@cyber.com"
                      value={banEmail}
                      onChange={(e) => setBanEmail(e.target.value)}
                      className="w-full px-3 py-2.5 bg-slate-50 border rounded-xl"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase tracking-widest text-slate-400">Motif d'Exclusion</label>
                    <textarea 
                      required
                      rows={2}
                      placeholder="Ex: Tentatives de script XSS r√©p√©t√©s..."
                      value={banReason}
                      onChange={(e) => setBanReason(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest rounded-xl text-[9px] cursor-pointer"
                  >
                    Bannir et Forcer D√©connexion
                  </button>
                </form>
              </div>

              {/* Banned Users list */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">LISTE DES BANNIS</h4>
                
                {bannedList.length === 0 ? (
                  <p className="text-[10px] text-slate-400 text-center py-6 block uppercase font-bold">Aucun utilisateur banni</p>
                ) : (
                  <div className="divide-y max-h-60 overflow-y-auto pr-1">
                    {bannedList.map((bu) => (
                      <div key={bu.id} className="py-3 flex flex-col gap-1.5 text-left text-[11px]">
                        <div className="flex items-center justify-between">
                          <span className="font-mono font-bold text-red-650 break-all pr-2">{bu.email}</span>
                          <button
                            type="button"
                            onClick={() => handleUnbanUser(bu.email)}
                            className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 rounded text-[9px] font-bold cursor-pointer"
                          >
                            R√©habiliter
                          </button>
                        </div>
                        <p className="text-slate-400 leading-relaxed text-[10px]">Raison: <strong className="text-slate-600">{bu.reason}</strong></p>
                        <span className="text-[8px] font-mono text-slate-400 uppercase font-black">Exclu par: {bu.bannedBy}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Audit Logs section (Module 4 & 5) */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
            <div className="flex flex-col md:flex-row md:items-center justify-between pb-3 border-b gap-2">
              <div>
                <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">LOG DE CONNEXIONS & AUDIT EVENT ENRICHI</h4>
                <p className="text-[9px] font-bold text-slate-400 uppercase">Enregistrements d√©taill√©s des traces d'audit g√©ographiques et de profils mat√©riels</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-500 font-mono">
                <thead>
                  <tr className="border-b uppercase text-[9px] font-black tracking-widest text-slate-400">
                    <th className="py-2.5">Date / Heure</th>
                    <th>Action / √âv√©nement</th>
                    <th>Email</th>
                    <th>Fuseau Horaire / Langue</th>
                    <th>Syst√®me / R√©solution</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-mono text-[10px]">
                  {auditLogs.slice(0, 15).map((log) => {
                    const date = log.timestamp?.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
                    const isNewDevice = log.deviceInfo?.includes("NOUVEAU DEVICE") || log.deviceInfo?.screenResolution && log.action === "CONNEXION" && !localStorage.getItem("device_" + log.id);
                    const suspiciousFlag = log.sessionInfo?.suspiciousDetails || log.suspiciousFlag;
                    return (
                      <tr key={log.id} className={`hover:bg-slate-50/50 ${suspiciousFlag ? 'bg-red-50/50' : ''}`}>
                        <td className="py-2.5 text-slate-700">
                          {date.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                        </td>
                        <td>
                          <div>
                            <span className="font-bold text-slate-800 uppercase">{log.action || "CONNEXION"}</span>
                            {isNewDevice && (
                              <span className="ml-2 px-1.5 py-0.5 bg-red-105 bg-red-100 text-red-700 rounded text-[8px] font-sans font-black animate-pulse">
                                NOUVEAU DEVICE üî¥
                              </span>
                            )}
                            {suspiciousFlag && (
                              <span className="ml-2 px-1.5 py-0.5 bg-red-600 text-white rounded text-[8px] font-sans font-black">
                                üö® SUSPECT: {suspiciousFlag}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="text-slate-650 font-semibold">{log.email}</td>
                        <td>
                          <div className="text-[9px]">
                            <p>{log.deviceInfo?.timezone || "UTC"}</p>
                            <p className="text-slate-400">{log.deviceInfo?.language || "fr-FR"}</p>
                          </div>
                        </td>
                        <td>
                          <div className="text-[9px]">
                            <p className="text-slate-650 truncate max-w-xs">{log.deviceInfo?.platform || log.deviceInfo || "WebBrowser"}</p>
                            <p className="text-slate-400">{log.deviceInfo?.screenResolution || "Inconnue"}</p>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="text-[8px] text-slate-400 font-mono mt-2 uppercase">* Seuls les 15 derniers √©v√©nements d'audit sont affich√©s pour de meilleures performances</p>
            </div>
          </div>

          {/* Incident details Modal */}
          {selectedThreatDetails && (
            <div className="fixed inset-0 z-[9999] bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
              <div className="bg-slate-950 text-slate-100 border border-slate-800 w-full max-w-2xl rounded-3xl overflow-hidden shadow-2xl flex flex-col font-mono max-h-[90vh]">
                <div className="bg-slate-900 px-6 py-4 flex items-center justify-between border-b border-slate-850">
                  <div className="flex items-center gap-2">
                    <Shield className="w-5 h-5 text-red-500 animate-pulse" />
                    <span className="text-[11px] font-black tracking-widest text-[#E82127] uppercase">ANALYSE COMPLET DE L'INCIDENT</span>
                  </div>
                  <button 
                    onClick={() => setSelectedThreatDetails(null)}
                    className="p-1 px-3 bg-red-950 hover:bg-red-900 border border-red-850 rounded text-red-400 text-xs font-black transition-all cursor-pointer"
                  >
                    √ó FERMER
                  </button>
                </div>
                
                <div className="p-6 overflow-y-auto space-y-4 text-left text-xs leading-relaxed">
                  <div className="grid grid-cols-2 gap-4 border-b border-slate-900 pb-4">
                    <div>
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider">Identifiant Menace</p>
                      <p className="text-slate-100 font-black">{selectedThreatDetails.id}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider">Gravit√© de la menace</p>
                      <span className="px-2 py-0.5 bg-red-650 text-white text-[9px] font-black rounded uppercase">
                        {selectedThreatDetails.severity}
                      </span>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-b border-slate-900 pb-4">
                    <div>
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider">Emetteur UID</p>
                      <p className="text-slate-350">{selectedThreatDetails.userId}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider">Site de l'utilisateur</p>
                      <p className="text-slate-350 uppercase">{selectedThreatDetails.userSite}</p>
                    </div>
                  </div>

                  <div className="border-b border-slate-900 pb-4 space-y-1">
                    <p className="text-slate-400 text-[9px] uppercase tracking-wider">Charge Utile Brute Intercept√©e (RAW)</p>
                    <div className="bg-red-950/20 text-red-400 p-3 rounded-xl border border-red-950 font-mono text-[10px] break-all max-h-40 overflow-y-auto">
                      {selectedThreatDetails.rawValue}
                    </div>
                  </div>

                  <div className="border-b border-slate-900 pb-4 space-y-1">
                    <p className="text-slate-400 text-[9px] uppercase tracking-wider">Version Assainie S√©curis√©e (SANITIZED)</p>
                    <div className="bg-slate-900 text-slate-300 p-3 rounded-xl border border-slate-850 font-mono text-[10px] break-all">
                      {selectedThreatDetails.sanitizedValue || "[VIDE]"}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-slate-400 text-[9px] uppercase tracking-wider">D√©tails Syst√®me Appareil (USER AGENT)</p>
                    <p className="text-slate-400 text-[10px] bg-slate-900 p-2.5 rounded-xl border border-slate-850 truncate" title={selectedThreatDetails.deviceInfo}>
                      {selectedThreatDetails.deviceInfo}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-900 border-t border-slate-850 flex items-center justify-between text-[10px]">
                  <span className="text-slate-500">BLOCKED STATUS: TRUE</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBanEmail(selectedThreatDetails.userEmail);
                        setBanReason(`Suite √† tentative de piratage ${selectedThreatDetails.threatType}`);
                        setSelectedThreatDetails(null);
                      }}
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-black rounded-xl transition-all cursor-pointer"
                    >
                      Bannir Direct
                    </button>
                    <button
                      type="button"
                      onClick={() => setSelectedThreatDetails(null)}
                      className="px-4 py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 rounded-xl transition-all cursor-pointer"
                    >
                      Fermer
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {activeTab === "IA_ANALYSE" && isSuperAdmin && (
        <div className="space-y-6 text-left font-sans">
          
          {/* Main AI Banner with white background */}
          <div 
            className="text-slate-900 p-8 rounded-[2.5rem] border border-amber-500/40 shadow-xl relative overflow-hidden"
            style={{
              backgroundImage: `url(${bannerExcellence})`,
              backgroundSize: "cover",
              backgroundPosition: "center",
            }}
          >
            <div className="absolute top-4 right-6 flex items-center gap-2">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75 mr-0.5"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span className="text-[10px] font-mono tracking-widest text-emerald-600 font-bold uppercase">
                COGNITIVE HSE CORE ONLINE
              </span>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <BrainCircuit className="w-6 h-6 text-indigo-650 animate-pulse" />
                  <h3 className="text-base font-black tracking-widest uppercase text-slate-900 leading-tight">
                    AGENT IA DE SUPERVISION INTERNE & AUDIT GLOBAL
                  </h3>
                </div>
                <p className="text-[11px] text-slate-500 uppercase tracking-wide max-w-2xl leading-relaxed">
                  ANALYSEUR COMPORTEMENTAL, DIAGNOSTIC HSE MULTI-CHANTIER ET CONSOLE DE TRACE EN TEMPS R√âEL DE L'EXPERT SENIOR CERTIFI√â ¬´ MEILLEUR HSE DU MONDE ¬ª
                </p>
              </div>
              <div className="bg-indigo-50/70 border border-indigo-100 p-3 rounded-2xl text-center shrink-0">
                <p className="text-[9px] font-mono text-indigo-600 font-black uppercase">CERTIFICATE</p>
                <p className="text-xs font-black text-indigo-950">MEILLEUR HSE DU MONDE</p>
              </div>
            </div>
          </div>

          {/* Quick Diagnostics Panel (KPI Dashboard for rapid reading) */}
          {(() => {
            const totalActiveMinutes = accounts.reduce((acc, current) => {
              const timingKey = "excellence_active_sec_" + current.uid;
              const parsedSec = Number(localStorage.getItem(timingKey) || "0");
              const safeSec = isNaN(parsedSec) ? 0 : parsedSec;
              const safeDbMin = isNaN(current.activeMinutes) ? 0 : (current.activeMinutes || 0);
              return acc + Math.max(safeDbMin, Math.floor(safeSec / 60));
            }, 0);

            const totalTracedActions = auditLogs.length;
            const totalThreatsDetected = securityThreats.length;

            return (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Metric 1 */}
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-3 transition-all hover:border-slate-200">
                  <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600 shrink-0">
                    <Activity className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Chantiers Actifs</p>
                    <p className="text-sm font-black text-slate-800 leading-none">5 CHANTIERS</p>
                    <p className="text-[9px] text-slate-400 uppercase">SMI, Bou-Azzer & Plus</p>
                  </div>
                </div>

                {/* Metric 2 */}
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-3 transition-all hover:border-slate-200">
                  <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Vigilance Cumul√©e</p>
                    <p className="text-sm font-black text-slate-800 leading-none font-mono">
                      {totalActiveMinutes} MINS
                    </p>
                    <p className="text-[9px] text-slate-400 uppercase">Dur√©e de connexion g√©n√©rale</p>
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-3 transition-all hover:border-slate-200">
                  <div className="p-2.5 bg-cyan-50 rounded-xl text-cyan-600 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Traces Enregistr√©es</p>
                    <p className="text-sm font-black text-slate-800 leading-none font-mono">
                      {totalTracedActions} ACTIONS
                    </p>
                    <p className="text-[9px] text-slate-400 uppercase">Historique d'audit des chefs</p>
                  </div>
                </div>

                {/* Metric 4 */}
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-3 transition-all hover:border-slate-200">
                  <div className="p-2.5 bg-rose-50 rounded-xl text-rose-600 shrink-0">
                    <ShieldAlert className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Menaces Bloqu√©es</p>
                    <p className="text-sm font-black text-rose-650 leading-none font-mono">
                      {totalThreatsDetected} ALERTE{totalThreatsDetected > 1 ? "S" : ""}
                    </p>
                    <p className="text-[9px] text-slate-400 uppercase font-bold text-rose-600">FILTRAGE IA ACTIF</p>
                  </div>
                </div>
              </div>
            );
          })()}

          {/* Grid: 1. Leaderboard & Stats, 2. Dynamic Draft Sla/Typing */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Section Left: Report and Leaderboard */}
            <div className="lg:col-span-8 space-y-6">
              
              {/* 1. REPORT OF TECHNICAL CHANGES (RAPPORT DES SUGGESTIONS DE MODIFICATIONS) */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="border-b border-dashed pb-3">
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-cyan-600 animate-spin-slow" />
                    RAPPORT DES SUGGESTIONS DE MODIFICATIONS (AUDIT HSE IA SENIOR)
                  </h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">
                    Propositions d'actions imm√©diates par l'Expert HSE Senior d‚ÄôEXCELLENCE (Focalis√© sur la lecture rapide)
                  </p>
                </div>

                {/* Sub-grid of sites */}
                <div className="space-y-4">
                  {["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"].map((siteName) => {
                    const siteAnomalies = db.getAnomalies().filter(a => a.site === siteName);
                    const siteSensibilisations = db.getSensibilisations().filter(s => s.site === siteName);
                    const critCount = siteAnomalies.filter(a => a.criticite === "CRITIQUE" || a.criticite === "Haute").length;

                    return (
                      <div key={siteName} className="p-5 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-slate-200 transition-all space-y-3">
                        <div className="flex items-center justify-between border-b pb-2 border-slate-200/60">
                          <span className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#1A365D]"></span>
                            CHANTIER : {siteName}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[8px] font-bold text-slate-600 uppercase">
                              {siteAnomalies.length} Anomalies
                            </span>
                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[8px] font-bold text-slate-600 uppercase">
                              {siteSensibilisations.length} Sensibilisations
                            </span>
                            {critCount > 0 && (
                              <span className="px-2 py-0.5 bg-red-100 border border-red-200 rounded text-[8px] font-black text-red-650 uppercase animate-pulse">
                                {critCount} Critiques ‚ö†Ô∏è
                              </span>
                            )}
                          </div>
                        </div>

                        {/* Suggestions from senior expert - Super legible bold structure */}
                        <div className="text-xs space-y-2 text-slate-600">
                          <p className="font-bold text-slate-850 uppercase text-[9px] tracking-wider text-indigo-950 flex items-center gap-1">
                            <span>üöÄ ACTIONS CONCR√àTES SUGG√âR√âES :</span>
                          </p>
                          <ul className="space-y-1.5 pl-1">
                            <li className="flex items-start gap-1.5">
                              <span className="text-indigo-600 font-bold">‚óè</span>
                              <span>
                                {siteAnomalies.length > 0 
                                  ? <>Priorit√© de fermeture imp√©rative sur les <strong>{siteAnomalies.length} anomalies actives</strong>. Concentrer les ressources sur les <strong>zones de fond</strong>.</>
                                  : <><strong>Z√©ro √©cart critique actif</strong>. Continuer le programme de surveillance autonome.</>
                                }
                              </span>
                            </li>
                            <li className="flex items-start gap-1.5">
                              <span className="text-indigo-600 font-bold">‚óè</span>
                              <span>
                                {siteName === "SMI" || siteName === "BOU-AZZER" 
                                  ? <><strong>Risques d'√©boulement</strong> : Ex√©cuter syst√©matiquement un <strong>contr√¥le de purge g√©or√©f√©renc√©</strong> sous la supervision du <strong>Boutefeu d'EXCELLENCE</strong>.</>
                                  : <><strong>Risques m√©caniques</strong> : V√©rifier minutieusement l'√©tat des <strong>EPI</strong> et le pointage d'habilitation horaire.</>
                                }
                              </span>
                            </li>
                          </ul>

                          {/* Authentic Moroccan Arabic Darija translation block */}
                          <div className="bg-indigo-950/[0.03] p-4 rounded-xl border border-indigo-950/10 space-y-2 text-right" dir="rtl">
                            <h5 className="text-[10px] font-black text-indigo-900 uppercase tracking-wider text-right font-sans">
                              ‚ö†Ô∏è ÿ™ÿ≠ÿ∞Ÿäÿ± Ÿàÿ•ÿ±ÿ¥ÿßÿØ ÿßŸÑÿ≥ŸÑÿßŸÖÿ© ÿßŸÑÿπŸÖŸÑŸäÿßÿ™Ÿäÿ© ÿ®ÿßŸÑÿØÿ±Ÿäÿ¨ÿ© (ŸÑŸáÿ¨ÿ© ÿßŸÑŸÖŸÜÿßÿ¨ŸÖ ŸÅEXCELLENCE) :
                            </h5>
                            
                            <div className="space-y-1.5 text-slate-700 text-xs font-sans">
                              <p><strong className="text-indigo-950">1. ÿßŸÑÿ±Ÿàÿ≠ ÿØ ÿßŸÑÿ≥ŸäŸÉŸàÿ±Ÿäÿ™Ÿä (R-ROU7 D S-SEKURIT√â) :</strong> ÿßŸÑÿµÿ≠Ÿëÿ© ŸàÿßŸÑÿ≥ŸÑÿßŸÖÿ© ŸáŸä ÿßŸÑŸÑŸàŸÑŸâ ŸÅÿÆÿØŸÖÿ™ŸÜÿß ÿßŸÑŸäŸàŸÖŸäÿ© ŸÅEXCELLENCE.</p>
                              <p><strong className="text-indigo-950">2. ÿßŸÑÿÆÿ∑ÿ± (L-KHATAR) :</strong> ÿ™ÿ≥ÿßŸÇÿ∑ ÿßŸÑÿ£ÿ≠ÿ¨ÿßÿ± ŸÉŸäŸáÿØÿØ ÿ≠Ÿäÿßÿ© ÿßŸÑÿÆÿØÿßŸÖÿ© ŸÅÿßŸÑŸÖŸÜÿßÿ¨ŸÖ ŸàŸÑÿßÿ≤ŸÖ ŸÜÿ±ÿØŸà ŸÑŸäŸá ÿßŸÑÿ®ÿßŸÑ ŸÖÿ≤ŸäÿßŸÜ.</p>
                              <p><strong className="text-indigo-950">3. ÿßŸÑŸàŸÇÿßŸäÿ© (L-WI7TAYA) :</strong> ŸÑÿßÿ≤ŸÖ ÿ™ÿ±ŸÉŸäÿ® Sout√®nement ÿµÿ≠Ÿäÿ≠ ŸàŸÖÿ±ÿßŸÇÿ®ÿ© ŸÖÿ≥ÿ™ŸÖÿ±ÿ© ÿØŸäÿßŸÑ ÿßŸÑÿ®ŸÑÿßÿµÿ© ŸÇÿ®ŸÑ ŸÖÿß ŸäÿØÿÆŸÑ ÿ≠ÿ™Ÿâ Ÿàÿßÿ≠ÿØ ŸÑŸÑÿπŸÖŸÑ.</p>
                              <p><strong className="text-indigo-950">4. ŸäŸÑÿß ŸÉÿßŸÜ ÿßŸÑÿÆÿ∑ÿ± (ILA KAN L-KHATAR) :</strong> ÿ≠ÿ®ÿ≥ ÿßŸÑÿÆÿØŸÖÿ© ŸÅÿßŸÑÿ®ŸÑÿßÿµÿ©ÿå ÿÆÿ±Ÿëÿ¨ ÿßŸÑÿÆÿØÿßŸÖÿ© ŸÑŸÑÿ®ÿ±Ÿëÿßÿå ŸàÿπŸÑŸÖ ÿßŸÑÿ®Ÿàÿ™ÿ®ÿßŸÅ Ÿàÿ•ÿØÿßÿ±ÿ© ÿßŸÑÿ≥ŸÑÿßŸÖÿ© ŸÅÿßŸÑÿ≠ŸäŸÜ.</p>
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 2. LEADERBOARD OF CHEFS & CONTRIBUTORS */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                
                {/* Header with integrated filter tabs */}
                <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between border-b border-dashed pb-4">
                  <div>
                    <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                      <Trophy className="w-4 h-4 text-amber-500" />
                      CLASSEMENT D'ENGAGEMENT S√âCURIT√â (HEURES & CONTRIBUTIONS)
                    </h4>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">
                      Classement des profils d'EXCELLENCE les plus actifs dans la culture de s√©curit√©
                    </p>
                  </div>

                  {/* Period Filter for interactive tracking */}
                  <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-2xl self-start sm:self-auto border border-slate-200">
                    <button
                      type="button"
                      onClick={() => setLeaderboardMonthFilter("TOUS")}
                      className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                        leaderboardMonthFilter === "TOUS"
                          ? "bg-[#1A365D] text-white shadow"
                          : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      Historique Global
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeaderboardMonthFilter("CE_MOIS")}
                      className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                        leaderboardMonthFilter === "CE_MOIS"
                          ? "bg-[#1A365D] text-white shadow"
                          : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      Juin 2026 (Ce mois)
                    </button>
                    <button
                      type="button"
                      onClick={() => setLeaderboardMonthFilter("MOIS_DERNIER")}
                      className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                        leaderboardMonthFilter === "MOIS_DERNIER"
                          ? "bg-[#1A365D] text-white shadow"
                          : "text-slate-500 hover:text-slate-900 hover:bg-slate-50"
                      }`}
                    >
                      Mai 2026 (Mois d'avant)
                    </button>
                  </div>
                </div>

                {/* Score system explanation banner - Clear bar√®me for the user */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 bg-indigo-50/40 p-3 rounded-2xl text-[9px] text-[#1D4ED8]">
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]"></span>
                    <span><strong>1 Action HSE enregistr√©e</strong> = +30 Points</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]"></span>
                    <span><strong>1 Minute de vigilance active</strong> = +5 Points</span>
                  </div>
                  <div className="flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#1D4ED8]"></span>
                    <span><strong>Bonus Z√©ro Menace Cyber</strong> = +50 Points d'honneur</span>
                  </div>
                </div>

                <div className="overflow-x-auto text-xs text-slate-650">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b uppercase text-[9px] font-black text-slate-400 tracking-widest">
                        <th className="py-2.5">Rang</th>
                        <th>Nom d'Utilisateur</th>
                        <th>Email / Profil</th>
                        <th>Chantier</th>
                        <th>Minutes Pass√©es</th>
                        <th>Actions HSE</th>
                        <th>Score d'Honneur (Auteur)</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y text-xs font-sans">
                      {accounts
                        .filter((acc) => isUserAdmin || (acc.site || "SMI") === (user?.site || "SMI"))
                        .map((acc) => {
                          const timingKey = "excellence_active_sec_" + acc.uid;
                          const parsedSec = Number(localStorage.getItem(timingKey) || "0");
                          const safeSec = isNaN(parsedSec) ? 0 : parsedSec;
                          const dbMin = isNaN(acc.activeMinutes) ? 0 : (acc.activeMinutes || 0);
                          const totalMin = Math.max(dbMin, Math.floor(safeSec / 60));

                          const userLogs = auditLogs.filter(log => 
                            log.userId === acc.uid || 
                            log.email?.toLowerCase().trim() === acc.email?.toLowerCase().trim()
                          );

                          // Filter based on selected month filter
                          const filteredLogsForScore = userLogs.filter(log => {
                            if (leaderboardMonthFilter === "TOUS") return true;
                            const date = log.timestamp?.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
                            const isJune = date.getFullYear() === 2026 && date.getMonth() === 5;
                            const isMay = date.getFullYear() === 2026 && date.getMonth() === 4;
                            if (leaderboardMonthFilter === "CE_MOIS") return isJune;
                            if (leaderboardMonthFilter === "MOIS_DERNIER") return isMay;
                            return true;
                          });

                          const displayMin = leaderboardMonthFilter === "MOIS_DERNIER" ? 0 : totalMin;
                          const hasCyberThreat = securityThreats.some(t => 
                            t.userId === acc.uid || 
                            t.userEmail?.toLowerCase().trim() === acc.email?.toLowerCase().trim()
                          );

                          // HIGHLY RECOGNIZED ACCURATE & FAIR gamification formula
                          const pointsFromActions = filteredLogsForScore.length * 30;
                          const pointsFromMinutes = displayMin * 5;
                          const pointsCyberBonus = (!hasCyberThreat && (filteredLogsForScore.length > 0 || displayMin > 0)) ? 50 : 0;
                          const score = pointsFromActions + pointsFromMinutes + pointsCyberBonus;

                          return { 
                            ...acc, 
                            stats: { 
                              minutes: displayMin, 
                              actions: filteredLogsForScore.length, 
                              score,
                              hasCyberThreat,
                              pointsFromActions, 
                              pointsFromMinutes, 
                              pointsCyberBonus
                            } 
                          };
                        })
                        .sort((a, b) => b.stats.score - a.stats.score)
                        .map((acc, idx) => {
                          const medal = idx === 0 ? "üëë" : idx === 1 ? "ü•à" : idx === 2 ? "ü•â" : "üë§";
                          const isBest = idx === 0;
                          const isSelected = selectedLeaderboardUser === acc.uid;

                          return (
                            <tr 
                              key={acc.uid} 
                              onClick={() => setSelectedLeaderboardUser(isSelected ? null : acc.uid)}
                              className={`cursor-pointer transition-all border-l-4 ${
                                isSelected 
                                  ? "bg-indigo-50 border-l-indigo-600 font-semibold" 
                                  : isBest 
                                    ? "bg-amber-50/30 hover:bg-amber-50/50 border-l-amber-500 font-medium" 
                                    : "hover:bg-slate-50/80 border-l-transparent"
                              }`}
                            >
                              <td className="py-3 font-mono font-black text-center">{medal} {idx + 1}</td>
                              <td className="text-slate-900 font-bold max-w-xs truncate">{acc.name || "Collaborateur"}</td>
                              <td className="font-mono text-[10px] text-slate-500">{acc.email || "‚Äî"}</td>
                              <td>
                                <span className="px-2 py-0.5 bg-slate-100 rounded text-[9px] font-bold uppercase text-slate-600 font-sans">
                                  {acc.site || "SMI"}
                                </span>
                              </td>
                              <td className="font-mono font-black text-slate-700">{acc.stats.minutes} min</td>
                              <td className="font-mono font-bold text-indigo-650">{acc.stats.actions} actions</td>
                              <td>
                                <div className="flex items-center gap-1.5 font-sans">
                                  <span className="font-mono font-black text-emerald-600">{acc.stats.score} pts</span>
                                  {isBest && (
                                    <span className="px-1.5 py-0.5 bg-amber-500 text-white rounded text-[8px] font-black uppercase tracking-wider animate-pulse font-sans">
                                      MEILLEUR HSE üèÖ
                                    </span>
                                  )}
                                  {isSelected && (
                                    <span className="px-1.5 py-0.5 bg-indigo-600 text-white rounded text-[8px] font-black uppercase tracking-wider font-sans">
                                      √âVALU√â üîé
                                    </span>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                    </tbody>
                  </table>
                </div>

                {/* Clicked user activity summary breakdown */}
                {(() => {
                  if (!selectedLeaderboardUser) return null;
                  const selectedUserAcc = accounts.find(a => a.uid === selectedLeaderboardUser);
                  if (!selectedUserAcc) return null;

                  const timingKey = "excellence_active_sec_" + selectedUserAcc.uid;
                  const parsedSec = Number(localStorage.getItem(timingKey) || "0");
                  const safeSec = isNaN(parsedSec) ? 0 : parsedSec;
                  const dbMin = isNaN(selectedUserAcc.activeMinutes) ? 0 : (selectedUserAcc.activeMinutes || 0);
                  const totalMin = Math.max(dbMin, Math.floor(safeSec / 60));

                  const userLogs = auditLogs.filter(log => 
                    log.userId === selectedUserAcc.uid || 
                    log.email?.toLowerCase().trim() === selectedUserAcc.email?.toLowerCase().trim()
                  );

                  // Filter logs of clicked user for the chosen month filter
                  const filteredLogsForDetails = userLogs.filter(log => {
                    if (leaderboardMonthFilter === "TOUS") return true;
                    const date = log.timestamp?.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
                    const isJune = date.getFullYear() === 2026 && date.getMonth() === 5;
                    const isMay = date.getFullYear() === 2026 && date.getMonth() === 4;
                    if (leaderboardMonthFilter === "CE_MOIS") return isJune;
                    if (leaderboardMonthFilter === "MOIS_DERNIER") return isMay;
                    return true;
                  });

                  const displayMin = leaderboardMonthFilter === "MOIS_DERNIER" ? 0 : totalMin;
                  const hasCyberThreat = securityThreats.some(t => 
                    t.userId === selectedUserAcc.uid || 
                    t.userEmail?.toLowerCase().trim() === selectedUserAcc.email?.toLowerCase().trim()
                  );

                  // Breakdowns
                  const ptsActions = filteredLogsForDetails.length * 30;
                  const ptsMinutes = displayMin * 5;
                  const ptsCyber = (!hasCyberThreat && (filteredLogsForDetails.length > 0 || displayMin > 0)) ? 50 : 0;
                  const calculatedScoreForPeriod = ptsActions + ptsMinutes + ptsCyber;

                  return (
                    <motion.div 
                      initial={{ opacity: 0, y: 10 }} 
                      animate={{ opacity: 1, y: 0 }} 
                      className="mt-4 bg-slate-50 border border-slate-200/60 rounded-[2rem] p-6 space-y-4 text-left font-sans"
                    >
                      {/* Summary Header */}
                      <div className="flex items-center justify-between border-b border-slate-200/60 pb-3">
                        <div className="flex items-center gap-2.5">
                          <div className="p-2 bg-[#1A365D] text-white rounded-xl">
                            <User className="w-4 h-4" />
                          </div>
                          <div>
                            <h5 className="text-xs font-black text-slate-800 uppercase tracking-widest">
                              R√âSUM√â INTERNE : {selectedUserAcc.name || "Collaborateur"}
                            </h5>
                            <p className="text-[9px] font-bold text-slate-400 uppercase">
                              Email: {selectedUserAcc.email} | Chantier : {selectedUserAcc.site || "SMI"}
                            </p>
                          </div>
                        </div>

                        {/* Close button */}
                        <button 
                          type="button"
                          onClick={() => setSelectedLeaderboardUser(null)}
                          className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-[9px] font-black text-slate-500 hover:text-slate-900 transition-all flex items-center gap-1 cursor-pointer"
                        >
                          ‚úï FERMER
                        </button>
                      </div>

                      {/* Detail blocks */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Points Gagn√©s ({leaderboardMonthFilter === "TOUS" ? "Global" : leaderboardMonthFilter === "CE_MOIS" ? "Juin 2026" : "Mai 2026"})</p>
                          <p className="text-emerald-600 text-lg font-black font-mono leading-none">{calculatedScoreForPeriod} PTS</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Assiduit√© en ligne</p>
                          <p className="text-slate-800 text-sm font-black font-mono leading-none">{displayMin} MIN</p>
                          <p className="text-[8px] text-slate-400 uppercase">({ptsMinutes} pts accumul√©s)</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Actions Recens√©es</p>
                          <p className="text-slate-800 text-sm font-black font-mono leading-none">{filteredLogsForDetails.length} ACTIONS</p>
                          <p className="text-[8px] text-slate-400 uppercase">({ptsActions} pts accumul√©s)</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Statut Cybers√©curit√©</p>
                          {hasCyberThreat ? (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-rose-50 border border-rose-100 rounded-lg text-[8px] font-black text-rose-600 uppercase">
                              ‚ö†Ô∏è ALERTE ACTIVE
                            </span>
                          ) : (
                            <div>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 bg-emerald-50 border border-emerald-100 rounded-lg text-[8px] font-black text-emerald-600 uppercase">
                                ‚úì S√âCURIS√â
                              </span>
                              <p className="text-[8px] text-emerald-500 font-bold uppercase mt-0.5">Bonus +50 pts actif</p>
                            </div>
                          )}
                        </div>
                      </div>

                      {/* Timeline of Logs */}
                      <div className="space-y-2">
                        <p className="text-[9px] font-black text-indigo-950 uppercase tracking-wider flex items-center gap-1">
                          <Activity className="w-3.5 h-3.5 text-indigo-650" />
                          HISTORIQUE COMPORTEMENTAL DE LA P√âRIODE ({filteredLogsForDetails.length}) :
                        </p>

                        {filteredLogsForDetails.length === 0 ? (
                          <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center text-[10px] text-slate-400 uppercase font-black">
                            Aucune trace enregistr√©e pour ce collaborateur sur la p√©riode s√©lectionn√©e.
                          </div>
                        ) : (
                          <div className="max-h-40 overflow-y-auto space-y-2 pr-1 scrollbar-none">
                            {filteredLogsForDetails.map((log, lIdx) => {
                              const date = log.timestamp?.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
                              const formattedDate = date.toLocaleString("fr-FR", {
                                day: "2-digit",
                                month: "2-digit",
                                year: "numeric",
                                hour: "2-digit",
                                minute: "2-digit"
                              });

                              return (
                                <div key={log.id || lIdx} className="bg-white p-3 rounded-xl border border-slate-100 flex items-start justify-between gap-3 text-[10px] hover:border-slate-200 transition-colors">
                                  <div className="space-y-0.5 text-left">
                                    <p className="text-slate-800 font-bold uppercase tracking-tight">
                                      {log.action || "Action HSE"}
                                    </p>
                                    <p className="text-[9px] text-slate-500 font-medium">
                                      {log.details || "‚Äî"}
                                    </p>
                                    {log.userAgent && (
                                      <p className="text-[7.5px] text-slate-400 font-mono truncate max-w-sm sm:max-w-md">
                                        Explorateur: {log.userAgent}
                                      </p>
                                    )}
                                  </div>

                                  <div className="text-right shrink-0">
                                    <p className="font-mono font-bold text-slate-600">{formattedDate}</p>
                                    {log.ip && (
                                      <p className="text-[8px] text-slate-400 font-mono">IP: {log.ip}</p>
                                    )}
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Real Pro Recommendation */}
                      <div className="bg-indigo-950/[0.03] p-3 rounded-2xl border border-indigo-950/10 text-[10px]">
                        <p className="font-black text-[#1A365D] uppercase tracking-wider mb-1">
                          üìã BILAN EXCLUSIF DE L'EXPERT HSE SENIOR :
                        </p>
                        <p className="text-slate-600 leading-relaxed uppercase tracking-tight">
                          {userLogs.length >= 10
                            ? `Collaborateur ${selectedUserAcc.name} est un maillon fort de l'arbre comportemental d'EXCELLENCE. Excellence observ√©e.`
                            : `Preuve d'implication mod√©r√©e. Encourager des interventions op√©rationnelles r√©guli√®res sur le terrain (causeries).`
                          }
                        </p>
                      </div>

                    </motion.div>
                  );
                })()}

              </div>

            </div>

            {/* Section Right: Perfect Traceability & text scanner */}
            <div className="lg:col-span-4 space-y-6">

              {/* 3. PERFECT TRACEABILITY OF MOVEMENTS */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="border-b border-dashed pb-2">
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                    <History className="w-4 h-4 text-emerald-500" />
                    TRA√áABILIT√â DES MOUVEMENTS DE S√âANCE
                  </h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase font-sans">
                    Parcours chronologique pr√©cis des actions de l'utilisateur de sa connexion √† sa d√©connexion
                  </p>
                </div>

                {/* Filter and User selection */}
                <div className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-black uppercase text-slate-400 font-sans">Filtrer par Collaborateur</label>
                    <select 
                      value={selectedTraceUser} 
                      onChange={(e) => setSelectedTraceUser(e.target.value)}
                      className="w-full bg-slate-50 border p-2.5 rounded-xl text-xs font-bold text-slate-700 cursor-pointer font-sans"
                    >
                      <option value="TOUS">Tous les utilisateurs ({accounts.length})</option>
                      {accounts.map(acc => (
                        <option key={acc.uid} value={acc.uid}>{acc.name || "Collaborateur"} ({acc.email || "‚Äî"})</option>
                      ))}
                    </select>
                  </div>

                  {/* Log stream list */}
                  <div className="space-y-3.5 max-h-96 overflow-y-auto scrollbar-none pr-1">
                    {auditLogs
                      .filter(log => selectedTraceUser === "TOUS" || log.userId === selectedTraceUser)
                      .slice(0, 30)
                      .map((log) => {
                        const date = log.timestamp?.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
                        const isThreatTyped = log.action === "SAISIE_TEXTE_SUSPECT" || log.suspiciousAlert === "HIGH";
                        
                        return (
                          <div 
                            key={log.id} 
                            className={`p-3.5 rounded-2xl border transition-all text-xs text-left font-sans ${
                              isThreatTyped 
                                ? "bg-red-50 border-red-150" 
                                : "bg-slate-50/50 border-slate-100 hover:bg-slate-50"
                            }`}
                          >
                            <div className="flex items-center justify-between text-[9px] text-slate-400 mb-1 font-mono">
                              <span className="font-bold">
                                {date.toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                              </span>
                              <span className="font-sans uppercase font-black px-1.5 py-0.5 rounded bg-slate-200/60 text-slate-500">
                                {log.role || "VISITEUR"}
                              </span>
                            </div>
                            <p className="font-black text-slate-800 uppercase text-[10px] tracking-wide mb-1 flex items-center gap-1.5 font-sans">
                              {isThreatTyped ? "üö® COMPORTEMENT BLOQU√â" : log.action}
                              {log.suspiciousAlert === "HIGH" && <span className="text-red-650 lowercase text-[8px] animate-pulse">!cyber_shield!</span>}
                            </p>
                            <p className="text-slate-500 font-medium mb-1 break-all text-[11px] font-sans">
                              {log.email} ‚Ä¢ {log.suspicionReason || `Action HSE enregistr√©e sur la plateforme.`}
                            </p>
                            <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-lg text-[9px] font-mono text-slate-500 truncate">
                              <Monitor className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{log.screenResolution || "Auto. Resolution"} | {log.platform || "WebOS"}</span>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>

              {/* 4. REAL-TIME INPUT TEXT DRAFT SCANNER */}
              <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="border-b border-dashed pb-2">
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider flex items-center gap-2">
                    <Zap className="w-4 h-4 text-cyan-500 animate-pulse" />
                    CONSOLES DES TEXTES EN COURS DE SAISIE
                  </h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase font-sans">
                    D√©tection instantan√©e des √©bauches et des textes en cours de frappe
                  </p>
                </div>

                <div className="text-xs space-y-3 font-mono">
                  <div className="bg-slate-950 text-slate-100 p-4 rounded-2xl border border-slate-800 relative overflow-hidden">
                    <div className="flex items-center justify-between mb-2 pb-2 border-b border-slate-850">
                      <span className="text-[9px] tracking-wider text-cyan-400 font-bold uppercase">KEYLOGGER PROTOTYPE LIVE</span>
                      <span className="flex h-1.5 w-1.5">
                        <span className="animate-ping absolute inline-flex h-1.5 w-1.5 rounded-full bg-cyan-400 opacity-75"></span>
                        <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-cyan-500"></span>
                      </span>
                    </div>

                    {/* Check if we have recent draft typing stored locally */}
                    {(() => {
                      try {
                        const item = localStorage.getItem("excellence_typing_draft");
                        if (!item) {
                          return (
                            <p className="text-slate-500 font-mono text-[10px] italic text-center py-4">
                              En attente d'une frappe de texte d'un collaborateur...
                            </p>
                          );
                        }
                        const p = JSON.parse(item);
                        return (
                          <div className="space-y-2 font-mono text-[10px]">
                            <p className="text-slate-350">Collaborateur : <strong className="text-slate-200">{p.userName}</strong> ({p.userEmail})</p>
                            <p className="text-slate-350">Champ Cible : <span className="bg-slate-900 border border-slate-800 px-1 py-0.5 rounded text-cyan-300 font-black">{p.field}</span></p>
                            <div className="bg-slate-900/60 p-2.5 rounded-lg border border-slate-850 space-y-1 max-h-24 overflow-y-auto">
                              <p className="text-slate-400 text-[8px] uppercase tracking-wide">Texte Tap√© :</p>
                              <p className="text-emerald-400 font-sans tracking-wide break-all whitespace-pre-wrap">{p.text}</p>
                            </div>
                            <p className="text-[8px] text-slate-500 text-right mt-1">Saisie il y a quelques secondes ‚Ä¢ {p.length} car.</p>
                          </div>
                        );
                      } catch (e) {
                        return <p className="text-slate-500 font-mono text-[10px] italic">Aucune saisie r√©cente disponible</p>;
                      }
                    })()}
                  </div>
                </div>

                <div className="p-3.5 bg-amber-50 rounded-2xl border border-amber-100 flex gap-2 text-xs text-amber-900 font-sans">
                  <Info className="w-4 h-4 shrink-0 text-amber-700 mt-0.5" />
                  <p className="leading-relaxed text-[11px]">
                    Ce traceur d√©tecte instantan√©ment l'activit√© de saisie pour pr√©venir de mani√®re proactive les injections malveillantes SQL/XSS, et pour √©valuer de fa√ßon cognitive l'implication des utilisateurs.
                  </p>
                </div>
              </div>

            </div>

          </div>

          <div className="h-6" />
        </div>
      )}

      {/* FOOTER PANE GAP */}
      <div className="h-6" />
    </div>
  );
}

// --- UTILS: COMPRESSION D'IMAGE POUR FIRESTORE ---
/**
 * Compresse une image Base64 en utilisant l'API Canvas de mani√®re asynchrone.
 * Requis pour s'assurer que les documents Firestore ne d√©passent jamais la limite physique de 1 Mo.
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

// --- MODULE 1: SENSIBILISATION (DIALOGUES DE S√âCURIT√â) ---
function SensibilisationModule() {
  const FormComponent = SensibilisationForm as any;
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Sensibilisation | null>(null);
  const [showJournal, setShowJournal] = useState(false);
  const [historyLogs, setHistoryLogs] = useState<DialogueEditLog[]>(
    db.getDialogueEditLogs()
  );
  const [search, setSearch] = useState("");
  const [filterSite, setFilterSite] = useState<string>("TOUS");
  const [items, setItems] = useState<Sensibilisation[]>(
    db.getSensibilisations(),
  );

  const refresh = () => {
    setItems(db.getSensibilisations());
    setHistoryLogs(db.getDialogueEditLogs());
  };

  useEffect(() => {
    db.onChange(refresh);
  }, []);

  const filteredItems = items
    .filter((item) => filterSite === "TOUS" || item.site === filterSite)
    .filter((item) => item.theme.toLowerCase().includes(search.toLowerCase()))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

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
            <Users className="w-6 h-6 font-bold" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              Dialogues de S√©curit√© & Causeries
            </h2>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-200/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Sensibilisations terrain & rituels HSE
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
              setEditingItem(null);
              setShowForm(true);
            }}
            className="w-12 h-12 bg-mines text-white rounded-xl flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer border border-[#D4AF37]/50"
            title="Nouvelle sensibilisation"
          >
            <Plus className="w-6 h-6 font-black" />
          </button>
        </div>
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
                      <option value="A FAIRE">√Ä FAIRE</option>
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
                    filename={`TBT_${(item.theme || 'thematique').replace(/[\/\\?%*:|"<>]/g, '_')}_${item.site || 'site'}.pdf`}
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
                    <span className="relative z-10 font-bold text-slate-700">T√©l√©charger PDF</span>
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
                  <p className="text-[9px] font-black uppercase text-mines tracking-wider">Plan en 4 √©tapes associ√© :</p>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs leading-relaxed">
                    {item.details.esprit && (
                      <div className="bg-slate-50 p-3 rounded-2xl border border-slate-100">
                        <p className="text-[8px] font-black uppercase text-slate-400 tracking-wider">üõ°Ô∏è 1. Esprit de s√©curit√©</p>
                        <p className="text-[11px] font-semibold text-slate-800 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.esprit}</p>
                      </div>
                    )}
                    {item.details.risques && (
                      <div className="bg-red-50/40 p-3 rounded-2xl border border-red-100">
                        <p className="text-[8px] font-black uppercase text-red-500 tracking-wider">‚ö†Ô∏è 2. Analyse des Risques du Sujet</p>
                        <p className="text-[11px] font-semibold text-red-900 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.risques}</p>
                      </div>
                    )}
                    {item.details.prevention && (
                      <div className="bg-emerald-50/40 p-3 rounded-2xl border border-emerald-100">
                        <p className="text-[8px] font-black uppercase text-emerald-600 tracking-wider">üîç 3. Actions de Pr√©vention & Consignes</p>
                        <p className="text-[11px] font-semibold text-emerald-900 mt-1 whitespace-pre-wrap" dir="ltr">{item.details.prevention}</p>
                      </div>
                    )}
                    {item.details.urgence && (
                      <div className="bg-amber-50/40 p-3 rounded-2xl border border-amber-100">
                        <p className="text-[8px] font-black uppercase text-amber-600 tracking-wider">üö® 4. Conduite √† Tenir en Cas d'Urgence</p>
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
                  ‚úï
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
                      Journal des Modifications ‚Ä¢ Dialogues de s√©curit√©
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                      Registre des actions d'√©dition ‚Ä¢ Tra√ßabilit√© HSE EXCELLENCE
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowJournal(false)}
                  className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black rounded-xl text-[9px] uppercase tracking-wider cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 shadow-sm"
                >
                  ‚úï Quitter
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
                      Aucun enregistrement de modification trouv√©
                    </p>
                    <p className="text-[10px] text-slate-300 uppercase tracking-widest font-black">
                      Les futures √©ditions de s√©ances s'afficheront ici de mani√®re transparente.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-3xl border border-slate-150 bg-white shadow-inner">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-150 text-[9px] font-black uppercase tracking-widest text-slate-400 font-tech">
                          <th className="p-4 pl-6">Date de Modif</th>
                          <th className="p-4">Modifi√© Par</th>
                          <th className="p-4">Dialogue Concern√©</th>
                          <th className="p-4">D√©tails des Changements</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                        {historyLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/30 transition-colors">
                            <td className="p-4 pl-6 font-mono text-[9.5px] text-slate-500 font-bold whitespace-nowrap">
                              {new Date(log.modifiedAt).toLocaleString("fr-FR")}
                            </td>
                            <td className="p-4 font-black text-rose-700 text-[10px] uppercase tracking-tight whitespace-nowrap">
                              üë§ {log.modifiedBy}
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
                                      <span className="text-slate-400 font-bold">‚ûî</span>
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
    </div>
  );
}

const THEME_PRESETS: Record<string, { risques: string[]; prevention: string[]; urgence: string }> = {
  "Gestion des parois et purge (Puits/Galeries)": {
    risques: [
      "√âboulements rocheux impr√©vus avec chutes de blocs depuis la vo√ªte.",
      "Instabilit√© des parements non purg√©s sous l'effet du temps ou des infiltrations.",
      "Vibrations intenses induites par le passage r√©p√©t√© des engins lourds de fond."
    ],
    prevention: [
      "Purger m√©ticuleusement du haut vers le bas, toujours √† l'abri d'un r√©seau soutenu.",
      "Arroser abondamment les parements avant la purge pour d√©tecter les fissures masqu√©es.",
      "Mettre en place un balisage rouge d'exclusion physique strict pour la zone."
    ],
    urgence: "Excellence exige un retrait instantan√© face √† tout bruit suspect de la roche au front. Ne travaillez jamais seul ou sous une zone non purg√©e !"
  },
  "Risques Gaz : CO, NO2 et m√©thane au fond": {
    risques: [
      "Intoxication mortelle rapide par les gaz inodores et invisibles du tir (CO, NO2).",
      "Asphyxie instantan√©e au front par chute brutale du taux d'oxyg√®ne disponible.",
      "Risque d'inflammation ou explosion du m√©thane accumul√© en cul-de-sac souterrain."
    ],
    prevention: [
      "Attendre au moins 30 minutes apr√®s le tir avant d'autoriser l'acc√®s au chantier.",
      "√âtalonner et tester quotidiennement le bon √©tat des d√©tecteurs multigaz portatifs.",
      "S'assurer du d√©bit d'air et du fonctionnement continu de la ventilation secondaire."
    ],
    urgence: "En cas d'alarme de d√©tection de gaz ou de malaise, √©vacuez instantan√©ment le chantier vers la galerie principale d'entr√©e d'air frais !"
  },
  "Ventilation : Circuit d'air et barrages": {
    risques: [
      "Stagnation de chaleur excessive et d'√©manations vici√©es au front de taille.",
      "Court-circuit a√©rologique majeur caus√© par une porte ou un barrage laiss√© ouvert.",
      "Perte subite du d√©bit de renouvellement d'air aux chantiers les plus profonds."
    ],
    prevention: [
      "Fermer syst√©matiquement toutes les portes d'a√©rage de sas apr√®s chaque passage.",
      "Inspecter quotidiennement les gaines de ventilation et scotcher toute d√©chirure.",
      "Remonter imm√©diatement √† l'encadrement toute sensation de baisse notable d'a√©rage."
    ],
    urgence: "En cas d'arr√™t prolong√© des ventilateurs de surface, arr√™tez les engins diesel et regroupez-vous calmement √† l'entr√©e d'air principale."
  },
  "Manipulation des explosifs et tirs de mine": {
    risques: [
      "Explosion soudaine lors du transport, de la manipulation ou de la pose des tirs.",
      "Impact mortel par projection de blocs rocheux dans le r√©seau de galeries voisines.",
      "Pr√©sence critique de rat√©s de tir non d√©ton√©s rest√©s dans le front apr√®s coup."
    ],
    prevention: [
      "Autoriser uniquement le boutefeu qualifi√© √† manipuler et connecter les d√©tonateurs.",
      "Balisier physiquement et poster des gardiens inflexibles √† chaque acc√®s au secteur.",
      "Laver copieusement le front √† l'eau sous pression apr√®s le tir pour d√©celer les rat√©s."
    ],
    urgence: "Au moindre doute sur la pr√©sence d'un rat√© apr√®s un tir, interdisez l'acc√®s et relancez la proc√©dure s√©curis√©e avec le boutefeu agr√©√©."
  },
  "Consignation et Lock-Out √©lectrique": {
    risques: [
      "Contact √©lectrique direct provoquant des br√ªlures ou une √©lectrocution fatale.",
      "Red√©marrage intempestif de l'engin ou de la pompe pendant la phase de maintenance.",
      "D√©part d'incendie technique dans les armoires ou coffrets de distribution du fond."
    ],
    prevention: [
      "Appliquer imp√©rativement son cadenas personnel sur l'organe d'isolement principal.",
      "R√©aliser syst√©matiquement une v√©rification d'absence de tension (VAT) avant d'op√©rer.",
      "Suspendre et prot√©ger tous les c√¢bles d'alimentation pour √©viter l'√©crasement par engin."
    ],
    urgence: "Chez Excellence, pas de consignation, pas de travail ! Verrouiller les √©nergies √† la source est notre absolue loi de s√©curit√© active."
  },
  "Circulation des engins en rampe et galeries": {
    risques: [
      "Collision mortelle avec un compagnon √† pied li√©e √† la visibilit√© restreinte en cabine.",
      "Perte de contr√¥le motrice ou de freinage lors de la descente ou mont√©e en rampe.",
      "√âcrasement de personnel par manque d'espace de d√©gagement ou repli lat√©ral."
    ],
    prevention: [
      "√âtablir un signal visuel ou un accord radio limpide avant d'approcher un engin de mine.",
      "Tester imp√©rativement les freins, le klaxon et le gyrophare au d√©but de chaque quart.",
      "Se replier syst√©matiquement dans les niches de s√©curit√© lors du passage de v√©hicules."
    ],
    urgence: "Gardez √† l'esprit que le pi√©ton a toujours la priorit√© absolue de passage ! Veillez √† ce que vos vestes r√©tror√©flechissantes soient propres."
  },
  "Sout√®nement : Boulonnage, Grillage et Gunitage": {
    risques: [
      "Effondrement brutal de la vo√ªte en l'absence de consolidation rapide du rocher.",
      "Glissement de plaques de roche et rupture des boulons d'ancrage d√©fectueux.",
      "Chutes de b√©ton projet√© ou projection de grillage sous tension √©lastique au toit."
    ],
    prevention: [
      "Suivre scrupuleusement le plan g√©otechnique d'espacement des boulons prescrit au site.",
      "Respecter sans d√©viation le temps de malaxage chimique et de prise de la r√©sine.",
      "Toujours avancer de mani√®re r√©trograde, en se tenant constamment sous toit renforc√©."
    ],
    urgence: "Ne faites jamais de reconnaissance, de travail ou m√™me un passage sous un toit non soutenu. Le sout√®nement sauve nos vies !"
  },
  "Incendie au fond : Utilisation des auto-sauveteurs": {
    risques: [
      "Asphyxie fulgurante par inhalation des fum√©es grasses issues de feux moteurs ou pneus.",
      "Perte totale d'orientation thermique suite √† l'opacit√© extr√™me du nuage de suie.",
      "Risque d'asphyxie au monoxyde de carbone pour le personnel d√©muni de protection."
    ],
    prevention: [
      "Conserver son auto-sauveteur de protection accroch√© obligatoirement √† la ceinture.",
      "S'exercer r√©guli√®rement pour ma√Ætriser la pose r√©glementaire en moins de 15 secondes.",
      "Conna√Ætre l'emplacement des lignes de vie et le chemin des chambres de refuge du secteur."
    ],
    urgence: "En cas de perception d'√©manation de fum√©e noire au fond : ouvrez l'auto-sauveteur, serrez le pince-nez et √©vacuez sans panique !"
  },
  "Stabilit√© des haldes et versements": {
    risques: [
      "Rupture de talus ext√©rieur ou glissement en masse suite √† des pluies ou surcharges.",
      "Basculement du dumper lors du d√©chargement sur une falaise friable ou instable.",
      "D√©stabilisation du terrain de fondation sous le poids √©lev√© des chargeurs en action."
    ],
    prevention: [
      "Conserver un merlon de retenue solide √† la cr√™te, d'au moins la mi-hauteur des pneus.",
      "D√©verser imp√©rativement les mat√©riaux en retrait de la bordure et pousser au bouteur.",
      "Observer quotidiennement l'apparition d'√©ventuelles fissures de traction √† la cr√™te."
    ],
    urgence: "Si des crevasses ou des affaissements anormaux se forment √† la cr√™te active, stoppez instantan√©ment la co-activit√© et √©vacuez les abords."
  },
  "Travail en hauteur sur √©chelles et plateformes": {
    risques: [
      "Chute de hauteur mortelle due √† une glissade, une perte d'appui ou un d√©s√©quilibre.",
      "Chute accidentelle d'accouplements ou outils lourds sur les mineurs au rez-de-chauss√©e.",
      "Renversement de plateforme mobile mal cal√©e ou charg√©e au-del√† des limites admises."
    ],
    prevention: [
      "S'ancrer syst√©matiquement √† l'aide d'un harnais double longe sur un point d'ancrage test√©.",
      "√âquiper toutes les structures sur√©lev√©es de plinthes, rails et garde-corps rigides.",
      "Balisier rigoureusement les abords au sol pour interdire le passage sous la zone."
    ],
    urgence: "Tout d√©passement d'une hauteur de 1,80m sans harnais de s√©curit√© est formellement proscrit. Votre vie d√©pend de cet ancrage !"
  },
  "Manutention manuelle et ergonomie en milieu exigu": {
    risques: [
      "Lumbagos, hernies ou affections articulaires aigu√´s par effort brutal au dos.",
      "√âcrasement ou coincement des mains lors de l'assemblage de barres ou de tuyauteries.",
      "Fatigue physique par l'adoption prolong√©e de postures forc√©es ou inconfortables."
    ],
    prevention: [
      "Fl√©chir les jambes et garder le dos rectiligne pour soulever les mat√©riels de fond.",
      "Savoir demander de l'aide √† son √©quipe ou privil√©gier les appareils de levage.",
      "Porter des gants renforc√©s de manutention et s'accorder de courtes pauses d'√©tirement."
    ],
    urgence: "Respectez les capacit√©s physiques de votre corps ! Pour toute manipulation de charge sup√©rieure de 25 kg, l'aide m√©canique est obligatoire."
  },
  "Risques li√©s aux convoyeurs et points rentrants": {
    risques: [
      "Happement corporel irr√©versible par contact direct avec les tambours en rotation active.",
      "Chute de blocs min√©ralis√©s d√©filant √† haute cadence le long de la bande transporteuse.",
      "D√©part d'incendie d√ª au frottement anormal du tapis de gomme sur un tambour gripp√©."
    ],
    prevention: [
      "Garantir la pr√©sence de grilles et cages de protection sur l'ensemble des points d'engr√®nement.",
      "Interdire le nettoyage manuel ou la maintenance tant que le convoyeur est en service.",
      "S'assurer du fonctionnement et de l'accessibilit√© permanente du cordon de d√©clenchement d'urgence."
    ],
    urgence: "Au moindre frottement suspect ou signe d'accumulation sur le tapis : tirez sans d√©lai le c√¢ble d'arr√™t d'urgence et signalez !"
  },
  "Signalisation et communication au fond (Radio/Codes)": {
    risques: [
      "Incompr√©hension des consignes radio provoquant des comportements accidentog√®nes.",
      "Collision aux intersections de galeries par omission d'annonce radio obligatoire.",
      "Retard de d√©tection d'alertes dues au brouillage ou √† la non-ma√Ætrise du mat√©riel."
    ],
    prevention: [
      "Suivre la r√®gle de la communication ferm√©e : r√©p√©ter la consigne entendue avant d'agir.",
      "S'annoncer syst√©matiquement par son nom et son engin √† chaque approche strat√©gique.",
      "Respecter scrupuleusement le code normalis√© des coups de klaxon avant tout mouvement."
    ],
    urgence: "La radio est le lien op√©rationnel direct avec la s√©curit√© g√©n√©rale. Laissez les canaux d'appel d√©gag√©s de toute conversation secondaire."
  },
  "Lutte contre la poussi√®re : Abattage et Arrosage": {
    risques: [
      "Inhalation de silice cristalline invisible √† long terme causant la silicose de mineur.",
      "Perte de visibilit√© critique pour les conducteurs d'engins dans les chantiers de marinage.",
      "Encrassement rapide des √©quipements et risques d'aspiration de poussi√®res combustibles."
    ],
    prevention: [
      "Utiliser continuellement les buses d'arrosage et brumisateurs lors de l'abattage.",
      "Arroser √† grande eau le front de taille apr√®s le tir pour fixer les microparticules au sol.",
      "Porter son demi-masque respiratoire de classe FFP3 avec rigueur tout au long du poste."
    ],
    urgence: "La poussi√®re de silice est un danger silencieux et irr√©versible. Prot√©gez vos poumons aujourd'hui pour √™tre en bonne sant√© demain !"
  },
  "Premiers secours en milieu souterrain": {
    risques: [
      "Aggravation d'un traumatisme m√©dullaire lors de d√©placements intempestifs d'une victime.",
      "Retard de d√©ploiement des secours ext√©rieurs li√©e √† une description floue du sinistre.",
      "Infection ou contamination du personnel bless√© suite au manque d'hygi√®ne locale."
    ],
    prevention: [
      "M√©moriser l'emplacement des brancards, valises m√©dicales et trousses de secours.",
      "Former chaque poste pour maintenir au moins deux secouristes du travail (SST) actifs.",
      "Formuler une alerte radio structur√©e : Qui ? O√π pr√©cis√©ment ? Quel type d'atteinte ? Combien de bless√©s ?"
    ],
    urgence: "Face √† l'accident : s√©curisez le lieu (s√©curit√© d'abord), prot√©gez le bless√© contre d'autres chutes, puis lancez l'appel d'urgence."
  },
  "Gestion des effluents et huiles usag√©es": {
    risques: [
      "Infiltration irr√©m√©diable d'hydrocarbures alt√©rant la qualit√© de l'eau souterraine.",
      "Accumulation de graisses combustibles √† proximit√© des zones de m√©canique du fond.",
      "Chutes et glissades de compagnons par pellicule d'huile projet√©e sur la piste."
    ],
    prevention: [
      "Placer des plateaux et cuves d'√©gouttage sous les engins lors de chaque vidange.",
      "Entreposer tous les f√ªts de liquides techniques dans les zones de r√©tention √©tanches.",
      "√âpandre des absorbants d'origine min√©rale sur toute flaque r√©siduelle d√©cel√©e."
    ],
    urgence: "Notre de devoir de mineur int√®gre la protection de la nappe hydraulique. Contenez toute fuite d'huile d'engin par de la sciure !"
  },
  "V√©rification des engins avant poste (Prise en main)": {
    risques: [
      "Perte subite des capacit√©s de freinage ou d'articulation de la machine en rampe d'acc√®s.",
      "D√©part de feu compartiment moteur par frottement ou tuyau de lubrification fuyard.",
      "D√©faut d'√©clairage emp√™chant le rep√©rage √† temps de compagnons √† pied au fond."
    ],
    prevention: [
      "Compl√©ter soigneusement et sans omettre de ligne son livret d'autonomie (Take 5).",
      "√âprouver l'efficacit√© des freins de service, d'urgence, du klaxon et de l'extincteur.",
      "Alerter sans attendre le contrema√Ætre m√©canique pour tout dommage ou fuite d'huile."
    ],
    urgence: "Une machine d√©fectueuse ou pr√©sentant un d√©faut de freinage ne doit en aucun cas rouler au fond. Bloquez l'engin et alertez !"
  },
  "Consignes en cas de perte de visibilit√© (Fum√©e/Poussi√®re)": {
    risques: [
      "Collisions graves entre mat√©riels mobiles du fond ou √©crasement de pi√©tons √† pied.",
      "D√©sorientation totale au sein des chantiers adjacents et asphyxie par les gaz.",
      "Inqui√©tude collective menant √† des man≈ìuvres h√¢tives ou dangereuses d'engins."
    ],
    prevention: [
      "Ralentir ou garer l'√©quipement en s√©curit√© lat√©rale, gyrophares allum√©s de suite.",
      "Pour s'√©vacuer, suivre toujours visuellement ou manuellement la conduite principale d'air.",
      "Se d√©placer √† vitesse contr√¥l√©e, t√™te baiss√©e, sous l'√©clairage de sa lampe individuelle."
    ],
    urgence: "Si l'atmosph√®re devient brumeuse avec pr√©sence av√©r√©e de gaz de combustion : ouvrez l'auto-sauveteur, ajustez le pince-nez et √©vacuez !"
  },
  "S√©curit√© du personnel en zone de tir": {
    risques: [
      "Destruction tissulaire ou mort par surpression de l'onde de d√©tonation de tir.",
      "Projections de minerais propuls√©s √† haute √©nergie par le tir de d√©veloppement.",
      "Intoxication violente par exposition soudaine aux fum√©es de dynamitage de front."
    ],
    prevention: [
      "√âvacuer la zone d'influence et se poster au point de ralliement r√©glementaire.",
      "Mettre en place des t√™tes de barri√®re constitu√©es de gardiens physiques inamovibles.",
      "Attendre la lev√©e d'alerte ainsi que le feu vert formel et √©crit du boutefeu en chef."
    ],
    urgence: "La zone de tir est un espace mortel tant que l'autorisation de retour n'est pas proclam√©e. Ne franchissez jamais les balises de tir !"
  },
  "Gestion des d√©chets et propret√© des galeries": {
    risques: [
      "Chutes de plain-pied, entorses ou l√©sions par encombrement des voies par des ferrailles.",
      "Propagation acc√©l√©r√©e d'incendie favoris√©e par le stockage sauvage de d√©tritus secs.",
      "D√©veloppement de parasites attir√©s par des r√©sidus organiques de repas laiss√©s."
    ],
    prevention: [
      "√âliminer les restes d'emballages de produits ou de repas √† chaque fin de poste actif.",
      "Entreposer s√©lectivement les d√©chets m√©talliques et plastiques dans les bacs du garage.",
      "Garantir le d√©sencombrement total et permanent des acc√®s de secours et des refuges."
    ],
    urgence: "L'ordre et la nettet√© √©vitent les chutes de plain-pied et facilitent une √©vacuation rapide. Rangez m√©thodiquement vos chantiers !"
  }
};

function SensibilisationForm({ onSuccess, editingItem }: { onSuccess: () => void; editingItem: any }) {
  const [data, setData] = useState<Partial<Sensibilisation>>(() => {
    if (editingItem) {
      return {
        ...editingItem,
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
    };
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [customFieldsTouched, setCustomFieldsTouched] = useState({
    esprit: !!editingItem,
    risques: !!editingItem,
    prevention: !!editingItem,
    urgence: !!editingItem,
  });

  const [lastTheme, setLastTheme] = useState<string>("Sout√®nement de galeries");

  // Charger le th√®me discut√© lors de la derni√®re sensibilisation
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

  // D√©termination dynamique des mod√®les de textes pr√©-remplis
  const dateObj = new Date(data.date || "");
  const formattedDate = isNaN(dateObj.getTime())
    ? new Date().toLocaleDateString("fr-FR")
    : dateObj.toLocaleDateString("fr-FR");
  const formattedTime = !isNaN(dateObj.getTime())
    ? dateObj.toLocaleTimeString("fr-FR", { hour: '2-digit', minute: '2-digit' }).replace(':', 'H')
    : "14H00";

  const defaultEsprit = `‚Ä¢ CADRE & CONTEXTE DE LA S√âANCE :
Dans le cadre de l'animation active de notre culture ¬´ Z√©ro Accident ¬ª chez EXCELLENCE, nous avons tenu notre causerie hebdomadaire sur le th√®me prioritaire : ¬´ ${data.theme || ""} ¬ª. La s√©ance du ${formattedDate} √† ${formattedTime} GMT s'est d√©roul√©e de mani√®re interactive et constructive pour un retour d'exp√©rience optimal. Nous avons d√©but√© par une r√©capitulation des engagements pris lors du th√®me pr√©c√©dent (¬´ ${lastTheme} ¬ª) afin d'assurer un suivi continu et robuste de nos actions S√©curit√© sur le terrain.

‚Ä¢ ANIMATION & √âCHANGES PARTICIPATIFS :
La s√©ance s'est tenue en pr√©sence de ${data.presents || 0} agents de poste. Les discussions ont favoris√© une prise de parole libre et proactive de la part de l'ensemble de l'√©quipe. Chacun a pu contribuer activement en partageant ses observations op√©rationnelles directes et ses remarques pragmatiques sur les meilleures pratiques de terrain.`;

  const preset = THEME_PRESETS[data.theme || ""] || null;

  const defaultRisques = preset
    ? `‚ö†Ô∏è DIAGNOSTIC DES RISQUES MAJEURS & IMPACTS S√âCURIT√â :
‚Ä¢ Danger ou menace principale identifi√©e : ${preset.risques[0]}
‚Ä¢ Facteur d'exposition ou action risqu√©e au chantier : ${preset.risques[1]}
‚Ä¢ Impact redout√© sur la sant√© et l'int√©grit√© de l'agent : ${preset.risques[2] || "Non sp√©cifi√©"}`
    : `‚ö†Ô∏è DIAGNOSTIC DES RISQUES MAJEURS & IMPACTS S√âCURIT√â :
‚Ä¢ Danger ou menace principale identifi√©e : Risque majeur de chute de roches, glissement de blocs ou √©boulis depuis le toit ou les parements.
‚Ä¢ Facteur d'exposition ou action risqu√©e au chantier : Travail actif sous toit non purg√©, manque de vigilance ou coactivit√© mal r√©gul√©e au front.
‚Ä¢ Impact redout√© sur la sant√© et l'int√©grit√© de l'agent : Blessures corporelles graves par √©crasement mat√©riel, choc physique direct, ou l√©sions articulaires s√©v√®res.`;

  const defaultPrevention = preset
    ? `üîç BARRI√àRES DE D√âFENSE & DISPOSITIFS DE MA√éTRISE :
‚Ä¢ √âlimination collective (S√©curisation de la zone) : ${preset.prevention[0]}
‚Ä¢ Consigne op√©rationnelle syst√©matique : ${preset.prevention[1]}
‚Ä¢ Protection individuelle et auto-contr√¥le de l'agent : ${preset.prevention[2] || "Non sp√©cifi√©"}`
    : `üîç BARRI√àRES DE D√âFENSE & DISPOSITIFS DE MA√éTRISE :
‚Ä¢ √âlimination collective (S√©curisation de la zone) : Foration et arrosage syst√©matique de la zone pour tasser la poussi√®re, coupl√©s √† une purge soign√©e et rigoureuse.
‚Ä¢ Consigne op√©rationnelle syst√©matique : Respect rigoureux du plan g√©otechnique et pose rapide de sout√®nement ad√©quat (Split Set, grillage).
‚Ä¢ Protection individuelle et auto-contr√¥le de l'agent : Signalement en temps r√©el de toute anomalie d√©tect√©e au chef de section et port strict et continu des EPI ad√©quats.`;

  const defaultUrgence = preset
    ? `üö® CONDUITE √Ä TENIR EN CAS D'URGENCE & ENGAGEMENTS :
‚Ä¢ Consignes de repli imm√©diates : ${preset.urgence}
‚Ä¢ Engagement collectif de l'√©quipe : Nous r√©affirmons formellement notre devoir de vigilance partag√©e et notre autonomie d'exercice de notre droit de retrait en cas de situation √† risque non ma√Ætris√©e.`
    : `üö® CONDUITE √Ä TENIR EN CAS D'URGENCE & ENGAGEMENTS :
‚Ä¢ Consignes de repli imm√©diates : Face √† un bruit suspect ou vibrations anormales, arr√™t imm√©diat du travail, repli ordonn√© sous une zone consolid√©e s√ªre et alerte instantan√©e de l'ing√©nieur de quart ou superviseur HSE.
‚Ä¢ Engagement collectif de l'√©quipe : Nous r√©affirmons formellement notre devoir de vigilance partag√©e et notre autonomie d'exercice de notre droit de retrait en cas de situation √† risque non ma√Ætris√©e.`;

  // Mettre √† jour dynamiquement les textes si l'utilisateur ne les a pas modifi√©s manuellement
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
        window.dispatchEvent(new CustomEvent("security-alert", { detail: validation.error || "Fichier malveillant ou non autoris√©." }));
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
    if (!data.site || !data.theme) {
      alert("ERREUR : Le site et le th√®me sont obligatoires.");
      return;
    }

    if (data.date && new Date(data.date) > new Date()) {
      alert("ERREUR : La date de la causerie ne peut pas √™tre situ√©e dans le futur.");
      return;
    }

    if (!data.presents || data.presents < 1) {
      alert("ERREUR : Le nombre de participants pr√©sents doit √™tre d'au moins 1 personne.");
      return;
    }

    if (!data.duree || data.duree < 5) {
      alert("ERREUR : La dur√©e de la sensibilisation doit √™tre d'au moins 5 minutes.");
      return;
    }

    if (!data.photo) {
      alert("ERREUR CRITIQUE : Une photo preuve terrain est obligatoire (OBLIGATOIRE) pour enregistrer la causerie de s√©curit√©.");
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
        if (editingItem.theme !== data.theme) {
          changes.push({ field: "Th√®me", oldVal: editingItem.theme, newVal: data.theme || "" });
        }
        if (editingItem.presents !== data.presents) {
          changes.push({ field: "Pr√©sents", oldVal: editingItem.presents, newVal: data.presents || 0 });
        }
        if (editingItem.duree !== data.duree) {
          changes.push({ field: "Dur√©e", oldVal: editingItem.duree, newVal: data.duree || 0 });
        }
        if (editingItem.statut !== data.statut) {
          changes.push({ field: "Statut", oldVal: editingItem.statut, newVal: data.statut || "" });
        }
        if (editingItem.photo !== data.photo) {
          changes.push({ field: "Photo", oldVal: "Ancienne Photo", newVal: "Nouvelle Photo" });
        }
        if (editingItem.details?.esprit !== data.details?.esprit) {
          changes.push({ field: "Esprit de s√©curit√©", oldVal: "Texte modifi√©", newVal: "Texte modifi√©" });
        }
        if (editingItem.details?.risques !== data.details?.risques) {
          changes.push({ field: "Risques", oldVal: "Texte modifi√©", newVal: "Texte modifi√©" });
        }
        if (editingItem.details?.prevention !== data.details?.prevention) {
          changes.push({ field: "Pr√©vention", oldVal: "Texte modifi√©", newVal: "Texte modifi√©" });
        }
        if (editingItem.details?.urgence !== data.details?.urgence) {
          changes.push({ field: "Urgence", oldVal: "Texte modifi√©", newVal: "Texte modifi√©" });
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
    } catch (err) {
      alert("Erreur lors de l'enregistrement.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-6 bg-white rounded-t-3xl shadow-inner max-w-4xl mx-auto">
      <h2 className="text-xl font-bold flex items-center gap-3 text-gray-800">
        <BookOpen className="text-hydro" /> {editingItem ? "Modifier le Dialogue de s√©curit√©" : "Nouvelle Sensibilisation"}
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
              Dur√©e (min)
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
            Th√©matique abord√©e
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

        {/* Plan en 4 √©tapes Excellence */}
        <div className="space-y-4 pt-4 border-t border-gray-50">
          <p className="text-[10px] font-black text-hydro uppercase tracking-widest leading-none">
            Standard de Sensibilisation en 4 √âtapes
          </p>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-hydro">üõ°Ô∏è</span> 1. Esprit de s√©curit√©
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Nous nous sommes r√©unis..."
              value={data.details?.esprit}
              onChange={(e) => handleDetailChange('esprit', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-red-500">‚ö†Ô∏è</span> 2. Analyse des Risques du Sujet
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Dangers et risques identifi√©s..."
              value={data.details?.risques}
              onChange={(e) => handleDetailChange('risques', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-emerald-600">üîç</span> 3. Actions de Pr√©vention & Consignes
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="R√®gles de s√©curit√© et actions de pr√©vention active..."
              value={data.details?.prevention}
              onChange={(e) => handleDetailChange('prevention', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-amber-600">üö®</span> 4. Conduite √† Tenir en Cas d'Urgence
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder="Engagement permanent ou r√©flexe d'urgence..."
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
          className="w-full py-5 bg-hydro text-white font-black rounded-2xl shadow-xl shadow-hydro/30 active:scale-95 transition-all mt-6 uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer text-sm"
        >
          {isSubmitting ? "Enregistrement..." : editingItem ? <>VALIDER LA MODIFICATION</> : <>AJOUTER & G√âN√âRER PDF</>}
        </button>
      </div>
    </div>
  );
}

function LawModule() {
  const [laws] = useState<LegalReference[]>(LAWS_DATA);
  const [filter, setFilter] = useState<LawCategory | "TOUS">("TOUS");
  const [search, setSearch] = useState("");

  // Charger la conformit√© interactive depuis le stockage local ou les valeurs par d√©faut
  const [complianceStates, setComplianceStates] = useState<
    Record<string, boolean>
  >(() => {
    const saved = localStorage.getItem("excellence_laws_compliance");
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

  const toggleCompliance = (id: string) => {
    const updated = { ...complianceStates, [id]: !complianceStates[id] };
    setComplianceStates(updated);
    localStorage.setItem("excellence_laws_compliance", JSON.stringify(updated));
  };

  const togglePoint = (lawId: string, idx: number) => {
    const lawPoints = { ...(checkedPoints[lawId] || {}) };
    lawPoints[idx] = !lawPoints[idx];
    const updated = { ...checkedPoints, [lawId]: lawPoints };
    setCheckedPoints(updated);
    localStorage.setItem("excellence_laws_points", JSON.stringify(updated));

    // Si tous les points cl√©s (4 points) sont coch√©s, on valide automatiquement la conformit√©
    const law = laws.find((l) => l.id === lawId);
    if (law) {
      const allChecked = law.keyPoints.every((_, i) => lawPoints[i]);
      if (allChecked && !complianceStates[lawId]) {
        const nextCompliance = { ...complianceStates, [lawId]: true };
        setComplianceStates(nextCompliance);
        localStorage.setItem(
          "excellence_laws_compliance",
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
    "Sant√© et S√©curit√©",
    "√âquipements",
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

  // Statistiques de conformit√© dynamiques
  const totalCount = laws.length;
  const compliantCount = laws.filter((l) => complianceStates[l.id]).length;
  const complianceScore =
    totalCount > 0 ? (compliantCount / totalCount) * 100 : 100;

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
              Standard Haute S√©curit√© d'Excellence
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
              <span>R√©f√©rentiel L√©gal & Veille</span>
            </h2>
            <p className="text-amber-100/90 font-bold max-w-3xl text-xs sm:text-sm mt-3 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              La conformit√© r√©glementaire est le socle de la culture "Z√©ro Accident" d'Excellence.
              Ce portail interactif synth√©tise la l√©gislation marocaine (Code Minier, R√®glement des Mines) et vos grilles d'audit.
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
                Taux de Conformit√©
              </p>
              <p className="text-xs font-bold text-slate-900 mt-1">
                {compliantCount} / {totalCount} Textes Valid√©s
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
              ÿßŸÑŸÖŸÜÿµÿ© ÿßŸÑŸÇÿßŸÜŸàŸÜŸäÿ© ŸàÿßŸÑŸÖÿ∑ÿßÿ®ŸÇÿ© ÿßŸÑÿ™ŸÜÿ∏ŸäŸÖŸäÿ© - EXCELLENCE
            </p>
            <p className="text-xs font-bold text-amber-100/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              ÿ•ÿØÿßÿ±ÿ© ŸÖÿπÿßŸäŸäÿ± ÿßŸÑÿ≥ŸÑÿßŸÖÿ© ÿßŸÑŸÖŸáŸÜŸäÿ©ÿå ÿßŸÑŸÇŸàÿßŸÜŸäŸÜ ÿßŸÑŸÖÿßÿ¶Ÿäÿ© ŸàÿßŸÑÿ™ÿ≠ŸÉŸÖ ŸÅŸä ŸÖÿÆÿßÿ∑ÿ±
              ÿ™ÿ≥ÿßŸÇÿ∑ ÿßŸÑÿ£ÿ≠ÿ¨ÿßÿ± ÿ®ÿßŸÑŸàÿ≥ÿ∑ ÿßŸÑŸÖŸÜÿ¨ŸÖŸä
            </p>
          </div>
          <div className="text-[10px] font-mono text-amber-200/80 tracking-wider font-extrabold bg-slate-900/60 px-3 py-1 rounded-full border border-[#D4AF37]/40 backdrop-blur-sm">
            EXCELLENCE HSE COMPLIANCE STANDARD v2.1
          </div>
        </div>
      </div>

      {lawOfMonth && (
        <div className="bg-slate-900 p-10 rounded-[3rem] shadow-2xl relative overflow-hidden group">
          <div className="relative z-10 space-y-6">
            <div className="flex justify-between items-start">
              <span className="text-[10px] font-black text-hydro uppercase tracking-[0.3em] bg-hydro/10 px-4 py-2 rounded-full border border-hydro/20 flex items-center gap-2">
                <Award className="w-4 h-4" /> Focus R√©glementaire du Mois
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
                      <AlertTriangle className="w-3.5 h-3.5" /> √âCART IDENTIFI√â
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
                      V√©rifi√©s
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
                                ‚úî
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
                    Synth√®se D√©cisionnelle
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
                        ? "CONFORME (CONTR√îLE OK)"
                        : "√âCART / ACTION REQUIS"}
                    </p>
                  </div>
                  <button
                    onClick={() => toggleCompliance(law.id)}
                    className={`px-4 py-2.5 rounded-xl font-bold text-[9px] uppercase tracking-widest transition-all ${complianceStates[law.id] ? "bg-emerald-600 text-white shadow-md shadow-emerald-500/10" : "bg-amber-100 text-amber-800 border border-amber-200"}`}
                  >
                    {complianceStates[law.id] ? "‚úì Valid√©" : "‚ö† D√©clarer √âcart"}
                  </button>
                </div>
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
                AUDIT INTERNE DES √âCARTS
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
                STATUT G√âN√âRAL DE S√âCURIT√â : CONFORMIT√â ABSOLUE
              </h4>
              <p className="text-xs text-slate-500 mt-2 max-w-xl mx-auto leading-relaxed font-sans">
                F√©licitations ! L'√©valuation montre un alignement total des op√©rations de <strong>EXCELLENCE</strong> avec le cadre l√©gislatif marocain et les normes internationales.
              </p>
            </div>
            {/* Arabic RTL Banner */}
            <div dir="rtl" className="bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100/50 max-w-xl mx-auto space-y-1">
              <p className="text-sm font-extrabold text-[#10B981]">ÿ™ÿ≠ŸÇŸäŸÇ ÿßŸÑŸÖÿ∑ÿßÿ®ŸÇÿ© ÿßŸÑŸÇÿßŸÜŸàŸÜŸäÿ© ÿßŸÑŸÉÿßŸÖŸÑÿ© - EXCELLENCE</p>
              <p className="text-xs text-slate-600 font-semibold">
                ÿ¨ŸÖŸäÿπ ÿ™ÿØÿßÿ®Ÿäÿ± ÿßŸÑÿ≥ŸÑÿßŸÖÿ©ÿå ÿßŸÑÿ™ŸáŸàŸäÿ©ÿå ŸàŸÖŸÇÿßŸàŸÖÿ© ÿ™ÿ≥ÿßŸÇÿ∑ ÿßŸÑÿ£ÿ≠ÿ¨ÿßÿ± ŸàŸÖÿ±ÿßŸÇÿ®ÿ© ÿßŸÑÿ¢ŸÑÿßÿ™ ŸÖÿ∑ÿßÿ®ŸÇÿ© ŸÑÿØŸÅÿßÿ™ÿ± ÿßŸÑÿ™ÿ≠ŸÖŸÑÿßÿ™ ŸàÿßŸÑŸÇŸàÿßŸÜŸäŸÜ ÿßŸÑÿ¨ÿßÿ±Ÿä ÿ®Ÿáÿß ÿßŸÑÿπŸÖŸÑ.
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
                  L'audit montre des √©carts r√©glementaires actifs. En tant qu'<strong>Expert HSE Senior</strong>, je vous prescris les modifications et rectifications imm√©diates ci-dessous pour prot√©ger juridiquement et techniquement le site minier de <strong>EXCELLENCE</strong>.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {laws.filter((l) => !complianceStates[l.id]).map((law) => {
                // Determine a specific technical / legal recommendation based on ID
                let rec = "Mettre √† jour l'audit complet de ce registre ou proc√©der √† l'inspection imm√©diate par un organisme certifi√©.";
                let recDarija = "Ÿäÿ¨ÿ® ÿ™ÿ≥ŸàŸäÿ© ÿßŸÑŸàÿ∂ÿπŸäÿ© ÿßŸÑŸÇÿßŸÜŸàŸÜŸäÿ© ŸàŸÖÿ±ÿßŸÇÿ®ÿ© ÿßŸÑŸÖÿπÿßŸäŸäÿ± ÿßŸÑÿ™ŸÇŸÜŸäÿ© ŸÅŸàÿ±ÿß.";
                
                if (law.id === 'L1') {
                  rec = "Nommer formellement un agent de s√©curit√© civile et consigner la responsabilit√© civile de l'√©tat-major.";
                  recDarija = "ÿ™ÿπŸäŸäŸÜ ÿßŸÑŸÖÿ≥ÿ§ŸàŸÑ ÿßŸÑŸÖÿØŸÜŸä Ÿàÿ™ÿ£ŸÖŸäŸÜ ÿßŸÑÿ≥ŸÑÿßŸÖÿ© ÿßŸÑÿ¥ÿßŸÖŸÑÿ© ŸÑŸÑÿπŸÖÿßŸÑ.";
                } else if (law.id === 'L2') {
                  rec = "Renforcer l'a√©rage forc√© (d√©bit minimum 50L/s par homme) et syst√©matiser la purge avant toute reprise pour bloquer les risques de ÿ™ÿ≥ÿßŸÇÿ∑ ÿßŸÑÿ£ÿ≠ÿ¨ÿßÿ±.";
                  recDarija = "ÿ™ÿ£ŸÖŸäŸÜ ÿßŸÑÿ™ŸáŸàÿ¶ÿ© ÿßŸÑŸÉÿßŸÅŸäÿ© Ÿàÿ™ÿ≠ÿµŸäŸÜ ÿßŸÑÿ£ÿ≥ŸÇŸÅ ÿ®ÿßŸÑÿØÿπŸÖ ÿßŸÑÿ•ÿ¨ÿ®ÿßÿ±Ÿä ŸÑÿ™ŸÅÿßÿØŸä ÿÆÿ∑ÿ± ÿ™ÿ≥ÿßŸÇÿ∑ ÿßŸÑÿ£ÿ≠ÿ¨ÿßÿ±.";
                } else if (law.id === 'L3_Water') {
                  rec = "Installer d'urgence des pi√©zom√®tres certifi√©s par l'Agence de Bassin Hydraulique (ABH) pour contr√¥ler la nappe.";
                  recDarija = "ÿ™ÿ´ÿ®Ÿäÿ™ ÿ£ÿ¨Ÿáÿ≤ÿ© ŸÇŸäÿßÿ≥ ŸÖÿ≥ÿ™ŸàŸâ ÿßŸÑŸÖŸäÿßŸá ÿßŸÑÿ¨ŸàŸÅŸäÿ© ŸàÿßŸÑÿ≠ÿØ ŸÖŸÜ ÿ™ÿ≥ÿ±ÿ® ÿßŸÑŸÖŸäÿßŸá ÿßŸÑÿ≠ŸÖÿ∂Ÿäÿ©.";
                } else if (law.id === 'L5') {
                  rec = "Mettre sous scell√©s s√©par√©s les d√©tonateurs et les explosifs en pr√©sence de la Gendarmerie Royale.";
                  recDarija = "ÿßŸÑŸÅÿµŸÑ ÿßŸÑÿ™ÿßŸÖ ŸÑŸÑŸÖÿ™ŸÅÿ¨ÿ±ÿßÿ™ ÿπŸÜ ÿßŸÑÿµŸàÿßÿπŸÇ ÿ™ÿ≠ÿ™ ÿ≠ÿ±ÿßÿ≥ÿ© ÿßŸÑÿØÿ±ŸÉ ÿßŸÑŸÖŸÑŸÉŸä Ÿàÿ•ŸäŸÇÿßŸÅ ÿ£Ÿä ÿ™ŸÑÿßÿπÿ® ÿ®ÿßŸÑŸÖŸÑŸÅÿßÿ™.";
                } else if (law.id === 'L6') {
                  rec = "Activer formellement les r√©unions mensuelles du Comit√© de S√©curit√© et d'Hygi√®ne (CSH des 4 derniers trimestres).";
                  recDarija = "ÿ™ŸÅÿπŸäŸÑ ŸÑÿ¨ŸÜÿ© ÿßŸÑÿ≥ŸÑÿßŸÖÿ© Ÿàÿ≠ŸÅÿ∏ ÿßŸÑÿµÿ≠ÿ© Ÿàÿ™ÿØÿ±Ÿäÿ® ÿßŸÑÿπŸÖÿßŸÑ ÿπŸÑŸâ ÿ≠ŸÇ ÿßŸÑÿßŸÜÿ≥ÿ≠ÿßÿ® ÿπŸÜÿØ ÿßŸÑÿÆÿ∑ÿ±.";
                } else if (law.id === 'L10_Statut') {
                  rec = "Organiser des √©lections transparentes pour nommer les D√©l√©gu√©s √† la S√©curit√© des Mineurs de fond.";
                  recDarija = "ÿßŸÜÿ™ÿÆÿßÿ® ŸÖŸÜÿßÿØŸäÿ® ÿßŸÑÿ≥ŸÑÿßŸÖÿ© ŸàÿπŸÖÿßŸÑ ÿßŸÑŸÖŸÜÿ¨ŸÖ ŸÑŸÖÿ±ÿßŸÇÿ®ÿ© ÿßŸÑÿ¢ÿ®ÿßÿ± ŸàÿßŸÑÿ£ŸÜŸÅÿßŸÇ ÿ£ÿ≥ÿ®ŸàÿπŸäÿß.";
                } else if (law.id === 'L11_Secours') {
                  rec = "Acqu√©rir des Appareils Respiratoires Isolants (ARI) Dr√§ger pour le corps de sauvetage et faire une simulation d'asphyxie.";
                  recDarija = "ÿ™ŸàŸÅŸäÿ± ÿ£ŸÇŸÜÿπÿ© ÿßŸÑÿ™ŸÜŸÅÿ≥ ÿßŸÑŸÖÿ≥ÿ™ŸÇŸÑÿ© ŸÅŸä ÿßŸÑŸÖŸÑÿßÿ¨ÿ¶ Ÿàÿ•ÿ¨ÿ±ÿßÿ° ÿ™ŸÖÿ±ŸäŸÜ ÿ•ÿÆŸÑÿßÿ° ÿ≥ŸÜŸàŸä Ÿäÿ≠ÿßŸÉŸä ÿßŸÑÿßÿÆÿ™ŸÜÿßŸÇ.";
                } else if (law.id === 'L12_OIT') {
                  rec = "Int√©grer les chartes de leadership participatif OIT 176 dans les sessions de causeries (Toolbox meetings).";
                  recDarija = "ÿßÿ≠ÿ™ÿ±ÿßŸÖ ÿßŸÑŸÖÿπÿßŸäŸäÿ± ÿßŸÑÿØŸàŸÑŸäÿ© ŸÑŸÖŸÜÿ∏ŸÖÿ© ÿßŸÑÿπŸÖŸÑ ÿßŸÑÿØŸàŸÑŸäÿ© Ÿàÿ•ÿ¥ÿ±ÿßŸÉ ÿßŸÑÿπŸÖÿßŸÑ ŸÅŸä ÿßÿ™ÿÆÿßÿ∞ ÿßŸÑŸÇÿ±ÿßÿ± Ÿàÿ™ÿ£ŸÖŸäŸÜ ÿßŸÑŸàŸÇÿßŸäÿ©.";
                } else if (law.id === 'L13_Loi49') {
                  rec = "R√©aliser une simulation acoustique et sismique de dynamitage pour mitiger le m√©contentement local.";
                  recDarija = "ŸÇŸäÿßÿ≥ ŸÖÿ≥ÿ™ŸàŸäÿßÿ™ ÿßŸÑÿ∂ÿ¨Ÿäÿ¨ ŸàÿßŸÑÿßŸáÿ™ÿ≤ÿßÿ≤ÿßÿ™ ÿßŸÑŸÜÿßÿ™ÿ¨ÿ© ÿπŸÜ ÿßŸÑÿ™ŸÅÿ¨Ÿäÿ± ŸÑÿ≠ŸÖÿßŸäÿ© ÿßŸÑÿ™ÿ¨ŸÖÿπÿßÿ™ ÿßŸÑÿ≥ŸÉŸÜŸäÿ© ÿßŸÑŸÖÿ¨ÿßŸàÿ±ÿ©.";
                } else if (law.id === 'L14_Classed') {
                  rec = "D√©clarer l√©galement vos installations lourdes de broyage en Pr√©fecture au titre de la 1√®re classe.";
                  recDarija = "ÿ™ÿ±ÿÆŸäÿµ ÿßŸÑŸÉÿ≥ÿßÿ±ÿßÿ™ ÿßŸÑŸÖŸÜÿ¨ŸÖŸäÿ© ŸàŸÖÿÆÿßÿ≤ŸÜ ÿßŸÑŸàŸÇŸàÿØ ŸàÿßŸÑŸÖŸàŸÑÿØÿßÿ™ ÿßŸÑŸÉÿ®ÿ±Ÿâ ŸÑÿØŸâ ÿßŸÑÿ≥ŸÑÿ∑ÿßÿ™ ÿßŸÑÿ•ŸÇŸÑŸäŸÖŸäÿ©.";
                }

                return (
                  <div key={law.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-[8px] font-black bg-[#E82127]/10 text-[#E82127] border border-[#E82127]/20 px-2 py-0.5 rounded-md uppercase">
                        √âCART : {law.title}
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
                      <p className="text-[9px] font-black text-rose-600 uppercase tracking-wider">ÿ™Ÿàÿ¨ŸäŸá ÿßŸÑŸÖÿ∑ÿßÿ®ŸÇÿ© ÿßŸÑÿ™ŸÇŸÜŸäÿ© ŸàÿßŸÑÿ™ŸÜÿ∏ŸäŸÖŸäÿ©:</p>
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
              Acc√®s aux Textes Complets & Avertissement
            </h3>
            <p className="text-slate-500 font-medium leading-relaxed text-sm">
              Les fiches ci-dessus sont des{" "}
              <span className="font-bold text-slate-900 font-tech">
                synth√®ses op√©rationnelles
              </span>{" "}
              destin√©es √† faciliter la compr√©hension imm√©diate des obligations
              sur le terrain. Elles ne remplacent en aucun cas les textes
              l√©gislatifs officiels.
              <br />
              <br />
              Pour toute application juridique, technique d√©taill√©e ou audit de
              conformit√©, vous{" "}
              <span className="font-bold text-slate-900 italic">
                devez imp√©rativement vous procurer les versions PDF int√©grales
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
                <Globe className="w-4 h-4" /> Minist√®re des Mines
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
              Seuils r√©glementaires officiels pour les gaz en milieu minier
              (Arr√™t√© 147-08)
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
                      VLEP (mg/m¬≥)
                    </p>
                    <p className="text-2xl font-black text-slate-900">
                      {v.vlep_mgm3}{" "}
                      <sub className="text-xs font-medium text-slate-400 uppercase">
                        mg/m¬≥
                      </sub>
                    </p>
                  </div>
                </div>

                <div className="bg-red-50 p-6 rounded-3xl border border-red-100">
                  <p className="text-[10px] font-black text-red-600 uppercase tracking-widest mb-2 flex items-center gap-2 italic">
                    <AlertTriangle className="w-3 h-3" /> Effets sur la Sant√©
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
                Conseil d'Expert : Pr√©parer un audit DRE
              </h3>
            </div>
            <div className="space-y-4 text-amber-100 font-medium leading-relaxed">
              <p>
                Lors d'une visite de la Direction R√©gionale de l'√ânergie (DRE),
                l'animateur HSE doit avoir les documents suivants pr√™ts et
                class√©s :
              </p>
              <ul className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {[
                  "Le R√®glement G√©n√©ral d'Exploitation (RGE) √† jour",
                  "Le registre du personnel habilit√© (Artificiers, Conducteurs)",
                  "Les rapports de VGP r√©cents des treuils et compresseurs",
                  "Le plan d'a√©rage avec mesures de gaz hebdomadaires",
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
            Priorit√© {flash.priority}
          </span>
          <h4 className="font-black text-gray-800 text-xl tracking-tight leading-none mt-2">
            {flash.theme}
          </h4>
        </div>
        <div className="p-3 bg-slate-50 rounded-2xl">
          {flash.theme === "A√©rage et Gaz" ? (
            <Wind className="w-5 h-5 text-hydro" />
          ) : flash.theme === "Risque √âlectrique" ? (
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
              La Cons√©quence
            </p>
            <p className="text-xs font-medium text-slate-600 leading-relaxed">
              {flash.consequence}
            </p>
          </div>
        </div>
        <div className="space-y-3">
          <div className="bg-emerald-50/30 p-4 rounded-2xl border border-emerald-50">
            <p className="text-[8px] font-black text-emerald-600 uppercase tracking-widest mb-1">
              R√®gle de S√©curit√© (Action)
            </p>
            <p className="text-xs font-black text-emerald-700 leading-relaxed uppercase">
              {flash.action}
            </p>
          </div>
          <div className="bg-amber-50/30 p-4 rounded-2xl border border-amber-100">
            <p className="text-[8px] font-black text-amber-600 uppercase tracking-widest mb-1">
              Point de Contr√¥le
            </p>
            <p className="text-[10px] font-bold text-amber-800 leading-tight italic">
              <span clasxúÏΩks‰Vv ¯]ø‚VZV%›ÃdÚU*Q≈™»"≥T9Õó2…Íß¢&@2ëê|àbÑg◊Óµ:b∑#<ﬁçXÔDÿ±ª-ˆé{√„ôhÔÃ|2ˇDÈ´˛Ä˝ˆú{/Ä˚ê$U*u;be∏˜qŒπÁ}‚-gË≠÷ÜQc°ˆ¯_˛ÊØ˛ÁGsÒÿ=&áÅ7·(â¬`'ÙG…Â;D¯<ö?~G¸È˙'˘Èß„—‹0L¸p‘‰Wf>|ÁÚùw'£^%ª«ﬁ–[˜ºÒ∫‚’/‡ÅØÃ¬óp¥Ñ1|Ω\!Ÿç“E˛‡ÿs˚Œ°óú”ˆÊOØê˙Y}LNBﬂÖ7Õ–ñ0ß8!˚ºÚƒ{·{ß≥$ˆívˆÛ%Y%ìÿÎ'N‚=¢£Æı;[˝Ó”ÓF∑ﬂﬁÌno’»ópmos≥›˚˝æ€Y{æ’]ko–_ùè¯∑è˜∫?ØAèÎZ3ÊC˘|‚—ÑëGGÚq˙K»h2<"Ët4	Ç«u¸+v8££âsƒzÿ‡?§jœztLÌ^Ü?†y÷ﬁâ„p‡√cÓÜsC≥çˆO˙Ø÷€ªÌÊ°$^TØ∏ít9Ë“7Ô»	û:±◊u„¶?◊ãÎA”wgfŸŒ¬ﬂ»K&—à‘ŸÊ√¶ì¿UÃ°Œ5éÒ Úº98jƒ†±‹"áÅwFˇ4aPK¡ËbÓO»sœqa˛d.FµOËÊÙÿO<2n< aO7“/ÏÛ-˛xl7ﬁÊG>ùƒâxﬁ8íS¸|vNíp‹hë/`T5∫ïóÍΩ9„∆RMBêÉIíÑ#	áJ·-´\e^0n,ê„ƒãVƒeä¬…»ı‹∆Y@í»≈>‚P√	Çö–œck€Qûnxáâÿ˝icô√ˇâwñÓóZ≠ôì1úÕ@∫&!=ΩÇ‰CÏõˆπˇ¡¯Ï%9b“8ú¡gÏM«Ání…xÏEÄ#úƒ‡3;Ë(%5πg  xﬂQù´Ùà.˘⁄Ò¢6î‡HõÒ ŸˇË8!@˛Ö#œ6öƒOO ÒbU⁄h&ÑüyÇ;~Ñßç≥Ü3IB2>Äã£Q&Ç'íu±ØôŸúLÕäTj6%R≥úFΩlùq]öE˝h!•ûueÊ&P∆œgﬁ˘Í∂∫‘neêŒË±DoÈãÄgt>£7ÕóÊ‚ìÒYcâåœDÿ7Bò¨\!î\ Ï<ÿÁ”»ìw/Ú≥Å¨ÆÆ:¿'§ñ!Ö|-£5Ò±„¬.›Y!5ãtº≠]~¢ŒRÖ-ÿÃìÙÂ˙·Ûﬁ{p—É9¯Å;8ìöænbÈQÖ-{◊WÒdx}U‹D8—∞—Æ78ÖAx‰{≈Ì¯Ÿám6B?.~òÇ}œ<ÌY≈ÅÉeV¯)¿ãâÂ∞ÙhôßGƒ–]L[ CÁ¨d¿i»ëÌ¥qg,‚‹ÇH…µG˛6r'Úbo4»0tëÑ:æL∞T2n£åYèrﬁHY	ƒ¨Z¨lπÚå?òvÇ’ã4˚…˘
i;0p‡ÉZÕñ…•∫¬õã‘f>k3Ø7Œ¸ƒÚÜ˘fÀa’éù7 #Waø‡Düœœº˝≈»æL1∂çÒ˙Iy6"'¶«æÎz#çûÎoŒö~ÅoŒáØ∑¥PÒîÖA(£ﬂ·Ï≈ÔÖåí˛∆w‹åÒ(jœ"„E‚9auŒk–Kˇÿ˜wÌÿ:+±Åçx(Ó
!u2ßÒ¬Õ„Ì‡^ÑMÆzr√B‰ÙﬂO8{
Ê≥∫ì¿#ÆG™j˙ÒÇe$≤#ê}Ms≤Îƒ´Ùb⁄ÂÏ A†Th.ãªÖ‘ ◊9¶¨GÀâù~Ù„9)ìÃ„ƒèr:?∞úŒÛ≠õœÔ^§¢#£(≈∞£òQÅì‰ƒ ⁄èa·‚ÉñÈ$N?vhy„ª˛µ„«VË0ùZw≥Ì∑k/⁄ﬂ˜^¨;ëˇ©s£ç∞“;_‘Àè|•	ßOöÒÿâ|˘•Ò]%Õÿ,ftÜ í~$Êîo7;öÀÙ\ÃéÆ#∏5NO≈ÖÙ#¯ã≠tõêÇîüè|Äé≠{É0b/ò€(±S3}¯@˚¬`ÇBÖÎ)6¸{⁄x∞Á«·H iÂ≈ÈÃœÛs$ˇ}FìàcTX¡DΩ‡ä®s¡(8Ã%“@jŒKÇEÃ◊L:¨√08ÒJ¥ÿN4ËÛ´-¡ÚFÓ$¢≤BãÚEgÒ¶«Äê˝œ'N‰…ßÒ\MANπÒi\â/≤sU¯Ö*ËzÎ
ç®kˆ[Õƒì·*>ﬁÆù?Öè§àÎ~<'Qå<EpüKìàt~∫÷ŸÿËl≠u :¢˘˙∑Ø˜˙◊Øø&ﬂ¸˘7øx˝ü_ˇéº˛ı7ˆ˙‡ˇ_ÛÁØØƒﬁÏáÇ¶©’nW‚)ÀVI”˚–néÅ‰ú
g≈b@  ë∏¿π“OÇò"©Æ«)}YÅíI|UuUì˙ô(º¢’⁄/Bë»Nt˝¿¬“ñ∏˜∞”∞Èˇ 0p≈∂˝ø|ÛØÛÕ/ÒÁÑˇ”ÎˇÙ⁄$¬KÀT∫îÖh_~{\–µ»å–ç»ÿ˜0pEÂI™dC™rÊπú]'„»´†õG^ÉkgåLÌë%Ï5N‰ ◊èãY¿Z‡«ı£UsüQ–Ç$*XÍ¢.⁄Ï)aÍIQÿz•R¥Nˆ·Pò≤ﬁ∑ÇÑ}˘.¡?(a«çy¨ÛüîjôeuΩØÙ≥…›(ë.i« êF@‰HîÜÉÛÙTıQ;¢d7ÚJœ†Æ«„úlx1È˘ÒÁœ&èÄ|Î|
áè]^9^™zÚßÎ¥X0Ó+†E~¸YLÕu¸:K|£zY@!\Sù≥_LM ı%¬u∏cÀ≠πeI˘°hìªãs⁄”—7•ÁPÎ¬'?"Û∑•˚F*™ö±÷ÔW◊nhŸ®äŸê‚≥f∆*˜ñSò7KRÜ„Æ» U≥≠˘—¿N@òDrõ÷nÄ˜∏BY®P´ıÜË Â|(å‡Ô∑É‰Ãb1AHü˚nâÇ IÂ¯ñ“‹€∑ï.XoT‡>∆I„a
âfu∞±’(HÆ€—Ë»´v’π˛Ä
öT‹Ò"T'8h§™ˇxßœX√Ü˜•W<8Æ≈BÀE=¯lÏs∂ æïÇ2PNLö¥Â5¶(øX`Q¢{ƒ©∑b‹ùoµ
\1‰œ›h8r•™]ã[E…+ﬂú/∏ç&Aı“TFõ*É<qÇâw„AR-)#ï..™ŒpŸ8$˘G7$÷¸È»ì·–âŒ+é·ÔB´≤…€T3√ﬂÜ©„ﬂ?K±ôñŸ`©%O$D∂√dëÊ`‹»kÍ„˘[¢q±≈u„~'éë˝Û‚ç»”»;4Ôxﬁ8:ù∆§Ü≠îê∑ÿPáûÎOÜ6ıﬂ˝ _∞âêq`=¬¯∆±à|˘%W©¯Ë"ÎN®´âÄPÇtG
çè™ﬁ‘2ïpuëQ∆%î8q¢djèÇEí·°¡:o®ÚålB™¢º‰%Êå"•f’£W◊ıﬁ˘¬3≠;Rëêµ(ÁªÙV|¶UgŸñ∞Ï©á%ég‡=TÿÏ∑^öú+Ô&\∏ísÒ¨öÌ˚Öh´´å œÇâ‚˚Üi≥Úbj∏Ó]}ƒ<jÄmy[†˙öy£ﬁ$¶ﬂ4ﬂÄI,Ásån®l¬ÎùÒ7f%V5ø8é…t¿¢«µ∆«ë?˙¨aüÓåe$ÇéÒœ-∏˚Üﬁâïy±‘ ºß˛œ¬	˘Ò(<}BÊ»ÜG˙ŒâÔ}—8	'1ybÅ6åö˘#ë!g‡ßƒ;Æ∆ë«ı]$éÒ“,“ZFÙ˝àH≤˜ÚTBRÇûŒx¯UìŒ¶ìŒ*ãIgﬂôòtS√ŸtsìÆk·v.ú¬cSB?ZO¨gÓA0Ò“óﬁÌf+Ÿ˙ı’8œØØå˜m4€ÇŸxè‘ø,IáCÖå˝ó3L9ÜógâÔûÍ«
µcL7ÊûUÒ!îHµ¿o∏≠\ÜŒx"À^-qá4Æ7„ÒY∏ïUg’›åÚBpÇÑ)ÒÕ/à„?U`•ë7ùπ“’Î¬…¨L¨êYÅÌ)VÂózeŸ2éI<ØË)óP }wÕ3ôn”?@™Ù‹èì0:∑R&„<3“¥y}ïáÆ›∏∑9'é|ódIcüπæ~Ù(]ü9I
4P%ˆ`ÅxÙÖ)€T˜6ÜÙ•‘%ew5Ëc#êr˜gq%YÛŒiGôıO’≠è¡ÂÌ# w«sÊëoSÒõ4å˙á◊¥ŸSﬁ'¿s‡z‰ÄtFph:	ò6jfFYeü:Ùë”•#‡∞®wƒWËû¨™Ø;ÙGÆç†…√†{/ƒ1Õ–ánú|zg÷π/KÒÚ˙Á.âÈCsgT¶ôÿ;∆‚dÅØwŒ∫Q‚©Ü∆â$º–nÍ1Ö‡bÕï¡-£¿π8'‘7w-∆
d„˙
»Ä]UFV≈}cJÉré#O8∏#ò;Ü oy†vO"vøB≠)ıó∂qHlÙÖ⁄“Ú£Œ¶T´Ó	0mêBzîÍäòiSq_\o‡£óy?≥Kïl)FÄ^_E4z9<¸#'	˝»#ŒÑ+n1†ázêÑ¿ﬂ¢7&õ˛˛z	<tÜ”=˝®üI|}5òD~r}EF‘£√AÒÊ!	≈äÓf¿DR/uÚ´Òw«dÌS± ò˛ÂÌ7 ≥˘Ö<BæÑ`y0∞ü‡WπÅﬂ/1»1é«,¶ºπT1∫`#ÚGîê|AÅé¡jO·hBÃ"œ¬0ëí«ËT`ò`®VÅs◊ÇÏ $ßx©Œ=/Ÿ4Ø9Òè¸Äzm°≠e&Äö·d¯^4‘WB8zw˘!˚ÕÇ÷‰sdN¢ãQ“|Ã±m)µ°√•»°c7úo6ßùÁ?[Ôm+õh»Õb|?⁄T?∏’€7ª[ù~…€%ÚcOUeŒQï√5MPÖÃÛSqàŒRT·≠·˘è'∞°–≈˛À•+§#Øñ‰…ö≤
v®v“Oº1ÕÛ¥ñˇS=’[bf®8K,•%ïR<O{^<	ˆtˆSjrË±'5Û8<w{åscM•K”§±Ú„ˆ(>ı hG›ÏßqYªc¿¿cØ£—”tXaiEô$‡¬ù¨€Œq≥£C:ˆ1ì›ÀGSO¢â«o–AÓ∆ w\‹•óMXr<+Y√ôLIwÉ9?”··ﬁy∑à≠ó⁄∑ 'pn ÑÑWíGtÕ¿%«§äo@∆˛n”Jd;•/F0d‚¡iûâ´&¬?É~mﬁ8±&”Y∞’@r ”†¡Sd”Iéõî_´≥Æ»ú∏3‰OpkºE¬2Õ•ôTƒsrä*Wµ¡fÀÂ/¡j[≈UŒÍ&ÛbTﬁicqòÍE%<3ÕS™æ <√Ú¿Áw/ÑçyºJﬁoÒ¸ ¢?ÜÊ€é!v‹O)ªüƒà°{"	7æË_˛ÊWø†Ω˝Àﬂ¸˚øÆâÇñqK:i¬Ó6€Õπ Ì"ÓÑ‡Q FJ∂0!{∂—#8’¶L)
Lˇ"Ê¨π–‡í‘ÖEª¸„i∂ÒN•LSnñ~‘¯mo•Y¬>?ªæÇÓ†SD›òtŒ†ABÓëh0:◊øM"?ˆæ c':tÑQûa©öx¢óúÖj l, œ”p4B£»(°>M≤Ö›Rc<êÚ§¨ëãØÖn@VC¡	y2èsr‚ú8Lñä–x;Á^‘,ÄL-7àíD÷f…‘U$√¬"≈oÈ∑Ÿ1d∫Q@ˇ≥á,ß ˚H“Ñ$Ã≥ÃZÁçebÛe…H‚<'âïÚï‰Næí~j° C¢x=∫Ω(BD éspˆJŒ'¢ã&tˆó˘ôÕèÂîÔ#°<K¶ûwj
]'’ò7OÃafVq›8¬@¬ﬁl∂"WÇV	O"ô$	k+ÛËˆ§à2•†ùQÂ+õ) †3µiJÂ”«y˘l‘Ú·§åü8U PßÃT≈=íVpd¿ó)	«‚R~
Ê -5j]íågnñ˘Óñ.Ú¶h¶”≥ÿ§öj∫Ë·)ÔßÇ1Õœ˘q≤x\Z≈lÃ‘˙)Q„vÖêK.fìCe?^cú< ±≤ÈYßØˇ°±ìî®
Ω»Ú”á≤Ûü≈PòÅ”hp·@:<ng$ª4Mß&VQy®8EgJ‹Œ gcßXVL@´ S9cÆ#Ôö,:˘§7ëg»ˆœxüräÎ0≤[íœ±Õ®±"Ï´Â±ÓΩû{Ê€CƒV≤F9
äÏ8¨}ò⁄Kû7ÃsQœP™ıV%e)=U„°#Á_ﬂ 5¶9Ç•…<“ïüGıÒï≤‰^ˆlM÷≠Äòî»åË€l/÷IXryïDsWÛ7`†6élu‡◊ΩÚa˝¥dHE!}∫1o´ƒÍ«Wˆ[ôã8ﬁTZ7ê?ª¬|^”kO°.œ(bÆ±fÈV¯ZÜ\w≈”Çt-Ò¥K[.∞3∑$aÙÚ]jëî=~Ç9{9£◊ü¯(Âhôç _Ñ>e•3X’B”|‰=ö∂GZIÃ∑§e ó∂?øïSeıÌfy,Ûg]T≤NbX©U‚4è2ŸiÆ¡C_~I.»»¡≤µ<ß◊Û~ß6K`r≥[CıU~‚c€∂;Ùë˚øwØNªG®fﬂx÷ÎfiÍ°ıÕÓ÷+Ïﬂ'?ÂíâÙ≤g˚{;ùﬁ+⁄¢¬”ÏπQ›Jã<x±§°eÙÔÏø|\Ô∑üuvˆÍŸFªˇº”'aòöÓ¬ı]o8FÍ+Ù∞ªΩΩ!µ˜xÈZ¥AÓ»P’{Ílı∫kœ;ÎØvüw6Â¡ƒû°{,\Ò´§0ÆIÂò’Æ?9ÿuÑ⁄ÏÇ°˙√NªﬂﬂŸÓÌ“Ú	ùü¬öÔvÈ˛§ŒÙ] ˙≠€ﬂÊ5ÚgM
s:-I_NØ¿ ËkãC’üCÉπ9BèÅ™Dd‰ùíCœAèı7?£%˙ ≤“ÎÛÀ“"ƒI‰Ëq]Ñe@ˇ›ÌΩ>ûµËû4)
Ã»Û*ÖΩ≤˛˘+•kwˇæuòπˆB·¢ÒçÏ¶Ωb¶E¶p“˜Mª[ÃV˚GJÇ†˝íâ/)èeŒX»ÜXd«p£¥:H÷m‰˘1,,R>˘ûrÒ∆sN{FC©gº °1„¸]I-B¯:^úi&!†\üÓ!¸ä«Åü¿V÷fˆ[/ôıügpÄ„/ˆ„°‡ıD∏Ã…9œ7œó6^!Q…cö@2xq,ÕÅ_ìÁ §‹§h«ÙÖI@è@7}j¸ ß¯»PºË◊ƒı Hr3Y[∏`z“N\/8lùÛ˙|kã∫¸ı¯eØœÀ—¨…◊¶±Ê•ÿ”çC	_‡∑ˇÃDms'íò¬H‹ÙÿNπtaÄur›ã¬!ás lîB∏”uN
¯˘¯íu∑∏j˚/E3c‰ã(∆8ˆ›µîáPzç#¡l¿Ã»uO†t≤âPxQ;ÕäÒ õG_ã_∏‚o¶çf”æπ#fm»MFîı9ìÒˇ 8Ã˝ÊOøì˛eVAË∞sx`T◊›∞3uﬁÏ0Ò¿æyu√cLg;KˆÛµxôü®˛pÇlåK˜`Ï‘nx¯4Bå`ú4@'˛‘*ŸßØæ ÈZª@LÊÅM‰ø9…;ìË»Ào˙–‹¸ˆˇ¯’?ˇ„ØÚÀìQ"ÇØ4£¶nMÈV®[◊$éøù†‰‡zdå]£€VNíÎØGÃ‚úxËè0c)@Lsàèœ∑ZÃ"‹qJû¬Ç6Öèú»ıΩ˘»˘Bõ¡ø¸ÕˇÚwSåüöÎ+îTáy‡À≈´å}G_¥#Á≤∂=∑µΩÄ3sÔ{g„ ‰÷ 4∞—‰b„Œc∆‚:~‰ÕkQõ◊&µ"ydc{w€0±ø˙K”ƒ(A5ÃåÇLF;»'9yl¸#Ê6GÆØê<Fò	Ä™ ùhH˝Ú`CñöÑ‚~˚ßˇªwvÏL‰9ΩCJ‡Ë …9˝]i≥˙aV“ãê√&>7BêΩ◊ÄÜ¬aö’ıb¸µ|w&˜5<§…o‹ÿ°õ;UÛº∆ò<e&M<=GÊ≤=rô0  KŸJ4‚b<gÊ˘z√π%Yπ™w Êô™ì≥¢tôËÇ èõ•Lf6°Ñ0~"æAk¬M…ØB^=8TÑ»'mœ(=épõT¥æíxSaqÂÁ•ïº¨{*¿‡tÅÇÊ¸É*èoµá¶Àæ¡£c'äΩÓ(—:\r*m∞ìˆ¢m8S¢eº1ùı‰`Ë'4„|4 u æ=ËAπˇíraÛΩ4w‰∫wË†Õ[¡∫ßJ)πoWˆå(j4ëkƒgíÑvwÜ<‰å|-LS‚}Ø◊ŸÎÅú∞·P°Ñf{w»¿AV¬˜†){ì÷7&◊ø¡”ƒuF1œáX≥ñ19¢˜0Ê~N\ÍX'#\§- pÀ#Mü°|e+_πÌ#—Lõ 6∞≥¿!Ò˛ÿ¡™„Ë˙äˆB\8b”i‹w&¿É˚0ôyt≈ä—c¢ t`1È¶Øh~´9_ä2ÖƒW5Ú#∫ˆÕQx
‹ﬁèHç^¢˛^áAFuÊ˙Ö√:˜Ûje¬òÿ'≠Uú”≠Ù)&Nj{üﬁÊuFU‡bÙ&Î°›√1ÿñ˘V˙h.GñÔe6¿çø@·gí¿Z=kwwkŸHºƒÒÉxE`ØΩx¨àat÷\‡Ô‰Ä	eı÷,YÄ5•‚D-w¶èXŒÈjΩ“ƒœOöüƒ‘±‰†÷[û∂Zá˘ÛEΩ"ÔK‘E˝7¥ë! ‹8ﬂÖq
≤ú¡âÖÉı‹Ptp\W’z
ƒπc®"Ïã~éÇ	4‹ıá0ÊuŸπ«–£Ï\c–æà˛9 ÕÃ/sáG—ÖDñgrëﬁ(æò&!•9¢∫!=íü2≈¬7dRîı∫‘◊‡ÅËç)¯yä–ôL®ì]5•Í¿Ÿ.S≈(°á‹»¿+´
’î$e+[∂ÙÒ9’çß–1M‹ôCÑdóï
€“ÇÃ‘˘ó ŸÚSËŸrN0áVA∆‚`ΩT-sõM ZgÓ,»ÎÃ¡˜Ú:síùﬁ˛∑ˇGÎKÌgãÔøú[j!‚/3‰€©™¨ÆÕ¢ò69NŒ4≈eà—ÉœéË®∫CÁ¯ìI‘ﬂΩ8p‡úâ:g/≥/g>ô56Î˚_ ⁄p@5Û#;!ñw†ÂpY<G˛pf,ÒJ“#ˇ±4õò0I1§ì%éòE´3Ÿˆ·wïÀÆÅô8C7
«Zi®∆ë=Ã˝l{Ïçà!∫.≥ŒkÜ7’cVò2TÏ381C®≈ÿë}f∑ßìYy’zµ0>{ı˛èé8âËÕáÀ3/µ∞`¡0DçÒsN–Í¯·F>¥–…c’Í˜s=ÕÁﬁpñî¥JZ9GÂ‹-m–’´%mÜiÏÑûﬂ$áqÚOø#»p_◊˜HœO&^fU° {ˆ©–¬®aëaUÖ—KàáëˇÃ∞ˆº0^*ÛÀ[–ägEäëx¨v±-.ˆ•…\060≥ºa‹”Å‡%x∑7Üe™©±}ºMntÀ1;oÍ)Ï«û≠1≥ÁÂUÂ≠≠≥˛ÂÌû°ãªµ=IÄ≥5CSaﬁ Ôë-ÿlOmÒíß rLéFo0ÍöæÊËe´∆Ã,†u÷»VëŸXèY®Fi¿zÓYjE{Ω≥rr& cD^’Õ‰&⁄t©PÀ&°=G*‘qF*jpÄ|ﬂúÏ%/Äà®ØDıfæUÏZÂCÅçÃ„	†Ps!à2’≈I•,æMŒ:ùKëÜ|ÑNê22O1ºÚB⁄™î@ÄGô[øìŸ%üüV„RºÅYp	¯ÖárJß‘√ìO”T%êV\¶%±°V™êª¥(È˜4á™G˛h<QùìÛ1?ñ‘]íy«òô'Z≠ı:kœ;=¸üÏ¥{ds{∑±∂q˝’,Y{ﬁﬁ⁄Ì¬ÂÌ=≤÷ÎÓ^ˇEØ”l6’ŒtW&ë©M„aq^cç“ﬂ2ÛKXµkô9@M_kTF
af+ ö)√¶·Q ¿Ω1ê:j˙ZÁÂ >Yﬁ	1a)Â:WƒˇH?ÛàpDáM«ë5<9Å;'å≤“≥VaÁKíV…Gu˚)ô_!)íHgÚÖF˚l»T\êï·;t\Øì0#
ÕO(ˆ<ÿ7¢]¿{dÃôu,9Ü÷ëÁŒaR4r9hB”X§ïï•MÈú@ÆE1D*z™zØ[ÂÊ@¨d¿PﬁoGÿÁÜBâ⁄ÿ*ö®
ä&õ∞œe1≈7êŒt7Iÿà®¡\ê!‡⁄˛=}¯¡É÷⁄K U˚Kà∫J≠VJÂ≤í≠w–í1TOî_\P=ÊÇnQñxÆbyÙ€ïV∑$ıOa∂†îPû•¨<«◊£ˆ©π÷tˇŸVZÛ¢î§‹∂æ∑BàGiö<K+Õky1êÍ@ÄFY{ù9~R∫W9áoÖL>¶êKÒÉÚ'÷x9G◊Wäwë;W§éˆ	Ÿr˚Nôb⁄@Óá+BùL)íKÖ;ø\ ™9EW3B⁄–·NÎ◊Tï-†*ŒÑ∏˜3œ≤Ü”'N%ô?Í<\ò_ jôdJ
JÒ1-L3í‚‰u•d“Zí ^8¬î3Ív’ÜlTrD‚ßÃE∆ıÍä—0$∞≈∏&’2Y®Z ¡ës©ê†_0W&v”Ô∑ÃrI˚0»‚˘G¨D´MˇŸôHuèÊ®Ù√ë:¨<òä…b≤MÌ¿R(∫U4ï?bò£‘±"§Â∞ñÜ9=PãE[ﬂc/¯{'Ëπ¥ﬁå!∂¥öO

ÉptY°D≥“Ø¶ºˇ∞≤`Tı3@·ïh÷BPQÅEâX]VÚ8ºØÈ1ƒâ“¶Î;\0∞ï%ô–Ùqn Uô–∑æ"ò≥◊≈’≤À6¢B6πÈ¡·,.Ÿ¡Ñù”8≥≤|plä•*”4›yÓC=y"(Ç”ÊØc„Mù‰ﬁ|≤∏Ô"s¨NDÒâÀM‰¥Ò µA$!h!°jæ˝áÙïpï´>‘Ó3VHœï¶ÛÃ (+±Ij<lI›òç¢πYÔ¶IﬁÂŸBÌÇûqLGpT9!ãÄJ≈ú*õ=u∏D«Rm°‹	AıQ‚{ë(LráùÛUp¶äa… \vFÃKÇ&¡*jp,çcöc$†ﬁæÁ£¡qé¸ò>@˝}—_ù @D¡Ûh≥aJ¶ô˘Œ—©>DÕ¶·—y$òƒ‹Ex,…QÕvƒEVWK»gÊj◊êjZeÂº JöÔài±TèπSqFI∆!~⁄ìz«äsîã›QÑ∫EOÿyñ“∆~ƒß˛¬øÀ°ï‘Å≥b∞KŒÇ◊.M•bçtÿHg0L´
É°yjè‘5”π˜áÜ⁄.«±M@|î√˘d=(í» DX8”;Jî¢PR —‚⁄ª«◊_=“9i‡"ùz4óOŸIJ¡n–ùÔn“lÇ‡yÉÜ;©∑·‘mIÆ◊®=ÓS◊∏¢>‡^dS≤@ £‰ t•“ ”∞≥çs¬ødT¨¨®ÜLB©ò	W JúRiEY“í)¨¨2˜£ƒU÷o…v∂.COÙm‘Õ
‰ïƒäD≈=£W	Î	ÈÕÕ;2r†ºgÙ€ºì!RøÕKÙ„∫Ao”Ê∑	F[Reìó∫a1äTûÃÁñ∫ò^ÊæΩ≈„-n∞‚"∫N∑\˛(G^√¨üü«≤…ªÊDÓVØÑKªe€`O≤à˘	ÁÙÚ˝N˜…Nã*cSÇh÷c“£ª*«†:%®gÚ1wj]X!õ€Î{ù>…\Ä Ï§B0ECÈÉB√(ÇàSó*ÊXa∑|ö≈´•Jã
mô<=ó4ˇ¨Qÿ»\¥t±Ïé3ƒÂµn∆Å—àÇ'ä∞X)√BV4aƒ‚vü4cù9≠¿>„ÖgôI˛Ÿﬁ€Ï¸õ^{›«j?ﬁﬁ[Ô∂Ò€”ÌΩF˚Á?ÔÙÿ3Ì≠~û	åÓæ!Ê6-ŸÜqP÷c›ñ»?Ï†Á=òÒOw‰“s9‰É0˜aÙÁΩπ¶˜‰P≥‰Y®ä%
-ØïR1M§`∏÷<∏rG©L[]úeÎHa‹Úå´Jr¨yçÚÁÂ åo0´¢-Fá¢›6gU¬èNùçÃ °è–f/5õ1á˙∏îdU*WÆa‡Eaú&˜rdA Fî±óR¿ÛydUŸçñÄí¿{é[ä…ü“$ÕÕ÷º^˙ {|◊∑ö|`~ÿéå,‘ÄMÀ‘“Vó«F¸Õû/jU=Cî‚FY‚'#[ó‘CÖ≈8Ï/,,#Á©M™í5∫§‹¥5Å*óÙ.<!≤FS‘‚€%•B˝œ¢Å;ÕwQ6rqtÖ∞ŒßQfÿòböUf'zΩXfjqÄ©Tôû«Èﬁtæ≈Ê[22!^Æ7‘J}Ê´#› ¸@œ`î,ƒwÓß3MıßeMm.%f≠¨DgæA4,≤¿U«Z™$√jxZ TÑ∂CåB®nÖJqGàÆøsèú
D∞ú}'ËLfÙÎX¶K`•üS†6áÎÂõ(/”·y∞+Uù`òxåé¬~;G6;∫VLm
èØg<xôNçÆc∂/çzôe+ÀGÃ∂x†{ÛL— #4ïUµãoJ‡Ïí˙m}«2Sf„ >tàf¶¡¡oy1	ì)áí}•frÁ∞,íE‡5¬(6RF[-(”ºçÏn1Ô)ô±âRK¨X-CA≈B©…ÎuÙ`»'–<MFæ†‘ømWj≤Lﬁﬂîñ´≈©≠‘d25T–\<\å†Ÿm¢»ã«·»%◊KNh≠™C*ËìcÉû›¸(Ì¥∏—ÙBã+ÑFu=Ìnt˚Ì›ÓˆVüÏÙÆπ€ÈìÎ?%˜;õ;€›2UœÙx'j"&∆J∏åπ«‚ÄóÍ¶w˝ê0ŸÔ‘¥ïÍt0Úéƒm˙£	Êj”5;∫1Ω∫∏Õëœ‘zÚ%1sˇèhê‘T«ÊrÒ¬‰8⁄µÒ•LR¢†±áÂÿeDÕ·Zù≈¨ú¥±&≥7&ÒJ8I(SÖ^&YÊ¯ï‘Ô˝Â¸ö®1Î?≤Ë)√çUùe÷ëGÌ§ü<€Ωò[o
EÃ=YKhu˚d˘¬”I4ÅóèçWÕ±ñÁ$£˝úø≤@îìF√õèÒ/A•x÷/~∑°#Òc¯C‰ŸvØ˝QáºGvˆzÔŒˆ∆œ6Øø⁄moL›iÆg}ú}Ö¨Ìu_Ù:‰YwËÙ‘ùr}Ìcˆ/t◊ÜQnÌí˛ˆﬁ≥g0Ú©{Ãıæè≥Ø8ÃÌßÌç]XávÜÓ⁄¶œU»è”o–kÁßxÌ“Cä2,Î˜ëEÄ¥x∑1*ssÔÚÔâÄ2ûèE¬ˇ ii9ÖíoMI"ÖñUh§E‚≤P‰ïêÜ¨ÔıÆø*ÉJ•ìÂ⁄„ef⁄IΩÛ”µçΩ~˜ŸÃT}`≤ 2≤^˙ªÌ≠ıvo} ^`(Û¬X÷;ùÚ¥◊Ìè¶mJ/⁄tÔò'6<ƒÙGÃ»B‚êg*∏≠ˆ]
uX,S∆≥|™ˆ]∑€§i˚¢8È˘1VŸLJr>Ì∑^“Sèâ	,kÊÛ<ÙG~≥¶Wl∂ºIó¿n(+÷Ñ*i{™kÿı»rI«éE1™.'wÑ≠éìSjÕß“õóF2T5ãj_Ez˜Z`Ù|¬ò:Éﬁ	ê˚ÆU·™vßö∏¸µŸ`P0YÉÆxÎT—è&GS™ä´)ãã’≈:î3¯?+¨4ßÈÏ∫pûª…ÜB£oÑ¥œ<ö.ò;¢cö»#É˚Éº6AÂzÖ]y?Ø—	ÀàJÀÈ¢9jŸôpYÃÛùÑraAAæ¢1⁄lju;m-pÿ¿OaΩN˘ST@Çü¬˙˘(5ãCh%<µßM5 ÚRÊè—–Õ>∫X@Ÿbõg∆mJùÒÌ˜€≠ˆÀ’>Bù|iêb|ÓŒπ,AP=Íû∑Å9ı ﬁ“Í∫¡Ôﬂ)Pi©!+¡íXt£^8}Î{iÜ÷©#®´Va«rµ€ÁÚÆ!ﬂ‰DÙ~5¡ÚÊH!X£nÜ7@ªkçÂ¯◊Ë≈ö.›W¶5ci|9çùàãEˇj∫±a®0ñI∂9ì3 ]ÕjV©˚˚]ÿÜñV»3¨(÷«L}{ª›ç~ôàó˘∫Û¥J•Ú˝Y†y◊=‘zT*`P‘ZLÜ£ï‘ÏBÎ@h:ÖÛUcä=Hj|Ä±<&$5Xú
+Wó+¯D›˚{,È3õ≤ëPò”≈ºô¿M@ãëúCì»cZL˜æ?¿Ã∞~ÇEÈcåﬂƒ»åÜo¶q®˜=‡âD›Äﬁ∫™b∑h„Ç»Îâ0E-)R‡\AﬂAu3ÙIî⁄≠êPtpS—º·Â‘^Rf'met›ºTR$¥HÍ+$Œ±ãÜÏ3±Ê1¬IÍ!¬:["ÅÄbŒÊÙûJÜ•*RksòK)Kxö—¯ÑÇ‘5öøO‘gì+
É»“æí]∂
o!⁄â¬$Ñ≥FéØØXbÓÊæ˛[‚«ë?dã‹Î´qûÛ–åÎ´œ'˛ÿú£Á‰ß,qèY}çüZÖîkÆ·k	=≤†” CÛW⁄õ´êÔRÅÃ›ÆÅ3∫]„ß™Z∏\ë¨∑…Œ<áÓ≤ú3¨LÍ(Q‚&`æS^3«˘Ã#Àµ<Á.ÖWCNs!ª€í•Äu˛A√ª:¯yûëMœK µ*‚;J…ã÷|¬qI•±€ø±H{ªÏ7’©•Êeye≤ÌªqJ≥nıÜ~‘4;Œ¥Úl&≈*Ú2%y©†gˆ´V¥øöüµ˘ÄU«€›∏»≥öÕ‡;P
gJ5É…_”÷(™î≤KÇ˛R1ÓOK'í¶G¶˜∂Û£¿±?›Ùå¶íúÁ5‹≠V≈ƒHOiÙ∂^0…„À+Ñ'¡ﬂÓmvJÖÒ4õ¯›g8Ó0MÆú6q√¡dòÍÕ)ì2Ωqæ(°’8≥{µﬁŸmw7˙åøÒ„–W≠,\ç=`≠áu÷Æ,^≠îí›VV(cAJ∏ûñI,,ì>ã—z@Èö≠Öó<€|z≠’¸‡·K%Óm`≥$‘4v[˚ª
h µ5ÙØ/L™Gü-â„)¥J˜qùe∫[)˜}ﬁ˝ùE?a|ºı‘6û…tˆÒ‰Ä-¿w±T=H	GÉÁËõH\ïK´îñZ„Òœî&V∂˛øcva¨úÉÍ∆)%Ù"õ€ÎÌÃøﬂÎ|‘ÌÔvzôŸˆ35∏@¨°ñ≤+.mqË#´ÂèÄ7Z‰ƒÓ÷Àr#éXÃÑz<H%C Tﬂx´BK1N†~kËú5(≈=59ÌhÒ(ˇÂ!ˆ∫`ï‡o cΩˆ~ç≥y”PSâ>π=çˆv=Ú4ÚΩChÉﬂÕÍ'KçiµcîíHhY∫n+Ãgç1"‰éïc&ˇe¡Bâ≈\UÛ’8úDËOÍªÙ∑6Ë±ë	ñ˘ÀH.Óh–(hÂŒ]sädãJñ"ª∫8Aë›†+snjb¨j]îs›JΩ=ú⁄∂(‰ød…-q)Øøé…=√·P…ph–∂<Bgs`íYÖ‚’kÒ‚À™<°çD¸y“ﬂ$˝`ñog”ô2ù‚äΩ!o˚Öªå\bóêŒ È~‰îŸ€TË£Ø’ÆÓ§/˚◊êf≥)v6À]adœ}Õ[!˝¸k|ìñÑ±2§˝’⁄^ØˇLÊÛ{ç4˜F#Ìl¥wﬂ∂h$EÕ≤0Euü2 ˚∆h/°>tòhö2nQŒJ}âπ`\˙aÖ„–_œÊ„yüO¸»Z‚mß‡∂iôË5Õjy˛&õπAV§ÿÊº“ïÎˆº=‡∫"Í•æSò>Ù∂@;ö†@tC∞ÖSmıbﬁ∂Ÿ ‘¬›V´Ç•˜v@øê∫A~ü`üÂ{ΩC–œ›k«N{›Q¢∆"+–∫l®z–49%ôΩä≠ÿ±ÃÎ´ÎÀ5Wk©úº¸)Ûû◊ì.»	Å‹“cXI>Uô[lè`Zπ¿nV*_ÎòJOÊµ.ä.HÉm≤’¬∞û˜ÂRæwòøRÀ)âØ≥‰;∞X·Ë–èÜS.°≈–ÜRiuØ◊¢Z•T´π∞Bvz`”∞ÛÌı©˜7∫œZª∑Ω◊ÔlêÌùﬁF˚g3¢r3∂≈ÆL©Â¸ >/âd|-6	ªå∆•°ª2FÖbﬁì_¯ä3Ó9H¬cèf˝¬\ñÅo—|[¬ÑSﬂ‘ëïDıScu¢Á©õö ™V+A©€ﬁßPQÊ»#Æ¢Y?iGê\◊WT≥R©¶¬sø§JIR∑C⁄+’
≠•≠Æí¬Áp≈3ñ•È√√ÂI`~˛ø¨Ä∏ñÎ¨¬`MÁÿMãéR?o¬EíË3ìÆ;ëˇ©CNbÚ,ÚFÉ*˛ﬁY·Úe@•yëh \Nµ8@ìbÀJÎı3”ÜVlj¶Ÿâú
’ÊÉ£©]1™•'Ü…C zµÚƒ9¬∏%(”ÅbJl:dûıÁáıdπıvµ8€’Œ∂+ØÒ˙Ωo◊zª◊˝7Ì [fwæ^BX≥ßÃ’…Äñù∂ª~Ë°®ûVÚá]»ô±åVÿ]ûJVëôä·C›}µüy»zëoˇ√ˇ™≠™iµmÜbÖáXc5¥“˙Ó4óÙªrû≈:#è√©>3ª.¡ •Å\πÎöŸ§∆…'Ùh¢ú∏ﬁEs§'ÿú^e}ae-ÿ'¥›±JÓAx6«KÖ´ãÅx\=.ŒÓäÖT¬$±YÀáÛ" ¥2"ëN1Õ€»ríqŒ%82ä˛»Hg‚h∞ZõKW∆,ª8A≤*V”*pé1D0›Ë‡S¿C 
¿AXôj∏yq‹≤?Ç=≥LëwåïÌÑÄÿÁ´µQÿH/ô”köÂÔ©úû¶*ëy&Âì¶[\Ê4[¿™%Ÿ∞;2=:û◊fAÒ—eÑÍÅ¡6ŒâóΩ∫høÕî¨ŒYèÊéÁ+∫ˆsY8ìHÚ‚≤ñ˛Å§EÅ ∏ß1ˆ%Ÿñ´˚˜ò£?-do»^'G>uëà1Œ#MØ*P∂˘ ø¥]Ó˝R$èö{©*Ô—∂∂˙¬Çp&Á&©=nÕ7ã ~¡ÿ]
$À2¿[ã’
òP·˘éÙÛ©˜ΩÌΩ˜…:È7˙ùÔı∫ª◊_ôÀ/T&b•k/ù!ß;C‚a%èæã2µ ˛–ı#8˝í†¶Ì=ÿR«¿dë£”ç[J±;ß∂*vÂœ,J‚î6‰˛ä«Ï:ìGü§˘ ˛ÌËﬂéj3Oö˚Û,#ÿÎøˇÊ/^ˇy˝Îo˛Ïı?¿ˇø˛Êœ__ëo˛›7ø$ùüÆu66:[kKÕfª√∫’≤l Å‚*- 4p>u"‚^útÀnc≤6d>*{qﬁdÌ¨´f§b9Ø—¥.ò—MÙÓ˝vbª{∞·≈§GìΩÈÅü:ç]¯=¢±oç7¬ù‰ ∑ç∆èü∑w€Ω©)kÈ
W™ÑÍOãâÊ.≥Õ¡4ﬂÉ≥£Ó†Üä˛7g]ãõ“Pˇg U]ˇ⁄¡§ËÊî^∂``∏3	åº7	¸8i∏~<¿ÇjÀ*ÈJ≥πâ^nÄÃŸ–hËÿS†MG∑xæG®ÇﬂgAZqΩ≥≤‚Åœ£T·À«ÿÙÚ—\‡€Fe/p01˚ßUÆƒ°îb/Ö∂¸·‚X=À¸∞æUé
¡Ôõ?ˇÊƒSıõ_∞Cˆ∑Ø˜˙ÔIù~ˇ_ˇ˙ıﬂø˛èp‡‚O8yˇ+¸¸˙õ_ææöôFMÑ:wgVXÂÃUYëÚ†‰ªdE8+Úõ◊´Ào˛,]éﬂ¬˙‡j±ü∞.∞`ﬂ¸◊«~¬Noq˚sv	ŒYÙ¡8¡H5ÉˆO?g‡ÁlÍ0Lìa¥ﬂÆìV‹ä˜HÔ˙Î£Ä&§	#<m“}∑˝≥ˆø∑¸¡oAÛ≤eO›ì¢f|d!Äz·âlnv {@å‡m9ÉA4·»bºp√Éõ~q“PÈ(ˇN„ÙÖi–äAÛı¶ÔÔÿôÚﬂ¸/ú'oÍ@‚?ﬁÍ#yë…Ú"ekÙ£ñ‡Ì9Éó·^sbV¯(d&.2Gx≤*≤Ô“¸Lf)ïÒ<^zªŒc∂-ù|[¬I∫/§ﬁ›hì∑∑»w'gY®+∞Ù—îx§ ˘æ’à©PlV"‚ˆΩ:±î±ÓˇËÍø#Øø~˝wØˇYˆﬂ†–CÄ‘˛‹¯ÂÎˇÔﬁ*MxYEçHœ¸¨lJub)SÖ*Õ«w£[‰kŸé¢Îﬂ$ﬁ$ jÜàG—∆ØØ\¶”ƒ∏ûÔ8øú“‘Bv¿mÜI‹XÄ…v{-ÇI\MZ˛Åì‹‹¸qk˘Ì"∫ñMπ5u•[œ›5È;Ù∫√K!ëBÀ5`ˇÀüJÛC>∂gá¥Ÿ∆m˘ë*rõUÍ,óßëˆb”˘‘õDLÃ*5ﬁñßÃ›WN#gÃ\Ó≠¡)ï6ÖI, Éú¬ëXQhA»∑ﬁ%¢@SîË»în(ë˙bµ“y5$øµ®Ö˛´;õmﬂ““‹ÙE)πaç˘⁄}ﬂ•cU≤M«&‡o≠¶è∏r‰-+"dÊV˛ê%«ê±Ç"öÔ≥Áç1˜oBÀQéﬁ¬2ÊˆøÈÒ∫–3§êùQñ¥ÄàÍªfù¡?˝?’6˚í¸”õ∆™iáÀ“ÁÏ,«˚¿r|<Òø ∞c¥
Æˆ ≥&†ø‹{ƒÈy¡t÷„¡4~r√!Å£’gŒö a°E®´ôÜÀB∂x!ãK˙Ê@ñÅgNÚ`∂E—haFÃHuéCç2ÿı¢°?B~=ÑçÎ0¢A¨Án¢êç*=æ^ô∏d5æ¢ˇûwà˙ ‡©CÆØ–tO’iãòe±híVÉ˚sÒ¬≥X(∏ﬂf;2â®r3å°?/ÀUBk#:~Ç)K∆Nî¯L◊£i\Ñ[§Í€¸æä‚Ω*0)wC∂’Î0≈‚YIKï^J †‹M	îÔ§¸IyÈ[ŸK…ô?zàÑg…Kƒ›=ÁßNåâDGË++h¬J9…Ùkä“zVRIÛ’©KπvD‰2‚÷î·|%GêŸ˘ú([Œâƒ®ﬁ≥0ƒÏË]	Ñx≠≤¯çC◊=tM'Sπ˝V®˘Z@ˆ◊ªÌùÌ~w∑˚¢£∞?"Ûódéº/èåÛº⁄±æ„˘#∂zOÅ¥x	Èé\‡$aT^~3ã36E‰_¥£»9ob≤≤˙aR‰
0ó3L∆y“çkìm
Sy∫FAF∫9Veó¢TôñXçkÅ˜bÕ)K{û´êù6r¸cP¨)(F„',˘˙™Ì¬¬t!#ZéÆ<Õé†OIè©ëÍ≥°AØo:…1¿¡YΩE„ËOHÉÃõD/%îjô@ã‰Ú∂ÅÕ∆Ì7Ñv∞Ë©‘,¨§Û<™£0¡>√Sœ•`!)°Ab¸ï/:¥Ë¥mªÉÎ+,õ¢T3˝UQTöÊ#‡ÀMzÛi‚‰
ˆ⁄’Ω˛ëyØ’CvŸPK/[Ec€¬Eµ\∏˝â‚hÀoﬂ ≥R}öû:BÕæ™bªl]”ãñLoleA LCÆ Î VKt˙éÒSJÄEñÖõÁû&/∫ùüòˇªqH•YïßgE¢”ßÄ?v»*ìY˙#∑^G^É∂ƒ/Mﬂ•ƒFË[`R˝CRø'v8ì÷â∆ùœü3èÆò~‡N≤¨ñÿ™Ê]§pı«OT◊„∑ctÎ‰¯eûVıú±øYtú›tÑõ¸‘â"ZÉs´“ê˜9Ü™≈ãﬂqBV>EÉÇ¡0Ú>∞ﬁüùßÈ§–◊˜Ä÷˙#≤È¥U®4ƒ:b ¶ñımÕC<
*q©Ë)K 7oLøiÀ˜T…gk#°°çz<˚(—ç∂«‘ G€sRå„CÿjCÑ£Y◊mÀ~Î<Ë"©ñ]nRêΩHª~˘ËfÈπ‰—ZÛhç÷ÆÔ7(∏ŒÓ¶Çñ2Ó4ˇ∫YÖg–e€<|n¿_`ÒÉJÕÔUPGiCYu(&£Y„·ÛÚ‹”÷v-´o@]·’èØX ·ß&e	V|]VE{ayxå9Ïx⁄úõ°Î`Ü˜º©Gãè-H>Ì0µLÕc.Õ˚»∑}>	}	Lˆ©Èlæ¶¢£ê	eÏYw84®áSlêËäj£¸˘4ø˝”øí&jF3cÂÉRM˘ÉB#ë¡Û•E¿`?Ü±N4\∏ﬂòÂÙÃÁæzûŸÏV`)@òÿÅD 9ãÆ¸-ÑäÃ‹p˝káx∏2§ø◊#[€}≤ˆºΩµ€ÌÙ˙”¿äÏ<]≈U}á*Ü7ô!¨ÃxÈ÷2µõw6K¸BèÇ‹	ZJÈ=EπªßÅ›ï⁄¨0ªQWÅÍEÄÍ' ‡˘ú)8KÎP_øæñ3à…25ΩƒØO3,Ow!’xZ.HMõ∑M9‚&fîÒΩ∏.Òÿâ“¸Ï\}ºècGô√e°9ç	‚~ºÜ√´¥cyô∑ËZØª€˝xØS≥ô√“ˆ;ë⁄ÔÙ∫€–Eª€+ÎÇÒŸ∏vÿèÖò≤ë˘√äﬁ±Y.Ln≤˚»¨!óº"´÷!ÖÛeØa?K^T;–√ZRw.∑¨kdπlPf»üºæ2ÕD/3=K"c:gI[+2¢ãge•GÛö«Lê+wáT[ŸY¿ﬁÆ‘lU“ü]SMñ¬Ó=lµdBU˛<ã¨ıÑ¡zde]’9˘%áÌ{ΩÍ¢π¶ÚÚC]\^@qπ%§jk‘‰Ù˙›ãô´à	£∑ƒƒÙ˘ˆØˇˆüˇÒW‘x Rñ≤¨∫Ü’MY'ï≈¯#≈ıæboË´˘ùÌß(ˆ≈>lπ∞ì≤◊0-)ŸZt€Ê`aT¶J€,r*K¿©¨ãÂˇ@YÔ•úıæ?›3|u±$˛NnöóÍ∑T*ìs›p≠‰˘Ü¨∑≈„£®bu±OáÍ†G˛Ë3Ca0©Oı»ê^√>ÈÀíBâoL$XD˚ÒN˜Ωñ)zqÔÊÔ!gänú,ÁÆÕmÑÅ©º·eú˘lÏßÆÔcøK( §@ﬁ\Vì∞¶>ÌrΩ∫å·ù∂0]§8ã¬ÊÜßEB2LÙ&ïEmHq„„ÁV
›	FÑÏ @"@®È;ywøÔ8ÚÄ‚»ÜÔ¡L}QGaLÜ|q∆Ÿ‚|?8¬«Å{DG¡Æﬁ_ÃÁ
"I"W÷3úgbûË<†ÖÛ–d«ïjÉÂSó&ı¯€ˇÔ9≤êXâf‰¡.ºzn‘fI≠6”L"X∑ÚΩwçj•K+∞¶\ÁÂL=uK»ÅõóÔy°–˙∏ï0:·{ß‘Iw=b—®∆ﬁÏ;ó+$ΩæB:'ﬁà÷«¸0dÖ0ªœIËª–ı{˝®;¬1{∏ÑﬂiHıãö·äEP7 La$KDs H≤òa˚’˛r?~fç?Î>fR|ëi»óÒà/©¸&tﬁj§1…Ù]J›fµ‹ÑµBßä¥∑Í6Œˆd0∂XÁèp {¨–.ª‚Jbën˛ÀÃ~D8WG~|ÓF°éÕl>˘∞i&‘¨q–Ã¥&M∂t	kGaü¬ºM:,=¬Q‡'uyhr…∂‹ë@”ô'h-’µ°b=Y
í~EKõ+¡¡sb	ba°EÒçÅ á¶UA¥<Ø¶<ƒå‰ÿ∞lîâø∏ê=!ÉH;5ˇbz:¬ìXtC∫a ªúM&Ù Á7“ØtÖêÇv…
<$©Nã}°2!Í¥ﬂ†'&É≤TpÀ†çø.{/CSëπ’ÑπÍ6€©Q¬‚ÕS—tj!élJ”z–]ƒH|AeC©y\ÇÜ0”i—ñ2‡î§Àº˙jÒyKHı}}¯ä»T—∑ó∞¿- åäæÍÈ†Õ≥¯¿6ã%ãF„"È¡)$˛V€é1æg#8Å«C|jáQ√\≤§ZΩaõk%1®ΩΩNÛº2ö!Á˝—»®ô¶€1†Eﬁ∏®…~Ö!àÊ;∞BÆd2†L¥ÕÔÃ®D1F˛eºAãvá'6óÊ°Ôñ–ÁB«¨JætvÖìŸö¿”πZ§ 9ÜÕ<:&iça∏#‡d±Ó'ÛÏÑµlÕf…·éOÄ˘-7âi;NÄ&ò´±îMﬁ6|ûq‰€_¸ÂMz¨À≥KkÛ,ºã˘Mπ^%D∏Tå…:n»rL.»<ı#wÁ<rÜæ˚ﬂ=Úí˙5M`x|`LóÜpÖYT˜˝x{Ïçf—o≠Køæ$´%ÿOêx|±(Gˆ4Õ
á∂W˜†	Ô»‰°∏>x î◊=Íáo^Õ„aıΩfvøù:£pËæó˜€NØ‰›:ñn≠€¨ﬂ°ÛiµﬂÂÉf£óÍ5±Ç Oz¥∂÷]ÔlÌ÷–$Ê5Åvú`◊èW…“ó◊ÚA˝QiÁı
Ω?ÇŒŸÚ‰èˆ∑ª[5˝ï#œâ6˝8ˆ*Ã•ªïæMÈ˚„ΩvøK≤¡ËoôåbÁ–kË§≤≠…+,D˜v£©¯ÉecPOfï	iù5v 	
ç¥Àx\∆ÚÊp›'ì¡6ÂÙ_=%6ù*4ÀÖîûML±§;Wj%YSN÷.ñWq¬÷≈9ÓAÅ"'/ƒKrΩO%cX⁄dAÂdÌF>PQ≥ó&@^ µïYeù∏Ÿ“"©/-Êæla2˚≠Êê4È⁄c§b »¯4m9M¨ûc¬çπ2IôÒ∞JV£⁄cNwAêºüS¯â4ô‘wΩ·8&X0òQ]éãjlZ™W<À°”‚∑Ò>:–™´©Œƒã
ó{¡–ŸMs¬G‰€ˇÌ?QNº}bÙ1ΩﬂV\>]s!ıπ√¬äü4ˇ,ÜzòïÊ3µÜå1ô˙
.Ûñö6gZf–Œà`ô•	¬B‡êç–«oœ=¡/°2ã∞·bj‚FÉU<S±…æô>¶§»OJhdf¬m›.Ú:ë7¡£aå@éq5¯ÃıU‡iN∏˚ŒxÏD,!Ì*‘a%^cVC<îﬁÑƒ·pË%M	T«íƒÆïG˛=8Z°ﬂ£¥P±Å§ç%(+;∆ëå|9„cPX-E<]Eæ0kÏM)îü¨`Ê9¥ö_¡lXaDrú∑8ëkÏ°4Ã˝≈÷”≤µ»ÎKqÑÈÖ¢»k)ñ7…™ß*‚¥6Y“uèß~K…%ÕeÕ¨¢0Í_“»8!}•P èé4µˆç'Ä9KÉq6Ï∞4∫˘´Tëˆ“)vÌÒÖÃZ≠ËB˚~5BÒ“b©XˆhÂGàIdélÏ∂m/EH⁄√ Ò«ï,ÖŸ Ñ@:áº–CU]Ûsã§A!ÖR∞3∏∞ CfLÇP@”t"<îÑe‘ô=ÃË]íßˆ§ìÛh¢jÈJ|Å¢i}¯44ïz-yë˛≤Æ`ÇÛµ«)ø⁄'ı⁄/:}R«±†˘ˆ´ˇki∆.ª]ur}≈Ö2@HYZsÒ˙∑#Ë§{ﬂéÅ¬w∏__¡Z+Å":4ì%R’0GG◊Wqì0'[ˇÊ·p2ÇCÔÁ◊_ı∂ı9Eˆ,+YYX¡˙∆w@Vñ9Y	#<ÑPö¸⁄“r‚r{zíæ≠*Iô¡%1Ï"xf#Ç__¡—ˇ+íOÅ·9<HHéboñtß◊Ÿƒ¯“Ô¨mÔı˙v‰Ü≈è)Ñ<Œ$BÏ˝#ÃŸc∆´‡æ?:Ù—rÊ{àÃ˛(≈(öôòâ‡◊Wd||SC–êf∑ÙÓìW»àÏÑÀÏ7√‚˜9s16ê◊uy38Ã^∂¯†pÆ÷xÉËã©>ü‹œ∏‡7Üøø¯õ—–∂ˇÒﬁ˝¸®~è§Z®Œg@?¿F¿’ ëuLw»Cn=ir —}ÁœÎ±≥u Lù¯¥≠@Sü ÿ–YÄœ¿±Ï^_b2*‘‹J/≠ê=™√2 Ò‹ π>¡ÍôŒrÊÜò˛«Ù|ãì!xW√tvÓF»ﬁ}∑Xü´ﬂ ÷g{Ñ†√+ÿ›9Ê£±ô°}Ú]£˝Ú¬õD˚\5"±Ê[€õÌçnÒΩΩ∂ˇÆ∑∑>ÍÙ:{?µc˝”ÃıÜj8ò~d,‘=™«·$π˛öDe`π'ﬁ‰l≥Ä–ƒó–h<â–¯¢"A´4ÏtgnÅÎ¶kù≥1êáódÍ£‚⁄ıX ˙ªW Ú÷ò<∂x≤í[;Xíâ §X*5UM QêäH ¸H¥á◊_”Ï°˜”ZÖ+<niJÏVäî>Ûäó‰ífeü^hŸíÏÛì‘F¸ÿƒ
å¿`~N"Lzì‰*^ÏôÊo>hJBCyúÖ—◊U◊ï.ä9%–`≤‘íú,fÓÅŸ°¡Í€!	Ì•J˙yÍìò™G⁄Q‰%LIR’°h£VZ7Ö&eœ.ﬂÔÍ	Q≈d‚g&|ﬁ¡‚©ÇÙfÒrn¥‚⁄ÈºˇÌóOb~0KóüËó.g†2ÓÈˆk'±ÇU◊ŒÓOQ—º∆M¿6äÃµÅ≈u‘Eü	tHÀ|x∫∆=∏Vú¸Ø¥]¿+xÙﬁΩ:mÑÊ-öÅ9
É‘/`}≥ªıÍyøCMıÏ1M=Á3M2&N–ÀûÌÔÌtzØhã
O≥ÁfÑAπHDAB˘óUiàORóä÷ÈÊVÅ^3ò$Zt´ÿèè√SÃjM}F˙¸á‰5rË¿…)ºwﬂC1itƒ‚˜†U'ˇ-6|î≠:˘íf‰{ú'ÎÊ=ù¯ﬁ)˜0ß=Ω»ﬂ†'CœC÷1Î+ª2eoîIc^4¯Õ‹zˇÂ„∫Ó9#v√¸9˙4/Ùı,˚)u»y†Ø|?≈Nb FÉc∂=Ù´¥95i7#Ô»·1<êªJ‡Ã„Ãö·≠¿«û˚<ƒ88hÆÑH	%0%2Ê9ﬂ>¯tÖ˙D≤¯í†Æ∆É»Éãn;ô…2P«°ﬂÃèRyîıqI<¥e]aªºæÁ∞≥®Mã‚:P≤ß”ÎçÀä±5¡Û$!·]„,gy˙}∫ªÏ}«®/§h2ø∞Ãpñ±}≈‹ùa^¬Ë0É/·,ë_(œ6ùwƒiÒõ˘¢››™ÛW·.Ó˙C†`33JÓVûä√ô…∞ßRw|ÆAÙ^Åç´œ∑‡˘ÚÄ˝a1Z Í:á(ªI…=∂¬—ı–´s dmf…˛KÃ:x.IækÃ;?ı| ≥¶´27G∂P=Çt(#l¢À 	Œ	ä≠X-$…±ÁGÃüÃπd ¢»»;¡Éı|åŸE≤º",í'ßî3Bíæ22/4˘d-.ÂùÀ±]ÒjìªÃ„;=#-Ô3[âl|¥ó ΩçyMÍ||ÍEkp∫√F˚X≈•ybêJ»w—+MÓ	Œ˛€uÄ^hSı¿jŸ∆@îÎugñ0O„äætç—çç:UØÖ√1Ïx›Ôâ ïÑGG%ÑìÑ"±õ∫E
0ƒOpr
ri¶Yñf6Õ1Îª32%√ÛùŒµm H®ƒåæ=Öf·—fÃáÖ†¨››•nÓmÚå¶Ø@ﬂz1#%Õ…ßôë\òÕ¨ ûyœË⁄l6ï˜¡A_∏"Í2/°ﬂî∂∂±Ωª«∂Ω˜¢”€ÕjI‰u!8vß¥‰2#ï£ìJâ«çét√;h,‰∑	∏®PSFâ§µG	°¥ymf%9›3x◊qn·8T±™LAºë©¸âÃWô ú¸ZÓŸõ~.Ì¡K73Og––õ¸7+≈Êﬁú¨äˆJåHbé5Ωµ‰¬µ J#{H0¨†Xñ#
ßâÑ c– ¯¥ ^jˆ^=\€I•æ#’ªÀûiåG≥1-Sï≤¢C>ß§\π´û‚äÈè∆9ORbÊ≤VüF˛áLmµ÷Î¨=ÔÙ≤∑’!Ì@ÒêπâÓreHeE«çîy$◊iW„àeT_æAZt+ÖÒØ(k"˙cV/ÿ°#´nS∆pÃÀ∫‚sËŒÌD¿¯4is…≈ø ê’^j"svÊUgêû†ma8∫@ÀêÇŸõDëmü1≥H€˚››Nˇ%–‚}ˇÒí'|ã1:ñƒ∂,òjˆ–˝™s	zWÛEçœ–{Û\≤sdâßpieËßÿ¡“‰+‰›Ößäyí6F∏88jTå£˜P.9°#π¢˙V+L®J
uMj≈P	tr•xPÓuUòÔ%B°Ö∫©S^∏F•ﬂi∑úÛæTÔÔx4Ü∑/ã∑ Ωaπ∞ H∆ó+‡6)Ø£ßab,Öø
HÅsN‘T
√†Ïö€V@”3{®~@Õgµ¬=û"ØÀ‹><P\ìãwÏ6ô€m—fEÂN´Âx„π`™öT,ıÅìIJòåµÅíŸ13?<( ∞òÊXÃú·$≈{ASS…!¸X£≥˘‹Ynwï8ZBh´gvœ§À;LË.%¢±«ÊsW ŸjçÜr[ p*y^ÚØc 2À8∏)“«T/r`µñLôB€s˝…–R]ŒŒ
Ôÿt∆;˛Hf•09Ê"-w°…Ò∂}≥‰Òc L"åÌ€◊ã?V[≥y…∫ö£dÓ∆Pî|f”(ŸHöYÑ•–WŸ;Uv5≥√à‘˚ÙËÉüuê`¡∫êˆÒî$m≥&N¥ƒ®r⁄‚©Ò/’5ﬂäå”∑ﬁlgÄ·≠æµ»§∆ÖõÀ˚õ2[^¡~¶ﬁpC/KyIvØØËÖ7¥√”§E*¿a[äµÑÌå@EX∞ëfª!ÎΩ˜,+"•D™ÙTE∞∂ 1¬G^„„W´VwgIΩhrçÃ%EŒÂÓ{ÏéP«ÇW8Ueò“¢ÌY©ç¢‰57´˘nN€¥H±=N
Ò‘Z™î}l‰L+¯%x»933ëU’Êƒv¨,Â8jƒ∞Ù"≥ÄŸØÈk≠í•á∂Nπ1 Ìs∆:Ù
I∑´@¨≥N‡EIΩ∂~}á¡ıZçHÑ≥Ë>'ÕK	"bÍ„@úqt˝uS;&»è$†˙Ù·5Iﬂõ!àj,PÀäC√ 85¿ÀúmŸ∞$åG"gåV“¶=üﬂk2iznπ•(ÆDÏ1îÉ,|«å˘ÃƒI◊◊Ÿ$–ÎØE∞Ç^t—8f⁄)zAÓ¿Vn†C‰Pßy¨Iîskí˙)O¯>-≠¥√9~≈s!^f-Ïähıc©&Õ>•÷í1ëf!«˛Õ©Ò&«ãR^\ªÔÑÏ⁄ío€R9>⁄Y∂ûéÇ–q7¸—gñ~èºëá4‚Ÿ(èÙJfâÇé(Ã∫ª∂<Ù·tg™löºzWü·Gù´Éê@ﬂƒæ?”å,ΩzkvyÊ≤9v-“π	.“§Hπ‹ˆÅ(‰@‹
'v©Â√VæÒ¨nƒ¥PÒhNŸ¡pnv…°Ñhd$√âœGRN84=ıG∞ÑMÃ°Ï-®]ˇ2Ò‚∆I8¡@Ãˇ—èpÑh¨Œ>Úá∞∂Ë'jÏ®ON~1œéº'dÕK©Å'"{~D]Ã£ÿGé U®iüÙ†À:Ò≤ÿ{LÍéhDuE>~úSñr ≤v‡IÜY«%TQ1ñö?vbX@'ulPµgÀwÖv"»©eﬂ∂è∂ñp7rbŸt[çxìŒiÑ≥"ej%U™9˜'Ñ¢G@fogÍO!£∞ö(+5bò4§f}fëﬁàèmI‹Ão^ãõı0+›`…î/SLdg“⁄Ÿ´k‰îˇÅ¢±S3z ¥Ã(¯÷ÿ™ ¢Î~Ñπ•/u»U≥eàö{`ÿ»≠∂	VõVíû§YtYúQqÒ¿€yGîØØ]E}≥‚£”®è(5WÃS⁄"[nU=¨ÿ1%∫eƒ∫
9-El%•éL4π•™¿:B ùÑ
èïV¥a2Ç!¥∏3Éi43C‰;æ\dá±ôSä®ºä5S-,@Ô˙´˛ˆ∆^âqh≥›˚xØ”#t{£€ø˛ ^1®¯Ù(–˙Mô‘˙°µZäaQı˛îÊ´áÇ≠Ã\ï‡--KjiÆW¸Ùºxº¢œ∏¢q8äQÁróŸ)o?ﬁu7ˆ#–πQmä©3MZMñù≠÷3[ÂIL'Ô5í%_{ªÚµ\;≠VZ\Ùt/µ8údú0s©.*.nÎ"?√œh&4;OK÷ &ËûAÇ˚◊_%)ÛúÅ±Q´õ`E∏#/îG:£»;BÖ‚ıIqV/…∑˙¶i∆—Åﬁî¸¯ÊQìR$6çhcn`àı√,|ø’l-ºî¢£≈[À/≈mÂwå	™ã⁄F≠9s‚zÎ-,c8SÓ*#9Â´ïu£¯
µô…›0T:o}ë∆Ó®úßÕ-áägN∞zqAŒ·ê‚«5U–‰Z˛LKΩÌù˘Ia{«} }Û‘a4T])9¿åë ysƒ0vÃ›∂0EöxÊG\)[™TÄ2â‰·„çLŸà+SB3Á'™GÛX*„s%øÏc‘».æË‚ªê9QaËÙ¨≤¡¥ÇIÑ)Ùµ$a™TæÄ:ËV¢Çb=ÉlIã´ª+3’Æ°÷áj,	¥z!ƒ¶°êãÛ:RoHé˙ì¡¿ã„¢›+T‚T€ÿj€™m™Z™@O/m"(Bíiçlî”!Ôé§µÉîù©§∞6&?⁄0ˆ,¶h∫·rìπ7±ë?¶meÜNÏ˛fË:r¶É|∆Y'ö[µa∆9hòs8B,∞·öÇ$“´5l1øŒTëUJÅ±‹ºZ†Pä¢⁄≠Â°2ã≥‹ujOŸY∂za2ÆX\œã@Ä]6¡z˙ØÁ®@À`Ö#ˆÜâ!U®Ã∆ÿû¿9Ç¨&ñ·°RGµ˘É%)™äï∆‚Õ”;Y≠¨,}÷OFü˝.é-v–k/
h´6ˇaóµÜÓ¶IîhÎ¸áÙŒñ8¶õäzﬁ!ª_9£s≠S‘+:ÈíJOoäwlcOFü≈RªßAxÄÒ√rÄ$u)Œ
3∂k∆óHsä<‘Åa‰ú¯GPö&Â∫w€#§Zna∞'∫t—°ã6,HqJCG;QF"…®m‹oÔt…¶¯Ü—}®0}⁄] ¯—ÖnÏP˛fêöµ<MúLgyÁ1ÉKÖQ◊/Öìjê‘“l˛Coó˙ iö~åó˚l∏û[Ø—^ÊNΩÉa-ØÛ˘Ñà◊≥À+ÈÂ·x©¶ºPÇ~+ΩπŒÊ8K.Ú¡Â£V¡´9`Y†'ÈVˆ“ûÑ˜_~¯é©ªf8!ÕqN?‡û3<&ﬂxÑ#e9,øÖáﬁY3˙Kö„I|ÃüÀw“˙V8¸∆FŒóç.'b_2¸Z◊ﬁããÜ&‰i[ÑÂÀ9Dt¥◊€‡qÂ,≥+¸Æg/⁄‰•-g>ÃQ«ÚÓ@Å˛2Ô%™È%⁄—n¯Á‰)•ó∆Il=ÔUxÙíúdpLwJKMè‚gÌÏ)ÄN{A‚<f	ê’ )»UAÜ$rNÅïu0ê™6K‰£0Õ‡‰∞ãÎΩ 3æÏ°&˛”éëﬂ∂-nˆhHç◊Ë∏∏j¥!õñ${™E0?|§Fa±J@ë’|Úa$s¬â¡O	
¸å∞;AYËƒ	Íî5≠ªÙíK~DÊgf	Ü”g!ˇÈ∆F—
ÕÛ!{ã˛‘Ù+›∞(œ9¿ú∆≤Ÿ¥˝ªÜ˛ 
ÅFΩ{ÂåcÁàÖåµ„xy_03º{y‰»è©∫âªO9÷ºYª¸$•÷ZàoJ´√±x@â{ädƒJ –ø9_ˆ|⁄∂M|SΩîD6aÕñÉf2@UV\œ	zÛ0å:Œ‡∏^ßZ.f#¬o¸%6ÿêe∫A‡9Q∂Î*PX÷Î“:4∑.VÏaé…xÿöGBRß9‡–rí„&à4 ºôK1d·b
àÏ˛√})¡√'Ôb®¯rÂ›|¥ôÑºî“LsÏ∏}ä≥§÷™Õ\~ígx®V∆PåÃH´[dä∫9J™TÖ´‚ ≈¸
Ô&(¸1V’`ëD/>·Ah‹œaô…BèlCaú°,VLÁWµ∏Ö¢Ã∫†<ª¯vU3´®§©©bdµ‹S¨Ÿ˚ÙÇÛö±LØ1O’ËÛy∞äËH˚-6ôj±≥ÍŒ¡$p¢`p¨©
/rtØßrà"Î™pµNòR&¨2Ë´‡{qOÜKiÔMEŒn»äΩLÀ)À'V%ÕX/À)ÜŸùSÙ‹€ü◊‚9M»ÇzS!T˘ú[‘k5ïi1)‚©<E:HF’uŒi∫êÖ0ÇÚ‰ˆ
|u[†ﬁ∞⁄ßtm∑ÜE3
Ë†o0PT¨ËT—Ó]^o-.>€2f¿\øæ:p≤FËºÁ≤ -uÜíöKñíNûƒ0®6Áùæ@ˇB∆q≈XhËå‹Î´≤·T∏™|3∂›û
\ZööXUt<”éËá∫∑ıt∏óÈ¯ÿeÁ⁄õa 3yT¿@≤˚üO0≈îéA¨@Û™˘·!Sõ÷=¡åÖ§ÔLNº#iÁ›°[ÒÂ)±)3(3ø_¥í£FµŸTS>ﬂì.sy˛"U*"sÔˆ,ç ô–ÓIV≥7]"õûDa N“¢·Ç_. ó3i∂6⁄±æÇR‘uuÂöıIŒbjr1ô-ë*pÓÕö?úıB‘ÃÆN´^∫Ì∞Ñâíæ⁄rÉRKSÖsÀ 
√ÇuQ–ïÛV∏ úÍƒÖáüŸUÌ¯i}ÊErZIêZQGÄ0ü'ñ.*©%˝∏Ôú‰⁄uˆ£Xµß‘ƒ	~BﬂΩ∫,'Â¶rQÍBïÓÔ	ÛÀ““˜à¢)h+“úlyå¸O3ºÅ0:¨œ»‚ùÏ–j?,m@yW‚òq8˝≈é≥I†HíüÔÒ=j∆!0Ûß"^±ûÚ˘ùVõU÷,ü—iÂyd£b/≈du“§≤NÛ;ÏJöaê
¯Ùo®«eF¯"Å‚p˘–En'|¸X	îñ9¬4u"˛§◊ah+ƒ˘3lq‰«ƒÀüì)»œãw‘VËª$?ùf≤g&a∑øùiN“p%2ﬂö…;¢NOrOj"—¸a—”\n#ﬁQ«JÔıúÅ?25b7‘6ﬁÁL∑Oní_◊V¸8LBe¡Òí˙¨óüL¿≥˚/Ög·‹⁄bmgÚÎ⁄(˙ºµ0+on®m|`?sNùMÿiO›ÂfA[,-X”ª÷÷~‡{K[zœ⁄“KéÅZö≤õr€K1E¨Çs‹Rí%ﬁI€∞ö·4Xzâ≠^!ÛÈ‡(7v€+å§ßûLÖ#§6®—-gm(ÆÁsL±?ø"cy~]∆(Âzä3˘e-Ñ◊1–œ/d0û≥ BK\ÛÀDoqÄ3‹„‡d∏ìÇKzÎ2%Ó9iáÖˇâüåêÉAøï˝4íy~à<"Xwnã…_ˇ@^xêŸ"0	Ñë$^‡¡BäÎù¶≠uFƒId¢ÈiºéÎÚ1,
˜Ú…4Ûë•∑»2ú≤ßVHﬁYf)wW» :'aÿR7ÓÌu◊Î"Ïe36æÓ^˙dæ¬sÈEKÖûÕÆ K'<ú]ïNµ.< £(xˆx˙º≤‰¯°‚…z[ ΩMΩ)ÄI˘Ñ:M=ÀXáE‡R›’ÅôŸtK^f÷Z	ÎÜıœß©√úÍåpgáºåí“¶A|`–òH8[˛Üt!TäaZä,¡ı)Ì√†Ô±§√∂A!≈f|9)eG’~≤¥“‹|Os«g}∞ﬁö3Nê…¨Ò∞P=œ$MñìFk?zæªπ—≈‹¢ùÄ1}öy
º°ì,q&˛éü4˜[/svØ©YíOÄnªåK-Á¸í◊:GöõY√î›•àü7É„˛ò—]®[˛^a	˙i4oıΩ¡$ÚìÛ›ct®Áù“ÁQv?Ô¯	YØMFüç¬”ëpÑ≥«;C—`€Ö±p4|“Ù^ak¨`i,îÄÄƒE¸öµ◊>=ÿ≈&Y
QSìÑ.ƒ.ÂÑeœ/”ñXl≠ªΩ◊ı¨ª—yµ∑≥±›^ó˙9Ñ„Øñ÷Ê|ï∆oø¢Ï´…›§&ës˙∞ÆêO∂¿ß9?Ω&&∏ú%õ›ÕNvç&ò%ªT"ŒÆ¢ÀJn∑¶àÍ 'ıÖÁÚékO7∂◊~‹ëáz¿“«3"©5fé‡Ävœª=óπ‘©;:^!˜S¬oâ—¢s
äw˝xå∂älHπ…⁄$N¬!˚]ã9H6®}øÜN/¨&ô¥!‘#ÄÓ≈3på…[ÜNp‚¡z`ôƒpBãßqˇıUΩdÑëàG&≤èíñ:ÄTË‡=9ß=Êª±J,æ¢ÎÛ\°Ñ†û5éÒÿ’˜~]UpŒ%ŒÀ©M•M…ø_*Ûìù[™§öˆme∫'–Ä¶†G%4™ØÁ%jÈ}≥œò^öFNãñ§œßï(HMRì0U>‹¸é·æiax˜ÿH?oÿ|˙X À‰∂EGÔrY='ƒ<áQß◊ÎÏı»
Ÿh˜º úX·ÿx√¿ã0ÒÕ‹uÄio÷G∫ÿÈ$R›ñË©#:heâ¯ªr≈Å˚c¸ü®õ„$ΩÄ%L%)7V9Y2ÍSõªxüVzëïÈä›ÀØß¢çõk4Ñª≤ò„µ}îu&≈ˆx|}5˝Î+M∑·¶J°{.öπôñB∏'KRÆ™îPüLe´¸AvEx.1È3¸óp?8ÛUñ”∆í'‰:ˆ$QdSBãˆacwØàÑ⁄÷·{Ô°?°˙}≤Ú.å:¶ÏtKzvÖ¥Ã:éÏ≈îÓ¥Z˜FÍµU%=Ü‹®öCnc“\»‚∑+´£Da$‹ïTPY,è ÁJ‘ÊïÀ’ïŒ£Îµ2Í…0HXJ°πH|v·â8*ñûâˇ§´R+±ó
îã}Ä8ÚG]3Â´’Ãè3∞ññz÷û*%z⁄æh!ÆÉ⁄N◊€	7ôc#¶úâ˝£ëi„§€¶W√ell"çÚÊ[7@»†íVsë˚∏LaD∏∫B#É„ôOÖöÒ4ô €”õ
òf’≥î«≥ÎE∫lAó(»\F≠æ ;i%jDï•;õ√9s%ó∏zr\7ÔFkñéiné– \è2µ ¸”$ôÏπæ"èW…˘ˆIÙmaî¬g,Là˜ú=¥Ö.Ezg∞¬∞,Ù]q&IvÜ»π£¡9ª.Jì\˙ê[d∑©[∏‹≥	PPwû¯1ı–ÕK&}íÜ|#Ô4±ÕôÄÑ£åˇÚì<¡LÌ”'ë;À^)åòÚoÚÄuÁÚÑÒs]úãÅƒàfci'•ÖRËR3ﬁ´å'åñ‹«™˜Â;|r ~˚◊˚œˇ¯+^≠Ñ¨wHˇ˙´µΩ^w˜˙+Ú—ˆS∏N∫[ªù^ÉVÃ ı|≈hFtÙß…÷ïñé/\›πeÇÙƒ	X&…¸)]wìPaè¯√±É~I‘Î:}íg4Æ‡œ&°BtÄÙ
ò±ÅÃ+‹ﬂ
Gi&≠˚–¨Áπ·ﬁƒΩÔÜûÒÑ:E—rŸ§˛4ú$ëw«ÛŸ¡K¿∂Ãê{ü»+ö)Òªiÿæ|0Añıeg¿∂'4ahﬂ˘ ofHÿŒëP°ylIÛ7¯∂G‹˝5ÿ≤Ó«{ù˚0˜˚{Ωè‡lπ/t âf*0Ê#TIFfíœäSeÆˆ≈éˆ4÷âƒT∆»3¨F4úOñ`¢NÍpÑ-<‹˜d?z-Ìà:‰ãÓ¯à¬È aìù »EQ⁄}œ+◊ŸZ G	4R'çD´ï±ﬂz’@_£WK¯'::pÍ≠Y˙_≥µ<ÛíØiƒ√0LéiÅ¯[∏bSÔﬂí"]rç.KjµAë£ëæDY›´πy—ÅEıÈ±Ê}†ogŸCNËÄ¨f¶”úì÷A@ÊúV⁄ÕóAÆV—%Ÿ‚ècM@WZÅGqΩ˛ˇ  ˇˇÏΩÎrIñ¯øû¬ô]*&™qø∞X(eY`≤à‹	÷hC#ôdtefdGdÇ—0k…fd]Zô¥2Ì˛ô≥nı⁄⁄4f5íççÌJ≤˝∑˘U˚4è†séªG¯5"XdMewôqÒp?Á¯Òs˘é⁄}™n¶ÙWç_.éQŒâq®—éˇJÔÏÖ´kh¥Û’ï™S∆˙=}7 9±Ó‰Ílr≈ç6´‘ô"‚r÷w7É≈.éﬂ¨™h≥⁄?m¥∂òz∂µ∑µ[{∆´=çÂw¸–T~g‰=0°{,ØÌ ‰>$≥›àVÍ‹ôooÖ˙&Mc_7xöæô∑1q3E]®WÆóÀãå√˙-!éåYå£•IÙBG!4ç˙Ï6l®4; “û07L∆ÃÃ•_ﬁò®:é$Òî∆£ñ«£≈¡SpI≤®_:%Z	c[ ehj«î
Ñ¬g4DIòjoØC3V-ºtC≤≈!KÌàıáŸ¬e=çç{ù¯*U¬"êãWºˆﬁ™ÒÈì≈E?≤´(¢ómÌ Z%=ãzM˜®˙1\•⁄m¥–ãÒ˘Ã
¯1¢B‘è3í.gåC%µﬁh?·Ø≥áü1Ÿ0dqΩ¨·•«Ææád¡[0Øü±sÜàTZ∆u(zÕÌÿA‰∑…@¿BhLÏ≠`ì’É˝Ü#ª¬¡R˛ı∞(|∫åìc•î¥¶–ù∂ë—n6„lÎwÃp‹*†@Ãñ∂N∞VæÙy$mBñ‘§◊òC·XìÃn‚J€ö\!=FË€IÛ6«òÅfAîFËóå√è$∞†7›Àö#èBWù¨!3≤⁄®ßT˝Â™.Y—7ˆ9&Á*Œ4»ìó/pX•V!S€˝XT—‘=πRÇÒ÷jssLü€(8dX©Ó{tí≤π9ü‹B)ó≠p·˘“#<Òâ1ôÖ·y©åÕK>0N±
èÃ/W≤:ãS¥ˇ∏ûÎÌΩ)w›í◊Œ“¢+´lV|≈ÒE}˘«W⁄ó¥ø˚	l[b'b˚-ˇ+gu"ï‹’xmjù´<Ø€km©Æçâ!˛&Fv˜’7“kèßCDªˆ"”níM≠øzı‘€’B–qRQÔpì'24∑⁄sz}ÚÅ}Í27‰I"Zë§£S≈â \Àóqõr)Mü-˘}M˜åá∏Å˘Flêwvæ=ΩU&\ƒéºÒåO±w!ÿ∆∑∏uˇR∫a1Eıï’óÊ÷få◊qmÊ}®ÎKÑƒj#E-Õ≤ÂY∂2ÀVgŸö∞Òù˘vö^ ZRûŒ\Î@Òéßä%0ﬁ9s.∫P$s+°Ê ±&AO•5Và,~fmq˘Åù:≥— âd(4ÏsÉﬁ“‚{çñgO†jK†ËïE|ﬂs∫œuπª‘A::G¿H˜{ ¯÷)»f‹ãìuO'Œÿ∂ÇÔÚì•≈„OÔ/·.
è≠—±ìµO√≈c⁄Y˝$<YÖè”ÙÅn-|´Òu◊5é›§”R· '\Øm©p≥∫Ò3˚}QßUîô¢3¿X≠π*6L~eÜF4˛qeì'Ó'Ö6O5Åﬂïπüï|<€,†<~Vﬂ>lò;õäŸ˚üfïsxÁÃ“9∞?q≠åõqªæF∞ã‹µ…‡ø$ò¸ÁØZJÒrà/∆˚ÿ°W≈‰ÂÈ≥˘o ﬁ!Œd¨°Oh6‚ii’Üò@°nI2µQÓãêÙôpí%~¨™M.ÃÚı˚u∫ÂÒRˇr‰•óÙmÈv_Èayºöª«´î#Æ"S◊J»Ø∆ÙjﬂJd¿˜a⁄ˇQ˘ê¬B1Nªì´‘óÇ‡R9As08ì†ﬂ	GÄÎﬁqö˚‰cÓE˝π ÚppiE'BŒ∑jÑ/⁄”pk`Ÿ∫(B∑Ã»_‰¶◊¥Ó•P:òü#ÌLÖıJÅŒ+YØrÙ<I‚÷πÚT$Në©Üy¬ÿ?˛ÊØ˛={ßÉk*∞˝ÓyJ—y±/z!aNöla ˝b”¿Îw÷À,”lÀ$É”í.g≠¬ˆëÒ ØNÁE!uÅ∫ ªØÙ∞ßê9»ö!VK˜éÍK‚.˝• 3–˝∫)5ÇæÇ] 5ˆ.[ˆf7&gƒ»òó"∂’“…‰ˇÎ5◊6‰∑)n~ú`≈ˆxÚ∑º˚ÿn∆„!‹∏	S7¶wY`O*m˜°È¢≥S>ÑwpÚM;N⁄]Í∑ÎËçÇ‘é_)ÕOÉ◊¨æπ7Àv˜`#é⁄Û3µç
MÒ»&¥Ît<ÊÉoö¢π…7»ôâà≠mËøß_Ãˆò\°ûu
|[ˇ”p¸
„7√`<É]pzä«4“a˜¸Uo-øMs3Üï¬ù¯«õ€A‚2Ò–—wHV˙HÖ1HiÓQ<nw∏í⁄J3∫∂;FÕ`∫Y=4Êe*Y}à0w¿)Çaæä0Ï∂∂·<<E≥;f	-∞Gqt:Jk˙Ô©÷í %˘9∆ËUEQç—˚∏∂∏œL—¯~RÙœpÁâ_æÒ¯Um√sböqM‚Aõ^oﬂè#Ã"¡Åuü¢·Ø‚zÑô=Q¬Ba,ßÆ†∫bzt}g‹EC—LÆ⁄gﬁ∂T,<T¥/Y¯òWwΩª=‚k$lÈôÇŸ¡>^»Y≠FŸ¢†-Åü~ƒa\·–  ÷µé£ÈqçÙ‡>;ËV+o£5O◊‚¢ØÖ„ã“9„3LºT´¯ H>ÇAqlN]0+˝êCA˚P‹wY§¶'‚“s’€Ùí¥"∆´	DÈ0N)9e[G ‘Ñ6Ü›»é•ûeg·Å^√DÌaÍz4À®U∞§–±B´-π›π’˚y4≤¯“	“nÿ1∑ﬂ:H}9r≠a˝kèì4NÊDE…º Y7Ít¬Å4∏Ò<V¥™·…Y6¬7’¿Ûh›R´°˛á)Íü∫\[öﬂZZ[På-˝â©¬
⁄ômø¬O–a\J8>s¯T¨‡WXt€)ï7¨xm‡¡/2XÕIye—ÜW%Z8j§ñ‡zä
##“u∆Æûx ?∞««äN*rB#rÖ=ËAªaR"Ñ€X¯ÿ·•ÊXAk·‡,Ç’ù‚˜
å—5N‰ŒòJ°Kj D•¶d[‚Wˆõ–«ﬂK\A“ÿVÒÜ	‚7§U„åWJBÿ DgŒ“µ;¡p?“à<´•ãP‘skTuiaôÕÂˇs: QØÀYÈ&‚´öØ÷Ÿóò]À(lˆyÇÊÚ-D]ı–•3L∏u|Õø±ívÚ≤}ïñZaKÂî’Bá±ˆYéfÆæÂ⁄®ø´|3˘&á.ù6.|
æiÖ#Ã·NﬂŒ˙¬¨_∆Ì'èÊﬂ¶…1?níeThë[gÔÅ™Z˝j%≠˛}õ•gÓŒNå›ôO?«áIh*˘oˇ∂,ÉﬂÓ!¢Ô{eYÿø˙Z¯Ç◊©©q&‰&¿¸Ø)yª›• ëªçv◊lœ‚ra™t¨¢#]?_*ß`Ä©åÜÀùõ ¥ÄKx«è◊¨”8-Eyô€Úﬁõ¶]Ø\ÜQZ»°µ-Œ/gø
ŒNx0¢(¶:ØP*¯Â;;ú\q4°è¥åÔ‘)v†Ny÷∑]π∆—«'Úh/úé∫ó≤ı‘≤w ”®∂Oâ≠€ÇéBr€Q:2ËÕﬂÁ¬‘gxSÚHä¿LÍT)a∑,É∆Ãú8çh
Boùõœ)‹ tΩMÙôO¿AûVò»è¶.◊(9©”€’	STY©®?„˜í˝·Wø√¿Ôî˝É[M¸b3&CkßR•ó%˛N!⁄zºûüÔ]ò£ˆ’Ù ƒ=nŒøÔ´ˇSx&¸tÄH#déÃ+ÏXj≤:¢n˚É<ÎàÄ‰gH∞˜˙Îï÷…Ó∆>z∫®ö˛‹√'Î.˘@10«L¿zQLèÜÿ´ÒV£∞&"˚$=H¯ï>D¨_ú™«Z:bÈ¯ßÄEx«|Ï‡ü<–8~åxIªéR‘9Ω˙xúJ@˚QH+Ä9’ÎbúTÜÒU á¿öÃœ9©—yxFı¥èX∆ÿn¯2√î«"AéeÃ°:…E&◊õVTx› m-:˛≈µTO¸ç 'ﬂÌ∆c≤√Õ¡1éa\-“˘<Ôéÿé3dbsìóÚxxËÚ˛…‘Y1ﬁÒ¶‰,xﬁ›Oªg— 7U⁄›˙ÄÚÌÏîjﬁÀTÑ}}_·ª«πevmöùió’'Û±– JgÚÌL_¶ê‹‡‰ì§6®b¶∏Ö1ﬂëJ÷;2Ë%Jﬂ˜√2J©âwãc@˜&WT‚ôø¨ «ª4JUê∑1Óà∑¬Ä˛aFpD'[v›…{”D.Oµ·≠4∏vô@áY6û,K±¯Ùj˜ç’ç∂ˆ†{uﬂ iëyQ¢j.qJ∂ï”ù∫Æ´jó®TN◊aˆw ò˝ﬁ8ı®◊¨ÒÛxåÌµCI{0Ø€ïF ı)ﬁSÿÃãmè<.‚hq~q≈45äê	∑UÚÕì&º9”⁄¥∫X•»lÿΩÛTƒÀÑˆ™1~%©◊ı–π,8|lÔU¢›Ds5’Îõé§D∑3Œ„!ò¬G`!x™IO8ºÀ´NA˛Ü6øËh*Ò8˘≈8é0mÊS/£≥…F÷ÑØ÷	¢7Sö#àÎ‡4ú)Œ∫W #îÁﬁ;¯÷Á,ê5 …jI˙ÖT¶lj◊õZcn÷rFT§◊7Ë1Âíü)UtÏ8É9çSÓ‘8vZú˛Ò7ˇÊX#·πl)'Ûîmâ¬¨æ∫S!˚∂ƒ@pΩdßim«≈‹o⁄…∏›Üèç◊dê¯CÍ≈»Ì4∑&ø>h≤˙0ÿÔ$ò=ú≤ì°é{!9◊ã”ËæûØÅ§›@Mû¿˚"	Ççëë[©»´fO®Ç
iOÆ\æ>˛q
%C´ˆÙ˚5Ï4ÏG$vªsK˜TÉÕ}üŸLï(Œ2 ’Ùoó4±jçTÌüNæm¬Õ⁄ØGπı◊Hπìo∂ö€¨æ7E= œ∂åÆÄÔ–ÍIúP01R5<`ÆèFazÎºè @À«¸˙A;A?≠@y·Øˆ‰w«=q|0Üﬁ_rVÍ”‹=ã28ÔA+nÖÎ
„√v∂∂∑öOY˝0Ï'W	·\c(ˆ »õˆa≥å6e’,ãèS™CGÙsª4-#˛Ü·XvÅÍÉç($2mRäO∆}8´ﬁ¬ÓﬁÚ˚J’J•†iQ£ÈΩ£Ë7—ˇ«ƒb ;ìoüÏ=˝ÇÍ]Ä$û¸˛s†ñ(â”Ô,e_£;î*ˇ‹657é≈ÊZÌU#Ï¡¶!¨Ÿ0V™xºØT≠ñ¯∫≤ñuƒﬁêÆK^{ØcGâd˚–ÎÓuú~ªr¨tãÏÉ* ‰«ÀT±Õ8¡0≤ËvÊõç˝JxAï“≈ƒµ>[µ∆¢/ìﬂVP8‰Èjw“z‡˛ıMÿZ^¨ª@[ıYü≠’ãÖéü<t1àYπB;x›xÏ∂ˇ£.õD]~¥Rl≈óäbk≈eF`w—4ısi’≤ÛºAEª˛õöóÕC◊*¸!n≠Ë„9»Gäï·Z‹b∆ñÀïgÃ¢|◊ø®êoJ9ß*Ô\ã{¶‚ü©8®"M≈E≈|dtØ'yyÈVùüE ∫¯yWX!+.˘#‰üwú	ƒøgÚüRqı∞rO,7hÊﬁÃ´}´}ÏD4Sùáë(Dßûu$YS:Ü‚ËT4Y’A tb‘üRJ◊9@Îßkf.uÈÒº≠°ï?”™xEWÿáŸõà‡Õ<&N§mSK—AB·!ú‹ﬂ†UäZ—8’ôP£[	Ã6iü¨â-*$«éU0ó£9,^ç!`«84èaâ_Äá"Qh'U€˝yı¬CVGó®JôW≈ºW	’ÜË«ùËDÄ6•4|è¢ììqJßŸA0ƒZä∏¶RrÜp4∫´†W˛eÖ÷≥Ø3ü}p˘¡lnnéÌÏ=z∫›d+∞«≤Ã[≠Vsßπ{ÿ¬ì˙5p≈ÓﬁNc{´	õ£'∏ê5û˛ÛÏ`kÜn9Û0-÷ƒ˝†wæw∆ΩvÆÒ‡08Ê¢ú]ÇÄU|√=
é◊AH!(1Ìyœb–/yJ^eı(Ì∆/1ît•}K¸x∆2µ÷ÎıÊ ≈-0 !]éïO‘K‘¢åG‘ΩÉÂA/¬bàuı§⁄±µáu4S≠AÒ¬Gœ6Íº.?Öi}Fm„$ÍßQ#èÈ´÷
MUÀªRØ§∞∆ÔÕ]∂π˜ÙÄü8h∂ˆ∂ü‚ZΩ•Àg®ÿ%p)Æ⁄ò~ìÊ›Ãè’ï˛DÈì4ltÄW· ;wÍÍ≠ò†¸ûO‚ûw|¥≥µ˚¡ApÈ”nuúÁØ-Ëd∑¥ûÓ7û”ç’o‚ó´„á“"êkµÎX_ggŸHmˆs^oµ<´¥B ª(µ±©‘lã◊≈]gGŸ√Dm≠g4∆X`πs`1j∆ß0Uàî@l¬ï‚"BUhSÕâ}£Æøü˙ıÏ=U“ëmo¬ÌßqrÆµ/:üëëà›Vb™mv6;Z±5DÔúˆaˆSÁπåÆA 4∂v9]ÔÏm	bﬂ›m6k:=√X7;¶ìÊè˘a¡vÙÿ¶v»≈ù¨)æQ«UéI¬–∫∫pKÜÖL,Ó‰e∏nRuü∫Z˛
.ñ˙j]¥H£t9ãZÚÖûÑ=X™Y&*G1j|qÔ,dØc\?;ÁÉ†k÷π=I‚>ˆFdW«ÉìË4Î5ÙÏœÑÇ'ÍHÒ∏i¬î˜nîúk}ANúúfÚÿ§Ê≥6$ŸgU∂∞6ﬁÇ˛ÃßH+àÌk¸ÈslÉ-™Â≤E!^ı ºx9˝õï.™<å∞Dàˇ0ÊæA>l|pRµ 1oªùΩF(≤gàé’∂˙jAKTeî_Væ7”QÌô⁄∞ºQ¥SìÓô]ÿ@e
vv¥5V
∏Lt7è≠Æ)«∂A€LîpøZc‚*≈«•9$ˆàËfÑmŸâ˝q4JŸ>êB;¬rF«È%.Ú≈ù‡º5¬’bæ§.ıô˘Qº’⁄k¡Øî‡∞æ8Àñ÷ß;µ€$ôVÿÏz–ô0æÓ±Uÿ„§e-T
û÷◊y~†^è⁄Âóˆë<ê°«(≥Eã4°B≤¸íEjRøÇœ˝C¢%--¢Å8a¥°Ü	›He%Jm-Ei ◊}Y˘ÃÍ øL]	‘NäôïWì¸£då^÷„>Ã◊q´˚*ıyü}`vJ.J«ÚC∆∂˘âHoW^nΩo∂X®mÁ«Ã∆µ3÷ı¢ÁË∑ß∆q)Åvqt>Àò9_nÿùºyêBïÊô1ƒí“¶J¶‚ œ¥A%?ëD∫FπàøA∆œe≠‰ÌõÁHôY;¨æ¥€¶èŸΩÏüÂ’ôœ‰v”x.õƒ⁄®äNm,≤=x»>!¸wy`„![ÃD*Av>ÅV\oÛÍ{>ÜeÚO√ ¡EÓ°2( quÂéÿÃvÕÀ≈¡
]„:¿ıÕX]>Pe∂*J‡r∆ï?2Ó»dÑ+è`ßHíf2/ª©˘QJHÉÇWa«É jn'#z)j≤≈\ﬁæâw„júËX»≈+¯•Âî≤k
ÈïMÀàØjå_)˛¯≈Á!ìÔß‡¸∑N¸∫“aJ[¯Â¶GIlHnB¡ Wq ΩÉêèi;d	lπa5;ç⁄\Ôô%	£_u¬åıûïEù$pÉåÛv2*Ò∫‹–[k2ú4G©cÏ$◊aûiã”àÁaﬂèÅçDùy7mÌurMAùìj/›©Ôˆ®ÍãΩ‘!ÂI6ÇC≈“® m«/√d3HIJ¢~]i∂ÏJ˚A¿ﬂzå>Îÿ\vƒ†}ò;Ÿª¬ÛÓd}ñ?†]s†¥g„ÕI¢^ØÅbjµUP6u#´†∆	⁄*¶-k∞Œ≠,J⁄◊à˛À¡€èœgz3∫ÿﬂüãÕCÑoŸÅ«†I-ﬂ™cô©aÿ9‡áwÇ·:„	Bbü;À.D°mH¢t?˜éﬂfúqÙå]n¿k_\bµ«I3hwÎH/Á§úv-
U,|(◊À%S·eïutŸÃ◊!*~/>§Z≥óœ	]€Ω|ë+Uw¨9Ç€ûÂB’}ﬂòq)√GH4=´éç∫qr75ü›1?ß]4e}uM!§<d{™…=i›jæqìn=òe«%Â8PdaBè15,H@Ü©Á∏’ÙÉåTyK¶Kkd¸«}-Ëñ»πÓ\⁄NDeÂ<JÛÂ£l	ñß…ø	Oµ®¥:j y	VUËîÙ,ÈZEß]ÏÇe„†˘ÂVÎ†…5[πçò6@πU˚∞–]÷˙‰ƒm1†ÍÛÏ_Lú—ù÷8:ãêÄF—`LiC¨™ìˇåÖBÅ`’ÄX0îé˝båˆT¯õ÷›°Â: ~˙=GôQIö≠Î®¡Ã∏E5QBkâr„∫Áù$V›E™è®‘°#\1•>§\±”&√Œ|ªOµΩr
©ÈËÃN˜ÉBÍTÅú+zqíñQªP∂Tvh·>ZjÓÂ\ø„å)´2ETi^Û ¯¸y¢~£«^î≠ò®u´.z-∏Œ≠:)TWúë*)nmb∞(ôÂsƒQ˝yL◊è√*û©wVßF≈≠Ú=£“ã€F·µK©‚ûﬁpœπÜ∆§9!ëôÃ›&¨˛8&• u6 J9:]ZÈÕÌÆLÖ∏Uê»[9S£/Œ¢—π#9ó?çÑ'˘cq]Á∆ÍÃñè9ª;qd¬3vWäÛF≠»µ¥Ød°≠≤ﬁ©ÚÛtÀ≈Q≠èGìﬂs–D42ov+µ√Åè»Z9måÜ&;4Ï Ä:B¸ﬁúF∫¨)√«WyñBMT»m„Ó@Ÿi)\»≠büg Ë∆œ¨õ4»ò7 ú¿ôÉÊ‹1>™0PÊî4IÉπuygé2Y=Örôx›ÿcx.`BF SÖøñ•º¿üÆ©˝ç≠3Qb!o1Á.Cæ8õr£`@ï«M{•*('‹érù¥∆F®†Ú	ÙÇnyg∑oÀØ„bòFì§ÕŸÌ€’≠˝o.‡Õñu≠ˆ√ãú>‚]boπÂΩCé7Â˛*FäS∫QÄªÁòœóî¢€•5|∂ål≥¿ò!Ãk†û≥ÃJÁ>a	
3°ûÆi¬°ŒI‹∆J∂i•≈¨Úåæë‚ä"xà≤ ºØt5≠Z;ê¿bGÓ8‹“L~è?g¡‡y{rï:º
©V*∂∂.Îã‡™'3Áõ7ÂÿpŸvﬁ,X@W[iUo&™∞k7U»¨0ˇh©0ˇ®P÷®Æiè”u–+Ppä“§tàjΩ/©?¯∂R∆.ÆÀíÓü¨$®˙™•–‘≥ ≠´ç<öÚNÓ_®XÑ˝éÊëpãSΩ6’ÖÙM\n‰_ãJ[πÎ≠P√ﬁ%…(Ün,ﬁ÷⁄Ÿb?e¯ìm7["Ë®∏rΩ%]»5ª‘Éˆk>ö‘ØÙ2õGx€¥5ÈUΩ+És`Ïãß´s®mhﬁMÅ∞âeiπ—˛I´˘√ƒÄú≠iEÅºØ\8ı;¡d d•MÑ$¯rÔ`´î°Ã2x˙lCˇ=EC⁄ﬁnC˝uç“©|˚∑°˝ú™Ü¨ÿ4n»oSUÉ•]Êˇ;ÕçŸ¶t#˚:MçCeª°¸∏©™™$m2á˛;*nDˇp∂ˇ©ã9USÀy„Ì	õÉ≠√≠Õ-ê8S
õ«AÑôä¸Ô4ïU„ÛpÄ™Ω¯2≈≠Ohµ˙3ç\ƒw¸„ßM†IÒÌ&˘=ôàµ'AÔÂ≈˝…U≈ù¯~†ÄÛ@≠™,òÅº'£˝ﬂúY´±\∏µ*ÒtÃ'ÉÏ66õápØ¯9b‹ÕÀ‹Ê÷4ıpyú;2¸ò|s}vr“é—õGπÒ»å§«©≈gNìY9Ú‚úØÊ@pƒl8 ±ÿG_A;â{Ω„ ¡bûv˘Öã#>â≥J.¢í›2õ%∑ÛıâØ§âØî∂;':5‹TÇBO¸DiÿßEA•Ây‚bZ«ï€ÆùvaÇæû[d^(—Õ'ñ”Jsü´fòûÀÏŒ¢Av«íßˆÇsÔ}¢˙ä<÷:l>=§|«t¯¿PÕçÁ5êPΩvΩ˝ Ùÿ@ƒü´2Ó=ºê¡ËfoÈÙ~ò¿˝@kÊiÈåfDH·BoKîÓ¡(w∆˙#É’)äYê=öÇë≠|}êÈ€.ô√"#˜RÓÕ1B˘†cæ[ªA™ƒ>TõRí9>≥·èäúA˝òPÑ
}BÅßˆB<ü«û‰v›_tœ¬;µ—m3ÉØ¨ah6±3Ê©%T°√ÎJ Á≤–ïî;êVxybn¢_Xì√ﬂ»m≈N$£“Á÷ú€ﬂ‹k‰Z‹5úÄlìÎ;·6›≠ïlÚˆ¿ÖNZX”ßbÅ 	x`àO+ÖÖo™ï1ñ†$tÆEYw]D”ΩêS¥£3À˘ÃØMÛ^8ƒÂoòÖÆæŸ{bB∏d®Bÿî£"\{∆,O;ô?m‹+)*Eü?¸’oxÌ—‰õÌ∆˛Ÿo¥ZìoJﬁ©|åº5Ü
|v‚¥6ÿUº[èÆ9]ÒTÄÒ–¢&Y@≠E=ıî$£ì›U´£í⁄¸¬]éÙwQLbY' é¢ÓuWΩr≠hêﬂ¨bµPXÅ
?∂´ÁΩ¬2_ƒÜZ¿ÍäWh|bÎÉLû•∫zÎ˘ÂHP€!ÅÑ–ô\çÇ®GPÑÌpÑŸ÷"B«ﬂR°¥ƒ·(@è/òuU,qÖOó·cü¿óeü‡≠Âf	µ™Z°ÄåÙπ‹2S"éÚàñ{Œ›BÔ¥¨Öu˚·‹öT&≈≥„¥Âè/øŸÒXiˇ*ΩW>˙<Ï°¶∑*-ó˝*--‘)FnO—w_…:¸î®vë©ìäEêˇ§√îûº±öBÙ'A2@S¡å¥R®‹•o¶(ŸG{÷ê8S-˝ßõ√¯aÏ]”´(rï´¢"£H∞6za2:L" √^Ë»»·V≥Ωx4∑8üÕC?⁄a±$ÒËæãeökU∞KﬁÀ˚S¢]™ü∆vÛ‡√ÛŸ¡‰õÕßÕ›M¯y~4Y}eë˝Ì1nå&—›¢U‹£o,e˙áOî|' ˜K:˛tê/,ç˙Qè∞aaÒ@Ã3Ü…;1Æ∫g–d5MY≠Å∫EWo∞ ó°üO~À`1ö\1¬¿Ì!¥≤Ñ¢dØÚ∆IR⁄çzÏÁÖz°è0¨åú≤˙¡‰Ídù]®;m4w%TY˜3Û?«“√wgŸ›ôÀô˘ÎŒ√uÖÖ]⁄Q‹b22ÇO«cãv}◊⁄'^∂ê∫…k™Æ^í7
∆HÂµL]U†‡Æ•MO•≠fCOàbﬂ√¯ì•⁄mÛ)yœ"å¸OÜ4∫)…ñ?£X-„F¥A¯≤%∞'L8fn\∂≠oÍsî&ã‡ù ¡ë@ŸﬁÍcYûÄggGsË‚ôíæÇâaù™ı∞~ê¸båy\™Tm«\È≥¸á™â˙˝…z<VO¥sË‰NÍ˜‰oG îAÆ•!àRUêûDÌn8_sò"ı∑,_U4ÖÑ∆3b_∂1öè:î’)∞Û—æ,ÈN!PAˇ™mƒTd¿’rOÇù•Auñn!Rõ¬*ÌÚŒ⁄B…ï)›B‘§—mI”≈s´CY3◊U¨MúƒU≥ÏôGEYÿ'ø‚óóEÃ9îÉ∂Uzíº¸Oí≤¢“soó?∆Á~Ãœ_k∑·P"Ó°çi’r+JL⁄c4∑¨LõPêÒ°bá4“úôaíÜãMÆ7’m∑‰»ôäÕıB8~.ÀäÕùΩ53’ÖäÁXb´-7iYF≠≤%LyzΩ÷ÜAŸzR(âY%ü”´ÿg∆1y,iÚ¿'‹ÓNf†eÕr6M6áqA–’!lF.ü1OÒuTÁÀ?≈{™0¯√„8H:õ›–ÑYÕåg˙€≠°ø™`åüÌ-hç˝F·Ê•ÃÍÊ€â–›˚è?ä_zq–ŸÜÌz¡ÉN√AàÖ®$ï…#B?Ä¶¿ Ã6?'Q/pI"2>üKÖ‡˘á¬ﬂC_»>?Ïú,ZhoŸC0yIu⁄·Tãîò`L–5-¨~ã£n
í	%[>Fè¡x¨+∆ƒ]Åqù»]œU2ïÙŸ—h⁄ãñﬂs¢Ù‰Î©ªo\…¬∆Ωêûy|Ù¢°l°S‹Á#(Àà˝»˜ßô7›_≠2˜@Áp"˝’Z/„ˆx¿fúèfy¿∂62˜Ÿ÷å⁄Èéa†(°dñEùWŒP°¢@
BxÒ·E2/ëQ˛pÈô—˘·≈È2Îlqñ¡øKkÆFµÎóË˙E◊ÂπX«;pÌá+·ùÿ«lq~—˘|ƒS˜’*tF[p8Ä…—“=⁄ï¯Ç(Li‚àfÛqÏ5B\%v®≠j…ØZãÆ*íÙ∆‹ˇí§<¢´ '÷›≈SÎBÒ®-º¯6$ù Ò,˚´ºdñ)ﬂ—/∏´y~Û Wèw>≥·AcÔ‡êå⁄ªFs äâK/Ò˘~KºÁ.IÍ!¥Æ˘∫	#öÉ q˘~…8‹zΩ5£#Æ≥ÊÆÄŸô|Égù/„∞òyÜﬂ…¨’6iYÑ°∆∑@TÓz>Ut6ø∂ˆ°ΩïçÛŸ,„¥à≥,TÊ5Æ˘™çê'Év8D1'–‰®¿P}·Ëœ˛¸œ?ˇgØˇ≤ˆ`„Ÿ¬È,ª;wwÊr.[8
¥º ˙ùªÑsÖäñ†ÊïÔMGFí/ÎNiü'ﬂP] ¢GÑyD≠àª¨qêÉ•∞:ÃßõåKµEO9ü"8£>F+††\™Ëxî.r¥Èù∏Ù¢8©¯Eæ⁄Ô'!5Ãw!Îò˚dü^¢Ë†‘`Ó˛YÕ\˝›¬•OÑØ¢Q·˝*QFØ¬ñwGsãÏ5yaO9bE{å¸YÃW˙s
WI¡à∞5ÖiNÌ–r?å¢ˆ◊Ál°CÈU*ñ&~€Bˆ/QÈçÀà∞∞ú©U´020*†&a|∆	"9ÄπHa(EÊ*≤w∫∏Í˝ø;àﬁΩwv3Éêô8VKÒ†5n∑√4-≤¿H˚∫”÷b∞}ïCÖ5 Ï^Ã;]ƒÓb˘l≤,X|™∞∏,50-áÎµÆ¡Á˘~¢Ä—ÛMÑè›˝ÕTÁwù¬ÂŒ†àíëU´ÀÔfL©É∑òˇtçˆKÀéì20‚rÔﬁJOïf]¯"÷∂I∏k8‘∫aÃhr•vì‹,È\^&µlX∂Ô€U£ÆaØf˜uo¨l{¬2∑âÚ}SÆN¯∂evX/‡§DTy ‹y∑~”ê>EÉus©R"~4N‰V¨Œ]i‹≥ëR≤«UŸ¨TÆ4§	ô=ûoœ»¯O±V!•T.•|¡\ƒs1_0óUîY^ºâ”^)?7¥Äñ0)ö‘dÃƒIÉÓ‹—'ãg›gñ<¥;îÅﬂ|ƒÀŸbW©h™;Pc∫§Y∫√ì8Îﬁñ‰6àúí+¿Ê–É
#5ÆWæ€∞®.rêûk‹≥næÉﬂe"BEN,äiü"bD†?;£DTÏ{ﬂùË;©H<ÀK’ñÍiÅÃfÎ¬’π4k,\Õë≤”¢∫ë∑û˜˛hÒáWˆﬁ‚è ∏Ûºv*Ωﬁ◊˜
û„˜ßÆsﬂ/ìdZ`-^ÆÈá…’≤Yï´]<‰`NÍ{õàxÚ„•Zìπ‚hÜ”ÚÎih˘uFÀØÅñ_øMZˆ≈Ñ'âÆÙÀ±O~8cE¯(z‰˚ L•ôÄ◊Â®¨aã≠xlÂ‘‹uc–Oé∆Æˇ‰hË∫Pé¶¶ÉÅr4P
 uÛîpPé&¶áÑ¢FﬁØ∑Ê=ÓΩïeŸM◊ñ≤·[í’—ö7OÉÿ‰∏Ω*jì„÷iêõËˆõ]”ÂŸ∂ï÷Ò2Fª)6S˚u∂ª¨Û¡∑W∏HÌ_`”AŒÒªm÷√ÿˇq?+ËﬁÖ€›Ëfø“ÏÁÎ≤ü“pEΩ◊aÍ+¢§Üïgëà®˝·(à‚Û\∂ïÂ[/—`ËÕõπı’ Kjöv10SWnzM0€Øº#õﬁ˝˝å`Ä&Î\•qoÃı°ÎR
&P>¨a‰Éoﬂ]Z‚±Ú7L@‘Ë≠PMë®S≤A»â•åêSﬂq›ÂRÔá(ﬂ*$o^ó2ï¶pRMP|Á.÷(hãmÛq3Túáz]“êŸç∑≤íâsïs‚|˘pïS›‹in’2ÿÆøõq¨‡t¿-:2Õ¿&Ø€˝ñ]∂Ãr5Ô∑A¸ühNk‡eŒ¡yÏ`’zÉÚ„ö£∆ ﬁ"Lì‰À™0`Az>h≥¢<3Ãƒv≤™ùïÌ‘hıÌ•◊üØ-Ú¥∑˙√8M#±^ ÑÌﬁ]w∫6K1œzòLÆ⁄Q*ª+'o‰eÂcªEJ2àFv∂1òí≠Út¡C‚ÓãC’úﬁC[Xı7©_ô˙ù·áÊ 	O£tîË,9q†	TÊ'p∞;Lv˙X:Ì0ˆó|p2p*S¬a· gM6ª\g ˘u¡™gq‘˘Ãºvù8óeôπ(§ØXqò≥wöΩåìØ√$≈z≈„4D#|pòêc∏éì£g"π_9(Û˚E˝`0zä;KÖ.Õ£Í#îPH—H
Ô√ëAÃr∏z˝†÷À˝ ¡¿8øπÅ]=z¶÷DÊ2£ß»çÕ¸X]yæR"Á!ªsßÆﬁäqã Ô˘$Óâƒ∂∆£ù≠›ÁOZÕ∫Ïµõn2 5ÜÏñ÷”˝Ê¡s∫±˙M¸ru–eUË≠V›á*ecvò“ÏÁéJÔ¢HΩÊˇ7€‚•w÷ŸQˆ0âÒLcûXÿÛ~u‹˘Ìæ∏•uubè@pD!è‡K!Ul‘˘:¬˘AÌ-lô¡KtW™ŒoËòw ≤ª}Àö∏C3÷j¸ wà´ÉêÖˇûU	ì_ê¯•1ûü–∂B≤9€Ù#œà=}ˆBTÃ~ø)ÛSvˇﬁÍ‚"/UˇI˘ÿHM;«1ß√√n<äÂµ⁄Â†œwz·f0Ñ•îüπ*bÂyËÒ<W¯õg∏„yr∏≥ΩÖ€ﬁfè∂@V˝xL`QÉàw˙˘<l^‘èÂø4È®√SäEZ
∑˙¡)Çˆá¸FπxRy¯¸∂˘(˝
®™ã‡3Ïb9ƒ?ôr–ãO[àÅçŒªòbQWı!‰®≠Œ∫“Á†1·å_√¥j≥∆ÂÕ>:0£“!n>üÒ\·›(ã<7+¬
ZP{îàcﬁV˘Z•ﬁíI*◊-#à√Û!‹§{~òÓƒ,∞Õ≠Ωß≠Áè∑∂õœüÓoÔ5iÌúDaØñ%D='⁄|>b"çviº¸
wXÎÏ≈n‹_Á Ù¿†]Œ≤ù≠ùfvÕÑpÏê…ÏhΩ/_®MÇ&
,˚:ÏàÜk_lÔm˛QSÔ"U°ìò©•›ûÖ	≥◊ûl}˘Dª©û/nNÄÕ¡Ytå‚d∫q
¥ñ]©êΩå†âÕcÊq0jwâ…oâm¬>,ÓÛﬂµTê‚)ﬂ5DÍÑ#"(e"¬$âöå∆Xaﬁ≥∆#åPπ oa‹g•ì´˘tDÈâÆIg9Fƒ=Ë˜`◊êË@Œ:¸Ç˘òr°pÔ¯–⁄ÀàñÇó†îå{#¬sßõ˛(ö+Iü)∑Ùáp6%Pœnÿı∫<çâ◊t‹‹<â™^áÀŒx0'Á¨îàf+˙∞‰ìuiº+˛i§ÿ˛”ÉmU2°&zIÚuaATeBœcX?∂j$0ì¨8øëÌ>P(Å˝ˇâ∏Â°ºyûü©øƒy…yı\çyÿUæ∞#AıÇÛº£U?TÛëÎÚë÷*—Ëtƒ“~ı–òjí ‘%e…Õe≤ÿ>6öO‡A€Å∫4s€k∂áƒ¬¯∏Gú%Í>P•VA´íRO†C/ª{s^d#É9ëä≤ ¿cÿ•˝i 	„πù`‘ù?È≈qRßØ∞Íƒ}x≠èŸßãã∏/-.^æ¯Ly4'FbùôZÙ@æ/P[ª!∂óvr>≈‚aOün=™gß·5ÚØä&Ao§Av°æ(õcì_!l$ÇEÜI&˙pMGÅFö??x)*'84}Öcé2~…ﬂX®˘D‡ÜC.“S÷ãæœ{E’jñÒ‹WAL‹sqŒ¬Q{û¡6ê4[ÕCu˙mÁåYá3*Kcdös–…Ï„®˝uÔúÉk"+a¸.∞UxGæë≈˜˘|–€| e∂C-,R‘EäIiqi± Aÿèœ¬«I‹Wƒ}¯
ñá1¬å*\S<¯Er˝˘,ãËhD:®E_GP∑É≥–`R)il÷9úis(î6òÁ≠“PVÙPÑ°-\a\¯?¸√f7É>¿"íË87ΩÄpÍyZ|"D='ì~ÅÒ÷ÿöi„1?ß]EÈÛÒq)'kº|S‹Ï‰Á|±ë´⁄ ;©–,~ë¸U8∆9~Õ:w4”–ÛA{†±2#–Wõé(X,´Åûà*1±õSDüçbN-q;Ë±G_∞òè$ƒì3µˆ&'q“⁄›z:°-˚†ªŸÖgq¬tﬁ•î^ô5ßn±Wä}˚‚lÇ‘]˝F›€œF±Y®'hµì^≠{lx<∑î#ûMü)gw¬m>TmÜ9¯∫fvk[µª∫ÁÍÎŒ›”‰Lh"W≈pp^)•ÂΩ°©ÿâ—
{R–ÿÄ_±LV±˙f£1£Ù$Oå”]%UÍ2%BUÚpÎéì™x¬7Â≠‘e¸M:w	0∑f•)ß'”Ì¡,\5k<&È‹Sô◊è/*∏lw‡ãr¢≠R:<ù˜(A&+N÷Ÿ›üú–ÁÆmÅ“\Á+§W˘“™|5Ø¶M£í™ÌkÑ]é€û•ÖÕõ·‰»d≤F†B·sì÷¶JkÚ¶3y”é-#ËP´aD∏∏ÑˇÑŸM°ü≥ZΩ’ÿjm5Y„È·ﬁAe÷\‡‹ﬁ[ªúÌ«µ3ˇø_∆©R<∆ä·≥|S¶˜£zÓ⁄O´ƒ*L-§ÙñxQπ◊ïNÂ
e0y©R îÕπˆPú	ÂœÄrÙÎ[•U3ú@d?ÖfÚ”˚æÍ	OﬂGLΩ*÷—⁄2ÂÈX§à!º)QU∏bÍ¥'À›{iNoúﬁtiM◊Ng∫V”§/ΩQ⁄“˚∞“Â9JˇdY⁄ó≈d≤t%≤BÊí©;N√Ò’óÆô∞tçD•k&(]sYı% Uc°[a†≤‹#Ì-ñrß]/»µbûë∑©§Ω!C∞bvaÚ∞ˆhrCræñÅkì+\Mp´£=∑qL°F∏dÅÓ”Îß·,éÅkR6˘-ONÄH∆a2ã∂º D6π‚´åÚåﬁï•ΩôQUVÈÍŸO∂˝F#W=Ùü¨Ò{Â‘[N˙ööa©ÃÄ†≤Q˛ng“ä5	gV€≤∂xV%ú(OÅ·'Ìòº
U
‘a®x`M\ëdı;V»Y5TΩj’ô
±„1tT†ƒ'£>û¿Hˆ+¯›û≤Îu(zäs(*Hh'hQ
;å∞g‹açé†FÌ«Ö=ê`∫?ë‡}TWtÈfx>\∂ò*rn∫¨Gt∂æˆ◊6ÊÊÿf7Ü˘FjSõgss˛–˛›ÁŒ7˛/Ω(⁄÷ˇ%úócÛ‚C¯=LBXd.~«/æ. •‚JV«cq
z†µ÷˜6¢ä;S¡Üø˜ÊBΩ’4óõ$SMÿáÂF÷æ]¯∑3VI‚∆)¸“€¢y[Gå§+m‚Ì¥íÔyg∑üÑ„≥ê}•cƒ√fuÆ{«å!p]õ=:V∫◊ÀàGê„≤¸“	“nÿÒzuÉíjc"XEOLtNGíNŒ∞êv–¨eÇ$Ú„ÅˆíR’ì∏Ãd#§síßP‰É®ÍîUi“~®t¨ò<«nåèbVtÖl&zßN	≤‚+°ÙF»ÀHLÆ‹âà•eT$t•\	bÙ‡ meìıhiÔ´m¸·ØˇÉP£Éü£ù
°ºe	∏f·Fπ”C˜%πv(\T .0ûf˘Q[ëﬁ®>ÛY.b2	ìÖπÄb úªqRªGòíEUÅ∞ZÚª®˘ΩƒAdóµ¬’·‹õ'' ÜÏ4¨¬D,Wùk=ªéØ]πw3@™‚ fe|ÿ≤◊*∂·Qô=y±ç4ç€ë»≈¢…vé§õ,›„h©n•Ä-L⁄ì¥€·ÿ4¬àœÖèÌ⁄<L˝a-úEI< koëﬁ·.£ÆªZ¸{)≤∑m˚(∑˜TÑ	yˇ|)Eÿ Vf}ºß*£¶0nÜ°®÷ú=	¢à÷"ÛmÓ»u¨∏∞F
≠∏EU«æw‚s‚å\ìÍ¸ #Ô„6[7!: H™ô´¿å◊•≥E°7Õí?X/Ju ë3UV7´∏„€ ‰ñPÛóy û _sMøkcµ‚_FÜª◊F •cYˇ«ﬂ¸áˇÖµ&WàO:ço/≥ê9ÀÅùG0·{ÿõ«⁄#&JW¥Û—3.@µ!ìUpÛÛñí¥Ì#ôœp\Øk”+¿$Î´V©6LÕû12"Ø¯ÎäÁì	.yhpµB≈eÓKï"Kæö|•4.∂∏yM¥,ªÛré∑Ó-6Ê/[‡Ø∏FrÓÍcq9πÎ™\{π¶ÿù˚â^ûÓàï¬áû	é`t®¥ŒS¡˝Ç˜K∂ïóÀSÇZ÷yˇÚ ˆˇˇWrK»3• @”’u(Ç∑(ì¯1dÉ'y¢éÙ_j1®∞˘TºxËm*v¶kã™ë!Ì¬J˚ıú”™p€[S+åÀC0Q\è/ËôÈtﬁ∫¥o{Î®–ûæqÃΩŒ≥πˆfìy±ö≈°∆+y${ﬂ_ÿDd,!…dUAr¡RåèQÕ∏\Pwhø7Nus‘@U;§™tõY∆G‹d$1T∆∞π–»¡&Øõö¨,ó®tä™Äì(”Û [»‘3=π∑Ô∂ßá
èoFIª:fâ¶FE?˘à˝Ò8a√uØ˚S;Ÿâ}Œñ@8/Œhª1{.5fW~x±M`ºFQöR‹N‹˜B¬8˘*
_¢óÍ$N⁄∞âvpù’1«ZC0A®Ω‰Ó!ºY√Å®A3˝˚%´ual‚‰º∂QÁ«T‘öj`øi-hùœqP¥√JJ*∫øjò'5Ì—<õÆEπäp˝„Ïß÷	 õÄó8‹{⁄¬7†ø*vÇ@Ù…“Î‰´î˜VÊ‹‚≠4ãyèxÃ:=HÉ	»É˛fYÄ"0œŒoG"ö±.:ú≈€ÒÀ0ŸF´œÃGÉvodXÁ„¶üù©ê—dÁÕ8∑J∏'É⁄«πM°gKŸ˚§,I9™‡…rÒÇ´ì∏Çk∫≠ÅìòˆŸáH±|x9Å~ŒP5é‹Û¯Å\jÂyP  óù&¡9i«t˝ç¢¶VÂVÂ«‰õùÊ··AS·_ã£ÀF@Ê»∆C2ïw·ƒó∫º—aìOæ’ë{≤’:‹;¿∞;§úÓ≈÷u∆;òFäó≈˙qw©µ±‰†4ˆµ*TñVßÙ¬}ïÕ„•'8ÀÙT‹~Gå¯xiQ±î¯óNè¨XfZA’|_:ÇSØ±qxƒ≤mA)r% Qï∏¬v4å.ÈM,zAMÆYè¡Oê¨±_¶£jÃ"∑Òj∆˚‰iJ÷≥d∫	‡j—/|e´Îf9kgdπïúíô˚x3”ƒ+aö8∆Yj'qØw$Ëûvm•ßÅÃWWπÑc›]º»
ﬁ+5°i.l{ π[˘¥X%£˘∆çÉ¡8WEÜëgíœ´rD≠…eôj˚Õ)¿/ÿ‰«µUƒn8vÇæ=‚aÇï
+⁄éã<ª*q}ﬁ““Õ˜≠OZ˙vÁÀ∑πwü“\aU∞CÎ–Ö‘µ¥}WÄ†¡⁄Ùj≤
.æ≠Ú≤ö]…¡’çqCﬁÿèı0rπw∆-¡mY<>ÅY˛&.o∫|ÎqÛiúåÍı`ñsr>¶˜<Vjfû∞ ¬Õ∏èIæı@=g«8q∂@m¡+uˆv›Üv«Ñ!“kÁî◊πÈıï≠D”§`ˆ)GK3b*]ë∂éCöÚm~ÿµäÂáòú:u|8Œ.€∞cq[ZT%‰&¬&?‘Õˆ b{ûõ\æñáÕ∏'∑Q–gÁº–'o4√#dèí˙Æ¡19
C°~Ù¬,7ù ÷¿≈ë	0NπJ+T§π·∏ó˙Í „«#ùìÍÍUA’‰ñ˘QA®âª¡rXÙÇé8¬¿h´ƒBak≈é.€v'ƒˆ™0¡ŒØië@¢˛naqd4•£íN’3J›˜Fa)mŸË
∞õj\ÑÕYsfÈÃ®∆K]súá9g◊ÁáQ?¯´ﬂ˛èˇˆÔ–œŒﬂ∂e⁄0\N~ﬂ]o⁄—u«bM5ò2 O®¸˝â5®ÚÃõlÖ¸«ﬂ¸Êw»⁄«à+æºﬁƒhë≥◊]#?E˜vW5±`¯Rhi¯T1Å≥\»UÚ¡BwµPËÿ˛/Åg¿N;RLY$àÍ“W=òÀ~Ê¬ö;:5ˇÏÉ_åikDgızëfáÓc‹+›~÷ƒe˘|yÇ¸d·lï‘rÁ∫›öÍ3ÃºV¢´®;˘*∂+òf≈ VÖbO±∑‚ Fa†CiÍÂÕ#» ª¢® *Ú”à›‹h¬–æ^aÚçá_º<›µâ*Úê|Ë/ÈçæÚâé˙¿µ~É∫?å¬N≠LéÛ]X¶$Ÿv?ä√¸¨WÏe`éJ{$˚ƒCôùëˇ¸‘í˚¸¯≤/N\ÔhﬁÓö÷Ï}O≥K≈Õzy‰ÁBôb_Lt≈]l'‡√"`8âÍR‚.CñMcπ.∏∂Ërª∫}á :Ô’Uû)ı
©·Ø‚ü…B^oæÇ÷Ao$∞nO\ô«0p¸◊–Ä…óà∏Ω!F`¥ÊI¡ƒ˙lÚºw-ÒûrepÍlg$	›h”ŒÆñb(®ºpÛ≈$ﬂ!ú5w$*t'Ù˘8ËëèSà)¸™IR<@.zÙäÎı“√G¡y*
6–wÕeπ¢^‹&DhÏ]øô˝ty9Û€*`ı´£o ˆráó  ∑D=Õ8÷‹ﬂ"lÈaúå&WjP9ˆ˘SÜΩ`–«2ÄG7b´o?√’œx–Ò/-T||/≥»Î,aﬁùßß∏\¬¸Ñn}™‘|‡±7—≥‡‘Á∆πè> N4¨|kÏﬂ	€% ¨‘j∞Å≥_ÂnCóùMçu˚ÅeG˜ NˆÄ[‹≠À•ﬂﬂ∫6íL\_°e]ŸÒ∂ˇbGπé’?º‹z…~É‹òy°= ◊JŒµd∏l†4`ÚºÏm◊z'õ@∏öˇ»Y-?&±G–6óÁö°∏¬¶sÿã@{ç«)Øœ”˙√T÷NYΩ%\b≥å«D‰õ£Y‚ﬂôb@WÏ{∆ÍJß6`u±øÉëƒI–fsí¬ÒàÉTdP¿+è'Wp1VíÍÅ^0ÜNîw™d˙…zxGÃ,é®¸˙Ä-ŸŒ∆4t"*x5†\<NË%à.®ñJ9Ñ–OKÏ‹%∫∞¬Äﬁ—à…ﬂõ4É*¿1‡„tàÜöô›%«@t•
åzÑq)Tc~© ŸUg,ÉJé:R‘“Ç!È˘N&Äi]…©X•ëß’Ö≈ ˇ¨	æ≤dTñ7ù- ⁄¿e¿› j¬≥P≥ü´·Xô:Ûπ·Dê– ç64ÉHh¸ƒIt∞åH>dÍ^h£÷¯™yp∏’j5wöªá5˝¬í±‰≥*ø!ÍxØWÑ/f◊	ã\mº™`W9ˆ∆©>cá%éìΩd8&‹˙ΩÆZÙ(€∞îE±(∂Un &4†á*ªó*…≈¶—¡OµÄ^t2êd◊fàNh›≈p¨6Òöı6L‚ˆ‰™Éı~û¥ö@Ωª0b0«Q8 ¥£Ä \ÕJs†@#ÍÆ‹¿+/óYò™Å.ﬂ+û·¢]XsNπ«c%€÷ÌA◊OWŸ‹©ôsµ3¡ıE£‡∆Åò+9Ú
À	”’h+ØÑ´ZŸ⁄Xz1ãm§9Æåà≠«¥òsU¬%º ƒÆM≤Àı¨Ôç
UUÅvòﬁ¢‚mí(∫$J(‘EëDsSˇ∫êÑZörÊ∫P6ú≈ÿA7Ç4%n–m‚ãmÚTYû˜∑©€Sj¨ﬁ‰Œ Ÿfvña∂⁄-Œ/˚5G4„&1´'£@ı≤ÍcsyQcÑ¨√p¨ÊhO@|¡åˇ‰*5°qœO÷4—ZWïqY‘¿L*§kÚƒgxÉòÆcuﬁñ˘BüEO‚¡LÛ·ËèÂù‰jŸ∏ËJóó¬¬È3<@5lFqÚ·å‰∂˘Oä¨#( Ö∞îùTí∂|Úˇ›”dv*Ÿ´~‘/ÙFWåÇ‡€
kF—⁄†LÌ5ñuØzΩïb√0ùñ¿”n`(\…ªÉ˝K¬Ò´≤ª® ÅNu¢R‹çß£®•ºg?>∆rû¡òù≈XE∞Ï^Ö‡‹&£9d%Â/6H„~ü?µ§´o¶Iô“¯V5©Q2nõ|ƒvA†√òtrÎ_)Ñ—UW}´ÕM•Ï+¶¥‹ùQ¥
\º@ÀÄ#XÉFÉÔXH Ô`-ÜœÈÎˆ¶◊Íé‚hM˛∂«%m%ªÖÔQMŸîìÀΩE≈”)œ€≠⁄ë»ñ.-ÜÜgçn,Õ≥Øö_4∂+/ÄfÚ¥åì—|Ñî.L˚qÙX$1|Î°€]˘V»T∫ﬁA2]õöLÔÈÅËB…tyûMæAêı€!”ÌpÑŒÉéÓ^(£”∑Bô∫Í§O≠ÉTJë@9Qâü2úΩﬂ$∫2œv∂ZM¨ƒ∏ø’|t;Ñ⁄ß√p@–H†ﬁÅíDâÚ-”)`x	î˜¨Ä2s<-Ù0#Œ<È˝•Œ’y¨fv–º≤‹	ST_É4al‘4kºÆD9rQ≈A[®9ËÑ;k¶AOLa∫ﬁñÄû¢°v9bQçracM\›I‹â“v4ÏEd{VˇôÙ$ßôX0mræïBeW]	ùÓ[)>»Â‚é~4xX[rû	^=¨›wù{pQ·∏¬µˇ!Rıaê§·÷`d&¡ñdïJãbåFy kwŒ—{GÆOv¥÷<ëÀòß9ª£{ªÏAWŒ√P‰7ëÉR£ zƒoŒ¬ÜÕUn≥Ëßz˙f˛™®êF£ VëÃ1ô∆ßéÓÃvcÙScIƒL·aÎàoÉ	¯¢¿
∆¨7π:çR^ñ
ÕL)z/«	“[ƒ√–è÷FpL“jŒ‚m9«dA$·+2è&Ï>—∞≥á%rK5—9e_ä ÖïœRw£và¬œVÇ£%CC	œò˚√dTEπÛÜ	˙ÕWÎÏãﬁ‰w˝pñÈ°@Haoñ˛rbHB§ò”F¯+˚ùÚÙÎôB†Â—^’í˘Û Œ)˙]júÛ⁄îÂh|jÖQ» ç,ß3Ch“Õœï}&G?iﬁ_^Z˛ƒ∞=ù◊‰A´Ö0Ópjrú™Öe^É[$ê\Í<TG«V“8ﬁ]æJ£OÓÉK2Jó„‹F*É≠∞^V<Œ…‘¢Mø7‘“Y¯—%]vÁñWux	µ2ñXiÚﬁØk⁄©ø⁄î'™∏ÚîAßôô‹¢i6w…+ ◊∏—
ª˙Â/ùóz√Éıè'Xÿl…6^‘H¨.g\G
sŸó_öáÔl≈:^HCyH∞⁄ñR˘ŸÂF∑ây(bø‹ê@•p‚[~˜¬J)æ[ì«¸© R?≥äÇØ)L†ÊﬁÓ„≠ÉùÊ€n∞VcwÛpkoó=⁄jmnÌooÌ‚4+Ïƒ“æi≠vúÑ≠∞=N`Dõö¿ '∞ñ˘”∆åc∏¯f~¨ÆÑñG)°j‹pÈù;uı^‘BîﬂÛI‹jJ„—Œ÷ÓsPïj»A⁄M"êa»±$UvKÎÈ~Û‡9›X˝&~πöY—·µ&8òá÷˝œ%À∫÷ˆÁYê3Â º1võ“µ-Na≠ÒÒapL≠5îz¬Í∂ar	œÏhw√ìîæùÑ∞S›®kW®Ÿ‘˛üî'©=”z8ÓD#~oÉæÍ0yx»æ)|Ö~¬Õ7ótkS9†%åP (œÄc<˜®Æ&‰}vfœ‡âg≥ºèˇéˇP/∫úÂﬂ>`:ÑÆFJ¬M?Yy(EÜ≠SxŸ«OtaµΩß;Õü4võ¯„èˆû>⁄j√ç›÷ø‰ãΩßsç?˚≥ÊAÌµ∏∞¿˛,L‚9ÿWFÚÇw‹îúÜ¥H§∏SJ|êDÇXÄå§ìóF âÇ¯'R~†'-òev|Œ® PJK≈›aµÌª›∏ﬂ')•Â–‰™ñıO!_Xwï?s`µàá¿/Œ∞9V¥#
=R OàPr¥ò‡ì∞7D{aÃh£ìsV€‰¸Ô4Üsg<?ÖÌ›	§<ÏÌR∂p˜˜ÏdN¬—π" Òv$®óÎL°Öº¯ÖC∫Ü>I‹-≠Ü”óà*…©»ˇ5"0uAVØHE«·π≈¬+a:H·5j—±¬al&W∞G.{(^£W|—1ÇÕûÑc∫ wQ'J¯Êºf1RNÛjåõ†j>Q
≠å‚!Õº A•Åkë ß/÷SBŸÉÑ*äëú9D∆‚8°êh\Nr÷ê◊E-H‰ .öÁì∞3ná–Øv6Øcãƒ‡2∫x^∂Bt∂5Ä≥É±»Ç{Q“£,™gﬂ˘[˝î-i4ßÖ Ω∏ƒ¯ Ω¢ÛÄCµŒ≤¡›Ç™à=màø^åö≈U”ö«àoDﬁwºõ»J≥Ü˚hÈ>ë?Çè∑~hF·È/{Òq–„í(Ï@'∫¡YÑ<åÀe÷7>]èCBBÕ$Ï¥wÇ!y‘bQºCßÉÌ∞R!‹)ÑV<Í£‹ È¿!©<ÛÜw	”÷%©_π`Â˜1Ó^BÛ‚á~¶n`¯•ûŸ¬tvåÛÊ_≥l8xúæ–¡À›jªJJ£®6êò8÷Áyzï»∏¢e.™#í ‚g∆≠_¿≠«÷≠«˛[…Ò{Á¯„â¯TÚí^b›5˜π:›td]9íâÑQÿ'–Zâ⁄c/wÇ¬¬Aò‡À¥aU0ÆÙ∞apﬁãÉú¬¯˛Ü+@®e¸,•Ö®nnò]¢êb_íaFY˝B⁄†∏a¢©l¶â‘h™ÈõõÆGE©∫•ÿ˜EØ(ØåèA©>„|≥>=;…¨+8N‘íÔJ—à;8Âg¯˜¸∆Vˆ]#~…/¿,Ú~&Ã{íüó≤â_"â”óÓR»y9è?á	Êy∆ò∆âªW≤Ä,‡Òœ@I@Y|8ùÃ›ü˝"1‹	ülQl› SŸDÛ?kÌÌŒs©
˙H=ßéYûI≈ñ˘„g._®|ªÿ“_c–Óí∏ÌƒÌ1Z2Á€I#◊ÏÒÑπZ ÛÙ;ÊQï¡ca÷k]–èAÎÃﬂ© MÚ$‹¯"Ãl‰œâZ“Á©†óÁ^TJœæú«ßø»,^Á8Óúœc–†≥Ÿçzù∫ﬁ%w?€hs®ªœ%TÙ°nÈ¢@[<<ﬂÏEC©üæO¸ã„neNπÙTX1…äàø‚¸Kú£C ‹zJÃ∑AÍNØ>J∆a~
•;ËsıÃ”Ø]ÀwÇ–ÿ‚‚b’Ãø<Îèó∏\}’c˝GvÈ··f¶\¨IÒE@ôOh¿^F£.S‹8_ÌØO…B§T´†ßf2Ayºe∫Œ›◊\˚h⁄˜ *’!t„Î—O≠6Ø|ÚlauQIk4lOùqB≤JØ7öéŒ{©¨h «ŸmaQC–?∆IØ˛·≈1çC˛Íó3/fù∑µ¢◊h¶§‚ß5˜%˚1Ô\F—‹éÆ\ú¡:˚ìÌ≤qz≠B<Øû¡@π@ù,™

àpPJ\[Ü“ZÄë§Cµ˘-Åæ	Fá\ŸI‚!4=N\Öå6˜v&ˇ€vìmÌ6võ∏?–ﬂ ·WuΩ)∑Í∫hRËmøÂ™˘ñ˝NA·¶∆ˆ÷óªîmÃˆõè˜vªõMÿa∑&ﬂl¬:y8˘¶‰ÌùÖç·È.[>$ πÌsg≈ +yœƒ≈Ì ˘hÒQ•˜Zæ¯|y¯Í˘}¯/9=`!£ˇÕﬂ_õyfái?›˙jKùáw›‹;h∂¸Ø‹].M#zïfoìˆU¬F‰≥O]Ÿº»ÅØ@1Ó#∫˘:K*´÷Î8ﬁf;dÈy:BDF4Ù–írá≈√…YÉƒ◊›…zÑ{˝nòaπ—-C–È$	"<m<7õ1®WñP“\m#l@ tıÏ©Ê,¯√ZñN~/ìzÅlrcòƒ∞õAD=è¢û“ èpwfÉó3%WDŸúE˘ÌÛl≥†õéxmLå# µî÷ã¬1>qdÑ0a„†H\Œ	‚,Íåa0CÃ|ÈQöﬂ…<Êoù¿P£ãÉüıËˆ≠ ò~ç¨O~mö!Ò∆ÿ˝ó2åÍÕD7,d2Â+.≥á€¨ë«Qõ%†ﬁ0≤÷PXÑZ È÷$≤Ÿ∑bÖ™tMjA˝Œ:}O‚óÖ`∑pùc!¡	ÄEj‘3ó˙ub•øsB)+´úΩ3‡s1£çœ˝ºxÿb—ÉAÀﬁÅZY¨m|˚˜/ø˝õÔ˛≈∑W˛¸≈∑ˇ ˇ˝Õw	?ø˚5¯øæ˚Wﬂ˛Ì∑ÛÌÇMwÛüo6∑∑õ Ñ=<NŸS$p0∂∫k ùkã∆æ˝˚Ô˛t˝Ô‰Î¸€Ô˛=•Ô˛-æ‘ø¯Ó_˚F_q‘hΩ2´ÃÏ=˝Ñ=b≠πVÛè∏Pûa0Hˇ/<‰_±oˇ˚∑ˇÂªøÑ'}˚ˇ|˜ºˇÁ∑ˇF?ZC˙›ø∆aˇÔxˇ;∏Áoæ˝ox‰/æ˚Fﬁ˙˜xºœwøÜÊqÆ~M”-¸¸¯óﬂ˛Wy·ﬂ}˚ü‡¬øÁÔà«∞;Ùòøú>Œ»ù*´˝P4ÈΩìì®=∂ÇﬁË÷≠?	íÓ{q˚h√˘^péU.Ö⁄]≤cAÑ‘ÆÌ;`¿U4áÓJïhπıœØŸT	y–B/±´òö±4È±4_4&øﬁi≤GM∂ø^„À&;ln>ŸÂÂg–¸€?ÿ{Ùîº¡jöÓJ	ä«í£^ª…t<∂⁄Àlá©Dóë†˘≤ÃW6\J'WÙ˚n®‡IPÄ‹‰˜∞B˘8Óã˚üﬁ[‹48N]Æâ„`gﬂ√†XûAú¬éEDVO◊0±xp:édàÎeõ/µ∏.ÇM∏e=ìC #∏`À>ÇUéıbzøîÁ√4S:÷ïë˙∑-Ur‚äk¶)åHCé^X[,¿Vq£„⁄Àv?E°SÚ!åë‘6OæŸﬁ⁄‹:l m∂ú≥Î»ï"ËÏYÔ‘€+”¶¯D•6ÈOóÿ>jõûe™ ›‡%~QÀxES÷Ph∞Œw-ëßsü¡KWÄñæΩIÁè†à)ﬂŸ˚”ÊÓÌœt^á⁄öÁ≈€òf
 &ÒZ‡†É6>™K
ˆOµÃ™+fÚK¯÷f;ˆœ∂ˇUê—y≥ìœ{Êú¸π[`Ú≠,m©XªBå·\`{„„^t√3/rDä'>Àπµyß'L3Ì˛…õùˆ,â≈ûıe>ÎÈMN˚‰õ6Ì˜Çü£n∞¿v„¡\¬a Æ3Ò%⁄Úì0âÜ®•®/ÇŒ)|âOÿxø§@5∂Í"k˙≈≤ïNÉè:åáå«,¨3gÃMa%Ê©ïq5O›áÇWRûßDAZUÂ¶∆;ä∏∏ge¨<8L‚a˜\◊…ÔÉN~ﬂP¬KY∏∞r|I≤äK¨l5r¢W¶Æ•hﬂc∂G©®ì99Jt9≤âÏNc!çä€#^·7Úãû™YwrúßÏàÀ±;uÕÉØ@œtt√e/™–‚∑ÖõV≤Ü{
>(/ü{‹.Öc‰'ü\•ÆÓz1ıÀçGYeøÒHN\i∑	Wè˝·WøSèâ(
â•‡∏O™]∫
πx≥Aù…^Frâ´OÅë…!€e:ò§O^Vé/Ó,î≥'WÕ·$Y¿aB“Úà]ä⁄ Çú~XÚ5€≤õÇØÒı‰wEºÊñÖJ‚U∏Îa  8•Ÿ<±Ö´¬ˆnXµKGãœæOâö[óó÷Ãπ∏!â™ΩÌ“≥K∆#¨Ÿ!Co]ñz˙˘Utı($òãÖ˜E6r‘äFÌá¢˙«©1°dœAá#—Ú‘â¥@˝µ…≥»èøÚ≤éœ≠(\Tõibækì¬zŸ±iÀ¸, c?]TB;§‡ˆïsafÿàjRàëÊ·´óMÂpyπ=◊€a◊ƒ•dR©Äﬂr‚bg®È-<SÌº≈6„®t.õ„ç8
=Âi[∏¥ßò±≈SµéñÊóÕ’îØo´‹≠òv#P≠a⁄ÄÜÜÙDª7j˝^√&≈W[:HèŒ!72ÎŒ™ôÏKcãïd#yπQjaÕ»é‘Q:Jﬂã“··EÒ∏„8+íª‘Ë∫∏Ä^À[	¿f=±äO§πÖ¡d”™Ïı31Àk'ªNX`≤áòêÄ¿vwü†]VÛ˙Èy ©&bcÜ\áy÷{«àº€?≤‡õ∞ &
¶ïYP$ÏΩÊ3ûuÛlüMt°aƒ/oÛ§ô˙ÖÃüëò¡oã)	ÚΩ„BÍıèL¯&L¯Dîπ™ Ü4‰oáıG›86ívõ˘àÒ@j∂üár’/‘¥òÎ3£ÀÍA∫˚â•ªcÒH%±∫D=S≥órˇ'Ø¨≤§ßipBÃŸ¢!œ…ÆÛ¸–ƒVÒÂﬁ)sõº“¡ÅÁÀ±uÚìé˜ö—üÀua<»s≥Öı85&ﬁóV^Ø¬á'™WX«'&-√Ùª≠Y±Ê%Ω˘)©Ü∞gèô{f €µ„ ∆WhÇÍé“a/8ÁŸ‹ä¢Gb>0Íe≤~‹As^©aåeJæ…ÒyçNÌmêZ¸˚¿haY»áL‡e¨≥≈Yˇ.≠Ây¸#D∂vÌ]ªh^æäFé6ÁÏFÈ%´jã=†Vı©ÀÆ'+ƒo>â¬°wL|…⁄tò¶.î·V]ÿñL¸®ÛR ≥,ÍºRûÃè ¿HôŒì¨Ï$ÊOe˙âÑjgãXÖRf†ô¢</YIù3”PÕ+úOpîú≈èñodhî“'§QLò;˚ë‰G~43ç¨∏Ùx%£/F)K|IÈz
_s?∂—]˙xTœ»M†'ñ¯_Q¸4-Á†µóT«RxØHP-ñ\'uÓsP∂Å˝2LUÒª∞⁄è˝YœûªTÒπô˘∞ÍÕˇ¨ÂäœÚï)ØZé<^˙jX|iÂq∆~rÅØÚS∂TBN˛˙“Ÿ%nS	Yõ¶t√ˆo∏k≤‘È¨)Û®ª˛QYœ\Œú¢Œ˚|k™£…ü„Tµñê£ëƒË6P˘<ëO†˘-qﬂPfsœw¢ç˚∫X€»™Gï’•◊˙â∑qg7ñüÚπ∏=ïv¶û£R µä≠+™âÚíyrWRÜóÙkï◊}π&nwÊö=V˝\(Ÿœe_>˙•Î°ü…å“À‹€øPCÍïwÊÇÂhm-c31¥m°Jmë_∫n’_Í–2l≠¢t/än±»´»|≥/*˜Ec{›g ıWÏÇn:6Õƒê7^Ö.^ÍQ;√ë+R'ˇîSg	€ó1=i[!“ì∫u»Aä	˘B”«Í€YÚÂ‰…B®+ï¬‘}%è¨«U»ΩÚ˛ ôﬂ2àÂÎ∞ís˚®Ÿb{_¥ö_Ò\v–¸Œ4ïDgÁKe~’möc≈†;∑r/ﬂû0Éƒé°~å	óïı∫[bÔV4ÁJgiwÉ7Èªõ¨*^QY=5ë≤ B‰#I9æÿGŒêé‹P≠Ñ˝÷.∫*ÿÀe≠™¬‡éiúEéd’»¢[Òen!‹Ë¨€ïE-’D|^∂ıÌ
%DèCÎ?îx*e⁄•xπ QAzRìøQÂ„∆>Uπ»Ÿ<É≤/]9˘ßÀe8JªäCÆØûŸÓF…É*_®¯g={˙É)üûi¿Jú~Ÿä¶>7[&çç‰'’:_aq‰ Jµƒ+RfCØÒ‚ß #ó/Ú°p‘tµ?ï5˜*‘Á.«0E#%xõ/∏œirrç+ ãö∂"7óñ5≠”ÿËôA_˘√C¿Ä’RŒã1\|Ò‘NÃ†¢2 wûMÆÃÏ‚ÇW∑Ü qù#ª"7k∆Ó"s¥p{OcàvƒAºg&h‘•uïCÑ∑»¸Äm2µƒ‚6Ñ¢-†™W¨˙∆BD©ILÑ§ÌUˆtW´‰abıOkì∞"3‘
«÷’Õ›/_ÚT'B€il>mnìJ∏˘§˘∏Ö…ŸõOªá[Õ∂¿ˆAe—¢ÈÓ™ıÍU≤≤Ô9≤≤´eiÛœ‰W2Ÿ9PÚíÄ·	ÕY>3Ï∞¯œ0HXÔn†∆>œ2‡~*Çt|‹#,∞(ïT9Æp~0~≈LŸüÌaÛ)Ê•@7t$QÚ´Sƒ°¿jÃ±0xÔ<€Í•Âsü	fnüDÉ†'ÚÀUx›SÇÚ©Ë
ùl+˘öXÈ5âGq·økOàŸAî¬Ä‘™" ºè#Œ¶¿ùì]˘£/«1˛ˇ‘}9f{Nﬂåä:£ïUòﬁgS∫˙√ﬂ˝Øﬂõ˘øZrD#¯€r$\√ïP…ô‡KÙêã¥BNÉº∂£[∂wtï^Wﬂ
/SÕ6_aœp£îÇ‹˝ìy.¯ÜæíC‚GOƒ˚Èâ¯—±ê}~t,ºÉéÖ˜¡üPfˇ˛¸	è&ﬂ6∂∂[¥uîp^¥}§2F_mµ∞†”èÖ
%œπqá¬7¸ËR¯—•£K¡y›è.Öõw)(∆B5∑\ 4ÜT¨ A≈6Áùt)ûi<
vN◊{ËPx<!öíQ¥‰p ºŸ~Ä~¢2∑àéˇ	  ˇˇÏΩ}sIö¯ä∂ßN$≈ñ‘ëêÑæô†∫g¨U¥ä@ë®i Ö≠(±πåûw◊ûç;;^;.s—{7£â€˚÷ü}˜ó˘%∫ˇÌ/pÛÓy2≥≤ÚΩ
•÷Ã6fFC™≤2üÃ|Úy˝=R’zä‡'r&õYÛ◊*nX‘9wUÄ7Ö}∂÷©wà%—2<‚(eŒ~iTÇ/±nª≠˝›É÷QÁagÒâI˚ß˚áG[V »íÍ√éçsz‡2,ΩMÍ∞d ˙>E4lv˚4Ï]g}≈⁄ß|œÔQp¯Ëõ˘cî©uœÎΩÈ}°◊ã∞1÷Jc‚ÊüßS,ø~EÃ˝≥a%7"·N3d˜^TÉ9K„Y ¯]4∆≤g°Ärœ∞l9[T—Ú›˜‹ 'CÊíjXΩê£’˜a‰,∆¶G¥⁄+i ªç÷:Î<e/6Ω-vnlÉî±≥h7ÆÜΩÏ[∆ëdÜ≠h∞Rì«~x⁄ÿ—Ü»\óÓ¨òÂÇ©J´¡ŒÕÅha≤•ñNl„Y‡õÏ@pôò-É±/∆π÷*
}€Ò=})¡KÙèÔ~˘74yçﬁì‡ö√ä>¡Ï˘gsOåZÌ¨ÃÃ‰ñe13	ê‘V∆Yö…}\01ooéÆ^Ø^c]ØS$Óm6ˆπhÎÄ˛qI4∆aÕÙ®áXÎ'˘∂Ù4àÜ∞ ‰∫k$‡	√E∑€´eÀ*v∫ï{©Ò E£–zëú¯lπ’‡D∑HÄ<M% a.Ë¥‹û0röìb/t#ñS©ÃHPBõÙ€]◊•úujùr∂≥©ø‘ßD∫¨ÛºŒô%TÆè“hÖÙlíA≠içÏ†è∏ï'€Ö´éÆÿ‡8OA*]¯dG°æ™I°´|éF≥¶ëˆ{Yd3w@Ê<2ìà¶÷B&ÍÁB,Æº ©OO.0pñÛ¡)àfeùäàÛó˜V¬∏î∂á√I%XıÓñqyáYd∏◊ñ€ÖÖs1áeÃ»¨◊j{ÿƒÊ`bÏÛÊ¶∞πòò¸Rõ¨ÃÎÑÂK<˚U4Óæ
^˘b Ì]&9πŸK˝ÅZø¥K>#XëÒÀª
˝Œ#√ld˛ñn[.2:.cÄ^π”Ÿ¢I muAçÏ—ör»‹Œˇ.“+ÅR·Añ<r/íƒ—ãTRˆ©‰FqH\gåÛÕø«w#€Ìú}QVP]ˆ™∏˚LuÓ–êí%\Z≥>*r
e>êK°1Ó˙s[2d™ßÉ^ÿZ˘¡ÓEÅ}{oy˚vA÷™OÜq˝‰≤úÍ√nvFA*±h,.#Ñ;ènèôG•gëÒÌÄ∞zCÜ%yàZòÜ£	®@hú®¶Y,≥:#§˙∏ùºUN”,ÕÂç Ÿœ¥
ªG4≥…ó|∞ºLjµŸ›ﬂ~∫”&ÕM“~Ù®Ωu‘yD™üÔ˛‰—˛·V{o˘‡d6fÊ%¯?âì^∏Km;’ãÃ ‹QÕ#˜I•≤Hır¯ŒØ]¬jUo˚tì∞¬æü®∑¬uÜŸsG}rπ@cEYdhoñ vFXcuÈcÕ‹ Ø±˙…ÏVÍ>πu´*?ã&uÈ˚RÇÒª‘‰ﬁ⁄ﬁÌÏ}‹πÇ˛IÂ° ÎRù/,ΩÈ,äG®˝˙`˘áÿÌRá˚·I0N2ê“}ê%∫ª4£»M Í√√P‰ë–k∑d¿'„◊M÷úÙÍg9(—¢äîÙ∫2KÅe¿*∫áTÂ~¬ËxUz—T:à_∂˙}⁄Nó˝-7¬K-À–Ig˜”?ï€ï#?∆ã\”ÁX¡âTÈÏQú—p\ˆŸsË5]+“≈¥*ˇ?û∆I≤∑ƒW•—'»å–ës˛˚yﬁ¥˛<™æ·,
_¬~a˛åQZØ∂q›ë Nß{TyPetÍns˚
ÖtVÆ˙)ÁsÄlsKs€∏¨ÙÓ0ÏkΩ«∂Ï"YXÀpj<®^\“∆·ø¿J2¬†Ÿ7bA£iòÊØÜÛ)ªcoÿüÑc˙Ú=À˛QHM·1°∑Ç◊î*
!É> qŸÕ∞√VmÀ˙ìBFò)¨A˛†äˇ*÷/5¡®´^Û/+gÀ|ôû≈€·0‰€uKª8o€lÊÿ&"Xáû∫Ë‘È˚Ì(ﬁÖﬂ•M«.∏vûÎ]tä±M7Ú¨}•p≤∑»dW ø1£\<>âí£ê‘Íñy}Ó∂S:ä∞œﬂé”4‚≠wmøÃ›~ü=[õ6∫-æ™ÏÉE¯Q“è“^“»ùCÙ  8éÜºNbäºÖﬂ-Õ 6uœIÄŒÀ¿
fΩ)·qÉ—8àÆ‰}c?∑˙(Ä”ﬁHî˛çgàˆÛ†Zóáf$uHmHW-ªÔ€—
CêÊu/˚¶<
ªèôÍ»¡®\4éGõ(∏–/,¨]˙é÷ô¸Î(∑–dó“,∆)ªÄæ∏ìM≠ŸÖlÛv˙ŸMóÚ í‰4îû™RäL~ºπœ0¢YÖ'“%}Î2nøÈl/Üµi4
©?c˙⁄G$=˜‡. ]˚‰∆Vï{o ômåO√*Ô7kyrhÛˆ£¢ùÈ"H ñCüíèRÈE~Œ´Ó.,ùD„~ÆHT_“7æ¯P O¯ê'(º†∫–À0Ÿ˝{≤íÚ>ıwﬁ¶Ëˆ_Í¬Çî»§BLJ7Q±K¥¿§ÛKN,Â’ãŸxûÀÎ"seeêèö6¥ƒ~ÆÚ1≥~:™\®[∞‹˘AF*N!Ú1©¿>&îL*ñh	Ì>,†‘B£∂ºÂ>3Wú§–€ W—¡-±]Ò}(7KWxó¥ã∏sÇÉ6õL´ïœ¬nÜØ`£˙ïP«xDSÙ∏ÁIJ*Ló*bXÇ÷'‰s¢ ·\√œ‘§#=+N´a≥,âÙŸ s=S‚©—óº$öÃÌÔã°D¿z…˘d/%@∏xÙÙigª … S’†∞?òáßh´‚≥<iî?∆YXæ+lÙ•ç–«ñ–çÿöVW¥V…«•[HAüÅø´ÀCÙá±PmB˘≥¥•=î&WØ{4ºí=(1€¸aqÒS©ÖOvk^Ï”¡“…0éì* >&Ù£,‹˜crwee·ÚE÷<nòMi∑àÎCœ_*Âƒ®À${∆‡˘Ñüüõ§πHœXˆa^@
ä⁄‰∑(˜Àiéõ‰ôòŸ6é¶ùÕ‹‰ÉdÔt˜3ÛŒ¢t'mª ]c&`8â:åU‰%ﬁ&∫ıyôcŒ≠Úx£>Ûm∏xı:ã’ „Dî÷a5´¸,údˆU%ÒL∫+3b<œ.)åB2=ü‡A|ıãùˆ÷≈‘©,RÍÏ#-ÑãL|—Æ,í˙ {
h%Åˆ˛;Ô%n≤∫ﬁÑe‘XÉ÷W≤`≠≠¯7áN"˚H`„`RıGdg6ß „x¯$l{g](Ö0Ôïá˚{8n,/≥4ù— "y"ﬂ÷˚vŸ¿0†ñ≥≥ê∆~ﬂ‰Àqei+ﬂ¡˘U‹ƒh=—!Ï≥á.À{Ÿ>(â√Æ2&Œ.ıTså[;$Mï(Çh5€ªä`iäöÜ∞i7-ßï˝òB';ÈÌÏ˝›◊_ˇ9≤ç38{$ùızWøNYP◊vH•:8√©§!ÖÇ›™H“•,<ùPÛ¥SPtΩÂd6‚ÇzU¥¨bC;I(Ì∞⁄<-3òíΩx¥H`‘ÿN8%¯ É	(-B–ÄÕ3ÒÉVõJ^äãQdFi—œj§⁄I2†√~ôcüÿ»Sx‘{ü*uº[àØuPZÃÍÕ÷#›≤ﬁ’ßy™⁄ñPü°m;DΩ≠àY®‹ÇÕ¨Ã0‘÷¢˛¢:˚vNí-!æi¶XÉ‹ä¿≈»L	«'√Ñn=ÿ&Ò$ìiåÒn4¿ÅÖ!•Q8Ïßb7YçhF∂˛ Ω¶ Ñ>Mm≥<YΩ KKK”¸¢êB∞$iÈ&ü‹,¢rÆláO»(J…’ﬂíü£∑Ea]N÷[∆|™älV‰´”≠ä§AîÇ&2„˛Â~¢ =OÃ‘µåKÑ$T…ãπ	ˆ@3(JoVüaÏ”ü§ãÇåaÙT¥KLÖJe‡é EåC¶ˆ≠ló$Ñ„Otê—öΩiìò∆»˚íDãjPHÛ™°}àx˚üﬂ5·¶€Mb∑ˆ‚¶∆5ï?·R.?—È-öƒfrêÑX9ı†€aqr“)k_≥egˆk‚6QÀƒ¥8kø⁄ÓäË¢∞%s„†ŸWòa¯æaÏ		ûy	0hbK‚Øä·\⁄fôÍùﬂ≠Ê>fﬂÈ·˝Ωå#©M/»⁄6€i·È*s~µ9∑pà€Qæ7ﬂã¸≠ÏÃ#jóp≈ ≥Ï952*fßEÍî8eºã;ÊrH6›tπŒ…ôQºò?Í^	UÑÀ¥√pL@ÿäÜ˝ëô≤]g÷t ¨$kÂv*~ìÊ∑fn»‘W5lÒıa3Ä…´CÙ‡æ÷®÷éË ∂•è@÷(àz§*µL‚Òä95}Ñ≥ÁúqØù≤òÇ∆≤}êı,òNÉﬁ¿bCÃ∆¸“i<§ŒÚó≤,‰†Óô”lQäqΩ\p“œ$ óoÄÇZáùÑ47ß°º∑›Tî∑πç§‚mIàé1À¥9◊Ö≈1'ÔQm7À[ˆQvD§≥…Œ48$ñ®¢rß!4±´◊¿ÆAÓÄ™ (£è∫
TIØ^g˙äºª√WaeŸÁ%1q≈J)muç
ÂÛak„rJúüf|¸e9iR"›•†ØÈªÀÔ≥…zËì‚0ÏNffÌ≠E)5Ït.±0S5sÒêõ8C*"bœ	¶F°Õ-Í1√ìoÿaÊéÌœNûS`î9˘#µKˆ àÃAà™}Ldgüƒ‹≈ÉmŸlx¿√ß§ã“Ÿ[Œx…óäì1=∑_ øÒ’Jfîòb–år√=v√^<Æq ?Voo/úMì‹J©ÿ?]3-TLaŒ¥D$—ìü*ßVSg¶EfsR4_&˛ù)˘Ù€¨Œ√&µπy^¨∫∫î¡E1Åô][¨’‡≠∞•~Â&®Ï–b?≤Ä\ßMô2[É/4Æ/f∞Q`wüª¨)“ÍrjûoÿyYt≤*õíüçÏ80?ÇI4&√X$P¡®1 ÓS`|∏íxíÑg»≥ˇij?ª9?u™Òüj‘⁄$/‰ﬁŸ¸Óπ÷¡òŸãﬂ}˝Ø~ÀÎYÄ6ÿÕ-ˇä2»‘ù XV<Ï√6ˇB˙íìxÈÖÍäﬁJ†ßíE„eêåaß<G†TR†¢"ópk	o[D=$ÁüÛÁ≈âXUãŒPB˛t2ç@≤l	£ndaÜ”}…ü≠ƒ£˝Ò\H[‹vg<¬±"˜hù°1åîVY ¬%¥‡L∆Õ‰b›ÔhpÊj[¥ŒÓÕ=πbú‘Ãfˇïıüﬁ nœÔaœdá≤qËæ©ƒ.œ¨*T“©TgQS-’3]ë^—“•ä˝iÍµ™\ OH':'•¸´È@˝/‚á›ÀÃ ™8”ŸÈëãŸ9e+iÿumJ£w(˘˜Ñ¸ñma–ËõÇ#´—j[_d∫ÏÖ=zpπ¬ Ãñ∏_t÷¶»ƒ+÷oËöLUâx*;∞õAÍ&»¢†Eæ9ï∞±˘»§æ˛F∆=
NÉ4”ºÈÄ†≠˘∆#øú›Æ∑«Noj∏«h“?	g◊¨w,yÀñë0hˆ2$¡;≠M§£ËﬁÃÕ<h©3$<∞∞[ñﬂÉ®ãúΩ•‹ÿÁø˜¶hÅc%Ç ˆΩè˜‘ƒkﬂê,ÿX˙≈<6∫X‚˛⁄ÕRiÚY0ézQ8vRiﬁÚÛŸË8æÅï%ﬁTr≈ËΩ/∫_…úÙcS¥9ÕÀS®ƒ N}+	mè-H" ≥Ë#ˇN{)u§Íô+tm∫gOï""øπ"˜Nz≠Ë°t-Ô%ˇ%0]ú∆ßßCŸñ\çÑ?@w5ÛÑ #B(@ø√kô÷ˆ,Í?ﬂ§
˛≈DIteÄŒÉ±ò∫ä_3’S’<ôÇ	“ÏlÑ®dV>2é˚πÇ¡Qa”KBº´xã≈±ÖÆè…t &çzÜ;WMÕ≤ZòßbòuöU±â‹ˆ&Y°˜‚>ïπÀ[∏mMEi6–îô6Úå?ÛúfQ´!…ÕA5¯ón–,9sS. é5≈≥’É£ÉoIüE–°èºáŸ(r4J:=¢B é83y÷`CMl¨¨,ﬂUkç Ù«À⁄ùÜ¿
K"√bn”W√~ÈœXàYmìù Ö∏p‰∫1Q≤YÒ1‡ÓÏx:a)ûÜˆ™’£¯∫*‚äNÇ‡tÙƒì‚QùLkıÂ©—˛R2º¢^÷ÍÎdP´Q∆∑)A´≥,~A
â°ıïŒZViù” )Ëº∞é/¨´Ω˘€Â¬Î+zµòº‘pa• ⁄Œ1Ê{èék´Ÿ Y•òºÇNëAÍÇnxVÒMåø˚˙ﬂ¸4-ÊóÎ¸2CDÇ?˛´ÇÉdf=S¢°Çˇëµ⁄µéfœgU`4éºv%Ø÷ø¡vÔXŸ–Òœ∏s
òz”HÃuÂÔÊàñ*/€mÖÅ3†1ó=ü”ÇicI0xêoeäÃ÷ãΩà⁄≥>d∑_æP	¿Úßµôk•itä~•œs;r™„¯ï6ë“I‡62jKLkk∞/%ˆ⁄‘B¿)Æigç$ÂÂ¬úx°›%ŸπYmÊeê"´T|Dü8Zd’ò≠DsH»üa»o›äá1ûßZzΩ≤¥¸t≥=Íò¢Ø~@ö∂¶êy…9oæÄÜ¡‰oπwü4®ÌâΩ∏Åı•åkÒW
Fß≥¥Øs¥œ ÎYÛ¢ÊñV[czh“dØ®|b¬2xJ›x ‹ñ¢!£H¬k_w2âÂ;+2ÆÖ∞«Ò»]p√Y¶°dMñºzäŸ‹<ﬂ<]∑∏ú˜ìXh‘üø÷C8ëJÖx.˘#¶û≠<ødS¯ókD^Hà©4Tã8 ÒÿPZ|ñoú´ÑÕº®,œÓ,5ÀÅGÒÇ-2ˇ%≤¡FY¶ˇªõ%kà„≠Ã˘”lôz…ÈBï∫„¡[7y]íúz!íÿ}ódÎ¿Û ®·CJπP«¬ÍAIúGÍçÍ⁄†±÷ôF†‹Ø∞æÜËïﬁR$˛ÖÙ›¯€ˇÔˇ˛◊ûÂ„∫>‹‹âﬁYıîÖcßøı•£õx,OòV”ûÌüK˜R¡ ıçÕéMˆ÷TLC¡´’(˘&À¨ŒÒ©ﬁQj6úJ±·Ωx4ô…ı§áë=å„/1T=´V·¨Zïé''Ê°»ı†A˙L]¡‚ò®B>ïDõD‡ƒ®nÿò¥¶Yd¯A,(8•+yÄ•π[d®wÆ05˜È)=¬nbA´%Ã=¶∫∆êyº≈pÏ€O€t™iÆöÇÙm`3 â†˝%ôXÈÊJv≠}≠Ïëuebí™˘	DπyF˚zx§‰+`•˙æ`˚ËB2xÅ.xÇZ“‡˝AÑÂC√ñ≈m_Ωû„sÛGïjÜ≤•º¿}µ5œíxºø‘˜ﬂBç¬øñçÁÄ—‚mRcP˘∆Ù›enfÈ›h¡Î:qKÍVjªÖ!»=¥DMvAÇ†¯√‡<ûM’≈Ì^⁄ÌÙöö‘!åf√ﬂËL}÷ç0
úƒ¡ †ŸBC	frP{)L¿Æ¸
xD0D5«Îˆ,õƒøB	ø°ÿ–∞®\÷·¬äπÓŸ⁄ èû{Mvx[√®ß)^mLøÂ9Óq°)äèyUi®é>~ÎT÷mBëwòlàœÍM-Ö"Â(=£YmöRŸ.7#g´0ª≈3g◊e9‹„AÒ®øBˇ8Gê∫…¥∂aZ]$“†—ÖÒ{+&uÆCg1‚ósÆu´‹áî¯Cç0Ú˛˝íú∆8õ}d= #≈‚≤TÒ.òµõ6eΩã9íôw8Ók,©ägK;√0Œˇî¨¯Í√c,$√N˝îw≠Íjú"ÀÖÈb3…›?‰cR∑à∆v∞øb¥?Ãü∏.9∂£åYig]X7À‚Oji/° k^áM%–≤ïMC€=”^‰≠]˝Ïè∂◊ZèVÔ<_^”› rıΩBä–zÕÎb€ƒQ#{‘◊¨ÊπÑÄû$,ä#Õ≈1HÇßt`ùH~õ‰≈,V?º8Ä+&πSÊr·≈¢ı±nÙ&s˜∞7˚-‹ã∑!ˇ#|H	˘ÛEQæB≥†ïÜîuf,ñU›C”ÂU]∞À'sùÀv‚äÑÖè#b≠Ã†ª∂„Ôa‹tj3îÂ≠Í65wäYΩ`–0AsáÜŸå…ØNâˇ[!t$õ_¨|—òº˙tà/í”„†∫≤Hˇ≥¥—\xn0±«aJÖ}t ∂y˛<Ç,>—ˆ¸†°u‹I.lıh(ËtœM ‹ó©ö˙bÕÇe›YtA≠—øù1≠ 9á0®,!wu}Â¸GD:÷∆8ÒLû˛’–_º+‹Bˆ—@≤è	ø ~—a≤èé!ÔÉÀê},Ÿ«”ê}.5X¬ö¿¶î_„E	”ı‰Uç⁄ÕVÖ˙Ü´DhpÓÆd“psp…Ô®í‚‹\9É–ÿ8*qR£ÜDT•e“6SÑ3Æ›mÊµuæ¢±8Aeı!≥9Œ4~≥¸f-„`7ÓÆØl=◊ôU≥8˜≠x8Ä NΩÆ¸Î*î*dS9,Jg(ÖQE”ﬂ,3¯≈ˇM+>»%≈¨m	A ôÖW}Ô†+ESóFÚ˝+t≤X ¥=,·°fêßÆr/≤´’ÿëóX∑∞€ï£¨Ω/2ÿV€ÀZ?%”i√ã…e´òZ	äÑw@cQ}…˜Ñ˘	ç5r-Pª5é-œVrú`DHfû@ÏùÍ~rå£”$ç¬”PeS¯ÁùDä_˚ﬁN"Ì›;úDã@#ÕüGßS≥ÉŸ/ò˛7ô‹’=Xåi◊ó•¶”0Ÿÿñ∏n`)^ ˙q[
¶@π›âx†‹ÂÅ5pµñÁ•aÓó_„l,i⁄¨KÅQçkÖÆu-ë™T[Js&kß¶ª Á=<∑¢§7ºÀ˘ò¥~NQx»l,°]¿ £qXfyÍz≠tL$—(HŒ	°$®∫OG©Zó¨É.5©*©#%ﬂÂSÛBÜe/∞AJ5Ö ˘ä@GsËÿ 4	*¢∫·Ô¢€9jwY·≤‘Z´ÃÂX£Ü¢‘¥9òÏZ+M-F
ç_Ø;˘µ^L≈≠épRÏY†åoV&«Œ¨Aè‰ÖsîàNWçc„«4òt¥ª∂T”çÀN„6S´/ò`≥´Q;hìE5ÉÔ97¯Jªî‹åÉÂ^4ûÃ‘"ÅàŒ«¥K’/2Å	Tπ_9{òÿﬂ‡)më–Xû€“R≈≈L_
Î≥•E¡LÎ
◊úkı5©i¨·⁄kŒ)dÍoæh§—ljRz}g∞ÍóQW@z€(tùzƒ8\öbY∆ÈmŒ8°(¨ìr;~È—´‘√X∞x≈ï™¶ã‘}¬)KÅè—xÂ5âf?srXÛ‚aîqA2áÄgSÿc£úÖ•2ûŒ"ûÚaù◊A*À•Ie4:ªiüúXÊßöµ§å˚M˘"òY‰)M,∑y;ÍM’…≤≤Sq›àDá√TN8Û3∂ÜSK∫-Q<∆√ï˘•¯ıi<ÉïÁè	Ï›8–.f¥f‰g=:%F˝MV;»a∂∏yd˝ V•b`‹*æÇ˘ç-}å&≈U…≠iêÓ1,·—1ÙÔM¥˙¸≠Êavo∞jòiÃ{MKÊ§M[D=+\kuûòûÍ‚!f*='‘†Sá[Ü
ì˚ÍkÀKlˇ‰Û¡Üº‘¢3ú%ØÓ-V-Wm%‰‹±}yÃ¢‡W◊œ'+π∫†¢Ù¶3fa≈äQË¶0Eçˇà¢ÒEAîR≥≤¬úÔ)À¯å @{±µí°Ø∂"ıéXFØ2™ìÿm+9ÍóÆ¡)O;-ªw'”`h!çmIÃQ	˘È8»"˛èâÍ¸Év/ù¡W/üWπ/˝Îñ-ˇk¡¯cI8V„0fZ.d‹0j®	«Aû=∞‘¥Õ∏öá"Y56Ã-Qêã‚T~≠sÀbUÎkJÄ1S˛f{{∆vêi7)MeK±K=ÔÖ_ı◊êÕ≥ïl˛õ‚⁄∑[a
"q˝N±,›‰Ê ¡B`tXV)ÖçRN›»ÍÜ®I⁄xö1D§„{0ïCáÌíËxÜ®ce¯áπ“Nì®Ot„¶∞k”—f˛µÅ'p˛u’3Ω◊ô.ë¡bèªı$$‰ê ˘o˛‰≤ÏêÊ‚«™ëz‰¶`πÑÇ2Ûíç»ay bÃÕ@¯∑ÔÆæù@æ^ò˙‹Å∆:zÊKg≥nl∞ìHp“˙ä‰/ÀY¶ñÕ£»*qekmxjx∆(˜}eDÕ;:Ïû≥ı<”ÍMv˙^+nW\qﬁlπhœ¢€N—#–Ë¶qÌ!1%‘	¬sµ4ÉSBäLÎRãK+Cp=ı’⁄ äåaùÀs”A§´ñsïVl∂—dv	w¿°(fì‹Q#w'lﬂÍ)¿ï∑l0Fäñ¡Â®‚Ç-Ù‘Á_4∆Bì8l˝∑å¡±⁄nphÆ7‡YêƒÒ¥Dj·Oãd≈∂~›—Ë÷P[Î SN¨ıÀP¥´‰º˙jXyªØˇı/A“Ò%aXŒ#Xú¨¬ΩÜ™∫q?9YÛú˙ë~–§'–ŒG|fRjËØBw=ÊìjÑ0£u9Ø⁄+¿PCLÜëS¬aso®kIòFbóŒ`\–l(¥xg0C|W¨Ê9ƒä:!öo@´HI4â≥£mCjÅÖªNÄ`ã@|ﬂÃÄoÿÇB˝'y8ΩÕ-b{œ‹fOùÒÚXEÓ4x«ä∑ÆØ«	ÀQÍÔ0Í/Êâ›sC’ã·Ì,ûÎ=4&‰iA”xñ““h|i•$@'ñy	h,Zñ^≠WtÇÈ9ÉÕ4égCÑo{ìÇCB3%3£ûmıñQ¯∂ÿc≈}∑≤~;ø¡j E`áãˆ√£ß‹õïk~íÛJÔ†≥fSv~5Ì∑svnD‡«aíy`Ô´»DôsÓC{–BÀŸ@π.≠¸ä€Äf=√Pı±ø˛ªˇ—˜}˜Ôˇ_W£v±‘jÖ1_Q¬0‚ENhÍ‚°Õ˛1•Ø2ù]tÏ4vó7›CC≈$≥πZyk#¨gÌ4—ÿπÓO;6ç‡wVä}µ*Ô)√]xW5±á:O^·˘∞õÖIﬁ[ûÆ”@Vs‰vìÎÆ€äÄS«⁄NΩ(Ωvw≤íê-ë‰wÕvh ≠=[›:Ë.\∑µr®'›ˆıZëUêˇX¢ñª)¯%±HŒÖ{oz˜œ˙ÇnÊ°a/Ω	¡7èF"∑[ìÑ}¸»$ÕπëIÿÁ≠„ì∞œ;F)±øÙbï∞è±Ñ}êÀ:¨ÑNûÜ—Ó@-ñåÍM…ø7Ìª6,˜(«Dë s˝JwÒΩÜîDê†‹q,u∏†%›MN’Ÿ›“À⁄2ÄˇIÊ5‡J9ú0è¯XÿπyVƒ†|ñOy‰≈(6´∂UÖíÒUÊ6‹z…*!ß)¡»{W Ñë)¯†¿–Ëç1£Ê.Ó}Yy–”Æp—Û&¢ñÎo"1?E‹ù2;ûŸ€ﬂbGM¶‰7ã;Î®Ú¯˝0+*ç1‹Ã[` ◊ÕãL√…ê…h¿}Ò1˙ÚËOÖ»5I| .oïhpªZyõ7ñ¿ÇëcDs©F-¡>,3SÇysw≥:îK¬pv
9GÈ›∆ÂÎíD	â—$å$*^ì6Ì19º˙5¶/Uª∞3]6˘π»Òûä"ñåˇz…§¿Cô}ÊÄD >◊ÑFíü")˚x†í≤èÊ<ÂÅ<~∏∆'‘\Q<¶Ê&Pœ”’IÊ∆Xbü¢ï9©jí‘›4{∂Ã6)r‹J˜]oÖx}ŒÚÏ£BeYÁªéØuæÀ@ceëµÀÍ!'70œHçÚÄ:∆„o}∂luÒnhŒÃS∂‰Ω∆åÜ”(πë	;JÇTE xSˆÜíøÀ™Ü/÷°–DCvc¸ÄñÍrqŒﬂïØ™»‚ä_U3\,é;S´¶óOì‡ú⁄£-J›≥ï•Fóê*»x)]IåY?∞P&ÛˆÈ°∆Jò©;AS!+∫Â¡iƒÍÆ)Ø§CªØ7yiﬁs&–($ÎÍè„∏É?ÔÜiä?Wb]ûOéYëµ‰Í5ç DÙ|‹ıj¿æ∫Y<∂å«n´ΩiÌ∂Y”&ìJì`l1¡zMØ±˙éO¨6ﬁ2∑Â’qböou`ãØVoæ‚öˆWß›ıVAç«K∞›,-∑ƒZ~drñÏπ†M?ëX#y“-º`Ty–=√",¬ËIô§à‚(“<î¢(Z¢ÏÏ…#ÆÁ_b<” ˇQÃßJös)˚)∑µjå#KmáßeÒ©}wΩ!pµÁîævbÑ‘FâP-aõÜX÷¿<ñµ3»I¥%i˝F	∫jYc›‚‡	O+ê’∏A˜Ì`iπ@Ã+H M¸&f±.ƒ/ßÜ\ö„dü
}ÀQÀΩÀ¢ZDÔ∫ôo€∞ê^°C08ˇ÷qŸ^KZ^Á2πñ2∏Úz∂ﬁùV¥⁄ÊE∑Q¢bBÏ∫0óUoã]4ÃMÆZ+´I—vÙ⁄Lçq”9)ç™\J»Âﬂ”n.∆É≥◊}F‰Ë–õAudD5'}Ì.÷˙™´rê6⁄¨¢ W8R¥]À|)C(	vë0K≥spÔ∂ΩµEiÉÓ#>É˛]ï[DJ¨aj/„U∏˚!?Ω±e<óu“\T"“¥CJÎ*Og‘¨ó%◊U·J»¨ìjåÓ·ìk,”:IA)¿˛ì…¨äY	ˆõú∆yÕñÊdÍ'ùÜ◊ÖóÓ»sòù{71É÷JœÑŸ¨ìÂßÃ˛Î|5Ó-Á˙∑˛´.KÍûjºîQ(v˜∑[;õ§µΩM>ﬂ?¸I˚PFmj1ã¡A¶ò±û7HÉy[}Î›a*à∆0k¡˛≈9Ò¶ıG˝|·Ê	~œä˛s¯*özüóœÙËh)—÷mmÖ|ÖÀND
ü≥<îªNCâ+‘-KRŸ¿ÜLo±±"v˜9/ﬂH-xÑeöw8∂9o›{”åèP£¥ºßu7∫¨N¥aAÊîB⁄Á+Î ùºππ†î≈Âª_˛;À≤∑o"{ˆ¢C{=˜îd„ôXch"aπNÙ/w8y9g¶„í[†ú3Îˆr}≈Ãç‡`q‹äw?˜\F'NÛº Ín{ãÕQ`Å”£*ı]9hùÊœ#ùµ0òSÓŒ–\3q[CgŒGbÀÎ°øÿr{L’_™Àñ«kö™ø[π⁄JÆ^Pö–D“øM!˛h<y<¡<8¸}å˛éAÃì„Ê“vú@s.ÃÃ:ﬂ‰∏≥®ÒπïñøœôRÈ4∆Ã„i*»ÅËÙa[j0ÿÛQ›$àÜ°–ò”Zõ—≈0é√a±AÀë“–Üÿ˛√Åª∑LõÛºŒÑùS?
ÿ\˚’&˘YÎ…œZ>ÔØ^ŒVmK¨_éßà≠	;kæKà}'nú!ég∆Wœ#:~ú◊Æ°¢ôcÕsÒ™E[Æa»YpJÚèªg9séèÔp’ÌÌÔæÖ∑ˇÙüv˜ü~?ãŒàVÇ_Uá⁄<ãÒù≠ƒÔyÈ:%Nü¬SdÓuÓZÂ•œ∂ ùÑ9m*∂7Kñ√Ù}'Ω{Ê^Jç~e4Ó|ÌÛÉ[[˝NTOæö⁄∞A‰~/gèåeüR†ûOÑx!ñß2r{ çCª˜µ’Ó≥àÚònKÖGÛí~K'—∏œ‡/z’_Pdbuó∏P? 6ıﬁ)Wü†]ﬂŒcàQ}*˛§≈·1$H:Òf6æfı* oÆYÙ0ˇxB7[ ï ÉZS.á¨
›ò„Sã}T´›[fOxúœ*	MSrYÒôm}aEºÇ)Õ)„+ó-pD·]HZøC∑h v§ˆ,õ¡7˜u|ˇº±É¬¯±3x¬/ÇÁ–Uà°ÈiDb¯ŒÇüÇaî^ΩvVE‹“/_“≈CÙ≤ûÑ≥EXv	∫^ˇx6:é…n4Üox≤¸y'åó∂∑±“úÉ€‰Õ!d¯Ö]∆p Æ.9å7≠rm◊÷Ä˘kËDA∏069ûR◊7(KœµìOÑÛÃçH‰«Ω&c∑;ˆ-»‰Ovk++W⁄ª›s…‡•íjﬂ@˜ﬁ:è †‘¥R∑ôˇ¡∑$Ëˇní¢õ·CòqºÍ8ã6JÅ(˛>
„ñ Gy≥5ﬂè] ä∑ΩÉ=‡s≤IØ¨oi)Yd∆˛Ò “©cı¥öG®/dÛ¬ÖX¯V(ƒjb,<rôWJËïH^Öõ¸Õóî[Ç-íao‹Ü‡qo'¨Ë˛0lı≠ÅÀ∂<·æ$Êáë‹d“æÃ6Í´°ÏZ‚2ﬂŒÍäQ'Oslè¶ †¯≤*2‡&KœÌDlgY5Je∂í÷Â¡.j’≥π±•ÇBÜ≥ôˇ"y©€€ù£π‹‘°|ÚÉ≥ZõµwÏ¨V#Åhi∞<÷7Î±ˆzˆÊÒ]œ„±ŒÉ≠¥ÃIöqoÕx®ﬂs7u+êG‘˘{√éÍ<NÛTÁâ>&e¢˘*úΩèR
√˙Ûò
Àëpû~Ñ>Ï\t&õoÕs‘ÀNG«[vqˇ‡ÿ.¶ıém¢ô4x´ﬂ≥[[Õ4∫[B•≥n≈‘Á‘ìõ ïW˛‡Òæqè7¥¯˛8∫ﬂpAæÛ’¯É◊€Úƒ;1µ˝‡˚ÊÎF¯G‡ˇ÷6ßw/◊{˜ç˚¡µSÔˇ¡˛É¸{ÙÅ_ì9Œ·Í¶Øy?\Ÿoù]¨ΩIwv	âˆ˜“≠˝É{!˚…nÌß?˝ÈÔì˚Z›o≈Ö=œ	>Ô˛É+˚∆\Ÿ≠ﬁtÊ6˝√ˆa´€‡≠˘±ﬂÓVx_¸Ÿ¶3Z#oƒbDpQ_o"Kœ∆bÊ	¿Åøè‚Sƒ„u•hœèAÖª2úÂÌâ~fØƒ‡a¶ç[≈>◊ $ò§Ó4òŒ¶dˇ‡Íá-r¯dÓR¶π3§L!Sx·,ùÑ„~Ç»Ê£Iú`©,ZsxòÁÂΩª“¶≈¢'≈H⁄$∑‘m» üÏ®íÏc´±’ê∞bDë≠“@Z\ÇÄF˜l1KßΩ€ˆS∂OÉÁıZ≥2 útS¡Ãì·ÒD´Ù4Èn»,‚ï}<ö∏mÍ∞¢÷/ˇÜ¥∂é:è»2È∂vZáù´_êÉ√´_t€{G¨÷÷ˇˆ?ìŒ^vœa˚®ø:µ7C∞˝R>rÊÈ§∏2kL3wÁryµk≈‘àóWõﬂw\M ›ø=Í$µ¡NΩßÅ5{Ìœaµ—ö'ùˆaÎpÎ…œ»£ß{∞˜˜ Ö⁄å√óYW B0§p7ÛG‹ƒ jGS[Lçr#n™ªo‹Õ¯#o‰H5Œƒ
Nnñéˆì†÷¢q˘H#Êc’®l.Uø´≠æ≥X»®ü√\ ªÎ¥RÅ√S¡≥tÌ«=À;±'§°«i<ú·–0®›NÒD8üƒnÖäíÄÒ¥7ò[» qÜ‰‹@—“¶”ko«AÃŒÑåÇ¥¿£àπ	´‡ìnõÒ ù˛È,
Æ˚ÙÑÖ-«¬eMK
Q•±.Ç~_ﬁAV2⁄ 7?%/∫Ò,≠eC—  oÇå·wFÿ_∂)≥Bø∞æh⁄ÅÕû0pÜ€≥|ıüi!YÑˆ¡©∆ƒBÑ∂†GΩhlUFmd/[guÀ¬|ãs(eã
=pÅX9§∫$—œXLèíß≠¿iMõûOxwlÙ1“D∫a/°∞Y	#6”%]ovï’˛‡’o*\≠vDÎÃñ≠Õt◊.ÊëÛŸÇ€s¯:øù 5Ò±™™Ó[8ßaµ∫fÕ^·úΩﬁÀ§sAmµlî≥^∂◊Õ54ƒøª∂r{D 8≥˙œÄ#‚Ùá” =‘#ôΩ≈iÂo.@m∑w⁄Gm≤’:j?ﬁ?¸Ÿ⁄ﬂ{‘9‹mïóü2˜ÊQÃA‹~êùﬁÇÏ‘òGv"ìZÇU_eV¨◊Uåye¯™é …7$lXC9ﬁBµGd|jÏSp(@KŒA>Y¡Kêof#Kº,ä†Ø¨u™>√¬Ág¯O0ô$WøôÜ_··õBI4b˝á}qıö @ÈièOçNe≈**∆6bÚ@ÊÄ>˚`ÈﬁqbsÏÄÚñ¢Drl©7i—uQÖ!ÕÂ∏-Ññ‡G8“‡œ3º˜&0|oÒFb√:F:Sy‚±∏@ŒG¡
Ü3·¡gL¬§Pb»¡ôﬂ0K£T©à|
]áÑ≥¿™∞Øàöáop~Xpmhk#0ØŒ]L.vÜ2
πèQçDπ;µNO±Ω£,u|÷0ù8î';=Ø^≥∏Ó9˜Æ¨áÌZ´€Ì<ﬁ1uwˇ≥ˆ\©?ı(ﬁ™ˇpñ˛aŸ!>óÊ÷≈∂n“¸ ™ÃÔªıaw6†Ñ˛ÏøÎò¶a0§<Óç,≠Gè⁄[G∞¡üÓëΩ˝ßüµ[OÅ?˝ÕN”M‰˝,U“êØZ„åﬂW’|kGiDEúqfËÍyüÀ∫sßÛ˛ΩSöï* k®–Ï∆Á3‹iπ…®ø®iA”¶`uÜÿ1QËíÛˆ’Î8¬Ç ÃkÑ_æA‡eA»•Ø£6/∏À˚]nØ»kY´,¬8é€Æ≤òßôR[êNÆÚc≤c$ﬂV8Ö#`$9h».%ÅHxKå˙£&	2P¥%î⁄√hÃ‚ÿ„‰◊”$çB°@E πıv$àJÄ.ﬁ˚òë˜“MS¥d)⁄ñ…ˆ>U¿e∑Zá€%—æmÂ&~/Ö*qz.oËÇïµ¿ÑE∞“í≥ﬂ@∞≤•Ù∫-E»Z„πø8ÉWŒœçÑq!m°|6ÍoNjƒù©}≈E≥5Ö0Ò≈§R^T≥W*ô[f[ß2 öıÃ_ôG˚\óN∏π√ù’HæÇ7øôTh°˚ì0†Jí¯$Å üƒ6Ú€lTÌÏ≈Cúo˙wø‰ÉL·xú‚uo÷…‰ÛœŸÚ;.≈µK•ï7ÁùÜâ∆L˙∫≤ke tY=)W›NÕ˚Ê3I#	íh¸•ˇÀŒ˛äj›9ûr?rC…ÌKvªbtó“€ÁMn˜R‚“3dóå‚JÅ∑S#Èí‡8Íë~îNÜ¡94!á8æÊè§ÎG…˝J2VL€!•É–›ÍF—·-“…(€ düoˇÚ€ø¯ˆœ…7ø˙ˆ/æ˘¯ﬂØæ˝Ào^ìoˇ%Ω_æ˘{¯Ç¬mˇ‚€ø˙ˆØ·kç¥∫’ﬁŸiÔmµ]˝t¶yøy9,©ƒ%– ]ÀQ¯Ã–ãrÓ›4Ö†Å¨“BÙ*”æF—A◊zıeíîV*?>–ØAã%o¯W≥æˇ°~£#«(›M◊¯QOy[√«ÖÔQÄK`7œpåBdPU≤ÜOúú{TÛ◊„±Ô&dO]Zìat
≤eˇ‘ﬁ´Ô8J°axBhâ'I:
´ru\üE.;Ãx∫#eËEgØÀ∂S&ﬁpF1tØ^˜f	≈ß`ô
.¿Û›kÓ¨ihô‰%*9„:Ü~#6-ádıÉ—Ÿ´∫xÖ®cΩ õÙ‹ÃjPµÊ8≠|Ã9éJ%∞øË›Àﬂ:+æPDãÃz≤:ØÙå˙ºòL±Ë	WKäØëfú@B≈·HG ß÷I⁄K‚·8Hj|≠˝h◊ò≠N¢ﬂÈì\Øö·÷∆È‡∂çÚ]≠)^ÙEèhÙS÷+=≠…«2D˛[ÖáC≥_µµd…„—t*h¿	m[Tø˚˙_˝ñt1˛á|DZ3Ñx:∞◊a}#◊úu∫˙¢|}îÑﬂÔ¨	%‹ú>µóÔÁ,Ú‚∞€YWCRΩ8bãÆ'ÁüÛ
±è‚Ñõf≠loaiéOßKÓ“Õ/Ä(√à9;ﬁªm´vÓ˝ú˜ﬂ}˝oI∂0Jí⁄ISÿ√ÌÉN˘ΩÎ9(ZI}ìÏwˆé∫–ÏŒ˛„.˘ò<⁄?‹µúNûg≠æ\ê]'√”MÈ+Kóﬁ(ålF~«
k[Òp6¬˙©Ø–f<>EpòÏ.⁄UÙQÓ†! L§Ñâ+ÂKÔ?tW î7uby≠VYÆT ¥ô»∫–dke≤πx£>ﬂ#ô·¨Êùê˛Ω_!£cè˛Hk Ñ¿td#ËÎÒ†Á6∫E‹∏Õ˜ñkÛd”˚!⁄“pÂ∫}6Ógµ˜÷të„å?û°ıø?„°Æ'¡’Ø–ü7KÇciúÚí‰¯cöÀ»Èå‚≤2ª‚AÙd≠ÈH`C6£Ö¯/WÊÍ‹ò•’ ö∏å≥_Ø<x$WøÖ‰∞v∏ˇÙŸ&›Z∑˝ìßáù£´_aY¯∑ÒZAqÓ‚|<€Ò¡Ñì›≠’∫'¡N;:Ä†ñÏ:≈‚òzL…"õn"Ωü≤∫∫ñ∑æb;‰_Û ÛúêÁtœØıT»>æL⁄èÎÓ)&•—;ﬁtíÔ¡$5¥I⁄N“F…I∫{£ì‘¯>'©ˆ>l•Z∂óx®méƒOæ	 EonvjﬂÎ™Ω{®ñm¢¨˙∑er¯/Öss∑yìss˝ùsMúÄõ√©∫÷ôbÏ0ã¯CDÒ)w Ôﬁ˙F‡$VøLÔ_¨∫'A…zD M*÷¸5ól¯ófå≈%…¬ˇû’Î°/˜ôI]î√WõËÎÈÕ“MÂU´+ŸÂ•bOb9èÛaõÈå)˝Á@õZzº8øà}¸∏TˆﬂºL«»;¬mŒ∫ÁÍÉ5˝hMRwî∏i~M„s+ÎJ|µ’ª?hºy7y^K/∑O≠k≥(©‚j	∞»ibF◊Ó—Û1˜,°ÇzHµÕLC›âOOQA¿À1Ôt~ÙŒMiê¥üí
djË¢Ô:<7ö2ãcp
ÂÆèÊËp
‹ÚŸÒ•MGm˙eÔÂÊ0zÆ,¿	Ë¬Õ±j©~ÜEÕAJ4^Ûö—xŸß5Îa¶,''¬j
˚§èí√€ÉúËπ6kWW=Í¨JYR#ÃV"õ(‡ƒH=jíxªº>e∫h g¯j≤H¢˛´íh¨Qzßà∆˙j¬öDÁQ1kîÓÖß c˜¸è%·tñåãêóêÜ4∆p© vˆhM•Ùá ¥¶Ñ}x¡∆©É∏,◊\d0ÕlÄäHé¿≤$ŒÔTÇJçı
ÇùO~£∂ITKN;é¸¥ÔÈ˚yZCC=ì%^Åò 0œaô£_tÀñ‰Î˚µÚ˝}˙¸C]<…åé'‡_©_%…ÑfŸ#¨¡%˘Óü˝ª¡c`å√ód˛¨f◊ñ¶ÒNå',^ÓNQä™"ÉCªï¶éÕI‹§πa/^»RÜp±K«MYj™¡√”\ı±Ìì˙J)¥#Î∂ëûu )[®nQ\µ…2[äØX¡–∏7\\£ÆÔ¸ôX|~˙t¯‚MJNôôŸ)Ïl’˙å?ƒh¿·ˇhlíÌNw´s∞”Ÿk˛å,ìœ[á{ùΩ«dª}‘ÍÏtÀxB4˜a)áHûï5_ f!Ú‹˚+–‰0•x∑˜Ä`òß;¡†ˇk-Zâ¸Õº¶LLtJâfQ¶≈<£ûÀkzÙôÃã4èíê¥Êåˆ£©Ôø˚˙Îø+à%3)K∫õ∞ã⁄ùNEGmñ´–~é‡îEØÃ2˘ßWØìs|zû2†>@@^|÷Â;ˆ∂P‘„,s<ûëÑ.b∂Üc∫ÜO‚dW“ËtPh&ä√}ôg	∆€√å2h"L' îkÓ¶[Û⁄…,›¢˚¸N®ko*†g§πú—D+e◊4˝Tö™)O‡÷â‹XŸP±MÇ,ﬂ¿üØãÿæx}?¿∑è‰>5à>gè:€0ÉZ3,EwA#òêOÊgı‘∫&.Â€∂∂ÑX1h˙E|€)5ÒEägüŒ¯ÑFƒ„M⁄Á|Gız–,ËÛı%˚¬^£ºçÆgâˇ∞ÓSúG*πcX1øË"ŒF„∆•:|jF<¿*Â(ñ^≈R>Ñ‰ﬂ_3V≤ìnÔØ≠6µ“tˆÛp:çê±œﬂj¥∞‡nÙ3,ÏÊuÌîYﬂ^§cÂ]…Ó¿ñL:óLº∫Iû¥vv:G/©À"éJI¬Z@’ıBÉÄ—ÍÖä"Éhb%∆ƒ=ë;@Ü Zñ¥Ø ·›e™JﬁE∂ÿ“ÂKƒsÙ∏≤
i∫4xü†©0Öïé∂8Úbü?∫7®÷≤ô´/ë´_†$ëD=*πíá<Iú›'jù.ÙŸLiÚ¡Óãf)`ëEF*?Œ˛yÜE–ñ[}X_~ÿX~R_(b‚süG(˜ˆ’Îatzÿ&©o,Ø4ñ+ç&=d`iÄú.]æ„G˜ü#ÂO	É⁄ê„›Jû>!ßÚÄa’(CæA‡ím,ë£$8¢!Ë∞∞µf‘¬ˆèt›Z(Ò¨ﬂﬁ 8	f˝‡4|k´67gRØ∏œ‡∆„Yàﬂ:ã“+Y]¬Ç˛,¢!ú·¯4Ç‡ÈZï—fÑ U¸q0#ÑT∑Z[ÌÓ€„≤åóRd;2	g ªØ‘óÎî´ÆøõÖ ŸõJqpSgÃkà/—¡|cÑÃ	ìk/‘k`„„ >8hì÷pÛHôKY∏ñˆ?>âo;≤p¬	’!Èz?H‚i»ëáA¥∑◊∞ÒH|S=mFã‰πìô}Ÿ Ÿ Æ!√É®ﬂ∆‡‡"n3Át}œfò&.0ú7I¶=4s‚¸V†È@5m≠¬ây>	ÂYπ∑<Ã€∆vòå£´_c`;üÁÎ¥“ÜG|;ù!æïÔy¯5qÔlÔú‹õ«˝ÛÚ3ÊÇªp«Ylxc&}cË[AJ•Ö≥∞G˛xv:£ˆhâgiŸæ≤JÊ˘üvŸ®ÛÖIókÂ¡√˝=Îæ˘˘æH¸0ûN·X}'·àWK¬—1&¶é@Yø©ÎÕe†6;. µLô]∂öÅcı‡=îAcÿhﬂp4£L~-rØ,Ø¨#π◊ÆKÓ\¬p˚ÍüëœÆ~qÿy‘iﬁ ’oî∂;≥qHÚ…ltı˛Ûkì$˛9û¢√0ΩmúkºÕ•º◊~˙Ë˙TÖﬂ‹å~ƒUÊ⁄J]÷Ïï7∂∂√¯t∆kJPú]ªIa≠√4Â_ï/“Â%ë*G≥iÅVSﬁ#ºN√·—Üewª rûABX(â*œ˙¿ãô◊Ï˜∑≠,õl÷∑°Êzp⁄PH@c~°ÁKwõãŸ4ã~Kƒ‡∑◊ÈΩ∆psíîi÷!ÁU&o]:á6ß∆"c]
 PÉúıÕ§Î8∂·⁄0"Ógëa∏!p[ÉdT#,Ö.º¿f•º°f<ƒZ˛N[ØØ;8ÙΩ£$HUÔÿÄQl‰êa∂0zó
È4\€ﬂn˜:Œ—>ºEÀHt%Üƒ1Nqˆ≠¸’é‘eá∆íz•W(Æ	Äü´øÜ≥ØF§WˇOÇ‹æ„(ëjÙÛ≥bé:Kµî†]Åﬁ%Å%—£Ú¿∆.st3€è¯ã®-¿‡AC
ßùàå"'ÿ¶.‘£#xY¥9ÚÑ/f¢”éÚ&Ì
≥N§Ê—ô˘–˝≈—"»jå∆Qn!…Ê+P£≈aq/∫zM+∏`‡sí\Ω∆B	Ò∂ rRçqù∫Á‚$ÓıÇqvÑvπÇü∞ë¶û…Úz?Æ≤E-¡8ı#†ﬂt(l8ugæÂ≠xÿ”Û§O‚i@√±3N	∏±›NÁ) Í√ÎÚñß˛Ê7ﬂ¸ßo˛O
dß·⁄UÈ˜ﬂ~Û+ºA@€}Ûﬂ·ÎØ)∏|E¨ªøÇ;†õu»É`d€çRq⁄„§≥°c8ﬂ˛ãoˇÇ|ÛøCß~C†≥øÅ?ˇ˘7øE‰æø"–Òˇ˛ÕØø˘Õ∑ˇú|˚Áﬂ˛5˘ÊÔø˘èﬂ˛9<¯-˝√±Cﬂ˛Ω˙¿8≈Ü°˛KºÚÕﬂKê~ﬂ|≠>Më4¢_¡ã˛ÚõÄ˚°ø˙Êøaõˇ¸Ò_¯Åˇ DÑÆˇ_â/#–’ˇÚÌü„yg¨IsÌ1gaíU!m∏ÿE©*£y°ìu∫kï‹Tµåç≥ÍF‘ﬁ,I„§F„†dòÚıE]5Mà?;¨<}√Wa‰5Ö∏ñ≥jnZgGQ^ÙƒÃ}´46s˘xp^y‚w≥≥k.Úó/‰j”3Ø£*/X¯‰ÉÀ>X^&µZ±øüÓ¥…˙&im÷>≥Õ¿[›'˜˛n˙‡dñ·‹É¥{Iˇ≥(|	À≥úXZ“≥ºˆ˚"n…G‚ÎsrüÃ“kzá(p¡Ù<®Véˆüv+4*ü?S≈}ˆ˚[~≤*“@0˝£”›œÚ>ñRX¨aueë‹Yê€ÄÄ¶-&•≠>ëØ(m√Ü_YëF∞˜z—ü±Gˇ8ˇÆ<àâß`Iµœ®?„>È/ùÜS¸ \U©u∏ØK^∫è~ç“‘zo7Ñ5{,Óe_£aî≤∞ô™‹6	a?Îù¯|fXD%=_+üÊΩÊW6Û+KÏ…*O%©8J€»õî˙öΩ<\πó≥ªÂó≥+◊|yF≠r/gwÀ/gWJæ\º˝OgAµz=‡:l˛’â»ö£/mbâL÷ØÚ¥’Ìê÷÷Vg´|/‚&Â±˝˘£qQÛññ;{ºM≥Ω†∞ªñˆDÛˆDÉ”NveÎaê yµöøı«Ñn;ÿxdY}w¯#4ÚTbn*+K¿ôÛÓOOKºM⁄«¸}ÛΩLº≠7í)∞ü à’Ìµª,¢<eÂ,ŸKmlítë~È¡…5-µó“åî¯‡ÂÇº¨Xö¸c`"®∞Üì8ôB™RÜ)ªΩÃÈ&A¶î26˜˘‘≥ÃÓ(â®øIz…˘d/¡YÿèGOüv∂´ã‚Üî¬[7&óuw;ò6VïnRÙ+µ¡Y˘fˆG˛£¸¶:˘œ“tm _≤;.Ÿœ?a≤Ê)'L78	ßÁO@ô¢Bïl? Ãój?ÉÒy÷î÷5J¿EÂ°l7ËW{“Ø2æ¡ÆR∂tI;©$ﬂöÜßu°Ùm®⁄‚q≠±Ü©⁄†ñˆ9áä6"(¶µÊ5˙=˚£Ìµ÷£’;œ1««ùpP¶¿ö.J!|˝Ç‡¬H®[sÅK≥´‰Àè´≥í¥Éf⁄S:∞Œ(8ÖUıbñ´^cò˛‹Ñrπb—˙X7˙
û™Ù∞7˚-º®‹Fc∏a3øY(”πºUùÜ'eÙ†!IŒX´jÆuV‰mUá…'s=ã!»ÆH©'™â{§[”Ó=í-‰l´™ıÎ*¨KïÕT¶È1%W’& Ã~&f3Úù¡œÿ*°£Ÿ¸bÂ–ŸøÿÄˇ%ß«|Ù?KÕÖÁÜ
ycäE R"≠J-J:å∆ΩÂACÎwâîn∑∂!yAãXæªbå ö˙bÕÅe GË«
fh/ƒ	%S≥–f¯]ΩfA∏,J:[ˇ⁄–&û)”øµ¬8LŒ=eÂŒÜ1ìã˚>pãü©§ØRﬂ“ÏŸÛ@≤f@Æh»Ã∑H<õ"t-3xj˙¢∫q≈@ ™µ¡ËA˘‡≥ßmÚxgˇakßm´≤uaJÍ‰…5øRQÓ+5íØ/R›SiæLŒ÷–Kx©ÜõÇ,àÜ·PπáÚ∆hÉ“Î(–!òΩ¬≈˚(πz+ñg≈\^”π˚”$˜Ô_LÇ$„`Zùû †:ÖgõMh∂:ÃŸXIÚüç£)ºÌQﬁ˙Ú\˝{úgﬂoÎ›iAÔN)‹˚Rô˛=∂ÙœO|ÿ4≠P^‰¢î»‡eT‘m≤ñ”‘·ä˚Sñ;q{÷‘#Ã‚ÑrDø≤™<˛˘le©—ƒÅçéku› xpû#ƒnÔc›‡ÖU^∫B‚N≤Aòy¢<á¨¶R1ÎY£¡XGπaõÕBefÄ‡¡íÅ+õ>^yßT!"£‰/üŸgpÜ¿KæX]…NËˆ‚Í˛weiuÅíŸvCS¡§™◊ï‹S˙'¶k¨œ8ê.Ñ‚VÑ’/º‘µ˚¨ﬁX˘w>¡ø¬%•∆8“¡≥E=é±¢å≈D¸t±a
 Ó‡P«êpóÃ+öB–˘Æ)ò %bÊù∏µªãızs±—xÀ3'•géy„ãßNJãúoˆ:¬ñ±ã‚YÖ√úB±ii∞sêè`÷JO°‡ª•f±π≤ÿXY[l‘ﬂÚ,™&¶y7aΩ`&9ëVÁûI¥1£l-zvc”ÿ»vbcEMg…9ÍÒ[·®ıı≈˙Fs±ﬁ∏ÀßÙÜgR5$dïÊ›õE3ö—k˛Õπ+≤ªSÃ≤ªè–ÙDØÅ‡Tzä}sÆ¨5‰πdÃ⁄¿Ctò∆‡É´ÀÓ–wÍg˜QÎ“3ö∞⁄ö≤¨‚‚)≥†,dÕŸ√ÜQœòÄJ{LÇ”(MÉÒî°æÑFıT{“4§ã”(^'Õ0”A{Võ K”bÜœhNâdÅ=•GÁÇ¢:üÍËèÓ ¬∫TÅÊáoéZHMlfM¡{›ú	}uzV0?´e2î˛ä‘Y“ÿgÖU4öX¿=î¯ØπêPÿ~Eı
EŒçòSÚ†`òtÒVÿ6fyi]¨·ÚháWØAAöF<û5Ö˘«√!’÷ó)fÚä#‘µ‡5O'Í`◊`∞kRÁZÑ†Œdtr¡Ê^ÁBø:á¿c`‰g!fo—ËCúÓW`ÊT!É2ˇÊ∞°ë>à§˜/Ñß¿–÷ÔÅ*
ÃœcP™∂ã!b_ÜËa›˝ *Y5=—‘Sÿ√à”ê-¯¨ô˚ï?:©ü4OÓÍ-òï?mΩäL6ÃOBËz5Ãn‡bAªÍ˝ãªû.¨Ø›Y€86ü‡ç;@eÁ `à_zn0Ò3Î ﬁ∑^≈ÒpMåÜz¶]5çﬂŸ'7Uo≈√8Ÿ$ï?™◊Îç;äA[‹MY‹D˘™˚éC8;–’R©ØO^YÔÀ(à˜¨8ÓÈe=:99±ﬁ0	˙∏ù±çÜµK®¢0∞ƒ•!m}„$8ÈUI¬{‚ÇÒ†IÛáXm=[Ã‘+W·-‹ø gë‰ˇ{~	tNÿÇi4-Pá˘ÊÊàØ„iræH"`æØú–R˜∂@∂∂\'Ãæ˜Ì∑µ/h#.0z§¡}§,µ&>£œìqÔ$*ük.kGË+Öı¥“<Óo∏¡»q¬F∏q‚ ,∑ı‹˙l¢«‹[Ü9“Â«å´™'ÖÖQøCQ@Œì∑’J3`ƒõ	&,Äﬁï¸øÆÿÃç¸")ùE”sÀ¡k ¿o.^8B“‚Öà>"ÌÒYîƒc\Iı d}Røª†u∞H“(Y´W!asE”G≠–OzJ∫“±Nwü‘A¥™+ùS„WãÑôBÎºmm4/≥WÁ Ç≥):V}”ç˘É=ãJ˚n3ü⁄aœ0]à†ﬂÖyD˚4Ïå◊Æ¡P}3]y0˙ˇ`ˆkBÔ}i	ë∏	‚Ê~67uÎ∞Ùø,†ÔŒu‚Yö“ÏˆîTè∫:ØπÖe˚≤ìƒ+K Í¨‡”Â?êEº}ı∫7ß)9J¢´◊7≤åÂ√œMÂçfç4?yﬂôu¬.èî∆•)>å-VVﬁ¢8è¢a∏ø4i», A≈Ü’F∂ë›púŒ¬°D∞…ÕûyÛ,Y+á≈2Z>⁄ì7.D„…l™=ä·ï˜+#xÒ@≠≥
@,ZMóú≠’~ÿ≠E5~¨ŸJt¨MkµX•6§X≥VˆD€–#Èã£àæóô{"Ä”ÜòIÌ	œ0Ù«1ÉJƒcôyT¢’´4Ó†3ûÍ”  ŒøÔìk»≤FˆâVJyuÑÂı†ö¬ËÈıd\ÕÅôÛøËÉñ‚MzåcFG ≤ÈBW„ôb<Û<ÇwX|îs>æz=&≠ l=Ü£_fN%:´)'“4hŸ"£#ë°1Ã48Õ3tq·4Ïˇ¿@ñ≈.7â∏oì∞déO≤˚ÂÙπMÛg<.ÊﬁÃß˘çó,Öƒ%+åÊ¡Ëƒ¶»°v«•¢e-˜Ñ›VV∂&‰åZâ˜\P"Ê9;ÇœxÏ Ë¢u÷uKÄfﬂ#“´	‡X—'ç\]ÜN”âV âËÁ◊ÄèòGÀ.CRçÉ”ó^*‹GÌïî%ãcroﬁªãvIßÓ@ÍrKL^–]¿"Ëq#|J*∫%ÅFç—ã?îJ’(%¢Õ(‘uyKV—Y¶mt$~Ò®.≤YæÙt®ÚqciÌGt0µ˙R„G'≈K9◊3 úÒï’ÁlÉ÷X¶ ˜æ7övÔªﬂ≥Ë0p’◊i∏H≈àŒS˛TÁˆ⁄ü”LπˆO⁄áG<èÆK”ÂrÓ⁄Üô>«ΩÛá4XΩzAÛ+≤QûiAS˛,À∞∏TRÍr –ZÙO%ïN¥M{ˆ¸õZûy¶¸ò≤ñZ¥) A’Ã#Õñtña"ﬁ[u4 ´Íd˘IàL·qx∞√øUiìãd5À∞Àπ=}GxM"nŒ⁄`ã‰Ÿs%¡éûœÏÂF5∑*†çyv',àI“E¸#'HtÇNÒºi≠¯Ô.Êßt‰áÕËX“L.îˆY1
¸[sÿqfXA
ºkRH?H‡3Ø6I≠±≤Ë–ëÄg‡V˘FãGfÑˆ oµÜC\À›·)>ÖE≥ﬁèÅ¡åMÀ÷aÁ®ÛOû∂uq9/ˆõCÄfp0ípß?∂iy≈”√«ò©¶›ôΩB≤º®ïkﬁ^4ãIõ¸I]Ùîí]:~ªK#qix¨Ù˜Ë*Ú∞îI◊0Û≤KhYsTPÕ¯˜Üâõs!œîT4Ç_7´Fî≤˙dj
fhhUˆx√£0MÉ”≤»bcÊVg.+ó˝Ÿ„É›∏?ÜjFt:à_>Ç#â2.ˇ¢§S∑±úwL˜ΩøÉ)¸˛≥p∑‹B~ä‹ûÒd˘j∆ë≥˜gÌÿ€Èü ª+ı^V6á⁄éC˛å|…ü≈-J¬–ZÚBG‚Ï-<	Í„∏;*JHK$ƒ'ò;…§∞O(B4’ÕŸ{ÿ≠¨kx¥0dbÈ$âG4QºN´îñå◊Få—F†5c`¶:˝•i¸óÔ,_Ã)O¢thaa)Õ öTMÔ¢”!í:˘2¶«ûÜ›OÌÈsÍÎw‚ó‚ı—∏7ú¡Œ©≤IS•Zæ¡á‰4Å6èÛ5KÊj˙[ó]ÈA.Ø5töÃ∞“K1QŸë´¥dΩ/Î
?`UÚÅN°té›|π&Yñr~%Kπ¨îP¬
]π∂‰∑9U1;ì¬JŒ|ä¸áTE ıÇƒÀ‰¸6è—EÏ’åKUqr]©[/16^ê_∑„v¨ñ	œÕ2~å√lr0ú• 6-2Ãj…§≥Âæ¬ü
ÿ|’„p(„(∫mÎÂçˆ~ÿÓÚÊâˆ7Ö’}Í?44…G‰QÑˇ/Õû	£ìDWÈ,ΩNùUØÒ>3ÿË≤	ügº˚’(ÎÀ¬CJÔszAâ"d?¨ZÄ=f^|Ró
'0)· dè0π_ŸbLHgõëãÙurˆº¥‰∞3]∆8Ãp-ø^0Ÿib<ˆ$a÷‡fqz•56Áqâ6U‚CsΩY∫)ˆˇj‘¢ı $Ÿﬁk¨+#Vô˘ +7IÚow≤^›‘4	ûUÄÍiK{≠’¸qDv⁄àü¸§≥ıtß’9lìZÕñòäüEéÀÇÍN±tJ^,‹&2cÒo3“åê'ùÓ—˛!™ôdk˜`ß}Ñ•Èn≥mGıp5=Öñ]Ûz;¥•CnÂRîn)ù;∞ú'Fnæ‹‘Å¯Orı÷Ü©ShTÚqs◊R\‡w_ˇ€ˇÖ`x¬ídNÄŒ“¡—c~
VNw» ΩòfaÙf~ƒÅßmAnÊ%’EBœjóà$©(V√äÜfè‘Õ’œN.‹çÇÈÈ∫®åÈC›‰˜7d5±hgE;˚Í5∑+E©ÜkfC4”÷ænjw»MVπÁ  ™ÍÂﬁËÍøØŒ•˛˚Aò¿√¿öÚOh§|¶ÔSt4>WTÌ·ö∫“¢`<•∫)5"g∫ﬁ”$5]Ô(>Éá•vµÍ‚‹öÓa≥Ïh ÒíÃ⁄¯Ä¨|¢Êƒ)ZçDq¸(eâ¨≥}ìπ©FΩu£é≠GrÕãÇsÎ{·¢./ßsÌC[‹≤J¥»iïa≥.≤"ı∫‹,~5ö6#®-a‹Í€eCÁÆÆK9ﬂV–g≥º•É„˚J˛∫K¸Œá]:ﬁòÂ¬;RyK7PVı+≥}‡´>ÎØ	u°/NO¡Ër‡π9é≤¬láP.é&÷qr∏qø6ô¸€ÓæÙVò¯›◊ˇ·◊doƒ§ΩG˚áªmjñ•%g[≥iÏøóêÓ ﬂÛ—Ó˙ïÏÊ£„u(˜›/ˇFÌ∫dö≥ú.±€Ô÷ÊãÈ-Ö üm'óçœ’˜¡öÉÎ¯gØWüö+◊WØ©âÇüÉB·f>vï™vtŸéßÓ,ˆ¶ÛO	—[§óß¡5ÄπKÎo]˝ÚeÚì›yÜlÌ‡‘≥í–xo˝s6_F√x¬HN√KÔÈ·¢BÂ¡ Ióø˘6ñBóMYa˘«ÑJk‘+—ùçFArÓÑÖ◊lÉ¢òﬂ∫	 Ô0	¢'ï+∂üÙ7∂~=`≤.+G√Kó¢Ey”E@gÀtt<õ≈5≥H¢æ;{éæ'Ÿ…\ôË€ÂÆf.ãøµê√8j∑Û)r≈Y€Ï#i^œsFÀ“∏rà)Áùs©6ÖÛº©¯Œzy±ù/wÉÆ\D6~.§a„–‡t§¸wø¸_+óÙW%ÍMˇ¯∂≥ΩÍºßg)!ﬂ‚.öÇ :¬2õ—uWd≤‘hŸöâÇsÛwö(qÇ1À¡∏¶X«ûå®?´¢¨2¸T≤È$µ≥¥ÎΩŸPÓ=2æZ?J{h÷¢Ç’jfî@w%∂‚‰tÜ\1e„ﬁ"˜:¨Åˆw1&@oø| ˇœóŸΩÂa‰~ø}E1‚ÃÜÆC≈!îY⁄*ÛÆX§`RúªñWqpç^Á4√±‹ıªlÖ™≤2UŒÁÂì¬,‹% NÒÑú"‘è0ú◊∞X†ß(ó CΩπ∏ÉÌ÷3˜œπ"è≥¢vác[’!w≈èïxÿñôÍOm–8ˇcÄbZ‹´Tù)ÙØöòG√SìÌ€ıwø¸wñUm/k`_Ì H !åV‚qw÷æïfT≥ù•<ò§™ô◊ÿ«$≥yW<¿TˆSö1„Çh˜.Ú·≤–OÒuìá…ú≈Q_˛DÃáÉpJÙÕB¨C% Ë¡BŒ¢J)N7√Y@çgìWO®ØpÔ\q⁄‰¡§[≥=NO”0Å'Ñ›ôÎÑF˛:I¥«8C÷".ŒÕç<À®Ï±hΩ'≥hàÁv0´,íL~ÿd&óã∆cWø†Ç·‘;á3<Ç£o\ÍŸüÉW05ënt:≤*
§ªø∑ÿ.˘ˆñÂEt·è»„sÿ¢É 	K=⁄=OßWøQ(ÀGáÌŒ^Îqπwng≈ù‡ï‚Ôq8,ıp˚’4”	%ì‰ÍuäŒ√è»FãúDWØùm<gÄÙ}78C{vêûè{
=“ﬁ¬u+YƒŒ¶Qx’J˚∞˝ÙÑ¬Œ6˘ÏÍ5ªèƒ«√Ë4ò∆0∂•ä	ƒC}ÿ˘'≈)w˙–òΩîÏ∂Ï”~“ï˘©◊¥è±Wœû+ÅŒ◊5Ï//J;‘ÆËç˙à6âºß°ÈåvKKKUÏ0±X˚Œü—B Ÿ√¨ÑpôÚDvÒíı6s–ÔÀo`¡Ÿy˜:'ÿ<›∞0LY≠ómëÔ≈Ï˝^0¬ÈôDßßh}Ñ9àËEf0ÿBÍêQÿÉ%Cz'_Çx2E°‚Ç:'ìtóqÍ°≥‚GóΩ◊6	6…H -÷∑˚ÛTD >ú0x¯œZOèˆkt†0çœ…a8∫z›èÄ ÅN2:*ƒÊˇ®√Û√moX£‡.Içd*πê·À&<oíeÈÁpkıˆ"πΩp)¡ﬂ≥SÄæ.ïj4‰7$HQ∆ë/Õ†gQä,Á2iM√!j˜Íu/†>˙äL`Ä“ôÇˇ,çc,Ù1(?&ç5¯$:˛≠ª·;wpÈ≠Bwœ±2§$- ä›l
lëGI ı!Ü’ç;Ê˙œ~¬zˆ$Gz™óÑ–◊~kZÚD‰^f´âˇﬂ49óVPÙ.æªÚEVùíD¬òﬂjgÔÏu⁄[Gù˝=4π◊Ñ…ΩΩwÿ~‹È^˝¢Mn˝…¯O∆O«a∂ùËäÎﬂû—∏JÆ^„Ú∫z=Çi;3É˚„évsIp—⁄¬xƒ≥~ÇSÚJC]2ùEg∞¬/Eï¸ìqÕ∑Òg\Übÿó§á!õ§&…ÇD0‹ìÒ0\ÇÀqR≠†áÅç¥IVk;Lé&|T¥«∏	—Õ°+ôòÀ]$„,KdÎàQ‰,F{(,èÆtÃﬁπï6¸xíYuû"F—›©·Jï·÷1ÿT¬π.YI¬É4§ÜÅ8Ç1y +( äÿ+≤¢\»äƒ
Ìcq/$wL´Újm⁄4Ï¡Áo>Äû2e5Àf¢ãÄ¡eƒEéıTt˙Œqä7ì˛m7&[lêJc˚’&Ÿy≤][k:Çµ3∞L j@†DÅƒî"YÔP£Í@\Uº!»Å∑2€™ãftÕ…ˆaº„Ö œ∞Ï‚)òbCm∑Lπ¢Vz¡»•^∂¸ä(¬‹≤Øè∑±:hFVwô„h™EYVá-vıùNø<˘fÏEômÕÑVmCs…U€ÿZxA=Ræ¢äYS≈™ZèÕ∞–≤kIœô;¯øyÉ¡ˇDˆtbΩ°Ñ™0p.+#U≤Õ5±p‰ÚÈŸç®.ûfX5MÑ\Yå∞‘_F¨+∑ûõ∆¿qÙﬁÒ<˜O›'∑ÙkÊSñu ÕY⁄K√ÊhXeﬂcX¢yÇã£|π#Rã∏˚ê9Seõ,S‰OºÀÒ¨>√∫Ï3p"<∑¢ª”Ø’≠oFc]ÂJÊµ±yç¡Z‚√ÈÚ›äíûÿ]≥DÈŸCñ
Sngû≠Y=à‹¥°´uöÊƒÀA≥R!JŒ∫[E(Ñ )»Äi- œ·MÂØ_^m⁄∫>Ü4Ω%$H‘)ãr≥¸cÃ=º°æ`´}x‘y‘ŸjQÌa<y˝‰j∑›Ì‚5VDÙÊﬁJ~º,ypmœÜAÚ8òùÜ‘‚üˆ‚Ñ⁄u®≠Ññ•L£Øêπ’◊©˘]`˙Ä>?v„>˛∆çÉŒá∂ç êüà∂6I'çª¯[ó~ˇÑ∑˝©|+m˛S˙'{\=éAœ∆Ë'´Vä»€ü#¿:ˆs%œCf¿Ãò=LQìo≈ ≠ç¸÷íbt&‘rü4»èQi,t‡/÷êt˜0M¬>‹LoEc¨¸º»øØ–ËCi!ßQÁ∞ÏÒ…	úhsV^]#U•ıe¥w-@î€§Æ \ˆ`˘˜	à9â)¨wïæDR´à∂vó´“›Ä#Y÷∏óûùrà˚$ıeqœø…|[@´‘íx Bæd%ªG˘≠Ã|^±Vpæ¶tnøû‹ø`”%_‰ËÏ˘™EåÍ’’µz≥Yë±®Õá>Á√ ø»˜P(Ìä$ˆ⁄K«Ω›Qek`ﬁŒÎ5.î5føì-€¨…¸äy7bŸ˜Ç	¨.<*Âàñ◊lïX>Ãk≤÷œ7N}©ëíŒêZ<õ.Úwíï•&ªZqƒ>¿Ju DH~SPz7x∞≥xåÿöf‹“ÕY™KSˇêNy}[ñ\P÷bH7é◊+ÇíÌ]"∂/_¶Z“◊-Rﬂ•(ª~Eï#êÛ§,ç¶†HÃ”£fFÄLºõ<∞‚i0ˆáÍ˚w:èÈ€•á–>Û¬¬e≠π«±øInßXzπ6bH¢√63˜èôCÛ6“k–Ö:øcù•¯√ù•ø4ç¶x˛›f5ú£Ã)ú¢Öòﬂ¢8ÅnÔF„h4ë5íÍè` 2:Ω¶hw«/£8Jy#'I»jabÌΩÓ”ˆŒNˆÇ…´π¬-[≥!ú 4∆¬⁄œzLU‰£‡áO´_◊zÏÓ€2ŸÅÇY?öf*KûªyZÿ:h–ŸŒ‡û∆°ó>B_ùäánê:-÷r>E2Mÿkm¥ËG¡0>ùÖÛí„Œ“öFémﬁùMÖ∫Ï%»ÈãßnêyW∫z?d™àw€ÛÂ$J3¢§ÂI]ﬂC∞îg¸‰†ìÜ°ú"w¯´$D,±~‘0d!%GèÍÀGè—Ωöb€îhË…∫>π¨’°-Ùƒ#Î~·+<k·¯Ã≥ä(æ1Ω±≠´◊0j•§¡ÏU„I\œ›‰∫R ,XtÇ5∫@ÌÖÉ≠o]T M5t'FeW‘ÜA°≠·’¶|◊‘d"Èˇ…mÊµiÓ£ÓƒI≈ÃÑı§ıÙ®M˙qÑ†Ä‰Í7hs°iD◊ur÷õÃÀyÕïuã˘~ml∫êVIxl©üE˜îﬂÇ´∆íÇÜê)Èm©d2o£
-J˙§!¡xLèTÍS±µg!PkoØà><ÓàíªŸYm#‘Ñ∆÷Ò[ÌÑ
—~Ko®Ò
ce©µnn¿´◊WØE{r’2;’‘€3
…œ);Z‰*{∂}¸Ÿ8Ä•¡Nêo¬7êö8&ÜÓg(@Öã¶ ãHÃnŸ$’)æá)Ù":Òõ^Ø„URPwve®ï“%ÑÒ6Ùoì?ëQ
øh¿ˇ  ˇˇÏΩ[oYñ.¯^øbß:+EVI¥DINKi…†%⁄fïL©)…U’Üaá»êï$ÉA⁄V™Ù√†q|^ß´Åúi‡4†˝8¿<0è˙'˘Ê¸ÑŸkÌKÏkDêíÏÃlG°“b\ˆuÌµ◊^óo·œ`Ù/Sˆ7,˝!m“‚NE|ÓB0{NπùÜ_7úËe6¸Â0~~F“3D√´|ÆÔ¿Ú…§ﬂˇS$ïÍt˘Î+Ó8¬ü=wtÑY≠÷FAÔ¢v+ı%≤∏æËT‡j69ˆ¬1›µ∆g∑µ.¿m:Gœ[˙¿	#}äÉ√äQnhÂî∆∏J2MO'L©˘ùxäõò˜È¶Á·îN¿eÓT‡ø™!o!4?Uàøù>Æ‰óÿﬂ%r∑çﬁ⁄©£µJi/ø„Qÿkt√‘¿∞’6gö3µ≠∆›MÎ&ÛÑz⁄èOÉæK/7D@-ıe?∆®<l˜>˚[C Då/ÖzpÌµOÂzñ˝÷z∫Fß˜>˝ˇj}ßrﬂ*ÄMï¯~Yî´†3`%„øZ≥/R˚ŒJø¥RË›?Ñ·˜˝KˆÃ§7YVÇè˜ïÅË®wú`åŸ◊Ç„».*7Jı *™ŸΩ—…J+Oﬁ’
ÕNΩ‚πú‰¨‹ﬁô⁄ªC˘”◊5Êµ+˜ås¥è;˝∫"¸¥¥¬2R—}ﬂ ”•Àú√Ÿ¬ »@ÖÂÎ:k/jÓ`F	“üÆÙA€M[◊ÔíO˘‡.ï·+v8ÉÎUÙj3W≤RM„Œeªÿê“[¿DÜ>s¨£(3‡.¢‘πÑËë NÈQ(Q¸ôuèf•¨Àb2h_Â|dmaÊqﬁ{•ª ∂ó›UF`K`Û%ŒÀDãÑ;ú‚∫'∫{Æ‚∫◊§Éßaú‡)∏à‡¬‘ìºÙòÃC≈]˙‚D÷s—ùX‘†ûŸ1˝1°Gå&„–^%)#}:i}¢©T4§mæ6∑àkyïx˝lTA@ÁdC4pºä≤}óJ «s…¢‰^pyp& Âü€MÌ)Ω+ﬁÑÁjØî∂,ª	KdE+lLœŒ}ZZ⁄ääÌÚÀ¥Év⁄˝≠·è;ÍGc∫Í´/W4?¸pÿ;8ÉV≥ÇÃQ]≠/Ø≠æ˘ÓW˙h•ùpD¿t≥Ê£˝ßF˝J≈›ì„h ÿæÀbtÿo0HÅ	\ú◊Ó„?ııjU´ë“ 
7å¸òˆíÁêÖÉìÁÕﬂumY¯˝¡…^´¡n7⁄G-ˆ „ÉìÂ∆?¸C≥≥†ıúJX*aPÊ∞ Ëö<íUä¯É-≤™5…RYnÛ0S˝©œ◊‰âóŸE%”mmìJÔT+ -»Gèºè*`|◊C-@ÏIπéH63ªßWﬂ2q1{∑9|K'2Ç#–í˙ˆHzjgØgﬁ€iEüGFã£M–«˛ñÜOÊ≤Àè2è¥„ì‡l∞’”%—ÂaÉ’C˙c[’ 7êrS	jœ•÷Ùh∏´≥à$°ÇAN+ø‚o»Ê!6jÂÔ‘ó(˝CD˘Ö Á™πm·\ÛÓö¬Ÿá¬™Œ%x H}€“#;¡«	©∞o‚SÄß6UM*ëY©(´Éıx±Ò˙E≥›Í,~ßºﬂì!ùÿNà∞kb4∏\Ã≥®Ô√ôJ”ä%1=NG≤•√¢æè*/z"( fêﬂ©¢R|ZãXÊÀÏbz¯èπ÷Ç· Çg}gºÑ)ôjZÁ>2(ãŒ∞
 eVRÙ2§b`M(™`Õ“©ùæ¥ÅO“Z ß Zˇ§—¢;
Áëfõ‡õÙˆ⁄‰¨|ÂRÙÑdMî∏„¢):I∞àµPç*£¨oΩ‘,ì’Wd+KW!
„Ùª$å¯‘ÏxN&◊πÍ~•¥r‚$NI0”wÇO∫L˚˛&k,–õ…ùm>ÔUÕa/ï‰ﬂi6ˆ[GÕ≈Ïc—e(Údàæ"õÌ◊ùÊq£≥W¶–˙
∞”
oÓ=Ÿ⁄á`äÜÈR_'´U_≠,øÑ]•˚ms’g~…JKïÂ•ÌrWΩƒ‚bõ∑ ﬂ¿§€Ä”mêªñF®Eãfˆ∫ÿbXÊñœ≥∞—⁄ÆÄ_¿¯<mô^sà˙A	¢ñ‚¶dÀ=7[ÓqíÎÂíwØyﬂ§VFËÍΩœDÔ¢_H˛NI^7™Á–{°tîz›]òwÅá§}Q„c±öX^$ÚîØàQ3>ïı}1Ø*	ﬁÜ]Ór nÈJæUJv¯<‹P‡œéÎÇ–Bì–¬å¢fñc÷ÂÎ`ƒåO√œƒìπKê®Ó‘—Øì˜_¯ÙR∑‚ßbSıEt~±K_†+J#π˝è‹€ˇàoˇ#]Ë†˜π[
◊°k "IÃ'"Eò¡∞«çì=zêt?kµw[{0^’™π4 _ã„ûeù˝sıh$éÆ_°Œ™Ÿyﬁj”±é ôKM∂ë!∞üRªúÛ⁄C–ßZÏˆ„4ÏÕ⁄æmµ}Ue°ÈA/úâcZq!ÇµîææG®2Wö.öÚò˘A‹1Ø@b’ßM)iñÖßÛwôS9Ãƒt£
¿Ÿ:Çﬁ-Hzà Ω≥ﬁ8W˜Ö›\ c¯√áƒxΩ4/–ªeV∫ÏÆœÍßÏ]¥bvá ≤Lµ5«ÒÏÖW6;«4•På%8•Ω)ø/Î^cÍò9¥Å™Õƒ\xÚYÆÅhuuâ¨≠*§nÍkäV‚ºÜî¨ÅlÔjBÍaÀ&gæÖ63œ{ µTÿ∫‘õäåÆ»∫›ıÃnÄÆt©Ê2µ¸t≠CL›Y4{tu£º!8HbF∂¬¸&◊Â∆ÿÆ˛hwˇ‡¯§Cπ’„¢ºØd¬ÿLˇõúS™É¶~ßæ*ÙÓôD¡∆¥g‰·v6S
€£L3ÏuƒXB/ÿWåüVÇ%rä|Y6ËTiêNP‚ç¿˘FkVõ°shı…ÀïWY…nÌ)®º∞•rá{f¶ûÈ∑'	Wææ“˚4≠∫π±a€]]ùã…6&›…0dÀ@oc8L¬Û(£;‹êÒæ’∫ˆ‘îNgî„‘Vd∆ïÃÛ˙ﬂ≈04˙e–ªk´˜VÎ˜tÒ,÷·o˙ÀÁ≥9ZâKZUˇ≤•ﬂ7ÑU¯ÜfÙô
fﬂiŒ¨ˆ´çÅ,¨&à¢f?Yiã›ÎÑLBÃ’>ÅÂgæ18´£˚:  ¨ïüÆÔbÌ}ÂÑÈΩÏ@öh¬#≠Ï¸*’Óyx¬ßhù‡Ç4∏π6ö§ä√V,Ÿ”˝[ÁS~a«ñºÃd…CÃKn∆†æc"⁄™√úÒ£ Ä=<Ë˘áªŸö÷Í%ÓÉ∫C2ƒDy¨ÿ"´¢2F/[§.n9⁄"k‚ßˇ-≤Œ⁄¡◊ï:cø-{pqÁ]ìÚÊ©∏Yï•†8¬ÉûNóàÜù§ag∑bbï™˛Íå’Ksê2ƒŒ~ó≥äÍ+*êÀ≈≥BãR⁄ñLøy›Î‘_•ÊÏææ“U÷≥ÅZM?Xü'”Ä”Ï”=˝∂úòJπ…óÜ1ƒ£(“vC‹1_ﬂÜLc¶8 …[ÊÀ3ªA©éCØÉ|œ!ı˝€Úä‚Ö*>∑≠4.·pKﬂrx€≤oo‚j+Ÿü8q“^¨Üè∂¬ŸºgúJNqv+õJ’’UüÖg*S¢0@1ÑŸ≠HtmKù3ß[¡+50Û∆ÔÄ’RÆ∂¢∞’l≠ÀXaÉ·•ΩÅ'måpÑüQ.™c:}hıımπ—.Ÿ¡"J¥ÃÏåSÍP°Ó+È¡Ø¯D©¸©íÀˇˇÌ+ﬁ™{˜H£ªÏ!∫f	◊8*$ù.èÉS…_ÜÔG ⁄¥„d¿‹ÓõÍÕÂûÔÉ¬ßèá9Ipup˘‚q¿1ó‰M∆°ﬂ‹‘ÓMeÛüÑ@‡7Œ]»°˝úÈÈà
hﬁ¡á≈•œAô¬A=s4¸˙a‰(i#tUU•«7ÒlÆﬂ(˜Ây2Z0-®ÄÖﬂ‡0Vtòƒ h[£‰\y©
x3±®%ÂK^Sö9\yÀJçb2 ¡WU„ïúÖ™ÙÈWïÇ@{ÏP~@£P¯ âuí\+'‚Iæì˜$ﬂÒE?qv∂ÉíﬁTÌé•–f–Ω®¿	d7M:ÁùyâS©Ã,¬´yî@z¯WEî1+|∞∆9'ÑM-°≤Iÿbôî\Œ™≤VÙÙSUê÷÷ô.çÚu´≠W¶scx“»ÉmÆ+Öº$Ô.¬!pµ12«,ƒä2%bNœ√¥<ﬂF¢oiÚL¨Üë(¨∆≈R^^¨o–.¨Æ”ˇlñZÛ
@í®BÅE…èó‘±–÷πRx¥˛KŸÃ+d6B…‡yHO´‰ÙíÌ	‹%ÿR|îÖB’MˇíÒ≠äÑº\√ÃùC|†Âïãöå[Tµ/t¶Ê˘jsÜèL¶àTTRÄ∏‹ ê£⁄•èä,%SÚﬂÚırõTÍ≤íêıLû≈k\ﬂ #åO4ÏUﬁ√[Ô≥6¢t3®>™ÅJ †É 6‚—#≤b+Œ”’u(	∆Ï¶%mBAõ7.g-¿≥ñ`
K0›T«P≤-uà¥x÷¡íˆ$€î†HÛﬂã†"Û€Ç“M˝Å‡™¨5„Z}—VÂ¥hg—*£çõn/†CB@LÌê1PÁ>cÓíQ~7ÎVa…ÁQ∏M∂Ö0èä!ãÈ.}ˆÈ&ïb1€.≤êê∞?D»±ˇÚrâpgWˆ+òµ∞º¿|g⁄Ï€ÔîÔ4[îöUÚ[Çµ-ëUÌÂ·%ú¶˝AtC∫Ç	ÎËÂÜ…-¨àêK†1¸óp7<SEâÇ<f/¢˝
.1≥åå∫á⁄∫ëŸG&wl≤1…llµqº™ÊãrÅ˛/ú%ÀO:îÿÆX£∑»B?û”†˝§øËD“kwÅÆ=Àà~$Ω“ÎR;°—™IWª∏8"–ñ˜ä∑Ñ±ò ∆ Ø‰∆=ˇö¡ﬂ,ë:˝|5#<•¡ù‘£(yƒòb–1CıqMçˇ˝}˜Î|[bΩΩÊy{”ır˝WvE‚âê~4¸^]dt≤Glèf}Ö‹Y¯Ê>}œ à	 π∏'£|™[Y≤&@	ß†ÀrY9µhÿÌOzp˙∂∂±Xïﬁ,‘èˇÙ/‰E%®WS¶Ràªt/ã0{÷∏ n¶ÇπÊ‘µ∂àêÎûßıÇñÄÄnÍ‡æ!∆L6HG7+”™ı‚z•fHV3√1Î‚Ú7ÀÙã)∏d·¯≥∏Ë˚µU(‹;§Ä]SP5·∆WèF∂É=§ª@ô∂îËf|˙g∞˙û·ºEß˝˘™Z]…Ì5 BÂ=}P~L8
ùl$Éd∫òúñôˆ¬±ßdá¡LuﬂÃh8uˇrô)≥ë·Öäø©`2M¿⁄ÓB2Ãuë ŒˆÉç*	Ü=ºá:É¡ı«~sEaÂ·∑+≥•G*dmåôî’≤ÛËHú<ˆÙí}π‰{ç1◊¬◊6Õ∑^eJmÆU«N>¡>nõÌf≈r€r¯`W„—;€Ñ
{K¶oZWÌ#0VçAòç”Ãu<$ﬂÆx™†s∫õùÌgd™JR6B≈˙12P‚ B›I¶02™[Ñ©äé(VEUMûÎ‚°«~ÀûxU Î‚«˝ïNZÑ-úbÿm±›W˙hL¢ærˇÂ+0v)ªbñ^gá!>/lâ∂ò|Ñ¸Åﬂñ7Ì3“ÍäH≈£d4¨“Ö£—"ˆ∑/6Áôˆ‘û fÚ]hQôùÓdgQËŸ◊ ’‘èˇ¯Øícíı{p≤òjY™2m€ú©m`ô Zf‡qÇ·_&ËO¬\exr0h€lm‚Lºl£iw°Mì!oÄç1m“ıø|Ga¢≈@¶N Xgkn¥E•Z‘Ç◊gpŒ†[Xï‚òó:Hi¥tªQÕã0ó?\LbÌÕ?¸;øÀvﬁÌÖÉ¯".ûe‹bJè`áíXHÎÊÛÍáÉºO{t { Ê9&’f9Ã†#U¯h“)”Ó•⁄˝„ˇ¯wr4IﬁÜ<€Å\>√®Œì≥3∫bËZ¬ÒÕ\dÃs»≥⁄§´‰W4"%BíŸ‹∞1ò+Êı~ÎË¯ñåπ8Ì"ÀÀ#Â€’Ωﬂêga yæ°„ ›î¸ÊûL4≈d	=€ú»– SÃÒÙ <yG áM ]æ∑æ¢dp–°±Ω-¸;âﬂYŸF¨Ãs˜âÑõóŸπ/¢]
Jâ\‡Å+äC8«v∑ò¬ÈÕ$ÈWææ:ËÃ%ˆ·¥˙f…˘ŸQÙdsÏB˝ÓWcâ=Œ1æ≥˜$≤∏û./ò'	=f ¡¯Å≤=3Sòïòo-Àqæ∂bL’Àø€[o<Y˚ˆ§?g¿€‚éñ!∆ Œß5ÿ©ŒÔ¿3_K rü\–ˇK8q+?â#u∑9:xÔ¢Ó  ò∂œ∫0˝fÛPàdiG^2‹pÏÃ÷Îï◊ı—˚◊ËˇìÛ”Ä W¯øïÏ^9Ú±??8Ü<¬{M#)á;Ôå◊Öù÷—Å;√Ã√{uÎû+”jÜçËÏ˛‹(ÉÒ2Ë%3∂,ÎtYnÆXß%æ^∑:ÓÏ7z… \ ˚É)—pÛˇ ıT˛B-ÅnıyT@)“Äëµ3eeÀ«:/≥≈’\[£ÂUXL*ô≥≈¡3÷PınõíØUV¢·Œ”•%AˆÔ=ê˘ãÿΩoÈΩ˚2√B—CR#˛˛Æ´YÃ £^Ì∏#Wïëë Ä8ÕpIıt?f◊óW%ˇ∆√r≠›á=kr4Ë`‚[âxÙÑ;›Ií∆…2û´0]Å1Û∂oºEqèƒ¯ı" ó«ÒrB¿&C’„õ˜Wv_z/„\jÓÉçï,Â®¯+„zı•kf6AB'.'… πÄΩ`Àïwßˆæ˛JñãA´Fœb•/Ö'MÚ¥sprÿ‘ñÉù∫iJë®∑?OZëÕˇB-¸:lt»Ó≥F˚∏’Ï‹Ω®Ü˙ü%≈(¯B3¸zFO!àÒΩä.y?ArÒg<TDÌz™ù¸BRÇRd*oÌ∞Nè Îñ‡ﬂh7ˆˇt‘ı‘`ÊLˇK¶@ŸÀ/$(he7ËÉ⁄')CÇá˚çvª’~öK⁄D?Å¿˘„Ë‡‰h˘†˝tøyLV∑πM9Ö\yÂ]3ùU2év√Zõªx‡l†∂ÍË˙#*“&âP†jG «!HMªñù~ä≥¡DÈ>=`˙Î@¥!DÏÆûÜ‡tîiîJåìQieâ≠ùpÊˇµXâ‚úRY^5ÿ\˙8÷ïs$∞äŸDˇ≤ÒR◊e].˘“˝˚à©|Ò≠˙Ö}ÊTFÿ∫7é∆}:∂Ë›9JÆ?vØ?ˆå‘{pŸ*»É˚6âá˚·Ÿÿë¨÷ëü÷≈ÚÒæ1œÿ1>√îMØ;Ù˝KÁ÷_&#?Ì«î…ŸQﬁ—Ï¥ˆödèa°ÿMq™yº)˜(ßıÎØfN˜ÁhÔïÂ`dO∫O5Â“«Õæòæ¨%ã¿ÿU~u Â„Mí©4√{ŒŸ+õÚ‹âKØ^.œ∑gØô-›9[◊õ•%6`( ˜’Utß>/¶CIÖ
5Èr›"ƒou¬[[1v“˚¯ïMzƒ§^ã\Mzˆj#˘ dYGÇﬁÀÂplêúCà∑»Âòﬂ7©‡Dô˝É∆^≥CZO/*ìÃO(cÂ^7wâÛ$Í¯òöR&ﬁg?◊òM…‚ËW/¡_pâ¨ΩBß…ËﬂëäÍ˙>º‹æä¶Îz‡µå√h >ö@XπÈ÷Û“≈Œ¿⁄nU‘í”Ó⁄@,íJ‘‰›ÚZ∂bPsnÏU*UkÏµŒ∂*õã9Î¢ıÄ!iÌæ^Ô’»/ΩnUmå	´ﬁ ˘ÚM 3÷ªÂ˙˙≠w◊πøVçÕ“z	\B*caX4Æú„πaç¸rπ≥<2˙zsÅΩ¥˙Á%ñ´83Ÿı8œ'9¶fèA“≤3kkJïÕCç¡‡ÒlV∞œàµ07úSe”ª·‰È$oÉŸ…[⁄úk‹uﬂ!Y”s6ÃU}=Ã∫Ô“ûem^µ—>ìıöi˚Œ.Ii[ıï’ÓŒxds|v±fß–Ù‚˛$`t]ªqÆ£F˚¯˙¯h\ÿ=È¥‡G„Ñw/≠}Oœ.÷úÎ˘ì]»‚ﬁíß¿
úÖ"õŸæ*ÙÑ∑◊5~ç14æœŸS˜óËÁ∫Ω¿<˜v3ø˜2ëcæùø´‹{Óa0x∑ÀÌ⁄CnôgˆÙµ¬ÑK˝|#ƒKÖ3©g@ÂËÍ£7˜H8Ω`å∆≈˝8—Bùv·N%oí™Kﬁ‚2Gò]V0ï¯g+{∫∫Ò&ß|©πÀ^_Òñm"ÿÂ]í«ç„ìc∫å’&‡i∫†	û’Í[ï˛6ªÊµfó.]!±kjÔ˙<zÔR¶íÍo‹Öó=ªyù˚3ªÚwiv98åsÿ¶}3’◊NüèúJÅp√<ü9ÙÁ3qπtp˘àxÔ˙#˙ZB™`LÙ∞ë$Ò;áÆ|Œ.‡ø}ª|Í;ˆÃ)P¯Ë^äÃsËã†®8ì†ﬂCÁ €ıÚ~.¬¢⁄j!.ä{Î+¶è£˙vÅ»»ÇÜ©»∏Òsü7⁄çßÕÁÕˆ1i∂_¥:Ì6˛j|~q—
ÖúM\dü“‚¢:I∑-.jeﬂ≤∏®ó˝YƒEΩ	_ƒ≈[UÓˇE`TÆ_ú¿∏˘E^¥‰E⁄â÷ÑE•∞üã§(õ,ƒDºaÀàÚΩqÛ&Ó5…~É¸˝Icãü]<4±/fì7øá?y·pÛÓd√Õª7?ªd∏˘E0ºe¡P≤¸/R°r˝\•BÁM„Æj˚ﬁE€7%Ô~L„< \é3≤Aπõ˛≥X-âíôHûÁPIëoN'ßÑPÏWkà∑Œ}Lvx†nZ“m^7˛∫{ÎæÌÛqêÏ^…xM'=È˙Méè˜õç≤{¸∞—i∑ûP!ËHN9)œ#πΩ85·π.πMz√ŒÔy¢€."À^ƒ<ﬁ-πåogéG™g˜0ÈAÜﬂø«»X˜ÏèaY9ÑÊ‰
>¡úH©‘–Fî—p˘›ÚÀ˚0tæπ_ÑAœ«àém*óü˘‘Pf/py…z}jæKÙ©ˆsa_?q4Y6ZÊ
-à¯·ΩÒ≈Ïﬂ´r#©3ä€*u[∑UÿÊ-ï≈%∞ß˚è˚y“gâoœ °Àá„”∏w©&]Pî–ñ/âŒ£‘Æ/@Û’Ωöë¯k.y‡ÅèÚrËÓ*É-a@ÊòaŒÂ ,Æ4
¿©M†)˙ﬂW∂”∞∏ùX|Z’ ä*d–R¸[ßèäø^HW-¬≤[±iî`mã
(ùõ_¿9"Ÿx-¶ƒ¬ŸÊ®,„æÄÌ¢3,ÙU˜á5wc¥˝ùA˜Ñk<Ÿ»’eàVÙt©ÏÖM\Ô
”˜»∑¶XëÕ1ZÔh%ÀÜì¨ÍıÊïà≥ãçp˛0‹{˜G◊@-®„§Ò≈2,x«TX¯5zÊô0Ô‘√ÆBuÑ“üb¬bÖZâÏ*ßü’0]}ê£úPjA—Åæ:zO≤ñÃTÕZûD\ïEv—PÊ˙∆Ù◊E$ì£Õﬁ˘BøV#J–oIãkvÕLøÜ›ıÆËWØÊ”—ÔÍ˙˙˝åÙ[N)ú]3ìÔÊ'°ﬁÕœCºõˇ	h*∫‘‡∫ﬁœhÙö6≤Î®:∫oèêï2ßuøÌA+∑Ì™Á5≤Î6»’≤t®≠¯tÏ?»√Â=UM´Sﬂ9	‘ Ìa˜†}t∞ﬂ⁄ª˛@:p:#Vh⁄™3 Ü+ç∆Ù»‡zŒYbˆ]∑NAÜÇ’ksÊ˙â‹mı€ﬂ≤‹yÒ∂;◊ñôA*Ê4±D»äüﬁA´G’Ÿ⁄m˚N~“vœâŸmYÙÔ≤ÕπM+ﬁwvÁé3ÉSBË‰Ô>%wÔÆciw¨'’¬˝®‹^T¶¶iΩXˆ)πCï™n£hÔ ›∑Ú∑«~U™Mπ;P˛.ñ∑r’–†jv[N— sk∂”=¥ùvÆ?¶ì¡ıGÑ'◊2DÑcwfà9Çãµ∏˝znpÒ°⁄Ñ˘› 3À,∑‚ñä√L}sc%YñwY|æ0”f©`22^ı·âîàN/çÅ‰˛°FlE›[aªÕfê&›Ô¡CÃ4˙M¯wnÛ?>∫XøôµπÃñ|x–jë'˙ﬂ›&y~–:"ï?¸ü‰¡∆Ø´û&_¨œË9Á¡˛ÚÕ·ïí¥§÷áÁêKm{õ¨X@ J#]KœG+˝®;ó≠∫1ÈNÜ!OèC¯êLTùE◊È#HV≥¿û≈@æ´}À”ËÃÃ°"⁄$Fg2Qá	’°˚&ïF>√ïg"ŒalA9X√ö€ÉCa	πÆ@	M≠‘6
ŒÍsiïp·“ß`¬·Œ8'Ö¶éGA7•óqÃ®´ƒûMKÿ~†˝£$úº”,MœjµˆgJ≈ïÏ‚fìZÿUìHº£>&B+Í∑gâ«^.…_pŒ©Œ-Ìx:k[†ÚqùÎd‘!ΩH¢·˜ÀEÛécTÍLPFZ Èq’Õòù‚ŸQçrRŒ›äIúÜÜ‹Å∑t°oiﬁ˘Ï‚oW&k‡ç\AC~í'e4˙a2>N¢`x˛”ë3DﬂºÕn¸±y`ÇœØ?Ï∑:,üDÂõ˛¯;ÚÌ Áì2Ã‹eüO‘8é'Ù#Ù}ÎÚår)~ëêá˛Dëk>a√Í*H¡˚≤G˛' q0é†âí#xd¡~VÇF·ró>-(e–;?g)£¡rï%ò·*ˆ@»ﬁ"Õ≥≥∞;ûÑò£*¢4í)'e¢µ<?ˆO(^H6oÏ7,Ë¥˛ÃÁÕÂK„«\√òÈÑ7ÑÂº’˝Ö\UYWº”s“nÕx©"ëür(Ú,>‚mdã Ä…≥G.#à£ñ-o-YJ≤UV„~ÙÒƒ/&∆d–õ«wûgrf<c,?pS∏_∏ëp˘“∏›/#˙≈Å‹<|sv§|ÔÕã∑◊—ü⁄«œÆˇÀQìS	È˙√SH_AûµöùFg˜ôëÀBiÊ¨¡ôz61GÎ«‚¬•ô¡òr¨[}€=Ë41≥ÿA˚…AÁ9¢æÅﬂ3¨}nsk˛q∑πøﬂlÔöŸ‘.œ∫y3ﬂI	ÎFZ6√twe©œßøŒõ+˚}ñ}WG—/hXÜÙ´ô^Îe±oŸf†¡Ú‰
+ênE‰`´Ø÷óVø›X⁄ÿXZ©≠;±âÎ«˚õ ä√Œı=&á'Çà‰@4^SÇåoÎÄ|òƒÁIò¶‰4H å•ÃËéÔq ¬¢=œÈ~MÊn5¢k3ÔLùì‘Õ∏z0CF∑ÏÚÆˆrø¨c¶qnnÿÁT˚lØ[1É*{v⁄ÅŒ¨hπ∫·$H»àËi¥∞eJÏ„4#JvZ¸±Õe”_øÒŸË‹∞º>—ÃΩ[Äw•ÖÃfÁ0©úÎÑ∂8ÏmeÉLÒ ¬–Õ*k‚7ÇWTÍÙgÓ>Öèé¬I‘gii…6rÿÂåk÷uñ±*ﬂaD‰f{¸ÍÁ“«A*bﬁ!È ¢Àzj¯õ8‰§ó√ÓE£os≥∞åù£ﬂ^e∏ıµqºwÉ>8ÒÖä~Ò,Y~“qE;„Ò»…È«ìqå©´œØ?Âƒ˜&d/NSH4›[d3ÊÜYv	Î„LÏ‡#È¿î%sÖ«œ#.Zí Ü˛´>±@πwptDÖG∑;ÕìÕ#eÖØ<Ω´#gΩÊËa/ör÷»öµFÓÁKçOÂÖ? ç˜8ŸÓ=!ÒŸY‘ç¬>$∂üt«ìÑ.ÉÀé;†»‡mÿ•[Ñ‘ÆqÜ\Y·òûœ#Z@ò÷<„‡T‰»ö9†í‡<Üt-Ö∏v{gÓ]¢•‡·–€æıŒˆYí ˜õDéÅ»Ú*”~’6n≤∑≤¯%˛æxÉG˚ã˜÷ıÄ<»∂•∂%\Rö)Ù1¢Ô≤J¨d]k÷~?àÇP¬»·ﬁäÈZé∆@ ÔÒ≤áÒ™äﬂÖ÷·.ü=[N_ûZ9Gi”	œ(Ö^ÏæsƒKπ;ECc¯s∞ÿ∂˚Ù˙C˚˙W 7€Ùlv“9™’j˘ä§áûrÛî–y|—Ω*~7tıoÊ.˝Øˇ˘∑ˇç~Q∏ﬂÃò·¢<?ÃŸ?˜¬áÔêßÛWÉA°J¶gıìÃg◊L“Vﬂ““•Êßiì¯'s'j]KÜõÁ†r'Ó:1ÔADWd7â˚}z∏¬ºÖ∆Áãÿ5©Œ«á≥∞NÎëç#R˝@W˜BÄ¡˙ä≤=YâÁ:OÁs7T¿∞…∆Ôí¿æñZ=¿Ÿá^8	úùÔ y"\[π⁄‘¨˙ƒBÃ8D<ï®ñ"Mq&h4*ò%?ñÕ‰“‹rGæ∫YâÓyÈH7T2É–,Ÿ|‘cèEY≥&ÏqBH¯†]¥”ìË≈!0≤≥°òø6úSó£√m≠Ñ)›Ê6Ï D£|wƒ ù)M√6m®Ì∫;4û|∑”uÊvZòùÈß€#ˆ¢U∑Ìñ3$zéVÕ?Ó¥éô¿t‹Ït≠∂S(j/\j˘∫O/ü„V0ªˆNÁJpv¿£f/£Mπ5µ”!=˙EPJoÒ˙„€†?™ß≤¿@é„[IT =ïl›çD8C>≥Õ’Q…÷Id∞gs´'<–M˛`B‘!ê¡©« S4e
úéó⁄ù´≤^`=±ôÆ'∆ÈÜ»O_Ê∏‘sî£õœ±ÊEÎôeGDÿóY˛≥ºyKìú≈‘yfÿü+ò‡2≥nÁ (é\!®Ëãcv§≥à+.Á•cxÆX.\:∏zñ6&˝Â¶;[XÇS)˚Ú5~IÔÙÇq‡>%$SWxòﬁå,Û6√üBCk~U–fÈ)—ÑM_têf≠õ≈ıoz™gINáq2¡x1©(mæßG˘Ÿ&!ˇ≥M?K_¬«5⁄òW‰—#*NB'ñT.äTÊ:)
”˝&}“ºi·ÕÑ˘r jw'ü≥+GMü∆ÎRÆ4’QØåí-ÍqÆ=ñ¡Ø%íM≈˘
n)s3ÕGt!˜“≥N±_™°s…Ï;e2tOâ°˚`≈⁄3,–[∞Õ{´ÛA€ÊÖÄﬁÃÜó—x$=]_ã>Ë¶0óèÊ<•ÉRÒ∑p∆ñ*≤Æ¸8W˜±H<Õu%-7>u^∆åﬂ∑Öês√hn]‡Ëe!qJEn[•câ‹ lö)q∂8©`µ∑ÂóK0ÑÙm300e]eäPÖU·ü)@óÑ≤±—5ëƒcxï{˜¯sBãVÊêo¶õÙº†÷ù„∂Ê—pôqBÀ„¢¨◊r7”7±¢•ÆÃﬁÈ%C˜F°ÅÀÜπËüp1¢øoœbC…äŸß˜ [ûï$ùÛ!.NªïáN	W	ÑJ9å(eöAÆ≥èåè…ﬂÃÿu√sl|∆Q(wScWâàKuz'õ{}û∑r∑]ô˜nÆü,’∏,r(◊ºQ!Ú]-fÃπkﬂ6˙®Ÿπq.Yœ‹±dˆ{˛\∆õ∑ @)•π˚z|IIèπÁS4õúé√·ÑnÚ6Uºüí—8Ω}b*ù∆Æ\—¶<≠-ç]3`¶Òvy§1∞ÂQ ŸUJ¯—/ã¢∆+(ÖTc‘P
Nç]Ö†jÏöôBY$zJî¥©»_Ó%Û*OõÖÅa⁄kÖÔiæ„è=æ„V·^Ôzæw∏)<˘NúıÚº"«©[ø
\º}~⁄ﬂ˙sË◊åÎ3ÛŸvQMiö∂Â≠,˜R+•G{V*d~ês`fÑoh∑%÷*¬e2Ù´≤Á—_öûùCÓÿâ.”[†≤°ìæ÷“>-aπ•]2ÍO4±-ß· B[ß‚˙{áª¥$]é¬'ñ (yªDF≠ﬁ˚j~(∑—À~ƒëdËó”ù+Z Ù·Ω~TÆ!˘0`≤é{ì˛Ì“,Æ∏à—±√≥Ó ÓM˙.]æ„{yZÀ=ó*3q∆%è≈äP˝2‘¢Ò∞ºçŒ¡â_4π6NK9\≈ß√ÁÅ)Å7'¥¬–ìL`’–ñ„“•7wŸ’æœéo_yIµÏwKÌ„%êZÀ…I`¡‡VÁ*;?9^©VÿuóM'÷·¯∏IßÑ≤È4É>èG˘œòOÏÛd{x4
íÔ9Là+Xßπ{¸y£ΩáﬁI∫¬fC?ˆõ38 1=∑m˚ØEF°†à2¿)y1#r'-ÑPôu˝Òﬂ˛ïp∑ÄaKåí(Nh=QíIr#NÑ!çÜΩ®KK§åÙ–Øÿ5RÑäÔ#∏9„w·˚à”eÈ ∫
˙UÎË¿S‚E|~Û≥Eíz¶EÖ$Ï.ë§HT»Tä™ˆ¬◊¨™NÙË>fI5K>Ji»Pª«Ä`XΩÏNNFH∏∂î7å¬dR3^ﬂºYÕú:ø,™F1æÏ¸¯ﬂˇπΩ_—πú≈/xw∑¸Ê˘¿∑iË∑n%xamã<kt¯ 7t·ÇäÂtˇeŒº∞K>â˚ÊÓïÎ8¥f °f]ÔgVú’Ézé›À"Ãyµñe2BŒn©-:—ax…ñõÃ2ælë+8à“ˆ!}˘b<.Ç·9}©
GÑg‚ıJHÖm∫)åkX	R/¢=ñHi$ÉapÍq´Ø|ú>1È~_3bËÿmâ∞Dº¬√xÑ€&ÿÖc∫^v‡øTòP“ãí
Cj®>º«>p8Môq;æmHT…u¶bNSzPMß˛Úm∂FI©ƒ‰V∂‘˚ÛZ“%⁄∑8úp#]QÓ«ç(Oã≥F8w ´ókK‰˛Y≠s◊≠S/a‰¨ôØ’©˚òdª·äoü>è£*ÙÆs∏å»Æ5@øÓÌ*Î3tëµ˜∑·©W (œ*„À±ErHŒ
Ø≤cµùAR^w1«}è‰Jgqú¬âÔ¨ÔZı≈∏Âà†≤vû“}˝Dy˜'‘;?Ë~ÇCÆ-&|˙√ÌCÃn›H¬¿w≤Ω˛‚`ˇÑı”ù°§é\XRï+e9MÈù6ÓPÄl^5»¬:·ö¡≈Ú∑u"««¨áz§g,*†ÇDDCÕs√ˆÒ_/êã¥¯/«ªO?¡ﬁ£ªÎ6O5Ç*π§+Ç #—Äg∆Òhã¨Æ–C∏E÷Ëü‡ö∏EËß1]˙'ô∫˝…wia√ßñRŸ˜˚p/†ëP‚ÿ^X#k¸Ó∂æ%˝›⁄⁄˙Í∆÷ﬂÖı¡›Ö< 6lºß,˙Ò{ è`57Ü√0ÙΩπ¨ù>`Eﬂ_ˇv˝¡)-ËÏ(˙Åæº∫2%c ∏aà∂ØŒÇ~˙j˛´90X/úzeÂ’t˛z›’«qç‹˚˝û“¯Qæi ≤!È-[9[˝∂∞ñù·µ‡≥"±≈Ì,≈1e˘•tÇ^4IÈÎ´îayﬂÌ∫ÍÇ&bEºÈÓç¿µ∏á∏ûÖ	ËS`÷	›’l»i\‡åe¡&‡uB˘™èa≠†ÃH•b
U £¡¬9ã˙}h//jIN<[]£òY&a€ãG¥ÈûÜb˚∆ó£}è!T=£}·•ø@Ü»IdP¿ÇØ3@Æqµ6•d<ÜN–°^øAıÃã_©ûﬂê’ØÆ<ﬁ|∞zW’oµoÍïØ=~Prû ﬁì,”q∞„…,ê‰0@Ç	…Ù_‰Äªë¯æÁ◊oÔ7_–ç^Q=o∂èNö˚≥ÓÏÑ›L.‰ ÷…B¯®RÆÿFt—p˘›ÚK*"”sÄk´_ÑÅ3íû7O®ñOgÀôéÀ¡ ⁄ﬁöŒ|ó6AûC’¯ë„∆fÜMTë,ÏÄLˆﬁ¯b∂ÔÙ‹hJÍÕ‚qé7/hÛ 9n∂˜Ì›¶Øw÷,x€If1ìñFgtMP∫Yæ,´´◊Ëàú——∫FGúø¶£;dûH.≠î´≥∫\ÃMÒª%qãÜõÚôØ6Ñu‚wdõh•º§ﬂíe≤˙Í;rÔ°Gıqÿ#AJ«¡4sèä<ÁQ7Ë˜/s ß˝§Òˆúñm "Ù~K¯O-'uT…=≤Ê6gçfÖäÊ?"˛ßZÖrKT£‹íU—π‡ÕÃ´¥ùù—EáñE+<Î˝`jËxµËÁÙ;K!6£vkÁ«˙rÑ¨óÎ∂‹ççŒHõ∫CÍ’‹,ha«ñ…Âü˛ihyN*øe∏û∏ycUÙz≠Ê∂'ƒŸ®ádπT´Bº—§øë«Aî“+EM…ô»(›•sH9…sÄI†M “ì2ÜƒmõpPˆîUà@˜-Øöâ’JÀÖÎæÅπ±	z's^¥g˜V7 ¬ØgóqÙ1"˘æÕÚPO¸HDsÜÔiIC©∞©‰¨æ#|c&!‘G£ØoæÒÖ7†bäÉ.Yf–Å∞ÇZP0˘ù	:œÛôô-∑™+≥w.Ö Õ!H˝™SXSV!2Ú;™£Ûµ⁄6o≠2Z¶d{”˘2~:®\éSû‘†Œ¥†æSüÛßﬂDΩæEÌ∆˛üéú>ﬂFÉ˛e:øÅ˙Y≥±«yçws‚ºΩp©ü∆ôµ4bTIÑB◊9ÓË"
˚=Ã≈5g¸≥3ÍπÆ≠U›Px'ÄPù∆··AÁX!2 Î,ÉcÕŸ¡œnàé˘”Õ‚„uÇ¬7≠´ã4ÏÑ#*ƒ”Ú$∂ºY£√F”Ωt2Œ√«^"W§\në≈·Ñ≤Ê®KÔ ‘Ω”èáÁÙÁe$ s ùh{kµ⁄‚î•[Ú$ﬁ];¨9≤|Œä`º§Sﬁ≠@ye`ÁŸË<™Oè0ùï*êY¥ﬁ#≤2ÂYû¿*˜—À–Œ94á;/f@‚ pñ©0yªCΩD.‚	‹®/˜¢ÛhD√…8TnÕ6Í∞Äµ5L'ggQ
π≠‹NÎ&ãÜ‡¿ΩÏCZ’\ÁÓõ®ñÏÀ°˙Ω—≈H\Fo¬9[”üì|^ﬁB„7ëñâ±<⁄gî˜⁄ÌÎÕ#“jù<y“ê˙∂†¸•ÛÅò·©§&—?ÑÌÿ æœwjz¿%PÔ£Q”ûı¢–ãÑÏd|Ü†‚Ù6q˙1H'¿Ú|&à¡§ú<¡ÁTp√gÅy#’6\˛H∂O»¨®⁄%`¥Á ´•i(Ì√ñ‚	•K˜Ω	ˇwh•n)ßJ¯≥hw∆a∂¯öœE_ÎS
É†"{Á‡7∞Â–Ëé'‡ì4í•`Zòãv]ﬁ+»ÔõTÏ=hì˝É∆^´˝î7éMI‘h6ÂU_©ú9êv!3xhË≥E“⁄’:Ä~$€ú–«∫W∫«ˇß€8'¢mŒÙX€íb[ePf≠ßÌ∆……ﬁıác˙‡˙√—hj.dõbA‹8â∏∑òœëëw»ÃVé1´d~-çŒá¡‰=£ò∫¢òΩ`¨%<KEVÃÀ⁄‰A ˆ–u€á ä∫LØAîŸ q;◊wvi6LGÔÄÂ«ùÃÇÄ≠™Md§EŸ‹ZBë£'≠wıïú)}Ã˜fŒ≥µ{vøﬂçíÆ)X≠“˛c)¿‹‰ÈÕÌH≠c{hEÇK`∞‡S¯@67åƒ·	∆a…–≥€ı«qÿÖÄôn8¶øSv¶s7Õã‰·9pﬁf<Æí•9>•€Ï[«≈ %∫ÖQ˘±íf8¶›†B‘iD7d˛Z^ÿ=‚P1£ÜË	º¶»Øpdb„“Ü]Hà˚ïgdÚÚ‘ò∑g7Ú!í9÷$ZÊËè£≥ùΩÛΩ•»6.
TLn*xÒGTf	Öﬂ0IæK(∂$Ω«l9o;ﬂXäÿlu≠îj¯∆◊Í,ï/WôÇzﬂW5hØkCz®&L∏€iÉè¬b5Q ÜÑ2&u‡∑2§_]^ÚGùé»S-à⁄iWW7‘¡Äª|,‡œ,_ù”ÃféHcøŸ9ûq<‚‚5¥!·∑îQ·wÚà£ƒPR≤—u[¬1·øÊñ„„fd¨ŸFFÜ¶…Å…N–Êπ˛&√íÖ◊±Q…Ù˙†dësJX]Óê¯"ˇ–
êHxíóÛZî~UV˛ıU6F”r˛[∆!ö5mã£◊¸ó>è…˘ÄRÇa˚˘ ~å4;z≠Úô-uÊÄ1ïÜë£ùQz	xå´l5›B⁄˚;ÓYA_ Ñ¡≤À°"—Öõ≤:˝24$∫pT&!lvïù:àπ>èì® ÃmûŸÀ√õaÚÊ •ﬁÂ˙œ3¡‹¥˚≈X*¿4é6è|Cˆ¬¥õD#GLãUn!Ê≈]†‚–0åøb¯>èè…ÀÁ»J©ü∞%Ωl∏¶XBÂÊA‡UûGCaöâÅ{ÛZ≈Â«Û¸6œ”VAÅB.pÛJñ˘‡÷TŸ%Ú¶6€ùÊ”÷—q≠$√$t6dÎÊ‹Àgªˆ¶îÕ.≠MsACe»#˘A”¶Òµ4k|]û‚ …ÿíhc!ù.Ø∞ﬂ#¯´ mûSÛÉs3t¡õ[Òﬁ8HûGü…ú'ÿh:rËR>'JËÇ◊©™îÑUtπW·ÂqÉ{l±óg›Ê™»ﬂr¥ cÅ≈Ì†rÔßŒ7•>7q&]¿‚]Õt··ΩpPrLn%í∞ﬁ1Äp*	Eñ¯l_~D1≠˙Ø>¶òaAîñ¬Aü)"Kµ£,yÇÒã8JHè¿(OAº∏@yäÖj∏f¡+1Ñ•à£RØ∞êr2á	‰5áÃ·¿ˇ… gî9TÖy›RÑ?P"
TÂx∫˛Uv\3K(%qªUïªKb)d˚:òWÜÂuí∆»o+ã˚Ωr“F¢°LpëyÆ«¿=7‘ﬁå(G9∆–:ÓWá≠ˆÒ˝Á®u‹z‚≤Ñ*r£}àÒ•g4má¨îÛÔ…◊≈>˚ß◊ •x9®NŒ`5«m∑âÒ˘öU‘9\9∆—Êå¸å®ı‹‰+˛ñ1q{îÖ"É´E6∂öì∑:e«‹ÑÛ0Yõß*Y
ìpÂ#†ôH™ÃM°à{´+/$£˙‹-#U)J®¬o£˘Òﬂ˛6óô≈≥8Ô´‚T•ÙØ.ÖKq∫Ä|ÖÀhT^ﬂ‚–≥’Aœ»∆‰÷hwX´®#˝ˇ
w"⁄Í∑A?ú‹ñ˙,Áß√Ï™ÏƒçtL¥=/ôªU‰ÁπÃ?ü_cŒn∏∆¬‰y¿Í°+ıw'ùÇq¬ò¿g›ÔPˆÊ“Ûe˝¸lõ¯q¬Ç^OFé=∑l{ro≤ÖﬂÛØÊ¬ﬂ·ãÇ}°¯‚˘›‰≥ÎìÑÂ≥´‡ê„—oµ˜Zªç„ÊI«Œû_Üˆ¢±OÀ"Ù(sA&∑ZËaÁ˙√ÓıáΩf˚¯ñ
.
¡ÁeyÉŸr¬ÒE3nîœÆOöœÆ\Rrrwê«E°˙Ï—ÀÈKµM∆µõ√8ﬁÖ….]mï*}–ÌOËJ´,
Á´≈\vä“ßq‹√rEô∆≥∆…—Q#ˆæRZêWxs®ç•üö•>n¥†‘™R/ÊîΩQ°º©J°èïõWN:]!fîÈÎa‡ j∆ÂuSøzüΩ!3Óyz9†n+?˛”ø‰æ}˜v6_ø§VÚﬂr+!˙81É†J™∂0õw<…FIÜˆÉ«ˇ€˛Z>…q,ÉKqÚRW˘±˘€gõ˝Zqr|ü=*û<™/ïKˆ{˜¡‹Ç#ò†Ñ˘Ë3ˆ≥ÎJe±%î⁄±Éê`3ËßÛ¡∏ 5éﬂ@K€≈îåÿ_dy«¶ÂF±ªÜy`Ä2 é•ïˆ˚ ô0ÆMÜNLÍõˆ@'´Ö”π‰J?ì∞ˆ†÷ªÏ©w†òfo…≥ã{ß!,iæb‹FpÔ2ñ£2»‚1ÃìN· ëó¸˘j<‡Ú°¡ ›ñ aùE#µáGœé ,`oÂÍ 
í∂Ò»Ò/ÍÜœ°np‰éW¢•ƒúö–æGÕÁçV€F%»	èö… ∞ñk (ÎÉÂ
" ±çﬁ0≥r9_¨FÂÛøÚÎ8Ê˜∑R∞˙rìó8Æh…¡ÍÒÆq¡«_oé˙ÙÀ‘ﬂ ‘st≈€ôz7)wÚ%ö“ó…ˇ|ìøyãsØ@XÂN¸Ê¸Û>£†¢øc\œïicãÓ7⁄màªﬂkÿ˙é[Õ∂!‚8êßF˝`8§[uYË)JvÙ¬÷–B¢“Û"]Dÿ¿IÇÅã â‹4Öíâ<ıK ¶‰ u@LÙêËÚOIÏ('rîÓk?S≤ôŸÙªç˝f{Ø”`2*m<ﬁo=Â©)≈^ÿ}v˝Åâ(ïö-∑d4W™_Ó{¶Æ”Û?d¢%-µòØüÈ>(f∫ÖnCvUyπÈíóH≠VÀR ΩÇú3LqıW¬ﬁ®æ|UÂ—≥cèâﬂîºYp1pŸŸo9É¿îW¥2◊WNôõD—‰£ x∂…ë“RÜYjÁ¸b◊#1OΩàR¿Ú8^¶‘ëƒ∫ò?ÿºø≤˚ä–{%Áà’ﬂ?˜@>Y6®kØrNºœè’tòøs˝1ùÆ? ê◊!ÄtlÂÅΩ™T∆éóL…h‹v¬1∑Â47ª!3ùE}JïJ‡˘‘«lwk∂_wö«çŒﬁbïª|Á´·Û{ŒX˛IÁi≥}\\x„E8åíoº~—l∑:≈•wBÑÚô±¯N≥AôKS)^+ﬂ£
/8$◊Iˇ\9$Ø{…éç√µÒ[
ìbß®RÍ¥¶ËËxÎÅ∂ÂsõãˆÜS~ˆ)M¸Ö \øõ∞¥ôÓ$L%>FÔπb¨[ò_”egåáÛKÒÿÕI	ÔH%m’Ê‰ıÀ‘ñ+‡öfS¸ Îñ#†jE”Æ–˜Ô˝œ˝øgÒ?;y´,lá¨8{ˆ»ZYl~&˘jÒ˚:nÑñw’ƒX≥p&ú≠ÿ iÖ+IoÊqÍÕΩ˚ŸñcfúÙ¨G∂?‹˘bî`⁄MhÀë—«-.∆ÃËöª5≥≠1pÖÎÒ«ˇÒÔˇﬂˇÛœ?ø˘Ÿıı•iΩXô„§Óπî;◊ˇHP®πÛ%·ç)‘óÃnaI∞åÁÆSgA6_•0˜ òaÕÌÈÁ?v{˝y?˛ÛˇıãX{˘hk∫»7#⁄⁄'⁄iºÒaŸ^”π˛ ˝ıá;_[¢1⁄Ü£å¶≤æ¯—‰˜O,àΩÎ≈Ô<Œ¯èYtΩéõö}Z≠ËvkıºãáÁ˝(ÿ;ÑëÎCdÆ#≥l◊g…’⁄èFß1=`‰óœä´Í˜'{≠„∆„÷>sw⁄«≠ˆ	©\Ÿß[gúWâÑnÛ≈v9Ä*∏∞{·qUeáÙ¯îÕÈKµl
æóË˙àÁsƒj≤‡µŒ5q°¿«⁄
–yløé¨=˚ê)›q? bw|^á–Sè∆Èx®w˙VQÌåˆ√Ÿé»3≤„≈w“ÏÖPıîÏ¬ç·÷Ã°G1ò∞VÃ÷r©Ë)Ÿt%Z6^‹SöØÄïñÍ¿ø˝ç»- ’{E‰xcz!›P∑üz±‹¸é:πn:∫˝…BºHnR=\¬¥ÎyNJût‘∏r@^y'≠8ºªñÅkñÓæ]kÕÎüß‡ÿÅ”(˘>ü§ÄPuñÑ…Å(ò”n÷À˘s√(e∏b$¡uºÙTd•!≈÷Vf±¿8E¬íÇ1œuE,7ÈÚ´Ã:™«4ós∞Ãm∂-Åw{wÖﬁüªåîa†UˇºG<ƒœc<qâ=ÑﬂR∆öﬂ— ¸¶Ò’∑÷W7pi`ì∞¿√∂h∞ãb¡o…óX¬B*;vQ">eŒKåóÎhìã√Q˚ÂQÛù¡Íß–}W∂´qt~1û#zùŒ|ôËıººT‹OO s+–6îƒ	,ûzπ˛àa>0ûá◊„“\π=&P9`8úDYú¿ôº‘fDê¿›ÿùùÆD4ÄΩvÀ$%Ûœ˙aw/–ï¸˙Éú≥≠y∏˘ç–‡Ñ0‚MgŸipE´3O◊+XÎü„IívB óÜ„t˙gëµÛ¶,ˆ'=È{a2åÆˇ#	¡"ˇ7òˆÅG¿,Ù†Ea"¸˛˙W≤àÈB“ãáC»ì<J«	˝±ò£ΩõgzdÑ¸òå∆oQ·1p¨9wŒË¯ÓX¯π£ﬂ¸ÔˇL¯ "«|ÉíÁBú√ÓÒè«ÒÄ–ŒNË∂ÀÓﬂê˝h¯=yåN<^÷o3˛qÜ¥9.°lg`î%ΩîM~ønœ√Í-∫"ÁHNÓŸ*Üñ€Ã
◊˘\[U>FÁ¬É˝ïå%÷N{Û}‚s◊°Æ $“	¢ì@ÖÃ"t¡j3∏Ì(+_Á¡ÃûÌÄ;õã°ád2¨!Oœ˝≥Pì:g	d˝d≥Ëù∫<P…Yù–≠à=3NoFüæ=nñ8gôTÈç ıÊW¶+7RŒ°‚*=˜ì∞yƒ~Sá‚›h∑Oö˚‰Ë§ı¢.—f[ÂJf*≠÷Ëí{2È˜ˇI•Í¥xhwú†ç3~Ñß≈î¬aJß≤uÉ~w“ø˛òÇÛfó%¬4CêïhµN À;∏ˆCbLjd?d7Ò}∫®å$.˙˜ıG“[úÅZ õI/¶wjFGF∆ŒÁˆñïa¸élg˘\-ZÁNí,˘<ºø”3˜#ÃXﬂÍΩœ>ƒ;æØ0,:@ëº\¯]£Ω∞Dû\xˇ>ot‡ü∆ã˚’Ç~w“jÛ˜ÒÈ¡ıˇ~5·üÉ]¸’>¿"ˆÆ?Ï.º≤ÃG¨ˆ`“ã∆)Â2¥Úﬁ)4∂Åw|≠5”N©_œ|eÑ√∑tD¢qIr’öÍ¯⁄¯‹´›/0÷≠ët†πòj∂ª˚∫Íjù£ é|ÈfØ≤)c÷º¸]Ñ?#êgvï ˆ–»ˆ∂I7ÓxiÒ˘ì	ÉêΩ3À∑ÉﬂáóÙª7__)‘=]˛˙äg+ÜKV´µQ–;4»J}â,Æ,Vßo<∏/“ﬁó
8Mcj2w„≤B§·Á˙…[p≤Y‘&´ØƒP¯°Ix∑A”r%≠ÁJ∞E9À%ãÜ∞bXÿuÇZ*njo·#ë_√z\Ö¯® a»’^3˝CD˘ ÃC’Ì°mµù-)⁄v«∫ìΩHÀı"ı˜"-ËEz≥^–uÊlcŸkéÊy›«ñÖÖ-Àm⁄8˝F…C oÂ∞ˇõûóí-˚~gõ‹œC…±◊âÖXÈ
…¶1Õn<DÚ2	¬¥f◊gk∂‚¡zÛF“Yã¬~Qõgi_Ê.µZs5M…êûì`Ã}◊yª )(7Âò*q|r¯:√]˙U√j]‚hØÜ%[`F9Jël#§áe‡˛ˇd“3˛åœŒ“p,Ú_≤7zÜ≈MvŒŒU‘Ã|
õC{ıï÷;3ËrÀ“ºeP¿ò◊„–‚ºCı˝Ö¶ƒG‡Kn*bj*KÉû+-µàxè8îsY õ„Ö∆ôUÎïÅ)ÇSe˘ﬁ–pÂz‰D±q·◊∏#∏ıØôü˜g ∑ºIÀ¢∑PÁpF∞d/ÓN ¡Í	e˛œ„^–?§«›YfH˜3:ÆÙç-˘Z+ç…_1b⁄gqòëÏ˘1ø£º™ T∑;WΩç£ª}º{˙m⁄¥≥…∞ãÍj´eï+•IK≤Ú%Q√í(ìL∑<˝b{ïÜõ¨4.dπ‰+*'à¶ã]æ\jßæ⁄8¶«e.¯VkÈ®ç+ã«ã’ó+Ï§ƒ>ÏÖg¡§?ﬁe)‰.±Qª"üúVÎ£,œyÙHvÕ∏Ωxÿ9ÿmÓùtöãﬂôï¥aÛªèZ0{†ï¨ﬂ_¥Kd˛≠ûŸPq[oßr◊Q\[D(6äEM+R‹aØ[Eæì»D/Ê-ø´ï§‹\|ªZ[q¥8AG‹ëMoª	4€Ø_¥ûû4O:v1@ù≠Ò1àòhá£è"—¶Á˛	ﬁØ •-)-ÔÖ˝ èüÉñÉ~∫ZØZ5w¬tdTùÈ+àQ¨áÒ¿1]`X7;°ÿ⁄µ“åé“¿	’(é;¶∆Qb4Œxê·Ü≤"_ÇêJ«,XÇPÒ'¸«+Z:%?ò∫∞¬ƒ4∑oiu‚-Ω6ykqq	?ìÎmÀ\ΩÏy∂j∂Ïï«ã‡KaÀ\HÏqäKAYÏ6ß—-Éº˘7ú<5jeè,‚⁄2àëΩ¶Ã˘ñJ3ºêl∑T`Oï)Ÿ“ÊO´⁄ÏD›z|ıC6AŸoué¬æEÏT‡ø
EãBNíæZ˝©ë"˜ïÖ®ù SÎ)æ‘‚Èœãß_8ãß‰–Lí8ëäøÚ
w±Äx.·ø5J«≈°~8ıÈkîŒÈ|ß¯ÌâvKk≈pg1≥¥¥{˜PÃƒF,Ä
˚lÆÄ[ œ_ÔÓ7NéöGØü7eÒãO∂Õ˜P·’Õ¥\B©JW–n?ÄõwŸŒƒÒ9Çc-RymQtm’WV,R©Õz¡î‰À¯^ﬁÄó–ªÛ_x¨gç®ÖF|≠“gK˝Õ◊WY#ßhê‡£ÛıUW∏œ—*‡sÙy#JP9F©b¯ó”ÔÃ’≈fó”+© Y´ô-∂^‹ñ√(´∫EËå¢4|xE&I_‹ˇé∂f ~êÈé9Tƒ’Ó™PxmHÂq!ﬁ‘´µQ<jYÆ–«IpN˘Ã˝$	œ*¸∆y”„X˙:J„{__aßÙ`LtﬁﬁQ)∂ˆıï¨s˙F+ôıˆ8Høö≈è/«!¯rL¿«*Y›KÿZ°ÒÂS
‚ÖJÖ‹KõïÑªcM—ö’T£{∞î£ÅÎÜØAµuˆó‰ÉJ:FÈE<∂‘µ¨Â#æÿ`äƒ´µSh˚1úpœBz¥Îë{D>C}
vÆJ~CVWVTyﬂZ√ïÁ¡¯¢ÜÁÆä®™™¶JKC`=ÿL÷o~#{#H/á]b[<¯$ MÔÇhLŒ√Ò^¸n-9ÈÏWîAì˝†Û_Õo∫‰t‚‚ÛRA2]b‰))…_vKúhÿ-ˆh™,:OΩ>@M"ﬂxœ¬G[§›qY1=Ô©”Ü—UBrRx¥«v7A„*W¯#r»A?b…≈dI_	·ÑÒÄ]fÉJ5”èi≈-ÓáLH£¶X+hªRˆ€ZÜœ®öwﬁQ•;|’Ω'Qø˛@RëE>§l|p∏S;eè3‘ßH≈•Û
›T%œ˘{jâ<ﬁäè¿\8í~p…ıG.ÖómÅlÇ"›dUË±ÂáêÏ–UåKπæŒˇQµ§÷Ô	˙CQÍtªΩ˛HˇIÈ›’ïÁèkj‚ µyŸ¬ê,ôw÷ '§g*¯NÈÃWPƒ_ˇJæzπ8Íù-.ëEJù¸ü˜ãØ≤§ÙΩ™ø[G·§ü¢’ñ7&%á{OH8&àì©‘h·K§÷É£<¸˜}ï§ÒLä†‚ßDöˆôOç.!U ˇpú\ ˆÒCøyúç»⁄M.G„∏FŸs/úú¥ˆ≤!cvaÔ˘a&^∫ﬁ±PæCHÇóÇD€ËÍ†ºG2\mªØhíu‘SFFo+§6…Gå¶Ò7Ü–41ö⁄—…8.·˙v÷»Z≠&_Úf6[jC¨⁄¿ÿïvd/¿
›M¬Ä>Ãs≥xÇ«6<kÓ1ø¬0;¸h/Mµ¡ó
uËŸX˜NkìòÈπôBeX‰‡[ˆYZ–Î©E]¡Ëe¿“èÉ-o÷4p5VFÉ\¡%nL·ò⁄Ω¿ÌΩ™xL◊{»÷]ÜÄÇòì∑·yêÙ¬lì°å~ã.h¯Z‘†Ø]˛m?NòØE†ìmW5"w€L”‡2L‰≤ù“…˝˛•…û≈JÕŒ/lE≥È“ñ£mÙû N—‘¯+‰áÂóõÙz•ò(xv@Õo'‰∏Úü €ò∂¿AHf∫‘≥?9úãò}»Ècπ≥¡r¬ÛA¡ç⁄‘ï∑ØÃ“ù÷îz¯≈$!ΩKœ^Dw≠&^ÑfuQ‘ﬂ+èà¿ù#AzK0Ì±Í8eˆÏ}ÁxÎ}¿u´.VPÏ§ª(¸µÜ†ñ<Ëm^Â02£ï6,UŒgt›ù£œô&”?∑bZE<ﬁÜb»|ﬁÜ"+RyCáÂ„*”r”3Òıá⁄◊Ä,"0◊÷”g{·h•0M◊ˇ—≈ãªtaÚ;≠mq·f∫|‚˙]b±6&…C¯KÈIz˜È∞å¬°ÓWÕ4<k\ÈÄ—ëäŒ@jÎgV$ÎÂl†]Â¿£ ûï“”Ê¬U‡b;¶9òË5õ~ñ∫ìûÌwÈp ïé∏|œ—ãÏE(º˜∂Øï˛äëLUMùzÆ¨ce^7<†ìƒ»RSgP$~'Z’rk‡`Ã∏Ìk˙•flÏ1§EªG`3”yÏﬂx
›æRœ§Sì…	“kO@^ÆßnΩízE;)ÑÕA◊M> lò¶{∏)Òz∆ÅÊ∞öÜÉ≠ØÓ%gGN?lÙ√d|úD¡‹Ãç®¨:÷ú}ª0JBŒíu€bë¥çn≤ZÉx¡§»SXâ<3zQòõí‹”ı˙ÄªS´[j ∑I\˙Œ,Ï¸∆=ÿT„f4ML\⁄ÒÂàjz;PYe]ü∂ØV7VL~ˇ6ËOB∂¯3=á˘Â®3€æ›
ıñ&	gFa¶·>˛5¨¿aß‹≥^ ;ﬂ^ﬂ£~≥{˝±ñ|8ﬁOË◊p∂L„…¯˙?Ü!å¢Ÿ5;QßÄ^s≤)kΩ(lHgTJÎÖ¸∫;I∑h√@ÓZ∆√êﬂ2∑|q[»ï:≥”ªsœ¡Ÿ Øìo»ZçÏ„ÎèÃÜ¸3¡ÊØ™FÛ~uC’@uJ=f<P˘≈ˆ)ñQõ:ﬂJÛ¨5‡Z!(◊¨ÕÖ#Ìå∂»,ÀG1WKàû-5oó≥…›-à[&˝ú}.8VÃ“lÿˆ[«≠ø?i.Ï»?ﬁcÔ,ú.Ë«ÙœÎw˘Ø˜Ì◊¢≥–_doëˇ.]»^´≥∞CˇC*-HbF≈Œ.ì…;Q˙óIòVKó‘i>mC_ƒ_≥ı‰∞”|—lC\éËL€Úõ•{“⁄}÷|}xptLõÇ?∞$¯]∫å∆	vˇÒ}D/.Hßÿ`±0w¸È1/ld7v√dx˝Òs1∞‘ôAoﬁ≈!l∂•{	˝ßÊ[0;_≤ﬂ<"ò†°ÙÚ8zﬁZÿ°ˇ)˝¡¡…ÛÊÔ:ç6]SÚœ“ˇ˛‡dØ’XÿaˇŒPg£}‘ÇñäøJ˙¯‡dπÒˇ–§¨Q˛9∞nr‘Æ4èë#,Â'|îP⁄JÎàªƒ÷ﬂÊi¬…,ÈÜ€"O> CZ ÿi4ﬁ`ª–r∞√ÿL4«ì⁄Y4ÏUbå$∏á–2^∏≤ûzåJ§Ø-ﬁıÇÍ˝}ˇU}/∑àµÏÆU–‘j˙‘€_S¥ÆæÊvñóEé'ßõ,/˚x¿ïN"‡âÑ§„Le√´e‡~t∆¢ﬁTP9ˇÈÌÉg}∑πØYv∆õUπ˘“:=œmÄ	Üy∑~C:äy˝ˆœx?59HÙ˚∂ óæ$Ocb≥?ÓÀy3ÒH:ÑÍFÌx8€m¸Ÿ∞≥È˜äE˜üe™ÎÊZΩª§T≈!Áf‘™˘œJ±†œS«ÏŸQÛO¿÷Éπﬂß¸¸€GH î50”eæKø|ˆŒ{~óÎßÏQ[r√√.˜‡wjÈxWˇSu≥∞L*≈ˇ.}D»Ô≠#TL‡ˆıˆ´¸IÙÒ—¡~‘Q¯◊ıôAıº—˛{z|=^ÿ›\ıS[èá Oπ°ÅwVÒÜf˘ÜﬁlŸ:¢kJln?õE{;[ïÜıß§Q[yè^L¢¡ıåì–Ë≤KÈ5IE&Òªt˚jÕ$ ≈ÑJAë	U≈d-Ró‰Q™¬5õ9UôÙr8æ∏˛8é˛2aI@¬˜—9¿æ•öﬂ_≠ˆ3ÆÇ ˝¿
òŸ–*}p‘‡≈.§9çﬂ,	ècÕ<nÊäÚ€˝E”Ã9åz€J0Åä5œpS8 !+_‹ÑÄµ(CI¿º:	€hgbº,5úx¬LCê¡≤Á	2&Éd\Îb<Ë”n9o&ÜfTl©vCoò≈‡Æênò(÷A–á›-)år4æ˛[˜yù#Ç®òÛπ©c7Y\9bz∏íløNûI≥íuŸç"s∞Ùn•˝(°çTÁp]!z¡x Ë2©@‰C<aëÀ‰y‚Cû?6Aı¯hwØîh÷oæ!_)Å ∂'X˛b˙À⁄úÊînˆå‡]…ü∏ﬁ›t`˚ïˆ≠•≥2Ç#É∏CÖè!$≈±‡≥‹œw&√í,aï◊´ª∫-Ï\)æÄT,Ÿ˚üae˙¡â}â∫º–ßå≥«.‘ı]4Ï≈ÔjÒ(V‘È≈◊ß˝`¯˝bA¶Ù;@ˇ\Nwñ˘[‹ëŒÄ*R∂ºx≤û‘5ªÒbO¬ƒ1vnRWB≥i˛AIxÀ€À8ÔxAáv'¿a~4ﬁ^¿`%åU¬P%˚≈ñ-aØÇöT„¸N’^Æºj–#Ê•”Wxº´˘ñer	fpNLO—ƒÉÑ.+¸ã
8¥≥øﬂãª
£¿ﬂú7Ø%+Ü¡∞7/¯ÏÉåS3¥__„Øòπ˘*áä„´ô©6rÄÌæHÌW‡,ÎBÉ|àb¬nD7ó∞‹ﬁíÌ.J'›b∂¥Œ`–ﬂîTÆÏ–ƒ{§¢Ü%ñÕ™©‘´SkK*µ Øtÿâ†SfDÂâ∞Ï˛aÓ^⁄î»g∑ro*»¿õ√∑q«~	&ÇO®l√¬À©êöìKí9)Î0˝ı¨;Ñ——,&;](æÙ¯T˙å_DΩ_‰5◊÷L¸xqzÄì3ÚG,Wå¸ıg.˙±™7IPEú2g}È¯≤OŸÊ›ﬁz„ƒH0áÛçãØY‹;¿n∂ûbnÉI∂·æ(ÊhL¨ƒµü!h)ˆ¯Åœ∞‰ìÚ$á¸éR1¶ÿÄqMu%Æ…åÊpEjËááî>øW@c8Ï$Éø	¢Ù¯•óaéﬂ„sﬂ=>πãÁmËAt%ê1Â(zè4|"àù“≈≥º∫jÕd9}π±œäŸä)∑é∆êÄ ~‘ë#è\˛>ñ‰íÚ˘r™ÎÎj3ÀﬂCz8
2Q„í"cg:äÜyÁ∫¸#!Wp˘y∏Â¡A7ﬂ≤]úcøóªå óµóA£0ç¸Sπ«¢”Ñ⁄ ÔËbu ÙJ±Âswf]¸VÿÉ¿_ 2ãTTpæóAd¯Q¯aåÚßa¥ÿ“Ãˆª.£É`¯ó	$˙Y‹©(ètÙ'8 Óì©≈O≠\ÕïñÖˇ⁄≈ ÙóR˛÷»aà5(£øjXE¸ ÂT≈1øî6„≠≤Ãî(›g!—≥å5;Œ“%J-ßƒ,WD≤ø|µSy˘J- ,õÏcxYˇ∞É°‹«îŸ>éüq§vY-ø⁄Òbaı,G{¯b≤‡-ÿcÙ™ÉEÙï¶^ƒÔ@˝»ZÀ‰#j©ÄìÙ£¶¸È oGò›/ÏKÿJhÑq”Y™Å©©"uiôNRÑÖbCºõ›´(ÕàR∏”Ë"¿x˙Í´ä˙-»Î ÔZ˜9¥VcÔy´˝˙ŸQµµè8àAç.ÿI–Ô»OéNõù◊¯a˘è
^Oú•W’± zÖ2»]∫ﬂÄñ”!£$+Ñ„Y—Ö$√ºAED`{9ãÜaèl)Ô®•–Eï ôPâΩ"ÀœÜ‰Û
|ñ›«ÖQÒ,•†ÏWa∫§rºWl†Ë∏4œŒ J1pdÇV,îFFÛÕ©¨J<yUµpôˆ(•#ºFÕDª{≥˚¿¨Åœƒ’^†∆éíAÂÕı•k|˘m<IÈ¯ˇM ¸è˛Ë«=Sπ(â˙Æájƒ’Ò∏≈ÚËçÇ`£¢≈(P=—râÊ°ñ§A±ò#„ÉÍÅu®Ä–*¿Å=œ¿Í†mÉ €ÇØ4{]Ü§#ês⁄ÂöªÒ`4°D>àËáT∫¡ÍÈØTznæèXΩÁ¡»M€UÙ©Ì°G-GïÀ†0•O∏ÜÇâa$∆%˜∑ÅVŒ%˜v¡aÖ©Mx.^®òÕ]Ú.e˛á∫éÂfrå∞ø@<"≈@ÛdsÊ¶M˛ùöìP‚†˙°ÑÔ”¿W¸qU"€I!oã⁄lfÔ9¶+AGÎÎ©/äRÕWTN;hWzUGï¸Ç–u√®_©ÄIc\eä•ÄΩZªèˇÄvÈ;ï–ò‡B˘¶:HüŒ“ØÕËˇ  ˇˇ 2~˘◊xúÏΩÀr#Gñ(∏◊W∏ÿ*1†KÄo*…$ôÜ$ë*tÒë"H›ÆŒ°)É@ê	@†"˘
fΩºŸwŸmvÕ∆Ó¢7cV9ãYçY/zVMõ©ò_òs¸ÓÓ$Sï“™î<¬ﬂÁÂ«œ#‚†wu'√`î&‰ÄÙƒ˜∆m8HÉÿÉrpH¶ü¯Ñ∑ƒcÂgQ<»Ád˘Ú¸™≥\„o‰ﬂ9¿w⁄ùÛÔ∑∂◊÷÷ó…ó_íœ°—∆üû¯7¡†é∫ÉI/HºeˆN≠F‚ ùƒ#rÎí‡qYÀÎ[Â-≥wÊmy∑º·]gª3cÕ:©üN“íE„/—4øøh}◊Ó¥.î7	ÈF£$%ar˛*à{ìÄmZ#QÍµŒæˇÆ˝ÕUÎÍÇé˜¸4xG›˛E*L¬h‰~∞O“®Áø},;ƒ¡}.˚≥Ø‡åK%VR∆ÖìV'ËhEY7˛<ç'ÙÒ¨ˆ¯3¯≥∫J:QúÚ∂Ç^∞{‰¥yˆÌUÛÏ∆I∫B“~0"ÁO;Á'≠Àˇ	KC◊¥}~ñï≈˙L¨-ÛÖ?˙qè\›(ÓÌ'iéÓV»h2º	‚CXt6’e—ÈÚY_aE¢K(⁄‡EJ∑P∫ôïä}⁄#[X8£ì‰£ÄyÍ»˘¢—hàâÀÚÎæËy˛
π©e® ⁄àaM®ôÕËÖœ∑‰ö¸˘œdw˜±ÒˆS˝Ì€€∏∑¨e‹VZKÓ'+Ø≥R:—:Bé≈∑¿4æºü˙˙F}s}˘±QuSµÌÆ1à∫˛ 8äÜc?<⁄VM'>Ô`‘Ä˘‘Ô›!N!Ó± Ì$ ≠Ì—$∆]π“ø«Ø,làgE´ö:ß9êóıÇÎ<öY…>Y„´ãª°`ß@Aæûƒ»˝dÏèHw‡'…ô?ñ∆oÍçm2~[_'q4Å5Ë’o±ì4xì÷ﬂ$‰6•ıõh–#7wuøææ∂∆≥üè‡Á‡GÛ?º|smmÈPˆL»˝?ëã˚wîñe„Y≈â∑jÇf“?…Î0ÌˆU
íM¨Î°—pG6ôõÛœ:±?ËeÛ˘ôã'∆‹	êíë˚ÙÂà˘eD‰#ŒËH63¸ëüñÊgDGwˇﬂ.[’'§ë¿è8ßπ‡‘∫WRaú’'óqÅè8≥d D%õ˚πìõ+ﬂîÂıûüÙÉû1O1‚*sÏ∑˛dêÊÊÜ)uÔ“¶Ωﬂ_©ÛÖˆªA˝m}áåoÄfÀ!MWø"ó—ò¸>q"O˝—˛|µ:„œ±ùL˛Q÷Ø˛HÆ€X…8^[˜ƒ ’≠5íÙ˝^Ù∫˛f √ÑU
_$∫y;Ä¬~ÿÎÅ8†,-HvK≤◊$};¶SeΩn¸Óèw¥˚ˆ–øˆ»ÀI<æòﬁ–·∑ﬁtÉ¡ uÉYÌÂäµZ'¸	j-uqKˆWûGIò˚¿◊ÄiÔÕƒÚd[f.∏úÊO 7‰vº°ˇ‘ª—Ä{{Ù{Ω∆Ôaì:ÎÑ¸0I“ˆm˝&H_∞*w˛∏æ£Aêkk783ﬂ£c–˙¬∂ÕZv\Ÿ¥`äƒÿ≠’È7r®Ò‚Ôé∑öœ6øæ^›ÊoæX_øπÊx6Äe'ìÒ8à)Vß1¸©Ø˛:I?•ª“ã£1º84Ê∆Xı&ÉÄ¿—ÅÄ81Í˘qœúóÅdsœˆuVouwÕÄTÁL∑>x¶√û@Îúß\Æáa1	Üûm»¯M20$ÀdèdØŒ*¨À˛* èQ‘_WóâŒl9Ó—ÔõΩ|ä1[∫îƒëõ@ó_∞%¶sﬂ˚~Ì˚çÒõÔ¡Ò›çÔ≠≠–ˇ5m◊ÆÛ–k@˝ò“y±ï8`ÿI:ƒ’M˜÷	pñ%Ÿ>‰∑(¬QP«ŸX6iˇ0ë >òΩÆM˙ıØó»jn˘µÁ`z¯M´s	‹ëü]ù∂Œ.õÌãÇº}˚ÎF…8∑Å¿Ëƒ˛¡Ã2ûß‡2p=ÑysG÷a7∂r;bŸêo¢	Ÿë‰X˝0V $ª} —/…ƒı˚˜ΩIøzÀ˘&øÔ¥å9ç5J»VJ-πô§i4“*E££Aÿ˝Ò`Í)âÏìi´î~tGkÌq˛ïN0∫p(ºÜcD|˜ã˝Ëı≥(zx|6^òÈ®ßù$:õyXΩã˝^kVO£zLn„hP˘Ù—ÓŒ⁄—5y˙
å¬íÈjD
hÆÇöbÁù(⁄G∂∏wáw˝t$I}Xº3b±Ó=‰¯0∏≥`±‡a*õ!]8;Eq}Ö¥0È√±˛«∫¬ÁUnJ˜Ú˘ àòÜ2[Ä2[9î˘ˇ˛üˇNŒ ¸âÑ0JP(ºZ≈0àP¬ÌC~‚Ahöç≈É†r¥ÁT|DÎ(=Æ¶ŸwRN”ƒ 0ı-Ñ‡(	Ï¨¬UÈ@W
ﬂï†{¶èß„ø
zˆÒ"øwÏßæÁ™/wØ6SWΩç`1Ç5˘Ø¬;çxó˛ÕÄnk@i4Y%ôVfËè˛4¡cÕêWsB∂^«˛ÿ¶™®µµ‰ÈÏäåÎÎÄ∂B@∞û	P RÒ⁄Œ’+P/ÿ¨fÂ Ô¬‡µ∑ååõdùÂöã∂L_q°'ïæ1O:%L[G~á(i‚¯&≠ıÂ–ôºí?«6AàÅUhõNŒ¯˜•√áá±èú+ﬂ–m»yÇc¥ŒêË8ºÀvOowˆrÊ&[œ¬Ap	ÌU!]|[©÷àDí_&Äd√ˇHsƒÈe˙£;8±TÄÕ#ﬁT~T;iÄ‘tóˆgµ*‹O˛F‚KèåDÍÒøÚ)2;Õø©˚ì4¢j.–]v~Í±—%È∆—`p„«·õz/ÿŸeÖ,wN€¯Á‹øøhûµ«ŒØé€MV‹<Î¥Ÿ+OœØÍÕ¸«÷≈Ú5Ò¶‡≠5Ü˛ÿK<}’-®C»è¡[`ΩÊâ(èRœ‰È…KjÊÎ*mQTr#ïØut°åÉù„GeTeàBàqˆKr/TGë<N¨(ÊhJ{_gH·÷˛$C≥'OLLA©À<ÿ¬r“ÍêN˚≤’¡É≠±{yxACŸ≤ŸÔ∂¿öP¥N^%Ï€Ü*	∫πò!∫tp:Ï#˙µéËπÆI˛˙OˇJ∂»QÛ‚≤E:óÕÀéÜå˘6Ô‚∞GT,% vÉªΩÏÁVN¶ëÛÑ·íı=EAntd;Ig‹aìùMÑ‚}ª@#Ø+ÔÈQDSÜôRò[·QNäå∂lßqS›√54ÎôÜÒ≥X{°‹D,ƒ‹‚Ìtb◊/Y5*q(∫Í¯⁄y’a^Û»Œé˙A˜«£0Óö¨eXÀ∂E›‡R8Xç©”pŸ^≥ÈáL®X:ú‚uSÚ§åæÔ&¡$&Oûêµôu .eÜπz®πÄAÆ≥ûápõ \e¸¥õmﬁ∏¬
‰
6mÏ©ómeË¨"èOÇh∫nLTΩÃòÏ√„ãÎ”[—Ä≠mçí5§™˛("O‡¸àDuy(Û'ãÚfiÈêÆ¯{:•≈Òœzqï«=˚´ÏŒË ◊ü<ŒIË…0NäN.ò›ÿ·yæwˇ~M‹ø ﬂ63ªìKVb^xøöC5~Èö›À˛*ø`^:<gÜ≈ë%wsùG,u¢I¡ÈÁSD≤dG∞±ÖØYkf[ı¡®≤µGéŒOüü‹øªº:n-Ç,ïx:˛≈„ãT∞£xáÎ˚˜È§∏nZÏKh‚Mvπ¥±fÙ‚ºÜ⁄t·–k‹’üwàÎzŸV¡âEŸµ˛°ERÚÜÆn@∞	»Jmˆ;F}Ω6n°◊+}“Wµ‹∆¿¿ˆUVM‘è*ƒıY_∫	â~∏ÔMb™Õ¶∑2ñÉ<˚Ø
Ÿ';kéö‚úœ¯ŸöÌ0œ>{Âù<⁄.ÈDÎã∫Y÷éÜéWÕ£ø¯s¯òˆ˜»À/¶E£û˝Ó•yØ∆>U1°êV3¡ç”®Ù%åu∂]ì8ÃA©sù¿S™x÷>πºhu»!'ÌŒ•I¬]ö€…ü©≤»çóÚÅ≥ZŸ"¯üqõYÃG‹¨GŒ,ƒôﬁ+7ˆ’Tˆˆ‡ÔZ±öí˜cÂ0à)f6C8u,“yÌπ8ÀÙÖ∏ß$ÏÌ°3†a¸µ˙†÷≥wïÃ ´áF3‹G†¨*3Ê◊´r'Ä≤™ª˘öªÆä◊Tç; ´q˘XïπÏCU∫£Fÿ≥ìónónÇáıPóÏèﬁÊ‘ºÏc({ô©P¡ΩI√áR˘≤èÈ.Åc.°⁄ã»€
ó˚áΩ<;á∞±jÄ≥QÉñ≠ÜM%Ã>µ‹&€ƒhNèô•¯Øè¸∞â=˝)°>äÌxV≠5"Øò∆Ø∏rÊîì’Ωˇ's˝Oiœ“ZÎ:⁄â‚˙“*<´|~ìDÉ˚ø§AqMi°ú’«⁄gπ¬büR⁄óÃM˚x…/Ü¯)ÆZ…o‘Ø…î˙Yärb§PTPCBN¬$Õ≈)⁄πÅ}0!9^^ﬂ`À«âÂ¢˙ámUå$öb€BLè˙~|–yÙ–¯P˙`6ÂKS√€G›Uåﬂ¿S»\˚Ÿß-NÍÖF√˚Gˇr∂§¥‚ﬁ‘7Ï⁄ÌdXêﬁP¶ìµDuêÕIw2íK§!öº∫O¸WAóta∫qòﬁˇ%∂ﬁ…T;¨-∂íƒ¸Ñg¥a‘oCX>4áFÚA≠LjΩÇ_®o)â®ÛxjT;»·˛óm∞q?K9Ωz]kªü≈œ‘,‰	öG∞˛˘ «8˝cqû—gÁ Üîı`7.Êc∏èÏÃÍ€ÇÌú]jâÓQå¡öŒÏÖ–˝cÏtSY≤NŒNñ›ÛM´∆â}ê∫R_»Ñ‡Q;/i∫õ/≤v¥;{h≠Uqí‹πú·2ì:5ºæ˝Å Oe°tœp˜2π|?fÚ\æqŒ›*‰/Mäïë∆¨ªÓ]á9géOe“7É	íbŒG~∆¥∏‚ÑãèKŒHº¯!ãb? *£QeüÀ0≈⁄ﬂÃÒ+ ùrFÍäÏò°äBÎÄ∫E1˙¯P	´ûå&wÖÎHW1Å˚vµøY2ıNc Ä¨\zLm¥g_∆¨QJ¶Œ3⁄O«b>H~ﬂ‰\'-SRÜR41ã$!Ì∑ì~ìq
ˇp@Nuñ®˛&)!Ûﬂ1ãAÄSèÅÖ£9¸øP´Øv98É⁄#{!Ò›‹Cı6˜‡´1‹¢+RûCu÷’ªã≥Z’ª¨Ç◊¸X˘%9ÜWè˝∑¿ÅÉ°éÛ†ªRº8“i.4
q5◊}≥{,ÏŒ]y™–Yk¥ª0X“%ªr-Èì÷∂*¥a>≥Ÿ´¿” }$Øs¢Q§+*8ÑÂVaV≠ﬂ“Õ°N/Eèß˘®∞˙
≥¶ıµ∆vÖÌò (ñÛ´µÎR„m$•7˝ﬂˇçLO˝¥ﬂoè6^õÒì
ú∏‡º·«Ω™€äG.>æ≤˘a#dß:F6g1™òüöÊ‘‚√P ˝áQYù%ı´PXtM“˝@ƒ($W™7ﬁps„r)]Q√ æä+`\ë6˚∫÷◊·éóçhå<Ω√œW»Ú˜ é~4]tÚõõ∫Æ~uäﬁRÌHK÷ù¬∏CÅkøÕ¿ŒçÛ∑Æ»µüñ≈ßîú>˜ÒH1«∫Æ
Ωd˚¯ØU#•æãBT˝æ‡≈;ÎTïfüb© %Ó»ÊGwﬂD¿¶µ1jTÛV∂U,^6?V´ãÏS	V3Å9Ø7á≈Z–ü`ãAm∑iQ8=ÂJ BÍ[ú”0πJÇ∏ŸÜ∑ÖYﬂı¡1 Xà|≤≈Õq%T¥3˝‘H÷eÏ'˝ç≈ÈUg2«·„R™BN^–˘»B*fUnó¥wåÁ⁄O›W\Û“⁄ÿìÒ0:Vãú√VÊU∫à√V˛'ßÀ.7-wÀ&√Ã»
æW0≤r›ıÏ€<u»§#¡V_Ô§™/≈É§ÀΩ◊v€¥êπ∑m?ˇÛﬂπÙÇÒü&a‰†´øëõo˝a[FûYbG7H Ç‘	0ÑÅOÜ~á”d9xﬁ—p%xÖHı—	çC§h\ ”!O2…•™Œ\0|O˛f“PnŸnqùQé¨t∏Zd:3^ìQ=rˆ{noeyË%5rˇo§ãfêø¸»b3ÈÏ¡qõ«„G‡ﬂ(0:ánL%^{è GÈ]Ï–næŒñAv◊˛V•{ZÕ#ÔØˇÛ_à≈û†%2Ü-KzVÌo-‰´˜»çàƒ6±*zMéztTΩ˚ˇ†ZzxàZ≈!åR¢ ª
fòò‹øGÅàÀË˛=ÒDÃöâôV≈sã‡ºF°k¬è≈^kä∑≥™ùÁﬁ∆⁄˙£Â§a›><p™U©ù'V›V™∫ç?’™ªñö„On˙âd¥8d?#±În=Øº-ÿœ„hßÿDj!-{i–A’,b∆xM≠•¶cÃ’,∏Ißª…UÂ‡Álû´‚˘o∆7ôí‰¶˙µ£Ì
KÀ.∞≤[*ßΩau±AˆmÒt±«»P?∆™:Â\ºÌr<s_åÆ)sé¯ÆŒ”K—ë	x:Ø ﬂùSt´ã‘ue≈íõ¢∂ó¬Øˆﬁ‘\6éŸ(
Œ7†ï¢”Á¸&'R∂ô◊éƒ}núÁ∂¶äÅà≠ﬁá›8—]v≈Ü¨¿˚Ûb˘z•Àá˘c„ÿ>Ú~^`H©bº“Âéç&¡a)Ò∞¯°≤…†‡R©ÕC’9ñiÈ;∫ Y¡†aÈêçí0	±∏ãJV¶° ÎD5†¬◊¸XîŸO±ªı>M∑‡ôß»¨[˝¥¬œ~≥Ktæäuîº)ˇ∏»‡3;Ÿ‹33}eé©ê∆≈ﬁ√ã‚∆ˆ4
ì¬ø9ÒÚ€˜R ;ãI(H*^e|aùnŸD• ©÷Jπã‹®äUÁ∏ä(Ωå0u–˘]Z†,©Ñfwƒ[Æp™™Í√ÂÔcèõ:Ï=MY≈X©˘FO=¢*¢DË˝`ÌsµÀb˚√ºcBI%«É‘ò:È¸¡€(åóÀ2hyˆŸg∑ì”H—ô«aÃtˆ«õ …Ò
`€’-J:›U3`€Ù…z⁄<6?Åì?E W»‹3ñ|Éw_ƒÿM≤ÇÿA{LÆ·‡-°ëP∞Ø‚≈ı°˜‚öÆ Øùi*VÙêvZ+T∞¯3Wyz<]í“Lò–0∑œö∂”Œ~´)±hyEósE°(¥†`&0$8áŸæzËK_o˜Xõzô÷,À$‰ln2FwïÁqt€¿V˘J+“cÈàúç±+§_ó˛ÕJïìóhM-”:k]4Oñq›[gó-4gÖÔ«≠#Í∞∆~=o∑éZtOƒ˚21çKLS∂ ≤ÕÊ?Ê€jl‚yáQ/kÖˇ÷∂z9WË≤ç~¶ñh5G¡kjlÁ’i‘ÓúwË¡Ø¯S‡≠≠êıµöŸ∏b5(õW ¥œû4zaÏÁ-íFÃ\ƒ
—≤o@e†ˆ˚N+7fÇó-#œ §n‡ÛìÊY˚Yª’¢u—jû¥;¸«—…˘ÂÏ(.∞|ê[d?N√n8F˝U∂“Ja…rw&·´ê€÷dU
KÍı·ºEµ©	ΩZ{£ÄçÂYIk "∑á*»‡ÔíZÕ	êÉlÙÏgŸº˝4Ln}:«lﬁJaI}Äö$öƒ› Qâï‘=è£8ùåP,k´Ö%ıü	p˛$[^ŸHÓI≤]*Úf√ê%òä“RF-†ìÿU<ê-ÚﬂÛ–S—bù÷ThH∂Ñ4òÒ;VÈ»GﬂËÓèûóÀ|‘«Ã^7ç;¡#ÂDΩår¡@ÚQLOÊõŸ‹$mb˘œËõH.÷jÿ¯e8™EÍŸkæ˚5F¬f+*æfSÑ˘¥noaÑ⁄l≤){≤jVv≠ßP„Kã©”î&´
Ì
CP©>1hº˜Úã©B†a6œ†ç?~Ï’fıoø`Vù› xû˛ﬁ)ä>ÊøêıY%õµŸKΩ…Ê‡ ƒBÎ¶ÔD'Á&m&6"Ï-ü√Ó>8âlvE5ﬂO∞ìr‘n•ü°ŸßBô>ìzõ{áS‘\9#öπbï"Êf/˜H•fπá9*ï{CR!A_àAM,0)ËÉÒHƒåáöd•IGzZGf∫ÑÇÍZÇhÿ"±»À⁄U$€Ïjoê⁄~AãÒûq(@»ÿÇç1st˙≥ê Ïx7∆Ï}—\uâZ±Nê>”b’Ô¬÷1«§X‰T¸≥*
`U3é˝∑ç0°qn √yBÙí∆ uÜˇ¶ó§˙C>¨lÉ—)?È⁄<á≠
zxd∑Õ Üéq£õ/e˘+Ç÷˙«÷î¿Z∫}»1'N{‘—õ-æ-u8F”≈ü0+±nÄäÊ0QÂ'] °c
k
)à~/¯”Ñ.Àämï4"7"Âgs¬àE?≥UÕìê∏qcñuNøÌ¥¨Ä.… ∫¯é/∫®M,¨Æ1à"∆®7AãÔ?3¡√AàlµŒ¢aæ÷¬4jbCÁB;¬|Æ…€QóxÿÁ[¥÷+Xµ˝ﬂ_ûû¥G„I⁄bfá9Y	DÃÇ4RåÅê‚uyê<iºXªŒrÕ~éÖ‚¢[…zä≈çÙÌò'¢ˆ«„B1Ï¿Í∏w´$MˆÒ>«[˛.òÑÉAìjiÅ.£#aóM¸	°(ëíÁ«œbaàÏøœ‘§∂x©ÿ∆UPı
@.‘ü–dèº§zìÔøò"ıkå¢◊ æºTì¬&) ÈlÌ-4∑/X·UìÔ{ÇûØ~1eœVµˆ†u∫&# )Ï∞÷ô^·“O~DÒï˛x˙∞–j2§§5ÎÖÓJçØtV≥Õd…k=£@Ωea>·%#úÙ£‘–Ë≤1å9T¬®–Füû¨”∏¡]¢¶Ú6à1πÛ*ëœ“(ıtƒ5Úò©’Ú`/zí/IZébÀ"X7˙Ã[nAÁìò§ %˜Ô—≠ê≈ÊËR‘´£K‹·cË?k-
á4ﬁuéÖóÕñ†àCúc%Ë´ÃÅcúuç{—Î6Å$pÛµ"‡’±(æ8ÒîïÀ¶D%YJõˆó(âíêW8#uÁò:”AcöΩû†≠˘3Ö!ÿÒˆ0=∂vÂÂS™0†¯
Q‰V@/lÿW&3∞8MGÁWùe>∆k« ôŒTg8ÍoˆxûpD§`–€C+ÅËñÿèæ+‰ï?ò¿`ÿ4G!'¥èû»ˇ≠¨s•oº†}„ôväK°ó“SåÂzèuáì±.&ØÊòE0å^π'\¥K⁄»ÖYî˜˝
	i≠êq⁄ZÕ—ygr3§Æ…r∞# pî˛É∆»&î≥ÏµûF√Öiˆ˜¸ƒ	d™©ÀeÿÕêb'7∞çﬁ∆
Ÿ1»ª*!“8EƒT∫5‡¸ıXYf	d∆8õqZá~jb…ûF@™¸QMKÆ>ˆﬂ"öôÇøÃS≥'–Ö˚="5≥ºîÛÏÅ–∑ÚgRÇgO3Ω™®´Lb/7SŸØ[ÊÂ√QàºR©åÀ™⁄táŸƒ,bÆú'UJ6Øâ∑ÏÆì(îg˘<TÖ††ŸAñΩ≠®ˇƒr,·Àm“3ótÀ^◊TÇºÜ]ûeÔÁUÄŸjdî“TyãÂ‡SQQÛ'V)óΩ(‘zŒ7A≤Õﬁ§ö;‘¿†›Éïy¡ÏEÎªçM<áQPÒcW|øñ„ ©ZÜZÑıÚ5@~◊Iï59S‰Pµ	EË§º∑w√	±éò†£@ZNòf$$Aæ:ìQ›®˙ôMÄWÛ0Ê4¶nèÕDø¨∑ÇûÉ.3?¨å.c¿¡3√Ê1—IcX∫ˇg Œ˙+¥úHÓˇ#F¸†ód"\èH7H°U∂OBF‘ûê#˙àa¡å≈a3+‡l,’,€–££ÃmÉîFÚ+R}M‘ËÍ \Fww….)Ç$Ÿ:≈å§ö‚Ä@ˇ∂É≥jbÅ$\>†mf'—kïu' ñéRz –+ø–˙ºÊ M∫(yïÕScı÷≈i˚¨EÌ’3ij/{¿/Fíò≥‚êh¢òõ˙ÏÅÄ∫RÚ˙Ãƒù¿~ﬂj∑.»EÎª´9Üˇ∑/x»Ï*È@çhùëfiÔÔ2/’’ú´à¥[›VÕù\s\/Ù5´fAΩ4«4#ı+±x]Ÿ≠sf"6G1›Ê€ù¬‹h⁄4À†˚’—7Ã;:i^uh*kÃC7g6ªÚÒ”ÀÏ∑rÜfå¥çÔﬂ£∞˛	…‹Ñ$oìÙ˛/CJÚ@hÒy`H™P€/U 4{K¯|)Œ0D˙W¨0_	Ú%u|–∆Æ¯Éò∂bÛÕÍ ¬Úkì£ßå≈âE7zâFL‡8òzÅ%ø°‘±√ä5¨2H	¸ªÌØu„)∑øÆpI”Ã≤n£Ó$Ÿã&)ç5äF/2√≈‰ëéX†*∂,K®W_:‘yˆWŸ;Ö;ßÌ•C¯ß“À2}Â“·˘d¸ gñ†REñÍrÈø~≈æXNLÏ
mÕÜa•j2}Ê“·”hRo˛ÙÊ– W‹_e0V=≠v—‚Ñó¡ú›O	Çf≥ƒ£4©0˘f’‘µôÅûp≤+∞‘3∏™ÕV>pK[Î9sï≥l«@P9]U‹ûôÓ“ÌY¡R¢ˆÍéª	tÊ[h˜_(dHÎky6<ô¢5÷ŒBÎÅ/¡jçêN⁄“”Ë≥vàÀ∂YFqpáf¥Öd^Ç]·%ÿpë
Ã#Û≤<∏ RbR˙òN|~ºBÊG®;1q“ü†M3^J	√Ñ≤'$'å›ãøÔaí∞ª3:	¿v
Ê¿¬x∂√0Ωèº 9+›ÙQÛE¨ñiDÄu˜1Uæ¯·*|‘,´b¥zëÛD˝%Äxè¨=∂5¿¨FAr–õ∂√59=RO
–™ÿ\+Èã¯üw±c¸,ô¢™_◊«µjTÍtË	˛ÿ˙
aœà:3›¥ëé:›p=d5o0b‹∆à§À°NTZ§C2{b&ÓëÒ“EŸñ‰Ò⁄kõπÊ{FüÚÿ⁄%˜ç…˙£JgÚ[OZZ"ŸDfπùçkÊp’¥:†Q∑≥ÿÊX¡'›u”Q<\(‹G∫òÈ 4∑∏[?Ù°Á˛±˚ç>*»ùU~∫)râË´’7‹QhzÇBáÕ|¸bßÄ¿˜ÎãiÜTñÏ®Ÿg*`ﬂÌyZ‰iR‚àg”°§¯÷Ü^‰[ LMf¯EXì<!/ˇÛﬂaû≤dˆíÂÇ]`EQdäc‚Jß
Êû9Ø”˛ëº\1/àôáB∑w; ¶¡˛9mjÿ“,£zí¿qÑÜ> z2Écô‹n∆UŒ≠ÛO@B®å?d∆…wœø…'L‚’yb¥RèÆilè–ÍËijò|˘•iÒ√˘1≤◊¬òV,¶¨7µVü©ó#^R´#°”≈HÿÌıU5+ê3pä\$ªÌJ¡ÇÏ˚ŒïÍ«¡ÌÅ´M∑'S,±pÖnè•8,ç"vE–Z¯8ïÆ∆©)#˜(FÆ≤Ú¡©π(‰Ω‚S‡ÁÑ˜(hPàënEú˙a€TøVN™Ï€€p¡t°À†5¸õ0yŸæR≤””ÆÍ~mËî™πœ•°˝`È˛å÷ıñìîÊ#˙;’˚≈-∞ŒÏz«Cis±ÖÊŸãW∑å¿z¸D/˙∑¨—)∏>{ÆïñÒÎÊ\k[‹ºümµÛécûrÙz¬B1Ôë≈˜·Áx'ì’¶É·¶^≈x„XodÙ¸ù<ÌíoπX§{[\	XÏì∆døj◊&«˜Ô∏+úû6/˛h!<_‹íM~æ…Œg€ﬁsiKãÙ^éˇˆ(\ÙIAhäÜÉHÜ‘QŒ(íSI—È∞˘
M+dˆ™c*â¢f°P0Ø(ë8£q±Iÿ≈@.≤À‡Í\Aá—TU»å¨í©Æ)ïK÷m	?Æöô˝ÆP∫õ◊ç8øf F AuÏV*∑ÇπfÎGãf∞.
EQDGø«Q¥Ó•â¨›¢ú%s∂/é\Õ¯qR˘˘6´àñùü]∂ŒÆêö\6€''˜Ôàwt~r“|ﬁi?=i’¨4E%ùi€©eq…ÖƒiÚ‡R°<x¶b◊á‚ìUÓ¶`Sßö[k√≥Ã’GeÈGÏD%ÉKFuz8º°ILqjî
˙<ƒ<=òﬂøß≥K»^ï( ∂À…ñïúï„8†bËY∑`Qgyg B ∏–dZ≈˘‰æôäI!À≤Œ&˘7±tI?“V:Å~·˚˜<õ˘í¸·y˚c‚ü}	?“~ô^Xøç∫∏œÁ√H'õ‘«€+c˘>“&9]–~·ªïôc€ﬁ≤?ºüMÓ„Ìök=?“ˆ9< ·õ«mΩ)?ì3C´36ªè∑{ˆÂ|¯Ω+ä|Fì&fGx4Zq¶ ö™ó˜Ù2 gPr‡«Yö†¢h≥•˚kﬁªÒ®Ä∆}!A! e'u\=¿¡–ôYx∞ÿÃÙ√õÊg?s{•˜q%0‰\ö‚IÍ(®M¸¨¡UtY¯BµHÆ¯qﬁiœì5¡$Ëør+]iÑ6« WK Êƒ¸çºπ”6ßAEÿb$/h;Ì2oBkˇ\®û+≈óÖõ,°c–Õ8CCß$	ÔF˜Ôó3≈¶Ä`— ´7M]e£∑·≠≈Úµ)_¿
Y’™Üet‹ÿ\ºò·_ ®HCç"6ı‰æo6ápXGöJ£/¶†w fãU°Íò-©ó"≈ÊLˆœ¶GjóöARiá≥óe[]ÕS◊:„“dÙ˜˝;Í.“:#Ãw§<¥py8»
x‚ä˙XZπ‡°µIW¥»*˘äT+ΩYA¥H˛ü”Û„Ê	yv~qzu“l_¥»Ÿ˘’w≠ììY%˜Ôé€‘Çy±(∆ªJò≈‚$E@”Ç	/H¢πJT…˜¸¸Ì≈—ÌËb¥-sGÁ?Ò
DjûﬂÊmVÕAîz®∫m¥â„∫ofªıÜ}Î◊_ÏÆΩÍ_õ9ëòM‹Ü†UÏí¡Tå-√T7Äªôbß-õì”÷≠`·Ñx°≠˝Nûi.nÈVhDΩC˙_c◊≈TïDÂn˙bóæÜ˚Á2øîGq7ÔjHIên'Øª"z<‰µ≤í)óÒ’.C‚”ÒÅ4$≈‡˛/)À˙‘£ôcdd0&ΩgÊ◊æêÏlÎà-áïbŸÇF˛¬;ÔØZh–Ztßm‹`*©Î™⁄ÓºÁI¡gYê®ñJÃŒölGU$H£…eÛißîJP¨uì	çlÆ°Â“øVïdãyX≤á∏∞¨Z¶Ù ñ·ÖV oÇ¶ÈiêoÓﬂåÇî„»÷Ckä≥YÕçiç®SM≠TT9ãWõUﬂl(ß›¢ <ºmVs´Aûá˜È‰Ô)X†…ì3_PÍﬂÿè¢n…õû:°û’îõånåç÷∂˝Ú•«xb-€˝ÁÿGìÃﬂ¢d˛F1¥Œá7mE·3ähæá¨≠≈"¶ÇõCúBy⁄pÆ3ºKZ›ì5È»«>uJvSyÑµ5hxmôn!Öã=àC25EMA`í√”Û„ºπ…>“q E¯º±_3ìT¿ÅÀê¶ò±ø;âtÑà¨ÔéÀ}Ÿ4ø±Y(i´~l°ÂEÌ\ËûhBbfŸ‚’óπ»4ÄUvÉÛ±}µøJ€rŸ”‰=`≥èÖÂ!W\'´O¨ X≈#6˚xÏ:ú√U·x+j®4kö\`≥èÛ‘duãÖ3∑X‚}√5ª?©≥≠bOYgµÍ>≥Œ&™xœÙ_Õè÷Ÿ@UèZ•È[k{VdT˛‡H˜ú9√ƒ√–k;ıo7ke»bàA«Í0ä]ªTß4ìk∏8ëÇº<,“º¯+"¶Í(Ïƒ›1sÇ>¨I,µ≤e —Ñ4©ÑOK\”˘‘PﬂjRı3Éuî®NB	;	}0P°3Œáïå¶5/Xe1v+÷oêa·ÚL˘P‹Ω–„Œ…ﬂYÃ‚ˇ%8ºLR¥û}Ω◊öì√	?^4yá_ÁoB∏/ù‹ˇ+|-m‚bí“-é¨™W]ü
óTÜ4/&®°æ·ñπ7Q#◊˝∆%ÁæTH/πggö¨⁄è©~ÒUﬂM@.Ø}L8S≈-e<sÀ\jp˜E/¶ÁEDìj+-ÀÇ%…B£—¯5Ä\•‚ÏÜI|Ñ∆`cèp’åW”»§Sï¥JdÇü[3∞ﬁ yKoMÁÆX}„
ˆÊ«ÅÀI6é^'”¿™íáb >∑¸°Ê&XWûÜ‘x( √0	H0"ˇÔøL^≈¸R"≥2bK§.[Ø_	Œ¸\‡∑— öm∫?bAƒÇ—¡‰	ô…xBæ$¡˛’ˆ‰%§˚¡¿—èw^®¥ÂºX8ÔﬂΩä’™Ì˛˝KG‡≥ÄõQ|Áè¯©pÖå¯u_¬b ç∫AÚÄŒ†õ¢ﬂ´^¿2Wøù¿)<Ωˇ3#èÚºÄ⁄ÜfJYËH&)uL»Â≥ır˘Õ
†f7D∫ó Ã›¸ÄW» 8¯iÑ"‚7 õ»∂ƒÓ8`°?úqÇ9¡å'◊Y ﬁé“˛˝_∆iiÃ-Å,àø‘¨72Õıioø¡⁄\∞∂ó¬Úë1¸é†áÇ IËΩÙóƒaáGy«3(Î^}Í^YÀ•–¨ÀîJ{wßT©&Ç™›|_i4°qÑBF5ª—p8˘ÊÇWò1Ïx˛Ù ⁄Èe¸–˚óeò˜î,\ãÌ]S¡ÖõIÍØ`*Üs.¡)zË#ÍÑ¡‡◊±u:àÎÖÓÛÙÊëf-O”J⁄Ê>O?πrìÍ"÷≈jT˛
oC§ÿÖÑ˘°ëQMÀ1?:j˘ÌD»7A~9‚ £À˝JËgQ¥øèk≈˛t?+|Â“∏Ãd˘LàãA⁄i‘cô¯§÷'Çáî£œä"$˝ !∞zl>ª∫»O∞‹~€∞wKå9‡7úÀMB˚`®¿ÚrSËNóõUÚ¶z≤∞ü√2<+q{*≥±d#ÆºíûŒç=††aY9†`µ`jú˘Û2ò`aÙ¿ÊÄt4ÁfêiÜù€ZZ≠»”◊>ñÿÛFã.˜Fû¶>l?1#uUÒ€T"”†	/Ö¯∏T2
¸  √ir√πZ'A=t∫Q…E|äbˆÍã;ü'.ÌPz⁄9ÀW
~Veº∂yñ{–«∑ïÌZ√Å©nåY 2≈3EAÚw∏ò°~V	VvX—Ö≥M´√ßûÍ—õ◊œsIÎ®ÿ[c—&4æ^ëâOOY[ «jîâ70^Ñ%∑‡‚S~.>\–Àú™Kﬁœâx∂|•∏ß+dô6àπl´
{Ï£â|'!0‡¡˝{.ÌeTlUdi£ˆ#I—]ü¯I{˚®¥∑!Ç⁄>êº«>%‡Sz8NÜπ¿èhLHöñ4häÀçu≤œ<P•4<?lÂÙÄ•ˆ<ŸgQáP7jJ·ÊcÔ1?∞ªKõ¸‡}eq®r∑ˇo•˚[h@ö}îM+Nﬁê}ÊŸ5÷fn€ LM≥œ'∏ˆÑ›ÙSd£\:± lGùMÒ»Ká"dA’ñäåI’∑Jƒåí‹±(X¡úZÏ≠=¬¸++™∞π3Ê«‘_SG˚EO[év˚œ}‘öB# ı#Iôáx{∂1}ÙN-GK;·X≤ò,j¡˚œoo√n∏Ã∆º€ΩÁ«œj˚´˝-g?ÆSÚñí÷†0l3!ó@˜Y∫ﬁ‡'<Ÿé„®{ˇó§%7˛ ˝\∫l†1(ã¡Éve0∏πœø•äëdzûh^˙iu≠Tu•∞t˘¡mZ¨b‰l#2EqH9\ÇKË‹ô≠&ÉQô#§òÎ ñ·¢ÿ·8ûå–8hÈP€ç“q	Òìçï$(°MπU¯aâJîˆäe’%¯ô?I	~
B√∆»Rµ–prœ
Z-fEﬂEa\»àŸ>≥ ≤#ÏdåIûü«—ﬁêœÅO–ºD‚+¢P%ΩÂÚ±kJ"ü/ŸÇöÎÀ¡Bõ!f	“Í≥Ã¿$πŒI*È:⁄ˆ¶õÎÛ7·à
è.
(±~êb›IÕ%É-=Vê"ãÆﬁ<πFL~ıÑ,_Cz¢¢
bûHâÖ®ÿ#Àÿßfƒ^¿Nd,>Ç≤£ÁmXt˜ª›`Ñœè¸˙ou‹ª-ºS·gvh°‰ï.K•;éfÛ^—9/ã>\ Q∂Œ/-Aû,RDöÖ⁄»‰Ø 0∏Ã+‹j‚˘äT	—£È˘ ºÀ"…ÍYB∞,S€∂µ9‰Ÿó[◊[∂|	∞a[>}vÏÀ∞`bi±Œ{XÉÒàeÉª“¸a÷à&f†¨ñ»LLi	»¯Í-?•7Gü«I´z\æÌØ"·SÀåóÃ»wZYÌÒgÄ≠∑ f“√ª”±üÙi(3oJ&	å|∂Gÿ∑=‘áêYç&fπl;ÌÀVgè`,é◊‰ÄºXÓú∂óW»≤Å?XËVÃ‚8‡wía˘˙±lv#”ú¬˜°ΩQö†G∑Wk§QªsﬁIAfªÉ_	‡c‡≠≠êØk4a,´˝"L"cÖ!)ˇÖCÉ†˝y∞œ"Ò¿õ[€kkÎ{ﬁÍtA∆º†–ãßÎ[EOwg‰œTÙ:Ù_sløHâ‚∑bp¸ßetò.zDú-Î3¡~¯àGåO©îÛ±Ê wç‚ŸãÎCÔ≈µ6,d,–”	˚Æ»ÉìHPÀ6Ë≈ÿøΩÀp®≠´óÌï˙:ﬂP|õvqî˝v◊ñ’o'	c‘l©–T*1ô∂o›ø◊,
Uﬂ∫Ú©mˇ^\#Zd±Ÿp+N˝Ò†/º⁄€gõ≤8aŸ€v‰∑ÇÃa”OuÃìWS:ƒm`m8GdqÊWñhJ÷Û2¿€r÷iˆ˚[÷“{á∑ƒ˚[≠Ò§ "`&ü'täO8a‡¯KKX Y˘≥Î∫§≈Ωf˙D≈D|CE‡«jœ|_ØkJ∆Ò¨WD[RhR]MÒì-‰ôâ÷Õöz´ÑÌ)˘æŸ<®U’(∆°ÆÒê°b<Q¯p§ƒµÂw˚¥*Æ£∫A¥pE€àoÕcê7w+lˇ≤VvidW¥A·π≥œ©iY%Ò¯"	£°∞∆‘ìø–lÅv‡È;¥GÜYl7uè≤5od≈∆´|ˇÃWi±ÒÍÆıÕ]Â≈[†ôB#êÄ	4II9ÜéëU=?y;ÍO¡É4~+¡èì(⁄I≤B˙∞¶lÙ+ ˝ä#@ÄÚ_˚aJ‡lá.ùËƒÀ‚¸ın2ƒhrDﬁ2FnÜßbFmE≠wGπ}ù≥Yiòﬁ˜¿V»Ê|’DÕ]m◊¨u-CÎ™<’cÀf<-Z∑'◊óÅµ≤ jÅ˜?	»S›>ÒÇ8ÆiõÇF±∑‘Ç≈ùƒhpsÉS6>Íj-ÖõΩ•Ç≠ÜíV$è¢;√ô# QÎˆ*y*ÇîáÏ`@∆»y≠‰ú∑$:\Ç»ré bﬁj2⁄»ö¨©Ì∞3fMc)¶<¢∆∏t’QÆ}ÂåÜu^krg:Òù5ÚY_[[≥t #/lﬁòùlsöÃµÀ	ëﬁÇ\H:W…åÅÀ>≥π÷
^Äqd§úm©6<æß´´§‰†G£ı8∂RcK†∞‰)ÙC÷A»Ì±Øõíƒ–êk∞z>åñäºîRb©)-P†É∑ûu¸€ }KAﬂÊ£‰À|ª._º|∂ny·.{˛M˛Ò‘HºqÏøM:·®ú¯I⁄Ï2ó |%˝A$Á8d•A÷@S<…ÿ¡m8Äeˆ|ú§ﬂ`”=8†´Å™E_,G}„ÚE´s~rµ\„ÜÖjß¡´`ƒ|ñi¯@—cKÁ∫§ÎË]Í<ÀÛW»≥¨ª°	‡i&Ï>ÇçN«áU˜’g⁄J¿Ÿp±KÁãµk¨árºÜ}?ÈLÿ-—(Â@¡∂ìü@ç¸≥ü©$∏¿·Û&q∑ê@$‡iB∆ÃyˇH~ËíC^˛ÆuqI≈ΩÊÈS8C·∑ãÛ´oZÙ[ÎÏ˚ÊÂeÎÏ~w˘Ÿe±‹2≤ ⁄'ZÇÄ®¥6ﬂ}ƒtò0BÚ! ºkÚ€∂ÊŸ`ù-ΩùµºÌjx√÷0[A·U˙3•´…Â»l˛Qûb“Jæáïê¨‰wEtÕhè$5Õ%5T5Ëâœû·¡z4–ü†û‡¢}Ÿ˛ˆäÌﬂ’≈7∞l{È¥œœñSeG ŒÖxö√#˜µ"˘ÒìSê°¨à¶b]õ†ÅÍv∑‹<:j”éΩä:O…„4˘Øa⁄˜4Ê3süq0•_%êÿ>·∆xíÙ•lôü∫ê8¯<_~1µ5<ì”ÙíÈT`$˝ßVu·pxˇæ˙4î5∞{))á	Æm«~kt¿{rµû¸ëà˚!ókúzúÔÿö´A¨TéFÒmÃ¨çlœ1Ç«»ßUùá®E ÚZ÷dòú˘gû¨Vs7MÅ˚8˚Ià3—Ì ô…√^£Ë5Âz6ÑY%èv@,c\¡≠)@¯mÒlLÍjŒ‚Û`iuFÛ2·ÊÀ‘Lı⁄¬mÏtB=l÷∑Ÿêªﬂã∫Iá: K&u'OPt¿'ûúú|XˇËO™Ú‰2Œœœ“áFÇsDV<¬ﬂË,ƒ˝˚î›`§¨ÊÉº´O⁄úÑº
Qª˜¿sÌÍS_]“À¬Mæbf∞=¶E˝ƒs;ƒ`ú5ê…°π”éÛ¿0>xGz ¬Œ*·(Azü¯ôgè|1-…Ïwh«!˙eøÖì-Uu¢∑GÄ1Ëﬂ#+Déoèl2û"Êc»=JÉ/¸õﬂ5 ≤Z~# ï\/L }ﬁ= °¯eBï≥≠Í‡¬Ñg/ø˜ïD ∂0zTº5á‰—∂ı]zˆ´¯ÓÆı’«V∏SÄÄ8pv]vÔêÒM}}Øòûzœ@≠Òw¥‘(√pTÔ◊ìn8“}ohπ)Ãn˚ıçGŸçœ∫ëw≈—à%4∞a}< Æ]ÉŒÁwºmπõæ ‡†€\![∞Ì,`ò˜WQ<Tf˙å∂tF∫yûyù±ÄõıNanú~}gÎaáˇ±{(YíáÌNÈ,£fjπÎQÜX¬[lu{-è^h˝èÓc.,ì€á…<O–”ÊŸ¸©*´"%Õ´Äˇ.·ä∑ÕW'˜∏ENö‰˘IÛ≤Ö…C‘NZﬁC√ÓëéÁëœãç∆vMãyYâi√≤+≈8@}¬´|$c‚z% [ô"æóﬁm+AÆÖÒãÅ®˜º£√oÅN_õƒÔãÈçèÍ∏÷õ.ÜÒuÉYÌÂäµZ'¸	j-uqKˆWûGÏ‚_cvûŸ{3± n(Õ≤~ ˚	ÄµU´%c⁄áw$âª”@NÙ$∫ã‡»0H1|•($X∫§£Œ.w¬ÆcVs?ÂLNrÜ@˘§}¬ *êi<#.≥@iæÑ¿úÕ¸a9≥á÷?aB≥≥£”ßì3F ]2Ô˜◊sÜOhXBø#∫è3Ô˙©˛À7Û©ı·i∏ÆiV¬|Qs{uŸ|z“j^!xz~qLé€≠#´¥Èˆ◊µŸ∫¨x3Kå°ô“SÎÙi4¬«J°°ÁÆj'Öc .?iå–v	’T2ºÍ≤0ˆƒ‰öœ√AD≈êÛ1HÃΩ
Ω£‚ë6£qéW8—ê9“˝ë÷:Fí$‹÷© )˝ES§Åi§µ\
;õ©ãÀr|É¶v$4“ K2∞ÕjŒä‘%˘ß¿Ã5ß\C7“ËÑÍÒ¯À
ño„˙≥ãeº’2˚cœ«[÷A4∫É¢∑Å√Øúf‚∞CTdœŸÀ‚±ñz–ÜQ∂9mËhd–9ø*ì¬˘Iı*1aTΩﬁÖËÎ<vÇáYT<Ó2PÚo'¿Ê¶i4¨Ø4ÿÜ?º‡o@ÄÊ.1Ü\O£zLncx5õÁ´–W}˜£,g^&Q§Çß'ÁGdùã;óÕÀ´K¿˘Ÿ&GøoÇt–∫ËúﬂÍ°JÌ∫´¨Ü˜’íÌ…ç≥€`Í0NSS¡q≠‹ÊÒ˛LèN.õêÜ”ÛváØe«˙VÏÖπAw˘ìC.A»x˙d¶Ú¢Ñy¿3kÂŒá}Ë·/‰Ö“ˆ@W7◊å˜sÁ9ùrÖ"m5Ì¬ëZH˚∂u1Yú]Ú≤I4iŒîÿ2øI‰∏ÖˇsS¥áävR—u¬m≤k≤∫◊ ı·?S$ ¨+xKÿ®L∆g¢°∆™Åßf[_dq]©4Üµ¿V∑Å¨n-cu˙ÒÀòQÆ3–?Ä÷)pMŒs«¥∂}+íì{lU» …U–'Cƒ=±Ò:b*Aô£É‰Ìò¨’ó©˙LÅœ:ÏäÂNYç˙+,ZlßheéP!}[}úv;Í«ZÅaUÕ‘r7~Ô8=úˇÑ·ñJMŸÌö—,K«ç°&ƒYø? ≤a„OKŒøΩ|˚ÏíÕ⁄æ‡⁄j∆m•V`ÌEOÆ'
WZEÿ∆c€“Ù¢ÙÈ›B´Ú@S/ùõc‡lÇG≥s?€=F^)_¡üÎ6#u«îñYÅµÌÂ≥‰÷‹˙÷m∫V`Ã˝f‡Ëßl!ª]? _o[ó]]W«lE;kãlú c»©ƒ*ìîI$Z∆—Å‰ã©(≥ó?rŸ=-TkÆIü™®2}iïU>»L )/º«TvY™e-ã√À-”óÛ©îbõH√E8	|íÛÃ^ŒúNY
ï±˚-ï
/ñ'xﬁ£ÊT§sˇéøÙÆ.ÔRDô”¡q˛hXe˛äî@€ôƒ±ûÖ≈¢¢”“°9√ØA≥Sì ·M∂?[æ(îï8Ç™.G–uê{Eı~ß/˚c5æ13”3˜&,Ü".; ≥≈eTYóBw—bYR∏ ç√nRTç√˘w›T·ÑYçËgâ.\ Æ(+Ò_Urí©B/ü≠óAjG£;GètxÅ\lk“€ıF=ﬂ=oΩÜ‘ë6µ‰~º¯Ê„ÕˇÓ¶?º’ıá∫eµSÂø M’È(&∂bdo!2äß|cWÑ∏©®®ô—Ïá"ß?€Iõ_	£ 9Wi˙“∂LúûZM6Q‚VNÜ0Í&©#¬rÅd!dã\ÎÓà
ÏJÒq=WéD˛òãí˚˜ØÓﬂs£b¡≈ï dî€*ë3›£XJÖKá∂Ÿ €ìúQµ+∞l—‡d «-[Yß‘†uF<«S¥CsDMvOœ/∂lôÖ"åÜ≤-Ë¿Ê
lAK°¶-öπÏg'Ù‚‰Ë¸ç$⁄ó˜Ô®È€7ÁWœMìâOÌ‚‰5ö{ñﬁöòS˚œ≥É'ùÛìˆÒ˝ª™∑&ëJŸ…[ZûÈ˜&ügFu&∆Ãgıƒ‚gkt•—ó”‹Kˆk1˘“µ÷ˇIWKn◊çå™®	^◊7pC7∂lÁ–,FD∂ÃÍ˘√q∑ê7ò⁄"–èRw#;ªX€∞+lÙÕΩîßÌ´e/Û¨#&ÒnW±.süá=ã≠&ô≠î4!¸mM0˜Ω“&v›-ÏZ`†ÈÒVxMå=êªLƒ◊vS›ÈóVry˝ÊÎ£L˝cp¢⁄¡÷ò9*,¸V%^˛ı-∂Ω€Z{J%òøk=€Çœ≤´˘nw'√€ ¶ˆG@yøbÉ}ﬁÜo[kÆz=?ÈG∑∑IÄ≥”˘äxÎhÒCZEáª⁄„ºd‚º:UQúÆÚ¬hæ≠Ÿ˘}]/∞òo"Ü¥HyçÊ≥‘Ü÷≠õ)â(øüº∫cß˛ÉÈ˙˙∆åÙ4P‡?TÊÖ
¥'ı8Jô˛§(2ÓÀ  ›7”ÌhÈ-˚L∑÷f≤ñ˛.ÿ›Æ-ÒÇˇ o‹ÜÉÔ˝÷Fia$9ﬁùÛ9)z„mŸl/iMƒ)=õt¡´˘Â(m„ñ¯qÏ√¥4$)—±D∞ÉiÜlÂıN¬Q–ı« °ÓE#4À¢ôBwYÄhTè&≥uÎ°W¥+ÍÕ2sùp3≠õ&ã`ñK∂ô6©
I†]≥ﬂ-≠ËQSÃ0…n
uÛJ»!S7œh$HàõïØ»πﬁƒ}«ò†kçmhùÒ*˙Ô%ú¡(˙T00ÃÑzÍøôëqöÃwûcv≥RIEªm¶Áj9LhJN“a˜Ü˙πvé^ÎÖ˜ÈS›Ÿ$zÃYy∏ªm”1o£ªæ=áçÓ<¡ß2¡øL¸›?Í›è8quôª‚ÁØˇÛ_ƒ—Ê˘≈˝?_íÁÁW§yu‹æƒìOÓ ô«9€)◊y¡e≥¬ÃBì©Î`ôn'òÑÊKìØB«.Ìh6È√G€¸“Çi?IÇ9`ñ b√õK•¥…$∆§ lÀµÊ—yìùüü∑œ.;‰8s,˚ƒèÕËÏuá˛ËŒ
ihÂßÁ:,O«≤¢C∂Éµq¢VAtdTÃ?t}¨fXùŸk€mÕ&«Eàà	S∂ı.wä¨Ÿ(Ê"VR›°t]V©·:@Rõ’0Â	Aï&ﬂˇﬂÉ†‘:ﬂD÷
k:Øñ¬ºŒœm1=§˘òJ‰92gä±í∞kÅ˜π["3?ëÓﬂ9*ëôÊH∂QÕb	7Ãn∏á±£i”2ØŸí∞±⁄¸)»u6≠HJ¨[Ìâ°ÏPΩÖ)˝L´{Âhˆ»iÅË:éÂı˝yüËd^#>
Å:¬®Ä¥∏Tˇ”lGÌ·¯ùˆvÌ–‰Y˙æÍRZOFì;áÿKG‰L=‰P%ìø"Ê$ü9”%,@ÆèõË˜É
òMf&˛Is¶KlM\çÀŸ“˝ªÔŒOÆ(∑eé~5Ô&<∫8£fÚ8y'ﬂ 3
ñµOØ©äâÎú*`EÊï‰u√ÕÑ,ûH‡jª<A˜ ‹ßéB…2ã∂˚‰˛ﬂX¶ˆ3≤n‹ˇe»„g(f∏z6Å‹Å£‘x[Ω…ŒåÜ&Å·LÇêŒ©‚≥»1«pª1‹r,õÒﬂñyövh˚<al√s0Ñvò.j	ÿ∆Ôñ§2jcc-G˜Q€@Ω·0êÇ†@Ìå˝¯.°EKç˜»˙ˆ
sºŸ#k+‘á∆OdŒ9{dõÃ,$vˇ»«[TøAU¥©UY⁄$õKyMV≥S‡PkçGV´ô˝hæ	Mq?8ç? o[B≥i<d_;[_o=∫±ΩÇPÜ˛™®¿≥ë‡4Ï˛àŸSP‰ä¶ûÕE|∏Ÿg1Üêt¬‘[Æ/[∆¯°q`|C–›»˚ÆËÌ”(jê?NÇˆ(eMΩXªÆ≠£l˝„≥¨Øêu«H§ÅçWƒ¢§≈iÜFäòΩª:å˜;¥’ôÂ´ÿ¿„è@zÜ>B S@ÜÎYn˜ıΩ∂6uEÉ4[∆ÇR5–ﬁNﬁ]:˚dÓÕTìâ˝[˙YŒﬂn–˜ôÆxó!D·ª P–ÿ]Îq0tºŸÌ≠›ÆΩ·;ﬁkÅmmåﬂ8{}”°d	^[#[„7d˛´Ø√?Ò›çèë>¯ˇÎ5k˜"‡ V$RñfÄ<<⁄∂Aê‹d&(∏©ÄBá∂»ÜÌ=¿I MCÖÅ˛©äÅiºG€øÉRΩ2..Î‰BÆ√:å•_˚2“Â™”?°©Eht‰xi4
ñ2ÚñF]"# \‰ΩúBOôÇ…∏ÿƒ0:)N
@bÀañX•{zMßvœd˜ÎkOw≠›o<T˜ªFÔªzÁõOm<€ôøÛ˝U…Vªj·µE“Ä[†æh}w’BS:êßpt“ºÍ¥»nc≥¶J’4∆ª7⁄ahÙÙÍË=#—àe°c°)¶Z§J:I•˜\“ã¶u«°i5•ŒBAçÑ…9Y4†*˝Ç„T˛]‡r\õ°¸≠D[¯=,î`Ñ%jåá	∂‰*ÈkØ}5Ç‘_@WaR-¶`ò@pT“ø`Ò⁄:,Œ_ê>ì?µ(Î4Âü	ã{{»„ﬂ™aÀY3óo«j3¯SkÜ’√Ü:≠£´ãˆ•àæ¯]˚‚¸Ï¨u*Ç¯}{’<¡ß∂Æb6⁄üò÷	+Só‹‡f©+VåTZΩ,-Ø(r–Ò–™-µ§`–ñ†¯´´3<ëjk≈¬Ca∂{¸GnÔ`1—Ä∂cò$6Hﬁ3≠HﬂπÍ&ﬂ4{;ÇÜÓ¢8Ã:ì%Z_,\#∂ÑπÀˇ¬-„V…ÛI|‰ZÂ˛‡Y£¢¿ﬁfÆ˛1Êéâemˆ≥b]¿œ$Ä•îÕÊîïUlÂy›¯ÌQò 6dâ÷¬UÂ–gwu”lÎõÿ•5%
,-·#{+ßA2Íä…‹dCJY’y…¿êÌ^65•pûıπ‡ˇL)([ù€Í®ÒﬂEkìkCI#,€Q *C]¥@ÚR‡éXÎóßıX_´Ÿ∫†—a≠µnD°µ+/ó–°ßÂa'ó^€‚ÙG8y=å)’0Ω≥W0Ï,&¶J—h¥–å¶—ü:AjÇpÒå“û”f˚Ú¢›a§È¸iÁ¸§≈({%∑.<–"”lY≤2˜ fxë+å)Baeeû“cò4{√pØ}˛πß÷√Ts ÔFDPŸ„”ˆŸ˜øßÛ˘≥ˆíH±€@mê?∏êU:Wœ[ﬂ”ä’+ïº[[◊≤ç 'Âù’$*9BΩL+#WœTºL*·c©‹Ñf&º·¥GˆHˆéÁ5ìCXîm&=HÉË#nHµ15Áå©4ÎûÜ ∏A÷ÆüµgâØ›çÅœwCDµ$ÏMP™#Oû‡ìqFüîg_XFq≤“j1<ﬂŸòÔlÃ∑5Vì±˜≈"„‡≥“|$}åØäáŸ˝ÁP·…FDâñH†Â»˚Y0Y-é∞Ú"0Ü§òÂE-Mû¬&d!',Qâ»G9I»U–ÑRæG¡á‰Ñú"ÅÜò“ã‡DLr≈ä∏ë{&≈Œ·â)òÂ
èœ7¶0n{O mú]É¡ö≈
øTiè’´yáKÑD–\∆&Á`â¡«,‹”+bjRˆ•Ò#b·<bU’d-,•!û5Œ`Ë:Hƒ≤&’<{í‡⁄D‰¡„=¢ü>äp,∂ X‹HäêßÄ¥:$nt≈wVa¥â>ˇ
ò—bûó…ÅMq£Gø¥È!˚6¥æ´¢-˚ı<JŸŸ|`≠ó°_¨íj,	}V≈Öó±†‡/´»⁄DU_Ñ¸µáÏŸ©t9Zï+l¸Ö#o˘-”Àù‹s=	Ñç
¿¥îüŒ%@;ò‘qêå8œƒ,o´îÑ®Ïó}”9Òà©S~Â¶$ò∑bÇb#¨Mòp∑èÍ3Qnß±äO	^	mÄÊ≥_'y@≠à¯«»^x°¬3=Ö=ë°¶GÏˇ¸u8ÍEØ‹oC 1K˜ˇúI˝⁄‹$˜ˇ„˝'¸DaLí…xcbL.¿‘3xY*√¨?Y™È9‘X^(`˚=:ù¸¿òîå@ä$ëõLáf–Ã&`“9@ˇ.:∞• §Ä@LXí∑˛dêzs‡∞OÒSÏË¯≈•Gq≈Ö(#ähbñÉñH±ôöÂiÇ¥?“Sç˝∑4oÔAñè#ƒÇRõ√K3 …û)
˛Ü§îÏÖL«¬üÁ®!{OjM§`¨ëAˆWçàû¨Ñèw´(B¯Îä∑GŒh>?O”z‘»ë;Ωãf:®5!»•“?∑ã⁄I€”ˆYéT!bl:œ≤&èñ…e‰)?=xVivé68)tOO°wl‡™r";Ú(îNl,◊>(Ô‰(Wˆ™‘"X•dãC+;©ãÜ4≈[» ¥µd«(éHr4}ivfìƒbBÔb°UjÑΩÅ[2Mïìk¨˘∆å™6⁄™&s”ß^§¿π°ê‹ˆ_Ya˘qÆëöu 
[π&.hÜ9Ÿ*&ƒÒÒ)Zå°¿áJëZ”†˙¯Ωµv≥Âœ€ÕgRæN‰4∂-aü-ﬁhΩ%Ù¢EÇ¶[π`ÄÚΩ-#v>æ‚çßbö≥ã
„”[K‚Mqm?h›ZMu%∑ˇv+)Ét…•d%˘µÃﬁ\t1m°gÒsz˛«÷Ÿ\ãg¶¢¯∏k§ÑBì´$ ÚÎ§æ≠≠TÂuRZ–VÍY≥˝Ù$eÍ2Âhf9í‚ÄDnîûÏUæ`Ài{ë\—W⁄I-S∞•"˙¨⁄‚√∏5úñ√d∂d7´Ô!FU&E<zÁ_·˘¬d˚∑\ê›√ªH[^î_Â]c=ÿ\Óﬂo∑ÍJ< ˆŒ9U;ø»O”Œ/:˜Ô(à„$©âI%‘KAxƒJ◊◊πõq•D "√ébt†
 gı(0u( Œa-û⁄√–‚JÿΩà≠ﬁÓ6Æûk]7•Q'ö—;S{|h.ÖË~¥49S‘Íâ,Ê_6Áœbë3Œ≤oy;çı∆FçG§ŸíY∏+ Ù†.?wzf\1µEßßMÊE„Ln!ñ4ÁXt—˙¶›πºh—XÌ»sÚ%ivû∑é.;‰[=—GÂ,2‘1Hbí!˙oÍå9à√uó©ú–˘éù∫ì$uQ¯Ä€∏ÃüúåÉn
_GØ¬SD”Ñuì7´ö¯åv∏Ço%8Œ”™¸Ñã˙ô°ˇ1Uﬁÿß©ûYÃÂaà~⁄îã“`‹L“4RcLG£# n?L5Ì¥j˚WéaHÍwÖ,˛7t#w≤X∏ä¨ÆBŒ¸~•É;Ïó“3é~∫ãyw'Q\ßﬁgX’ë“C∫±…ik@Ûs*ñ∫eúa1¬DÓﬂ+ª¡ñﬂÌ[˘¨}B9µ.i>ÄÙ6ãÊÛ6ºõC|)VgÌ≤¨$jb*W(ãGÖﬂ≤Ωé˝q]Xêò3„4ß”∞ ÿÂÈåÙ#ÖÃâætHÔ≠Ò¿ˆ¶ √íN≠r¶ŸÂ§iZHÿGÚq0ıÿççfΩÁç3ªß⁄ê∏’7Q&ìmfŒÉ4ÛÒR\ÿ$llÎ¶í
vJﬂõ€®;Iˆ¢IJ•øQ4
xë¡uCÂú˝j4¶í≠Õﬁ¬.^¢Fz èÊ“ÿ_eÔîTÌú∂aKN€_?ø:m˝˝EÛ¨µtx>? ¡*V˝√˘’qªπt¯áh“˝ ˝5œ:m„˘i”0¨XÒÈ˘UΩ˘èˇÿ∫X:|MÍÕü~
b{UÄD
v~ˇ‚“<à¬n”D¨\QÌˇ≈èˆ	ÒP‰©U≈Æ Ñ…bH{R‰¨⁄åv∏^:l©‚kéù∑+6«œŸKáﬂr1àµ±În¢ ‚çü≈Ï…‚E¨¡∑5
cµñD¨˛¬U`Æ™àÜaS\òf-°@,sUúrAU$ö∂⁄-MÈ5ˇZîúFa1V∑´≠ádˆáTONÖnÔØÔ˛‘Äœµ4RÎ‡v‰îãeXûπº\wÊ_À›x≠∆Ùˆb'L–/€ñí Yz¿Ïï	ñSnSØ9ÁıBØ°:X(π~Tir´<Î£úÍ^S‹£#.ÍU¥r∏j4ˆŸ£9Ñ◊ñò•≥[d:ˆ8Ó√Ô:*ôumõÜ,ﬂòôj∑Ùõœ÷»q+˝`ƒóà-çD”®\4LÁ·‹ë± °ëñ—Ü˙;˙I0/^XéÖáºbµdc[e∑=»ÙD€«s'àÊ¿Ÿ°Un√"√W∂∂^Í>p∫°–<ëïâ'å¶Ç.S‚r0#πùImSjÑìœy@˜
=¨ùÈ ˆ”~‡˜úó-áñ)R⁄b+0ı_âõ2Ó…ÁÈ¯tƒﬂbßªBE◊/…M8äF˚´iøjÃÿ’RÃ4”XT≠≠G7æÄ¶¬lbûÅúf
§S°@zÄ°\‹øºjû—(∞6˜Ô∫˝˚˜˛®ªà∏Ö±Ω:îÊ∂ﬂxÃCÈM‘”íP~ ∏’ﬂ˛EÇ÷Íé∫§4@c≈NG{Órê(É¥ÃâÚâ",à2´«z÷37x(±ƒ›Wò\)Ü§∆ŒÏ∂s_~È|¥//a
f„è}⁄∫f¶¯DöûÉ 6Íyc\˘q#ÏQ.Øøå‘Õ -qb#≈R‚¡"≈–≤äHÚ¶@∂4˛D]⁄“‰§=¬≥Ùp∫’”h\xrN•Ú?wkÓK>0ø0Â„#Ø_Ê±-à5IIx·P≠ú)LÂx£g“FÚwÎö≥%¯|÷xA∆S3¢ØÒà)∏lx¥ ¨†gé ñr Üm(:-Ä-Ú¶-ë£à≈‹æÿÀwS<*ÁAÌYì™–áïÄõﬂ±‰í*YiyZ„r/]n√≤xzÂ“4f∫tXú≈fE…ÚÈôìkúZLŸìí=k≠¬òÿyHË˝{f”iÀn	Z4∂y˜\=HeªNÒÉÅ√(BZ5ë+Kg∆kï$ß02€à-ûZyÔå‹ˇ\.É˝Œ»A9¢yó¶9Û=O»ò”®ò–=ûw;ÚàÁå⁄§~¶•n	î¡õ~	¸Ã}òãÇôÈd†ét g”z/L∫Ñ~ÅüÇ+∫&‘ØY^emÀ∏ä9J*∂≥@éE•ÉÑˆ–ÑYRöÈvu≈Lù`Ù≤:–dgV^ª$íñõ%‡WÕ∞¬˜ÔªÙ÷“Ñ”¿Ãu∞∆T\+c]9µã© `ñà®‹¥õ9
ÅKa{
åî Ç}Ö2ª åœp6~‘|ﬁ$'!'Ì%X_@¬7µÙEt≠Ω z@U›≈å°T,y0f˝ã&‹Ÿ±≈ ›ÍÉ$ﬁh†˝7¢›ô 5◊~‰!“rqEóRqG¯p·â	*˜Ôæ∞=¶¶ﬂ÷Ωÿª"ö~1ïÁPëhM‹	dy÷ã‡‚Lk’¬}bÍ8ªŒH÷'êªeØuF.ZóÕã„⁄r—¡‚ñÆ åT;GZ¥∆ÊGjëô#¨ÓÕÍ≈ÖºQ◊/”&¡:w˙ô‘8£≠G)ŒófØÈäÂ¢$m1¿PÓﬂ¡ÿãﬂ-a‘ï∑¢⁄®ö”6Á?Sƒ¢Ñ7W€A«2«Dµ%%õX∫çÍÌ†~∞KïqÂvôÏqÆΩîªŸŒê≈ÔÔ(¡Ëæ~¢«Ææ´’ˆuQ-#7é'VïπEhÜü•ïQ•j^⁄”ãÑ™óô|I≥ü7OÜ9æ:i∂/Z‰Ï¸Í;º≈\%˜Ôé€48ªÃTÔ2ïx_:ƒÁà¶óï)a~¢ë˜ïõ
zˇ‚wÏ≈—∏~3òƒò9æîP"}ñW+oÛW+E7>ïÆ{¯=;»a~Î◊_ÏÆΩÍ_÷Ÿä=∑¬¯Õ£°eò6I}«}˚R∞.¬‰P[ZãFΩöUÅiXLk:ÔWw €vJåãEﬂ÷À=ßmËıôïCÇgˆ	VÑõjÓè(¡pfÚí0*]%MjBLÌú©L#U\Ù&“∞AïØg&>ò,mã˝•ˆ5V)≈ïËß4˙5ùìÛòÙ–«‰ﬂ,¨Çaç«QúNF®+K»ÔﬂnùÇdeOÚS5®õoú Í
ö_ã¬„©°˜Œƒ^∆©‘[Ì¢kìπXfˇñlËµs
[ﬁﬁ}öﬂ-1∑{qëœ~ÕLTœZj∆®À∫Û˙	˜	»§Yﬂ# ΩjO¥z√jIºH¢»-Yp!5çú´—‡,—πq‚îv}√<¿R#‡ØˆWi÷∂≠&éÏ#yà ;Û∂;ä@-ySGı»ﬁR˛Í~n√GëALú1mdá∏1üQØµ“<¶Ω÷™¯:˙ÆjÊk≠^›ÿóW∑@ä'ˆ,›.sõ¢@ÜÏ¢n>îPBU≥fü_ ^,h¿kmÏCÕx≠çŒoÃÀõ˘ ZaF·:ç'v∞fa¡±S˚È1˛4	c;√¸(8!√¿ÃáY.#®06Ë√J1 ∆`◊ñ@]+‰"¯!H“i-dëõèD“."úÿçÜ}∆ü∫UMomáæL≤ŸÿÀ¨ºVàà@¨›∏ñÀ5Æ§c‚›ÛÏé:ö`‡X .ªñÜ¢ø1∏ãhFÛAªå∑∞SËÜ√ àô?¡	Í(aäD ıC,¢!ª1ç6ûb“˝/–+‡ÓóÓVÄ´.to8Ön7Ë~r„ P˙WBl!ÃñCm	‹jêÀÊRƒπ óG/¨∑»=ÍORf‡9Ém=W…7˛O$çﬁ0à£Û˙Ÿ˘ÜH?10udyvÅÍG1çzèï»êü§)!⁄Ê75 Ê¢0wˇÆ˚	ïVPµ1˙iòA<GwÃ+˛◊rïä›2BáÂM¡5˚Æyr’§zÍˆY˚≤›<iUt◊ÏÌµ*>ŸŒ¶∂JïµïRcZmÚª\—•√ıQÖ“»π'µó^“Ñõ∞◊
R\:ÆË’¿mŒ{˙Öô`2¸[2¡,˛†‚@ºı˙V≠åHúƒ5"#£€ÕKb≤Xπ<†ùAg¨Qù‘ßàVT∏&°¥bCÿãQja'Œ2Ìx;]üÆì:πcî	€Cfr2(—3ÂöŸòn@3œ£$	—¬;ÔñÑx˙îú∑smmŒ7±->‚=ãÛJÁmikv∏-¡…=		0yÒû1H∆ÂÕπO?;g±5?jà èÛbÜå	]Ü<6Ë/)˙çΩNÂæπ?ÇøÛ!Gç”®wˇ ök∆Ò˝ˇ…c∞.p[C:–`LÄyÌZ›1o¶±ÄÔ`A|9ÚSM™y¬YÔ¯˛}˜˛/…j≥€•ß8X˛ Û·ËS©∏Da±GNmQÖæ$‘∫ÒìSUXÎè«XjööÕCÎUåâÑ∆O∏ÉnÂvt€∑Î'¢◊	BJô~B	%=üäBçÒæ†ñ"ä©4p
Ñ3ˇU–iÌn2·ÿÂﬂ≠Ø=Œîq—¨áüF≥◊|r„«Ï˚ï1}¯’tﬁ`Ùo@Ÿﬁ≤?Í¢ö„7ç∆œ)Ã@òÓ—4’@[(PØ·ùSr¡DÇÈw∏π•:5[@≈ì„'/UπŸípïk€Ç;R∆¶ä7"¡º©˜"ıec	à¯%nç9‡√∑1BÍt@CGDæ≥‚wë}ÿã©¬Ïö‰LŒ≥ó[€µôM!7íí%pπ4|B¬°béiMÁD¥S®∫¬Ã˚nnÖ°íIbQÃºﬁ9m◊◊÷∂‡É:!dûîÀ*˜äT+˛õ«™√π∏◊i_µN~Õj5z∂[ì≥°krî‡  ∫ècêÑ@âS‰kÒk–·h´ˆ‡jXΩÖ¥8òºÁ7%é´ôﬂî8Ú…GU‚|4‹‡Y6Q„T¡åﬂ¥8øiqÙg¶≈!∑·à¶P“cÍ`Ù˙d;Zç˛¨v¥Í˛∆¶' PÊSÌ®ôÎ*â‰!<Îòˇs™Rh5	ÚÉ¿ ›4?DF≠˘`@&$¸  ÈZõπ›~
Ä }ÁôMÚ◊÷Bõzv~~Ÿ∫ Mzv&OØ./œœ:Ué )ûïŸ”úÀl\ÀÈ   Ö=∂-√bNCˆ‡óäokÅ˚–fGåñywÊ¸¿m¯“ç&É ∂l´Àª¥lŸÍ-d[6}˙;ˆÈˇlô!*xˇ⁄,Ôè◊AS©O^BÜQOÊ I®7û˙F≠W–uèóX<Ì\koAµ˝U§HjYâÔ¨VV{¸ŸÏ≥œVWQ˝\ÒÉoüû_ù¥ˆ»˘”øGÿ3Ã¥rÑ…Õ:nèBî§OöWùŸil‘ÊÏÛv2b⁄ˆÛõ@àoì#<Y#Œz,®•≥◊Ú%\ìLgèŸ,É}ñ˜–cyﬁïåå/≤(Û+zy≠>œˇÁ Yÿl]Eb6¥'97≠#QJ'¸‚˙–{q≠6°x2ØtHmF…i…+r(ÕØ(y¿Eô{01ôxË·ø,ılË∑ìÉ∆—]$àè»j¸A÷Ôü•K ¯hüﬂfø´˜ß∑ˆúx&q÷˚≠µ∆2azkπ <π©¨Ã~Î{›:˚˛Ë¸ÍÇÌwÛÚ≤’Êõ{v~ˆΩ˙ª˘¥yvå€è€-k…BÄfVﬁD>`’èOÎ†ΩŒi[T=YpﬁÁIüDu8’ì∑+ΩµGiò¬…æDÅjÀπzGûûÑAV3+“Îq∞t€Cj*ˆ¯ôVT“5É
D≤≤Rfíıµ5≥ô´ÜË”Z…äÙ!¸Œ1Üf7•™*c¢∏\ÖËy‹pÄ}¶ñî,=át˚÷’*ã¬í˙Í=o≤bª˝M,6O∞Ã∆ñ≥r…HåÕ2≠ÑÂzy`÷˛ë?`¿œSÇ˘Ç”+„+Ωõ∆ùB…óÚ2ñƒH2ﬁÒ$Àìå1€îóÑ◊n-À…ôq%Úπl"K@)∫á?‚é9¢W«ë“Tœ˜YcwŒ≤]3#≤úÑá≠≤¸à+:{Õ*_≥%Éj›ﬁB5}}¥ F≤˙vR¬º¶¥ä˘2œQÔ˜z4€˚	»L¡¶∑‹ª©wi’Â£-^SƒÓ•ÕÚf‚`RÂ|-·¨≈®ÆU–∑˙rﬂ3lH<jA å°√´$àÂ´GYôWÀeΩGˆ}D≥WÀuôä}1òt∆e–ef€ÿ°ŸÊ–z ÿû0KÑœKû‡d–<	\ õP¸Xå\:©+#‘ü*˛∫VÄá)Âj
\Ω¡óı y∂£∞íÁ*πä
œê¸Å‰YÅ$ˇƒNÂ=£¶§ﬁ^•$£⁄>£ﬁ˘Ì_OQ ﬁêœ–—)úï˙ﬁ˙˙
Ÿ\œw/Ëøó’)Äç˙:O,]£ú )Ù®:^\bÄ
%Ï:YÊè’”vOÇ\ˆV=h"»⁄{D*ã—
ﬁ∑@.îfˆ:&àßN†∆úÙÿ¡X%‰?ú∞å/uÂO⁄n!t≥F≈O7§„{Ø˜ˇ  ˇˇÏ]›RGæœS¥©ƒH[ 0'ãª»Y*`X$gw+qïei@J“jÑÅ®Tµ∑ﬁÎ}Ä‹Ú{©7Ÿ'Ÿ>˝ˇs∫gF?ª¢çzzzŒú9›ÁÙwæ√øµ⁄]™Ø—@w)ÖﬁhŸíﬂ"z+€…1Ö∂&˘{
≤ä).ú`p¢ ;˚s*en«kÓ,ÂPT√a≤ï‘}¢R6‹wË˛ y„∆{Z#Ωπhí€]j4áõJç&ï˛ Åc{…i„Ú|(¨aæ_YLœ¸◊∆UÉæ•tf‰>£u˜%„¨Jßµ¢÷<ˆ˝m±Ìj∏ÑÂ—îﬂ‚61<>æÿq§"ƒjL©ˆrƒóß∆ôápL´Bmo∑T÷BRÕ∑]Ø £"tŒ≤ƒHXU≈mÖ>\Q«µ•‚øŒ¶j#Mo·å_7”∆â7‘∂Àk™ÌíÏS~˜ö¶I=~«È3Zk≈;÷ˆ+–±ßZæ3gú£LÔ]{jVi§t#Âî©vñÅ‚mÔKµ4,ogò.Ô¶‰K†}(Òì|∆$9O_£öl%jk‘⁄Ûáˆ8⁄ÉM}:ÏòmJ9=®6•ù÷6·Q√ÑÇæ=˜¥3Ëññ&ˇ&ÈÍ{‡^H'ˇ î‰=$.t$ïLù§	‘rBÖI≠V%/ñ àıl±Aÿ∫ﬁi)rK◊;;wBg&úî°a:ór≥„∏À¸ÚsnøÍõmyÜ€“–´‡m„˘1´\€*~ÌzøàÏ˝zc≥áÔ>g™lµπæÙº˙ä∞°‘ÊSkú2∫2ÔaJÃ©9Táj◊lC£BGl∆ÑÊ=jπu•Ü£§ïÉ•"±Î†’‹uAÓÆ˘Uÿ∞≠Ê'¨≤âŒ‰É5Z‰’pÍÌ¿Î≥ƒãÌ‹ª(∆Î¬{Ö•Ùa˚RzY5‰ûö›£~∑º˙N°BGÅ≤ÅXÈ#Cæ9€¨Ã–düv⁄l˝ÿÊµnäî8)óæSmiC0Z∞S$0küı,âàCæ@å∂é<¯ΩL>ê“üÛJ¬πŸ;∏U‹"¯∑©⁄Y7Yõ|`*7…ô›æÔ—õ_õçÛÊ%º∞«roéæyµ>·ª+§…W7¸´3Á≤ﬂxçTÈïêu3’ß}6ÜÌ
ìCIuO÷xøeÚ'¢g¢vB∑q—%˛wÁ¬k+§_6Óbmç¸pºØ˜ÃÜP÷òN®ÙíjUîî—Q◊‰b∑w9H›fftº'|_i#dú…Î´1&t≠Z†39°ò}„ÁeÌ¨¿]$Í¶2líÑ≈Û“ù≥û¯≥÷±?Á¯ô<^&´d3ÿ=°sn|îÜÙyıÉ√FXbZªîÏÿBÍ	[Fö⁄÷b@™S/A¢¡E'$p=:ÙÑ”“⁄≤ôaŸ™R¬≤3⁄P˛˘ÃSG˝8øpåG(˙âz{˝ÙóÍŒ^ıD¶∞ßhï◊'ÀxûL!F“À!/¥ïÕ˚›mm≥øΩ+aŸË#·xî£€Ö ª∏øÏ$.ôk/	©˚„c£Ùb5¥>µV±>Ö8Ò ‡o2Ü∂¡†nÌG˚5<°§ü54iÈπ⁄d€,dﬁœ÷⁄èºÎ‰"Ÿ6·7ä©S¸Õ`8‹w˘ﬂø˛C¿5T`%Fb«ÛZS^˛ôæ÷ a¿&ıãAˆ3ÜCë,’)R§“)ôçdsHê¶⁄Ñ≤±U(,Sµç2CµäÛ 0UùkYÇ€xj∞/ü)T=^sãù∆õKœÎ‡-√3Öùœ!µú)ûøPàyjﬁÂ)¯ñß‰Yûí_Yßo—@wÚj ¥ÕER¸9*"xp))ÅU	‰—ÃÖÔxÆ<«3Ú„Ö@k÷ÿÖ’"<Ân»9‘¬◊ ÁhLSZSıq≤Ä©˙x»ZËäUpWÖÚk«Ò9’k^~LÁÂ«˛ºÃ<V“‚\Ö’ƒå‰¶˚HZkN≤g$ñ‘]ﬂ©◊»—è’ì˜´ã,–úT©õ+‰1∫Nä-Ú≠ÁG≈‡ã„πÖìµÎ‡Rix≠?ïcó
/s∫CH‡IGÕÕ–vøﬁπlDå3èd™Ñ9í”ãD^ME;¶˜M,f<5èhvÑ[<ΩhÃ+
Òæˆ}ìV4,ù⁄eÁ}áÏ_4ò}*=<>›$›^rfßïóÅR&ÂgG•Â[∫√ù˝W‰`øV¶èùìΩ⁄¢ΩQ∑¶îÚL#V≤Øì~¸äRP}´Xﬁœ3ª⁄Zõ]Œm·ÀêÉÃW2›7[£suﬂ6lW´\äxo#7ú5V>W)-ì∆)ı‘⁄ì€íœò·˙V^O<vÁT[ˆ≈˝h√*È–ûà1_öv–Ü∫◊ºP˜ù§sQ[§«í≥a‚OÓæó´´i©ï©ù%âôzÊZÄ$2Áí¿¡óm&<8H*æÁöÂ[o©7nÊíﬂHJ{|¯œÀﬁ)∂·øÎ∂&∑ßùã‚Jx,îWUf€¨ŒPúWÿ-ÊÏ>/˙ï™‰ÍËW√´ûf(cóËê¬ÈèàÊÍ@±<F¿E+Gäπ›v“#jZó	è	‚·W®»Áb∫  'Ç¶°ûggÙ%U«pÁ•ZfGë√H$∞¸‘MlÙˆL¨∆ÿπ‰ÆÂ‘–⁄r”ˆæ!,µ|“Œ‡ÅàÏùü·ë=zºPd/vEU^î˙
}-„â’öèlnÆ€BÌÕMπıÇ&VnÑΩF+Ÿé$ÿ3Va3^Ez‰oâ:—X˘Œ–úÇYJπ•Ø®è÷±Õ´Ëã»·( 6ùMj¬%Ü;i[íUOSÁ∆Á∏{	ä|:3ãFßÖ>“‰6âç=Ctq&qa2‚+RSHzçjKI∑Ã”´ﬁ∞t:y√¬ôïÛ"$f/bø"Â=©Å¡Vé|˘¶¿⁄c^-3ß]ÃS¡pÉÑ÷ç·W/H¿$~G≠àZÛ,=◊¯πm!·Ë9^Q	Ev3ŒzP—∫ƒs∏#‰6”-Ëπè~O⁄¨ÃtKÊäk∂{äøT‡~*:[åóH5ÙÒ˙bqhî.ŒsÍ‡D]—’Ô#Àõ”Ò˝G‚∞Ûñí÷√Føó>ïõnL €Y¢«√Vı@{µﬂ¬ñıˆáØôO¡ÆﬁR≥”^¥JMFLK◊™lÂÃ{Dä{õü‡Úî‚™›wV√ë'∆ä1Õ‚Më‡y˚”ó¸oIÑ+ø¢T∏õÎå
˜-ıÕƒmd›wÊ„DÀßÎè_H›Ï<ÚIw√o'ºõ«'GﬂüTk5Ú›Œ	y(∏Z0í—ùÛV	¢Ío\≠~Ω·‡0Øc”≠¸ÕJ§õ;ˇxH)ÍuƒÕm!íT•á¿KTŸö¬àéŸßée©	ﬁ∑Kà"åπÌ°è…9N˙ò—»ˆ1)ç§Á?˛*¬ *Üì=´≈¯ãÃÕIˆKõysNò0.lzâ∏°SóΩmhû]sªu9`ÿf¢øåõM‚≈$Ã+”÷º À6Ù3˚îmÔj&R9Á•k2ÕÂ4Œ8Á≈TÑ/œ’ñµ7o>~7∞ÈÊú>ﬂπÍ¥ÜÌmÚˆKCâﬂíqÏlîö
jwN#"0°hh1ÎÕæ7πe"£ûôôπRìßN~ˇ≈:Ÿ~)–úÖñ[‰R0ø:Us/àÆ»6¬T`1o(»\%?±ö§…Bß1•
¿Ô}˜ŸàXE1‹}zÜ¡oy6ﬁ›uXÈ¥t5T&øì_ jM◊√ù+rﬁM$ä4†pg1-4Ê∫à*Öh«TãÈ"‰xzzÚ©ÈÈõ?–7Ω¿QX¨iÙ•f©Ì9 ÷Iãí/œﬁ‚ôÂ≠˘XE€fëqMfÄM)‰˙†ë⁄ªÜÛsƒb*BÏ∏∂·n2©]_oè¯ØØ˜w Øè˜vÍUÌÌÌﬁ¿»»–∂˝oœ∫wÆ©W◊πHì·Í:˘çŒÜÎo¿ˆ±ÖÎ⁄◊ÓŒr⁄çläØY;¯Ö∏≥aˇ∫€∏^ΩÇMm±`5P‘≥‹˙p∑Jä/Ç€§ˇ©ÓÄ;5ÖîñÖÔ[÷õH◊π«#+?_?˚ﬁ¯Q¢–ÄµÒ6Ω}ﬂ∆4›∆ÙÎo√πÊœﬂm´∞E≠¬bp[Ä-ãûAr-ΩuN* äÇ¡
óÑ‘0®'1^kU‚àM„ 8+/bôxV3ëæ&)q“æmÀ28ûß˘ã·Åñ˚‡˙2˝rRû∆ÑY˝tòÙø]j\‹`?FHÄ∂◊ ò¿¶9‚kRs‡’≤ËbÁUK«z»ÃN‰¬¯˙íB‘[Á/Xy&zXEÇÃg…;)Ù,}Jºˆ"eQ®v>Ü[&Õ±f‚w∏‘Ås≤WÿπO5¢NNt˛´ÀÜù•:?T§!¨⁄CıÊT’‡ŸÜí¢ÿÖÊ»Sùc≈i™DR-·v˜ù¨zB$}–¸4l‘≥tn©ÃÉF⁄p^æ>8 ª'U÷HuoøÓ{MÒGÒtT˘Ü¡ÁÁ1l*èú‹eËﬁ¨~≥Xo·1Ãá˛∆ƒÙ…òÿŸ}ù?Ç≈©ÙªÅÉ÷0¥hhÕˆvCŒ1‚˘)+¬B˝ÓëCí1m†!Á?/[¯NFzπå ÷ic?Q$ÓaÂı±Ù*3πsïÂu˙9ù:qS!OSƒC˘h≥9nyJ#ÿûõ¨Wë√w£œ¯>˚n¸Ó∏©©/Î≠ÕÉ∫£™Lª"[î*„xçVbâî[3™©¯i∫Ú„≠æCªsŒpë\	∂[Y?ÑvÿM~O—Gp7H‹ÜúWz` ñtr˜	ı˝ Õív†∫#	Â¨¬ÒÀ⁄¸î¿w
ˇKÆÑN†Cr|@I·(ñ£√qÎÜŒ–veb!ñ–Ÿ„r†„¿ﬁ€ú°)›üP∑P⁄s‡§¸ÈœÅÚ§AØù/:pzﬁ¥huz∞∫›ñãbú–O•RAÊ`†4DªX±'É˜7ú‡S|9¶ ≈t6[Nv†”¢πŸ™õ˚†÷∆⁄–Å…bj!˙ÆŸ5ãÈª¡Gù´¥ôW}úÆ]W»7ïG+‰Î >Ã˚ÙrÃVmä¿h\O{*Unÿ≥Áf(€fD—Cì&7]Û∆V-ÊÛJ‰©–…‰∂„Ç%ÿ∞qy≤8ìõâ‡∑·u[È_Ôì&iÚ≥ìﬂ…oì€A/#ÙëïnqA˜,›í}(Û!ckˇÎîJ%(§Uä¸~Ω™]z©u©˛rÖºÍuﬂH&MË*™ùßºÏ€ä:hjÈ ÿ¥Û„˜«üçÇ›SUÏEÚ»ô
ÖÜ73∂ÛW5®¶ãÕµfëÜä˜I’>vuY ¶Ø‰%º™ ´öLºò%8ä/πæZ!Ì“ÔwWÙú¯)Ø∫Ó–∫(§√ßa`T¿6Fn˘Õzp¶©n„.ß:Vª≈2âﬂ]ÔCUléG/§e∫ﬁœù’√˛<L˙‹œõ‹™¥ÚÊÏÛŸ|tA%íV]ëÏÛ—Ù‡ßcjÃJmy≠d•òjôeΩ¶P˝£—æiê£
)Ì—ë6ô?îï¨ö‚⁄√—rsŸ,Bı¬œΩ0VÔ~=∫úaÛ"ΩôPzs¡ÈÕä‘ÀõG:G„Á‰√Å†c?|}Pﬂ?>®íΩ*9>ÿyU#{À2˘ômıñ^Ó‘O&j§V?Ÿﬂ≠Û «;'§∂_ØñëÈπá‚Q L|∏¥˜^ìQ,îÿÆ5€ûæ®˝iΩˇ^vDKÂ3 0’^›|‚¬≤TrN52v∑Ÿ÷∏ÿﬂV˚‘Ú~ 1“ª≠‡ƒí^Ë0)∑:0Ø∞e„{Û•[	ÊÙ∏o˙ìˇVùÏ◊Á¿Ht“›v“¸5⁄Ø2X•s—<øl%)Î≠Åd>W\.ıYå¢y
õ»ÅKF≥∏¬À˘·Àì&HÁ]Ô:ñXFe…e¯ÌHâ3û°ú»"?¨“£úØƒ’ ôgÖÍÚV*§Çªx,o2∏=º≤ÄØÓkôk°ˇ>4#†pŸÉâ˛Õı∂¶u…0Ç`==p≤ ıÚ	
ü¨fcuı'í%HDbˆO#∑ø!¸J=≤µ≈®G≤Û±ÉÎ,¯Ñ¿:˛$Ä2àú__’´'GØH_·Ë1∆Wqâ9"ËÛ¿qΩ_ÕdN ˙˚û∏˝‹yMÄLÁÖ1Ô|Åıÿ €3¯_ó¡É9Œ65!¡Á?/õµ&D"±˘÷1˙≤èø†üˇ  ˇˇ ≈cË