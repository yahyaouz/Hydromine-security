import { compressImage } from "./SettingsModule";
import React, { useState, useEffect, useRef } from "react";
import {
  BookOpen, AlertTriangle, CheckCircle, User, MapPin, Clock, Users, Plus, Search, Trash2,
  FileDown, Camera, History, Edit, Calendar, ShieldAlert, Info, Check
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Site, Sensibilisation, PlanAction, DialogueEditLog, ExerciceUrgence, SujetConsultationSST } from "../types";
import { db } from "../lib/db";
import { sanitizeInput, validateImageFile } from "../lib/security";
import { PDFDownloadLink } from "./PDFDownloadLink";
import { DemandeSuppressionModal } from "./DemandeSuppressionModal";
import { SUJETS_73_CONFIG, SUJETS_ENV_CONFIG } from "../constants/sensibilisation";
import { SUJETS_QUALITE_CONFIG, PERIODE_ERREUR_HUMAINE_MOIS } from "../constants/qualite9001";
import { generateSensibilisationPDF } from "../lib/pdf";
import { Pagination } from "./CommonUI";
import bannerExcellence from "../assets/images/Banner excellence.jpg";
import { getCurrentLocalDateTimeString, getTodayLocalDateString } from "../lib/dateUtils";
import { seesAllSites, canWriteData } from "../lib/permissions";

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

const THEMES_QUALITE = [
  "Politique Qualité et objectifs du SMQ",
  "Culture Qualité et comportement éthique (ISO 9001:2026)",
  "Satisfaction client et exigences produit/service",
  "Traitement des non-conformités et actions correctives",
  "Maîtrise documentaire et informations documentées",
  "Rôle et responsabilités qualité de chacun",
  "Forage et prévention de l'erreur humaine avant le tir (ISO 9001 §8.5.1 g)",
];

const THEMES_ENVIRONNEMENT = [
  "Politique environnementale et objectifs",
  "Gestion des déchets et pollution",
  "Situations d'urgence environnementale",
];

const isHseAdminUser = (u: any): boolean =>
  seesAllSites(u);

// Comparaison de texte insensible à la casse et aux accents
const foldText = (t?: string | null): string =>
  (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

// Construit une entrée du journal avec l'auteur réellement connecté
const buildEditLog = (
  item: { id: string; site: string; theme: string },
  changes: DialogueEditLog["changes"],
): DialogueEditLog => {
  const u: any = db.getCurrentUser();
  return {
    id: crypto.randomUUID(),
    dialogueId: item.id,
    modifiedAt: new Date().toISOString(),
    modifiedBy: u?.name || u?.email || "Utilisateur non identifié",
    site: item.site,
    theme: item.theme,
    changes,
  };
};

export function SensibilisationModule() {
  const FormComponent = SensibilisationForm as any;
  const currentUser = db.getCurrentUser();
  const isHseAdmin = isHseAdminUser(currentUser);
  const userSite = currentUser?.site && currentUser.site !== "TOUS" ? (currentUser.site as string) : "";
  // Un non-administrateur rattaché à un chantier reste enfermé dans ce chantier
  const canPickSite = isHseAdmin || !userSite;

  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<Sensibilisation | null>(null);
  const [showJournal, setShowJournal] = useState(false);
  const [historyLogs, setHistoryLogs] = useState<DialogueEditLog[]>(
    db.getDialogueEditLogs()
  );
  const [search, setSearch] = useState("");
  const [filterSiteState, setFilterSiteState] = useState<string>("TOUS");
  const filterSite = canPickSite ? filterSiteState : userSite;
  const [filterNorme, setFilterNorme] = useState<string>("TOUS");
  const [items, setItems] = useState<Sensibilisation[]>(
    db.getSensibilisations(),
  );
  const [activeTab, setActiveTab] = useState<"SENSIBILISATIONS" | "EXERCICES">("SENSIBILISATIONS");
  const [exercices, setExercices] = useState<ExerciceUrgence[]>(db.getExercicesUrgence());
  const [showExerciceModal, setShowExerciceModal] = useState(false);
  const [selectedExerciceForCapa, setSelectedExerciceForCapa] = useState<ExerciceUrgence | null>(null);

  // Form state for new ExerciceUrgence (aucune valeur par défaut inventée)
  const [exDate, setExDate] = useState(getTodayLocalDateString());
  const [exSite, setExSite] = useState<string>(userSite);
  const [exType, setExType] = useState<'SUR_TABLE' | 'SIMULATION' | 'EVACUATION' | 'URGENCE_REELLE'>('SUR_TABLE');
  const [exTypeUrgence, setExTypeUrgence] = useState<'SST' | 'ENVIRONNEMENT' | 'MIXTE'>('SST');
  const [exScenario, setExScenario] = useState('');
  const [exParticipants, setExParticipants] = useState<string>('');
  const [exObservations, setExObservations] = useState('');
  const [exPlanRevise, setExPlanRevise] = useState(false);
  const [exPartiesExternes, setExPartiesExternes] = useState(false);
  const [exReponse, setExReponse] = useState('');
  const [exAttenuation, setExAttenuation] = useState('');
  const [exError, setExError] = useState('');
  const [exSaving, setExSaving] = useState(false);

  // Quick CAPA modal state
  const [capaDesc, setCapaDesc] = useState('');
  const [capaResp, setCapaResp] = useState('');
  const [capaDelai, setCapaDelai] = useState('');
  const [capaError, setCapaError] = useState('');
  const [capaSaving, setCapaSaving] = useState(false);

  const refresh = () => {
    setItems(db.getSensibilisations());
    setHistoryLogs(db.getDialogueEditLogs());
    setExercices(db.getExercicesUrgence());
  };

  useEffect(() => {
    const off = db.onChange(refresh);
    return off;
  }, []);

  // Échap ferme les fenêtres ouvertes
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      if (showExerciceModal) setShowExerciceModal(false);
      else if (selectedExerciceForCapa) setSelectedExerciceForCapa(null);
      else if (showJournal) setShowJournal(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showExerciceModal, selectedExerciceForCapa, showJournal]);

  const filteredItems = items
    .filter((item) => filterSite === "TOUS" || item.site === filterSite)
    .filter((item) => {
      if (filterNorme === "TOUS") return true;
      const itemNorme = item.norme || "SECURITE";
      return itemNorme === filterNorme;
    })
    .filter((item) => {
      const q = foldText(search).trim();
      if (!q) return true;
      return foldText(item.theme).includes(q) || foldText(item.animateur).includes(q) || foldText(item.secteur).includes(q);
    })
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const filteredExercices = exercices
    .filter((e) => filterSite === "TOUS" || e.site === filterSite)
    .filter((e) => {
      const q = foldText(search).trim();
      if (!q) return true;
      return (
        foldText(e.scenario).includes(q) ||
        foldText(e.observations).includes(q) ||
        foldText(e.type).includes(q)
      );
    })
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  // Journal : visible uniquement pour les chantiers accessibles, du plus récent au plus ancien
  const visibleLogs = historyLogs
    .filter((l) => canPickSite || l.site === userSite)
    .sort((a, b) => (b.modifiedAt || "").localeCompare(a.modifiedAt || ""));

  const [deleteTargetItem, setDeleteTargetItem] = useState<{ id: string; libelle: string; site: Site; collection: string; directDelete: () => Promise<boolean | void> } | null>(null);
  const [toast, setToast] = useState<{ msg: string; type: "ok" | "error" } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (msg: string, type: "ok" | "error" = "ok") => {
    setToast({ msg, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), type === "error" ? 7000 : 3500);
  };
  useEffect(() => {
    return () => {
      if (toastTimer.current) clearTimeout(toastTimer.current);
    };
  }, []);

  const openExerciceModal = () => {
    setExDate(getTodayLocalDateString());
    setExSite(canPickSite ? (filterSite !== "TOUS" ? filterSite : "") : userSite);
    setExType('SUR_TABLE');
    setExTypeUrgence('SST');
    setExScenario('');
    setExObservations('');
    setExParticipants('');
    setExPlanRevise(false);
    setExPartiesExternes(false);
    setExReponse('');
    setExAttenuation('');
    setExError('');
    setShowExerciceModal(true);
  };

  const handleCreateExercice = (e: React.FormEvent) => {
    e.preventDefault();
    if (exSaving) return;
    setExError('');
    const siteValue = canPickSite ? exSite : userSite;
    if (!siteValue || !SITES.includes(siteValue as Site)) {
      setExError("Le site de l'exercice est obligatoire.");
      return;
    }
    if (!exDate) {
      setExError("La date de l'exercice est obligatoire.");
      return;
    }
    if (exDate > getTodayLocalDateString()) {
      setExError("La date de l'exercice ne peut pas être située dans le futur.");
      return;
    }
    const scenario = sanitizeInput(exScenario).trim();
    const observations = sanitizeInput(exObservations).trim();
    if (scenario.length < 15) {
      setExError("Le scénario doit comporter au moins 15 caractères.");
      return;
    }
    const nbParticipants = Number(exParticipants);
    if (!exParticipants || !Number.isInteger(nbParticipants) || nbParticipants < 1) {
      setExError("Le nombre de participants est obligatoire : un entier supérieur ou égal à 1.");
      return;
    }
    if (observations.length < 15) {
      setExError("Les observations et retours d'expérience doivent comporter au moins 15 caractères.");
      return;
    }
    const reponse = sanitizeInput(exReponse).trim();
    const attenuation = sanitizeInput(exAttenuation).trim();
    if (exType === 'URGENCE_REELLE' && (reponse.length < 15 || attenuation.length < 15)) {
      setExError("Pour une urgence réelle, décrivez la réponse apportée et l'atténuation des conséquences (15 caractères minimum chacune, ISO 14001 §8.2 b et c).");
      return;
    }

    setExSaving(true);
    const newEx: ExerciceUrgence = {
      id: `ex-urg-${crypto.randomUUID()}`,
      site: siteValue as Site,
      date: exDate,
      type: exType,
      typeUrgence: exTypeUrgence,
      scenario,
      participants: nbParticipants,
      observations,
      planRevise: exPlanRevise,
      partiesExternesInformees: exPartiesExternes,
      ...(exType === 'URGENCE_REELLE' ? { reponseApportee: reponse, attenuationImpacts: attenuation } : {}),
      createdAt: getTodayLocalDateString(),
    };

    // Enregistrement local immédiat ; l'envoi serveur se fait en arrière-plan (jamais bloquant, hors ligne compris)
    db.addExerciceUrgence(newEx).catch((err) => console.warn("Exercice d'urgence : envoi serveur différé", err));
    refresh();
    setShowExerciceModal(false);
    setExSaving(false);
    showToast("Exercice d'urgence consigné.");
  };

  const handleDeleteExercice = (ex: ExerciceUrgence) => {
    setDeleteTargetItem({
      id: ex.id,
      libelle: `Exercice d'urgence ${ex.type} (${ex.date})`,
      site: ex.site,
      collection: 'exercices_urgence',
      directDelete: async () => {
        const ok = await db.deleteExerciceUrgence(ex.id);
        if (ok) {
          refresh();
        }
        return ok;
      }
    });
  };

  const handleDeleteSensibilisation = (item: Sensibilisation) => {
    setDeleteTargetItem({
      id: item.id,
      libelle: `Causerie : ${item.theme} (${item.date})`,
      site: item.site,
      collection: 'sensibilisations',
      directDelete: async () => {
        const ok = await db.deleteSensibilisation(item.id);
        if (ok) {
          refresh();
        }
        return ok;
      }
    });
  };

  const openCapaModal = (ex: ExerciceUrgence) => {
    setSelectedExerciceForCapa(ex);
    setCapaDesc(`Action corrective suite à l'exercice (${ex.type}) : ${ex.scenario.slice(0, 100)}`);
    setCapaResp('');
    setCapaDelai('');
    setCapaError('');
  };

  const handleCreateCapaForExercice = (e: React.FormEvent) => {
    e.preventDefault();
    if (capaSaving) return;
    setCapaError('');
    if (!selectedExerciceForCapa) return;
    const description = sanitizeInput(capaDesc).trim();
    const responsable = sanitizeInput(capaResp).trim();
    if (description.length < 10) {
      setCapaError("La description de l'action CAPA est obligatoire (au moins 10 caractères).");
      return;
    }
    if (responsable.length < 2) {
      setCapaError("Veuillez désigner un responsable pour cette action.");
      return;
    }
    if (!capaDelai) {
      setCapaError("L'échéance de l'action est obligatoire.");
      return;
    }
    if (capaDelai < getTodayLocalDateString()) {
      setCapaError("L'échéance ne peut pas être antérieure à aujourd'hui.");
      return;
    }

    setCapaSaving(true);
    const newCapaId = `capa-urg-${crypto.randomUUID()}`;
    const newCapa: PlanAction = {
      id: newCapaId,
      description,
      responsable,
      delai: capaDelai,
      statut: 'A FAIRE',
      site: selectedExerciceForCapa.site,
      originType: 'URGENCE',
      originId: selectedExerciceForCapa.id,
      typeMesure: 'ORGANISATIONNELLE',
      justificationHierarchie: "Action corrective issue du débriefing de l'exercice d'urgence minier",
      createdAt: getTodayLocalDateString(),
    };

    // Enregistrements locaux immédiats ; envois serveur en arrière-plan
    db.addPlanAction(newCapa).catch((err) => console.warn("CAPA exercice : envoi serveur différé", err));
    db.updateExerciceUrgence(selectedExerciceForCapa.id, { planActionId: newCapaId }).catch((err) => console.warn("Exercice : mise à jour serveur différée", err));
    refresh();
    setSelectedExerciceForCapa(null);
    setCapaDesc('');
    setCapaResp('');
    setCapaDelai('');
    setCapaSaving(false);
    showToast("Action corrective créée et rattachée à l'exercice.");
  };

  const updateStatus = (
    item: Sensibilisation,
    statut: "A FAIRE" | "EN COURS" | "FAIT",
  ) => {
    const ancien = item.statut || "FAIT";
    if (ancien === statut) return;
    if (statut === "FAIT") {
      // Passage à « FAIT » : mêmes exigences qu'à la saisie d'une séance réalisée
      if (!item.date || new Date(item.date).getTime() > Date.now()) {
        showToast("Impossible de passer à FAIT : la date de la séance est dans le futur.", "error");
        return;
      }
      if (!item.animateur || !item.animateur.trim()) {
        showToast("Impossible de passer à FAIT : l'animateur n'est pas renseigné. Ouvrez « Modifier » pour le compléter.", "error");
        return;
      }
      if (!item.presents || item.presents < 1) {
        showToast("Impossible de passer à FAIT : le nombre de participants n'est pas renseigné. Ouvrez « Modifier » pour le compléter.", "error");
        return;
      }
      if (!item.photo) {
        showToast("Impossible de passer à FAIT : la photo preuve est obligatoire. Ouvrez « Modifier » pour l'ajouter.", "error");
        return;
      }
    }
    db.addDialogueEditLog(
      buildEditLog(item, [{ field: "Statut", oldVal: ancien, newVal: statut }]),
    ).catch((err) => console.warn("Journal dialogue : envoi serveur différé", err));
    db.updateSensibilisation(item.id, { statut }).catch((err) => console.warn("Dialogue : envoi serveur différé", err));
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
            {activeTab === "SENSIBILISATIONS" ? <Users className="w-6 h-6 font-bold" /> : <ShieldAlert className="w-6 h-6 font-bold text-rose-400" />}
          </div>
          <div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              {activeTab === "SENSIBILISATIONS" ? "Dialogues de Sécurité & Causeries" : "Exercices d'Urgence & Simulations"}
            </h2>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-200/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              {activeTab === "SENSIBILISATIONS" ? "Sensibilisations terrain & rituels HSE" : "Clause ISO 45001 / 14001 §8.2 • Essais périodiques & retours d'expérience"}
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
            <span>Journal des Modifs ({visibleLogs.length})</span>
          </button>
          {canWriteData(db.getCurrentUser()) && <button
            onClick={() => {
              if (activeTab === "SENSIBILISATIONS") {
                setEditingItem(null);
                setShowForm(true);
              } else {
                openExerciceModal();
              }
            }}
            className="w-12 h-12 bg-mines text-white rounded-xl flex items-center justify-center shadow-md active:scale-95 transition-all cursor-pointer border border-[#D4AF37]/50"
            title={activeTab === "SENSIBILISATIONS" ? "Nouvelle sensibilisation" : "Nouvel exercice d'urgence"}
          >
            <Plus className="w-6 h-6 font-black" />
          </button>}
        </div>
      </div>

      {/* Rappel §8.5.1 g : une causerie « règles contre l'erreur humaine avant le tir » par site et par trimestre (décision Hydromines) */}
      {activeTab === "SENSIBILISATIONS" && (() => {
        const SITES_EH = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
        const sitesVus = canPickSite ? (filterSite && filterSite !== "TOUS" ? [filterSite] : SITES_EH) : [userSite];
        const d = new Date();
        const debut = new Date(d.getFullYear(), d.getMonth() - (PERIODE_ERREUR_HUMAINE_MOIS - 1), 1);
        const debutStr = `${debut.getFullYear()}-${String(debut.getMonth() + 1).padStart(2, "0")}`;
        const lignes = sitesVus.map((sv) => {
          const faites = items
            .filter((s) => s.site === sv && (s.statut === "FAIT" || (s as any).statut === "EFFECTUE") && Boolean(s.date) && (s.sujetsQualite || []).includes("ERREUR_HUMAINE"))
            .map((s) => s.date)
            .sort();
          const derniere = faites.length > 0 ? faites[faites.length - 1] : null;
          return { sv, derniere, aJour: Boolean(derniere && derniere.slice(0, 7) >= debutStr) };
        });
        const enRetard = lignes.filter((l) => !l.aJour);
        return (
          <div data-testid="rappel-erreur-humaine" className={`p-4 rounded-2xl border text-xs ${enRetard.length > 0 ? "bg-amber-50 border-amber-300 text-amber-900" : "bg-emerald-50 border-emerald-200 text-emerald-900"}`}>
            <p className="font-black">Causerie trimestrielle « règles contre l'erreur humaine avant le tir » (ISO 9001 §8.5.1 g)</p>
            <p className="mt-1">À faire une fois par trimestre sur chaque site : vérification du front et de la foration par le mineur avant le chargement, arrêt et annonce au chef de poste en cas de risque. Choisir l'objet « Sensibilisation qualité » et cocher ce thème.</p>
            <ul className="mt-2 space-y-0.5">
              {lignes.map((l) => (
                <li key={l.sv} data-testid="rappel-erreur-humaine-site">
                  <span className="font-bold">{l.sv}</span> : {l.derniere ? `dernière le ${l.derniere}` : "aucune enregistrée"} {l.aJour ? "(à jour)" : "(à faire)"}
                </li>
              ))}
            </ul>
          </div>
        );
      })()}

      {/* Sélecteur d'onglets principaux */}
      <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm max-w-xl">
        <button
          onClick={() => setActiveTab("SENSIBILISATIONS")}
          className={`flex-1 py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "SENSIBILISATIONS"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Users className="w-4 h-4 text-[#D4AF37]" />
          <span>Causeries ({items.length})</span>
        </button>
        <button
          onClick={() => setActiveTab("EXERCICES")}
          className={`flex-1 py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeTab === "EXERCICES"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <ShieldAlert className="w-4 h-4 text-rose-500" />
          <span>Exercices d'urgence ({exercices.length})</span>
        </button>
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            placeholder={activeTab === "SENSIBILISATIONS" ? "RECHERCHER UNE CAUSERIE..." : "RECHERCHER UN EXERCICE (SCÉNARIO, OBSERVATIONS)..."}
            className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
        <div className="space-y-2">
          {!canPickSite && (
            <div className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-slate-900 text-white text-[9px] font-black uppercase tracking-widest">
              <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" />
              Site : {userSite}
            </div>
          )}
          <div className={`flex gap-2 overflow-x-auto pb-1 scrollbar-hide ${canPickSite ? "" : "hidden"}`}>
            {["TOUS", ...SITES].map((s) => (
              <button
                key={s}
                onClick={() => setFilterSiteState(s)}
                className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all shrink-0 ${filterSite === s ? "bg-slate-900 border-slate-900 text-white shadow-md" : "bg-white border-slate-100 text-slate-400"}`}
              >
                {s}
              </button>
            ))}
          </div>
          {activeTab === "SENSIBILISATIONS" && (
            <div className="flex items-center gap-2 overflow-x-auto pb-1 scrollbar-hide">
              <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider shrink-0 mr-1">Norme :</span>
              {["TOUS", "SECURITE", "QUALITE", "ENVIRONNEMENT", "MULTIPLE"].map((n) => (
                <button
                  key={n}
                  onClick={() => setFilterNorme(n)}
                  className={`px-4 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all shrink-0 ${filterNorme === n ? "bg-slate-900 border-slate-900 text-white shadow-sm" : "bg-white border-slate-100 text-slate-400 hover:text-slate-600"}`}
                >
                  {n}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>

      {activeTab === "SENSIBILISATIONS" ? (
        <div className="space-y-4">
        {filteredItems.length === 0 && (
          <div className="p-12 text-center bg-white rounded-[2.5rem] border border-slate-200 text-xs font-bold text-slate-500">
            Aucune séance enregistrée pour ces critères.
          </div>
        )}
        <React.Fragment key={`${filterSite}|${filterNorme}|${search}`}>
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
                    <span className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ${
                      item.norme === 'QUALITE' ? 'bg-purple-50 text-purple-600'
                      : item.norme === 'ENVIRONNEMENT' ? 'bg-green-50 text-green-600'
                      : item.norme === 'MULTIPLE' ? 'bg-amber-50 text-amber-600'
                      : 'bg-blue-50 text-blue-600'
                    }`}>
                      {item.norme || 'SECURITE'}
                    </span>
                    {item.objet && (
                      <span className={`text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider ${
                        item.objet === 'COMPETENCE'
                          ? 'bg-blue-100/80 text-blue-800 border border-blue-200'
                          : item.objet === 'SENSIBILISATION_SST'
                          ? 'bg-amber-100/80 text-amber-800 border border-amber-200'
                          : item.objet === 'SENSIBILISATION_ENV'
                          ? 'bg-emerald-100/80 text-emerald-800 border border-emerald-200'
                          : item.objet === 'SENSIBILISATION_QUALITE'
                          ? 'bg-indigo-100/80 text-indigo-800 border border-indigo-200'
                          : 'bg-red-100/80 text-red-800 border border-red-200'
                      }`}>
                        {item.objet === 'COMPETENCE'
                          ? 'Compétence §7.2'
                          : item.objet === 'SENSIBILISATION_SST'
                          ? `SST §7.3 (${item.sujets73?.length || 0}/6)`
                          : item.objet === 'SENSIBILISATION_ENV'
                          ? `ENV §7.3 (${item.sujetsEnv?.length || 0}/4)`
                          : item.objet === 'SENSIBILISATION_QUALITE'
                          ? `Qualité §7.3 (${item.sujetsQualite?.length || 0}/5)`
                          : 'Urgence'}
                      </span>
                    )}
                    {item.objet === 'COMPETENCE' && item.efficaciteEvaluee && (
                      <span className="text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-200">
                        Efficacité validée §7.2c
                      </span>
                    )}
                    {item.sujetConsultation && (
                      <span className="text-[8px] font-black px-2 py-0.5 rounded-full uppercase tracking-wider bg-indigo-100 text-indigo-800 border border-indigo-200" title={`Sujet de consultation ISO 45001 §5.4 : ${item.sujetConsultation}`}>
                        Consultation §5.4 : {item.sujetConsultation}
                      </span>
                    )}
                    <span className="text-[9px] font-bold text-gray-300 font-mono italic">
                      {new Date(item.date).toLocaleDateString("fr-FR")}
                    </span>
                    <select
                      value={item.statut || "FAIT"}
                      aria-label="Statut de la séance"
                      onChange={(e) =>
                        updateStatus(item, e.target.value as any)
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
                <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2 shrink-0">
                  <PDFDownloadLink
                    generateFn={() => generateSensibilisationPDF(item, true)}
                    filename={`${item.norme === 'QUALITE' ? 'CQ' : item.norme === 'ENVIRONNEMENT' ? 'CE' : item.norme === 'MULTIPLE' ? 'CHSE' : 'TBT'}_${(item.theme || 'thematique').replace(/[\/\\?%*:|"<>]/g, '_')}_${item.site || 'site'}.pdf`}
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
                    <span className="relative z-10 font-bold text-slate-700">Télécharger PDF</span>
                  </PDFDownloadLink>

                  {canWriteData(db.getCurrentUser()) && <button
                    onClick={() => {
                      setEditingItem(item);
                      setShowForm(true);
                    }}
                    className="flex items-center gap-2 px-5 py-3 bg-indigo-50 hover:bg-indigo-100 text-indigo-700 border border-indigo-200 rounded-2xl font-black text-[10px] uppercase tracking-wider shadow-sm hover:shadow-md transition-all cursor-pointer active:scale-95 shrink-0"
                  >
                    <Edit className="w-4 h-4 text-indigo-600 shrink-0" />
                    <span className="font-bold">Modifier</span>
                  </button>}

                  {isHseAdmin && (
                    (canWriteData(db.getCurrentUser()) && <button
                      onClick={() => handleDeleteSensibilisation(item)}
                      className="p-3 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-200 rounded-2xl transition-all shadow-sm cursor-pointer active:scale-95 shrink-0"
                      title="Supprimer définitivement"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>)
                  )}
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400">
                    <Users className="w-4 h-4" />
                  </div>
                  <span className="text-[10px] font-black text-gray-600">
                    {item.presents > 0 ? item.presents : "—"}{" "}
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
                {item.animateur && (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400">
                      <User className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-black text-gray-600">{item.animateur}</span>
                  </div>
                )}
                {item.secteur && (
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gray-50 rounded-lg flex items-center justify-center text-gray-400">
                      <MapPin className="w-4 h-4" />
                    </div>
                    <span className="text-[10px] font-black text-gray-600">{item.secteur}</span>
                  </div>
                )}
              </div>

              {(item.commentairesSalaries || item.actionsRetenues) && (
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {item.commentairesSalaries && (
                    <div className="bg-indigo-50/50 p-3 rounded-2xl border border-indigo-100">
                      <p className="text-[8px] font-black uppercase text-indigo-500 tracking-wider">💬 Avis des travailleurs</p>
                      <p className="text-[11px] font-semibold text-indigo-900 mt-1 whitespace-pre-wrap" dir="ltr">{item.commentairesSalaries}</p>
                    </div>
                  )}
                  {item.actionsRetenues && (
                    <div className="bg-teal-50/50 p-3 rounded-2xl border border-teal-100">
                      <p className="text-[8px] font-black uppercase text-teal-600 tracking-wider">✅ Actions retenues</p>
                      <p className="text-[11px] font-semibold text-teal-900 mt-1 whitespace-pre-wrap" dir="ltr">{item.actionsRetenues}</p>
                    </div>
                  )}
                </div>
              )}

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
        </React.Fragment>
      </div>
      ) : (
        <div className="space-y-4">
          {filteredExercices.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-[2.5rem] border border-slate-200 space-y-3 shadow-sm">
              <div className="w-16 h-16 bg-rose-50 text-rose-500 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                <ShieldAlert className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-slate-900 uppercase">
                Aucun exercice d'urgence enregistré pour ce site
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto font-medium">
                Conformément aux clauses ISO 45001 §8.2 et ISO 14001 §8.2, réalisez des exercices sur table, simulations ou évacuations périodiques pour tester la réactivité opérationnelle.
              </p>
              {canWriteData(db.getCurrentUser()) && <button
                onClick={openExerciceModal}
                className="mt-4 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Consigner un exercice d'urgence
              </button>}
            </div>
          ) : (
            <React.Fragment key={`ex|${filterSite}|${search}`}>
            <Pagination
              items={filteredExercices}
              itemsPerPage={5}
              renderItem={(ex) => (
                <motion.div
                  key={ex.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm hover:shadow-md transition-all relative overflow-hidden group space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[8px] font-black bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full uppercase tracking-widest">
                          {ex.site}
                        </span>
                        <span className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border ${
                          ex.type === 'SUR_TABLE' ? 'bg-indigo-50 text-indigo-700 border-indigo-200'
                          : ex.type === 'SIMULATION' ? 'bg-amber-50 text-amber-700 border-amber-200'
                          : ex.type === 'EVACUATION' ? 'bg-purple-50 text-purple-700 border-purple-200'
                          : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}>
                          {ex.type === 'SUR_TABLE' ? 'Exercice sur table'
                            : ex.type === 'SIMULATION' ? 'Simulation terrain'
                            : ex.type === 'EVACUATION' ? 'Évacuation fond'
                            : 'Urgence réelle'}
                        </span>
                        <span className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border ${
                          ex.typeUrgence === 'ENVIRONNEMENT' ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : ex.typeUrgence === 'MIXTE' ? 'bg-cyan-50 text-cyan-700 border-cyan-200'
                          : 'bg-slate-100 text-slate-700 border-slate-200'
                        }`}>
                          {ex.typeUrgence || 'SST'}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 pt-1 text-xs text-slate-500 font-bold">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {ex.date}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="flex items-center gap-1.5">
                          <Users className="w-3.5 h-3.5 text-slate-400" />
                          {ex.participants} participant(s)
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      {isHseAdmin && (
                        (canWriteData(db.getCurrentUser()) && <button
                          onClick={() => handleDeleteExercice(ex)}
                          className="p-3 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-200 rounded-2xl transition-all shadow-sm cursor-pointer active:scale-95 shrink-0"
                          title="Supprimer l'exercice"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>)
                      )}
                    </div>
                  </div>

                  {/* Scénario */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">🎯 Scénario testé :</p>
                    <p className="text-xs font-semibold text-slate-800 leading-relaxed whitespace-pre-wrap">{ex.scenario}</p>
                  </div>

                  {/* Observations & Retours d'expérience */}
                  <div className="bg-amber-50/40 p-4 rounded-2xl border border-amber-100/80 space-y-1">
                    <p className="text-[9px] font-black uppercase text-amber-700 tracking-wider">📋 Constats & Retours d'expérience :</p>
                    <p className="text-xs font-semibold text-slate-800 leading-relaxed whitespace-pre-wrap">{ex.observations}</p>
                  </div>

                  {/* Statuts conformité & CAPA */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-slate-100">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                        ex.planRevise
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-amber-50 text-amber-800 border-amber-200'
                      }`}>
                        {ex.planRevise ? <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> : <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />}
                        {ex.planRevise ? 'Plan d\'urgence révisé' : 'Plan d\'urgence non révisé'}
                      </span>

                      <span className={`text-[10px] font-bold px-3 py-1.5 rounded-xl border flex items-center gap-1.5 ${
                        ex.partiesExternesInformees
                          ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                          : 'bg-slate-100 text-slate-600 border-slate-200'
                      }`}>
                        {ex.partiesExternesInformees ? <CheckCircle className="w-3.5 h-3.5 text-emerald-600" /> : <Info className="w-3.5 h-3.5 text-slate-400" />}
                        {ex.partiesExternesInformees ? 'Services de secours / Tiers associés' : 'Tiers non associés'}
                      </span>
                    </div>

                    {!ex.planRevise && (
                      <div className="flex items-center gap-2">
                        {ex.planActionId ? (
                          <span className="text-[10px] font-black bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                            <Check className="w-3.5 h-3.5 text-blue-600" />
                            CAPA #{ex.planActionId.slice(-6)} rattachée
                          </span>
                        ) : (
                          (canWriteData(db.getCurrentUser()) && <button
                            onClick={() => openCapaModal(ex)}
                            className="px-4 py-2 bg-rose-600 hover:bg-rose-500 text-white rounded-xl text-[10px] font-black uppercase tracking-wider transition-all shadow-sm flex items-center gap-1.5 cursor-pointer active:scale-95"
                          >
                            <Plus className="w-3.5 h-3.5" /> Créer une CAPA
                          </button>)
                        )}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            />
            </React.Fragment>
          )}
        </div>
      )}

      {/* Modal de création d'exercice d'urgence */}
      <AnimatePresence>
        {showExerciceModal && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4 md:p-8 flex justify-center items-center"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-2xl bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-6 md:p-8 space-y-6 max-h-[90vh] overflow-y-auto"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-rose-50 rounded-2xl text-rose-600 border border-rose-100">
                    <ShieldAlert className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-lg font-black text-slate-900 uppercase">
                      Nouvel Exercice d'Urgence (ISO 45001 / 14001 §8.2)
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      Simulation, exercice sur table ou évacuation fond
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowExerciceModal(false)}
                  className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-black hover:bg-slate-200 transition-all cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {exError && (
                <div className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0" />
                  <span>{exError}</span>
                </div>
              )}

              <form onSubmit={handleCreateExercice} className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Date de l'exercice *</label>
                    <input
                      type="date"
                      required
                      value={exDate}
                      onChange={(e) => setExDate(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Site minier *</label>
                    <select
                      required
                      value={canPickSite ? exSite : userSite}
                      disabled={!canPickSite}
                      onChange={(e) => setExSite(e.target.value)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 disabled:opacity-70"
                    >
                      {canPickSite && <option value="">-- Choisir le site --</option>}
                      {(canPickSite ? SITES : [userSite as Site]).map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Type d'exercice *</label>
                    <select
                      value={exType}
                      onChange={(e) => setExType(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                    >
                      <option value="SUR_TABLE">SUR_TABLE — Exercice sur table (État-major)</option>
                      <option value="SIMULATION">SIMULATION — Simulation terrain pratique</option>
                      <option value="EVACUATION">EVACUATION — Exercice d'évacuation fond</option>
                      <option value="URGENCE_REELLE">URGENCE_REELLE — Événement / Urgence réelle</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Thématique d'urgence *</label>
                    <select
                      value={exTypeUrgence}
                      onChange={(e) => setExTypeUrgence(e.target.value as any)}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                    >
                      <option value="SST">SST — Sécurité & Santé au Travail</option>
                      <option value="ENVIRONNEMENT">ENVIRONNEMENT — Urgence environnementale</option>
                      <option value="MIXTE">MIXTE — SST & Environnement combinés</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Nombre de participants *</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={exParticipants}
                    onChange={(e) => setExParticipants(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">
                    Scénario testé (≥ 15 caractères) *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Ex: Simulation d'incendie sur chargeuse en rampe -150m avec mise en œuvre des auto-sauveteurs et repli en chambre de refuge..."
                    value={exScenario}
                    onChange={(e) => setExScenario(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-800 leading-relaxed"
                  />
                  <span className="text-[10px] text-slate-400 font-bold">{exScenario.trim().length}/15 car. min</span>
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">
                    Observations & retours d'expérience (≥ 15 caractères) *
                  </label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Ex: Évacuation réalisée en 4 minutes. Bonne étanchéité de la chambre de refuge. Dysfonctionnement mineur détecté sur une valve d'air comprimé..."
                    value={exObservations}
                    onChange={(e) => setExObservations(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-800 leading-relaxed"
                  />
                  <span className="text-[10px] text-slate-400 font-bold">{exObservations.trim().length}/15 car. min</span>
                </div>

                {exType === 'URGENCE_REELLE' && (
                  <div className="space-y-3 p-4 bg-rose-50 rounded-2xl border border-rose-200" data-testid="ex-urgence-reelle-bloc">
                    <div>
                      <label className="block text-[10px] font-black uppercase text-rose-800 mb-1.5">Réponse apportée (ISO 14001 §8.2 b, ≥ 15 caractères) *</label>
                      <textarea data-testid="ex-reponse" rows={2} value={exReponse} onChange={(e) => setExReponse(e.target.value)}
                        placeholder="Ex. : arrêt de l'engin, fuite colmatée, zone balisée, donneur d'ordre prévenu"
                        className="w-full bg-white border border-rose-200 rounded-xl p-3 text-xs font-medium text-slate-800" />
                    </div>
                    <div>
                      <label className="block text-[10px] font-black uppercase text-rose-800 mb-1.5">Atténuation des conséquences, proportionnée à l'ampleur (ISO 14001 §8.2 c, ≥ 15 caractères) *</label>
                      <textarea data-testid="ex-attenuation" rows={2} value={exAttenuation} onChange={(e) => setExAttenuation(e.target.value)}
                        placeholder="Ex. : absorbants épandus, sol souillé évacué en bac étanche vers le collecteur"
                        className="w-full bg-white border border-rose-200 rounded-xl p-3 text-xs font-medium text-slate-800" />
                    </div>
                  </div>
                )}

                {/* Questions booléennes normatives */}
                <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={exPlanRevise}
                      onChange={(e) => setExPlanRevise(e.target.checked)}
                      className="w-5 h-5 rounded text-slate-900 border-slate-300 focus:ring-slate-900"
                    />
                    <div>
                      <span className="text-xs font-black uppercase text-slate-800 block">Plan d'urgence révisé suite à l'exercice ?</span>
                      <span className="text-[10px] text-slate-500 font-medium">Cochez si le PUI ou les fiches réflexes ont été mis à jour suite au débriefing.</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 cursor-pointer pt-2 border-t border-slate-200/60">
                    <input
                      type="checkbox"
                      checked={exPartiesExternes}
                      onChange={(e) => setExPartiesExternes(e.target.checked)}
                      className="w-5 h-5 rounded text-slate-900 border-slate-300 focus:ring-slate-900"
                    />
                    <div>
                      <span className="text-xs font-black uppercase text-slate-800 block">Services d'urgence, donneur d'ordre ou intervenants informés ou associés ?</span>
                      <span className="text-[10px] text-slate-500 font-medium">Exigence ISO 45001 §8.2 d : communication et association des parties externes aux exercices.</span>
                    </div>
                  </label>
                </div>

                <div className="flex items-center justify-end gap-3 pt-3">
                  <button
                    type="button"
                    onClick={() => setShowExerciceModal(false)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-black text-xs uppercase tracking-wider hover:bg-slate-100 transition-all cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={exSaving}
                    className="px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer disabled:opacity-60"
                  >
                    Consigner l'exercice
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Modal Quick CAPA pour Exercice */}
      <AnimatePresence>
        {selectedExerciceForCapa && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-sm p-4 md:p-8 flex justify-center items-center"
          >
            <motion.div
              initial={{ scale: 0.95, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 20 }}
              className="w-full max-w-lg bg-white rounded-[2.5rem] border border-slate-200 shadow-2xl p-6 md:p-8 space-y-5"
            >
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div className="flex items-center gap-3">
                  <div className="p-3 bg-amber-50 rounded-2xl text-amber-600 border border-amber-100">
                    <AlertTriangle className="w-6 h-6" />
                  </div>
                  <div>
                    <h3 className="text-base font-black text-slate-900 uppercase">
                      Créer une CAPA post-exercice
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">
                      Exigence ISO 45001 §8.2 : Plan d'action correctif
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setSelectedExerciceForCapa(null)}
                  className="w-10 h-10 rounded-full bg-slate-100 text-slate-500 flex items-center justify-center font-black hover:bg-slate-200 transition-all cursor-pointer"
                >
                  ✕
                </button>
              </div>

              {capaError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold">
                  {capaError}
                </div>
              )}

              <form onSubmit={handleCreateCapaForExercice} className="space-y-4">
                <div className="bg-slate-50 p-3 rounded-xl border border-slate-100 text-xs text-slate-600">
                  <span className="font-bold text-slate-800">Exercice concerné :</span> {selectedExerciceForCapa.scenario.slice(0, 80)}... ({selectedExerciceForCapa.site})
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Description de l'action corrective *</label>
                  <textarea
                    required
                    rows={3}
                    value={capaDesc}
                    onChange={(e) => setCapaDesc(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-medium text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Responsable désigné *</label>
                  <input
                    type="text"
                    required
                    value={capaResp}
                    onChange={(e) => setCapaResp(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-black uppercase text-slate-600 mb-1.5">Échéance limite (Délai) *</label>
                  <input
                    type="date"
                    required
                    value={capaDelai}
                    onChange={(e) => setCapaDelai(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setSelectedExerciceForCapa(null)}
                    className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-black text-xs uppercase hover:bg-slate-100 transition-all cursor-pointer"
                  >
                    Annuler
                  </button>
                  <button
                    type="submit"
                    disabled={capaSaving}
                    className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer disabled:opacity-60"
                  >
                    Valider et créer la CAPA
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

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
                  ✕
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
                      Journal des Modifications • Dialogues de sécurité
                    </h3>
                    <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider mt-1">
                      Registre des actions d'édition • Traçabilité HSE EXCELLENCE
                    </p>
                  </div>
                </div>
                <button
                  onClick={() => setShowJournal(false)}
                  className="px-5 py-2.5 bg-slate-200 hover:bg-slate-300 text-slate-700 font-black rounded-xl text-[9px] uppercase tracking-wider cursor-pointer transition-all active:scale-95 flex items-center gap-1.5 shadow-sm"
                >
                  ✕ Quitter
                </button>
              </div>

              {/* Table / Content */}
              <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-4 custom-scrollbar">
                {visibleLogs.length === 0 ? (
                  <div className="py-20 text-center space-y-3">
                    <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto text-slate-300 animate-pulse">
                      <History className="w-8 h-8" />
                    </div>
                    <p className="text-sm font-bold uppercase tracking-wider text-slate-400">
                      Aucun enregistrement de modification trouvé
                    </p>
                    <p className="text-[10px] text-slate-300 uppercase tracking-widest font-black">
                      Les modifications et changements de statut des séances s'afficheront ici.
                    </p>
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-3xl border border-slate-150 bg-white shadow-inner">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-50 border-b border-slate-150 text-[9px] font-black uppercase tracking-widest text-slate-400 font-tech">
                          <th className="p-4 pl-6">Date de Modif</th>
                          <th className="p-4">Modifié Par</th>
                          <th className="p-4">Dialogue Concerné</th>
                          <th className="p-4">Détails des Changements</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-xs text-slate-700">
                        {visibleLogs.map((log) => (
                          <tr key={log.id} className="hover:bg-slate-50/30 transition-colors">
                            <td className="p-4 pl-6 font-mono text-[9.5px] text-slate-500 font-bold whitespace-nowrap">
                              {new Date(log.modifiedAt).toLocaleString("fr-FR")}
                            </td>
                            <td className="p-4 font-black text-rose-700 text-[10px] uppercase tracking-tight whitespace-nowrap">
                              👤 {log.modifiedBy}
                            </td>
                            <td className="p-4 space-y-1">
                              <span className="text-[8px] font-black bg-blue-50 text-blue-600 px-2 rounded-full uppercase tracking-widest inline-block">{log.site}</span>
                              <p className="font-extrabold text-[11px] text-slate-800 uppercase leading-tight">{log.theme}</p>
                            </td>
                            <td className="p-4">
                              <div className="space-y-1.5 max-w-md">
                                {(log.changes || []).map((ch, idx) => (
                                  <div key={idx} className="bg-amber-50/30 border border-amber-100 rounded-lg p-2 flex flex-col gap-1 text-[9.5px]">
                                    <span className="font-black text-[8px] uppercase tracking-wider text-amber-700">{ch.field}</span>
                                    <div className="flex items-center gap-1.5 font-semibold text-slate-600 flex-wrap">
                                      <span className="line-through text-slate-400 bg-slate-50 px-1 py-0.5 rounded border border-slate-100">{ch.oldVal}</span>
                                      <span className="text-slate-400 font-bold">➔</span>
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

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTargetItem && (
        <DemandeSuppressionModal
          isOpen={!!deleteTargetItem}
          onClose={() => setDeleteTargetItem(null)}
          collection={deleteTargetItem.collection}
          recordId={deleteTargetItem.id}
          libelle={deleteTargetItem.libelle}
          site={deleteTargetItem.site}
          currentUser={currentUser}
          onDirectDelete={deleteTargetItem.directDelete}
          onSuccess={(msg) => {
            showToast(msg);
          }}
        />
      )}

      {toast && (
        <div
          role={toast.type === "error" ? "alert" : "status"}
          className={`fixed bottom-6 right-6 z-[300] max-w-sm text-white px-4 py-3 rounded-2xl shadow-2xl border text-xs font-bold flex items-center gap-2 ${toast.type === "error" ? "bg-rose-700 border-rose-500" : "bg-slate-900 border-slate-700"}`}
        >
          {toast.type === "error" ? <AlertTriangle className="w-4 h-4 text-rose-200 shrink-0" /> : <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" />}
          <span>{toast.msg}</span>
        </div>
      )}
    </div>
  );
}

export const THEME_PRESETS_QUALITE: Record<string, { risques: string[]; prevention: string[]; urgence: string }> = {
  "Politique Qualité et objectifs du SMQ": {
    risques: [
      "Méconnaissance de la politique qualité et des objectifs SMQ par le personnel de terrain.",
      "Décisions opérationnelles prises sans lien avec les priorités qualité de l'organisme.",
    ],
    prevention: [
      "Afficher et rappeler régulièrement la politique qualité et ses objectifs mesurables.",
      "Relier chaque poste de travail à un objectif qualité concret et compréhensible.",
    ],
    urgence: "Tout écart constaté par rapport à la politique qualité doit être signalé sans délai à l'encadrement."
  },
  "Culture Qualité et comportement éthique (ISO 9001:2026)": {
    risques: [
      "Pratiques contraires à l'éthique professionnelle (falsification de données, dissimulation d'anomalies).",
      "Absence de culture qualité partagée menant à des comportements individuels non alignés.",
    ],
    prevention: [
      "Rappeler les valeurs et le comportement éthique attendu par la direction.",
      "Encourager le signalement transparent de toute anomalie sans crainte de représailles.",
    ],
    urgence: "Toute suspicion de manquement à l'éthique doit être remontée immédiatement à la hiérarchie."
  },
  "Satisfaction client et exigences produit/service": {
    risques: [
      "Écart entre le service rendu et les attentes réelles du client ou donneur d'ordre.",
      "Absence de prise en compte des retours clients dans les pratiques quotidiennes.",
    ],
    prevention: [
      "Rappeler les exigences contractuelles et les attentes explicites du client.",
      "Encourager la remontée systématique des retours et réclamations clients.",
    ],
    urgence: "Toute réclamation ou insatisfaction client doit être tracée et transmise sans délai au référent qualité."
  },
  "Traitement des non-conformités et actions correctives": {
    risques: [
      "Non-conformité non détectée ou non traitée, risquant de se reproduire.",
      "Action corrective engagée sans analyse de cause racine, donc inefficace.",
    ],
    prevention: [
      "Documenter systématiquement toute non-conformité dès sa détection.",
      "Rechercher la cause racine avant de définir une action corrective durable.",
    ],
    urgence: "Toute non-conformité critique doit être isolée immédiatement pour éviter sa propagation."
  },
  "Maîtrise documentaire et informations documentées": {
    risques: [
      "Utilisation d'un document périmé ou non validé sur le terrain.",
      "Absence de traçabilité des révisions et mises à jour documentaires.",
    ],
    prevention: [
      "Vérifier systématiquement que le document utilisé est bien la version en vigueur.",
      "Signaler toute incohérence ou obsolescence documentaire au responsable qualité.",
    ],
    urgence: "En cas de doute sur la validité d'un document, suspendre son usage et vérifier auprès du service qualité."
  },
  "Rôle et responsabilités qualité de chacun": {
    risques: [
      "Confusion sur les rôles et responsabilités qualité au sein de l'équipe.",
      "Tâches qualité non réalisées faute de responsable clairement identifié.",
    ],
    prevention: [
      "Rappeler à chacun son rôle précis dans le système de management qualité.",
      "Clarifier les responsabilités en cas de doute avec l'encadrement direct.",
    ],
    urgence: "Toute ambiguïté sur une responsabilité qualité doit être clarifiée avant de poursuivre l'activité concernée."
  },
  "Forage et prévention de l'erreur humaine avant le tir (ISO 9001 §8.5.1 g)": {
    risques: [
      "Foration qui ne respecte pas le plan de tir (trous mal placés, maille non respectée, longueur ou direction fausse) : hors-profil, galerie non conforme, mètres perdus.",
      "Chargement d'un front qui n'a pas été vérifié : raté de tir, fonds de trous, reprise du travail.",
      "Travail au front alors qu'un risque n'a pas été signalé ni éliminé (chute de blocs, front non purgé).",
      "Routine, fatigue et pression du temps en fin de poste, qui font sauter les vérifications.",
    ],
    prevention: [
      "Avant le chargement, le mineur vérifie le front et la foration : nombre de trous, maille, longueur et direction conformes au plan de tir.",
      "Le chef de poste fait la même vérification s'il est dans la galerie au moment du chargement.",
      "Quand un risque est vu, on s'arrête, on l'annonce au chef de poste et on l'élimine (purge, soutènement) avant de reprendre.",
      "Toute personne qui visite le chantier peut demander l'arrêt et le signaler.",
      "Toute erreur ou tout écart est déclaré en anomalie qualité, sans crainte de sanction.",
    ],
    urgence: "Un écart constaté avant le tir (foration non conforme, risque non éliminé) arrête le chargement jusqu'à sa correction, et il est déclaré en anomalie qualité."
  }
};

export const THEME_PRESETS: Record<string, { risques: string[]; prevention: string[]; urgence: string }> = {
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
    urgence: "Retrait instantané exigé face à tout bruit suspect de la roche au front. Ne travaillez jamais seul ou sous une zone non purgée !"
  },
  "Risques Gaz : CO, NO2 et méthane au fond": {
    risques: [
      "Intoxication mortelle rapide par les gaz inodores et invisibles du tir (CO, NO2).",
      "Asphyxie instantanée au front par chute brutale du taux d'oxygène disponible.",
      "Risque d'inflammation ou explosion du méthane accumulé en cul-de-sac souterrain."
    ],
    prevention: [
      "Respecter le délai de réentrée fixé par la consigne du site après le tir avant d'autoriser l'accès au chantier.",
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
      "Baliser physiquement et poster des gardiens inflexibles à chaque accès au secteur.",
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
    urgence: "Pas de consignation, pas de travail ! Verrouiller les énergies à la source est notre absolue loi de sécurité active."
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
    urgence: "Gardez à l'esprit que le piéton a toujours la priorité absolue de passage ! Veillez à ce que vos vestes rétroréfléchissantes soient propres."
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
      "S'exercer régulièrement pour maîtriser rapidement la pose de l'auto-sauveteur.",
      "Connaître l'emplacement des lignes de vie et le chemin des chambres de refuge du secteur."
    ],
    urgence: "En cas de perception d'émanation de fumée noire au fond : ouvrez l'auto-sauveteur, serrez le pince-nez et évacuez sans panique !"
  },
  "Travail en hauteur sur échelles et plateformes": {
    risques: [
      "Chute de hauteur mortelle due à une glissade, une perte d'appui ou un déséquilibre.",
      "Chute accidentelle d'objets ou d'outils lourds sur le personnel situé en contrebas.",
      "Renversement de plateforme mobile mal calée ou chargée au-delà des limites admises."
    ],
    prevention: [
      "S'ancrer systématiquement à l'aide d'un harnais double longe sur un point d'ancrage testé.",
      "Équiper toutes les structures surélevées de plinthes, rails et garde-corps rigides.",
      "Baliser rigoureusement les abords au sol pour interdire le passage sous la zone."
    ],
    urgence: "Tout travail en hauteur sans protection antichute adaptée est formellement proscrit. Votre vie dépend de cet ancrage !"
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
    urgence: "Respectez les capacités physiques de votre corps ! Au-delà de la charge limite fixée par la consigne du site, l'aide mécanique est obligatoire."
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
      "Porter son demi-masque respiratoire adapté avec rigueur tout au long du poste."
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
      "Former chaque poste pour maintenir des secouristes du travail (SST) actifs.",
      "Formuler une alerte radio structurée : Qui ? Où précisément ? Quel type d'atteinte ? Combien de blessés ?"
    ],
    urgence: "Face à l'accident : sécurisez le lieu (sécurité d'abord), protégez le blessé contre d'autres chutes, puis lancez l'appel d'urgence."
  },
  "Gestion des huiles usagées et des déversements": {
    risques: [
      "Infiltration irrémédiable d'hydrocarbures altérant la qualité des sols et nappes d'eau souterraine.",
      "Accumulation de graisses et huiles combustibles à proximité des zones de mécanique du fond.",
      "Chutes et glissades de compagnons par pellicule d'huile projetée sur la piste."
    ],
    prevention: [
      "Placer des plateaux et cuves d'égouttage sous les engins lors de chaque vidange.",
      "Entreposer tous les fûts d'huiles et liquides techniques dans les zones de rétention étanches.",
      "Épandre des absorbants d'origine minérale sur toute flaque résiduelle ou fuite décelée.",
      "Assurer la récupération et la traçabilité complète des huiles usagées."
    ],
    urgence: "Notre devoir de mineur intègre la protection de l'environnement de travail. Contenez toute fuite d'huile ou déversement par des absorbants ou de la sciure !"
  },
  "Vérification des engins avant poste (Prise en main)": {
    risques: [
      "Perte subite des capacités de freinage ou d'articulation de la machine en rampe d'accès.",
      "Départ de feu compartiment moteur par frottement ou tuyau de lubrification fuyard.",
      "Défaut d'éclairage empêchant le repérage à temps de compagnons à pied au fond."
    ],
    prevention: [
      "Compléter soigneusement et sans omettre de ligne sa fiche Take 5.",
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
      "Projections de roche et de déblais propulsés à haute énergie par le tir de développement.",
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

// Table de rétro-compatibilité en lecture pour les anciens libellés de thèmes hors métier
export const THEME_LEGACY_MAP: Record<string, string> = {
  'Gestion des effluents et huiles usagées': 'Gestion des huiles usagées et des déversements',
};

export const normalizeTheme = (theme?: string | null): string => {
  if (!theme) return '';
  return THEME_LEGACY_MAP[theme] || theme;
};

// Rétro-compatibilité : assurer que l'ancien libellé pointe vers le nouveau contenu
for (const [oldTheme, newTheme] of Object.entries(THEME_LEGACY_MAP)) {
  if (THEME_PRESETS[newTheme]) {
    THEME_PRESETS[oldTheme] = THEME_PRESETS[newTheme];
  }
}

export function SensibilisationForm({ onSuccess, editingItem }: { onSuccess: () => void; editingItem: any }) {
  const formUser = db.getCurrentUser();
  const formIsAdmin = isHseAdminUser(formUser);
  const formUserSite = formUser?.site && formUser.site !== "TOUS" ? (formUser.site as string) : "";
  // Chantier verrouillé pour un non-administrateur rattaché à un chantier
  const siteLocked = !formIsAdmin && !!formUserSite;

  const [rechercheTravailleur, setRechercheTravailleur] = useState("");
  const [data, setData] = useState<Partial<Sensibilisation>>(() => {
    if (editingItem) {
      return {
        ...editingItem,
        norme: editingItem.norme || 'SECURITE',
        objet: editingItem.objet || undefined,
        sujets73: editingItem.sujets73 || [],
        sujetsEnv: editingItem.sujetsEnv || [],
        sujetsQualite: editingItem.sujetsQualite || [],
        efficaciteEvaluee: editingItem.efficaciteEvaluee ?? false,
        sujetConsultation: editingItem.sujetConsultation || undefined,
        animateur: editingItem.animateur || "",
        secteur: editingItem.secteur || "",
        commentairesSalaries: editingItem.commentairesSalaries || "",
        actionsRetenues: editingItem.actionsRetenues || "",
        details: {
          esprit: editingItem.details?.esprit || "",
          risques: editingItem.details?.risques || "",
          prevention: editingItem.details?.prevention || "",
          urgence: editingItem.details?.urgence || "",
        },
      };
    }
    // Nouvelle séance : aucune valeur inventée (chantier verrouillé pour un non-admin, le reste à saisir)
    return {
      site: (siteLocked ? formUserSite : "") as Site,
      date: getCurrentLocalDateTimeString(),
      norme: 'SECURITE',
      objet: undefined,
      sujets73: [],
      sujetsEnv: [],
      sujetsQualite: [],
      efficaciteEvaluee: false,
      sujetConsultation: undefined,
      theme: "",
      animateur: "",
      secteur: "",
      commentairesSalaries: "",
      actionsRetenues: "",
      duree: undefined,
      presents: undefined,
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
  const [formError, setFormError] = useState<string | null>(null);
  const [customFieldsTouched, setCustomFieldsTouched] = useState({
    esprit: !!editingItem,
    risques: !!editingItem,
    prevention: !!editingItem,
    urgence: !!editingItem,
  });

  // Secteurs du chantier, tels que configurés dans Paramètres
  const secteursSite: string[] = data.site ? db.getSiteConfig(data.site as Site).secteurs || [] : [];
  const secteurOptions = data.secteur && !secteursSite.includes(data.secteur) ? [data.secteur, ...secteursSite] : secteursSite;
  // Travailleurs actifs du chantier de la séance (liste des présents, ISO 14001 §7.2 et §7.3)
  const siteSeance = (siteLocked ? formUserSite : (data.site as string)) || "";
  const travailleursSite = siteSeance
    ? db.getTravailleurs().filter(t => t.site === siteSeance && t.actif !== false)
        .sort((a, b) => (a.nom || "").localeCompare(b.nom || ""))
    : [];
  const rechercheNorm = rechercheTravailleur.trim().toLowerCase();
  const travailleursFiltres = rechercheNorm
    ? travailleursSite.filter(t => `${t.nom} ${t.prenom} ${t.matricule} ${t.poste}`.toLowerCase().includes(rechercheNorm))
    : travailleursSite;

  // Contenu prédéfini du thème (aucun texte narratif inventé : si le thème n'a pas de modèle, le champ reste vide)
  const effectiveTheme = normalizeTheme(data.theme);
  const preset = THEME_PRESETS[effectiveTheme] || THEME_PRESETS[data.theme || ""] || null;
  const presetQualite = !preset ? (THEME_PRESETS_QUALITE[data.theme || ""] || null) : null;
  const bullets = (arr: string[]) => arr.map((t) => `• ${t}`).join("\n");

  const defaultEsprit = "";
  const defaultRisques = preset
    ? `⚠️ RISQUES IDENTIFIÉS :\n${bullets(preset.risques)}`
    : presetQualite
      ? `📋 ANALYSE DU PROBLÈME / NON-CONFORMITÉ :\n${bullets(presetQualite.risques)}`
      : "";
  const defaultPrevention = preset
    ? `🔍 ACTIONS DE PRÉVENTION & CONSIGNES :\n${bullets(preset.prevention)}`
    : presetQualite
      ? `🎯 ACTIONS CORRECTIVES & BONNES PRATIQUES :\n${bullets(presetQualite.prevention)}`
      : "";
  const defaultUrgence = preset
    ? `🚨 CONDUITE À TENIR EN CAS D'URGENCE :\n• ${preset.urgence}`
    : presetQualite
      ? `📈 SUIVI & VÉRIFICATION D'EFFICACITÉ :\n• ${presetQualite.urgence}`
      : "";

  // Mettre à jour dynamiquement les textes si l'utilisateur ne les a pas modifiés manuellement
  useEffect(() => {
    setData((prev) => {
      const details = { ...prev.details } as any;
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
  }, [data.theme, customFieldsTouched, defaultEsprit, defaultRisques, defaultPrevention, defaultUrgence]);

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
        window.dispatchEvent(new CustomEvent("security-alert", { detail: validation.error || "Fichier malveillant ou non autorisé." }));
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

  const handleSave = () => {
    if (isSubmitting) return;
    setFormError(null);
    const fail = (msg: string) => {
      setFormError(msg);
    };
    const statut = ((data.statut as any) || "FAIT") as "A FAIRE" | "EN COURS" | "FAIT";
    const realisee = statut === "FAIT";

    const siteValue = siteLocked ? formUserSite : (data.site as string);
    if (!siteValue || !SITES.includes(siteValue as Site)) {
      return fail("ERREUR : Le site est obligatoire.");
    }
    if (!data.theme) {
      return fail("ERREUR : Le thème est obligatoire.");
    }
    if (!data.objet) {
      return fail("ERREUR : L'objet de la session est obligatoire (Compétence / formation, Sensibilisation SST — §7.3, Sensibilisation ENV — §7.3, Sensibilisation Qualité — §7.3 ou Urgence / évacuation).");
    }
    if (data.objet === 'SENSIBILISATION_SST' && (!data.sujets73 || data.sujets73.length === 0)) {
      return fail("ERREUR : Pour une Sensibilisation SST (§7.3), vous devez sélectionner au moins un sujet normatif parmi les 6 proposés.");
    }
    if (data.objet === 'SENSIBILISATION_ENV' && (!data.sujetsEnv || data.sujetsEnv.length === 0)) {
      return fail("ERREUR : Pour une Sensibilisation environnementale (§7.3), vous devez sélectionner au moins un sujet normatif parmi les 4 proposés.");
    }
    if (data.objet === 'SENSIBILISATION_QUALITE' && (!data.sujetsQualite || data.sujetsQualite.length === 0)) {
      return fail("ERREUR : Pour une Sensibilisation qualité (ISO 9001 §7.3), vous devez sélectionner au moins un thème parmi les 5 proposés.");
    }

    if (!data.date || isNaN(new Date(data.date).getTime())) {
      return fail("ERREUR : La date et l'heure de la séance sont obligatoires.");
    }
    if (realisee && new Date(data.date).getTime() > Date.now()) {
      return fail("ERREUR : Une séance réalisée (FAIT) ne peut pas être située dans le futur. Choisissez le statut « À FAIRE » pour planifier une séance à venir.");
    }

    const animateur = sanitizeInput(data.animateur || "").trim();
    if (animateur.length < 2) {
      return fail("ERREUR : L'animateur de la séance est obligatoire.");
    }
    if (secteursSite.length > 0 && (!data.secteur || !secteurOptions.includes(data.secteur))) {
      return fail("ERREUR : Le secteur / zone de la séance est obligatoire.");
    }

    if (!data.duree || data.duree < 5) {
      return fail("ERREUR : La durée de la séance est obligatoire (au moins 5 minutes).");
    }
    if (realisee && (!data.presents || data.presents < 1)) {
      return fail("ERREUR : Le nombre de participants est obligatoire pour une séance réalisée (au moins 1 personne).");
    }
    const presentsCoches = (data.participantsIds || []).filter(id => travailleursSite.some(t => t.id === id));
    if (presentsCoches.length > Number(data.presents || 0)) {
      return fail("ERREUR : Vous avez coché plus de présents que le nombre de travailleurs indiqué.");
    }
    if (realisee && !data.photo) {
      return fail("ERREUR : Une photo preuve terrain est obligatoire pour une séance réalisée (FAIT).");
    }

    const commentaires = sanitizeInput(data.commentairesSalaries || "").trim();
    const actions = sanitizeInput(data.actionsRetenues || "").trim();
    if (realisee && data.sujetConsultation && (commentaires.length < 5 || actions.length < 5)) {
      return fail("ERREUR : Un sujet de consultation est sélectionné : renseignez l'avis des travailleurs ET les actions retenues pour fermer la boucle (ISO 45001 §5.4).");
    }

    const cleanDetails = {
      esprit: sanitizeInput(data.details?.esprit || ""),
      risques: sanitizeInput(data.details?.risques || ""),
      prevention: sanitizeInput(data.details?.prevention || ""),
      urgence: sanitizeInput(data.details?.urgence || ""),
    };

    setIsSubmitting(true);

    try {
      const common = {
        site: siteValue as Site,
        date: data.date,
        theme: data.theme,
        norme: (data.norme as any) || "SECURITE",
        objet: data.objet,
        sujets73: data.objet === 'SENSIBILISATION_SST' ? (data.sujets73 || []) : undefined,
        sujetsEnv: data.objet === 'SENSIBILISATION_ENV' ? (data.sujetsEnv || []) : undefined,
        sujetsQualite: data.objet === 'SENSIBILISATION_QUALITE' ? (data.sujetsQualite || []) : undefined,
        efficaciteEvaluee: data.objet === 'COMPETENCE' ? Boolean(data.efficaciteEvaluee) : undefined,
        sujetConsultation: data.sujetConsultation || undefined,
        animateur,
        secteur: data.secteur || undefined,
        commentairesSalaries: commentaires || undefined,
        actionsRetenues: actions || undefined,
        duree: data.duree,
        presents: Number(data.presents) || 0,
        participantsIds: presentsCoches.length > 0 ? presentsCoches : undefined,
        statut,
        details: cleanDetails as any,
        photo: data.photo || undefined,
      };

      if (editingItem) {
        // Journal : champs métier modifiés, avec l'auteur réellement connecté (le contenu rédigé des 4 étapes n'y est pas consigné)
        const txt = (v: any) => {
          const t = (v === undefined || v === null || v === "") ? "Non renseigné" : String(v);
          return t.length > 120 ? t.slice(0, 117) + "…" : t;
        };
        const changes: { field: string; oldVal: string | number; newVal: string | number }[] = [];
        const diff = (field: string, oldV: any, newV: any) => {
          if ((oldV ?? "") !== (newV ?? "")) changes.push({ field, oldVal: txt(oldV), newVal: txt(newV) });
        };
        diff("Site", editingItem.site, common.site);
        diff("Date & heure", editingItem.date, common.date);
        diff("Objet de session", editingItem.objet, common.objet);
        diff("Thème", editingItem.theme, common.theme);
        diff("Animateur", editingItem.animateur, common.animateur);
        diff("Secteur", editingItem.secteur, common.secteur);
        diff("Participants", editingItem.presents, common.presents);
        diff("Présents cochés", (editingItem.participantsIds || []).length || "", (common.participantsIds || []).length || "");
        diff("Durée (min)", editingItem.duree, common.duree);
        diff("Statut", editingItem.statut || "FAIT", common.statut);
        diff("Norme", editingItem.norme || "SECURITE", common.norme);
        diff("Sujet de consultation §5.4", editingItem.sujetConsultation, common.sujetConsultation);
        diff("Avis des travailleurs", editingItem.commentairesSalaries, common.commentairesSalaries);
        diff("Actions retenues", editingItem.actionsRetenues, common.actionsRetenues);
        diff("Sujets §7.3 SST", (editingItem.sujets73 || []).join(", "), (common.sujets73 || []).join(", "));
        diff("Sujets §7.3 ENV", (editingItem.sujetsEnv || []).join(", "), (common.sujetsEnv || []).join(", "));
        diff("Thèmes §7.3 Qualité", (editingItem.sujetsQualite || []).join(", "), (common.sujetsQualite || []).join(", "));
        diff("Efficacité évaluée §7.2c", editingItem.efficaciteEvaluee ? "Oui" : "Non", common.efficaciteEvaluee ? "Oui" : "Non");
        if ((editingItem.photo || "") !== (common.photo || "")) {
          changes.push({ field: "Photo", oldVal: editingItem.photo ? "Ancienne photo" : "Aucune", newVal: common.photo ? "Nouvelle photo" : "Aucune" });
        }

        // Enregistrements locaux immédiats ; envois serveur en arrière-plan (jamais bloquants, hors ligne compris)
        if (changes.length > 0) {
          db.addDialogueEditLog(
            buildEditLog({ id: editingItem.id, site: common.site, theme: common.theme as string }, changes),
          ).catch((err) => console.warn("Journal dialogue : envoi serveur différé", err));
        }
        db.updateSensibilisation(editingItem.id, common as Partial<Sensibilisation>).catch((err) => console.warn("Dialogue : envoi serveur différé", err));
      } else {
        const creator: any = db.getCurrentUser();
        const newItem: Sensibilisation = {
          id: crypto.randomUUID(),
          ...(common as any),
          createdBy: creator?.name || creator?.email || undefined,
          synced: false,
        };
        db.addSensibilisation(newItem).catch((err) => console.warn("Dialogue : envoi serveur différé", err));
      }
      onSuccess();
    } catch (err: any) {
      setFormError("Erreur lors de l'enregistrement de la séance : " + (err?.message || err));
      setIsSubmitting(false);
    }
  };

  return (
    <div className="p-4 space-y-6 bg-white rounded-t-3xl shadow-inner max-w-4xl mx-auto">
      <h2 className="text-xl font-bold flex items-center gap-3 text-gray-800">
        <BookOpen className="text-hydro" /> {editingItem ? "Modifier le Dialogue de sécurité" : "Nouvelle Sensibilisation"}
      </h2>

      <div className="space-y-5">
        <div className="grid grid-cols-1 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
              Site EXCELLENCE *
            </label>
            <select
              aria-label="Site"
              disabled={siteLocked}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800 disabled:opacity-70"
              value={siteLocked ? formUserSite : (data.site || "")}
              onChange={(e) =>
                setData({ ...data, site: e.target.value as Site, secteur: "" })
              }
            >
              {!siteLocked && <option value="">-- Choisir le site --</option>}
              {(siteLocked ? [formUserSite as Site] : SITES).map((s) => (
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
              Date & Heure *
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
              Durée (min) *
            </label>
            <input
              type="number"
              min={5}
              aria-label="Durée en minutes"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-bold text-slate-800"
              value={data.duree ?? ""}
              onChange={(e) =>
                setData({ ...data, duree: e.target.value === "" ? undefined : parseInt(e.target.value, 10) || 0 })
              }
            />
          </div>
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Norme concernée
          </label>
          <div className="flex gap-2">
            {([
              { value: 'SECURITE', label: 'Sécurité' },
              { value: 'QUALITE', label: 'Qualité' },
              { value: 'ENVIRONNEMENT', label: 'Environnement' },
              { value: 'MULTIPLE', label: 'Multiple' },
            ] as const).map((n) => (
              <button
                key={n.value}
                type="button"
                onClick={() => setData({ ...data, norme: n.value, theme: '' })}
                className={`flex-1 py-3 rounded-2xl text-[10px] font-black uppercase tracking-widest border transition-all ${data.norme === n.value ? "bg-slate-900 border-slate-900 text-white shadow-lg" : "bg-white border-slate-100 text-slate-400"}`}
              >
                {n.label}
              </button>
            ))}
          </div>
        </div>

        {/* Objet de la session (ISO 45001 §7.2 / §7.3) */}
        <div className="space-y-2">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Objet de la session *
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-300"
            value={data.objet || ''}
            onChange={(e) => {
              const val = e.target.value as any;
              setData({
                ...data,
                objet: val || undefined,
                sujets73: val === 'SENSIBILISATION_SST' ? (data.sujets73 || []) : [],
                sujetsEnv: val === 'SENSIBILISATION_ENV' ? (data.sujetsEnv || []) : [],
                sujetsQualite: val === 'SENSIBILISATION_QUALITE' ? (data.sujetsQualite || []) : [],
                efficaciteEvaluee: val === 'COMPETENCE' ? Boolean(data.efficaciteEvaluee) : false,
              });
            }}
          >
            <option value="" disabled>-- Sélectionner l'objet de la session * --</option>
            <option value="COMPETENCE">Compétence / formation</option>
            <option value="SENSIBILISATION_SST">Sensibilisation SST — §7.3</option>
            <option value="SENSIBILISATION_ENV">Sensibilisation Environnementale — §7.3</option>
            <option value="SENSIBILISATION_QUALITE">Sensibilisation Qualité — ISO 9001 §7.3</option>
            <option value="URGENCE">Urgence / évacuation</option>
          </select>

          {/* Si SENSIBILISATION_SST : multi-sélection obligatoire (≥ 1) */}
          {data.objet === 'SENSIBILISATION_SST' && (
            <div className="p-4 bg-amber-50/70 rounded-2xl border border-amber-200 space-y-3 mt-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black text-amber-900 uppercase tracking-wider">
                  Sujets abordés (§7.3) * (au moins 1 obligatoire)
                </label>
                <span className="text-[10px] font-bold text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full">
                  {data.sujets73?.length || 0} / 6 sélectionné(s)
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {SUJETS_73_CONFIG.map((sj) => {
                  const isSelected = data.sujets73?.includes(sj.id as any);
                  return (
                    <div
                      key={sj.id}
                      onClick={() => {
                        const current = data.sujets73 || [];
                        const next = isSelected
                          ? current.filter(x => x !== sj.id)
                          : [...current, sj.id as any];
                        setData({ ...data, sujets73: next });
                      }}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer select-none transition-all ${
                        isSelected
                          ? 'bg-amber-100/90 border-amber-400 text-amber-950 font-semibold shadow-xs'
                          : 'bg-white border-amber-200/60 text-slate-700 hover:bg-amber-50/60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        readOnly
                        checked={isSelected}
                        className="mt-0.5 rounded border-amber-400 text-[#D4AF37] focus:ring-0 cursor-pointer"
                      />
                      <span className="leading-snug text-[11px]">{sj.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Si SENSIBILISATION_ENV : multi-sélection obligatoire (≥ 1) */}
          {data.objet === 'SENSIBILISATION_ENV' && (
            <div className="p-4 bg-emerald-50/70 rounded-2xl border border-emerald-200 space-y-3 mt-2">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black text-emerald-900 uppercase tracking-wider">
                  Sujets environnementaux (§7.3) * (au moins 1 obligatoire)
                </label>
                <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full">
                  {data.sujetsEnv?.length || 0} / 4 sélectionné(s)
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {SUJETS_ENV_CONFIG.map((sj) => {
                  const isSelected = data.sujetsEnv?.includes(sj.id as any);
                  return (
                    <div
                      key={sj.id}
                      onClick={() => {
                        const current = data.sujetsEnv || [];
                        const next = isSelected
                          ? current.filter(x => x !== sj.id)
                          : [...current, sj.id as any];
                        setData({ ...data, sujetsEnv: next });
                      }}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer select-none transition-all ${
                        isSelected
                          ? 'bg-emerald-100/90 border-emerald-400 text-emerald-950 font-semibold shadow-xs'
                          : 'bg-white border-emerald-200/60 text-slate-700 hover:bg-emerald-50/60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        readOnly
                        checked={isSelected}
                        className="mt-0.5 rounded border-emerald-400 text-emerald-600 focus:ring-0 cursor-pointer"
                      />
                      <span className="leading-snug text-[11px]">{sj.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Si SENSIBILISATION_QUALITE : multi-sélection obligatoire (≥ 1) des thèmes ISO 9001 §7.3 a à e */}
          {data.objet === 'SENSIBILISATION_QUALITE' && (
            <div className="p-4 bg-indigo-50/70 rounded-2xl border border-indigo-200 space-y-3 mt-2" data-testid="sujets-qualite-bloc">
              <div className="flex items-center justify-between">
                <label className="text-[11px] font-black text-indigo-900 uppercase tracking-wider">
                  Thèmes qualité (ISO 9001 §7.3 et §8.5.1 g) * (au moins 1 obligatoire)
                </label>
                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100 px-2 py-0.5 rounded-full">
                  {data.sujetsQualite?.length || 0} / {SUJETS_QUALITE_CONFIG.length} sélectionné(s)
                </span>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs">
                {SUJETS_QUALITE_CONFIG.map((sj) => {
                  const isSelected = data.sujetsQualite?.includes(sj.id as any);
                  return (
                    <div
                      key={sj.id}
                      data-testid={`sujet-qualite-${sj.id}`}
                      onClick={() => {
                        const current = data.sujetsQualite || [];
                        const next = isSelected
                          ? current.filter(x => x !== sj.id)
                          : [...current, sj.id as any];
                        setData({ ...data, sujetsQualite: next });
                      }}
                      className={`flex items-start gap-2.5 p-3 rounded-xl border cursor-pointer select-none transition-all ${
                        isSelected
                          ? 'bg-indigo-100/90 border-indigo-400 text-indigo-950 font-semibold shadow-xs'
                          : 'bg-white border-indigo-200/60 text-slate-700 hover:bg-indigo-50/60'
                      }`}
                    >
                      <input
                        type="checkbox"
                        readOnly
                        checked={isSelected}
                        className="mt-0.5 rounded border-indigo-400 text-indigo-600 focus:ring-0 cursor-pointer"
                      />
                      <span className="leading-snug text-[11px]">{sj.label}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Si COMPETENCE : case « Efficacité de la formation évaluée (§7.2 c) » */}
          {data.objet === 'COMPETENCE' && (
            <div className="p-4 bg-blue-50/70 rounded-2xl border border-blue-200 space-y-2 mt-2">
              <label className="flex items-center gap-3 cursor-pointer select-none">
                <input
                  type="checkbox"
                  checked={Boolean(data.efficaciteEvaluee)}
                  onChange={(e) => setData({ ...data, efficaciteEvaluee: e.target.checked })}
                  className="w-4 h-4 rounded border-blue-300 text-blue-600 focus:ring-0 cursor-pointer"
                />
                <span className="text-xs font-bold text-blue-950">
                  Efficacité de la formation évaluée (§7.2 c)
                </span>
              </label>
              <p className="text-[11px] text-blue-700 ml-7">
                Cochez cette case si les actions pour évaluer l'efficacité de la compétence / formation ont été réalisées et documentées.
              </p>
            </div>
          )}
        </div>

        <div className="space-y-1">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Thématique abordée *
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800"
            value={data.theme}
            onChange={(e) => {
              const theme = e.target.value;
              // Thème prêt « forage et erreur humaine » : coche automatiquement le thème qualité §8.5.1 g
              const sujets = data.sujetsQualite || [];
              const sujetsQualite = theme === "Forage et prévention de l\'erreur humaine avant le tir (ISO 9001 §8.5.1 g)" && !sujets.includes('ERREUR_HUMAINE') ? [...sujets, 'ERREUR_HUMAINE' as const] : sujets;
              setData({ ...data, theme, sujetsQualite });
            }}
          >
            <option value="" disabled>Sélectionner un thème...</option>
            {data.theme && !(
              (data.norme === 'QUALITE' ? THEMES_QUALITE
                : data.norme === 'ENVIRONNEMENT' ? THEMES_ENVIRONNEMENT
                : data.norme === 'MULTIPLE' ? [...THEMES, ...THEMES_QUALITE, ...THEMES_ENVIRONNEMENT]
                : THEMES
              ).includes(data.theme)
            ) && (
              <option value={data.theme}>{data.theme}</option>
            )}
            {(data.norme === 'QUALITE' ? THEMES_QUALITE
              : data.norme === 'ENVIRONNEMENT' ? THEMES_ENVIRONNEMENT
              : data.norme === 'MULTIPLE' ? [...THEMES, ...THEMES_QUALITE, ...THEMES_ENVIRONNEMENT]
              : THEMES
            ).map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1" htmlFor="dlg-animateur">
              Animateur de la séance *
            </label>
            <input
              id="dlg-animateur"
              type="text"
              maxLength={80}
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800"
              placeholder="Nom et prénom de l'animateur"
              value={data.animateur || ""}
              onChange={(e) => setData({ ...data, animateur: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1" htmlFor="dlg-secteur">
              Secteur / zone {secteursSite.length > 0 ? "*" : ""}
            </label>
            <select
              id="dlg-secteur"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800"
              value={data.secteur || ""}
              onChange={(e) => setData({ ...data, secteur: e.target.value })}
            >
              <option value="">-- Choisir le secteur --</option>
              {secteurOptions.map((sec) => (
                <option key={sec} value={sec}>{sec}</option>
              ))}
            </select>
            {data.site && secteursSite.length === 0 && (
              <p className="text-[10px] font-bold text-amber-600 pl-1">
                Aucun secteur configuré pour {data.site} (Paramètres › Configuration).
              </p>
            )}
          </div>
        </div>

        {/* Sujet de consultation (ISO 45001 §5.4) - Facultatif */}
        <div className="space-y-1">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Sujet de consultation (facultatif)
          </label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-slate-300"
            value={data.sujetConsultation || ''}
            onChange={(e) => {
              const val = e.target.value as SujetConsultationSST | '';
              setData({
                ...data,
                sujetConsultation: val ? (val as SujetConsultationSST) : undefined,
              });
            }}
          >
            <option value="">-- Aucun sujet de consultation spécifique (facultatif) --</option>
            <option value="POLITIQUE">Politique S&ST (POLITIQUE)</option>
            <option value="ROLES">Rôles, responsabilités et autorités (ROLES)</option>
            <option value="EXIGENCES_LEGALES">Exigences légales et autres exigences (EXIGENCES_LEGALES)</option>
            <option value="OBJECTIFS">Objectifs de S&ST et planification (OBJECTIFS)</option>
            <option value="SOUS_TRAITANTS">Maîtrise des sous-traitants et prestataires (SOUS_TRAITANTS)</option>
            <option value="SURVEILLANCE">Surveillance, mesure et évaluation (SURVEILLANCE)</option>
            <option value="AUDIT">Programme d’audit interne (AUDIT)</option>
            <option value="AMELIORATION">Amélioration continue (AMELIORATION)</option>
            <option value="AUTRE">Autre sujet de consultation (AUTRE)</option>
          </select>
        </div>

        {/* Consultation des travailleurs : boucle fermée ISO 45001 §5.4 */}
        <div className="space-y-3 p-4 bg-indigo-50/40 rounded-2xl border border-indigo-100">
          <p className="text-[10px] font-black text-indigo-700 uppercase tracking-widest">
            Consultation des travailleurs (boucle fermée §5.4)
          </p>
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-500 uppercase ml-1" htmlFor="dlg-avis">
              Avis et remarques des travailleurs {data.sujetConsultation && data.statut === "FAIT" ? "*" : "(facultatif)"}
            </label>
            <textarea
              id="dlg-avis"
              dir="ltr"
              rows={3}
              className="w-full bg-white border border-indigo-100 rounded-2xl px-4 py-3 text-sm font-medium text-slate-800"
              placeholder="Remarques, propositions ou inquiétudes exprimées par les travailleurs..."
              value={data.commentairesSalaries || ""}
              onChange={(e) => setData({ ...data, commentairesSalaries: e.target.value })}
            />
          </div>
          <div className="space-y-1">
            <label className="block text-[10px] font-bold text-gray-500 uppercase ml-1" htmlFor="dlg-actions">
              Actions retenues suite aux remarques {data.sujetConsultation && data.statut === "FAIT" ? "*" : "(facultatif)"}
            </label>
            <textarea
              id="dlg-actions"
              dir="ltr"
              rows={3}
              className="w-full bg-white border border-indigo-100 rounded-2xl px-4 py-3 text-sm font-medium text-slate-800"
              placeholder="Suite donnée aux remarques (action décidée, responsable...)"
              value={data.actionsRetenues || ""}
              onChange={(e) => setData({ ...data, actionsRetenues: e.target.value })}
            />
          </div>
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
            Nombre de Travailleurs {data.statut === "FAIT" || !data.statut ? "*" : "(à renseigner à la réalisation)"}
          </label>
          <input
            type="number"
            min={0}
            aria-label="Nombre de travailleurs"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-4 font-bold text-slate-800"
            value={data.presents ?? ""}
            onChange={(e) =>
              setData({ ...data, presents: e.target.value === "" ? undefined : parseInt(e.target.value, 10) || 0 })
            }
          />
        </div>

        {(data.objet === 'SENSIBILISATION_ENV' || data.objet === 'COMPETENCE') && (
          <div className="space-y-2 p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl" data-testid="sensib-presents-bloc">
            <div className="flex items-center justify-between gap-2">
              <label className="text-[10px] font-black text-emerald-900 uppercase tracking-widest">
                Présents (liste nominative) — {(data.participantsIds || []).length} coché(s)
              </label>
              {travailleursSite.length > 0 && (
                <button type="button" data-testid="sensib-presents-tous" className="text-[10px] font-black text-emerald-700 uppercase"
                  onClick={() => {
                    const ids = travailleursFiltres.map(t => t.id);
                    const next = Array.from(new Set([...(data.participantsIds || []), ...ids]));
                    setData({ ...data, participantsIds: next, presents: Math.max(Number(data.presents || 0), next.length) });
                  }}>Cocher la liste affichée</button>
              )}
            </div>
            <p className="text-[11px] text-emerald-900/80">
              ISO 14001 §7.2 et §7.3 : cocher les présents permet de prouver qui a été formé ou sensibilisé, personne par personne.
            </p>
            {travailleursSite.length === 0 ? (
              <p className="text-[11px] font-bold text-slate-500">Aucun travailleur actif enregistré pour ce site.</p>
            ) : (
              <>
                <input type="text" data-testid="sensib-presents-recherche" placeholder="Rechercher un nom, un matricule ou un poste"
                  className="w-full bg-white border border-gray-100 rounded-xl px-3 py-2 text-xs"
                  value={rechercheTravailleur} onChange={(e) => setRechercheTravailleur(e.target.value)} />
                <div className="max-h-48 overflow-y-auto space-y-1 pr-1">
                  {travailleursFiltres.map(t => {
                    const coche = (data.participantsIds || []).includes(t.id);
                    return (
                      <label key={t.id} className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
                        <input type="checkbox" data-testid="sensib-present" checked={coche}
                          onChange={() => {
                            const cur = data.participantsIds || [];
                            const next = coche ? cur.filter(id => id !== t.id) : [...cur, t.id];
                            setData({ ...data, participantsIds: next, presents: Math.max(Number(data.presents || 0), next.length) });
                          }} />
                        <span>{t.nom} {t.prenom}</span>
                        <span className="text-slate-400 font-medium">· {t.poste || "poste non renseigné"} · {t.matricule}</span>
                      </label>
                    );
                  })}
                </div>
              </>
            )}
          </div>
        )}

        {/* Plan en 4 étapes Excellence */}
        <div className="space-y-4 pt-4 border-t border-gray-50">
          <p className="text-[10px] font-black text-hydro uppercase tracking-widest leading-none">
            {data.norme === 'QUALITE' ? "Standard de Sensibilisation Qualité en 4 Étapes" : "Standard de Sensibilisation en 4 Étapes"}
          </p>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-hydro">🛡️</span> {data.norme === 'QUALITE' ? "1. Contexte et enjeu qualité" : "1. Esprit de sécurité"}
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder={data.norme === 'QUALITE' ? "Contexte et enjeu qualité abordé..." : "Contexte et déroulement de la séance..."}
              value={data.details?.esprit}
              onChange={(e) => handleDetailChange('esprit', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-red-500">⚠️</span> {data.norme === 'QUALITE' ? "2. Analyse du problème / non-conformité" : "2. Analyse des Risques du Sujet"}
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder={data.norme === 'QUALITE' ? "Analyse de la non-conformité ou risque qualité..." : "Dangers et risques identifiés..."}
              value={data.details?.risques}
              onChange={(e) => handleDetailChange('risques', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-emerald-600">🔍</span> {data.norme === 'QUALITE' ? "3. Actions correctives et bonnes pratiques" : "3. Actions de Prévention & Consignes"}
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder={data.norme === 'QUALITE' ? "Actions correctives et bonnes pratiques..." : "Règles de sécurité et actions de prévention active..."}
              value={data.details?.prevention}
              onChange={(e) => handleDetailChange('prevention', e.target.value)}
            />
          </div>

          <div className="space-y-3">
            <div className="flex justify-between items-center mb-1">
              <label className="text-[10px] font-bold text-gray-500 uppercase flex items-center gap-1">
                <span className="text-amber-600">🚨</span> {data.norme === 'QUALITE' ? "4. Suivi et vérification d'efficacité" : "4. Conduite à Tenir en Cas d'Urgence"}
              </label>
            </div>
            <textarea
              dir="ltr"
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-4 py-3 text-sm font-medium min-h-[120px] text-slate-800 focus:bg-white focus:ring-1 focus:ring-slate-300"
              placeholder={data.norme === 'QUALITE' ? "Indicateurs de suivi et vérification d'efficacité..." : "Engagement permanent ou réflexe d'urgence..."}
              value={data.details?.urgence}
              onChange={(e) => handleDetailChange('urgence', e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <label className="block text-[10px] font-bold text-gray-400 uppercase ml-1">
            Preuve visuelle {data.statut === "FAIT" || !data.statut ? "(obligatoire pour une séance réalisée)" : "(facultative tant que la séance n'est pas réalisée)"}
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

        {formError && (
          <div className="p-4 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-2xl text-center">
            {formError}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={isSubmitting}
          className="w-full py-5 bg-hydro text-white font-black rounded-2xl shadow-xl shadow-hydro/30 active:scale-95 transition-all mt-6 uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer text-sm"
        >
          {isSubmitting ? "Enregistrement..." : editingItem ? <>VALIDER LA MODIFICATION</> : <>ENREGISTRER LA SÉANCE</>}
        </button>
      </div>
    </div>
  );
}

