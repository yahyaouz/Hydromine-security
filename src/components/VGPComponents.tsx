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

export function VGPModule() {
  const [showForm, setShowForm] = useState(false);
  const [items, setItems] = useState<VehicleCheck[]>(db.getVehicleChecks());
  const [search, setSearch] = useState("");
  const [selectedEngine, setSelectedEngine] = useState<string>("TOUS");

  const refresh = () => setItems(db.getVehicleChecks());

  // Get a unique list of all checked engines
  const uniqueEngines = Array.from(new Set(items.map((it) => (it.vehiculeId || "").toUpperCase().trim()))).filter(Boolean).sort();

  const filteredItems = items
    .filter((it) => {
      const vehId = (it.vehiculeId || "").toLowerCase();
      const insp = (it.inspecteur || "").toLowerCase();
      const q = (search || "").toLowerCase();
      const matchesSearch = vehId.includes(q) || insp.includes(q);
      const matchesEngine = selectedEngine === "TOUS" ? true : (it.vehiculeId || "").toUpperCase().trim() === selectedEngine.toUpperCase().trim();
      return matchesSearch && matchesEngine;
    });

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
          Contrôles VGP (Matériel)
        </h2>
        <button
          onClick={() => setShowForm(true)}
          className="w-14 h-14 bg-orange-600 text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all"
        >
          <Plus className="w-8 h-8" />
        </button>
      </div>

      {/* Engine History Search Panel */}
      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest pl-2 border-l-2 border-orange-500">
          Recherche & Fiche Historique par Engin
        </p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input
              type="text"
              placeholder="Chercher ID Engin ou Inspecteur..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border-transparent rounded-2xl pl-12 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300 focus:bg-white focus:border-slate-200 transition-all"
            />
          </div>

          <div className="relative">
            <select
              value={selectedEngine}
              onChange={(e) => setSelectedEngine(e.target.value)}
              className="w-full bg-slate-50 border-transparent rounded-2xl px-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 shadow-sm"
            >
              <option value="TOUS">-- TOUT LE VÉHICULAIRE --</option>
              {uniqueEngines.map((eng) => (
                <option key={eng} value={eng}>
                  HISTORIQUE COMPLET : {eng}
                </option>
              ))}
            </select>
          </div>
        </div>

        {selectedEngine !== "TOUS" && (
          <div className="flex items-center justify-between p-4 bg-orange-50/50 border border-orange-100 rounded-2xl">
            <p className="text-xs font-bold text-orange-950">
              📍 Filtre actif : Historique complet pour l'engin <span className="font-extrabold text-orange-600">{selectedEngine}</span> ({filteredItems.length} inspections)
            </p>
            <button
              onClick={() => setSelectedEngine("TOUS")}
              className="text-[10px] font-black uppercase bg-white text-orange-600 px-3 py-1.5 rounded-xl border border-orange-200 hover:bg-orange-50 transition-all shadow-sm"
            >
              Réinitialiser
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <Pagination
          items={filteredItems}
          itemsPerPage={5}
          renderItem={(item) => {
            const nonCompliantCheckpoints = item.items.filter((it) => !it.conforme);
            const isNonConforme = nonCompliantCheckpoints.length > 0;

            return (
              <div
                key={item.id}
                className={`p-6 bg-white border rounded-[2.5rem] shadow-sm space-y-4 hover:shadow-md transition-all relative overflow-hidden ${
                  isNonConforme ? "border-rose-100 bg-white" : "border-slate-100 bg-white"
                }`}
              >
                {isNonConforme && (
                  <div className="absolute top-0 left-0 right-0 h-1 bg-red-600" />
                )}

                <div className="flex justify-between items-start gap-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="text-[8px] font-black bg-slate-900 text-orange-400 px-3 py-1 rounded-full uppercase tracking-widest">
                        {item.site}
                      </span>
                      {isNonConforme ? (
                        <span className="text-[9px] font-black bg-red-50 text-red-600 border border-red-100 px-2.5 py-1 rounded-full uppercase tracking-wider animate-pulse flex items-center gap-1">
                          🚨 NON CONFORME • CAPA Auto
                        </span>
                      ) : (
                        <span className="text-[9px] font-black bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                          ✔ CONFORME
                        </span>
                      )}
                    </div>
                    
                    <h4 className="text-xl font-black text-slate-900 tracking-tight">
                      {item.vehiculeId.toUpperCase()}
                    </h4>
                    <p className="text-[10px] text-slate-400 font-bold uppercase">
                      Inspecté par {item.inspecteur} • {item.date}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
                      Horamètre / KM
                    </p>
                    <p className="text-lg font-black text-slate-900 leading-none pt-1">
                      {item.kilometrage} <span className="text-[8px] text-slate-400 uppercase">hrs/km</span>
                    </p>
                  </div>
                </div>

                {/* Checklist Summary */}
                <div className="bg-slate-50/60 p-4 rounded-2xl border border-slate-100/50 space-y-2.5">
                  <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Points de contrôle VGP :</p>
                  <div className="flex flex-wrap gap-1.5">
                    {item.items.map((it, idx) => (
                      <span
                        key={idx}
                        className={`text-[9px] font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                          it.conforme
                            ? "bg-white border-emerald-100 text-emerald-800"
                            : "bg-red-50 border-red-200 text-red-700 font-black"
                        }`}
                      >
                        {it.conforme ? "✔" : "✘"} {it.label}
                      </span>
                    ))}
                  </div>

                  {isNonConforme && (
                    <div className="pt-3 mt-3 border-t border-rose-100 space-y-1">
                      <p className="text-[9px] font-black text-red-600 uppercase tracking-wider">
                        Défaillances à traiter sous 3 jours :
                      </p>
                      <ul className="list-disc pl-4 text-xs font-semibold text-rose-950 space-y-0.5">
                        {nonCompliantCheckpoints.map((nc, ncIdx) => (
                          <li key={ncIdx}>{nc.label}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </div>
              </div>
            );
          }}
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
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black shadow-lg"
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

export function VGPForm({ onSuccess }: { onSuccess: () => void }) {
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

  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "error" | "success" | "warning" } | null>(null);

  const handleSave = async () => {
    if (!data.vehiculeId) {
      setStatusMessage({ text: "ERREUR : ID Véhicule obligatoire.", type: "error" });
      return;
    }

    const checkId = crypto.randomUUID();
    const nonCompliantCheckpoints = data.items?.filter((it) => !it.conforme) || [];
    const isNonConforme = nonCompliantCheckpoints.length > 0;

    // Save VGP Check
    const check: VehicleCheck = {
      ...(data as any),
      id: checkId,
      synced: false,
    };
    db.addVehicleCheck(check);

    // If any item is non-compliant, automatically trigger a critical CAPA action for mechanical workshop
    if (isNonConforme) {
      const nonCompliantLabels = nonCompliantCheckpoints.map((it) => it.label);
      const pa: PlanAction = {
        id: crypto.randomUUID(),
        description: `[AUTO-CAPA VGP] Remédier à la non-conformité de l'engin ${(data.vehiculeId || "").toUpperCase().trim()} - Points défaillants : ${nonCompliantLabels.join(', ')}`,
        site: data.site as Site,
        responsable: "Superviseur VGP / Atelier Mécanique",
        delai: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000).toISOString().slice(0, 10), // 3 days term
        statut: "A FAIRE",
        originId: checkId,
        originType: "VGP",
        createdAt: new Date().toISOString().slice(0, 10)
      };
      
      try {
        await db.addPlanAction(pa);
        setStatusMessage({
          text: `🚨 Inspection non-conforme enregistrée ! Action CAPA d'urgence émise pour l'Atelier Mécanique (${nonCompliantLabels.join(', ')}) sous 3 jours.`,
          type: "warning"
        });
      } catch (err) {
        console.error("Auto CAPA emission failed:", err);
      }
    } else {
      setStatusMessage({ text: "✓ Inspection VGP Conforme enregistrée avec succès !", type: "success" });
    }

    setTimeout(() => {
      onSuccess();
    }, 1500);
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
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 font-black text-slate-800"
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
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 font-black text-slate-800"
              value={data.kilometrage}
              onChange={(e) =>
                setData({ ...data, kilometrage: parseInt(e.target.value) || 0 })
              }
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="text-[10px] font-black text-gray-400 uppercase ml-1">
            Site d'Exploitation
          </label>
          <select
            className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 font-black text-slate-800"
            value={data.site}
            onChange={(e) => setData({ ...data, site: e.target.value as Site })}
          >
            {SITES.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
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
              className={`w-full p-4 rounded-2xl flex items-center justify-between border transition-all ${item.conforme ? "bg-emerald-50 border-emerald-100 text-emerald-900" : "bg-red-50 border-red-100 text-red-900 font-extrabold"}`}
            >
              <span className="text-xs font-bold text-left">{item.label}</span>
              {item.conforme ? (
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              ) : (
                <AlertTriangle className="w-5 h-5 text-red-600" />
              )}
            </button>
          ))}
        </div>

        {statusMessage && (
          <div className={`p-4 rounded-2xl text-xs font-bold leading-relaxed ${
            statusMessage.type === "error"
              ? "bg-rose-50 text-rose-800 border border-rose-200"
              : statusMessage.type === "warning"
              ? "bg-amber-50 text-amber-900 border border-amber-200"
              : "bg-emerald-50 text-emerald-800 border border-emerald-200"
          }`}>
            {statusMessage.text}
          </div>
        )}

        <button
          onClick={handleSave}
          className="w-full py-6 bg-orange-600 text-white font-black rounded-3xl shadow-xl uppercase tracking-widest text-xs active:scale-95 transition-all shadow-orange-600/35"
        >
          Valider le Contrôle VGP
        </button>
      </div>
    </div>
  );
}

/* ==========================================================================
   CERTIFICATION ISO MODULE (SESSION 2)
   ========================================================================== */

export function CircularGauge({
  score,
  status,
  size = 160,
  label,
  teslaMode = false,
}: {
  score: number;
  status: IsoScoreStatus;
  size?: number;
  label?: string;
  teslaMode?: boolean;
}) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.min(100, Math.max(0, score));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;
  const colorHex = getIsoScoreColor(status);

  return (
    <div className="relative flex flex-col items-center justify-center my-2">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={teslaMode ? "#334155" : "#e2e8f0"}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colorHex}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          style={{ transition: "stroke-dashoffset 1.2s ease-out, stroke 0.5s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-4xl font-black tracking-tighter ${teslaMode ? "text-white" : "text-slate-900"}`}>{score}</span>
        <span className={`text-xs font-bold ${teslaMode ? "text-slate-400" : "text-gray-400"}`}>/100</span>
      </div>
      {label && <p className={`text-[10px] font-black uppercase mt-2 ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>{label}</p>}
    </div>
  );
}

const ISO_OBLIGATIONS: IsoObligation[] = [
  {
    id: 'sensi-mensuelle',
    norme: 'ISO 45001',
    clause: '7.2',
    titre: 'Sensibilisations HSE',
    description: 'Minimum 4 sensibilisations par chantier par mois',
    frequence: 'MENSUELLE',
    moduleExcellence: 'Culture & Formations',
    targetTab: 'safety-culture'
  },
  {
    id: 'audit-mensuel',
    norme: 'ISO 45001',
    clause: '9.2',
    titre: 'Audit terrain interne',
    description: 'Minimum 2 audits terrain par chantier par mois',
    frequence: 'MENSUELLE',
    moduleExcellence: 'Audits HSE',
    targetTab: 'audits'
  },
  {
    id: 'dialogue-mensuel',
    norme: 'ISO 45001',
    clause: '7.4',
    titre: 'Dialogues de sécurité',
    description: 'Minimum 8 dialogues par chantier par mois',
    frequence: 'MENSUELLE',
    moduleExcellence: 'Dialogues Sécurité',
    targetTab: 'dialogues'
  },
  {
    id: 'kpis-mensuels',
    norme: 'ISO 45001',
    clause: '9.1',
    titre: 'Saisie des KPIs sécurité',
    description: 'Heures travaillées et indicateurs TF1/TG à saisir chaque mois',
    frequence: 'MENSUELLE',
    moduleExcellence: 'Pilotage Stratégique',
    targetTab: 'home'
  },
  {
    id: 'releve-env-mensuel',
    norme: 'ISO 14001',
    clause: '9.1',
    titre: 'Relevés environnementaux',
    description: 'Minimum 4 relevés environnementaux par chantier par mois',
    frequence: 'MENSUELLE',
    moduleExcellence: 'Environnement',
    targetTab: 'field-records'
  },
  {
    id: 'capa-suivi',
    norme: 'ISO 45001',
    clause: '8.1',
    titre: 'Clôture des plans d\'action',
    description: 'Les CAPA priorité HAUTE doivent être fermées sous 15 jours',
    frequence: 'MENSUELLE',
    moduleExcellence: 'Plans d\'Actions',
    targetTab: 'field-records'
  },
  {
    id: 'revue-direction',
    norme: 'ISO 45001',
    clause: '9.3',
    titre: 'Revue de direction',
    description: 'Revue de direction ISO formalisée annuellement minimum',
    frequence: 'ANNUELLE',
    moduleExcellence: 'Présentations Mensuelles',
    targetTab: 'presentations'
  },
  {
    id: 'reevaluation-risques',
    norme: 'ISO 45001',
    clause: '6.1',
    titre: 'Réévaluation des risques',
    description: 'Réévaluation annuelle des risques par chantier',
    frequence: 'ANNUELLE',
    moduleExcellence: 'Audits HSE',
    targetTab: 'audits'
  }
];

