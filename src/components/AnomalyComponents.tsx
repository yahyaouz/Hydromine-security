import { compressImage } from "./SettingsModule";
import React, { useState, useEffect, useRef } from "react";
import {
  AlertTriangle, CheckCircle, Plus, Filter, Search, FileDown, ClipboardCheck, Activity,
  Camera, Edit, Calendar, X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Site, Travailleur, Anomaly } from "../types";
import { db } from "../lib/db";
import { sanitizeInput, validateImageFile } from "../lib/security";
import { PDFDownloadLink } from "./PDFDownloadLink";
import { generateAnomalyPDF, generateDailyAnomalyPDF } from "../lib/pdf";
import { Pagination } from "./CommonUI";
import { getTodayLocalDateString, getCurrentLocalTimeString } from "../lib/dateUtils";
import { seesAllSites, canWriteData } from "../lib/permissions";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
// ---------- Aides (heure LOCALE, jamais UTC) ----------
const parseLocalDay = (d?: string): Date | null => {
  const parts = (d || "").split("T")[0].split("-").map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  return new Date(parts[0], parts[1] - 1, parts[2]);
};

const formatLocalDay = (d: Date): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const addDaysLocal = (nb: number): string => {
  const n = new Date();
  return formatLocalDay(new Date(n.getFullYear(), n.getMonth(), n.getDate() + nb));
};

// Référence séquentielle par chantier et par année : ANO-SMI-2026-001, -002, ...
// `refsEnAttente` = références déjà attribuées dans la séance de saisie en cours.
const nextAnomalyRef = (site: string, refsEnAttente: string[] = []): string => {
  const year = new Date().getFullYear();
  const prefix = `ANO-${site}-${year}-`;
  let max = 0;
  [...db.getAnomalies().map((a) => a.ref), ...refsEnAttente].forEach((r) => {
    if (typeof r === "string" && r.startsWith(prefix)) {
      const num = parseInt(r.slice(prefix.length), 10);
      if (!isNaN(num) && num > max) max = num;
    }
  });
  return `${prefix}${String(max + 1).padStart(3, "0")}`;
};

const CATEGORIES_COMPTEURS = [
  "Soutènement", "Chute de blocs", "Électricité", "Incendie", "Engins", "Explosifs", "Ventilation",
  "Qualité", "Production", "Matériel", "Équipement", "Environnement",
];

// Catégories pour lesquelles la cause de la non-conformité est exigée à la résolution (ISO 14001 / 9001 §10.2 b)
// Catégories métier de sécurité (S&ST) dans la mine
const CATEGORIES_SST = ["Chute de blocs", "Soutènement", "Électricité", "Incendie", "Engins", "Explosifs", "Ventilation"];
// La cause est exigée pour toutes les normes, sécurité incluse (ISO 45001 §10.2 b 2 : rechercher et analyser les causes)
const CATEGORIES_CAUSE = ["Environnement", "ENV", "Qualité", "Production", "Matériel", "Équipement", ...CATEGORIES_SST];
const CATEGORIES_ENV = ["Environnement", "ENV"];
// Non-conformités qualité (mêmes catégories que le calcul ISO 9001 §8.7 et §10.2.1)
const CATEGORIES_QUALITE_NC = ["Qualité", "QUALITE", "Production", "Matériel", "Équipement"];
// ISO 45001 §10.2 b : l'analyse complète (NC similaires, risques, système) est exigée « s'il est nécessaire de mener
// une action corrective », c'est-à-dire pour une anomalie de sécurité grave ou rattachée à un plan d'action.
// Une observation mineure corrigée sur place reste couverte par §10.2 a et par la cause.
function actionCorrectiveRequise(a?: { categorie?: string; criticite?: string; planActionId?: string } | null): boolean {
  if (!a) return false;
  const cat = (a.categorie || "") as string;
  if (CATEGORIES_QUALITE_NC.includes(cat)) return true;
  if (!CATEGORIES_SST.includes(cat)) return false;
  return a.criticite === "Haute" || a.criticite === "CRITIQUE" || Boolean(a.planActionId);
}

export function AnomalyModule({ onTabChange }: { onTabChange?: (tab: string) => void }) {
  const [showForm, setShowForm] = useState(false);
  const [mode, setMode] = useState<"individual" | "journalier">("individual");
  const [items, setItems] = useState<Anomaly[]>(db.getAnomalies());
  const [filter, setFilter] = useState<
    "TOUS" | "A FAIRE" | "EN COURS" | "RESOLU"
  >("TOUS");

  const currentUser = db.getCurrentUser();
  const isHseAdmin = seesAllSites(currentUser);
  // Direction : consultation seule
  const canWrite = canWriteData(currentUser);
  const userSite = isHseAdmin ? "SMI" : (currentUser?.site || "SMI");
  const availableSites = isHseAdmin ? SITES : [userSite as Site];

  // Advanced Filters
  const [searchTerm, setSearchTerm] = useState<string>("");
  const [selectedSite, setSelectedSite] = useState<string>(isHseAdmin ? "TOUS" : userSite);
  const [selectedCategory, setSelectedCategory] = useState<string>("TOUS");
  const [selectedCriticite, setSelectedCriticite] = useState<string>("TOUS");
  const [timeFilter, setTimeFilter] = useState<"TOUS" | "SEMAINE" | "MOIS" | "ANNEE">("TOUS");

  // Editing state
  const [editingAnomaly, setEditingAnomaly] = useState<Anomaly | null>(null);
  const [modalError, setModalError] = useState<string | null>(null);
  // Photo de la fiche au moment de l'ouverture : sert de base pour ne renvoyer que ce que l'utilisateur a modifié
  const editBase = useRef<Anomaly | null>(null);
  const openEdit = (a: Anomaly, override: Partial<Anomaly> = {}) => {
    editBase.current = a;
    setModalError(null);
    setEditingAnomaly({ ...a, ...override });
  };

  // Fermeture de la saisie : protège les anomalies consignées mais non enregistrées
  const [formPending, setFormPending] = useState(0);
  const [confirmClose, setConfirmClose] = useState(false);
  const requestCloseForm = () => {
    if (formPending > 0) {
      setConfirmClose(true);
    } else {
      setShowForm(false);
    }
  };
  const forceCloseForm = () => {
    setConfirmClose(false);
    setFormPending(0);
    setShowForm(false);
  };

  // Toast notification state
  const [toastMsg, setToastMsg] = useState<{ text: string; type: "error" | "success" } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (text: string, type: "error" | "success" = "error") => {
    setToastMsg({ text, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToastMsg(null), 4000);
  };

  const refresh = () => setItems(db.getAnomalies());

  useEffect(() => {
    // db.onChange renvoie une fonction de désinscription : on s'en sert pour ne pas accumuler d'écouteurs
    const off: any = db.onChange(refresh);
    return () => {
      if (typeof off === "function") off();
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  // Normalization helper for accent-insensitive and safe string matching
  const normalizeText = (text?: string | null): string => {
    if (!text || typeof text !== "string") return "";
    return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();
  };

  // Secteurs : uniquement ceux configurés dans Paramètres > Chantiers (aucune zone inventée)
  const getZonesForSite = (siteName: string): string[] => {
    try {
      const cfg = db.getSiteConfig(siteName as Site);
      if (cfg && Array.isArray(cfg.secteurs)) {
        return cfg.secteurs;
      }
    } catch (e) {
      console.error("Erreur récupération zones configs:", e);
    }
    return [];
  };

  const todayStr = getTodayLocalDateString();
  const today = new Date();
  const currentMonthStr = todayStr.slice(0, 7);
  const currentYearStr = todayStr.slice(0, 4);
  // Vraie semaine en cours : du lundi au dimanche (heure locale)
  const dayIndexMonday = (today.getDay() + 6) % 7;
  const weekStart = new Date(today.getFullYear(), today.getMonth(), today.getDate() - dayIndexMonday);
  const weekEnd = new Date(today.getFullYear(), today.getMonth(), today.getDate() - dayIndexMonday + 6);

  // Multi-criteria filter execution with safe text search
  const filtered = items.filter((i) => {
    const matchStatus = filter === "TOUS" || i.statut === filter;
    
    // Admin site filter or User locked site
    const currentItemSite = i.site || "SMI";
    const matchSite = selectedSite === "TOUS" 
      ? (isHseAdmin ? true : currentItemSite === userSite)
      : currentItemSite === selectedSite;

    const matchCategory = selectedCategory === "TOUS" || i.categorie === selectedCategory ||
      (selectedCategory === "Environnement" && i.categorie === "ENV");
    const matchCriticite = selectedCriticite === "TOUS" || i.criticite === selectedCriticite;

    let matchTime = true;
    if (timeFilter !== "TOUS") {
      const itemDay = parseLocalDay(i.date);
      if (!itemDay) {
        // Une anomalie sans date lisible n'appartient à aucune période
        matchTime = false;
      } else if (timeFilter === "SEMAINE") {
        matchTime = itemDay.getTime() >= weekStart.getTime() && itemDay.getTime() <= weekEnd.getTime();
      } else if (timeFilter === "MOIS") {
        matchTime = (i.date || "").startsWith(currentMonthStr);
      } else if (timeFilter === "ANNEE") {
        matchTime = (i.date || "").startsWith(currentYearStr);
      }
    }

    let matchSearch = true;
    if (searchTerm.trim()) {
      const query = normalizeText(searchTerm);
      const refText = normalizeText(i.ref);
      const descText = normalizeText(i.description);
      const zoneText = normalizeText(i.zone);
      const catText = normalizeText(i.categorie);
      const detectorText = normalizeText(i.detecteur);
      const actionText = normalizeText(i.actionCorrective);
      const respText = normalizeText(i.responsable);

      matchSearch = refText.includes(query) ||
        descText.includes(query) ||
        zoneText.includes(query) ||
        catText.includes(query) ||
        detectorText.includes(query) ||
        actionText.includes(query) ||
        respText.includes(query);
    }

    return matchStatus && matchSite && matchCategory && matchCriticite && matchTime && matchSearch;
  });

  // Compteurs du mois en cours pour le chantier sélectionné (les anomalies sans date ne sont comptées nulle part)
  const getCategoryCount = (cat: string) => {
    return items.filter((i) => {
      const currentItemSite = i.site || "SMI";
      const matchSite = selectedSite === "TOUS"
        ? (isHseAdmin ? true : currentItemSite === userSite)
        : currentItemSite === selectedSite;
      const matchTime = !!i.date && i.date.startsWith(currentMonthStr);
      const matchCat = i.categorie === cat || (cat === "Environnement" && i.categorie === "ENV");
      return matchCat && matchSite && matchTime;
    }).length;
  };

  // Recurrence rule logic (site, zone, category in last 30 days)
  const getRecurrenceCount = (ano: Anomaly) => {
    const anoDate = parseLocalDay(ano.date);
    if (!anoDate) return [];
    return items.filter((prev) => {
      if (prev.id === ano.id) return false;
      const sameSite = (prev.site || "SMI") === (ano.site || "SMI");
      const sameZone = (prev.zone || "").toLowerCase().trim() === (ano.zone || "").toLowerCase().trim();
      const sameCat = prev.categorie === ano.categorie;
      
      if (!sameSite || !sameZone || !sameCat) return false;

      const prevDate = parseLocalDay(prev.date);
      if (!prevDate) return false;
      const diffTime = anoDate.getTime() - prevDate.getTime();
      const diffDays = Math.round(diffTime / (1000 * 60 * 60 * 24));
      return diffDays >= 0 && diffDays <= 30;
    });
  };

  // Group by Site & Date for daily consolidated reports
  const groupedReportsMap: Record<string, { site: Site; date: string; anomalies: Anomaly[] }> = {};
  items.forEach((ano) => {
    const site = ano.site || "SMI";
    // Un non-administrateur ne voit que les rapports de son chantier ; une anomalie sans date ne peut pas figurer dans un rapport journalier
    if (!isHseAdmin && site !== userSite) return;
    const dateStr = ano.date;
    if (!dateStr) return;
    const key = `${site}_${dateStr}`;
    if (!groupedReportsMap[key]) {
      groupedReportsMap[key] = { site, date: dateStr, anomalies: [] };
    }
    groupedReportsMap[key].anomalies.push(ano);
  });

  const groupedReportsList = Object.values(groupedReportsMap).sort(
    (a, b) => (b.date || "").localeCompare(a.date || "")
  );

  const saveEditedAnomaly = async () => {
    if (!editingAnomaly) return;
    const e = editingAnomaly;
    const original = editBase.current && editBase.current.id === e.id ? editBase.current : items.find((i) => i.id === e.id);

    const description = sanitizeInput(e.description || "").trim();
    const responsable = sanitizeInput(e.responsable || "").trim();
    const actionCorrective = sanitizeInput(e.actionCorrective || "").trim();
    if (!description) { setModalError("La description de l'anomalie est obligatoire."); return; }
    if (!responsable) { setModalError("Le responsable de l'action est obligatoire."); return; }
    if (e.delai && e.date && e.delai < e.date && e.delai !== original?.delai) {
      setModalError("Le délai de résolution ne peut pas précéder la date de constat.");
      return;
    }

    const passeEnResolu = e.statut === "RESOLU" && original?.statut !== "RESOLU";
    const commentaire = sanitizeInput(e.commentaireResolution || "").trim();
    if (e.statut === "RESOLU" && !e.actionImmediate && !actionCorrective) {
      setModalError("Impossible de marquer l'anomalie comme RÉSOLU sans préciser une action immédiate ou une action corrective.");
      return;
    }
    if (passeEnResolu && commentaire.length < 15) {
      setModalError("Le commentaire de résolution est obligatoire (15 caractères minimum) : décrivez ce qui a été fait.");
      return;
    }

    const causeRequise = CATEGORIES_CAUSE.includes(e.categorie as string);
    const cause = sanitizeInput(e.causeRacine || "").trim();
    if (passeEnResolu && causeRequise && cause.length < 15) {
      setModalError("La cause de la non-conformité est obligatoire (15 caractères minimum) : pourquoi est-elle arrivée ? (ISO §10.2 b)");
      return;
    }

    const attenuationRequise = CATEGORIES_ENV.includes(e.categorie as string);
    const attenuation = sanitizeInput(e.actionImmediate || "").trim();
    if (passeEnResolu && attenuationRequise && attenuation.length < 15) {
      setModalError("L'atténuation des impacts environnementaux est obligatoire (15 caractères minimum) : décrivez ce qui a été fait pour limiter les conséquences, ou pourquoi aucun impact n'a été constaté (ISO 14001 §10.2 a 2)");
      return;
    }

    // ISO 9001:2026 §8.7.1 : après une correction, la conformité doit être vérifiée
    const verifRequise = e.traitementNonConformite === "CORRECTION";
    const verif = sanitizeInput(e.verificationApresCorrection || "").trim();
    if (passeEnResolu && verifRequise && verif.length < 15) {
      setModalError("La vérification de la conformité après correction est obligatoire (15 caractères minimum) : comment a-t-on vérifié que la correction est conforme ? (ISO 9001 §8.7.1)");
      return;
    }

    // ISO 9001:2026 §10.2.1 b 3, d, e, f : une non-conformité qualité close garde ses preuves d'action corrective
    const actionCorrectiveQualite = actionCorrectiveRequise(e as any);
    const eff = sanitizeInput(e.verificationEfficacite || "").trim();
    const sim = sanitizeInput(e.nonConformitesSimilaires || "").trim();
    const risDet = sanitizeInput(e.miseAJourRisquesDetail || "").trim();
    const sysDet = sanitizeInput(e.modificationSystemeDetail || "").trim();
    if (passeEnResolu && actionCorrectiveQualite) {
      if (eff.length < 15) { setModalError("La vérification de l'efficacité de l'action est obligatoire (15 caractères minimum ; ISO 9001 §10.2.1 d / ISO 45001 §10.2 f)."); return; }
      if (sim.length < 15) { setModalError("Indiquez si des non-conformités similaires existent ou peuvent arriver ailleurs (15 caractères minimum ; ISO 9001 §10.2.1 b 3 / ISO 45001 §10.2 b 3)."); return; }
      if (!e.miseAJourRisques || risDet.length < 15) { setModalError("Indiquez si le registre des risques a été mis à jour, ou pourquoi ce n'est pas nécessaire (15 caractères minimum ; ISO 9001 §10.2.1 e)."); return; }
      if (!e.modificationSysteme || sysDet.length < 15) { setModalError("Indiquez si le système de management a été modifié, ou pourquoi ce n'est pas nécessaire (15 caractères minimum ; ISO 9001 §10.2.1 f)."); return; }
    }

    const next: Anomaly = { ...e, description, responsable, actionCorrective };
    if (causeRequise && (cause || original?.causeRacine)) next.causeRacine = cause;
    if (attenuationRequise && (attenuation || original?.actionImmediate)) next.actionImmediate = attenuation;
    if (verifRequise && (verif || original?.verificationApresCorrection)) next.verificationApresCorrection = verif;
    if (actionCorrectiveQualite) {
      if (eff || original?.verificationEfficacite) next.verificationEfficacite = eff;
      if (sim || original?.nonConformitesSimilaires) next.nonConformitesSimilaires = sim;
      if (risDet || original?.miseAJourRisquesDetail) next.miseAJourRisquesDetail = risDet;
      if (sysDet || original?.modificationSystemeDetail) next.modificationSystemeDetail = sysDet;
    }
    if (e.statut === "RESOLU") {
      next.commentaireResolution = commentaire;
      if (passeEnResolu) {
        next.dateResolution = getTodayLocalDateString();
        next.resoluPar = (currentUser as any)?.name || (currentUser as any)?.email || "";
      }
    } else {
      next.commentaireResolution = "";
      next.dateResolution = "";
      next.resoluPar = "";
    }

    // On n'envoie que les champs réellement modifiés (évite d'écraser une mise à jour faite ailleurs)
    const updates: Partial<Anomaly> = {};
    (Object.keys(next) as (keyof Anomaly)[]).forEach((k) => {
      if (!original || JSON.stringify((original as any)[k]) !== JSON.stringify((next as any)[k])) {
        (updates as any)[k] = (next as any)[k];
      }
    });

    // L'enregistrement local est immédiat ; l'envoi au serveur se fait en arrière-plan (réseau lent ou absent en mine)
    if (Object.keys(updates).length > 0) {
      db.updateAnomaly(e.id, updates)
        .then(() => refresh())
        .catch((err) => {
          console.error("Erreur enregistrement anomalie:", err);
          showToast("Échec de l'envoi au serveur. La modification reste enregistrée sur cet appareil.", "error");
        });
    }
    setEditingAnomaly(null);
    setModalError(null);
    refresh();
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24 relative">
      {/* Toast notification */}
      {toastMsg && (
        <div className={`fixed top-6 right-6 z-50 flex items-center gap-3 px-5 py-3 rounded-2xl shadow-xl border text-sm font-bold backdrop-blur-md transition-all ${
          toastMsg.type === "error"
            ? "bg-rose-900/95 border-rose-500 text-rose-100"
            : "bg-emerald-900/95 border-emerald-500 text-emerald-100"
        }`}>
          <span>{toastMsg.text}</span>
          <button onClick={() => setToastMsg(null)} className="ml-2 text-xs opacity-75 hover:opacity-100 cursor-pointer">✕</button>
        </div>
      )}

      {/* Title block */}
      <div className="flex items-center justify-between">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
            REGISTRE DES ANOMALIES TERRAIN
          </h2>
          <p className="text-xs text-slate-500 font-bold uppercase tracking-wider">
            Suivi continu de la maîtrise des écarts et risques critiques
          </p>
        </div>
        {canWrite && <button
          onClick={() => setShowForm(true)}
          className="w-14 h-14 bg-hydro text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all"
        >
          <Plus className="w-8 h-8 font-black" />
        </button>}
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

      {mode === "individual" && (
        <>
          {/* Category counts slider */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
            <h3 className="text-xs font-black text-slate-900 uppercase tracking-widest flex items-center gap-2">
              <Activity className="w-4 h-4 text-hydro" /> Compteurs Anomalies ce Mois
            </h3>
            <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
              {CATEGORIES_COMPTEURS.map((cat) => {
                const count = getCategoryCount(cat);
                return (
                  <div
                    key={cat}
                    className={`p-4 rounded-3xl border transition-all flex flex-col justify-between h-24 ${
                      count > 0 
                        ? "bg-red-50 border-red-200 text-red-950 shadow-sm" 
                        : "bg-slate-50/50 border-slate-100 text-slate-400"
                    }`}
                  >
                    <span className="text-[9px] font-black uppercase tracking-wider truncate block" title={cat}>
                      {cat}
                    </span>
                    <div className="flex items-baseline justify-between mt-2">
                      <span className={`text-2xl font-black ${count > 0 ? "text-red-600" : "text-slate-400"}`}>
                        {count}
                      </span>
                      {count > 0 && (
                        <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-ping" />
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Filters Area */}
          <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100/90 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 text-slate-800">
                <Filter className="w-4 h-4 text-hydro" />
                <h3 className="text-xs font-black uppercase tracking-widest leading-none">Filtres Multicritères & Recherche</h3>
              </div>
              
              {/* Search Bar */}
              <div className="relative flex-1 max-w-md">
                <Search className="w-3.5 h-3.5 absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  placeholder="Recherche (réf, zone, description, détecteur...)"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200/80 rounded-xl pl-9 pr-8 py-2 text-xs font-bold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:ring-1 focus:ring-hydro focus:bg-white transition-all"
                />
                {searchTerm && (
                  <button
                    onClick={() => setSearchTerm("")}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 p-0.5"
                    title="Effacer la recherche"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {/* Site */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider ml-1">Site</label>
                <select
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-black uppercase text-slate-800 focus:outline-none focus:ring-1 focus:ring-hydro disabled:opacity-75"
                  value={selectedSite}
                  onChange={(e) => setSelectedSite(e.target.value)}
                  disabled={!isHseAdmin}
                >
                  {!isHseAdmin ? (
                    <option value={userSite}>{userSite}</option>
                  ) : (
                    <>
                      <option value="TOUS">-- TOUS LES SITES --</option>
                      {SITES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </>
                  )}
                </select>
              </div>

              {/* Category */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider ml-1">Catégorie HSE</label>
                <select
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-black uppercase text-slate-800 focus:outline-none focus:ring-1 focus:ring-hydro"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="TOUS">-- TOUTES LES CATÉGORIES --</option>
                  <optgroup label="Sécurité (ISO 45001)">
                    <option value="Chute de blocs">Chute de blocs</option>
                    <option value="Soutènement">Soutènement</option>
                    <option value="Électricité">Électricité</option>
                    <option value="Incendie">Incendie</option>
                    <option value="Engins">Engins</option>
                    <option value="Explosifs">Explosifs</option>
                    <option value="Ventilation">Ventilation</option>
                  </optgroup>
                  <optgroup label="Qualité (ISO 9001)">
                    <option value="Qualité">Qualité — Non-conformité générale</option>
                    <option value="Production">Production — Écart de process</option>
                    <option value="Matériel">Matériel — Non-conformité équipement</option>
                    <option value="Équipement">Équipement — Défaut de contrôle</option>
                  </optgroup>
                  <optgroup label="Environnement (ISO 14001)">
                    <option value="Environnement">Environnement — Anomalie générale</option>
                  </optgroup>
                </select>
              </div>

              {/* Criticite */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider ml-1">Criticité</label>
                <select
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-black uppercase text-slate-800 focus:outline-none focus:ring-1 focus:ring-hydro"
                  value={selectedCriticite}
                  onChange={(e) => setSelectedCriticite(e.target.value)}
                >
                  <option value="TOUS">-- TOUTES LES CRITICITÉS --</option>
                  <option value="Faible">Faible</option>
                  <option value="Moyenne">Moyenne</option>
                  <option value="Haute">Haute</option>
                  <option value="CRITIQUE">CRITIQUE</option>
                </select>
              </div>

              {/* Date/Temporal */}
              <div className="space-y-1.5">
                <label className="text-[9px] font-black text-slate-400 uppercase tracking-wider ml-1">Période</label>
                <select
                  className="w-full bg-slate-50 border border-slate-100 rounded-xl px-4 py-3 text-[10px] font-black uppercase text-slate-800 focus:outline-none focus:ring-1 focus:ring-hydro"
                  value={timeFilter}
                  onChange={(e) => setTimeFilter(e.target.value as any)}
                >
                  <option value="TOUS">-- TOUT SANS LIMITE --</option>
                  <option value="SEMAINE">CETTE SEMAINE (LUN.–DIM.)</option>
                  <option value="MOIS">CE MOIS-CI</option>
                  <option value="ANNEE">CETTE ANNÉE</option>
                </select>
              </div>
            </div>

            {/* Status filtering tabs */}
            <div className="flex gap-2 overflow-x-auto pt-2 border-t border-slate-100 scrollbar-hide">
              {["TOUS", "A FAIRE", "EN COURS", "RESOLU"].map((f) => (
                <button
                  key={f}
                  onClick={() => setFilter(f as any)}
                  className={`px-6 py-2.5 rounded-2xl text-[10px] font-black uppercase tracking-wider border transition-all shrink-0 ${filter === f ? "bg-slate-900 border-slate-900 text-white shadow-md" : "bg-slate-50 border-slate-100 text-slate-400 hover:bg-slate-100"}`}
                >
                  {f === "TOUS" ? "TOUS STATUTS" : f}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <React.Fragment key={`${filter}|${selectedSite}|${selectedCategory}|${selectedCriticite}|${timeFilter}|${searchTerm}`}>
            <Pagination
              items={filtered}
              itemsPerPage={5}
              renderItem={(a) => {
                const isOverdue = a.statut !== "RESOLU" && a.delai && a.delai < todayStr;
                const recurrences = getRecurrenceCount(a);
                const hasRecurrence = recurrences.length > 0;

                return (
                  <motion.div
                    key={a.id}
                    data-focus-id={a.id}
                    layout
                    className={`p-6 bg-white border rounded-[2.5rem] shadow-sm relative overflow-hidden transition-all duration-300 ${
                      isOverdue 
                        ? "border-red-300 bg-red-50/5 shadow-red-100" 
                        : "border-gray-100 hover:shadow-md"
                    }`}
                  >
                    <div className="flex justify-between items-start mb-4">
                      <div className="space-y-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[8px] font-black bg-gray-900 text-white px-3 py-1 rounded-full uppercase tracking-widest">
                            {a.ref}
                          </span>
                          <span className="text-[8px] font-black bg-slate-100 text-slate-500 px-2.5 py-1 rounded-full uppercase tracking-widest font-mono">
                            {a.categorie}
                          </span>
                           {isOverdue && (
                             <span className="text-[8px] font-black bg-red-600 text-white px-2.5 py-1 rounded-full uppercase tracking-widest animate-pulse">
                               ⚠️ DÉLAI DÉPASSÉ
                             </span>
                           )}
                        </div>
                        <p className="text-[10px] text-gray-400 font-bold uppercase pt-2">
                          {a.zone} • {a.site}
                        </p>
                        <h4 className="text-sm font-black text-gray-800 leading-tight">
                          {a.description}
                        </h4>
                      </div>
                      <div className="flex items-center gap-2">
                        {canWrite && <button
                          onClick={() => openEdit(a)}
                          className="p-3 bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl transition-all shadow-sm"
                          title="Modifier les détails de cette anomalie"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>}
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
                    </div>

                    {/* Recurrence Warning Banner */}
                    {hasRecurrence && (
                      <div className="my-3 p-3.5 bg-amber-50 border border-amber-200/50 rounded-2xl flex items-start gap-2.5">
                        <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5 animate-bounce" />
                        <div className="space-y-0.5">
                          <p className="text-[9px] font-black text-amber-800 uppercase tracking-widest">
                            ALERTE DE RÉCURRENCE D'ÉCART (30 JOURS)
                          </p>
                          <p className="text-[11px] text-amber-700 leading-normal">
                            Une anomalie similaire de type <strong className="font-bold">"{a.categorie}"</strong> a déjà été signalée dans la zone <strong className="font-bold">"{a.zone}"</strong> il y a moins de 30 jours (Réf: {recurrences.map(r => r.ref).join(', ')}).
                          </p>
                        </div>
                      </div>
                    )}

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
                          disabled={!canWrite}
                          onChange={(e) => {
                            const newStatut = e.target.value as any;
                            if (newStatut === a.statut) return;
                            if (newStatut === "RESOLU") {
                              // La résolution exige une action et un commentaire : on ouvre la fiche pour les saisir
                              openEdit(a, { statut: "RESOLU" });
                              return;
                            }
                            // Réouverture : on efface les traces de la résolution précédente
                            const updates: Partial<Anomaly> = a.statut === "RESOLU"
                              ? { statut: newStatut, dateResolution: "", resoluPar: "", commentaireResolution: "" }
                              : { statut: newStatut };
                            db.updateAnomaly(a.id, updates).catch((err) => {
                              console.error("Erreur changement de statut:", err);
                              showToast("Échec de l'envoi au serveur. La modification reste enregistrée sur cet appareil.", "error");
                            });
                            setItems(db.getAnomalies());
                          }}
                          className={`w-full py-4 text-[10px] font-black uppercase rounded-2xl border-transparent ${
                            a.statut === "RESOLU"
                              ? "bg-emerald-500 text-white font-black"
                              : "bg-gray-100 text-gray-400 font-black"
                          }`}
                        >
                          <option value="A FAIRE" className="text-slate-900 font-bold">À FAIRE</option>
                          <option value="EN COURS" className="text-slate-900 font-bold">EN COURS</option>
                          <option value="RESOLU" className="text-slate-900 font-bold">RÉSOLU</option>
                        </select>
                        {a.statut === "RESOLU" && (a.dateResolution || a.commentaireResolution) && (
                          <p className="text-[10px] text-emerald-700 font-bold leading-snug pt-1">
                            Résolu{a.dateResolution ? ` le ${a.dateResolution}` : ""}{a.resoluPar ? ` par ${a.resoluPar}` : ""}
                            {a.commentaireResolution ? ` — ${a.commentaireResolution}` : ""}
                          </p>
                        )}
                      </div>
                    </div>

                    <div className="mt-6 pt-4 border-t border-gray-50 flex justify-between items-center">
                      <span className={`text-[9px] font-black uppercase ${isOverdue ? "text-red-600 font-black" : "text-gray-400"}`}>
                        Délai: <span className="text-mines font-mono">{a.delai}</span>
                      </span>
                      
                      <div className="flex items-center gap-2">
                        {onTabChange && (
                          <button
                            onClick={() => {
                              onTabChange("capa");
                            }}
                            className="flex items-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-widest cursor-pointer transition-all shadow-xs"
                          >
                            <ClipboardCheck className="w-3.5 h-3.5 text-emerald-500" />
                            PLANS D'ACTIONS
                          </button>
                        )}

                        <PDFDownloadLink
                          generateFn={() => generateAnomalyPDF(a, true)}
                          filename={`Rapport_Anomalie_${a.ref}_${a.site}.pdf`}
                          className="flex items-center gap-2 text-[9px] font-black text-hydro uppercase tracking-widest cursor-pointer hover:underline"
                        >
                          <FileDown className="w-3 h-3" /> Fiche PDF
                        </PDFDownloadLink>
                      </div>
                    </div>
                  </motion.div>
                );
              }}
            />
            </React.Fragment>
          </div>
        </>
      )}

      {mode === "journalier" && (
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
                    {r.anomalies.length} ANOMALIE(S) ENREGISTRÉE(S)
                  </p>
                </div>
                
                <div className="mt-6 pt-4 border-t border-slate-50 flex justify-end">
                  <PDFDownloadLink
                    generateFn={() => generateDailyAnomalyPDF(r.site, r.date, r.anomalies, true)}
                    filename={`Excellence-CAA-${r.date.replace(/[\/\\?%*:|"<>]/g, '-')}-${r.site}.pdf`}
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

      {/* Creation Modal Form */}
      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 bg-black/60 pt-20 overflow-y-auto"
          >
            <div className="min-h-full">
              <div className="sticky top-0 z-10 p-4 flex flex-col items-end gap-3">
                <button
                  onClick={requestCloseForm}
                  aria-label="Fermer la saisie"
                  className="w-12 h-12 bg-white/40 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black"
                >
                  ✕
                </button>
                {confirmClose && (
                  <div className="w-full max-w-xl p-4 bg-white border border-amber-300 rounded-2xl shadow-xl space-y-3">
                    <p className="text-xs font-bold text-slate-800">
                      {formPending} anomalie(s) consignée(s) ou en cours de saisie ne sont pas enregistrées et seront perdues si vous quittez.
                    </p>
                    <div className="flex gap-2 justify-end">
                      <button
                        type="button"
                        onClick={() => setConfirmClose(false)}
                        className="px-4 py-2.5 bg-slate-900 text-white font-black rounded-xl text-[10px] uppercase"
                      >
                        Continuer la saisie
                      </button>
                      <button
                        type="button"
                        onClick={forceCloseForm}
                        className="px-4 py-2.5 bg-red-100 text-red-700 font-black rounded-xl text-[10px] uppercase"
                      >
                        Quitter sans enregistrer
                      </button>
                    </div>
                  </div>
                )}
              </div>
              <AnomalyForm
                onSuccess={() => {
                  refresh();
                  forceCloseForm();
                }}
                onDirtyChange={setFormPending}
                getZonesForSite={getZonesForSite}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Editing Modal Form */}
      <AnimatePresence>
        {editingAnomaly && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="bg-white rounded-[2.5rem] w-full max-w-2xl overflow-hidden shadow-2xl relative"
            >
              <div className="bg-slate-900 px-8 py-6 text-white flex justify-between items-center">
                <div className="flex items-center gap-3">
                  <div className="p-2.5 bg-hydro rounded-xl">
                    <Edit className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-md font-black uppercase tracking-tight">Modifier Fiche d'Anomalie</h3>
                    <p className="text-[10px] text-slate-300 font-bold uppercase tracking-wider">{editingAnomaly.ref}</p>
                  </div>
                </div>
                <button
                  onClick={() => { setEditingAnomaly(null); setModalError(null); }}
                  aria-label="Fermer la fiche"
                  className="w-10 h-10 bg-white/10 hover:bg-white/20 text-white rounded-full flex items-center justify-center font-black transition-all"
                >
                  ✕
                </button>
              </div>

              <div className="p-8 space-y-5 max-h-[70vh] overflow-y-auto">
                {/* Site & Zone */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Site</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs"
                      value={editingAnomaly.site}
                      onChange={(e) => {
                        const s = e.target.value as Site;
                        const nextZones = getZonesForSite(s);
                        setEditingAnomaly({ 
                          ...editingAnomaly, 
                          site: s,
                          zone: nextZones[0] || ""
                        });
                      }}
                    >
                      {availableSites.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Zone / Secteur</label>
                    {(() => {
                      const zonesConfigurees = getZonesForSite(editingAnomaly.site);
                      // Une zone ancienne (hors configuration actuelle) reste sélectionnable pour ne pas être modifiée sans le vouloir
                      const zonesAffichees = editingAnomaly.zone && !zonesConfigurees.includes(editingAnomaly.zone)
                        ? [editingAnomaly.zone, ...zonesConfigurees]
                        : zonesConfigurees;
                      return zonesAffichees.length === 0 ? (
                        <p className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-[10px] font-bold text-amber-800">
                          Aucun secteur configuré pour ce site. Ajoutez-les dans Paramètres › Configuration.
                        </p>
                      ) : (
                        <select
                          className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs"
                          value={editingAnomaly.zone}
                          onChange={(e) => setEditingAnomaly({ ...editingAnomaly, zone: e.target.value })}
                        >
                          {zonesAffichees.map((z) => (
                            <option key={z} value={z}>{z}</option>
                          ))}
                        </select>
                      );
                    })()}
                  </div>
                </div>

                {/* Catégorie & Criticité */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Catégorie HSE</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs"
                      value={editingAnomaly.categorie}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, categorie: e.target.value as any })}
                    >
                      <optgroup label="Sécurité (ISO 45001)">
                        <option value="Chute de blocs">Chute de blocs</option>
                        <option value="Soutènement">Soutènement</option>
                        <option value="Électricité">Électricité</option>
                        <option value="Incendie">Incendie</option>
                        <option value="Engins">Engins</option>
                        <option value="Explosifs">Explosifs</option>
                        <option value="Ventilation">Ventilation</option>
                      </optgroup>
                      <optgroup label="Qualité (ISO 9001)">
                        <option value="Qualité">Qualité — Non-conformité générale</option>
                        <option value="Production">Production — Écart de process</option>
                        <option value="Matériel">Matériel — Non-conformité équipement</option>
                        <option value="Équipement">Équipement — Défaut de contrôle</option>
                      </optgroup>
                      <optgroup label="Environnement (ISO 14001)">
                        <option value="Environnement">Environnement — Anomalie générale</option>
                      </optgroup>
                    </select>
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Criticité</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs"
                      value={editingAnomaly.criticite}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, criticite: e.target.value as any })}
                    >
                      <option value="Faible">Faible</option>
                      <option value="Moyenne">Moyenne</option>
                      <option value="Haute">Haute</option>
                      <option value="CRITIQUE">CRITIQUE</option>
                    </select>
                  </div>
                </div>

                {/* Description */}
                <div className="space-y-1.5">
                  <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Description Technique constatée</label>
                  <textarea
                    className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-medium text-xs h-20"
                    value={editingAnomaly.description}
                    onChange={(e) => setEditingAnomaly({ ...editingAnomaly, description: e.target.value })}
                  />
                </div>

                {/* Action immédiate prise sur place (ISO 45001 §10.2 a).
                    Masquée pour une anomalie ENV passée en RÉSOLU : l'atténuation environnementale ci-dessous édite déjà ce champ. */}
                {!(editingAnomaly.statut === "RESOLU" && CATEGORIES_ENV.includes(editingAnomaly.categorie as string)) && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Action immédiate prise sur place</label>
                    <input
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-bold text-xs"
                      placeholder="Ce qui a été fait tout de suite pour sécuriser (zone barrée, poste évacué…)"
                      value={editingAnomaly.actionImmediate || ""}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, actionImmediate: e.target.value })}
                    />
                  </div>
                )}

                {/* Action corrective & Délai */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Action corrective (à réaliser)</label>
                    <input
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-bold text-xs"
                      value={editingAnomaly.actionCorrective}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, actionCorrective: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Délai de Résolution</label>
                    <input
                      type="date"
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-bold text-xs"
                      value={editingAnomaly.delai}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, delai: e.target.value })}
                    />
                  </div>
                </div>

                {/* Responsable & Statut */}
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Responsable de l'Action</label>
                    <input
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-bold text-xs"
                      value={editingAnomaly.responsable}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, responsable: e.target.value })}
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Statut d'Avancement</label>
                    <select
                      className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs"
                      value={editingAnomaly.statut}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, statut: e.target.value as any })}
                    >
                      <option value="A FAIRE">À FAIRE</option>
                      <option value="EN COURS">EN COURS</option>
                      <option value="RESOLU">RÉSOLU</option>
                    </select>
                  </div>
                </div>

                {editingAnomaly.statut === "RESOLU" && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Commentaire de résolution (ce qui a été fait — 15 caractères minimum)
                    </label>
                    <textarea
                      className="w-full bg-emerald-50/50 border border-emerald-200 text-slate-800 rounded-2xl px-5 py-4 font-medium text-xs h-20"
                      placeholder="Décrivez la mesure réalisée et la vérification effectuée..."
                      value={editingAnomaly.commentaireResolution || ""}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, commentaireResolution: e.target.value })}
                    />
                  </div>
                )}

                {editingAnomaly.statut === "RESOLU" && CATEGORIES_CAUSE.includes(editingAnomaly.categorie as string) && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Cause de la non-conformité (ISO §10.2 b — 15 caractères minimum)
                    </label>
                    <textarea
                      data-testid="ano-cause"
                      className="w-full bg-amber-50/50 border border-amber-200 text-slate-800 rounded-2xl px-5 py-4 font-medium text-xs h-20"
                      placeholder="Pourquoi la non-conformité est-elle arrivée ? (cause identifiée)"
                      value={editingAnomaly.causeRacine || ""}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, causeRacine: e.target.value })}
                    />
                  </div>
                )}

                {editingAnomaly.statut === "RESOLU" && CATEGORIES_ENV.includes(editingAnomaly.categorie as string) && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Atténuation des impacts environnementaux (ISO 14001 §10.2 a 2 — 15 caractères minimum)
                    </label>
                    <textarea
                      data-testid="ano-attenuation"
                      className="w-full bg-amber-50/50 border border-amber-200 text-slate-800 rounded-2xl px-5 py-4 font-medium text-xs h-20"
                      placeholder="Qu'a-t-on fait pour limiter les conséquences sur l'environnement ? (ou pourquoi aucun impact n'a été constaté)"
                      value={editingAnomaly.actionImmediate || ""}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, actionImmediate: e.target.value })}
                    />
                  </div>
                )}

                {editingAnomaly.statut === "RESOLU" && editingAnomaly.traitementNonConformite === "CORRECTION" && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
                      Vérification de la conformité après correction (ISO 9001 §8.7.1 — 15 caractères minimum)
                    </label>
                    <textarea
                      data-testid="ano-verif-correction"
                      className="w-full bg-amber-50/50 border border-amber-200 text-slate-800 rounded-2xl px-5 py-4 font-medium text-xs h-20"
                      placeholder="Comment a-t-on vérifié que la correction est conforme ? (contrôle, mesure, validation du client)"
                      value={editingAnomaly.verificationApresCorrection || ""}
                      onChange={(e) => setEditingAnomaly({ ...editingAnomaly, verificationApresCorrection: e.target.value })}
                    />
                  </div>
                )}

                {editingAnomaly.statut === "RESOLU" && actionCorrectiveRequise(editingAnomaly as any) && (
                  <div className="space-y-3" data-testid="ano-bloc-1021">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Vérification de l'efficacité de l'action (ISO 9001 §10.2.1 d / ISO 45001 §10.2 f — 15 caractères minimum)</label>
                      <textarea data-testid="ano-efficacite" className="w-full bg-amber-50/50 border border-amber-200 text-slate-800 rounded-2xl px-5 py-4 font-medium text-xs h-20"
                        placeholder="Comment a-t-on vérifié que le problème ne revient pas ? (contrôle au poste suivant, attachement sans réserve...)"
                        value={editingAnomaly.verificationEfficacite || ""}
                        onChange={(e) => setEditingAnomaly({ ...editingAnomaly, verificationEfficacite: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Non-conformités similaires ailleurs (ISO 9001 §10.2.1 b 3 / ISO 45001 §10.2 b 3 — 15 caractères minimum)</label>
                      <textarea data-testid="ano-similaires" className="w-full bg-amber-50/50 border border-amber-200 text-slate-800 rounded-2xl px-5 py-4 font-medium text-xs h-20"
                        placeholder="Le même problème existe-t-il ou peut-il arriver sur un autre chantier ou un autre site ?"
                        value={editingAnomaly.nonConformitesSimilaires || ""}
                        onChange={(e) => setEditingAnomaly({ ...editingAnomaly, nonConformitesSimilaires: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Risques et opportunités (ISO 9001 §10.2.1 e / ISO 45001 §10.2 c)</label>
                      <select data-testid="ano-risques" className="w-full bg-amber-50/50 border border-amber-200 text-slate-800 rounded-2xl px-5 py-3 font-medium text-xs"
                        value={editingAnomaly.miseAJourRisques || ""}
                        onChange={(e) => setEditingAnomaly({ ...editingAnomaly, miseAJourRisques: (e.target.value || undefined) as any })}>
                        <option value="">— Choisir —</option>
                        <option value="MIS_A_JOUR">Registre des risques mis à jour</option>
                        <option value="NON_NECESSAIRE">Mise à jour non nécessaire</option>
                      </select>
                      <textarea data-testid="ano-risques-detail" className="w-full bg-amber-50/50 border border-amber-200 text-slate-800 rounded-2xl px-5 py-4 font-medium text-xs h-20"
                        placeholder="Quel risque a été ajouté ou modifié, ou pourquoi aucune mise à jour n'est nécessaire (15 caractères minimum)"
                        value={editingAnomaly.miseAJourRisquesDetail || ""}
                        onChange={(e) => setEditingAnomaly({ ...editingAnomaly, miseAJourRisquesDetail: e.target.value })} />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-black text-slate-500 uppercase ml-1">Système de management (ISO 9001 §10.2.1 f / ISO 45001 §10.2 g)</label>
                      <select data-testid="ano-systeme" className="w-full bg-amber-50/50 border border-amber-200 text-slate-800 rounded-2xl px-5 py-3 font-medium text-xs"
                        value={editingAnomaly.modificationSysteme || ""}
                        onChange={(e) => setEditingAnomaly({ ...editingAnomaly, modificationSysteme: (e.target.value || undefined) as any })}>
                        <option value="">— Choisir —</option>
                        <option value="MODIFIE">Système modifié (procédure, document, processus)</option>
                        <option value="NON_NECESSAIRE">Modification non nécessaire</option>
                      </select>
                      <textarea data-testid="ano-systeme-detail" className="w-full bg-amber-50/50 border border-amber-200 text-slate-800 rounded-2xl px-5 py-4 font-medium text-xs h-20"
                        placeholder="Quel document ou processus a changé, ou pourquoi aucune modification n'est nécessaire (15 caractères minimum)"
                        value={editingAnomaly.modificationSystemeDetail || ""}
                        onChange={(e) => setEditingAnomaly({ ...editingAnomaly, modificationSystemeDetail: e.target.value })} />
                    </div>
                  </div>
                )}
              </div>

              {modalError && (
                <div className="mx-8 p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-800">
                  {modalError}
                </div>
              )}

              <div className="p-8 bg-slate-50 border-t border-slate-100 flex justify-end gap-3">
                <button
                  onClick={() => {
                    setEditingAnomaly(null);
                    setModalError(null);
                  }}
                  className="px-6 py-4 bg-slate-200 text-slate-700 font-bold rounded-2xl text-[10px] uppercase shadow-sm active:scale-95 transition-all"
                >
                  Annuler
                </button>
                <button
                  onClick={saveEditedAnomaly}
                  className="px-6 py-4 bg-hydro text-white font-black rounded-2xl text-[10px] uppercase shadow-md active:scale-95 transition-all"
                >
                  Enregistrer les corrections
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// Délai de résolution par défaut selon la criticité : un danger grave doit être traité vite
// (délai proportionné au risque — ISO 45001 §8.1.2 hiérarchie des mesures, bonne pratique §10.2).
const JOURS_DELAI_PAR_CRITICITE: Record<string, number> = { CRITIQUE: 1, Haute: 3, Moyenne: 7, Faible: 14 };
const delaiRecommande = (criticite?: string): string => addDaysLocal(JOURS_DELAI_PAR_CRITICITE[criticite as string] ?? 7);
const CRITICITES_GRAVES = ["Haute", "CRITIQUE"];

export function AnomalyForm({ onSuccess, getZonesForSite, onDirtyChange }: { onSuccess: () => void; getZonesForSite: (site: string) => string[]; onDirtyChange?: (pending: number) => void }) {
  const [workers] = useState<Travailleur[]>(db.getTravailleurs());
  const [manualResponsable, setManualResponsable] = useState(false);
  const [manualDetecteur, setManualDetecteur] = useState(false);
  const [sessionAnomalies, setSessionAnomalies] = useState<Partial<Anomaly>[]>([]);
  const [formError, setFormError] = useState<string | null>(null);

  const currentUser = db.getCurrentUser();
  const isHseAdmin = seesAllSites(currentUser);
  const userSite = isHseAdmin ? "SMI" : (currentUser?.site || "SMI");
  const availableSites = isHseAdmin ? SITES : [userSite as Site];

  // Chantier à choisir explicitement pour les profils multi-chantiers ; imposé pour les autres
  const initialSite = isHseAdmin ? "" : (userSite as Site);
  const initialZones = initialSite ? getZonesForSite(initialSite) : [];

  const [data, setData] = useState<Partial<Anomaly>>({
    site: initialSite as any,
    date: getTodayLocalDateString(),
    heure: getCurrentLocalTimeString(),
    description: "",
    zone: initialZones.length === 1 ? initialZones[0] : "",
    categorie: "" as any,
    criticite: "" as any,
    responsable: "",
    detecteur: "",
    actionImmediate: "",
    actionCorrective: "",
    delai: addDaysLocal(7),
    statut: "A FAIRE",
    photo: "",
  });

  // Prévient la fenêtre parente qu'il reste des anomalies non enregistrées
  useEffect(() => {
    if (onDirtyChange) {
      onDirtyChange(sessionAnomalies.length + ((data.description || "").trim() ? 1 : 0));
    }
  }, [sessionAnomalies.length, data.description]);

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
          field: "anomalies_photo_upload",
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
      reader.onerror = () => {
        setFormError("ERREUR : la photo n'a pas pu être lue. Réessayez.");
      };
      reader.onloadend = () => {
        if (reader.error) return;
        const rawResult = reader.result as string;
        compressImage(rawResult)
          .then((compressedResult) => {
            setData((prev) => ({ ...prev, photo: compressedResult }));
          })
          .catch(() => {
            setFormError("ERREUR : la photo n'a pas pu être traitée. Réessayez.");
          });
      };
      reader.readAsDataURL(file);
    }
  };

  // Filter workers based on the selected site
  // Seuls les travailleurs actifs du chantier choisi sont proposés (saisie manuelle possible sinon)
  const displayWorkers = workers.filter(w => w.site === data.site && w.actif !== false);

  // Contrôle de la saisie en cours : renvoie un message d'erreur, ou null si tout est valide
  const validateCurrent = (): string | null => {
    if (!data.site) return "ERREUR : Choisissez le site d'intervention.";
    if (!data.categorie) return "ERREUR : Choisissez la catégorie HSE.";
    if (!data.criticite) return "ERREUR : Choisissez la criticité.";
    if (!(data.description || "").trim()) return "ERREUR : La description de l'anomalie est obligatoire.";
    if (!data.zone) return "ERREUR : Aucun secteur choisi. Les secteurs se configurent dans Paramètres › Configuration.";
    if (!(data.responsable || "").trim()) return "ERREUR : Le responsable de l'action est obligatoire.";
    // ISO 45001 §10.2 a 1 / ISO 9001 §10.2.1 a : réagir à la non-conformité, la maîtriser et la corriger.
    // Pour une anomalie grave, l'action immédiate prise sur place est obligatoire (ex. zone barrée, poste évacué).
    if (CRITICITES_GRAVES.includes(data.criticite as string) && (data.actionImmediate || "").trim().length < 5) {
      return "ERREUR : Pour une anomalie Haute ou CRITIQUE, décrivez l'action immédiate prise sur place pour sécuriser (ISO 45001 §10.2 a).";
    }
    if (["Qualité", "Production", "Matériel", "Équipement"].includes(data.categorie as string)) {
      if (!data.traitementNonConformite) return "ERREUR : Choisissez le traitement de la non-conformité (ISO 9001 §8.7.2).";
      if ((data.decisionNonConformite || "").trim().length < 3) return "ERREUR : Indiquez qui a décidé du traitement de la non-conformité (ISO 9001 §8.7.2 d).";
    }
    if (data.delai && data.date && data.delai < data.date) {
      return "ERREUR : Le délai de résolution ne peut pas précéder la date de constat.";
    }
    return null;
  };

  const estQualite = ["Qualité", "Production", "Matériel", "Équipement"].includes(data.categorie as string);

  const estEnv = ["Environnement", "ENV"].includes(data.categorie as string);

  const buildAnomaly = (refsEnAttente: string[]): Partial<Anomaly> => ({
    ...(data as any),
    traitementNonConformite: estQualite ? data.traitementNonConformite : undefined,
    decisionNonConformite: estQualite ? sanitizeInput(data.decisionNonConformite || "").trim() : undefined,
    aspectEnvironnemental: estEnv ? (data.aspectEnvironnemental || undefined) : undefined,
    id: crypto.randomUUID(),
    ref: nextAnomalyRef(data.site as string, refsEnAttente),
    description: sanitizeInput(data.description || "").trim(),
    responsable: sanitizeInput(data.responsable || "").trim(),
    detecteur: sanitizeInput(data.detecteur || "").trim() || undefined,
    actionImmediate: sanitizeInput(data.actionImmediate || "").trim() || undefined,
    actionCorrective: sanitizeInput(data.actionCorrective || "").trim(),
    synced: false,
  });

  const handleAddAnomalyToSession = () => {
    const err = validateCurrent();
    if (err) {
      setFormError(err);
      return;
    }
    setFormError(null);

    const newAnomaly = buildAnomaly(sessionAnomalies.map((a) => a.ref as string));
    setSessionAnomalies((prev) => [...prev, newAnomaly]);

    // On garde site, zone, date, responsable, détecteur, délai ; on réinitialise catégorie, criticité, description, actions et photo
    setData((prev) => ({
      ...prev,
      categorie: "" as any,
      criticite: "" as any,
      description: "",
      actionImmediate: "",
      actionCorrective: "",
      aspectEnvironnemental: undefined,
      photo: "",
      traitementNonConformite: undefined,
      decisionNonConformite: "",
    }));
  };

  const handleRemoveFromSession = (index: number) => {
    setSessionAnomalies((prev) => prev.filter((_, i) => i !== index));
  };

  const handleFinalSave = () => {
    const finalSession = [...sessionAnomalies];
    // Si une description est saisie à l'écran, elle devient la dernière anomalie de la séance
    if ((data.description || "").trim()) {
      const err = validateCurrent();
      if (err) {
        setFormError(err);
        return;
      }
      finalSession.push(buildAnomaly(finalSession.map((a) => a.ref as string)));
    }

    if (finalSession.length === 0) {
      setFormError("ERREUR : Veuillez d'abord consigner au moins une anomalie avec une description.");
      return;
    }
    setFormError(null);

    // Les références sont recalculées au moment de l'enregistrement : garantit l'unicité même si
    // une anomalie a été ajoutée entre-temps (synchronisation d'un autre appareil)
    const refsAttribuees: string[] = [];
    try {
      finalSession.forEach((ano) => {
        const ref = nextAnomalyRef(ano.site as string, refsAttribuees);
        refsAttribuees.push(ref);
        db.addAnomaly({ ...(ano as Anomaly), ref });
      });
    } catch (e) {
      setFormError("ERREUR : Enregistrement impossible (droits insuffisants ou erreur de stockage).");
      return;
    }

    onSuccess();
  };

  const activeZones = data.site ? getZonesForSite(data.site) : [];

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
              className="w-full bg-slate-900 text-white font-black rounded-2xl px-5 py-4 text-xs focus:outline-none focus:ring-2 focus:ring-hydro border-transparent shadow disabled:opacity-75"
              style={{ color: '#ffffff' }}
              value={data.site}
              onChange={(e) => {
                const s = e.target.value;
                const nextZones = getZonesForSite(s);
                // Le responsable appartient au chantier précédent : on le réinitialise pour éviter une valeur cachée
                setData({ ...data, site: s as any, zone: nextZones.length === 1 ? nextZones[0] : "", responsable: manualResponsable ? data.responsable : "" });
              }}
              disabled={!isHseAdmin}
            >
              {isHseAdmin && <option value="" disabled className="bg-slate-900 text-white font-bold">— Choisir le site —</option>}
              {availableSites.map((s) => (
                <option key={s} value={s} className="bg-slate-900 text-white font-bold">
                  {s}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Zone / Quartier
            </label>
            {!data.site ? (
              <p className="p-3 bg-slate-50 border border-slate-200 rounded-2xl text-[10px] font-bold text-slate-500">
                Choisissez d'abord le site d'intervention.
              </p>
            ) : activeZones.length === 0 ? (
              <p className="p-3 bg-amber-50 border border-amber-200 rounded-2xl text-[10px] font-bold text-amber-800">
                Aucun secteur configuré pour ce site. Ajoutez-les dans Paramètres › Configuration.
              </p>
            ) : (
              <select
                className="w-full bg-white border border-slate-200 text-slate-900 rounded-2xl px-5 py-4 font-black focus:outline-none focus:ring-2 focus:ring-hydro text-xs shadow-sm"
                value={data.zone}
                onChange={(e) => setData({ ...data, zone: e.target.value })}
              >
                <option value="" disabled>— Choisir le secteur —</option>
                {activeZones.map((z) => (
                  <option key={z} value={z}>
                    {z}
                  </option>
                ))}
              </select>
            )}
          </div>
        </div>

        {/* Categorie & Criticite */}
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Catégorie HSE
            </label>
            <select
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              value={data.categorie}
              onChange={(e) => setData({ ...data, categorie: e.target.value as any })}
            >
              <option value="" disabled>— Choisir la catégorie —</option>
              <optgroup label="Sécurité (ISO 45001)">
                <option value="Chute de blocs">Chute de blocs</option>
                <option value="Soutènement">Soutènement</option>
                <option value="Électricité">Électricité</option>
                <option value="Incendie">Incendie</option>
                <option value="Engins">Engins</option>
                <option value="Explosifs">Explosifs</option>
                <option value="Ventilation">Ventilation</option>
              </optgroup>
              <optgroup label="Qualité (ISO 9001)">
                <option value="Qualité">Qualité — Non-conformité générale</option>
                <option value="Production">Production — Écart de process</option>
                <option value="Matériel">Matériel — Non-conformité équipement</option>
                <option value="Équipement">Équipement — Défaut de contrôle</option>
              </optgroup>
              <optgroup label="Environnement (ISO 14001)">
                <option value="Environnement">Environnement — Anomalie générale</option>
              </optgroup>
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Criticité
            </label>
            <select
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              value={data.criticite}
              onChange={(e) => {
                const c = e.target.value;
                // Délai par défaut proportionné au risque ; l'utilisateur peut encore l'ajuster ensuite
                setData({ ...data, criticite: c as any, delai: delaiRecommande(c) });
              }}
            >
              <option value="" disabled>— Choisir la criticité —</option>
              <option value="Faible">Faible</option>
              <option value="Moyenne">Moyenne</option>
              <option value="Haute">Haute</option>
              <option value="CRITIQUE">CRITIQUE</option>
            </select>
          </div>
        </div>

        {/* Aspect environnemental (ISO 14001) — sous-catégorie, n'affecte pas le classement du moteur */}
        {estEnv && (
          <div className="space-y-1">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Aspect environnemental concerné (ISO 14001)
            </label>
            <select
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              value={data.aspectEnvironnemental || ""}
              onChange={(e) => setData({ ...data, aspectEnvironnemental: (e.target.value || undefined) as any })}
            >
              <option value="">— Choisir l'aspect (facultatif) —</option>
              <option value="SOL">Sol — déversement, souillure</option>
              <option value="EAU">Eau — rejet, pollution</option>
              <option value="AIR">Air — poussières, fumées, gaz</option>
              <option value="DECHETS">Déchets — gestion, stockage</option>
              <option value="BRUIT">Bruit / vibrations</option>
              <option value="AUTRE">Autre</option>
            </select>
          </div>
        )}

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

        {/* Action immédiate sur place (ISO 45001 §10.2 a 1 / ISO 9001 §10.2.1 a) — obligatoire pour Haute/CRITIQUE */}
        <div className="space-y-1">
          <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
            Action immédiate prise sur place {CRITICITES_GRAVES.includes(data.criticite as string) ? "(obligatoire)" : "(si danger immédiat)"}
          </label>
          <input
            className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
            placeholder="Ce qui a été fait tout de suite pour sécuriser (ex. zone barrée, poste évacué, engin consigné)"
            value={data.actionImmediate || ""}
            onChange={(e) => setData({ ...data, actionImmediate: e.target.value })}
          />
          <p className="text-[9px] font-semibold text-slate-400 ml-1">
            Ce qu'on fait sur-le-champ pour maîtriser le danger (ISO 45001 §10.2 a). L'action corrective planifiée, elle, a un délai ci-dessous.
          </p>
        </div>

        {estQualite && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3" data-testid="nc-traitement-bloc">
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
                Traitement de la non-conformité (ISO 9001 §8.7.2)
              </label>
              <select
                data-testid="nc-traitement"
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
                value={data.traitementNonConformite || ""}
                onChange={(e) => setData({ ...data, traitementNonConformite: (e.target.value || undefined) as any })}
              >
                <option value="" disabled>— Choisir le traitement —</option>
                <option value="CORRECTION">Correction</option>
                <option value="ISOLEMENT">Isolement / arrêt de l'activité</option>
                <option value="INFORMATION_CLIENT">Information du client</option>
                <option value="DEROGATION">Dérogation (acceptation sous dérogation)</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
                Décision prise par (nom et fonction)
              </label>
              <input
                data-testid="nc-decision"
                type="text"
                className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-5 py-4 font-medium text-slate-800 text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
                value={data.decisionNonConformite || ""}
                onChange={(e) => setData({ ...data, decisionNonConformite: e.target.value })}
              />
            </div>
          </div>
        )}

        {/* Signalé par (traçabilité, participation des travailleurs ISO 45001 §5.4) */}
        <div className="space-y-1">
          <div className="flex items-center justify-between">
            <label className="text-[10px] font-black text-slate-500 uppercase ml-1">
              Signalé par (facultatif)
            </label>
            <button
              type="button"
              onClick={() => {
                setData({ ...data, detecteur: "" });
                setManualDetecteur(!manualDetecteur);
              }}
              className="text-[9px] font-black text-hydro uppercase tracking-wider underline hover:text-amber-600 transition-colors"
            >
              {manualDetecteur ? "Sélection" : "Autre (hors effectif)"}
            </button>
          </div>
          {!manualDetecteur ? (
            <select
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              value={data.detecteur || ""}
              onChange={(e) => setData({ ...data, detecteur: e.target.value })}
            >
              <option value="">— Choisir dans l'effectif (ou « Autre ») —</option>
              {displayWorkers.map((w) => (
                <option key={w.id} value={`${w.prenom} ${w.nom}`}>
                  {w.prenom} {w.nom} ({w.poste})
                </option>
              ))}
            </select>
          ) : (
            <input
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              placeholder="Nom de la personne (hors effectif : sous-traitant, visiteur…)"
              value={data.detecteur || ""}
              onChange={(e) => setData({ ...data, detecteur: e.target.value })}
            />
          )}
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
                className="text-[9px] font-black text-hydro uppercase tracking-wider underline hover:text-amber-600 transition-colors"
              >
                {manualResponsable ? "Sélection" : "Saisie Manuel"}
              </button>
            </div>
            
            {!manualResponsable ? (
              <select
                className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
                value={data.responsable || ""}
                onChange={(e) => setData({ ...data, responsable: e.target.value })}
              >
                <option value="">-- Choisir un responsable (obligatoire) --</option>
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
              {CRITICITES_GRAVES.includes(data.criticite as string) && (
                <span className="ml-1 text-[8px] font-bold text-amber-600 normal-case">· utile si une photo est possible (non obligatoire en souterrain)</span>
              )}
            </label>
            <label
              className="w-full h-[52px] border-2 border-dashed rounded-2xl flex items-center justify-center gap-3 transition-all cursor-pointer overflow-hidden bg-slate-50 border-slate-200 hover:border-hydro"
            >
              {data.photo ? (
                <div className="flex items-center gap-2 px-3 w-full h-full bg-slate-100">
                  <img
                    src={data.photo}
                    className="w-10 h-10 object-cover rounded-lg border border-slate-300"
                    alt="Preuve"
                  />
                  <span className="text-[10px] text-emerald-600 font-bold block truncate max-w-[120px]">✓ Photo ajoutée</span>
                  <button 
                    type="button" 
                    onClick={(e) => { e.preventDefault(); setData({...data, photo: ""}); }} 
                    className="ml-auto text-[9px] font-black text-red-500 bg-red-100 px-2 py-1 rounded"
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
              Action corrective (à réaliser)
            </label>
            <input
              className="w-full bg-slate-50 border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              placeholder="Ce qui doit être fait pour résoudre durablement..."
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
              className="w-full bg-white border border-slate-200 text-slate-800 rounded-2xl px-5 py-4 font-black text-xs h-[52px] focus:outline-none focus:ring-2 focus:ring-hydro"
              value={data.delai}
              min={data.date}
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
                <div key={ano.id || idx} className="bg-white p-3 rounded-xl border border-slate-100 flex items-center justify-between gap-3 shadow-sm">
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

        {/* Error message */}
        {formError && (
          <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-xs font-bold text-rose-800">
            {formError}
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
            className="py-5 bg-hydro text-white font-black rounded-3xl shadow-xl uppercase tracking-wider text-[11px] hover:bg-amber-600 active:scale-95 transition-all flex items-center justify-center gap-2"
          >
            <CheckCircle className="w-4 h-4" /> Enregistrer & Quitter ({sessionAnomalies.length + ((data.description || "").trim() ? 1 : 0)})
          </button>
        </div>
      </div>
    </div>
  );
}

