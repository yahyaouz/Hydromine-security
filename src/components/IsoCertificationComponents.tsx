import { ISO_OBLIGATIONS } from "../constants/isoObligations";
import { generateHseWeeklyReport } from "../lib/hseAnalytics";
import { CircularGauge } from "./VGPComponents";
import excellenceLogo from "../assets/images/excellence_logo.webp";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from "recharts";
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
  "Huiles usagées et déchets dangereux",
  "Vérification des engins avant poste (Prise en main)",
  "Consignes en cas de perte de visibilité (Fumée/Poussière)",
  "Sécurité du personnel en zone de tir",
  "Gestion des déchets et propreté des galeries",
];

export function CertificationIsoModule({ onNavigate, teslaMode = false }: { onNavigate: (tab: string) => void; teslaMode?: boolean }) {
  const [activeSubTab, setActiveSubTab] = useState<'groupe' | 'chantier' | 'historique' | 'analyse' | 'planning'>('groupe');
  const [selectedMois, setSelectedMois] = useState<string>(() => {
    const now = new Date();
    return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
  });
  const [selectedSiteDetail, setSelectedSiteDetail] = useState<Site>('SMI');
  const [scoresGroupe, setScoresGroupe] = useState<{
    iso45001: IsoScoreResult;
    iso14001: IsoScoreResult;
    iso9001: IsoScoreResult;
  } | null>(null);

  const [scoresSites, setScoresSites] = useState<Partial<Record<Site, {
    iso45001: IsoScoreResult;
    iso14001: IsoScoreResult;
    iso9001: IsoScoreResult;
  }>>>({});

  const [scoresHistory, setScoresHistory] = useState<{
    moisAnnee: string;
    iso45001: number;
    iso14001: number;
    iso9001: number;
    statutGlobal: IsoScoreStatus;
  }[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [histoNbMois, setHistoNbMois] = useState<3 | 6 | 12>(6);
  const [histoSite, setHistoSite] = useState<Site | 'TOUS'>('TOUS');

  const [hseReport, setHseReport] = useState<HseWeeklyReport | null>(null);
  const [reportLoading, setReportLoading] = useState(false);

  const [planningSite, setPlanningSite] = useState<Site | 'TOUS'>('TOUS');
  const [planningEcheances, setPlanningEcheances] = useState<ObligationEcheance[]>([]);
  const [pdfLoading, setPdfLoading] = useState(false);
  const [pdfTargetSite, setPdfTargetSite] = useState<Site | 'TOUS'>('TOUS');
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  async function generateAuditPdf(siteToGenerate?: Site | 'TOUS') {
    const target = siteToGenerate || pdfTargetSite || 'TOUS';
    setPdfLoading(true);
    try {
      let currentScores = target === 'TOUS' ? scoresGroupe : scoresSites[target];
      if (!currentScores) {
        currentScores = await db.calculateAllIsoScores(target, selectedMois);
        if (target === 'TOUS') {
          setScoresGroupe(currentScores);
        } else {
          setScoresSites(prev => ({ ...prev, [target]: currentScores }));
        }
      }

      if (!currentScores) {
        showToast("Calculez d'abord les scores ISO avant de générer le dossier.");
        return;
      }

      let histToUse = scoresHistory;
      if (target !== 'TOUS') {
        try {
          const [h45, h14, h9] = await Promise.all([
            db.getIsoScoreHistory(target, 'ISO_45001', 6),
            db.getIsoScoreHistory(target, 'ISO_14001', 6),
            db.getIsoScoreHistory(target, 'ISO_9001', 6),
          ]);
          const mSet = new Set<string>();
          h45.forEach(h => mSet.add(h.moisAnnee));
          h14.forEach(h => mSet.add(h.moisAnnee));
          h9.forEach(h => mSet.add(h.moisAnnee));
          histToUse = Array.from(mSet).sort().map(m => {
            const s45 = h45.find(x => x.moisAnnee === m)?.pourcentage ?? 0;
            const s14 = h14.find(x => x.moisAnnee === m)?.pourcentage ?? 0;
            const s9 = h9.find(x => x.moisAnnee === m)?.pourcentage ?? 0;
            return {
              moisAnnee: m,
              iso45001: s45,
              iso14001: s14,
              iso9001: s9,
              statutGlobal: getIsoScoreStatus(Math.min(s45, s14, s9))
            };
          });
        } catch (e) {
          console.warn("Impossible de charger l'historique du site, utilisation historique global:", e);
        }
      }

      await generateIsoAuditPdf({
        site: target,
        selectedMois,
        scoresGroupe: currentScores,
        scoresHistory: histToUse
      });
    } catch (error) {
      console.error("Erreur lors de la génération du PDF d'audit ISO:", error);
    } finally {
      setPdfLoading(false);
    }
  }

  const computeObligationEcheances = useCallback((site: Site | 'TOUS'): ObligationEcheance[] => {
    const now = new Date();
    const currentYear = now.getFullYear();
    const currentMonth = `${currentYear}-${String(now.getMonth() + 1).padStart(2, '0')}`;
    const dayOfMonth = now.getDate();
    const lastDayOfMonthDate = new Date(currentYear, now.getMonth() + 1, 0);
    const totalDaysInMonth = lastDayOfMonthDate.getDate();
    const lastDayOfMonthStr = lastDayOfMonthDate.toISOString().split('T')[0];
    const endOfYearStr = `${currentYear}-12-31`;

    const daysRemainingInMonth = Math.ceil((lastDayOfMonthDate.getTime() - now.getTime()) / (1000 * 3600 * 24));

    const allSites: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
    const numSites = site === 'TOUS' ? allSites.length : 1;

    const sensibilisations = db.getSensibilisations();
    const audits = db.getAudits();
    const dialogues = (db as any).getDialogues ? (db as any).getDialogues() : [];
    const statsHeures = db.getStatsHeures();
    const envRecords = db.getEnvMonitoring();
    const planActions = db.getPlanActions();

    const matchesSite = (itemSite?: string, itemChantier?: string) => {
      if (site === 'TOUS') return true;
      const s = itemSite || itemChantier;
      return s === site;
    };

    const inCurrentMonth = (dateStr?: string) => {
      if (!dateStr) return false;
      return dateStr.startsWith(currentMonth);
    };

    const inCurrentYear = (dateStr?: string) => {
      if (!dateStr) return false;
      return dateStr.startsWith(String(currentYear));
    };

    const results: ObligationEcheance[] = [];

    for (const ob of ISO_OBLIGATIONS) {
      let statut: ObligationStatut = 'A_VENIR';
      let dernierRealise: string | null = null;
      let detail = '';
      let prochainEcheance = lastDayOfMonthStr;
      let joursRestants = daysRemainingInMonth;

      if (ob.id === 'sensi-mensuelle') {
        const target = 4 * numSites;
        const count = sensibilisations.filter((s: any) => matchesSite(s.site, s.chantier) && inCurrentMonth(s.date) && s.statut === 'FAIT').length;
        const dates = sensibilisations.filter((s: any) => matchesSite(s.site, s.chantier) && s.statut === 'FAIT').map(s => s.date).sort();
        dernierRealise = dates.length > 0 ? dates[dates.length - 1] : null;

        detail = `${count} sensibilisation(s) réalisée(s) sur ${target} attendue(s) ce mois`;
        if (count >= target) {
          statut = 'REALISE';
        } else if (dayOfMonth >= totalDaysInMonth) {
          statut = 'EN_RETARD';
        } else if (dayOfMonth >= 20 || ((count / target) < 0.5 && dayOfMonth > 15)) {
          statut = 'URGENT';
        } else {
          statut = 'A_VENIR';
        }
      } else if (ob.id === 'audit-mensuel') {
        const target = 2 * numSites;
        const count = audits.filter(a => matchesSite(a.site, a.chantier) && inCurrentMonth(a.date)).length;
        const dates = audits.filter(a => matchesSite(a.site, a.chantier)).map(a => a.date).sort();
        dernierRealise = dates.length > 0 ? dates[dates.length - 1] : null;

        detail = `${count} audit(s) réalisé(s) sur ${target} attendu(s) ce mois`;
        if (count >= target) {
          statut = 'REALISE';
        } else if (dayOfMonth >= totalDaysInMonth) {
          statut = 'EN_RETARD';
        } else if (dayOfMonth >= 20) {
          statut = 'URGENT';
        } else {
          statut = 'A_VENIR';
        }
      } else if (ob.id === 'dialogue-mensuel') {
        const target = 8 * numSites;
        const count = dialogues.filter((d: any) => matchesSite(d.site, d.chantier) && inCurrentMonth(d.date)).length;
        const dates = dialogues.filter((d: any) => matchesSite(d.site, d.chantier)).map((d: any) => d.date).sort();
        dernierRealise = dates.length > 0 ? dates[dates.length - 1] : null;

        detail = `${count} dialogue(s) réalisé(s) sur ${target} attendu(s) ce mois`;
        if (count >= target) {
          statut = 'REALISE';
        } else if (dayOfMonth >= totalDaysInMonth) {
          statut = 'EN_RETARD';
        } else if (dayOfMonth >= 20) {
          statut = 'URGENT';
        } else {
          statut = 'A_VENIR';
        }
      } else if (ob.id === 'kpis-mensuels') {
        const target = numSites;
        const count = statsHeures.filter(h => matchesSite(h.site) && h.periode === currentMonth).length;
        const dates = statsHeures.filter(h => matchesSite(h.site)).map(h => h.periode).sort();
        dernierRealise = dates.length > 0 ? dates[dates.length - 1] : null;

        detail = `${count} site(s) avec KPIs saisis sur ${target} attendu(s) ce mois`;
        if (count >= target) {
          statut = 'REALISE';
        } else if (dayOfMonth >= totalDaysInMonth) {
          statut = 'EN_RETARD';
        } else if (dayOfMonth >= 20) {
          statut = 'URGENT';
        } else {
          statut = 'A_VENIR';
        }
      } else if (ob.id === 'releve-env-mensuel') {
        const target = 4 * numSites;
        const count = envRecords.filter(e => matchesSite(e.site) && inCurrentMonth(e.date)).length;
        const dates = envRecords.filter(e => matchesSite(e.site)).map(e => e.date).sort();
        dernierRealise = dates.length > 0 ? dates[dates.length - 1] : null;

        detail = `${count} relevé(s) environnemental(aux) réalisé(s) sur ${target} attendu(s) ce mois`;
        if (count >= target) {
          statut = 'REALISE';
        } else if (dayOfMonth >= totalDaysInMonth) {
          statut = 'EN_RETARD';
        } else if (dayOfMonth >= 20) {
          statut = 'URGENT';
        } else {
          statut = 'A_VENIR';
        }
      } else if (ob.id === 'capa-suivi') {
        const highCapa = planActions.filter((p: any) => matchesSite(p.site, p.chantier) && (p.priorite === 'HAUTE' || p.priorite === 'CRITIQUE' || p.originType === 'AUDIT' || p.originType === 'INCIDENT'));
        const overdueHighCapa = highCapa.filter((p: any) => p.statut !== 'TERMINE' && (p.dateEcheance || p.delai) && new Date(p.dateEcheance || p.delai) < now);
        const closedHighCapa = highCapa.filter((p: any) => p.statut === 'TERMINE');

        const dates = closedHighCapa.map((p: any) => p.createdAt || p.clotureDate || p.delai).filter(Boolean).sort();
        dernierRealise = dates.length > 0 ? dates[dates.length - 1] : null;

        if (overdueHighCapa.length > 0) {
          statut = 'EN_RETARD';
          detail = `${overdueHighCapa.length} action(s) CAPA priorité Haute en retard de clôture`;
        } else if (highCapa.length > 0 && closedHighCapa.length < highCapa.length) {
          statut = 'URGENT';
          detail = `${highCapa.length - closedHighCapa.length} action(s) CAPA Haute en cours`;
        } else {
          statut = 'REALISE';
          detail = `Toutes les actions CAPA priorité Haute sont clôturées`;
        }
      } else if (ob.id === 'revue-direction') {
        prochainEcheance = endOfYearStr;
        const endOfYearDate = new Date(currentYear, 11, 31);
        joursRestants = Math.ceil((endOfYearDate.getTime() - now.getTime()) / (1000 * 3600 * 24));

        const targetEnd = new Date();
        const targetStart = new Date();
        targetStart.setMonth(targetStart.getMonth() - 12);

        const revues = db.getRevuesDirection(site === 'TOUS' ? undefined : site).filter(r => {
          if (r.statut !== 'REALISEE' && r.statut !== 'CLOTUREE') return false;
          if (!r.dateRevue) return false;
          const d = new Date(r.dateRevue);
          return d >= targetStart && d <= targetEnd;
        });

        const sortedRevues = [...revues].sort((a, b) => new Date(b.dateRevue).getTime() - new Date(a.dateRevue).getTime());
        dernierRealise = sortedRevues.length > 0 ? sortedRevues[0].dateRevue : null;

        if (sortedRevues.length > 0) {
          statut = 'REALISE';
          detail = `Revue de direction réalisée et validée (${dernierRealise})`;
        } else if (now.getMonth() === 11) {
          statut = 'URGENT';
          detail = `Aucune revue de direction enregistrée dans les 12 derniers mois`;
        } else {
          statut = 'A_VENIR';
          detail = `Échéance annuelle à réaliser avant le 31/12/${currentYear}`;
        }
      } else if (ob.id === 'reevaluation-risques') {
        prochainEcheance = endOfYearStr;
        const endOfYearDate = new Date(currentYear, 11, 31);
        joursRestants = Math.ceil((endOfYearDate.getTime() - now.getTime()) / (1000 * 3600 * 24));

        const target = numSites;
        const yearlyRiskAudits = audits.filter(a => matchesSite(a.site, a.chantier) && inCurrentYear(a.date));
        const dates = yearlyRiskAudits.map(a => a.date).sort();
        dernierRealise = dates.length > 0 ? dates[dates.length - 1] : null;

        if (yearlyRiskAudits.length >= target) {
          statut = 'REALISE';
          detail = `Réévaluation des risques effectuée sur tous les sites pour ${currentYear}`;
        } else if (now.getMonth() === 11) {
          statut = 'URGENT';
          detail = `${yearlyRiskAudits.length}/${target} réévaluation(s) effectuée(s) pour ${currentYear}`;
        } else {
          statut = 'A_VENIR';
          detail = `${yearlyRiskAudits.length}/${target} réévaluation(s) effectuée(s) pour ${currentYear}`;
        }
      }

      results.push({
        obligation: ob,
        site,
        statut,
        prochainEcheance,
        dernierRealise,
        joursRestants,
        detail
      });
    }

    const orderMap: Record<ObligationStatut, number> = {
      EN_RETARD: 1,
      URGENT: 2,
      A_VENIR: 3,
      REALISE: 4
    };

    results.sort((a, b) => orderMap[a.statut] - orderMap[b.statut]);

    return results;
  }, []);

  useEffect(() => {
    if (activeSubTab === 'planning') {
      const ech = computeObligationEcheances(planningSite);
      setPlanningEcheances(ech);
    }
  }, [activeSubTab, planningSite, computeObligationEcheances]);

  const loadHseReport = useCallback(async () => {
    setReportLoading(true);
    try {
      const sitesList: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
      const audits = db.getAudits();
      const anomalies = db.getAnomalies();
      const evenements = db.getEvenements();
      const sensibilisations = db.getSensibilisations();
      const plan_actions = db.getPlanActions();
      const dialogues = (db as any).getDialogues ? (db as any).getDialogues() : [];

      let currentIso = scoresGroupe;
      if (!currentIso) {
        currentIso = await db.calculateAllIsoScores('TOUS', selectedMois);
      }

      const report = generateHseWeeklyReport({
        audits,
        anomalies,
        evenements,
        sensibilisations,
        plan_actions,
        dialogues,
        isoScores: currentIso,
        sites: sitesList,
        periodeJours: 30
      });

      setHseReport(report);
    } catch (err) {
      console.error("Erreur lors de la génération du rapport HSE:", err);
    } finally {
      setReportLoading(false);
    }
  }, [scoresGroupe, selectedMois]);

  useEffect(() => {
    if (activeSubTab === 'analyse' && !hseReport) {
      loadHseReport();
    }
  }, [activeSubTab, hseReport, loadHseReport]);

  // Accordion state for Chantier sub-tab
  const [expandedNorms, setExpandedNorms] = useState<Record<string, boolean>>({
    ISO_45001: true,
    ISO_14001: true,
    ISO_9001: true,
  });

  // Fetch ISO scores for current month with progressive rendering
  useEffect(() => {
    let isMounted = true;
    async function loadIsoData() {
      setLoading(true);
      setLoadError(null);
      try {
        // 1. Calculate Group scores first for immediate display
        const grp = await db.calculateAllIsoScores('TOUS', selectedMois);
        if (!isMounted) return;

        setScoresGroupe(grp);
        setLoading(false); // Immediate visual feedback for Vue Groupe

        // 2. Load sites in background for comparison table and Chantier view
        const sites: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
        const siteResults = await Promise.all(
          sites.map(s => db.calculateAllIsoScores(s, selectedMois))
        );

        if (!isMounted) return;

        const sitesMap: Partial<Record<Site, {
          iso45001: IsoScoreResult;
          iso14001: IsoScoreResult;
          iso9001: IsoScoreResult;
        }>> = {};

        sites.forEach((s, idx) => {
          sitesMap[s] = siteResults[idx];
        });

        setScoresSites(sitesMap);
      } catch (err: any) {
        console.error("Erreur lors du calcul des scores ISO:", err);
        if (isMounted) {
          setLoadError(err?.message || "Erreur de calcul des scores ISO");
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    }

    loadIsoData();

    return () => { isMounted = false; };
  }, [selectedMois]);

  // Fetch history when subtab, histoSite, or histoNbMois changes
  useEffect(() => {
    if (activeSubTab !== 'historique') return;

    let isMounted = true;
    async function loadHistory() {
      try {
        const [h45, h14, h9] = await Promise.all([
          db.getIsoScoreHistory(histoSite, 'ISO_45001', histoNbMois),
          db.getIsoScoreHistory(histoSite, 'ISO_14001', histoNbMois),
          db.getIsoScoreHistory(histoSite, 'ISO_9001', histoNbMois),
        ]);

        if (!isMounted) return;

        // Merge by month string
        const monthsSet = new Set<string>();
        h45.forEach(h => monthsSet.add(h.moisAnnee));
        h14.forEach(h => monthsSet.add(h.moisAnnee));
        h9.forEach(h => monthsSet.add(h.moisAnnee));

        const sortedMonths = Array.from(monthsSet).sort();

        const historyList = sortedMonths.map(m => {
          const s45 = h45.find(x => x.moisAnnee === m)?.pourcentage ?? 0;
          const s14 = h14.find(x => x.moisAnnee === m)?.pourcentage ?? 0;
          const s9 = h9.find(x => x.moisAnnee === m)?.pourcentage ?? 0;
          const minScore = Math.min(s45, s14, s9);

          return {
            moisAnnee: m,
            iso45001: s45,
            iso14001: s14,
            iso9001: s9,
            statutGlobal: getIsoScoreStatus(minScore),
          };
        });

        setScoresHistory(historyList);
      } catch (err) {
        console.error("Erreur lors du chargement de l'historique ISO:", err);
      }
    }

    loadHistory();
    return () => { isMounted = false; };
  }, [activeSubTab, histoSite, histoNbMois]);

  // Month navigation helpers
  const changeMonth = (delta: number) => {
    const [y, m] = selectedMois.split("-").map(Number);
    const d = new Date(y, m - 1 + delta, 1);
    const ny = d.getFullYear();
    const nm = String(d.getMonth() + 1).padStart(2, "0");
    setSelectedMois(`${ny}-${nm}`);
  };

  const monthDisplayLabel = (() => {
    try {
      const [y, m] = selectedMois.split("-").map(Number);
      const d = new Date(y, m - 1, 1);
      return d.toLocaleDateString("fr-FR", { month: "long", year: "numeric" }).toUpperCase();
    } catch {
      return selectedMois;
    }
  })();

  // Consolidated Group Score (50% 45001, 30% 14001, 20% 9001)
  const consolidatedScore = scoresGroupe ? Math.round(
    scoresGroupe.iso45001.pourcentage * 0.5 +
    scoresGroupe.iso14001.pourcentage * 0.3 +
    scoresGroupe.iso9001.pourcentage * 0.2
  ) : 0;

  // Clause link navigation mapping
  const getClauseLinkTab = (clauseCode: string): { label: string; tab: string } | null => {
    if (clauseCode.includes('8.4')) return { label: "→ Voir la gestion des fournisseurs (Clause 8.4)", tab: "fournisseurs" };
    if (clauseCode.includes('8.1.3')) return { label: "→ Voir la gestion des changements (Clause 8.1.3)", tab: "changements" };
    if (clauseCode.includes('8.1.2')) return { label: "→ Voir la hiérarchie des mesures CAPA (Clause 8.1.2)", tab: "capa" };
    if (clauseCode.includes('8.1')) return { label: "→ Voir les permis et la maîtrise opérationnelle (Clause 8.1)", tab: "field-hub" };
    if (clauseCode.includes('7.5')) return { label: "→ Voir la gestion documentaire", tab: "documents" };
    if (clauseCode.includes('7.3') || clauseCode.includes('7.2')) return { label: "→ Voir les sensibilisations & culture", tab: "safety-culture" };
    if (clauseCode.includes('7.4')) return { label: "→ Voir les dialogues", tab: "meeting" };
    if (clauseCode.includes('9.2')) return { label: "→ Voir les audits", tab: "audit" };
    if (clauseCode.includes('6.1.2') || clauseCode.includes('6.1')) return { label: "→ Voir le registre des risques", tab: "risks" };
    if (clauseCode.includes('6.2')) return { label: "→ Voir les objectifs & cibles", tab: "objectifs" };
    if (clauseCode.includes('10.2') || clauseCode.includes('8.1')) return { label: "→ Voir le registre terrain", tab: "field-hub" };
    if (clauseCode.includes('9.1')) return { label: "→ Voir les données environnement", tab: "monthly-reports" };
    return null;
  };

  // Extract points forts (>=85) and axes d'amélioration (<70)
  const allGroupClauses = scoresGroupe ? [
    ...scoresGroupe.iso45001.byClause,
    ...scoresGroupe.iso14001.byClause,
    ...scoresGroupe.iso9001.byClause,
  ] : [];

  const pointsForts = allGroupClauses
    .filter(c => c.pourcentage >= 85)
    .sort((a, b) => b.pourcentage - a.pourcentage)
    .slice(0, 4);

  const axesAmelioration = allGroupClauses
    .filter(c => c.pourcentage < 70)
    .sort((a, b) => a.pourcentage - b.pourcentage)
    .slice(0, 4);

  // Recommendations for Chantier
  const selectedSiteScores = scoresSites[selectedSiteDetail];
  const siteRecommendations: string[] = [];

  if (selectedSiteScores) {
    const c45 = selectedSiteScores.iso45001.byClause;
    const c14 = selectedSiteScores.iso14001.byClause;

    const findClauseScore = (list: IsoClauseScore[], code: string) =>
      list.find(c => c.clauseId === code || c.clause === code)?.pourcentage ?? 100;

    if (findClauseScore(c45, '45001-7.2') < 70) {
      siteRecommendations.push("Renouveler les habilitations expirées, planifier les formations de compétence et évaluer leur efficacité");
    }
    if (findClauseScore(c45, '45001-7.3') < 70) {
      siteRecommendations.push("Intensifier les sensibilisations HSE (objectif interne : 4 par mois) et couvrir les 6 sujets de l'article 7.3");
    }
    if (findClauseScore(c45, '45001-9.2') < 70) {
      siteRecommendations.push("Planifier les audits terrain manquants avant fin de mois");
    }
    if (findClauseScore(c45, '45001-10.2') < 70) {
      siteRecommendations.push("Associer un plan d'action à chaque anomalie signalée");
    }
    if (findClauseScore(c14, '14001-9.1') < 70) {
      siteRecommendations.push("Renseigner les relevés environnementaux hebdomadaires");
    }
  }

  const SITES_LIST: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

  return (
    <div className="space-y-8 pb-12 relative">
      {toastMsg && (
        <div className="fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl border border-amber-500/40 bg-slate-900/95 text-white text-xs font-bold backdrop-blur-md">
          <span>{toastMsg}</span>
          <button onClick={() => setToastMsg(null)} className="ml-2 text-xs opacity-75 hover:opacity-100">✕</button>
        </div>
      )}
      {/* Header & Subtabs */}
      <div 
        className="p-6 rounded-[2.5rem] border border-amber-500/40 shadow-xl flex flex-col md:flex-row justify-between items-center gap-6 relative overflow-hidden text-white"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div>
          <div className="flex items-center gap-3.5 relative z-10">
            <div className="p-3 bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] rounded-2xl backdrop-blur-md shadow-sm">
              <Award className="w-6 h-6 font-bold" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-wider uppercase text-white [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
                MOTEUR DE CERTIFICATION <span className="text-[#D4AF37]">ISO</span>
              </h2>
              <p className="text-[11px] font-bold uppercase tracking-widest mt-0.5 text-amber-200/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
                Auditabilité Continue • ISO 45001 • ISO 14001 • ISO 9001
              </p>
            </div>
          </div>
        </div>

        {/* Navigation Sub-Tabs */}
        <div className={`flex p-1.5 rounded-2xl border w-full md:w-auto ${
          teslaMode ? "bg-slate-900/80 border-slate-700/60" : "bg-gray-100 border-gray-200"
        }`}>
          <button
            onClick={() => setActiveSubTab('groupe')}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
              activeSubTab === 'groupe'
                ? "bg-gradient-to-r from-[#B8960C] to-[#D4AF37] text-slate-950 shadow-lg shadow-[#D4AF37]/20 font-black"
                : teslaMode ? "text-slate-400 hover:text-white" : "text-gray-600 hover:text-slate-900"
            }`}
          >
            VUE GROUPE
          </button>
          <button
            onClick={() => setActiveSubTab('chantier')}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
              activeSubTab === 'chantier'
                ? "bg-gradient-to-r from-[#B8960C] to-[#D4AF37] text-slate-950 shadow-lg shadow-[#D4AF37]/20 font-black"
                : teslaMode ? "text-slate-400 hover:text-white" : "text-gray-600 hover:text-slate-900"
            }`}
          >
            PAR CHANTIER
          </button>
          <button
            onClick={() => setActiveSubTab('historique')}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer ${
              activeSubTab === 'historique'
                ? "bg-gradient-to-r from-[#B8960C] to-[#D4AF37] text-slate-950 shadow-lg shadow-[#D4AF37]/20 font-black"
                : teslaMode ? "text-slate-400 hover:text-white" : "text-gray-600 hover:text-slate-900"
            }`}
          >
            HISTORIQUE
          </button>
          <button
            onClick={() => setActiveSubTab('analyse')}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeSubTab === 'analyse'
                ? "bg-gradient-to-r from-[#B8960C] to-[#D4AF37] text-slate-950 shadow-lg shadow-[#D4AF37]/20 font-black"
                : teslaMode ? "text-slate-400 hover:text-white" : "text-gray-600 hover:text-slate-900"
            }`}
          >
            <Activity className="w-4 h-4" />
            ANALYSE HSE
          </button>
          <button
            onClick={() => setActiveSubTab('planning')}
            className={`flex-1 md:flex-none px-6 py-3 rounded-xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-2 ${
              activeSubTab === 'planning'
                ? "bg-gradient-to-r from-[#B8960C] to-[#D4AF37] text-slate-950 shadow-lg shadow-[#D4AF37]/20 font-black"
                : teslaMode ? "text-slate-400 hover:text-white" : "text-gray-600 hover:text-slate-900"
            }`}
          >
            <Calendar className="w-4 h-4" />
            PLANNING
          </button>
        </div>
      </div>

      {/* SOUS-ONGLET 1: VUE GROUPE */}
      {activeSubTab === 'groupe' && (
        <div className="space-y-8">
          {/* SECTION A — Sélecteur de mois */}
          <div className={`p-4 rounded-3xl border flex items-center justify-between ${
            teslaMode ? "bg-slate-800/40 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
          }`}>
            <div className="flex items-center gap-3">
              <button
                onClick={() => changeMonth(-1)}
                className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                  teslaMode ? "bg-slate-700/50 text-slate-200 hover:bg-slate-600" : "bg-gray-100 text-slate-700 hover:bg-gray-200"
                }`}
                title="Mois précédent"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <div className="text-center px-4">
                <span className="text-[10px] font-black uppercase text-[#D4AF37] tracking-widest block">
                  PERIODE D'AUDIT
                </span>
                <span className={`text-lg font-black tracking-wider ${teslaMode ? "text-white" : "text-slate-900"}`}>
                  {monthDisplayLabel}
                </span>
              </div>
              <button
                onClick={() => changeMonth(1)}
                className={`p-2.5 rounded-xl transition-all cursor-pointer ${
                  teslaMode ? "bg-slate-700/50 text-slate-200 hover:bg-slate-600" : "bg-gray-100 text-slate-700 hover:bg-gray-200"
                }`}
                title="Mois suivant"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>

            <button
              onClick={() => {
                const now = new Date();
                setSelectedMois(`${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`);
              }}
              className={`text-[9px] font-black uppercase tracking-widest px-4 py-2 rounded-xl border transition-all cursor-pointer ${
                teslaMode
                  ? "bg-slate-700/40 hover:bg-slate-700 text-slate-300 border-slate-600/40"
                  : "bg-gray-100 hover:bg-gray-200 text-slate-700 border-gray-200"
              }`}
            >
              Mois Courant
            </button>
          </div>

          {/* SKELETON LOADER IF LOADING */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => (
                <div key={i} className={`p-8 rounded-[2.5rem] border animate-pulse space-y-4 flex flex-col items-center ${
                  teslaMode ? "bg-slate-800/40 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
                }`}>
                  <div className={`h-4 w-32 rounded-full ${teslaMode ? "bg-slate-700" : "bg-gray-200"}`} />
                  <div className={`w-36 h-36 rounded-full border-8 my-4 ${teslaMode ? "border-slate-700" : "border-gray-200"}`} />
                  <div className={`h-6 w-24 rounded-full ${teslaMode ? "bg-slate-700" : "bg-gray-200"}`} />
                </div>
              ))}
            </div>
          ) : scoresGroupe ? (
            <>
              {/* SECTION B — 3 Jauges ISO */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* ISO 45001 */}
                <div className={`p-6 rounded-[2.5rem] border backdrop-blur-md shadow-xl flex flex-col items-center text-center justify-between transition-all group ${
                  teslaMode
                    ? "bg-slate-800/50 border-slate-700/50 hover:border-[#D4AF37]/50"
                    : "bg-white border-gray-100/80 hover:border-[#D4AF37]/50 shadow-sm"
                }`}>
                  <div>
                    <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30">
                      ISO 45001:2018
                    </span>
                    <h3 className={`text-base font-black uppercase tracking-wider mt-3 ${teslaMode ? "text-white" : "text-slate-900"}`}>
                      SANTÉ & SÉCURITÉ AU TRAVAIL
                    </h3>
                  </div>

                  <CircularGauge
                    score={scoresGroupe.iso45001.pourcentage}
                    status={scoresGroupe.iso45001.status}
                    label="Score Conformité"
                    teslaMode={teslaMode}
                  />

                  <div className="w-full space-y-4">
                    <div
                      className="px-4 py-2.5 rounded-xl border text-center font-black text-[10px] uppercase tracking-wider"
                      style={{
                        color: getIsoScoreColor(scoresGroupe.iso45001.status),
                        backgroundColor: `${getIsoScoreColor(scoresGroupe.iso45001.status)}15`,
                        borderColor: `${getIsoScoreColor(scoresGroupe.iso45001.status)}40`,
                      }}
                    >
                      STATUT : {getIsoScoreLabel(scoresGroupe.iso45001.status)}
                    </div>

                    <button
                      onClick={() => setActiveSubTab('chantier')}
                      className={`w-full py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all cursor-pointer flex items-center justify-center gap-2 group-hover:border-[#D4AF37]/40 ${
                        teslaMode
                          ? "bg-slate-900/80 hover:bg-slate-900 text-slate-300 hover:text-white border-slate-700/60"
                          : "bg-gray-50 hover:bg-gray-100 text-slate-700 border-gray-200"
                      }`}
                    >
                      Détail par Clause <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* ISO 14001 */}
                <div className={`p-6 rounded-[2.5rem] border backdrop-blur-md shadow-xl flex flex-col items-center text-center justify-between transition-all group ${
                  teslaMode
                    ? "bg-slate-800/50 border-slate-700/50 hover:border-emerald-500/50"
                    : "bg-white border-gray-100/80 hover:border-emerald-500/50 shadow-sm"
                }`}>
                  <div>
                    <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-emerald-500/10 text-emerald-400 border border-emerald-500/30">
                      ISO 14001:2026
                    </span>
                    <h3 className={`text-base font-black uppercase tracking-wider mt-3 ${teslaMode ? "text-white" : "text-slate-900"}`}>
                      MANAGEMENT ENVIRONNEMENTAL
                    </h3>
                  </div>

                  <CircularGauge
                    score={scoresGroupe.iso14001.pourcentage}
                    status={scoresGroupe.iso14001.status}
                    label="Score Conformité"
                    teslaMode={teslaMode}
                  />

                  <div className="w-full space-y-4">
                    <div
                      className="px-4 py-2.5 rounded-xl border text-center font-black text-[10px] uppercase tracking-wider"
                      style={{
                        color: getIsoScoreColor(scoresGroupe.iso14001.status),
                        backgroundColor: `${getIsoScoreColor(scoresGroupe.iso14001.status)}15`,
                        borderColor: `${getIsoScoreColor(scoresGroupe.iso14001.status)}40`,
                      }}
                    >
                      STATUT : {getIsoScoreLabel(scoresGroupe.iso14001.status)}
                    </div>

                    <button
                      onClick={() => setActiveSubTab('chantier')}
                      className={`w-full py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all cursor-pointer flex items-center justify-center gap-2 group-hover:border-emerald-500/40 ${
                        teslaMode
                          ? "bg-slate-900/80 hover:bg-slate-900 text-slate-300 hover:text-white border-slate-700/60"
                          : "bg-gray-50 hover:bg-gray-100 text-slate-700 border-gray-200"
                      }`}
                    >
                      Détail par Clause <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* ISO 9001 */}
                <div className={`p-6 rounded-[2.5rem] border backdrop-blur-md shadow-xl flex flex-col items-center text-center justify-between transition-all group ${
                  teslaMode
                    ? "bg-slate-800/50 border-slate-700/50 hover:border-blue-500/50"
                    : "bg-white border-gray-100/80 hover:border-blue-500/50 shadow-sm"
                }`}>
                  <div>
                    <span className="px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest bg-blue-500/10 text-blue-400 border border-blue-500/30">
                      ISO 9001:2026
                    </span>
                    <h3 className={`text-base font-black uppercase tracking-wider mt-3 ${teslaMode ? "text-white" : "text-slate-900"}`}>
                      MANAGEMENT DE LA QUALITÉ
                    </h3>
                  </div>

                  <CircularGauge
                    score={scoresGroupe.iso9001.pourcentage}
                    status={scoresGroupe.iso9001.status}
                    label="Score Conformité"
                    teslaMode={teslaMode}
                  />

                  <div className="w-full space-y-4">
                    <div
                      className="px-4 py-2.5 rounded-xl border text-center font-black text-[10px] uppercase tracking-wider"
                      style={{
                        color: getIsoScoreColor(scoresGroupe.iso9001.status),
                        backgroundColor: `${getIsoScoreColor(scoresGroupe.iso9001.status)}15`,
                        borderColor: `${getIsoScoreColor(scoresGroupe.iso9001.status)}40`,
                      }}
                    >
                      STATUT : {getIsoScoreLabel(scoresGroupe.iso9001.status)}
                    </div>

                    <button
                      onClick={() => setActiveSubTab('chantier')}
                      className={`w-full py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all cursor-pointer flex items-center justify-center gap-2 group-hover:border-blue-500/40 ${
                        teslaMode
                          ? "bg-slate-900/80 hover:bg-slate-900 text-slate-300 hover:text-white border-slate-700/60"
                          : "bg-gray-50 hover:bg-gray-100 text-slate-700 border-gray-200"
                      }`}
                    >
                      Détail par Clause <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </div>

              {/* SECTION C — Tableau comparatif 5 chantiers */}
              <div className={`p-6 rounded-[2.5rem] border backdrop-blur-md shadow-xl space-y-4 ${
                teslaMode ? "bg-slate-800/50 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
              }`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
                    <BarChart3 className="w-4 h-4" /> TABLEAU COMPARATIF DES CHANTIERS
                  </h3>
                  <span className={`text-[10px] font-bold ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>
                    Calculé sur les données de {monthDisplayLabel}
                  </span>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse min-w-[650px]">
                    <thead>
                      <tr className={`border-b text-[9px] font-black uppercase tracking-widest ${
                        teslaMode ? "border-slate-700/60 text-slate-400" : "border-gray-200 text-gray-500"
                      }`}>
                        <th className="py-3 px-4">CHANTIER</th>
                        <th className="py-3 px-4 text-center">ISO 45001</th>
                        <th className="py-3 px-4 text-center">ISO 14001</th>
                        <th className="py-3 px-4 text-center">ISO 9001</th>
                        <th className="py-3 px-4 text-center">STATUT GLOBAL</th>
                      </tr>
                    </thead>
                    <tbody className={`divide-y text-xs font-bold ${
                      teslaMode ? "divide-slate-700/40 text-slate-200" : "divide-gray-100 text-slate-800"
                    }`}>
                      {SITES_LIST.map(site => {
                        const siteData = scoresSites[site];
                        if (!siteData) return null;

                        const s45 = siteData.iso45001.pourcentage;
                        const s14 = siteData.iso14001.pourcentage;
                        const s9 = siteData.iso9001.pourcentage;
                        const minScore = Math.min(s45, s14, s9);
                        const globalStat = getIsoScoreStatus(minScore);

                        return (
                          <tr key={site} className={`transition-all ${teslaMode ? "hover:bg-slate-700/30" : "hover:bg-slate-50"}`}>
                            <td className={`py-3.5 px-4 font-black flex items-center gap-2 ${teslaMode ? "text-white" : "text-slate-900"}`}>
                              <span className="w-2 h-2 rounded-full bg-[#D4AF37]" />
                              {site}
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className="px-3 py-1 rounded-full text-[10px] font-black"
                                style={{
                                  color: getIsoScoreColor(siteData.iso45001.status),
                                  backgroundColor: `${getIsoScoreColor(siteData.iso45001.status)}18`,
                                  border: `1px solid ${getIsoScoreColor(siteData.iso45001.status)}35`,
                                }}
                              >
                                {s45}%
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className="px-3 py-1 rounded-full text-[10px] font-black"
                                style={{
                                  color: getIsoScoreColor(siteData.iso14001.status),
                                  backgroundColor: `${getIsoScoreColor(siteData.iso14001.status)}18`,
                                  border: `1px solid ${getIsoScoreColor(siteData.iso14001.status)}35`,
                                }}
                              >
                                {s14}%
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className="px-3 py-1 rounded-full text-[10px] font-black"
                                style={{
                                  color: getIsoScoreColor(siteData.iso9001.status),
                                  backgroundColor: `${getIsoScoreColor(siteData.iso9001.status)}18`,
                                  border: `1px solid ${getIsoScoreColor(siteData.iso9001.status)}35`,
                                }}
                              >
                                {s9}%
                              </span>
                            </td>
                            <td className="py-3.5 px-4 text-center">
                              <span
                                className="px-3.5 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider"
                                style={{
                                  color: getIsoScoreColor(globalStat),
                                  backgroundColor: `${getIsoScoreColor(globalStat)}20`,
                                  border: `1px solid ${getIsoScoreColor(globalStat)}40`,
                                }}
                              >
                                {getIsoScoreLabel(globalStat)}
                              </span>
                            </td>
                          </tr>
                        );
                      })}

                      {/* GROUPE CONSOLIDÉ ROW */}
                      <tr className="bg-[#D4AF37]/10 border-t-2 border-[#D4AF37]/40">
                        <td className="py-4 px-4 font-black text-[#D4AF37] uppercase tracking-wider text-xs">
                          GROUPE CONSOLIDÉ
                        </td>
                        <td className="py-4 px-4 text-center font-black text-[#D4AF37]">
                          {scoresGroupe.iso45001.pourcentage}%
                        </td>
                        <td className="py-4 px-4 text-center font-black text-emerald-400">
                          {scoresGroupe.iso14001.pourcentage}%
                        </td>
                        <td className="py-4 px-4 text-center font-black text-blue-400">
                          {scoresGroupe.iso9001.pourcentage}%
                        </td>
                        <td className="py-4 px-4 text-center">
                          <span
                            className="px-4 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-widest shadow-lg"
                            style={{
                              color: getIsoScoreColor(getIsoScoreStatus(consolidatedScore)),
                              backgroundColor: `${getIsoScoreColor(getIsoScoreStatus(consolidatedScore))}25`,
                              border: `1px solid ${getIsoScoreColor(getIsoScoreStatus(consolidatedScore))}50`,
                            }}
                          >
                            {getIsoScoreLabel(getIsoScoreStatus(consolidatedScore))}
                          </span>
                        </td>
                      </tr>
                    </tbody>
                  </table>
                </div>
              </div>

              {/* SECTION D — Résumé des points forts et axes d'amélioration */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Points forts */}
                <div className={`p-6 rounded-[2.5rem] space-y-4 border ${
                  teslaMode ? "bg-emerald-950/30 border-emerald-800/40" : "bg-emerald-50/60 border-emerald-200"
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-emerald-500/20 text-emerald-400 rounded-xl border border-emerald-500/30">
                      <CheckCircle className="w-5 h-5" />
                    </div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-emerald-400">
                      POINTS FORTS CE MOIS (≥ 85%)
                    </h4>
                  </div>

                  <div className="space-y-3">
                    {pointsForts.length === 0 ? (
                      <p className={`text-xs italic ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>Aucune clause ≥ 85% identifiée ce mois.</p>
                    ) : (
                      pointsForts.map(pf => (
                        <div key={pf.clauseId} className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                          teslaMode ? "bg-emerald-900/20 border-emerald-800/30" : "bg-white border-emerald-200/60"
                        }`}>
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-black uppercase text-emerald-400">
                              {pf.clauseId} • {pf.titre}
                            </span>
                            <p className={`text-xs font-bold ${teslaMode ? "text-slate-200" : "text-slate-800"}`}>
                              {pf.preuves.slice(0, 1).join(" • ") || "Conformité exemplaire"}
                            </p>
                          </div>
                          <span className="text-xs font-black text-emerald-400 bg-emerald-500/20 px-2.5 py-1 rounded-xl shrink-0">
                            {pf.pourcentage}%
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Axes d'amélioration */}
                <div className={`p-6 rounded-[2.5rem] space-y-4 border ${
                  teslaMode ? "bg-rose-950/30 border-rose-800/40" : "bg-rose-50/60 border-rose-200"
                }`}>
                  <div className="flex items-center gap-3">
                    <div className="p-2 bg-rose-500/20 text-rose-400 rounded-xl border border-rose-500/30">
                      <AlertTriangle className="w-5 h-5" />
                    </div>
                    <h4 className="text-xs font-black uppercase tracking-widest text-rose-400">
                      AXES D'AMÉLIORATION (&lt; 70%)
                    </h4>
                  </div>

                  <div className="space-y-3">
                    {axesAmelioration.length === 0 ? (
                      <p className={`text-xs italic ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>Toutes les clauses sont conformes (≥ 70%).</p>
                    ) : (
                      axesAmelioration.map(ax => (
                        <div key={ax.clauseId} className={`p-3 rounded-2xl border flex items-center justify-between gap-3 ${
                          teslaMode ? "bg-rose-900/20 border-rose-800/30" : "bg-white border-rose-200/60"
                        }`}>
                          <div className="space-y-0.5">
                            <span className="text-[10px] font-black uppercase text-rose-400">
                              {ax.clauseId} • {ax.titre}
                            </span>
                            <p className={`text-xs font-bold ${teslaMode ? "text-slate-200" : "text-slate-800"}`}>
                              Action recommandée : Effectuer la saisie terrain manquante
                            </p>
                          </div>
                          <span className="text-xs font-black text-rose-400 bg-rose-500/20 px-2.5 py-1 rounded-xl shrink-0">
                            {ax.pourcentage}%
                          </span>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION E — Score global groupe */}
              <div className={`p-8 rounded-[2.5rem] border shadow-2xl space-y-6 relative overflow-hidden ${
                teslaMode
                  ? "bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-[#D4AF37]/40"
                  : "bg-gradient-to-br from-amber-500/10 via-white to-amber-50 border-[#D4AF37]/30 shadow-md"
              }`}>
                <div className={`flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b pb-6 ${
                  teslaMode ? "border-slate-700/60" : "border-gray-200"
                }`}>
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] block">
                      SYNTHÈSE STRATÉGIQUE HIERARCHIQUE
                    </span>
                    <h3 className={`text-xl font-black uppercase tracking-tight italic mt-1 ${teslaMode ? "text-white" : "text-slate-900"}`}>
                      SCORE DE CONFORMITÉ ISO — GROUPE HYDROMINES HSE
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-4xl font-black text-[#D4AF37]">{consolidatedScore}%</span>
                    {consolidatedScore >= 85 && (
                      <span className="px-4 py-2 bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37] rounded-2xl text-[10px] font-black uppercase tracking-widest animate-pulse shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                        ✓ GROUPE : PREUVES COMPLÈTES
                      </span>
                    )}
                  </div>
                </div>

                {/* Progress bar */}
                <div className="space-y-2">
                  <div className={`w-full h-5 rounded-full overflow-hidden p-1 border ${
                    teslaMode ? "bg-slate-900 border-slate-700/80" : "bg-gray-100 border-gray-200"
                  }`}>
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500 transition-all duration-1000 shadow-[0_0_15px_rgba(212,175,55,0.5)]"
                      style={{ width: `${Math.min(100, consolidatedScore)}%` }}
                    />
                  </div>
                  <div className={`flex justify-between text-[10px] font-bold ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>
                    <span>Pondération : 45001 (50%) • 14001 (30%) • 9001 (20%)</span>
                    <span>Seuil Audit : 85%</span>
                  </div>
                </div>

                <p className={`text-[10px] font-bold uppercase tracking-wider text-center pt-2 ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>
                  Basé sur l'ensemble des données terrain synchronisées ce mois • Calculé le {new Date().toLocaleDateString('fr-FR')}
                </p>

                {/* Bouton de génération du Dossier d'Audit ISO */}
                <div className={`pt-4 border-t flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 ${
                  teslaMode ? "border-slate-700/60" : "border-gray-200"
                }`}>
                  <div className="text-left space-y-0.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] block">
                      DOSSIER DE PREUVES POUR AUDITEUR CERTIFIÉ
                    </span>
                    <p className={`text-xs font-medium ${teslaMode ? "text-slate-300" : "text-gray-600"}`}>
                      Générez le dossier PDF officiel structuré par clause ISO avec toutes les annexes, preuves terrain et registres.
                    </p>
                  </div>

                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
                    <select
                      value={pdfTargetSite}
                      onChange={(e) => setPdfTargetSite(e.target.value as any)}
                      className={`border rounded-2xl px-4 py-3 text-xs font-black cursor-pointer shadow-sm transition-all ${
                        teslaMode
                          ? "bg-slate-900 border-slate-700 text-[#D4AF37] hover:border-[#D4AF37]/50"
                          : "bg-white border-gray-300 text-slate-900 hover:border-[#D4AF37]"
                      }`}
                      title="Périmètre du dossier à exporter"
                    >
                      <option value="TOUS">GROUPE CONSOLIDÉ (TOUS LES CHANTIERS)</option>
                      {SITES_LIST.map(s => (
                        <option key={s} value={s}>CHANTIER : {s}</option>
                      ))}
                    </select>

                    <button
                      onClick={() => generateAuditPdf(pdfTargetSite)}
                      disabled={pdfLoading}
                      className="px-6 py-3.5 bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500 hover:from-[#D4AF37] hover:to-amber-400 text-slate-950 font-black rounded-2xl text-xs uppercase tracking-widest shadow-xl hover:shadow-[#D4AF37]/30 transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      {pdfLoading ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                          <span>GÉNÉRATION EN COURS...</span>
                        </>
                      ) : (
                        <>
                          <FileDown className="w-4 h-4 text-slate-950" />
                          <span>📄 GÉNÉRER LE DOSSIER ISO</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>
            </>
          ) : (
            <div className={`p-8 rounded-[2.5rem] border text-center space-y-4 my-6 ${
              teslaMode ? "bg-slate-800/40 border-slate-700/50 text-slate-300" : "bg-white border-gray-100 shadow-sm text-slate-700"
            }`}>
              <AlertTriangle className="w-12 h-12 text-amber-500 mx-auto" />
              <div className="space-y-1">
                <p className="font-black text-sm uppercase tracking-wider">
                  {loadError ? "Erreur lors du calcul des scores ISO" : "Données non disponibles"}
                </p>
                <p className={`text-xs ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>
                  {loadError || "Cliquez sur le bouton ci-dessous pour actualiser le calcul pour ce mois."}
                </p>
              </div>
              <button
                onClick={() => setSelectedMois(`${selectedMois}`)}
                className="px-6 py-3 bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500 hover:from-[#D4AF37] hover:to-amber-400 text-slate-950 font-black rounded-2xl text-xs uppercase tracking-widest shadow-xl transition-all cursor-pointer inline-flex items-center gap-2"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Actualiser les scores ISO</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* SOUS-ONGLET 2: PAR CHANTIER */}
      {activeSubTab === 'chantier' && (
        <div className="space-y-8">
          {/* Site Selector */}
          <div className="flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
            {SITES_LIST.map(site => (
              <button
                key={site}
                onClick={() => setSelectedSiteDetail(site)}
                className={`px-6 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all cursor-pointer whitespace-nowrap ${
                  selectedSiteDetail === site
                    ? "bg-[#D4AF37] text-slate-950 shadow-lg shadow-[#D4AF37]/20 font-black"
                    : teslaMode
                      ? "bg-slate-800/60 text-slate-400 hover:text-white border border-slate-700/50"
                      : "bg-white text-gray-600 hover:text-slate-900 border border-gray-200"
                }`}
              >
                CHANTIER : {site}
              </button>
            ))}
          </div>

          {loading || !selectedSiteScores ? (
            <div className={`p-8 rounded-[2.5rem] border animate-pulse text-center ${
              teslaMode ? "bg-slate-800/40 border-slate-700/50 text-slate-400" : "bg-white border-gray-100 text-gray-500 shadow-sm"
            }`}>
              Calcul des scores du chantier {selectedSiteDetail}...
            </div>
          ) : selectedSiteScores ? (
            <>
              {/* SECTION A — Score global du chantier */}
              <div className={`p-6 rounded-[2.5rem] border backdrop-blur-md shadow-xl grid grid-cols-1 md:grid-cols-4 gap-6 items-center ${
                teslaMode ? "bg-slate-800/50 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
              }`}>
                <div className="space-y-1">
                  <span className="text-[10px] font-black uppercase text-[#D4AF37] tracking-widest">
                    EXPLOITATION TERRAIN
                  </span>
                  <h3 className={`text-2xl font-black uppercase italic ${teslaMode ? "text-white" : "text-slate-900"}`}>
                    SITE {selectedSiteDetail}
                  </h3>
                  <p className={`text-[10px] font-bold ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>
                    Période d'évaluation : {monthDisplayLabel}
                  </p>
                </div>

                <div className={`p-4 rounded-2xl border text-center ${
                  teslaMode ? "bg-slate-900/60 border-slate-700/60" : "bg-gray-50 border-gray-200"
                }`}>
                  <span className={`text-[9px] font-black uppercase block mb-1 ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>ISO 45001</span>
                  <span className="text-2xl font-black text-[#D4AF37]">{selectedSiteScores.iso45001.pourcentage}%</span>
                </div>

                <div className={`p-4 rounded-2xl border text-center ${
                  teslaMode ? "bg-slate-900/60 border-slate-700/60" : "bg-gray-50 border-gray-200"
                }`}>
                  <span className={`text-[9px] font-black uppercase block mb-1 ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>ISO 14001</span>
                  <span className="text-2xl font-black text-emerald-400">{selectedSiteScores.iso14001.pourcentage}%</span>
                </div>

                <div className={`p-4 rounded-2xl border text-center ${
                  teslaMode ? "bg-slate-900/60 border-slate-700/60" : "bg-gray-50 border-gray-200"
                }`}>
                  <span className={`text-[9px] font-black uppercase block mb-1 ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>ISO 9001</span>
                  <span className="text-2xl font-black text-blue-400">{selectedSiteScores.iso9001.pourcentage}%</span>
                </div>
              </div>

              {/* Action bar export dossier site */}
              <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-center justify-between gap-4 ${
                teslaMode ? "bg-slate-900/60 border-slate-700/60" : "bg-white border-gray-200 shadow-sm"
              }`}>
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-[#D4AF37]/10 text-[#D4AF37] rounded-xl border border-[#D4AF37]/30">
                    <FileDown className="w-4 h-4" />
                  </div>
                  <span className={`text-xs font-bold ${teslaMode ? "text-slate-300" : "text-slate-700"}`}>
                    Dossier d'audit ISO certifié dédié au chantier <strong className="text-[#D4AF37]">{selectedSiteDetail}</strong> (preuves terrain, registres, annexes)
                  </span>
                </div>
                <button
                  onClick={() => generateAuditPdf(selectedSiteDetail)}
                  disabled={pdfLoading}
                  className="w-full sm:w-auto px-5 py-2.5 bg-gradient-to-r from-[#B8960C] to-[#D4AF37] hover:from-[#D4AF37] hover:to-amber-400 text-slate-950 font-black rounded-xl text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 disabled:opacity-50"
                >
                  {pdfLoading ? (
                    <>
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                      <span>Génération en cours...</span>
                    </>
                  ) : (
                    <>
                      <FileDown className="w-3.5 h-3.5" />
                      <span>Télécharger Dossier {selectedSiteDetail}</span>
                    </>
                  )}
                </button>
              </div>

              {/* SECTION B — Détail clause par clause */}
              <div className="space-y-6">
                {[
                  { title: "ISO 45001:2018 — SANTÉ & SÉCURITÉ AU TRAVAIL", key: "ISO_45001", data: selectedSiteScores.iso45001 },
                  { title: "ISO 14001:2026 — MANAGEMENT ENVIRONNEMENTAL", key: "ISO_14001", data: selectedSiteScores.iso14001 },
                  { title: "ISO 9001:2026 — MANAGEMENT DE LA QUALITÉ", key: "ISO_9001", data: selectedSiteScores.iso9001 },
                ].map(norm => {
                  const isExpanded = expandedNorms[norm.key] ?? true;

                  return (
                    <div key={norm.key} className={`rounded-[2.5rem] border overflow-hidden shadow-xl ${
                      teslaMode ? "bg-slate-800/50 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
                    }`}>
                      <button
                        onClick={() => setExpandedNorms(prev => ({ ...prev, [norm.key]: !prev[norm.key] }))}
                        className={`w-full p-6 flex items-center justify-between transition-all text-left cursor-pointer ${
                          teslaMode ? "bg-slate-800/80 hover:bg-slate-800" : "bg-gray-50 hover:bg-gray-100/80"
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <Award className="w-5 h-5 text-[#D4AF37]" />
                          <h3 className={`text-sm font-black uppercase tracking-wider ${teslaMode ? "text-white" : "text-slate-900"}`}>
                            {norm.title}
                          </h3>
                        </div>
                        <div className="flex items-center gap-4">
                          <span
                            className="px-3 py-1 rounded-full text-[10px] font-black"
                            style={{
                              color: getIsoScoreColor(norm.data.status),
                              backgroundColor: `${getIsoScoreColor(norm.data.status)}20`,
                            }}
                          >
                            Score : {norm.data.pourcentage}%
                          </span>
                          <ChevronDown className={`w-5 h-5 text-slate-400 transition-transform ${isExpanded ? "rotate-180" : ""}`} />
                        </div>
                      </button>

                      {isExpanded && (
                        <div className={`p-6 space-y-4 border-t ${teslaMode ? "border-slate-700/50" : "border-gray-100"}`}>
                          {norm.data.byClause.map(clause => {
                            const linkInfo = getClauseLinkTab(clause.clauseId || clause.clause);

                            return (
                              <div key={clause.clauseId} className={`p-5 rounded-2xl border space-y-3 ${
                                teslaMode ? "bg-slate-900/60 border-slate-700/60" : "bg-gray-50/80 border-gray-200/80"
                              }`}>
                                <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-2">
                                  <div>
                                    <span className="text-[10px] font-black uppercase text-[#D4AF37]">
                                      {clause.clauseId}
                                    </span>
                                    <h4 className={`text-sm font-black ${teslaMode ? "text-white" : "text-slate-900"}`}>
                                      {clause.titre}
                                    </h4>
                                  </div>

                                  <div className="flex items-center gap-3">
                                    <span className={`text-xs font-black ${teslaMode ? "text-slate-300" : "text-slate-700"}`}>
                                      {clause.scoreObtenu} / {clause.pointsMax} pts
                                    </span>
                                    <span
                                      className="px-3 py-1 rounded-xl text-[9px] font-black uppercase"
                                      style={{
                                        color: getIsoScoreColor(clause.status),
                                        backgroundColor: `${getIsoScoreColor(clause.status)}20`,
                                        border: `1px solid ${getIsoScoreColor(clause.status)}40`,
                                      }}
                                    >
                                      {clause.status} ({clause.pourcentage}%)
                                    </span>
                                  </div>
                                </div>

                                {/* Progress Bar */}
                                <div className={`w-full h-2 rounded-full overflow-hidden ${teslaMode ? "bg-slate-800" : "bg-gray-200"}`}>
                                  <div
                                    className="h-full rounded-full transition-all duration-700"
                                    style={{
                                      width: `${clause.pourcentage}%`,
                                      backgroundColor: getIsoScoreColor(clause.status),
                                    }}
                                  />
                                </div>

                                {/* Preuves */}
                                <div className="space-y-1 pt-1">
                                  <p className={`text-[9px] font-black uppercase ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>Preuves terrain enregistrées :</p>
                                  <ul className={`list-disc pl-4 text-xs font-semibold space-y-0.5 ${teslaMode ? "text-slate-300" : "text-slate-700"}`}>
                                    {clause.preuves.map((prv, pIdx) => (
                                      <li key={pIdx}>{prv}</li>
                                    ))}
                                  </ul>
                                </div>

                                {/* Link to platform module */}
                                {linkInfo && (
                                  <div className="pt-2">
                                    <button
                                      onClick={() => onNavigate(linkInfo.tab)}
                                      className="text-[10px] font-black text-[#D4AF37] hover:underline flex items-center gap-1 cursor-pointer"
                                    >
                                      {linkInfo.label}
                                    </button>
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* SECTION C — Recommandations personnalisées */}
              <div className={`p-6 rounded-[2.5rem] border backdrop-blur-md shadow-xl space-y-4 ${
                teslaMode ? "bg-slate-800/50 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
              }`}>
                <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
                  <Sparkles className="w-4 h-4" /> RECOMMANDATIONS D'ACTION POUR LE SITE {selectedSiteDetail}
                </h3>

                {siteRecommendations.length === 0 ? (
                  <p className={`text-xs font-semibold italic ${teslaMode ? "text-slate-300" : "text-slate-700"}`}>
                    ✔ Aucune action prioritaire urgente : les indicateurs du site {selectedSiteDetail} respectent les exigences de conformité ISO.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {siteRecommendations.map((rec, rIdx) => (
                      <div key={rIdx} className={`p-3 border rounded-2xl flex items-center gap-3 text-xs font-bold ${
                        teslaMode
                          ? "bg-amber-950/20 border-amber-800/30 text-amber-200"
                          : "bg-amber-50 border-amber-200 text-amber-900"
                      }`}>
                        <span className="text-amber-500 font-black">●</span>
                        <span>{rec}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          ) : null}
        </div>
      )}

      {/* SOUS-ONGLET 3: HISTORIQUE */}
      {activeSubTab === 'historique' && (
        <div className="space-y-8">
          {/* Controls */}
          <div className={`p-4 rounded-3xl border flex flex-wrap items-center justify-between gap-4 ${
            teslaMode ? "bg-slate-800/40 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
          }`}>
            <div className="flex items-center gap-3">
              <span className={`text-[10px] font-black uppercase tracking-wider ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>Site :</span>
              <select
                value={histoSite}
                onChange={(e) => setHistoSite(e.target.value as any)}
                className={`border rounded-xl px-4 py-2 text-xs font-black ${
                  teslaMode ? "bg-slate-900 border-slate-700 text-white" : "bg-gray-50 border-gray-200 text-slate-900"
                }`}
              >
                <option value="TOUS">TOUS LES CHANTIERS (GROUPE)</option>
                {SITES_LIST.map(s => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-3">
              <span className={`text-[10px] font-black uppercase tracking-wider ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>Période :</span>
              <div className={`flex p-1 rounded-xl border ${
                teslaMode ? "bg-slate-900 border-slate-700" : "bg-gray-100 border-gray-200"
              }`}>
                {[3, 6, 12].map(nb => (
                  <button
                    key={nb}
                    onClick={() => setHistoNbMois(nb as any)}
                    className={`px-3 py-1.5 rounded-lg text-[10px] font-black cursor-pointer ${
                      histoNbMois === nb
                        ? "bg-[#D4AF37] text-slate-950 font-black"
                        : teslaMode ? "text-slate-400 hover:text-white" : "text-gray-600 hover:text-slate-900"
                    }`}
                  >
                    {nb} mois
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* SECTION A — Graphique d'évolution */}
          <div className={`p-6 rounded-[2.5rem] border backdrop-blur-md shadow-xl space-y-4 ${
            teslaMode ? "bg-slate-800/50 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
          }`}>
            <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
              <ChartArea className="w-4 h-4" /> ÉVOLUTION DES SCORES DE CONFORMITÉ ISO ({histoNbMois} DERNIERS MOIS)
            </h3>

            <div className="h-72 w-full pt-4">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={scoresHistory} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke={teslaMode ? "#334155" : "#e2e8f0"} />
                  <XAxis dataKey="moisAnnee" stroke={teslaMode ? "#94a3b8" : "#64748b"} fontSize={10} tickLine={false} />
                  <YAxis domain={[0, 100]} stroke={teslaMode ? "#94a3b8" : "#64748b"} fontSize={10} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: teslaMode ? "#0f172a" : "#ffffff",
                      borderColor: teslaMode ? "#334155" : "#e2e8f0",
                      borderRadius: "1rem",
                      color: teslaMode ? "#fff" : "#0f172a"
                    }}
                  />
                  <ReferenceLine y={85} stroke="#D4AF37" strokeDasharray="4 4" label={{ value: "Seuil Audit (85%)", fill: "#D4AF37", fontSize: 10, position: "top" }} />
                  <Line type="monotone" dataKey="iso45001" name="ISO 45001" stroke="#D4AF37" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="iso14001" name="ISO 14001" stroke="#10B981" strokeWidth={3} dot={{ r: 4 }} />
                  <Line type="monotone" dataKey="iso9001" name="ISO 9001" stroke="#3B82F6" strokeWidth={3} dot={{ r: 4 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* SECTION B — Tableau historique */}
          <div className={`p-6 rounded-[2.5rem] border backdrop-blur-md shadow-xl space-y-4 ${
            teslaMode ? "bg-slate-800/50 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
          }`}>
            <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
              <History className="w-4 h-4" /> RELEVÉ HISTORIQUE MENSUEL
            </h3>

            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse min-w-[600px]">
                <thead>
                  <tr className={`border-b text-[9px] font-black uppercase tracking-widest ${
                    teslaMode ? "border-slate-700/60 text-slate-400" : "border-gray-200 text-gray-500"
                  }`}>
                    <th className="py-3 px-4">MOIS</th>
                    <th className="py-3 px-4 text-center">ISO 45001</th>
                    <th className="py-3 px-4 text-center">ISO 14001</th>
                    <th className="py-3 px-4 text-center">ISO 9001</th>
                    <th className="py-3 px-4 text-center">TENDANCE</th>
                  </tr>
                </thead>
                <tbody className={`divide-y text-xs font-bold ${
                  teslaMode ? "divide-slate-700/40 text-slate-200" : "divide-gray-100 text-slate-800"
                }`}>
                  {scoresHistory.map((row, idx) => {
                    const prevRow = scoresHistory[idx - 1]; // sorted ascending chronologically
                    const currAvg = (row.iso45001 + row.iso14001 + row.iso9001) / 3;
                    const prevAvg = prevRow ? (prevRow.iso45001 + prevRow.iso14001 + prevRow.iso9001) / 3 : currAvg;
                    const diff = currAvg - prevAvg;

                    let trendIcon = <span className={teslaMode ? "text-slate-400" : "text-gray-500"}>→ Stable</span>;
                    if (diff > 2) trendIcon = <span className="text-emerald-500 font-black">↑ Amélioration (+{Math.round(diff)} pts)</span>;
                    else if (diff < -2) trendIcon = <span className="text-rose-500 font-black">↓ Baisse ({Math.round(diff)} pts)</span>;

                    const isCurrentMonth = row.moisAnnee === selectedMois;

                    return (
                      <tr
                        key={row.moisAnnee}
                        className={`transition-all ${
                          isCurrentMonth
                            ? "bg-[#D4AF37]/15 border-[#D4AF37]/40"
                            : teslaMode ? "hover:bg-slate-700/30" : "hover:bg-slate-50"
                        }`}
                      >
                        <td className={`py-3.5 px-4 font-black ${teslaMode ? "text-white" : "text-slate-900"}`}>
                          {row.moisAnnee} {isCurrentMonth && <span className="text-[9px] text-[#D4AF37] font-black uppercase ml-2">(Mois actif)</span>}
                        </td>
                        <td className="py-3.5 px-4 text-center font-black text-[#D4AF37]">{row.iso45001}%</td>
                        <td className="py-3.5 px-4 text-center font-black text-emerald-500">{row.iso14001}%</td>
                        <td className="py-3.5 px-4 text-center font-black text-blue-500">{row.iso9001}%</td>
                        <td className="py-3.5 px-4 text-center">{trendIcon}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* SOUS-ONGLET 4: ANALYSE HSE */}
      {activeSubTab === 'analyse' && (
        <div className="space-y-8">
          {/* HEADER D'ANALYSE */}
          <div className={`p-6 rounded-[2.5rem] border backdrop-blur-md shadow-xl flex flex-col md:flex-row justify-between items-start md:items-center gap-4 ${
            teslaMode ? "bg-slate-800/50 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
          }`}>
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <ShieldAlert className="w-5 h-5 text-[#D4AF37]" />
                <h3 className={`text-lg font-black tracking-wider uppercase italic ${teslaMode ? "text-white" : "text-slate-900"}`}>
                  RAPPORT D'ANALYSE HSE EXCELLENCE
                </h3>
              </div>
              <p className={`text-xs font-bold ${teslaMode ? "text-slate-300" : "text-slate-700"}`}>
                Semaine du {hseReport ? new Date(hseReport.periodeDebut).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '...'} au {hseReport ? new Date(hseReport.periodeFin).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric' }) : '...'}
              </p>
              <p className={`text-[10px] font-semibold ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>
                Basé sur {hseReport?.nbSaisiesAnalysees ?? 0} saisies analysées • Généré le {hseReport ? new Date(hseReport.dateGeneration).toLocaleDateString('fr-FR', { day: 'numeric', month: 'long', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : '...'}
              </p>
              {hseReport?.dataInsuffisante && (
                <div className="inline-flex items-center gap-2 bg-amber-950/60 border border-amber-700/80 text-amber-300 px-3 py-1.5 rounded-xl text-xs font-bold mt-2">
                  <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                  <span>DONNÉES INSUFFISANTES — Continuez les saisies terrain pour activer l'analyse automatique approfondie.</span>
                </div>
              )}
            </div>

            <button
              onClick={loadHseReport}
              disabled={reportLoading}
              className={`px-4 py-2.5 text-xs font-black rounded-xl border transition-all cursor-pointer flex items-center gap-2 shrink-0 disabled:opacity-50 ${
                teslaMode
                  ? "bg-slate-700/60 hover:bg-slate-700 text-white border-slate-600/60"
                  : "bg-gray-100 hover:bg-gray-200 text-slate-800 border-gray-200"
              }`}
            >
              <RefreshCw className={`w-4 h-4 text-[#D4AF37] ${reportLoading ? "animate-spin" : ""}`} />
              <span>Actualiser le Rapport</span>
            </button>
          </div>

          {/* SKELETON LOADING STATE */}
          {reportLoading && !hseReport ? (
            <div className="space-y-4 animate-pulse">
              <div className={`h-48 rounded-[2.5rem] border ${teslaMode ? "bg-slate-800/40 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"}`} />
              <div className={`h-48 rounded-[2.5rem] border ${teslaMode ? "bg-slate-800/40 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"}`} />
            </div>
          ) : hseReport ? (
            <>
              {/* SECTION 1 — SIGNAUX DÉTECTÉS */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4" /> SIGNAUX DÉTECTÉS ({hseReport.signaux.length})
                  </h3>
                  <span className={`text-[10px] font-bold italic ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>
                    Exigence minimale : 2 preuves datées par signal
                  </span>
                </div>

                {hseReport.signaux.length === 0 ? (
                  <div className={`p-8 rounded-[2.5rem] border text-center space-y-2 ${
                    teslaMode ? "bg-emerald-950/30 border-emerald-700/50" : "bg-emerald-50 border-emerald-200"
                  }`}>
                    <CheckCircle className="w-10 h-10 text-emerald-500 mx-auto" />
                    <h4 className="text-sm font-black text-emerald-600 uppercase">
                      ✓ Aucun signal d'alerte détecté cette semaine
                    </h4>
                    <p className={`text-xs ${teslaMode ? "text-slate-300" : "text-slate-700"}`}>
                      Toutes les observations terrain, anomalies et sensibilisations respectent les exigences de sécurité HSE. Continuez sur cette lancée !
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {hseReport.signaux.map((sig) => {
                      let badgeStyle = "bg-blue-900/50 text-blue-400 border-blue-700";
                      let cardBorder = teslaMode ? "border-blue-800/40 bg-slate-800/50" : "border-blue-200 bg-blue-50/30";
                      if (sig.niveau === 'CRITIQUE') {
                        badgeStyle = "bg-red-900/50 text-red-400 border-red-700 animate-pulse";
                        cardBorder = teslaMode ? "border-red-800/60 bg-red-950/15" : "border-red-200 bg-red-50/50";
                      } else if (sig.niveau === 'ALERTE') {
                        badgeStyle = "bg-orange-900/50 text-orange-400 border-orange-700";
                        cardBorder = teslaMode ? "border-orange-800/60 bg-orange-950/15" : "border-orange-200 bg-orange-50/50";
                      } else if (sig.niveau === 'ATTENTION') {
                        badgeStyle = "bg-amber-900/50 text-amber-400 border-amber-700";
                        cardBorder = teslaMode ? "border-amber-800/60 bg-amber-950/15" : "border-amber-200 bg-amber-50/50";
                      }

                      return (
                        <div
                          key={sig.id}
                          className={`p-6 rounded-[2.5rem] border ${cardBorder} backdrop-blur-md shadow-xl space-y-4 transition-all hover:border-[#D4AF37]/40`}
                        >
                          {/* Badges line */}
                          <div className="flex flex-wrap items-center gap-2">
                            <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border ${badgeStyle}`}>
                              {sig.niveau}
                            </span>
                            <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border ${
                              teslaMode
                                ? "bg-slate-700/60 text-slate-300 border-slate-600/60"
                                : "bg-gray-100 text-slate-700 border-gray-200"
                            }`}>
                              {sig.categorie}
                            </span>
                            <span className="px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/40">
                              {sig.chantier}
                            </span>
                          </div>

                          {/* Titre & Description */}
                          <div>
                            <h4 className={`text-sm font-black ${teslaMode ? "text-white" : "text-slate-900"}`}>{sig.titre}</h4>
                            <p className={`text-xs mt-1 font-medium ${teslaMode ? "text-slate-300" : "text-slate-700"}`}>{sig.description}</p>
                          </div>

                          {/* Preuves (Min 2) */}
                          <div className={`p-4 rounded-2xl border space-y-2 ${
                            teslaMode ? "bg-slate-900/70 border-slate-700/60" : "bg-white border-gray-200"
                          }`}>
                            <span className={`text-[10px] font-black uppercase tracking-wider block ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>
                              PREUVES ENREGISTRÉES ({sig.preuves.length}) :
                            </span>
                            <div className="space-y-1.5">
                              {sig.preuves.map((prv, pIdx) => (
                                <div key={pIdx} className={`text-xs font-medium flex flex-wrap items-center justify-between gap-2 border-b pb-1.5 last:border-b-0 last:pb-0 ${
                                  teslaMode ? "border-slate-800 text-slate-300" : "border-gray-100 text-slate-700"
                                }`}>
                                  <div className="flex items-start gap-2 max-w-full">
                                    <span className="text-[#D4AF37] font-black">●</span>
                                    <span>
                                      <strong className={teslaMode ? "text-slate-200" : "text-slate-900"}>{prv.date}</strong> — {prv.source} : <em className={teslaMode ? "text-slate-400" : "text-gray-500"}>"{prv.observation}"</em>
                                    </span>
                                  </div>
                                  {prv.targetTab && (
                                    <button
                                      onClick={() => onNavigate(prv.targetTab!)}
                                      className="text-[10px] font-black text-[#D4AF37] hover:underline cursor-pointer shrink-0 ml-auto"
                                    >
                                      → Voir dans la plateforme
                                    </button>
                                  )}
                                </div>
                              ))}
                            </div>
                          </div>

                          {/* Recommandations */}
                          <div className={`p-4 border rounded-2xl space-y-1 ${
                            teslaMode ? "bg-emerald-950/20 border-emerald-800/40 text-emerald-200" : "bg-emerald-50 border-emerald-200 text-emerald-900"
                          }`}>
                            <span className="text-[10px] font-black uppercase text-emerald-500 tracking-wider block">
                              RECOMMANDATION D'ACTION :
                            </span>
                            <p className="text-xs font-bold">
                              {sig.recommendation}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>

              {/* SECTION 2 — POINTS POSITIFS */}
              {hseReport.pointsPositifs.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-emerald-500" /> POINTS POSITIFS CE MOIS ({hseReport.pointsPositifs.length})
                  </h3>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {hseReport.pointsPositifs.map((pp, idx) => (
                      <div key={idx} className={`p-4 border rounded-2xl flex items-start gap-3 ${
                        teslaMode ? "bg-emerald-950/20 border-emerald-800/40" : "bg-emerald-50/60 border-emerald-200"
                      }`}>
                        <div className="p-2 bg-emerald-500/10 rounded-xl border border-emerald-500/30 text-[#D4AF37] shrink-0 font-black">
                          ✓
                        </div>
                        <div className="space-y-1">
                          <div className="flex items-center justify-between gap-2">
                            <h4 className={`text-xs font-black ${teslaMode ? "text-white" : "text-slate-900"}`}>{pp.titre}</h4>
                            <span className="px-2 py-0.5 bg-emerald-500/20 text-emerald-500 text-[9px] font-black rounded-lg shrink-0">
                              {pp.valeur}
                            </span>
                          </div>
                          <p className={`text-[11px] font-medium ${teslaMode ? "text-slate-300" : "text-slate-700"}`}>{pp.detail}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SECTION 3 — TENDANCES 30 JOURS */}
              {hseReport.tendances.length > 0 && (
                <div className={`p-6 rounded-[2.5rem] border backdrop-blur-md shadow-xl space-y-4 ${
                  teslaMode ? "bg-slate-800/50 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
                }`}>
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" /> TENDANCES 30 JOURS
                  </h3>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse min-w-[500px]">
                      <thead>
                        <tr className={`border-b text-[9px] font-black uppercase tracking-widest ${
                          teslaMode ? "border-slate-700/60 text-slate-400" : "border-gray-200 text-gray-500"
                        }`}>
                          <th className="py-3 px-4">INDICATEUR</th>
                          <th className="py-3 px-4 text-center">VALEUR ACTUELLE</th>
                          <th className="py-3 px-4 text-center">VALEUR PRÉCÉDENTE</th>
                          <th className="py-3 px-4 text-center">TENDANCE</th>
                        </tr>
                      </thead>
                      <tbody className={`divide-y text-xs font-bold ${
                        teslaMode ? "divide-slate-700/40 text-slate-200" : "divide-gray-100 text-slate-800"
                      }`}>
                        {hseReport.tendances.map((t, idx) => {
                          const isAnomalies = t.indicateur.toLowerCase().includes('anomalie');
                          let isGood = t.tendance === 'HAUSSE' && !isAnomalies;
                          if (isAnomalies && t.tendance === 'BAISSE') isGood = true;
                          if (isAnomalies && t.tendance === 'HAUSSE') isGood = false;

                          let badgeColor = teslaMode ? "text-slate-400 bg-slate-700/40" : "text-gray-600 bg-gray-100";
                          let symbol = "→";
                          if (t.tendance === 'HAUSSE') {
                            symbol = "↑";
                            badgeColor = isGood ? "text-emerald-500 bg-emerald-500/20 border border-emerald-500/30" : "text-rose-500 bg-rose-500/20 border border-rose-500/30";
                          } else if (t.tendance === 'BAISSE') {
                            symbol = "↓";
                            badgeColor = isGood ? "text-emerald-500 bg-emerald-500/20 border border-emerald-500/30" : "text-amber-500 bg-amber-500/20 border border-amber-500/30";
                          }

                          return (
                            <tr key={idx} className={`transition-all ${teslaMode ? "hover:bg-slate-700/30" : "hover:bg-slate-50"}`}>
                              <td className={`py-3.5 px-4 font-black ${teslaMode ? "text-white" : "text-slate-900"}`}>
                                {t.indicateur}
                                <p className={`text-[10px] font-normal italic mt-0.5 ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>{t.commentaire}</p>
                              </td>
                              <td className="py-3.5 px-4 text-center font-black text-[#D4AF37]">
                                {t.valeurActuelle} {t.unite}
                              </td>
                              <td className={`py-3.5 px-4 text-center font-medium ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>
                                {t.valeurPrecedente} {t.unite}
                              </td>
                              <td className="py-3.5 px-4 text-center">
                                <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase ${badgeColor}`}>
                                  {symbol} {t.tendance}
                                </span>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                </div>
              )}

              {/* SECTION 4 — SNAPSHOT SCORES ISO */}
              {hseReport.scoreIsoSemaine && (
                <div className={`p-6 rounded-[2.5rem] border backdrop-blur-md shadow-xl space-y-4 ${
                  teslaMode ? "bg-slate-800/50 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
                }`}>
                  <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
                    <Award className="w-4 h-4" /> SNAPSHOT CONFORMITÉ ISO SEMAINE
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className={`p-4 rounded-2xl border text-center space-y-1 ${
                      teslaMode ? "bg-slate-900/60 border-slate-700/60" : "bg-gray-50 border-gray-200"
                    }`}>
                      <span className={`text-[9px] font-black uppercase block ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>ISO 45001</span>
                      <span className="text-2xl font-black text-[#D4AF37]">{hseReport.scoreIsoSemaine.iso45001}%</span>
                    </div>
                    <div className={`p-4 rounded-2xl border text-center space-y-1 ${
                      teslaMode ? "bg-slate-900/60 border-slate-700/60" : "bg-gray-50 border-gray-200"
                    }`}>
                      <span className={`text-[9px] font-black uppercase block ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>ISO 14001</span>
                      <span className="text-2xl font-black text-emerald-500">{hseReport.scoreIsoSemaine.iso14001}%</span>
                    </div>
                    <div className={`p-4 rounded-2xl border text-center space-y-1 ${
                      teslaMode ? "bg-slate-900/60 border-slate-700/60" : "bg-gray-50 border-gray-200"
                    }`}>
                      <span className={`text-[9px] font-black uppercase block ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>ISO 9001</span>
                      <span className="text-2xl font-black text-blue-500">{hseReport.scoreIsoSemaine.iso9001}%</span>
                    </div>
                  </div>
                </div>
              )}
            </>
          ) : null}
        </div>
      )}

      {/* SOUS-ONGLET 5: PLANNING DE MAINTIEN ISO */}
      {activeSubTab === 'planning' && (
        <div className="space-y-8 animate-fadeIn">
          {/* SECTION A — Sélecteur de site */}
          <div className={`p-4 rounded-3xl border flex flex-col md:flex-row items-center justify-between gap-4 ${
            teslaMode ? "bg-slate-800/40 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
          }`}>
            <div className="flex items-center gap-2">
              <Calendar className="w-5 h-5 text-[#D4AF37]" />
              <h3 className={`text-sm font-black uppercase tracking-wider ${teslaMode ? "text-white" : "text-slate-900"}`}>
                CALENDRIER DES ÉCHÉANCES ET OBJECTIFS INTERNES ISO
              </h3>
            </div>
            <div className={`flex p-1.5 rounded-2xl border flex-wrap justify-center gap-1 ${
              teslaMode ? "bg-slate-900/80 border-slate-700/60" : "bg-gray-100 border-gray-200"
            }`}>
              {(['TOUS', ...SITES_LIST] as (Site | 'TOUS')[]).map((st) => (
                <button
                  key={st}
                  onClick={() => setPlanningSite(st)}
                  className={`px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                    planningSite === st
                      ? "bg-gradient-to-r from-[#B8960C] to-[#D4AF37] text-slate-950 font-black shadow-lg"
                      : teslaMode ? "text-slate-400 hover:text-white" : "text-gray-600 hover:text-slate-900"
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>
          </div>

          {/* SECTION B — Résumé en 4 cartes */}
          {(() => {
            const countEnRetard = planningEcheances.filter(e => e.statut === 'EN_RETARD').length;
            const countUrgent = planningEcheances.filter(e => e.statut === 'URGENT').length;
            const countAVenir = planningEcheances.filter(e => e.statut === 'A_VENIR').length;
            const countRealise = planningEcheances.filter(e => e.statut === 'REALISE').length;

            return (
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className={`p-5 rounded-3xl border backdrop-blur-md flex items-center justify-between ${
                  teslaMode ? "bg-rose-950/30 border-rose-800/50" : "bg-rose-50 border-rose-200"
                }`}>
                  <div>
                    <span className="text-[9px] font-black uppercase text-rose-500 tracking-widest block">EN RETARD</span>
                    <span className={`text-3xl font-black mt-1 block ${teslaMode ? "text-rose-300" : "text-rose-700"}`}>{countEnRetard}</span>
                  </div>
                  <div className="p-3 bg-rose-500/10 rounded-2xl border border-rose-500/20 text-rose-500 font-black">
                    🔴
                  </div>
                </div>

                <div className={`p-5 rounded-3xl border backdrop-blur-md flex items-center justify-between ${
                  countUrgent > 0
                    ? teslaMode ? "bg-amber-950/40 border-amber-800/60 animate-pulse" : "bg-amber-100 border-amber-300 animate-pulse"
                    : teslaMode ? "bg-amber-950/20 border-amber-800/40" : "bg-amber-50 border-amber-200"
                }`}>
                  <div>
                    <span className="text-[9px] font-black uppercase text-amber-500 tracking-widest block">URGENT</span>
                    <span className={`text-3xl font-black mt-1 block ${teslaMode ? "text-amber-300" : "text-amber-800"}`}>{countUrgent}</span>
                  </div>
                  <div className="p-3 bg-amber-500/10 rounded-2xl border border-amber-500/20 text-amber-500 font-black">
                    ⚠️
                  </div>
                </div>

                <div className={`p-5 rounded-3xl border backdrop-blur-md flex items-center justify-between ${
                  teslaMode ? "bg-slate-800/50 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
                }`}>
                  <div>
                    <span className={`text-[9px] font-black uppercase tracking-widest block ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>À VENIR</span>
                    <span className={`text-3xl font-black mt-1 block ${teslaMode ? "text-slate-200" : "text-slate-800"}`}>{countAVenir}</span>
                  </div>
                  <div className={`p-3 rounded-2xl border font-black ${
                    teslaMode ? "bg-slate-700/30 border-slate-600/30 text-slate-400" : "bg-gray-100 border-gray-200 text-gray-500"
                  }`}>
                    ⏱️
                  </div>
                </div>

                <div className={`p-5 rounded-3xl border backdrop-blur-md flex items-center justify-between ${
                  teslaMode ? "bg-emerald-950/30 border-emerald-800/50" : "bg-emerald-50 border-emerald-200"
                }`}>
                  <div>
                    <span className="text-[9px] font-black uppercase text-emerald-500 tracking-widest block">RÉALISÉ</span>
                    <span className={`text-3xl font-black mt-1 block ${teslaMode ? "text-emerald-300" : "text-emerald-800"}`}>{countRealise}</span>
                  </div>
                  <div className="p-3 bg-emerald-500/10 rounded-2xl border border-emerald-500/20 text-emerald-500 font-black">
                    ✓
                  </div>
                </div>
              </div>
            );
          })()}

          {/* SECTION C — Liste des échéances et objectifs internes */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4" /> ÉCHÉANCES ET OBJECTIFS INTERNES ({planningEcheances.length})
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {planningEcheances.map((ech) => {
                const ob = ech.obligation;

                let statutBadge = teslaMode ? "bg-slate-700/50 text-slate-300 border-slate-600" : "bg-gray-100 text-slate-700 border-gray-200";
                let statutLabel = "⏱️ À VENIR";
                if (ech.statut === 'EN_RETARD') {
                  statutBadge = "bg-red-900/50 text-red-400 border-red-700 animate-pulse";
                  statutLabel = "🔴 EN RETARD";
                } else if (ech.statut === 'URGENT') {
                  statutBadge = "bg-amber-900/50 text-amber-400 border-amber-700";
                  statutLabel = "⚠️ URGENT";
                } else if (ech.statut === 'REALISE') {
                  statutBadge = "bg-emerald-900/50 text-emerald-400 border-emerald-700";
                  statutLabel = "✓ RÉALISÉ";
                }

                return (
                  <div
                    key={ob.id}
                    className={`p-6 rounded-[2rem] border backdrop-blur-md flex flex-col justify-between space-y-4 transition-all shadow-lg ${
                      teslaMode
                        ? "bg-slate-800/50 border-slate-700/50 hover:border-slate-600/60"
                        : "bg-white border-gray-100 hover:border-gray-300 shadow-sm"
                    }`}
                  >
                    <div className="space-y-3">
                      {/* Badges norm & clause & freq */}
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <span className="px-2.5 py-1 bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 rounded-xl text-[10px] font-black uppercase">
                            {ob.norme}
                          </span>
                          <span className={`px-2.5 py-1 border rounded-xl text-[10px] font-black uppercase ${
                            teslaMode ? "bg-slate-700/60 text-slate-300 border-slate-600/60" : "bg-gray-100 text-slate-700 border-gray-200"
                          }`}>
                            Clause {ob.clause}
                          </span>
                          <span className={`px-2.5 py-1 border rounded-xl text-[10px] font-black uppercase ${
                            teslaMode ? "bg-indigo-950/50 text-indigo-300 border-indigo-700/50" : "bg-indigo-50 text-indigo-700 border-indigo-200"
                          }`}>
                            {ob.frequence}
                          </span>
                        </div>
                        <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase border ${statutBadge}`}>
                          {statutLabel}
                        </span>
                      </div>

                      {/* Title & Description */}
                      <div>
                        <h4 className={`text-base font-black tracking-tight ${teslaMode ? "text-white" : "text-slate-900"}`}>{ob.titre}</h4>
                        <p className={`text-xs font-medium mt-1 ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>{ob.description}</p>
                      </div>

                      {/* Echéance & Details */}
                      <div className={`p-3.5 rounded-2xl border space-y-1.5 text-xs ${
                        teslaMode ? "bg-slate-900/70 border-slate-700/60" : "bg-gray-50 border-gray-200"
                      }`}>
                        <div className="flex justify-between items-center">
                          <span className={`font-bold ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>Prochaine Échéance :</span>
                          <span className={`font-black ${teslaMode ? "text-white" : "text-slate-900"}`}>{ech.prochainEcheance} <span className={`text-[10px] font-normal ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>({ech.joursRestants}j)</span></span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className={`font-bold ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>Dernière Réalisation :</span>
                          <span className={`font-medium ${teslaMode ? "text-slate-300" : "text-slate-700"}`}>{ech.dernierRealise || 'Aucune donnée enregistrée'}</span>
                        </div>
                        <div className={`border-t pt-1.5 text-[11px] font-bold text-[#D4AF37] ${
                          teslaMode ? "border-slate-800" : "border-gray-200"
                        }`}>
                          ● {ech.detail}
                        </div>
                      </div>
                    </div>

                    {/* Bottom Module Badge & Link Button */}
                    <div className={`pt-2 border-t flex items-center justify-between gap-2 ${
                      teslaMode ? "border-slate-700/40" : "border-gray-100"
                    }`}>
                      <span className={`text-[10px] font-black uppercase flex items-center gap-1.5 ${
                        teslaMode ? "text-slate-400" : "text-gray-500"
                      }`}>
                        <span className="text-[#D4AF37]">Preuve :</span> {ob.moduleExcellence}
                      </span>
                      <button
                        onClick={() => onNavigate(ob.targetTab)}
                        className="px-3 py-1.5 bg-[#D4AF37]/10 hover:bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30 rounded-xl text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        → Aller au module
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* SECTION D — Ligne du temps annuelle */}
          <div className={`p-6 rounded-[2.5rem] border backdrop-blur-md shadow-xl space-y-4 ${
            teslaMode ? "bg-slate-800/50 border-slate-700/50" : "bg-white border-gray-100 shadow-sm"
          }`}>
            <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
              <Clock className="w-4 h-4" /> CALENDRIER ANNUEL SUIVI ET CONFORMITÉ ISO ({new Date().getFullYear()})
            </h3>
            <p className={`text-xs ${teslaMode ? "text-slate-400" : "text-slate-500"}`}>
              Statuts mensuels recalculés en continu sur les 12 mois de l'année. Le mois en cours est entouré d'un anneau doré.
            </p>

            {(() => {
              const now = new Date();
              const currentYear = now.getFullYear();
              const currentMonthIdx = now.getMonth();
              const monthNames = ["JAN", "FÉV", "MAR", "AVR", "MAI", "JUIN", "JUIL", "AOÛT", "SEP", "OCT", "NOV", "DÉC"];

              const auditsAll = db.getAudits();
              const sensibilisationsAll = db.getSensibilisations();
              const envMonitoringAll = db.getEnvMonitoring();

              return (
                <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-12 gap-3 pt-2">
                  {monthNames.map((mName, idx) => {
                    const isCurrent = idx === currentMonthIdx;
                    const isFuture = idx > currentMonthIdx;
                    const mKey = `${currentYear}-${String(idx + 1).padStart(2, '0')}`;

                    let statusColor = teslaMode ? "bg-slate-700 text-slate-400" : "bg-slate-200 text-slate-500";
                    let statusLabel = "À venir";

                    if (!isFuture) {
                      const mAudits = auditsAll.filter((a: any) => (planningSite === 'TOUS' || a.site === planningSite || a.chantier === planningSite) && a.date?.startsWith(mKey)).length;
                      const mSensib = sensibilisationsAll.filter((s: any) => (planningSite === 'TOUS' || s.site === planningSite || s.chantier === planningSite) && s.date?.startsWith(mKey)).length;
                      const mEnv = envMonitoringAll.filter(e => (planningSite === 'TOUS' || e.site === planningSite) && e.date?.startsWith(mKey)).length;

                      const totalActs = mAudits + mSensib + mEnv;
                      if (totalActs >= 6) {
                        statusColor = "bg-emerald-500 text-slate-950 font-black";
                        statusLabel = "Conforme";
                      } else if (totalActs >= 2) {
                        statusColor = "bg-amber-500 text-slate-950 font-black";
                        statusLabel = "Partiel";
                      } else {
                        statusColor = "bg-rose-500 text-white font-black";
                        statusLabel = "Insuffisant";
                      }
                    }

                    return (
                      <div
                        key={idx}
                        className={`p-3 rounded-2xl border flex flex-col items-center justify-between gap-2 text-center transition-all ${
                          teslaMode ? "bg-slate-900/60 border-slate-700/60" : "bg-slate-50 border-slate-200"
                        } ${
                          isCurrent
                            ? teslaMode
                              ? "ring-2 ring-[#D4AF37] ring-offset-2 ring-offset-slate-900 bg-slate-800/90"
                              : "ring-2 ring-[#D4AF37] ring-offset-2 ring-offset-white bg-[#D4AF37]/10"
                            : ""
                        }`}
                      >
                        <span className={`text-[10px] font-black uppercase ${
                          isCurrent
                            ? "text-[#D4AF37]"
                            : teslaMode ? "text-slate-300" : "text-slate-700"
                        }`}>
                          {mName}
                        </span>
                        <div className={`w-3.5 h-3.5 rounded-full ${statusColor} shadow-md`} />
                        <span className={`text-[8px] font-bold uppercase tracking-tighter ${
                          teslaMode ? "text-slate-400" : "text-slate-500"
                        }`}>
                          {isFuture ? "À venir" : statusLabel}
                        </span>
                      </div>
                    );
                  })}
                </div>
              );
            })()}
          </div>
        </div>
      )}

    </div>
  );
}


// Re-export modularized components for backwards-compatibility
export { DocumentFormModal, DocumentsModule } from "./DocumentsModule";
export { RevueDirectionSection, DirectionDashboard } from "./DirectionDashboard";
