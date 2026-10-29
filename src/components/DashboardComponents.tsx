import {
  BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from "recharts";
import { BirdPyramidWidget } from "./SafetyCultureComponents";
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

export function DashboardView() {
  const [filterSite, setFilterSite] = useState<string>("TOUS");
  const [periode, setPeriode] = useState(new Date().toISOString().slice(0, 7));
  const [heuresSaisies, setHeuresSaisies] = useState(10000);
  const [joursPerdus, setJoursPerdus] = useState(0);

  // Environmental monitoring state
  const [envRecords, setEnvRecords] = useState<EnvMonitoring[]>(() => db.getEnvMonitoring());
  const [showEnvModal, setShowEnvModal] = useState(false);
  const [envFormData, setEnvFormData] = useState<{
    site: Site;
    date: string;
    consommationEau: number;
    consommationGasoil: number;
    poussieres: number;
    dechetsProduits: number;
    aspectEnvironnementalLie: string;
  }>({
    site: "SMI",
    date: new Date().toISOString().slice(0, 10),
    consommationEau: 450,
    consommationGasoil: 12500,
    poussieres: 0.12,
    dechetsProduits: 85,
    aspectEnvironnementalLie: "",
  });

  const refreshEnv = () => setEnvRecords(db.getEnvMonitoring());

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
            <BarChart3 className="w-6 h-6 font-bold" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              Pilotage Stratégique HSE
            </h2>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-200/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Tableau de bord exécutif & métriques d'Excellence
            </p>
          </div>
        </div>
        <select
          value={filterSite}
          onChange={(e) => setFilterSite(e.target.value)}
          className="bg-white/90 backdrop-blur-md border border-[#D4AF37]/40 text-slate-900 rounded-xl text-[10px] font-black uppercase px-5 py-2.5 shadow-sm outline-none cursor-pointer relative z-10"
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
        <div className="absolute top-0 right-0 p-8 text-white/5 pointer-events-none">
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

      {/* Dashboard Environnemental ISO 14001 */}
      {(() => {
        const siteEnvRecords = envRecords.filter(r => filterSite === "TOUS" ? true : r.site === filterSite);
        const latestRecord = siteEnvRecords.length > 0 ? siteEnvRecords[0] : null;
        const totalMonthRecords = siteEnvRecords.filter(r => r.date?.startsWith(periode)).length;
        const linkedCount = siteEnvRecords.filter(r => Boolean(r.aspectEnvironnementalLie)).length;
        const allEnvRisques = db.getRegistreRisques().filter(r => r.typeRisque === 'ENVIRONNEMENT');

        const eauDisplay = latestRecord ? latestRecord.consommationEau : 450;
        const gasoilDisplay = latestRecord ? (latestRecord.consommationGasoil >= 1000 ? `${(latestRecord.consommationGasoil / 1000).toFixed(1)}k` : latestRecord.consommationGasoil) : "12.5k";
        const tspDisplay = latestRecord ? latestRecord.poussieres : 0.12;
        const dechetsDisplay = latestRecord ? latestRecord.dechetsProduits : 85;

        return (
          <div className="bg-white p-7 rounded-[2.5rem] shadow-sm border border-emerald-100 space-y-6">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <div className="flex items-center gap-2">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <Activity className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-[11px] font-black text-gray-900 uppercase tracking-widest">
                    Surveillance Environnementale (Clause 9.1 & Prop 19)
                  </h3>
                  <p className="text-[9px] text-gray-400 font-bold uppercase">
                    {siteEnvRecords.length} relevé(s) au total • {totalMonthRecords} ce mois • {linkedCount} rattaché(s) aux aspects AES
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full uppercase">
                  ISO 14001:9.1
                </span>
                <button
                  onClick={() => {
                    setEnvFormData(prev => ({
                      ...prev,
                      site: filterSite === "TOUS" ? "SMI" : (filterSite as Site),
                      date: new Date().toISOString().slice(0, 10),
                    }));
                    setShowEnvModal(true);
                  }}
                  className="px-3 py-1.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm active:scale-95 transition-all cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5" /> Nouveau Relevé
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-5 bg-slate-50 rounded-2xl space-y-1">
                <p className="text-[8px] font-black text-gray-400 uppercase">
                  Consommation Eau
                </p>
                <p className="text-xl font-black text-blue-600 font-tech">
                  {eauDisplay} <span className="text-[10px]">m³</span>
                </p>
              </div>
              <div className="p-5 bg-slate-50 rounded-2xl space-y-1">
                <p className="text-[8px] font-black text-gray-400 uppercase">
                  Gasoil Engins
                </p>
                <p className="text-xl font-black text-slate-900 font-tech">
                  {gasoilDisplay} <span className="text-[10px]">L</span>
                </p>
              </div>
              <div className="p-5 bg-slate-50 rounded-2xl space-y-1">
                <p className="text-[8px] font-black text-gray-400 uppercase">
                  Poussières (TSP)
                </p>
                <p className="text-xl font-black text-orange-500 font-tech">
                  {tspDisplay} <span className="text-[10px]">mg/m³</span>
                </p>
              </div>
              <div className="p-5 bg-slate-50 rounded-2xl space-y-1">
                <p className="text-[8px] font-black text-gray-400 uppercase">
                  Déchets Triés
                </p>
                <p className="text-xl font-black text-emerald-600 font-tech">
                  {dechetsDisplay} <span className="text-[10px]">%</span>
                </p>
              </div>
            </div>

            {/* Traçabilité AES / Aspects Liés */}
            {latestRecord && (
              <div className="p-3.5 bg-emerald-50/50 border border-emerald-100 rounded-2xl flex items-center justify-between text-[10px]">
                <div className="flex items-center gap-2">
                  <span className="font-black text-emerald-800 uppercase">Dernier Relevé ({latestRecord.date}) :</span>
                  {latestRecord.aspectEnvironnementalLie ? (() => {
                    const aspect = allEnvRisques.find(r => r.id === latestRecord.aspectEnvironnementalLie);
                    return (
                      <span className="font-bold text-emerald-900 bg-white px-2 py-0.5 rounded-lg border border-emerald-200">
                        🛡️ Aspect AES lié : {aspect ? `${aspect.categorie} - ${aspect.dangerIdentifie}` : latestRecord.aspectEnvironnementalLie}
                      </span>
                    );
                  })() : (
                    <span className="font-bold text-amber-700 bg-amber-50 px-2 py-0.5 rounded-lg border border-amber-200">
                      ⚠️ Aucun aspect environnemental rattaché
                    </span>
                  )}
                </div>
                {(() => {
                  const latestEval = db.getEnvMonitoringEvaluation(latestRecord);
                  const isNonEval = !latestEval.evaluable;
                  const isConf = latestEval.conforme;
                  return (
                    <span className={`px-2 py-0.5 rounded-md font-black uppercase text-[9px] ${
                      isNonEval ? "bg-amber-100 text-amber-900" : isConf ? "bg-emerald-200 text-emerald-900" : "bg-rose-100 text-rose-800"
                    }`}>
                      {isNonEval ? "Sans seuil validé (non évalué)" : isConf ? "Conforme aux seuils" : "Écart / Non-conforme"}
                    </span>
                  );
                })()}
              </div>
            )}
          </div>
        );
      })()}

      {/* Modal de Saisie Relevé Environnemental avec Traçabilité AES */}
      {showEnvModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] p-6 max-w-lg w-full space-y-5 border border-emerald-100 shadow-2xl animate-fadeIn">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <Activity className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">
                    Saisie Relevé Environnemental
                  </h3>
                  <p className="text-[10px] text-gray-500 font-bold uppercase">
                    ISO 14001:2026 Clause 9.1 — Surveillance & Traçabilité AES
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowEnvModal(false)}
                className="p-2 hover:bg-gray-100 text-gray-400 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Site d'exploitation</label>
                  <select
                    value={envFormData.site}
                    onChange={(e) => setEnvFormData({ ...envFormData, site: e.target.value as Site })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 font-bold"
                  >
                    {SITES.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Date du relevé</label>
                  <input
                    type="date"
                    value={envFormData.date}
                    onChange={(e) => setEnvFormData({ ...envFormData, date: e.target.value })}
                    className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 font-bold"
                  />
                </div>
              </div>

              {/* Traçabilité Aspect Environnemental (Clause 6.1.2 -> 9.1) */}
              <div className="space-y-1 p-3 bg-emerald-50/60 border border-emerald-200 rounded-2xl">
                <label className="text-[10px] font-black text-emerald-800 uppercase flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5" /> Aspect Environnemental Significatif lié (AES - ISO 14001:6.1.2)
                </label>
                <select
                  value={envFormData.aspectEnvironnementalLie}
                  onChange={(e) => setEnvFormData({ ...envFormData, aspectEnvironnementalLie: e.target.value })}
                  className="w-full bg-white border border-emerald-300 rounded-xl p-2.5 text-xs font-bold text-slate-800"
                >
                  <option value="">-- Aucun rattachement / Surveillance générique --</option>
                  {db.getRegistreRisques(envFormData.site).filter(r => r.typeRisque === 'ENVIRONNEMENT').map(r => (
                    <option key={r.id} value={r.id}>
                      [{r.site}] {r.categorie} : {r.dangerIdentifie} ({r.activiteConcernee})
                    </option>
                  ))}
                </select>
                <p className="text-[9px] text-emerald-700 font-semibold italic">
                  * Rattacher la mesure à un aspect significatif garantit la conformité à l'audit ISO 14001:9.1 (Traçabilité AES requise).
                </p>
              </div>

              {(() => {
                const siteSeuils = db.getSeuilsEnv().filter(s => s.actif && s.valide && (s.site === 'TOUS' || s.site === envFormData.site));
                const seuilEau = siteSeuils.find(s => s.parametre === 'consommationEau');
                const seuilGasoil = siteSeuils.find(s => s.parametre === 'consommationGasoil');
                const seuilPoussieres = siteSeuils.find(s => s.parametre === 'poussieres');
                const seuilDechets = siteSeuils.find(s => s.parametre === 'dechetsProduits');

                return (
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-500 uppercase flex items-center justify-between">
                        <span>Eau (m³)</span>
                        <span className="text-[9px] text-gray-400 font-semibold">
                          {seuilEau ? `Seuil ≤ ${seuilEau.seuilMax} ${seuilEau.unite}` : 'Aucun seuil validé'}
                        </span>
                      </label>
                      <input
                        type="number"
                        step="1"
                        value={envFormData.consommationEau}
                        onChange={(e) => setEnvFormData({ ...envFormData, consommationEau: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-500 uppercase flex items-center justify-between">
                        <span>Gasoil Engins (L)</span>
                        <span className="text-[9px] text-gray-400 font-semibold">
                          {seuilGasoil ? `Seuil ≤ ${seuilGasoil.seuilMax} ${seuilGasoil.unite}` : 'Aucun seuil validé'}
                        </span>
                      </label>
                      <input
                        type="number"
                        step="10"
                        value={envFormData.consommationGasoil}
                        onChange={(e) => setEnvFormData({ ...envFormData, consommationGasoil: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 font-bold"
                      />
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-500 uppercase flex items-center justify-between">
                        <span>Poussières TSP (mg/m³)</span>
                        <span className="text-[9px] text-gray-400 font-semibold">
                          {seuilPoussieres ? `Seuil ≤ ${seuilPoussieres.seuilMax} ${seuilPoussieres.unite}` : 'Aucun seuil validé'}
                        </span>
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={envFormData.poussieres}
                        onChange={(e) => {
                          const val = parseFloat(e.target.value) || 0;
                          setEnvFormData({
                            ...envFormData,
                            poussieres: val
                          });
                        }}
                        className={`w-full bg-gray-50 border rounded-xl p-2.5 font-bold ${seuilPoussieres && envFormData.poussieres > seuilPoussieres.seuilMax ? 'border-red-400 text-red-600' : 'border-gray-200'}`}
                      />
                      {seuilPoussieres && envFormData.poussieres > seuilPoussieres.seuilMax && (
                        <p className="text-[8px] font-bold text-red-600">⚠️ Dépassement seuil ({seuilPoussieres.seuilMax} {seuilPoussieres.unite})</p>
                      )}
                    </div>
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-gray-500 uppercase flex items-center justify-between">
                        <span>Déchets Triés (%)</span>
                        <span className="text-[9px] text-gray-400 font-semibold">
                          {seuilDechets ? `Seuil ≥ ${seuilDechets.seuilMin ?? 0}%` : 'Aucun seuil validé'}
                        </span>
                      </label>
                      <input
                        type="number"
                        step="1"
                        max="100"
                        min="0"
                        value={envFormData.dechetsProduits}
                        onChange={(e) => setEnvFormData({ ...envFormData, dechetsProduits: parseFloat(e.target.value) || 0 })}
                        className="w-full bg-gray-50 border border-gray-200 rounded-xl p-2.5 font-bold"
                      />
                    </div>
                  </div>
                );
              })()}

              {/* Évaluation automatique de conformité selon les seuils configurés */}
              {(() => {
                const evalResult = db.getEnvMonitoringEvaluation(envFormData);
                const allSiteSeuils = db.getSeuilsEnv().filter(s => s.actif && (s.site === 'TOUS' || s.site === envFormData.site));
                const nonValidesCount = allSiteSeuils.filter(s => !s.valide).length;

                if (!evalResult.evaluable) {
                  return (
                    <div className="p-3 rounded-2xl border bg-amber-50 border-amber-200 text-amber-800 text-[11px] font-bold space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <span className="text-base">ℹ️</span>
                          <span>Relevé sans seuil applicable, non évalué</span>
                        </div>
                        <span className="px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider bg-amber-200 text-amber-950 shrink-0 ml-2">
                          NON ÉVALUÉ
                        </span>
                      </div>
                      {nonValidesCount > 0 && (
                        <p className="text-[10px] text-amber-700 font-semibold ml-6">
                          {nonValidesCount} seuil(s) non validé(s) ignoré(s)
                        </p>
                      )}
                    </div>
                  );
                }

                return (
                  <div className={`p-3 rounded-2xl border text-[11px] font-bold space-y-1 ${
                    evalResult.conforme ? 'bg-emerald-50 border-emerald-200 text-emerald-800' : 'bg-rose-50 border-rose-200 text-rose-800'
                  }`}>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <span className="text-base">{evalResult.conforme ? '✓' : '⚠️'}</span>
                        <span>
                          {evalResult.conforme 
                            ? 'Paramètres mesurés conformes aux seuils environnementaux applicables' 
                            : `Dépassement détecté : ${evalResult.depassements.join(' · ')}`}
                        </span>
                      </div>
                      <span className={`px-2.5 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider shrink-0 ml-2 ${
                        evalResult.conforme ? 'bg-emerald-200 text-emerald-950' : 'bg-rose-200 text-rose-950'
                      }`}>
                        {evalResult.conforme ? 'CONFORME' : 'NON CONFORME'}
                      </span>
                    </div>
                    {nonValidesCount > 0 && (
                      <p className="text-[10px] text-gray-500 font-medium ml-6">
                        {nonValidesCount} seuil(s) non validé(s) ignoré(s)
                      </p>
                    )}
                  </div>
                );
              })()}
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-gray-100">
              <button
                onClick={() => setShowEnvModal(false)}
                className="px-4 py-2 text-gray-600 hover:bg-gray-100 rounded-xl text-xs font-bold"
              >
                Annuler
              </button>
              <button
                onClick={async () => {
                  const evalResult = db.getEnvMonitoringEvaluation(envFormData);
                  const newRecord: EnvMonitoring = {
                    id: crypto.randomUUID(),
                    site: envFormData.site,
                    date: envFormData.date,
                    consommationEau: envFormData.consommationEau,
                    consommationGasoil: envFormData.consommationGasoil,
                    poussieres: envFormData.poussieres,
                    dechetsProduits: envFormData.dechetsProduits,
                    conforme: evalResult.conforme,
                    aspectEnvironnementalLie: envFormData.aspectEnvironnementalLie || undefined,
                  };
                  await db.addEnvMonitoring(newRecord);
                  refreshEnv();
                  setShowEnvModal(false);
                }}
                className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all cursor-pointer"
              >
                Enregistrer le Relevé
              </button>
            </div>
          </div>
        </div>
      )}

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

export function StatCard({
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
      <div className="absolute top-0 right-0 p-6 opacity-[0.03] group-hover:scale-125 transition-transform pointer-events-none">
        <Activity className="w-16 h-16" />
      </div>
    </div>
  );
}

// --- NEW HSE EXPERT MODULES ---

export function EmergencyBanner({ site }: { site: Site | "TOUS" }) {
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

