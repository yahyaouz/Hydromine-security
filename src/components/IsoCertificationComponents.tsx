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

  async function generateAuditPdf() {
    setPdfLoading(true);
    try {
      let currentScores = scoresGroupe;
      if (!currentScores) {
        currentScores = await db.calculateAllIsoScores('TOUS', selectedMois);
        setScoresGroupe(currentScores);
      }

      if (!currentScores) {
        alert("Calculez d'abord les scores ISO avant de générer le dossier.");
        return;
      }

      await generateIsoAuditPdf({
        site: 'TOUS',
        selectedMois,
        scoresGroupe: currentScores,
        scoresHistory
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
          detail = `Obligation annuelle à réaliser avant le 31/12/${currentYear}`;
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

  // Fetch ISO scores for current month
  useEffect(() => {
    let isMounted = true;
    async function loadIsoData() {
      setLoading(true);
      setLoadError(null);
      try {
        const sites: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

        const [grp, ...siteResults] = await Promise.all([
          db.calculateAllIsoScores('TOUS', selectedMois),
          ...sites.map(s => db.calculateAllIsoScores(s, selectedMois))
        ]);

        if (!isMounted) return;

        setScoresGroupe(grp);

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
    if (clauseCode.includes('8.1.3') || clauseCode.includes('8.1')) {
      if (clauseCode.includes('8.1.3')) return { label: "→ Voir la gestion des changements (Clause 8.1.3)", tab: "changements" };
    }
    if (clauseCode.includes('7.5')) return { label: "→ Voir la gestion documentaire", tab: "documents" };
    if (clauseCode.includes('7.3') || clauseCode.includes('7.2')) return { label: "→ Voir les sensibilisations & culture", tab: "safety-culture" };
    if (clauseCode.includes('7.4')) return { label: "→ Voir les dialogues", tab: "meeting" };
    if (clauseCode.includes('9.2')) return { label: "→ Voir les audits", tab: "audit" };
    if (clauseCode.includes('6.1.2') || clauseCode.includes('6.1')) return { label: "→ Voir le registre des risques", tab: "risks" };
    if (clauseCode.includes('6.2')) return { label: "→ Voir les objectifs & cibles", tab: "objectifs" };
    if (clauseCode.includes('10.2') || clauseCode.includes('8.1') || clauseCode.includes('8.8')) return { label: "→ Voir le registre terrain", tab: "field-hub" };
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
    .slice(0, 4);

  const axesAmelioration = allGroupClauses
    .filter(c => c.pourcentage < 70)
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
      siteRecommendations.push("Intensifier les sensibilisations HSE — objectif 4/mois minimum");
    }
    if (findClauseScore(c45, '45001-9.2') < 70) {
      siteRecommendations.push("Planifier les audits terrain manquants avant fin de mois");
    }
    if (findClauseScore(c45, '45001-10.2') < 70) {
      siteRecommendations.push("Associer un plan d'action à chaque anomalie signalée");
    }
    if (findClauseScore(c45, '45001-8.8') < 50) {
      siteRecommendations.push("Encourager le signalement des quasi-accidents — zéro signalement ≠ zéro risque");
    }
    if (findClauseScore(c14, '14001-9.1') < 70) {
      siteRecommendations.push("Renseigner les relevés environnementaux hebdomadaires");
    }
    if (selectedSiteDetail === 'BOU-AZZER' && findClauseScore(c14, '14001-9.1') < 80) {
      siteRecommendations.push("⚠ Surveillance arsenic insuffisante — priorité absolue pour la conformité environnementale BOU-AZZER");
    }
  }

  const SITES_LIST: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

  return (
    <div className="space-y-8 pb-12">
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
                      ISO 14001:2015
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
                      ISO 9001:2015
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
                      SCORE DE CONFORMITÉ ISO — GROUPE EXCELLENCE HSE
                    </h3>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="text-4xl font-black text-[#D4AF37]">{consolidatedScore}%</span>
                    {consolidatedScore >= 85 && (
                      <span className="px-4 py-2 bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37] rounded-2xl text-[10px] font-black uppercase tracking-widest animate-pulse shadow-[0_0_20px_rgba(212,175,55,0.4)]">
                        ✓ GROUPE PRÊT POUR AUDIT ISO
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
                <div className={`pt-4 border-t flex flex-col sm:flex-row items-center justify-between gap-4 ${
                  teslaMode ? "border-slate-700/60" : "border-gray-200"
                }`}>
                  <div className="text-left space-y-0.5">
                    <span className="text-[10px] font-black uppercase tracking-widest text-[#D4AF37] block">
                      DOSSIER DE PREUVES POUR AUDITEUR CERTIFIÉ
                    </span>
                    <p className={`text-xs font-medium ${teslaMode ? "text-slate-300" : "text-gray-600"}`}>
                      Générez le dossier PDF officiel structuré par clause ISO avec toutes les preuves terrain et registres.
                    </p>
                  </div>

                  <button
                    onClick={generateAuditPdf}
                    disabled={pdfLoading}
                    className="w-full sm:w-auto px-6 py-3.5 bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500 hover:from-[#D4AF37] hover:to-amber-400 text-slate-950 font-black rounded-2xl text-xs uppercase tracking-widest shadow-xl hover:shadow-[#D4AF37]/30 transition-all cursor-pointer flex items-center justify-center gap-2 shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {pdfLoading ? (
                      <>
                        <RefreshCw className="w-4 h-4 animate-spin text-slate-950" />
                        <span>GÉNÉRATION EN COURS...</span>
                      </>
                    ) : (
                      <>
                        <FileDown className="w-4 h-4 text-slate-950" />
                        <span>📄 GÉNÉRER LE DOSSIER D'AUDIT ISO</span>
                      </>
                    )}
                  </button>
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

          {loading ? (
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

              {/* SECTION B — Détail clause par clause */}
              <div className="space-y-6">
                {[
                  { title: "ISO 45001:2018 — SANTÉ & SÉCURITÉ AU TRAVAIL", key: "ISO_45001", data: selectedSiteScores.iso45001 },
                  { title: "ISO 14001:2015 — MANAGEMENT ENVIRONNEMENTAL", key: "ISO_14001", data: selectedSiteScores.iso14001 },
                  { title: "ISO 9001:2015 — MANAGEMENT DE LA QUALITÉ", key: "ISO_9001", data: selectedSiteScores.iso9001 },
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
                CALENDRIER DES OBLIGATIONS ET ÉCHÉANCES ISO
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

          {/* SECTION C — Liste des obligations */}
          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
              <ClipboardCheck className="w-4 h-4" /> OBLIGATIONS D'AUDITABILITÉ CONTINU ({planningEcheances.length})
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
          <div className="bg-slate-800/50 p-6 rounded-[2.5rem] border border-slate-700/50 backdrop-blur-md shadow-xl space-y-4">
            <h3 className="text-xs font-black uppercase tracking-widest text-[#D4AF37] flex items-center gap-2">
              <Clock className="w-4 h-4" /> CALENDRIER ANNUEL SUIVI ET CONFORMITÉ ISO ({new Date().getFullYear()})
            </h3>
            <p className="text-xs text-slate-400">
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

                    let statusColor = "bg-slate-700 text-slate-400";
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
                        className={`p-3 rounded-2xl bg-slate-900/60 border border-slate-700/60 flex flex-col items-center justify-between gap-2 text-center transition-all ${
                          isCurrent ? "ring-2 ring-[#D4AF37] ring-offset-2 ring-offset-slate-900 bg-slate-800/90" : ""
                        }`}
                      >
                        <span className={`text-[10px] font-black uppercase ${isCurrent ? "text-[#D4AF37]" : "text-slate-300"}`}>
                          {mName}
                        </span>
                        <div className={`w-3.5 h-3.5 rounded-full ${statusColor} shadow-md`} />
                        <span className="text-[8px] font-bold text-slate-400 uppercase tracking-tighter">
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

interface DocumentFormModalProps {
  editingDoc: DocumentIso | null;
  template: DocumentTemplate | null;
  onClose: () => void;
  onSaved: () => void;
}

export function DocumentFormModal({ editingDoc, template, onClose, onSaved }: DocumentFormModalProps) {
  const isEditing = editingDoc !== null;
  const today = new Date().toISOString().split('T')[0];

  const defaultCategory: DocCategorie = editingDoc?.categorie ?? template?.categorie ?? 'PROCEDURE';
  const defaultNormeLabel = editingDoc?.normeLabel ?? template?.normeLabel ?? '';
  const defaultClauseId = editingDoc?.clauseId ?? template?.clauseId ?? '';
  const defaultSite: Site | 'TOUS' = editingDoc?.site ?? template?.site ?? 'TOUS';
  const defaultVersion = editingDoc?.version ?? template?.version ?? 'v1.0';
  const defaultStatut: DocStatut = editingDoc?.statut ?? 'EN_VIGUEUR';
  const defaultDateRev = editingDoc?.dateProchRevision ?? calculerDateRevision(today, template?.delaiRevisionMois ?? 12);
  const defaultResp = editingDoc?.responsable ?? template?.responsable ?? '';
  const defaultDesc = editingDoc?.description ?? template?.description ?? '';
  const defaultOblig = editingDoc?.obligatoire ?? template?.obligatoire ?? false;

  const [formData, setFormData] = useState({
    titre: editingDoc?.titre ?? template?.titre ?? '',
    categorie: defaultCategory,
    normeLabel: defaultNormeLabel,
    clauseId: defaultClauseId,
    site: defaultSite,
    version: defaultVersion,
    statut: defaultStatut,
    dateProchRevision: defaultDateRev,
    responsable: defaultResp,
    description: defaultDesc,
    obligatoire: defaultOblig,
  });

  const [fichierFile, setFichierFile] = useState<File | null>(null);
  const [fichierUrl, setFichierUrl] = useState<string | null>(editingDoc?.fichierUrl ?? null);
  const [fichierNom, setFichierNom] = useState<string | null>(editingDoc?.fichierNom ?? null);
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // ISO Clause Options derived from ISO_CLAUSES_MAP
  const clauseOptions = ISO_CLAUSES_MAP.map(c => {
    const normeClean = c.norme === 'ISO_45001' ? 'ISO 45001:2018' : c.norme === 'ISO_14001' ? 'ISO 14001:2015' : 'ISO 9001:2015';
    return {
      id: c.id,
      label: `${normeClean} — Clause ${c.clause} : ${c.titre}`,
      normeLabel: `${normeClean} — Clause ${c.clause}`,
    };
  });

  const uploadFichier = (file: File, docId: string): Promise<{ url: string; nom: string }> => {
    const extension = file.name.split('.').pop();
    const storageRef = ref(storage, `documents_iso/${docId}/${Date.now()}.${extension}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(Math.round(progress));
        },
        (error) => reject(error),
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setUploadProgress(null);
          resolve({ url, nom: file.name });
        }
      );
    });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setFormError(null);

    // Validation
    if (!formData.titre.trim()) {
      setFormError('Le titre du document est obligatoire.');
      return;
    }
    if (!formData.clauseId) {
      setFormError('Veuillez sélectionner une clause ISO.');
      return;
    }
    if (!formData.responsable.trim()) {
      setFormError('Le nom du responsable est obligatoire.');
      return;
    }
    if (!formData.dateProchRevision) {
      setFormError('La date de prochaine révision est obligatoire.');
      return;
    }

    if (fichierFile) {
      if (fichierFile.size > 10 * 1024 * 1024) {
        setFormError('Le fichier ne doit pas dépasser 10MB.');
        return;
      }
      const ext = fichierFile.name.split('.').pop()?.toLowerCase();
      if (!ext || !['pdf', 'doc', 'docx'].includes(ext)) {
        setFormError('Seuls les fichiers PDF et Word (.pdf, .doc, .docx) sont autorisés.');
        return;
      }
    }

    setFormLoading(true);
    try {
      const id = editingDoc?.id ?? crypto.randomUUID();
      let uploadedUrl = fichierUrl;
      let uploadedNom = fichierNom;

      if (fichierFile) {
        const result = await uploadFichier(fichierFile, id);
        uploadedUrl = result.url;
        uploadedNom = result.nom;
      }

      const docPayload = {
        ...formData,
        fichierUrl: uploadedUrl,
        fichierNom: uploadedNom,
        dateCreation: editingDoc?.dateCreation ?? today,
        dateDerniereRevision: today,
      };

      if (isEditing) {
        await db.updateDocumentIso(editingDoc.id, docPayload);
      } else {
        await db.addDocumentIso({ ...docPayload, id } as any);
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error('Erreur sauvegarde document ISO:', err);
      setFormError('Erreur lors de la sauvegarde du document. Veuillez réessayer.');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-[2rem] max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl relative text-slate-900 my-auto flex flex-col">
        {/* Top gradient accent line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#D4AF37] to-[#B8960C] shrink-0" />

        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#B8960C] border border-[#D4AF37]/40 text-[10px] font-black uppercase tracking-wider">
                {isEditing ? 'Édition ISO' : template ? 'Depuis Modèle ISO' : 'Création ISO'}
              </span>
            </div>
            <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 mt-1 flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-[#D4AF37]" />
              {isEditing
                ? 'Modifier le Document ISO'
                : template
                ? 'Créer un Document depuis Modèle'
                : 'Nouveau Document ISO'}
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={formLoading}
            className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          {formError && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* 1. Titre */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Titre du document <span className="text-amber-500">*</span>
            </label>
            <input
              type="text"
              maxLength={150}
              value={formData.titre}
              onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
              placeholder="ex: Procédure de purge et soutènement"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all"
            />
          </div>

          {/* 2 & 3. Catégorie & Site */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Catégorie */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Catégorie <span className="text-amber-500">*</span>
              </label>
              <select
                value={formData.categorie}
                onChange={(e) => setFormData({ ...formData, categorie: e.target.value as DocCategorie })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all cursor-pointer"
              >
                <option value="POLITIQUE">POLITIQUE</option>
                <option value="PROCEDURE">PROCÉDURE</option>
                <option value="PLAN_URGENCE">PLAN D'URGENCE</option>
                <option value="DIR">DIR (Identification Risques)</option>
                <option value="REGISTRE">REGISTRE</option>
                <option value="PLAN_PREVENTION">PLAN DE PRÉVENTION</option>
                <option value="FICHE_POSTE">FICHE DE POSTE</option>
                <option value="AUTRE">AUTRE</option>
              </select>
            </div>

            {/* Site */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Site concerné <span className="text-amber-500">*</span>
              </label>
              <select
                value={formData.site}
                onChange={(e) => setFormData({ ...formData, site: e.target.value as Site | 'TOUS' })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all cursor-pointer"
              >
                <option value="TOUS">TOUS LES SITES</option>
                <option value="SMI">SMI</option>
                <option value="OUMEJRANE">OUMEJRANE</option>
                <option value="KOUDIA">KOUDIA</option>
                <option value="OUANSIMI">OUANSIMI</option>
                <option value="BOU-AZZER">BOU-AZZER</option>
              </select>
            </div>
          </div>

          {/* Clause ISO Select */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Clause ISO associée <span className="text-amber-500">*</span>
            </label>
            <select
              value={formData.clauseId}
              onChange={(e) => {
                const val = e.target.value;
                const opt = clauseOptions.find(o => o.id === val);
                setFormData({
                  ...formData,
                  clauseId: val,
                  normeLabel: opt ? opt.normeLabel : formData.normeLabel
                });
              }}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all cursor-pointer"
            >
              <option value="">-- Sélectionner une clause ISO --</option>
              {clauseOptions.map(opt => (
                <option key={opt.id} value={opt.id}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* 4 & 5. Version & Responsable */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Version <span className="text-amber-500">*</span>
              </label>
              <input
                type="text"
                value={formData.version}
                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                placeholder="v1.0"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Responsable du document <span className="text-amber-500">*</span>
              </label>
              <input
                type="text"
                value={formData.responsable}
                onChange={(e) => setFormData({ ...formData, responsable: e.target.value })}
                placeholder="ex: Responsable HSE"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* 6 & 7. Statut & Date révision */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Statut du document <span className="text-amber-500">*</span>
              </label>
              <select
                value={formData.statut}
                onChange={(e) => setFormData({ ...formData, statut: e.target.value as DocStatut })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all cursor-pointer"
              >
                <option value="EN_VIGUEUR">EN VIGUEUR</option>
                <option value="EN_REVISION">EN RÉVISION</option>
                <option value="OBSOLETE">OBSOLÈTE</option>
                <option value="MANQUANT">MANQUANT</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Prochaine révision <span className="text-amber-500">*</span>
              </label>
              <input
                type="date"
                value={formData.dateProchRevision}
                onChange={(e) => setFormData({ ...formData, dateProchRevision: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Description / Périmètre
            </label>
            <textarea
              rows={3}
              maxLength={500}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Description synthétique des exigences du document..."
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all resize-none"
            />
          </div>

          {/* Document obligatoire checkbox */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <input
              type="checkbox"
              id="obligatoireCheck"
              checked={formData.obligatoire}
              onChange={(e) => setFormData({ ...formData, obligatoire: e.target.checked })}
              className="w-4 h-4 rounded text-[#D4AF37] focus:ring-[#D4AF37] bg-white border-slate-300 cursor-pointer"
            />
            <label htmlFor="obligatoireCheck" className="text-xs font-bold text-slate-700 cursor-pointer">
              Ce document est obligatoire pour la certification ISO / conformité réglementaire
            </label>
          </div>

          {/* File Upload Section */}
          <div className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <label className="text-xs font-bold text-[#B8960C] uppercase tracking-wider flex items-center gap-2">
              <Paperclip className="w-4 h-4" />
              Fichier attaché (PDF ou Word - Max 10 MB)
            </label>

            {fichierUrl && !fichierFile && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="truncate font-semibold">{fichierNom || 'Document joint'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => window.open(fichierUrl, '_blank')}
                  className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shrink-0"
                >
                  Consulter
                </button>
              </div>
            )}

            <div className="relative">
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setFichierFile(file);
                }}
                className="w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#D4AF37]/20 file:text-[#B8960C] hover:file:bg-[#D4AF37]/30 file:cursor-pointer cursor-pointer"
              />
            </div>

            {fichierFile && (
              <div className="text-xs text-emerald-600 font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Fichier sélectionné : {fichierFile.name} ({(fichierFile.size / (1024 * 1024)).toFixed(2)} MB)
              </div>
            )}

            {uploadProgress !== null && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-amber-700 font-bold">
                  <span>Envoi du fichier vers le cloud Storage...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden border border-amber-500/30">
                  <div
                    className="bg-gradient-to-r from-[#B8960C] to-[#D4AF37] h-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={formLoading}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={formLoading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all shadow-lg flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {formLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>{isEditing ? 'Enregistrer les modifications' : 'Créer le document'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function DocumentsModule() {
  const [activeView, setActiveView] = useState<'dashboard' | 'manquants'>('dashboard');
  const [filterSite, setFilterSite] = useState<Site | 'TOUS'>('TOUS');
  const [filterNorme, setFilterNorme] = useState<'TOUS' | 'ISO_45001' | 'ISO_14001' | 'ISO_9001'>('TOUS');
  const [filterStatut, setFilterStatut] = useState<DocStatut | 'TOUS' | 'A_REVISER'>('TOUS');
  const [documents, setDocuments] = useState<DocumentIso[]>([]);
  const [stats, setStats] = useState<ReturnType<typeof db.getDocumentsIsoStats> | null>(null);
  const [loading, setLoading] = useState(true);

  // States for form modal
  const [showForm, setShowForm] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DocumentIso | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);

  const currentUser = db.getCurrentUser();
  const isUserAdmin = !!(currentUser && (currentUser.role === 'ADMIN_HSE' || (currentUser as any).actualRole === 'SUPER_ADMIN' || (currentUser as any).actualRole === 'ADMIN' || (currentUser as any).role === 'SUPER_ADMIN'));

  const loadData = useCallback(() => {
    setLoading(true);
    const siteParam = filterSite === 'TOUS' ? undefined : filterSite;
    const docs = db.getDocumentsIso(siteParam);
    setDocuments(docs);
    setStats(db.getDocumentsIsoStats(siteParam));
    setLoading(false);
  }, [filterSite]);

  useEffect(() => {
    loadData();
    db.onChange(() => {
      loadData();
    });
  }, [loadData]);

  const handleDeleteDoc = async (docToDelete: DocumentIso) => {
    if (window.confirm(`Êtes-vous sûr de vouloir supprimer le document ISO "${docToDelete.titre}" ?`)) {
      try {
        await db.deleteDocumentIso(docToDelete.id);
        loadData();
      } catch (err) {
        console.error('Erreur lors de la suppression:', err);
        alert('Erreur lors de la suppression du document.');
      }
    }
  };

  // Compute missing templates
  const docsExistantsMap = db.getDocumentsIso().map(d => ({
    clauseId: d.clauseId,
    site: d.site,
    statut: d.statut
  }));
  const manquantsTemplates = getDocumentsManquants(docsExistantsMap, filterSite === 'TOUS' ? 'TOUS' : filterSite);

  // Today ISO date string
  const today = new Date().toISOString().split('T')[0];

  const getJoursRestants = (dateStr: string) => {
    if (!dateStr) return null;
    const t = new Date(today).getTime();
    const d = new Date(dateStr).getTime();
    if (isNaN(d)) return null;
    return Math.ceil((d - t) / (1000 * 3600 * 24));
  };

  // Filtered documents list
  const filteredDocuments = documents.filter(doc => {
    if (filterNorme !== 'TOUS') {
      if (filterNorme === 'ISO_45001' && !doc.normeLabel.includes('45001')) return false;
      if (filterNorme === 'ISO_14001' && !doc.normeLabel.includes('14001')) return false;
      if (filterNorme === 'ISO_9001' && !doc.normeLabel.includes('9001')) return false;
    }
    if (filterStatut !== 'TOUS') {
      if (filterStatut === 'A_REVISER') {
        const isOverdue = doc.statut === 'EN_VIGUEUR' && doc.dateProchRevision && doc.dateProchRevision < today;
        if (!isOverdue) return false;
      } else {
        if (doc.statut !== filterStatut) return false;
      }
    }
    return true;
  });

  // Sort filtered documents: MANQUANT first, then OBSOLETE, then EN_REVISION, then EN_VIGUEUR
  const statutRank: Record<string, number> = {
    'MANQUANT': 1,
    'OBSOLETE': 2,
    'EN_REVISION': 3,
    'EN_VIGUEUR': 4,
  };

  const sortedDocuments = [...filteredDocuments].sort((a, b) => {
    const rankA = statutRank[a.statut] || 99;
    const rankB = statutRank[b.statut] || 99;
    if (rankA !== rankB) return rankA - rankB;

    const dateA = a.dateProchRevision || '9999-12-31';
    const dateB = b.dateProchRevision || '9999-12-31';
    return dateA.localeCompare(dateB);
  });

  const renderStatutBadge = (doc: DocumentIso) => {
    const jours = getJoursRestants(doc.dateProchRevision);
    const isOverdue = doc.statut === 'EN_VIGUEUR' && jours !== null && jours < 0;

    if (isOverdue) {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
          À RÉVISER
        </span>
      );
    }

    switch (doc.statut) {
      case 'EN_VIGUEUR':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            EN VIGUEUR
          </span>
        );
      case 'OBSOLETE':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
            OBSOLÈTE
          </span>
        );
      case 'EN_REVISION':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            EN RÉVISION
          </span>
        );
      case 'MANQUANT':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-300 border-dashed">
            MANQUANT
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Banner */}
      <div
        className="p-8 rounded-[2.5rem] border border-amber-500/40 shadow-xl relative overflow-hidden text-slate-900"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-slate-900/60 text-amber-200 border border-[#D4AF37]/50 text-[10px] font-black uppercase tracking-widest backdrop-blur-sm">
                Module ISO Standard
              </span>
              <span className="px-3 py-1 rounded-full bg-white/90 text-slate-900 border border-[#D4AF37]/40 text-[10px] font-black uppercase tracking-widest backdrop-blur-md shadow-sm">
                {filterSite === 'TOUS' ? 'Tous les sites' : filterSite}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-white flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <FolderOpen className="w-7 h-7" />
              </div>
              <span>GESTION DOCUMENTAIRE ISO</span>
            </h1>
            <p className="text-xs sm:text-sm font-bold text-amber-100/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Gouvernance documentaire, fiches & procédures d'Excellence HSE
            </p>
          </div>

          <button
            onClick={() => {
              setEditingDoc(null);
              setSelectedTemplate(null);
              setShowForm(true);
            }}
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            ＋ Nouveau document
          </button>
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <DocumentFormModal
          editingDoc={editingDoc}
          template={selectedTemplate}
          onClose={() => {
            setShowForm(false);
            setEditingDoc(null);
            setSelectedTemplate(null);
          }}
          onSaved={() => {
            loadData();
          }}
        />
      )}

      {/* Internal navigation (Tableau de bord / Documents manquants) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <button
            onClick={() => setActiveView('dashboard')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
              activeView === 'dashboard'
                ? 'bg-[#D4AF37] text-slate-950 shadow-md font-extrabold'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            Tableau de bord
          </button>

          <button
            onClick={() => setActiveView('manquants')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
              activeView === 'manquants'
                ? 'bg-[#D4AF37] text-slate-950 shadow-md font-extrabold'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            Documents manquants ({manquantsTemplates.length})
          </button>
        </div>

        {/* Site Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full custom-scrollbar">
          {(['TOUS', 'SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'] as const).map(s => (
            <button
              key={s}
              onClick={() => setFilterSite(s)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                filterSite === s
                  ? 'bg-[#D4AF37] text-slate-950 shadow-md'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-amber-500/40 shadow-sm'
              }`}
            >
              {s === 'TOUS' ? 'TOUS LES SITES' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Content View 1 vs View 2 */}
      {activeView === 'dashboard' && (
        <div className="space-y-6">
          {/* SECTION A — 4 CARTE STATS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: EN VIGUEUR */}
            <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Conformes</span>
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-300">
                  <CheckCircle className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-black text-emerald-950">{stats?.enVigueur ?? 0}</div>
                <p className="text-xs text-emerald-700/90 mt-1 font-medium">Documents conformes</p>
              </div>
            </div>

            {/* Card 2: À RÉVISER */}
            <div className={`p-5 rounded-3xl bg-amber-50 border border-amber-200 text-amber-950 flex flex-col justify-between shadow-sm ${(stats?.aReviser ?? 0) > 0 ? 'animate-pulse' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">À Réviser</span>
                <div className="p-2 rounded-xl bg-amber-100 text-amber-700 border border-amber-300">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-black text-amber-950">{stats?.aReviser ?? 0}</div>
                <p className="text-xs text-amber-700/90 mt-1 font-medium">Révision dépassée</p>
              </div>
            </div>

            {/* Card 3: MANQUANTS */}
            <div className="p-5 rounded-3xl bg-red-50 border border-red-200 text-red-950 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-red-800">Manquants</span>
                <div className="p-2 rounded-xl bg-red-100 text-red-700 border border-red-300">
                  <AlertTriangle className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-black text-red-950">{stats?.manquants ?? 0}</div>
                <p className="text-xs text-red-700/90 mt-1 font-medium">Documents manquants</p>
              </div>
            </div>

            {/* Card 4: COMPLÉTUDE */}
            <div className="p-5 rounded-3xl bg-white border border-slate-200 text-slate-900 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#B8960C]">Complétude ISO</span>
                <div className="p-2 rounded-xl bg-[#D4AF37]/20 text-[#B8960C] border border-[#D4AF37]/30">
                  <Award className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="text-3xl font-black text-slate-900">{(stats?.tauxCompletude ?? 100)}%</div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      (stats?.tauxCompletude ?? 100) < 60
                        ? 'bg-red-500'
                        : (stats?.tauxCompletude ?? 100) < 85
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${stats?.tauxCompletude ?? 100}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 font-medium">Taux de complétude ISO</p>
              </div>
            </div>
          </div>

          {/* SECTION B — FILTRES + LISTE */}
          <div className="space-y-4">
            {/* Filter bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
              {/* Norme filter */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 custom-scrollbar">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider mr-1">Norme:</span>
                {[
                  { id: 'TOUS', label: 'Toutes' },
                  { id: 'ISO_45001', label: 'ISO 45001' },
                  { id: 'ISO_14001', label: 'ISO 14001' },
                  { id: 'ISO_9001', label: 'ISO 9001' },
                ].map(n => (
                  <button
                    key={n.id}
                    onClick={() => setFilterNorme(n.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      filterNorme === n.id
                        ? 'bg-[#D4AF37]/20 text-[#B8960C] border border-[#D4AF37]/50 font-bold'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    {n.label}
                  </button>
                ))}
              </div>

              {/* Statut filter */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 custom-scrollbar">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider mr-1">Statut:</span>
                {[
                  { id: 'TOUS', label: 'Tous' },
                  { id: 'EN_VIGUEUR', label: 'En vigueur' },
                  { id: 'A_REVISER', label: 'À réviser' },
                  { id: 'EN_REVISION', label: 'En révision' },
                  { id: 'OBSOLETE', label: 'Obsolète' },
                  { id: 'MANQUANT', label: 'Manquant' },
                ].map(s => (
                  <button
                    key={s.id}
                    onClick={() => setFilterStatut(s.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      filterStatut === s.id
                        ? 'bg-[#D4AF37]/20 text-[#B8960C] border border-[#D4AF37]/50 font-bold'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Document Cards List */}
            {loading ? (
              <div className="p-12 text-center rounded-3xl bg-white border border-slate-200 text-slate-500 shadow-sm animate-pulse">
                Chargement des documents...
              </div>
            ) : sortedDocuments.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-white border border-slate-200 text-slate-500 space-y-2 shadow-sm">
                <FileText className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                <p className="font-bold text-base text-slate-800">Aucun document trouvé avec ces critères</p>
                <p className="text-xs text-slate-500">Essayez de modifier les filtres de site, de norme ou de statut.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sortedDocuments.map(doc => {
                  const jours = getJoursRestants(doc.dateProchRevision);
                  return (
                    <div
                      key={doc.id}
                      className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-amber-500/50 transition-all flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md group relative overflow-hidden"
                    >
                      <div className="space-y-3">
                        {/* Badges row */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg text-[10px] font-black tracking-wider uppercase bg-[#D4AF37]/15 text-[#B8960C] border border-[#D4AF37]/30">
                            {doc.normeLabel}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider uppercase bg-slate-100 text-slate-700 border border-slate-200">
                            {doc.categorie}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider uppercase bg-blue-50 text-blue-700 border border-blue-200">
                            {doc.site === 'TOUS' ? 'TOUS LES SITES' : doc.site}
                          </span>
                        </div>

                        {/* Document Title */}
                        <h3 className="text-base font-black text-slate-900 group-hover:text-[#B8960C] transition-colors leading-snug">
                          {doc.titre}
                        </h3>

                        {/* Short description */}
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {doc.description}
                        </p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-slate-100 text-xs">
                        {/* Version & Responsable */}
                        <div className="flex items-center justify-between text-slate-600">
                          <span>Version : <strong className="text-slate-900">{doc.version}</strong></span>
                          <span>Responsable : <strong className="text-slate-900">{doc.responsable}</strong></span>
                        </div>

                        {/* Statut & Date/Days remaining */}
                        <div className="flex items-center justify-between">
                          <div>{renderStatutBadge(doc)}</div>
                          <div className="text-right">
                            {doc.dateProchRevision && (
                              <div className="text-[11px]">
                                <span className="text-slate-500">Révision : </span>
                                <span className="text-slate-800 font-mono font-semibold">{doc.dateProchRevision}</span>
                              </div>
                            )}
                            {jours !== null && (
                              <div className="text-[11px] font-bold mt-0.5">
                                {jours < 0 ? (
                                  <span className="text-red-600">⚠ {Math.abs(jours)} jours de retard</span>
                                ) : jours <= 30 ? (
                                  <span className="text-amber-600">{jours} jours restants</span>
                                ) : (
                                  <span className="text-slate-500">{jours} jours restants</span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                          {doc.fichierUrl && (
                            <button
                              onClick={() => window.open(doc.fichierUrl!, '_blank')}
                              className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <Paperclip className="w-3.5 h-3.5" />
                              Voir le fichier
                            </button>
                          )}
                          <button
                            onClick={() => {
                              setEditingDoc(doc);
                              setSelectedTemplate(null);
                              setShowForm(true);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            Modifier
                          </button>
                          {isUserAdmin && (
                            <button
                              onClick={() => handleDeleteDoc(doc)}
                              className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Supprimer
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Content View 2: DOCUMENTS MANQUANTS */}
      {activeView === 'manquants' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-red-50 border border-red-200 text-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div>
              <h2 className="text-lg font-black uppercase text-red-700 tracking-tight flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                DOCUMENTS MANQUANTS · Action requise
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Documents obligatoires selon la matrice d'exigence des normes ISO et réglementaires pour le site {filterSite === 'TOUS' ? 'Tous les sites' : filterSite}.
              </p>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-red-100 text-red-800 border border-red-200 font-bold text-xs shrink-0">
              {manquantsTemplates.length} document(s) à créer
            </span>
          </div>

          {manquantsTemplates.length === 0 ? (
            <div className="p-8 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-4 shadow-sm">
              <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
              <div>
                <h4 className="font-bold text-base text-emerald-950">✓ Tous les documents obligatoires sont présents</h4>
                <p className="text-xs text-emerald-800 mt-1">
                  Tous les documents réglementaires et clauses ISO sont dûment répertoriés pour le filtre site sélectionné ({filterSite === 'TOUS' ? 'Tous les sites' : filterSite}).
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {[
                { key: 'ISO 45001:2018', match: '45001' },
                { key: 'ISO 14001:2015', match: '14001' },
                { key: 'ISO 9001:2015', match: '9001' },
              ].map(normeItem => {
                const templates = manquantsTemplates.filter(t => t.normeLabel.includes(normeItem.match));
                if (templates.length === 0) return null;

                return (
                  <div key={normeItem.key} className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <h3 className="text-sm font-black text-[#B8960C] uppercase tracking-wider flex items-center gap-2">
                        <Award className="w-4 h-4" />
                        {normeItem.key}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
                        {templates.length} document(s) manquant(s)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {templates.map((tmpl, idx) => (
                        <div
                          key={idx}
                          className="p-6 rounded-3xl bg-white border border-red-200 flex flex-col justify-between space-y-4 shadow-sm"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-red-600 uppercase tracking-wider flex items-center gap-1.5">
                                <AlertTriangle className="w-4 h-4" />
                                Document manquant
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                Site : {tmpl.site}
                              </span>
                            </div>

                            <h4 className="text-base font-black text-slate-900">{tmpl.titre}</h4>

                            <p className="text-xs text-slate-600 leading-relaxed">{tmpl.description}</p>

                            <div className="flex flex-wrap gap-2 text-[11px] text-slate-700">
                              <span className="px-2 py-1 bg-slate-100 rounded border border-slate-200">
                                Clause : <strong>{tmpl.normeLabel}</strong>
                              </span>
                              <span className="px-2 py-1 bg-slate-100 rounded border border-slate-200">
                                Délai révision : <strong>tous les {tmpl.delaiRevisionMois} mois</strong>
                              </span>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex justify-end">
                            <button
                              onClick={() => {
                                setEditingDoc(null);
                                setSelectedTemplate(tmpl);
                                setShowForm(true);
                              }}
                              className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                              ＋ Créer ce document
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export function RevueDirectionSection({ user, onUpdateScores }: { user: any; onUpdateScores?: () => void }) {
  const [revues, setRevues] = useState<RevueDirection[]>([]);
  const [filterSite, setFilterSite] = useState<Site | 'TOUS'>('TOUS');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRevue, setEditingRevue] = useState<RevueDirection | null>(null);
  const [expandedRevueId, setExpandedRevueId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [activeFormTab, setActiveFormTab] = useState<'GENERAL' | 'ENTREES' | 'DECISIONS' | 'PIECES'>('GENERAL');

  // Form State
  const [formSite, setFormSite] = useState<Site | 'TOUS'>('TOUS');
  const [formPeriode, setFormPeriode] = useState('');
  const [formDateRevue, setFormDateRevue] = useState(new Date().toISOString().slice(0, 10));
  const [formResponsable, setFormResponsable] = useState(user?.displayName || user?.email || 'Direction HSE');
  const [formStatut, setFormStatut] = useState<'PLANIFIEE' | 'REALISEE' | 'CLOTUREE'>('REALISEE');
  const [formParticipants, setFormParticipants] = useState('');
  const [formSuiviActions, setFormSuiviActions] = useState('');
  const [formChangementsContexte, setFormChangementsContexte] = useState('');
  const [formPerfKpi, setFormPerfKpi] = useState('');
  const [formAudits, setFormAudits] = useState('');
  const [formSatisfaction, setFormSatisfaction] = useState('');
  const [formRessources, setFormRessources] = useState('');
  const [formOpportunites, setFormOpportunites] = useState('');
  const [formBesoinsChangement, setFormBesoinsChangement] = useState('');
  const [formDecisions, setFormDecisions] = useState<DecisionRevueDirection[]>([]);
  const [formFileUrl, setFormFileUrl] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string | null>(null);

  const loadRevues = useCallback(() => {
    const data = db.getRevuesDirection(filterSite);
    setRevues(data.sort((a, b) => new Date(b.dateRevue || 0).getTime() - new Date(a.dateRevue || 0).getTime()));
  }, [filterSite]);

  useEffect(() => {
    loadRevues();
  }, [loadRevues]);

  const resetForm = () => {
    setEditingRevue(null);
    setFormSite('TOUS');
    setFormPeriode(`${new Date().getFullYear()}-Q${Math.ceil((new Date().getMonth() + 1) / 3)}`);
    setFormDateRevue(new Date().toISOString().slice(0, 10));
    setFormResponsable(user?.displayName || user?.email || 'Direction HSE');
    setFormStatut('REALISEE');
    setFormParticipants('Membres de la Direction, Responsables HSE, Chefs de site');
    setFormSuiviActions('');
    setFormChangementsContexte('');
    setFormPerfKpi('');
    setFormAudits('');
    setFormSatisfaction('');
    setFormRessources('');
    setFormOpportunites('');
    setFormBesoinsChangement('');
    setFormDecisions([]);
    setFormFileUrl(null);
    setFormFileName(null);
    setUploadProgress(null);
    setActiveFormTab('GENERAL');
  };

  const handleOpenNew = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (r: RevueDirection) => {
    setEditingRevue(r);
    setFormSite(r.site || 'TOUS');
    setFormPeriode(r.periode || '');
    setFormDateRevue(r.dateRevue || new Date().toISOString().slice(0, 10));
    setFormResponsable(r.responsable || '');
    setFormStatut(r.statut || 'REALISEE');
    setFormParticipants(Array.isArray(r.participants) ? r.participants.join(', ') : (r.participants || ''));
    setFormSuiviActions(r.suiviActionsRevuePrecedente || '');
    setFormChangementsContexte(r.changementsContexteInterneExterne || '');
    setFormPerfKpi(r.performanceIndicateurs || '');
    setFormAudits(r.resultatsAudits || '');
    setFormSatisfaction(r.satisfactionPartiesInteressees || '');
    setFormRessources(r.adequationRessources || '');
    setFormOpportunites(r.opportunitesAmelioration || '');
    setFormBesoinsChangement(r.besoinsChangementSMQSE || '');
    setFormDecisions(r.decisions || []);
    setFormFileUrl(r.fichierCompteRenduUrl || null);
    setFormFileName(r.fichierCompteRenduNom || null);
    setUploadProgress(null);
    setActiveFormTab('GENERAL');
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.type !== 'application/pdf') {
      alert('Veuillez sélectionner un fichier au format PDF.');
      return;
    }

    const tempId = editingRevue ? editingRevue.id : `revue_${Date.now()}`;
    const storageRef = ref(storage, `revues_direction/${tempId}/${Date.now()}_${file.name}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        setUploadProgress(progress);
      },
      (error) => {
        console.error('Erreur téléversement compte-rendu PDF:', error);
        alert('Erreur lors du téléversement du fichier.');
        setUploadProgress(null);
      },
      async () => {
        const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
        setFormFileUrl(downloadUrl);
        setFormFileName(file.name);
        setUploadProgress(100);
      }
    );
  };

  const handleAddDecision = () => {
    setFormDecisions([
      ...formDecisions,
      { texte: '', responsable: '', delai: '', statut: 'EN_COURS' }
    ]);
  };

  const handleUpdateDecision = (index: number, field: keyof DecisionRevueDirection, value: string) => {
    const updated = [...formDecisions];
    updated[index] = { ...updated[index], [field]: value };
    setFormDecisions(updated);
  };

  const handleRemoveDecision = (index: number) => {
    setFormDecisions(formDecisions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const id = editingRevue ? editingRevue.id : `revue_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`;
    const participantsList = formParticipants.split(',').map(p => p.trim()).filter(Boolean);

    const payload: RevueDirection = {
      id,
      site: formSite,
      periode: formPeriode,
      dateRevue: formDateRevue,
      participants: participantsList,
      suiviActionsRevuePrecedente: formSuiviActions,
      changementsContexteInterneExterne: formChangementsContexte,
      performanceIndicateurs: formPerfKpi,
      resultatsAudits: formAudits,
      satisfactionPartiesInteressees: formSatisfaction,
      adequationRessources: formRessources,
      decisions: formDecisions,
      opportunitesAmelioration: formOpportunites,
      besoinsChangementSMQSE: formBesoinsChangement,
      responsable: formResponsable,
      statut: formStatut,
      fichierCompteRenduUrl: formFileUrl,
      fichierCompteRenduNom: formFileName,
      clauseIds: ['45001-9.3', '14001-9.3', '9001-9.3'],
      createdAt: editingRevue ? editingRevue.createdAt : new Date().toISOString(),
    };

    if (editingRevue) {
      await db.updateRevueDirection(id, payload);
    } else {
      await db.createRevueDirection(payload);
    }

    setIsModalOpen(false);
    resetForm();
    loadRevues();
    if (onUpdateScores) onUpdateScores();
  };

  const handleDelete = async (id: string) => {
    if (confirm("Êtes-vous sûr de vouloir supprimer cette Revue de Direction ? Cette action est irréversible.")) {
      await db.deleteRevueDirection(id);
      loadRevues();
      if (onUpdateScores) onUpdateScores();
    }
  };

  const handleToggleDecisionStatus = async (revue: RevueDirection, decisionIndex: number) => {
    const updatedDecisions = [...revue.decisions];
    const current = updatedDecisions[decisionIndex].statut;
    updatedDecisions[decisionIndex].statut = current === 'TERMINE' ? 'EN_COURS' : 'TERMINE';
    await db.updateRevueDirection(revue.id, { decisions: updatedDecisions });
    loadRevues();
    if (onUpdateScores) onUpdateScores();
  };

  return (
    <div className="space-y-4">
      {/* HEADER REVUE DE DIRECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-[2.5rem] bg-slate-800/50 border border-slate-700/50">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#D4AF37]" />
            <h2 className="text-sm font-black uppercase tracking-widest text-[#D4AF37]">
              REVUES DE DIRECTION (CLAUSE ISO 9.3)
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Revue périodique du système de management par la direction — Exigence obligatoire ISO 45001, 14001 & 9001
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={filterSite}
            onChange={(e) => setFilterSite(e.target.value as any)}
            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold px-3 py-2 rounded-xl focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="TOUS">Tous les sites</option>
            <option value="SMI">SMI</option>
            <option value="OUMEJRANE">Oumejrane</option>
            <option value="KOUDIA">Koudia</option>
            <option value="OUANSIMI">Ouansimi</option>
            <option value="BOU-AZZER">Bou-Azzer</option>
          </select>

          <button
            onClick={handleOpenNew}
            className="flex items-center gap-2 bg-[#D4AF37] hover:bg-[#B8960C] text-slate-950 font-black px-4 py-2 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nouvelle Revue
          </button>
        </div>
      </div>

      {/* LISTE DES REVUES */}
      {revues.length === 0 ? (
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 text-center space-y-3">
          <ClipboardCheck className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm text-slate-400 font-semibold">
            Aucune revue de direction enregistrée pour ce filtre.
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            La clause 9.3 exige une revue de direction au moins une fois par an (12 mois glissants) pour valider la conformité ISO.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {revues.map((r) => {
            const totalDecisions = r.decisions ? r.decisions.length : 0;
            const terminesCount = r.decisions ? r.decisions.filter(d => d.statut === 'TERMINE').length : 0;
            const ratioPct = totalDecisions > 0 ? Math.round((terminesCount / totalDecisions) * 100) : 100;
            const isExpanded = expandedRevueId === r.id;

            const badgeColor = r.statut === 'CLOTUREE' 
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
              : r.statut === 'REALISEE'
              ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
              : 'bg-amber-500/20 text-amber-400 border-amber-500/30';

            return (
              <div
                key={r.id}
                className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-md space-y-4 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${badgeColor}`}>
                        {r.statut}
                      </span>
                      <span className="text-xs font-black uppercase text-[#D4AF37] tracking-wider">
                        {r.site} {r.periode ? `· ${r.periode}` : ''}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      Revue tenue le {r.dateRevue || 'Date non précisée'}
                    </h3>
                    <p className="text-xs text-slate-400 flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      Animateur/Responsable : <strong className="text-slate-200">{r.responsable}</strong>
                      {r.participants && r.participants.length > 0 && (
                        <span>({r.participants.length} participant(s))</span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {r.fichierCompteRenduUrl && (
                      <a
                        href={r.fichierCompteRenduUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all"
                      >
                        <FileDown className="w-3.5 h-3.5 text-[#D4AF37]" />
                        Compte-Rendu PDF
                      </a>
                    )}
                    <button
                      onClick={() => handleOpenEdit(r)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                      title="Éditer"
                    >
                      <Edit className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => handleDelete(r.id)}
                      className="p-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-800/50 cursor-pointer"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => setExpandedRevueId(isExpanded ? null : r.id)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* SUIVI DÉCISIONS SUMMARY */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/50 p-4 rounded-2xl border border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Avancement des Décisions</span>
                    <div className="flex items-center gap-2 mt-1">
                      <strong className="text-white font-mono text-sm">{terminesCount} / {totalDecisions}</strong>
                      <span className="text-slate-400">({ratioPct}%)</span>
                    </div>
                  </div>
                  <div className="md:col-span-2 flex items-center">
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                      <div
                        className="bg-[#D4AF37] h-full transition-all duration-500"
                        style={{ width: `${ratioPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* CONTENU DÉTAILLÉ (COLLAPSIBLE) */}
                {isExpanded && (
                  <div className="space-y-4 pt-2 text-xs border-t border-slate-800">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {r.suiviActionsRevuePrecedente && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Suivi des actions précédentes :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.suiviActionsRevuePrecedente}</p>
                        </div>
                      )}
                      {r.changementsContexteInterneExterne && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Changements de contexte :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.changementsContexteInterneExterne}</p>
                        </div>
                      )}
                      {r.performanceIndicateurs && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Performance & KPIs :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.performanceIndicateurs}</p>
                        </div>
                      )}
                      {r.resultatsAudits && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Résultats des audits :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.resultatsAudits}</p>
                        </div>
                      )}
                      {r.opportunitesAmelioration && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Opportunités d'amélioration :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.opportunitesAmelioration}</p>
                        </div>
                      )}
                      {r.besoinsChangementSMQSE && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Besoins de changement du SMQSE :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.besoinsChangementSMQSE}</p>
                        </div>
                      )}
                    </div>

                    {/* DÉCISIONS LIST */}
                    {r.decisions && r.decisions.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <strong className="text-[#D4AF37] uppercase text-[11px] tracking-wider block">
                          Décisions et plan d'action de la revue ({r.decisions.length})
                        </strong>
                        <div className="space-y-2">
                          {r.decisions.map((dec, idx) => (
                            <div
                              key={idx}
                              className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800 gap-2"
                            >
                              <div className="space-y-0.5">
                                <p className="text-slate-200 font-semibold">{dec.texte}</p>
                                <p className="text-[11px] text-slate-400">
                                  Responsable: <strong className="text-slate-300">{dec.responsable || 'Non assigné'}</strong> · Délai: <strong className="text-slate-300">{dec.delai || 'Non fixé'}</strong>
                                </p>
                              </div>
                              <button
                                onClick={() => handleToggleDecisionStatus(r, idx)}
                                className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border shrink-0 cursor-pointer transition-all ${
                                  dec.statut === 'TERMINE'
                                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30'
                                    : 'bg-amber-500/20 text-amber-400 border-amber-500/40 hover:bg-amber-500/30'
                                }`}
                              >
                                {dec.statut === 'TERMINE' ? '✓ TERMINÉ' : 'EN COURS'}
                              </button>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL FORMULAIRE NOUVELLE / ÉDITION REVUE */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl text-white overflow-hidden my-auto">
            {/* MODAL HEADER */}
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-3">
                <ClipboardCheck className="w-6 h-6 text-[#D4AF37]" />
                <div>
                  <h3 className="text-base font-black uppercase tracking-wider text-[#D4AF37]">
                    {editingRevue ? 'Éditer la Revue de Direction' : 'Nouvelle Revue de Direction (Clause ISO 9.3)'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Saisie complète des données de la revue pour validation de conformité ISO
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* FORM TABS */}
            <div className="flex border-b border-slate-800 bg-slate-950/30 px-6 gap-2 overflow-x-auto text-xs font-bold uppercase tracking-wider">
              {[
                { id: 'GENERAL', label: '1. Général' },
                { id: 'ENTREES', label: '2. Entrées ISO' },
                { id: 'DECISIONS', label: '3. Décisions' },
                { id: 'PIECES', label: '4. Pièce Jointe PDF' },
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFormTab(tab.id as any)}
                  className={`py-3 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    activeFormTab === tab.id
                      ? 'border-[#D4AF37] text-[#D4AF37]'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* MODAL BODY */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* TAB 1: GENERAL */}
              {activeFormTab === 'GENERAL' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Site concerné *</label>
                    <select
                      value={formSite}
                      onChange={(e) => setFormSite(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="TOUS">TOUS les sites (Groupe)</option>
                      <option value="SMI">SMI</option>
                      <option value="OUMEJRANE">Oumejrane</option>
                      <option value="KOUDIA">Koudia</option>
                      <option value="OUANSIMI">Ouansimi</option>
                      <option value="BOU-AZZER">Bou-Azzer</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Période (ex: 2026-Q3) *</label>
                    <input
                      type="text"
                      required
                      value={formPeriode}
                      onChange={(e) => setFormPeriode(e.target.value)}
                      placeholder="Ex: 2026-Q3 ou Année 2026"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Date de réalisation *</label>
                    <input
                      type="date"
                      required
                      value={formDateRevue}
                      onChange={(e) => setFormDateRevue(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Statut *</label>
                    <select
                      value={formStatut}
                      onChange={(e) => setFormStatut(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="PLANIFIEE">PLANIFIÉE</option>
                      <option value="REALISEE">RÉALISÉE</option>
                      <option value="CLOTUREE">CLÔTURÉE</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Animateur / Responsable *</label>
                    <input
                      type="text"
                      required
                      value={formResponsable}
                      onChange={(e) => setFormResponsable(e.target.value)}
                      placeholder="Nom du responsable"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Participants (séparés par des virgules)</label>
                    <input
                      type="text"
                      value={formParticipants}
                      onChange={(e) => setFormParticipants(e.target.value)}
                      placeholder="Ex: Directeur Général, Responsable HSE, Chefs de site..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: ENTREES ISO */}
              {activeFormTab === 'ENTREES' && (
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">1. Suivi des actions de la revue précédente</label>
                    <textarea
                      rows={2}
                      value={formSuiviActions}
                      onChange={(e) => setFormSuiviActions(e.target.value)}
                      placeholder="Bilan de mise en œuvre des décisions de la précédente revue..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">2. Changements dans les enjeux internes & externes (Contexte)</label>
                    <textarea
                      rows={2}
                      value={formChangementsContexte}
                      onChange={(e) => setFormChangementsContexte(e.target.value)}
                      placeholder="Évolution de la réglementation, organisation, nouvelles exigences..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">3. Performance & Indicateurs HSE/Qualité</label>
                    <textarea
                      rows={2}
                      value={formPerfKpi}
                      onChange={(e) => setFormPerfKpi(e.target.value)}
                      placeholder="Statistiques TF1, TG, incidents, objectifs atteints..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">4. Résultats des audits internes & externes</label>
                    <textarea
                      rows={2}
                      value={formAudits}
                      onChange={(e) => setFormAudits(e.target.value)}
                      placeholder="Synthèse des constats, écarts et opportunités d'audits..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">5. Consultation parties intéressées & adéquation ressources</label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <textarea
                        rows={2}
                        value={formSatisfaction}
                        onChange={(e) => setFormSatisfaction(e.target.value)}
                        placeholder="Retours clients, communautés, autorités..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                      <textarea
                        rows={2}
                        value={formRessources}
                        onChange={(e) => setFormRessources(e.target.value)}
                        placeholder="Adéquation budget, personnel, matériel..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* TAB 3: DECISIONS */}
              {activeFormTab === 'DECISIONS' && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Opportunités d'amélioration identifiées</label>
                      <textarea
                        rows={2}
                        value={formOpportunites}
                        onChange={(e) => setFormOpportunites(e.target.value)}
                        placeholder="Axes d'amélioration retenus..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Besoins de changement du SMQSE</label>
                      <textarea
                        rows={2}
                        value={formBesoinsChangement}
                        onChange={(e) => setFormBesoinsChangement(e.target.value)}
                        placeholder="Modifications de la politique, objectifs, ressources..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[#D4AF37] font-bold uppercase tracking-wider text-xs">
                        Liste des Décisions & Actions d'Amélioration ({formDecisions.length})
                      </label>
                      <button
                        type="button"
                        onClick={handleAddDecision}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[#D4AF37] text-xs font-semibold border border-slate-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Ajouter une décision
                      </button>
                    </div>

                    {formDecisions.length === 0 ? (
                      <p className="text-slate-500 italic p-4 bg-slate-950 rounded-xl border border-slate-800 text-center">
                        Aucune décision ajoutée pour le moment.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {formDecisions.map((dec, idx) => (
                          <div key={idx} className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-mono text-[#D4AF37]">Décision #{idx + 1}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveDecision(idx)}
                                className="text-red-400 hover:text-red-300 p-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <input
                              type="text"
                              value={dec.texte}
                              onChange={(e) => handleUpdateDecision(idx, 'texte', e.target.value)}
                              placeholder="Libellé de la décision / action requise..."
                              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#D4AF37]"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={dec.responsable}
                                onChange={(e) => handleUpdateDecision(idx, 'responsable', e.target.value)}
                                placeholder="Responsable"
                                className="bg-slate-900 border border-slate-800 rounded-xl p-2 text-white focus:outline-none focus:border-[#D4AF37]"
                              />
                              <input
                                type="text"
                                value={dec.delai}
                                onChange={(e) => handleUpdateDecision(idx, 'delai', e.target.value)}
                                placeholder="Délai / Échéance"
                                className="bg-slate-900 border border-slate-800 rounded-xl p-2 text-white focus:outline-none focus:border-[#D4AF37]"
                              />
                              <select
                                value={dec.statut}
                                onChange={(e) => handleUpdateDecision(idx, 'statut', e.target.value as any)}
                                className="bg-slate-900 border border-slate-800 rounded-xl p-2 text-white focus:outline-none focus:border-[#D4AF37]"
                              >
                                <option value="EN_COURS">EN COURS</option>
                                <option value="TERMINE">TERMINÉ</option>
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: PIECES */}
              {activeFormTab === 'PIECES' && (
                <div className="space-y-4 text-xs">
                  <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-4 text-center">
                    <Paperclip className="w-8 h-8 text-[#D4AF37] mx-auto" />
                    <div>
                      <h4 className="font-bold text-white">Compte-Rendu Officiel de la Revue (PDF)</h4>
                      <p className="text-slate-400 text-xs mt-1">
                        Téléversez le procès-verbal ou compte-rendu signé en PDF.
                      </p>
                    </div>

                    {formFileName && (
                      <div className="p-3 bg-slate-900 rounded-xl border border-slate-700 flex items-center justify-between text-left">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <FileText className="w-4 h-4 text-[#D4AF37] shrink-0" />
                          <span className="text-slate-200 font-mono truncate">{formFileName}</span>
                        </div>
                        {formFileUrl && (
                          <a
                            href={formFileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#D4AF37] underline text-[11px] shrink-0"
                          >
                            Voir
                          </a>
                        )}
                      </div>
                    )}

                    {uploadProgress !== null && (
                      <div className="space-y-1">
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                          <div className="bg-[#D4AF37] h-full transition-all" style={{ width: `${uploadProgress}%` }} />
                        </div>
                        <span className="text-[10px] text-slate-400">{uploadProgress}% téléversé</span>
                      </div>
                    )}

                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[#D4AF37] border border-slate-700 font-bold cursor-pointer transition-all">
                      <Upload className="w-4 h-4" />
                      {formFileName ? 'Remplacer le fichier PDF' : 'Sélectionner le PDF'}
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* MODAL FOOTER */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#B8960C] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg transition-all"
                >
                  {editingRevue ? 'Enregistrer les modifications' : 'Créer la Revue de Direction'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function DirectionDashboard({ user }: { user: any }) {
  const SITES: Site[] = ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'];
  const currentMonth = new Date().toISOString().slice(0, 7);

  const [isoGroupe, setIsoGroupe] = useState<{
    iso45001: IsoScoreResult;
    iso14001: IsoScoreResult;
    iso9001: IsoScoreResult;
  } | null>(null);

  const [isoHistory, setIsoHistory] = useState<{
    mois: string;
    score45001: number;
    score14001: number;
    score9001: number;
  }[]>([]);

  const [loading, setLoading] = useState(true);
  const [pageLoadTime] = useState(new Date());
  const [currentTime, setCurrentTime] = useState(new Date());

  const fusionnerHistorique = (
    h45001: IsoScoreResult[],
    h14001: IsoScoreResult[],
    h9001: IsoScoreResult[]
  ) => {
    const moisMap: Record<string, { score45001: number; score14001: number; score9001: number }> = {};

    const registerItem = (item: IsoScoreResult, key: 'score45001' | 'score14001' | 'score9001') => {
      if (!item) return;
      const m = item.moisAnnee || item.period || item.calculatedAt?.slice(0, 7) || currentMonth;
      if (!moisMap[m]) {
        moisMap[m] = { score45001: 0, score14001: 0, score9001: 0 };
      }
      moisMap[m][key] = Math.round(item.pourcentage || 0);
    };

    (h45001 || []).forEach(item => registerItem(item, 'score45001'));
    (h14001 || []).forEach(item => registerItem(item, 'score14001'));
    (h9001 || []).forEach(item => registerItem(item, 'score9001'));

    return Object.keys(moisMap)
      .sort()
      .map(m => ({
        mois: m,
        score45001: moisMap[m].score45001,
        score14001: moisMap[m].score14001,
        score9001: moisMap[m].score9001,
      }));
  };

  const loadIsoScores = useCallback(async () => {
    try {
      const [scores, hist45001, hist14001, hist9001] = await Promise.all([
        db.calculateAllIsoScores('TOUS', currentMonth),
        db.getIsoScoreHistory('TOUS', 'ISO_45001', 3),
        db.getIsoScoreHistory('TOUS', 'ISO_14001', 3),
        db.getIsoScoreHistory('TOUS', 'ISO_9001', 3),
      ]);
      setIsoGroupe(scores);
      setIsoHistory(fusionnerHistorique(hist45001 || [], hist14001 || [], hist9001 || []));
    } catch (err) {
      console.error("Erreur chargement scores ISO Direction:", err);
    }
  }, [currentMonth]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadIsoScores().finally(() => {
      if (active) setLoading(false);
    });

    const timerClock = setInterval(() => {
      setCurrentTime(new Date());
    }, 60 * 1000);

    const timerIso = setInterval(() => {
      loadIsoScores();
    }, 5 * 60 * 1000);

    return () => {
      active = false;
      clearInterval(timerClock);
      clearInterval(timerIso);
    };
  }, [loadIsoScores]);

  // Synchronous calculations for Bloc 1 and Bloc 3
  const sitesData = SITES.map(site => {
    const score = db.getSafetyScore(site);
    const tf1 = db.getTF1(site);
    const tg = db.getTG(site);
    const jours = db.getDaysSinceLastAccident(site);
    const anomaliesOuvertes = db.getAnomalies()
      .filter(a => a.site === site && a.statut !== 'RESOLU').length;
    const evenementsSite = db.getEvenements()
      .filter(e => e.site === site)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const dernierEvenement = evenementsSite[0] || null;

    const hasSufficientData = score > 0 || anomaliesOuvertes > 0 ||
      db.getSensibilisations().some(s => s.site === site);

    let status: 'VERT' | 'AMBER' | 'ROUGE' | 'EN_ATTENTE' = 'VERT';
    if (!hasSufficientData) {
      status = 'EN_ATTENTE';
    } else if (score < 60 || tf1 > 10 || anomaliesOuvertes > 5) {
      status = 'ROUGE';
    } else if (score < 75 || tf1 > 5 || anomaliesOuvertes > 2) {
      status = 'AMBER';
    }

    return { site, score, tf1, tg, jours, anomaliesOuvertes, dernierEvenement, hasSufficientData, status };
  });

  // Alertes pour Bloc 3
  const alertes: { niveau: 'CRITIQUE' | 'URGENT' | 'ATTENTION'; texte: string }[] = [];

  const accidentsMois = db.getEvenements().filter(e =>
    e.type === 'ACCIDENT' && e.date?.startsWith(currentMonth)
  );
  if (accidentsMois.length > 0) {
    alertes.push({
      niveau: 'CRITIQUE',
      texte: `${accidentsMois.length} accident(s) ce mois — action immédiate requise`
    });
  }

  const capaEnRetard = db.getPlanActions().filter(p => {
    if (p.statut === 'TERMINE') return false;
    if (!p.delai) return false;
    const delaiTime = new Date(p.delai).getTime();
    if (isNaN(delaiTime)) return false;
    const joursDepasse = Math.floor((Date.now() - delaiTime) / 86400000);
    return joursDepasse > 15;
  });
  if (capaEnRetard.length > 0) {
    alertes.push({
      niveau: 'URGENT',
      texte: `${capaEnRetard.length} plan(s) d'action en retard de plus de 15 jours`
    });
  }

  const docsStats = db.getDocumentsIsoStats();
  if (docsStats.manquants > 0) {
    alertes.push({
      niveau: 'ATTENTION',
      texte: `${docsStats.manquants} document(s) ISO manquant(s) — compléter le registre documentaire`
    });
  }
  if (docsStats.aReviser > 0) {
    alertes.push({
      niveau: 'ATTENTION',
      texte: `${docsStats.aReviser} document(s) avec date de révision dépassée`
    });
  }

  if (isoGroupe && isoGroupe.iso45001.pourcentage < 70) {
    alertes.push({
      niveau: 'ATTENTION',
      texte: `Conformité ISO 45001 insuffisante : ${isoGroupe.iso45001.pourcentage}%`
    });
  }

  const priorityMap = { CRITIQUE: 1, URGENT: 2, ATTENTION: 3 };
  alertes.sort((a, b) => priorityMap[a.niveau] - priorityMap[b.niveau]);
  const displayedAlerts = alertes.slice(0, 5);

  const isAllIsoReady = isoGroupe &&
    isoGroupe.iso45001.pourcentage >= 85 &&
    isoGroupe.iso14001.pourcentage >= 85 &&
    isoGroupe.iso9001.pourcentage >= 85;

  if (loading) {
    return (
      <div className="space-y-6 pb-12 bg-white text-slate-900 p-6 rounded-3xl min-h-screen border border-slate-200">
        <div className="h-28 bg-slate-100 rounded-3xl border border-slate-200 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-48 bg-slate-100 rounded-3xl border border-slate-200 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-slate-100 rounded-3xl border border-slate-200 animate-pulse" />
          <div className="h-64 bg-slate-100 rounded-3xl border border-slate-200 animate-pulse" />
        </div>
        <div className="h-64 bg-slate-100 rounded-3xl border border-slate-200 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 bg-slate-50/50 text-slate-900 p-2 sm:p-4 rounded-3xl min-h-screen">
      {/* HEADER BANNER - IDENTIQUE AUX AUTRES MODULES DE LA PLATEFORME */}
      <div
        className="p-6 sm:p-8 rounded-[2.5rem] border border-[#D4AF37]/40 shadow-lg relative overflow-hidden text-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-6"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-3">
            <img src={excellenceLogo} alt="Excellence Logo" className="h-9 object-contain" />
            <span className="px-3 py-1 rounded-full bg-[#D4AF37]/20 text-[#B8960C] border border-[#D4AF37]/40 text-[10px] font-black uppercase tracking-widest backdrop-blur-md">
              EXCELLENCE HSE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-900 flex items-center gap-3">
            <BarChart2 className="w-8 h-8 text-[#B8960C]" />
            TABLEAU DE BORD DIRECTION
          </h1>
          <p className="text-slate-700 text-sm font-semibold">
            Bonjour, <span className="text-slate-900 font-bold">{user?.name || 'Directeur'}</span> · Pilotage stratégique groupe
          </p>
        </div>

        <div className="text-right space-y-1 relative z-10 self-start md:self-auto bg-white/85 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="text-xs text-slate-600 font-mono capitalize">
            {currentTime.toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          <div className="text-2xl font-black text-[#B8960C] font-mono">
            {currentTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500" />
      </div>

      {/* BLOC 1 — STATUT DES 5 CHANTIERS */}
      <div className="space-y-4">
        <h2 className="text-sm font-black uppercase tracking-wider text-[#B8960C] flex items-center gap-2">
          <Activity className="w-4 h-4" />
          ÉTAT DES CHANTIERS · MOIS EN COURS
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 overflow-x-auto pb-2">
          {sitesData.map((item) => {
            if (item.status === 'EN_ATTENTE') {
              return (
                <div
                  key={item.site}
                  className="p-5 rounded-3xl bg-white border border-slate-200 text-slate-600 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-slate-300 shrink-0" />
                      <span className="text-xs font-black uppercase text-slate-700">{item.site}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
                      EN ATTENTE
                    </span>
                  </div>
                  <div className="py-6 text-center">
                    <p className="text-xs text-slate-400 font-medium italic">
                      En attente de données terrain
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 text-center">
                    Chantier inactif
                  </div>
                </div>
              );
            }

            const badgeStyle = item.status === 'ROUGE'
              ? 'bg-red-50 text-red-800 border-red-200'
              : item.status === 'AMBER'
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200';

            const dotBg = item.status === 'ROUGE'
              ? 'bg-red-500'
              : item.status === 'AMBER'
              ? 'bg-amber-500'
              : 'bg-emerald-500';

            const borderClass = item.status === 'ROUGE'
              ? 'border-red-300 shadow-red-100'
              : item.status === 'AMBER'
              ? 'border-amber-300 shadow-amber-100'
              : 'border-slate-200 hover:border-emerald-300';

            const progressBarBg = item.score >= 75
              ? 'bg-emerald-500'
              : item.score >= 60
              ? 'bg-amber-500'
              : 'bg-red-500';

            return (
              <div
                key={item.site}
                className={`p-5 rounded-3xl bg-white border ${borderClass} flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-all`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${dotBg} shrink-0`} />
                      <span className="text-xs font-black uppercase text-slate-900 tracking-wider">{item.site}</span>
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${badgeStyle}`}>
                      {item.status}
                    </span>
                  </div>

                  {/* Score Sécurité */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 text-[11px] font-medium">Score Sécurité</span>
                      <span className="font-black text-slate-900">{item.score}/100</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/80">
                      <div className={`h-full ${progressBarBg} transition-all duration-500`} style={{ width: `${item.score}%` }} />
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1.5 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 block text-[10px] font-semibold">TF1</span>
                      <strong className="text-slate-800 font-mono text-xs">{item.tf1.toFixed(1)}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] font-semibold">TG</span>
                      <strong className="text-slate-800 font-mono text-xs">{item.tg.toFixed(1)}</strong>
                    </div>
                  </div>

                  <div className="space-y-1 text-[11px] pt-1.5 border-t border-slate-100">
                    <div className="flex justify-between text-slate-700">
                      <span className="text-slate-500 font-medium">Sans accident :</span>
                      <span className="font-bold font-mono text-emerald-700">{item.jours}j</span>
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span className="text-slate-500 font-medium">Anomalies ouvertes :</span>
                      <span className={`font-bold font-mono ${item.anomaliesOuvertes > 2 ? 'text-amber-700' : 'text-slate-800'}`}>
                        {item.anomaliesOuvertes}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dernier événement */}
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-500 truncate">
                  <span className="text-slate-400 block font-semibold uppercase">Dernier événement :</span>
                  {item.dernierEvenement ? (
                    <span className="text-slate-700 font-semibold">
                      {item.dernierEvenement.type} ({item.dernierEvenement.date})
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">Aucun</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BLOC 2 — CONFORMITÉ ISO GROUPE */}
      <div className="space-y-4">
        <h2 className="text-sm font-black uppercase tracking-wider text-[#B8960C] flex items-center gap-2">
          <Award className="w-4 h-4" />
          CONFORMITÉ ISO · GROUPE CONSOLIDÉ
        </h2>

        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
          {!isoGroupe ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
              {[1, 2, 3].map(i => (
                <div key={i} className="flex flex-col items-center justify-center p-6 space-y-3 animate-pulse">
                  <div className="w-24 h-24 rounded-full border-4 border-slate-200 bg-slate-100" />
                  <div className="h-4 w-20 bg-slate-200 rounded" />
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { norme: 'ISO 45001', score: isoGroupe.iso45001 },
                { norme: 'ISO 14001', score: isoGroupe.iso14001 },
                { norme: 'ISO 9001', score: isoGroupe.iso9001 },
              ].map(({ norme, score }) => {
                const pct = Math.round(score.pourcentage || 0);
                const strokeColor = pct >= 85 ? '#D4AF37' : pct >= 70 ? '#F59E0B' : '#EF4444';
                const circumference = 2 * Math.PI * 40;
                const dashoffset = circumference * (1 - pct / 100);

                return (
                  <div key={norme} className="flex flex-col items-center justify-center p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80">
                    <div className="relative w-28 h-28 flex items-center justify-center">
                      <svg width={112} height={112} className="transform -rotate-90">
                        <circle cx={56} cy={56} r={40} stroke="#e2e8f0" strokeWidth={10} fill="transparent" />
                        <circle
                          cx={56}
                          cy={56}
                          r={40}
                          stroke={strokeColor}
                          strokeWidth={10}
                          fill="transparent"
                          strokeDasharray={circumference}
                          strokeDashoffset={dashoffset}
                          strokeLinecap="round"
                          className="transition-all duration-1000 ease-out"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-black text-slate-900">{pct}%</span>
                      </div>
                    </div>
                    <h3 className="mt-3 text-xs font-black uppercase text-[#B8960C] tracking-wider">{norme}</h3>
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5">{score.scoreTotal} / {score.pointsMax} pts</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Banner Audit Status */}
          <div className="pt-4 border-t border-slate-100 text-center">
            {isAllIsoReady ? (
              <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D4AF37]/15 text-[#B8960C] border border-[#D4AF37]/40 font-black text-xs uppercase tracking-wider shadow-sm animate-pulse">
                <CheckCircle className="w-4 h-4 text-[#B8960C]" />
                ✓ GROUPE PRÊT POUR AUDIT ISO
              </span>
            ) : (
              <span className="text-xs text-slate-600 font-semibold tracking-wide">
                Seuil pour audit : <strong className="text-[#B8960C]">85/100</strong> sur l'ensemble des 3 normes
              </span>
            )}
          </div>
        </div>
      </div>

      {/* BLOC 3 — POINTS D'ATTENTION */}
      <div className="space-y-4">
        <h2 className="text-sm font-black uppercase tracking-wider text-[#B8960C] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          POINTS D'ATTENTION
        </h2>

        {displayedAlerts.length === 0 ? (
          <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold text-sm flex items-center gap-3 shadow-sm">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>✓ Aucun point d'attention — Situation sous contrôle</span>
          </div>
        ) : (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
            {displayedAlerts.map((alt, idx) => {
              const badgeClass = alt.niveau === 'CRITIQUE'
                ? 'bg-red-100 text-red-800 border-red-200'
                : alt.niveau === 'URGENT'
                ? 'bg-amber-100 text-amber-800 border-amber-200'
                : 'bg-slate-100 text-slate-800 border-slate-200';

              return (
                <div key={idx} className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
                  <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border shrink-0 ${badgeClass}`}>
                    {alt.niveau}
                  </span>
                  <span className="text-sm font-semibold text-slate-800 leading-snug">
                    {alt.texte}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* BLOC 4 — TENDANCE ISO 3 MOIS */}
      <div className="space-y-4">
        <h2 className="text-sm font-black uppercase tracking-wider text-[#B8960C] flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          ÉVOLUTION DE LA CONFORMITÉ ISO · 3 DERNIERS MOIS
        </h2>

        {isoHistory.length < 2 ? (
          <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center space-y-2 shadow-sm">
            <p className="text-sm font-semibold text-slate-700">
              Le graphique s'activera à partir du 2ème mois de données.
            </p>
            <p className="text-xs text-slate-500 font-mono">
              Mois actuel : {new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        ) : (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={isoHistory} margin={{ top: 15, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.8} />
                <XAxis
                  dataKey="mois"
                  stroke="#64748b"
                  fontSize={11}
                  tickFormatter={(m) => {
                    const parts = m.split('-');
                    if (parts.length === 2) {
                      const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, 1);
                      return date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
                    }
                    return m;
                  }}
                />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} />
                <Tooltip
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '1rem',
                    color: '#0f172a',
                    fontSize: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <ReferenceLine
                  y={85}
                  stroke="#B8960C"
                  strokeDasharray="4 2"
                  label={{ value: 'Seuil audit (85%)', fill: '#B8960C', fontSize: 10, position: 'top' }}
                />
                <Line type="monotone" dataKey="score45001" name="ISO 45001" stroke="#D4AF37" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="score14001" name="ISO 14001" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="score9001" name="ISO 9001" stroke="#3B82F6" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* REVUE DE DIRECTION (ISO CLAUSE 9.3) */}
      <RevueDirectionSection user={user} onUpdateScores={loadIsoScores} />

      {/* FOOTER */}
      <div className="pt-6 border-t border-slate-200 text-center text-xs text-slate-500 font-medium">
        Données chargées à {pageLoadTime.toLocaleTimeString('fr-FR')} · Excellence HSE · Confidentiel Direction
      </div>
    </div>
  );
}

