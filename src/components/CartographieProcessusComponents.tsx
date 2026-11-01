import React, { useState, useMemo } from "react";
import {
  Workflow,
  Shield,
  Layers,
  Award,
  ArrowRight,
  ArrowDown,
  ArrowUpRight,
  CheckCircle2,
  AlertTriangle,
  FileText,
  Target,
  Truck,
  Sliders,
  ShieldAlert,
  Zap,
  BarChart2,
  Trophy,
  FolderOpen,
  Eye,
  Filter,
  Search,
  Maximize2,
  RefreshCw,
  ExternalLink,
  ChevronRight,
  Sparkles,
  Info,
  Building,
  CheckSquare,
  Compass
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { IsoNorme } from "../types";
import { db } from "../lib/db";
import bannerExcellence from "../assets/images/Banner excellence.jpg";
import { ContexteEnvironnementalModule } from "./ContexteEnvironnementalModule";

interface CartographieProcessusProps {
  onNavigate: (tab: string) => void;
  teslaMode?: boolean;
}

export type ProcessCategory = "PILOTAGE" | "REALISATION" | "SUPPORT" | "EVALUATION";
export type PdcaPhase = "PLAN" | "DO" | "CHECK" | "ACT";

export interface ProcessItem {
  id: string;
  code: string;
  nom: string;
  categorie: ProcessCategory;
  phase: PdcaPhase;
  normes: IsoNorme[];
  clauses: string[];
  description: string;
  pilote: string;
  appTab: string;
  appTabLabel: string;
  icon: React.ElementType;
  entrees: { source: string; label: string }[];
  sorties: { cible: string; label: string }[];
  kpis: string[];
  documentsCles: string[];
}

export const PROCESS_DATA: ProcessItem[] = [
  // ─── PLAN ──────────────────────────────────────────────────────────
  {
    id: "pr_gouvernance",
    code: "PR-01",
    nom: "Leadership & Gouvernance Stratégique",
    categorie: "PILOTAGE",
    phase: "PLAN",
    normes: ["ISO_45001", "ISO_14001", "ISO_9001"],
    clauses: ["4.1", "4.2", "4.3", "5.1", "5.2", "5.3"],
    description: "Définition de la politique HSE/Qualité, allocation des ressources et engagement actif du top-management pour le Zéro Accident.",
    pilote: "Direction Générale & Direction HSE",
    appTab: "direction",
    appTabLabel: "Tableau de Bord Direction",
    icon: BarChart2,
    entrees: [
      { source: "Contexte & Parties Intéressées", label: "Enjeux internes/externes, exigences légales" },
      { source: "Revue de Direction (PR-10)", label: "Décisions stratégiques et axes d'amélioration" }
    ],
    sorties: [
      { cible: "Gestion des Risques (PR-02)", label: "Orientations stratégiques & Politique d'engagement" },
      { cible: "Objectifs & Cibles (PR-03)", label: "Ressources allouées et cibles annuelles" }
    ],
    kpis: ["Taux d'engagement de la direction", "Disponibilité des ressources allouées", "Alignement stratégique"],
    documentsCles: ["Politique HSE/Qualité signée", "Organigramme des responsabilités", "Scope du SMI"]
  },
  {
    id: "pr_risques",
    code: "PR-02",
    nom: "Gestion des Risques & Opportunités",
    categorie: "PILOTAGE",
    phase: "PLAN",
    normes: ["ISO_45001", "ISO_14001", "ISO_9001"],
    clauses: ["6.1.1", "6.1.2", "6.1.3", "6.1.4"],
    description: "Identification prospective des dangers miniers, évaluation des risques résiduels, aspects environnementaux et opportunités d'amélioration.",
    pilote: "Responsable HSE Groupe & Experts Fond",
    appTab: "risks",
    appTabLabel: "Registre des Risques",
    icon: ShieldAlert,
    entrees: [
      { source: "Gouvernance (PR-01)", label: "Politique et périmètre du système" },
      { source: "Opérations Terrain (PR-06)", label: "Retours d'expérience, anomalies et événements fond" },
      { source: "Audits Internes (PR-08)", label: "Constats de terrain et non-conformités" }
    ],
    sorties: [
      { cible: "Objectifs & Cibles (PR-03)", label: "Risques résiduels critiques nécessitant une cible" },
      { cible: "Planification des Changements (PR-04)", label: "Contraintes de sécurité préalables aux modifications" },
      { cible: "Fournisseurs (PR-05)", label: "Critères d'exigence HSE pour les sous-traitants" }
    ],
    kpis: ["Taux de risques révisés à jour (< 12 mois)", "Ratio de couverture des risques critiques par un plan", "Opportunités 6.1.4 validées"],
    documentsCles: ["Document d'Identification des Risques (DIR)", "Registre des Aspects Environnementaux", "Matrice de criticité"]
  },
  {
    id: "pr_objectifs",
    code: "PR-03",
    nom: "Objectifs, Cibles & Programmes HSE",
    categorie: "PILOTAGE",
    phase: "PLAN",
    normes: ["ISO_45001", "ISO_14001", "ISO_9001"],
    clauses: ["6.2.1", "6.2.2"],
    description: "Déclinaison opérationnelle de la politique en cibles mesurables, responsabilités associées, échéances et moyens alloués.",
    pilote: "Responsable HSE & Directeurs d'Exploitation",
    appTab: "objectifs",
    appTabLabel: "Objectifs & Cibles",
    icon: Target,
    entrees: [
      { source: "Gestion des Risques (PR-02)", label: "Risques majeurs à maîtriser et opportunités prioritaires" },
      { source: "Gouvernance (PR-01)", label: "Axes stratégiques et budget d'investissement" }
    ],
    sorties: [
      { cible: "Opérations Terrain (PR-06)", label: "Plans d'actions opérationnels et cibles chantiers" },
      { cible: "Score Sécurité & KPIs (PR-09)", label: "Indicateurs de performance à mesurer" }
    ],
    kpis: ["Taux d'atteinte des cibles annuelles", "Progression du plan d'action HSE", "Respect des jalons temporels"],
    documentsCles: ["Programme annuel HSE", "Fiches d'objectifs par site minier", "Tableaux de bord de suivi"]
  },

  // ─── DO ────────────────────────────────────────────────────────────
  {
    id: "pr_changements",
    code: "PR-04",
    nom: "Planification & Maîtrise des Changements",
    categorie: "REALISATION",
    phase: "DO",
    normes: ["ISO_45001", "ISO_14001", "ISO_9001"],
    clauses: ["6.3", "8.1.3"],
    description: "Évaluation systématique des impacts SST/SME avant toute modification technique, organisationnelle, de procédé minier ou d'équipement.",
    pilote: "Responsable Maintenance, Méthodes & HSE",
    appTab: "changements",
    appTabLabel: "Planification Changements SME",
    icon: Sliders,
    entrees: [
      { source: "Gestion des Risques (PR-02)", label: "Critères d'acceptabilité des risques résiduels" },
      { source: "Opérations Terrain (PR-06)", label: "Demandes d'évolution d'infrastructure ou matériel" }
    ],
    sorties: [
      { cible: "Opérations Terrain (PR-06)", label: "Protocoles d'exploitation modifiés & validations" },
      { cible: "Culture & Formations (PR-07)", label: "Besoins de formation liés aux nouveaux équipements" }
    ],
    kpis: ["Taux d'évaluation HSE préalable des modifications", "Zéro incident généré par un changement non maîtrisé"],
    documentsCles: ["Fiches d'analyse de changement (MOC)", "Plans de transition opérationnelle", "Procédure de gestion du changement"]
  },
  {
    id: "pr_fournisseurs",
    code: "PR-05",
    nom: "Maîtrise des Fournisseurs & Sous-traitants",
    categorie: "REALISATION",
    phase: "DO",
    normes: ["ISO_45001", "ISO_14001", "ISO_9001"],
    clauses: ["8.1.4", "8.4.1", "8.4.2", "8.4.3"],
    description: "Qualification, sélection, supervision terrain et évaluation périodique de la conformité HSE des entreprises extérieures intervenant sur site.",
    pilote: "Responsable Achats & Ingénieur HSE Contrats",
    appTab: "fournisseurs",
    appTabLabel: "Fournisseurs & Prestataires",
    icon: Truck,
    entrees: [
      { source: "Gestion des Risques (PR-02)", label: "Exigences HSE contractuelles et risques co-activité" },
      { source: "Gouvernance (PR-01)", label: "Politique d'achats responsables" }
    ],
    sorties: [
      { cible: "Opérations Terrain (PR-06)", label: "Plans de prévention cosignés & permis de travail" },
      { cible: "Audits Internes (PR-08)", label: "Historique d'évaluation et de conformité sous-traitant" }
    ],
    kpis: ["100% des sous-traitants sous plan de prévention valide", "Score moyen d'évaluation HSE des prestataires", "Taux de conformité des habilitations"],
    documentsCles: ["Plans de Prévention (PDP)", "Grilles d'audit sous-traitant", "Registre des entreprises extérieures"]
  },
  {
    id: "pr_operations",
    code: "PR-06",
    nom: "Maîtrise Opérationnelle & Sécurité Minière",
    categorie: "REALISATION",
    phase: "DO",
    normes: ["ISO_45001", "ISO_14001", "ISO_9001"],
    clauses: ["8.1.1", "8.1.2", "8.2"],
    description: "Application stricte des standards d'exploitation fond : purge, boulonnage, tir, ventilation, VGP, permis de travail et gestion des urgences.",
    pilote: "Chefs de Secteur, Boutefeux & Chefs de Poste",
    appTab: "field-hub",
    appTabLabel: "Registre Terrain & Opérations",
    icon: Shield,
    entrees: [
      { source: "Objectifs & Cibles (PR-03)", label: "Directives chantiers et priorités de prévention" },
      { source: "Culture & Formations (PR-07)", label: "Mineurs habilités et formés aux réflexes vitaux" },
      { source: "Fournisseurs (PR-05)", label: "Équipes sous-traitantes autorisées" }
    ],
    sorties: [
      { cible: "Audits Internes (PR-08)", label: "Chantiers actifs et rapports de quart" },
      { cible: "Score Sécurité (PR-09)", label: "Données de production sécurisée et anomalies signalées" },
      { cible: "Gestion des Risques (PR-02)", label: "Remontées d'anomalies, quasi-accidents et faits marquants" }
    ],
    kpis: ["Taux de réalisation des purges avant reprise", "Conformité des contrôles VGP des engins", "Taux d'exercice d'évacuation d'urgence"],
    documentsCles: ["Procédure de purge et soutènement", "Procédure explosifs & tirs", "Plans d'urgence et d'évacuation"]
  },
  {
    id: "pr_culture",
    code: "PR-07",
    nom: "Compétences, Sensibilisation & Culture HSE",
    categorie: "SUPPORT",
    phase: "DO",
    normes: ["ISO_45001", "ISO_14001", "ISO_9001"],
    clauses: ["5.4", "7.2", "7.3", "7.4"],
    description: "Déploiement des 4 étapes de sensibilisation (Esprit, Risques, Prévention, Urgence), causeries sécurité fond et dialogues en langue Darija.",
    pilote: "Superviseurs HSE & Animateurs de Sécurité",
    appTab: "safety-culture",
    appTabLabel: "Culture & Formations",
    icon: Zap,
    entrees: [
      { source: "Gestion des Risques (PR-02)", label: "Dangers critiques identifiés à vulgariser" },
      { source: "Planification Changements (PR-04)", label: "Nouvelles consignes et protocoles modifiés" }
    ],
    sorties: [
      { cible: "Opérations Terrain (PR-06)", label: "Équipes sensibilisées et habilitées aux postes clés" },
      { cible: "Score Sécurité (PR-09)", label: "Taux de participation aux sensibilisations et dialogues" }
    ],
    kpis: ["100% présence aux sessions de sensibilisation fond", "Nombre de dialogues de sécurité réalisés par mois", "Taux de réussite aux évaluations"],
    documentsCles: ["Flashs sécurité en Darija", "Supports de formation 4 étapes", "Registres d'émargement"]
  },

  // ─── CHECK ─────────────────────────────────────────────────────────
  {
    id: "pr_audits",
    code: "PR-08",
    nom: "Audits Internes & Inspections de Conformité",
    categorie: "EVALUATION",
    phase: "CHECK",
    normes: ["ISO_45001", "ISO_14001", "ISO_9001"],
    clauses: ["9.1.2", "9.2.1", "9.2.2"],
    description: "Vérification méthodique et indépendante de l'application des procédures, du respect des exigences légales et de la conformité du SMI.",
    pilote: "Auditeur HSE Senior & Équipe d'Inspection",
    appTab: "audit",
    appTabLabel: "Audits & Visites de Sécurité",
    icon: CheckSquare,
    entrees: [
      { source: "Opérations Terrain (PR-06)", label: "Activités fond, chantiers actifs et registres de bord" },
      { source: "Fournisseurs (PR-05)", label: "Prestations sous-traitance à auditer" },
      { source: "Gestion Documentaire (PR-11)", label: "Procédures et référentiels légaux en vigueur" }
    ],
    sorties: [
      { cible: "Revue de Direction (PR-10)", label: "Rapport global des audits et état de conformité" },
      { cible: "Gestion des Risques (PR-02)", label: "Écarts critiques et situations dangereuses constatées" }
    ],
    kpis: ["Taux de réalisation du programme d'audit annuel", "Délai moyen de clôture des non-conformités d'audit", "Taux de conformité légale"],
    documentsCles: ["Programme annuel d'audit", "Rapports des suggestions de modifications", "Check-lists d'audit chantiers"]
  },
  {
    id: "pr_score_kpis",
    code: "PR-09",
    nom: "Surveillance, Mesure & Score de Performance",
    categorie: "EVALUATION",
    phase: "CHECK",
    normes: ["ISO_45001", "ISO_14001", "ISO_9001"],
    clauses: ["9.1.1"],
    description: "Agrégation en temps réel des métriques sécurité (TF, TG, heures sans accident, conformité ISO) et pilotage de la maturité globale.",
    pilote: "Responsable Reporting & Contrôle de Gestion HSE",
    appTab: "score-securite",
    appTabLabel: "Score Sécurité & KPIs",
    icon: Trophy,
    entrees: [
      { source: "Opérations Terrain (PR-06)", label: "Données de production, quasi-accidents, anomalies" },
      { source: "Objectifs & Cibles (PR-03)", label: "Indicateurs cibles à évaluer" },
      { source: "Culture & Formations (PR-07)", label: "Participation aux dialogues de sécurité" }
    ],
    sorties: [
      { cible: "Revue de Direction (PR-10)", label: "Synthèse chiffrée de la performance HSE" },
      { cible: "Certification ISO (Module ISO)", label: "Score global de préparation à l'audit externe" }
    ],
    kpis: ["Taux de Fréquence (TF)", "Taux de Gravité (TG)", "Score de maturité ISO global (> 85%)", "Heures travaillées sans accident"],
    documentsCles: ["Tableaux de bord mensuels", "Rapports statistiques trimestriels", "Bilan annuel d'accidentologie"]
  },

  // ─── ACT ───────────────────────────────────────────────────────────
  {
    id: "pr_revue_direction",
    code: "PR-10",
    nom: "Revue de Direction & Amélioration Continue",
    categorie: "PILOTAGE",
    phase: "ACT",
    normes: ["ISO_45001", "ISO_14001", "ISO_9001"],
    clauses: ["9.3", "10.1", "10.2", "10.3"],
    description: "Évaluation annuelle de l'adéquation, de la pertinence et de l'efficacité du système par le Comité de Direction pour statuer sur les plans d'amélioration.",
    pilote: "Comité de Direction & Direction HSE",
    appTab: "direction",
    appTabLabel: "Direction & Décisions Stratégiques",
    icon: RefreshCw,
    entrees: [
      { source: "Surveillance & KPIs (PR-09)", label: "Bilan des indicateurs clés et performance globale" },
      { source: "Audits Internes (PR-08)", label: "Synthèse des audits et des constats de conformité" },
      { source: "Gestion des Risques (PR-02)", label: "Évolution des risques majeurs et du contexte" }
    ],
    sorties: [
      { cible: "Gouvernance (PR-01)", label: "Décisions stratégiques, mise à jour des politiques" },
      { cible: "Objectifs & Cibles (PR-03)", label: "Nouvelles cibles prioritaires et réallocations budgétaires" }
    ],
    kpis: ["Taux de réalisation des décisions de revue de direction", "Délai de traitement des actions correctives", "Niveau de maturité PDCA"],
    documentsCles: ["Compte-rendu officiel de Revue de Direction", "Plan stratégique d'amélioration", "Relevé des décisions et arbitrages"]
  },
  {
    id: "pr_ged",
    code: "PR-11",
    nom: "Maîtrise de l'Information Documentée (GED)",
    categorie: "SUPPORT",
    phase: "ACT",
    normes: ["ISO_45001", "ISO_14001", "ISO_9001"],
    clauses: ["4.4", "7.5.1", "7.5.2", "7.5.3"],
    description: "Création, approbation, diffusion, révision et archivage de la documentation obligatoire (Cartographie 4.4, Politiques, DIR, Procédures).",
    pilote: "Responsable Système Documentaire HSE",
    appTab: "documents",
    appTabLabel: "Gestion Documentaire (GED)",
    icon: FolderOpen,
    entrees: [
      { source: "Tous les Processus (PR-01 à PR-10)", label: "Demandes de création/révision de documents et formulaires" },
      { source: "Revue de Direction (PR-10)", label: "Documents stratégiques à formaliser et archiver" }
    ],
    sorties: [
      { cible: "Tous les Processus (PR-01 à PR-10)", label: "Documents officiels en vigueur, modèles à jour et traçables" },
      { cible: "Audits Internes (PR-08)", label: "Preuves documentées accessibles pour les auditeurs" }
    ],
    kpis: ["0 document obligatoire manquant ou obsolète", "Taux de révision annuelle respecté", "Accès instantané aux fiches chantiers"],
    documentsCles: ["Cartographie des Processus (4.4)", "Liste des documents obligatoires", "Procédure de gestion documentaire"]
  }
];

export const CartographieProcessusModule: React.FC<CartographieProcessusProps> = ({
  onNavigate,
  teslaMode = false
}) => {
  const [activeView, setActiveView] = useState<"pdca" | "matrice" | "fiches" | "audit44">("pdca");
  const [selectedNorme, setSelectedNorme] = useState<"ALL" | IsoNorme>("ALL");
  const [selectedPhase, setSelectedPhase] = useState<"ALL" | PdcaPhase>("ALL");
  const [selectedProcessId, setSelectedProcessId] = useState<string>("pr_gouvernance");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [hoveredProcessId, setHoveredProcessId] = useState<string | null>(null);

  // Documents obligatoires 4.4 de la GED
  const [docs44, setDocs44] = useState<{ [clauseId: string]: boolean }>({
    "45001-4.4": false,
    "14001-4.4": false,
    "9001-4.4": false
  });

  React.useEffect(() => {
    try {
      const allDocs = db.getDocumentsIso();
      const statusMap: { [k: string]: boolean } = {
        "45001-4.4": false,
        "14001-4.4": false,
        "9001-4.4": false
      };
      allDocs.forEach((d) => {
        if (["45001-4.4", "14001-4.4", "9001-4.4"].includes(d.clauseId)) {
          if (d.statut === "EN_VIGUEUR" || d.statut === "EN_REVISION") {
            statusMap[d.clauseId] = true;
          }
        }
      });
      setDocs44(statusMap);
    } catch (e) {
      console.warn("Erreur lors de la lecture des documents 4.4:", e);
    }
  }, []);

  const filteredProcesses = useMemo(() => {
    return PROCESS_DATA.filter((p) => {
      const matchNorme = selectedNorme === "ALL" || p.normes.includes(selectedNorme);
      const matchPhase = selectedPhase === "ALL" || p.phase === selectedPhase;
      const matchQuery =
        searchQuery.trim() === "" ||
        p.nom.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.clauses.some((c) => c.includes(searchQuery));
      return matchNorme && matchPhase && matchQuery;
    });
  }, [selectedNorme, selectedPhase, searchQuery]);

  const selectedProcess = useMemo(() => {
    return PROCESS_DATA.find((p) => p.id === selectedProcessId) || PROCESS_DATA[0];
  }, [selectedProcessId]);

  const all44Covered = docs44["45001-4.4"] && docs44["14001-4.4"] && docs44["9001-4.4"];
  const some44Covered = docs44["45001-4.4"] || docs44["14001-4.4"] || docs44["9001-4.4"];

  const getPhaseBadge = (phase: PdcaPhase) => {
    switch (phase) {
      case "PLAN":
        return { bg: "bg-sky-500/10 border-sky-500/30 text-sky-500", label: "Planifier (Plan)" };
      case "DO":
        return { bg: "bg-emerald-500/10 border-emerald-500/30 text-emerald-500", label: "Déployer (Do)" };
      case "CHECK":
        return { bg: "bg-amber-500/10 border-amber-500/30 text-amber-500", label: "Contrôler (Check)" };
      case "ACT":
        return { bg: "bg-indigo-500/10 border-indigo-500/30 text-indigo-500", label: "Améliorer (Act)" };
    }
  };

  const getCategoryBadge = (cat: ProcessCategory) => {
    switch (cat) {
      case "PILOTAGE":
        return { bg: "bg-purple-500/10 text-purple-600 border-purple-500/30", label: "Management / Pilotage" };
      case "REALISATION":
        return { bg: "bg-emerald-500/10 text-emerald-600 border-emerald-500/30", label: "Réalisation Opérationnelle" };
      case "SUPPORT":
        return { bg: "bg-blue-500/10 text-blue-600 border-blue-500/30", label: "Processus Support" };
      case "EVALUATION":
        return { bg: "bg-amber-500/10 text-amber-600 border-amber-500/30", label: "Évaluation & Surveillance" };
    }
  };

  return (
    <div className={`p-4 md:p-8 space-y-6 max-w-7xl mx-auto transition-colors duration-300 ${teslaMode ? "text-zinc-100" : "text-slate-800"}`}>
      {/* ─── HEADER BANNER EXÉCUTIF EXCELLENCE ───────────────────────────── */}
      <div
        id="cartographie-header"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
        className="relative overflow-hidden rounded-[2.5rem] border border-[#D4AF37]/40 p-6 md:p-8 shadow-md transition-all text-white"
      >
        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-3 max-w-3xl">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[9px] font-black bg-slate-900/60 text-amber-200 px-3.5 py-1.5 rounded-full uppercase tracking-widest backdrop-blur-sm border border-[#D4AF37]/50 flex items-center gap-1.5">
                <Workflow className="w-3.5 h-3.5 text-[#D4AF37]" />
                EXIGENCE NORMATIVE CLAUSE 4.4
              </span>
              <span className="text-[9px] font-black bg-white/90 text-slate-900 px-3.5 py-1.5 rounded-full uppercase tracking-widest border border-[#D4AF37]/40 backdrop-blur-md shadow-sm">
                SMI : ISO 45001 • ISO 14001 • ISO 9001
              </span>
            </div>

            <h1 className="text-2xl sm:text-3xl lg:text-4xl font-black tracking-tight text-white flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <Workflow className="w-7 h-7" />
              </div>
              <span>Cartographie des Processus & Interactions</span>
            </h1>
            <p className="text-xs sm:text-sm text-amber-100/90 font-bold max-w-3xl leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Démonstration auditable de l'articulation des processus du Système de Management Intégré. 
              Visualisez le cycle dynamique <strong className="text-white">PDCA (Plan-Do-Check-Act)</strong> et la traçabilité complète 
              entre les flux d'entrées, activités transformatrices, livrables de sorties et modules applicatifs.
            </p>
          </div>

          {/* Statut de conformité Clause 4.4 */}
          <div
            className={`p-4 rounded-2xl border backdrop-blur-md shrink-0 flex flex-col justify-between gap-3 min-w-[260px] ${
              teslaMode ? "bg-zinc-900/70 border-zinc-700/60 text-white" : "bg-white/95 border-[#D4AF37]/40 text-slate-900 shadow-md"
            }`}
          >
            <div className="flex items-center justify-between">
              <span className={`text-[10px] font-black uppercase tracking-wider ${teslaMode ? "text-slate-300" : "text-slate-700"}`}>
                Statut GED Clause 4.4
              </span>
              {all44Covered ? (
                <span className="flex items-center gap-1 text-[11px] font-black text-emerald-600">
                  <CheckCircle2 className="w-3.5 h-3.5" /> 3/3 Conforme
                </span>
              ) : (
                <span className="flex items-center gap-1 text-[11px] font-black text-amber-600">
                  <AlertTriangle className="w-3.5 h-3.5" /> {some44Covered ? "Partiel" : "À formaliser"}
                </span>
              )}
            </div>

            <div className="grid grid-cols-3 gap-1.5 text-[9px] font-mono font-bold">
              <div
                className={`px-2 py-1.5 rounded-lg text-center border ${
                  docs44["45001-4.4"]
                    ? "bg-emerald-50 border-emerald-300 text-emerald-700 font-black"
                    : "bg-slate-100 border-slate-200 text-slate-400"
                }`}
              >
                45001-4.4
              </div>
              <div
                className={`px-2 py-1.5 rounded-lg text-center border ${
                  docs44["14001-4.4"]
                    ? "bg-emerald-50 border-emerald-300 text-emerald-700 font-black"
                    : "bg-slate-100 border-slate-200 text-slate-400"
                }`}
              >
                14001-4.4
              </div>
              <div
                className={`px-2 py-1.5 rounded-lg text-center border ${
                  docs44["9001-4.4"]
                    ? "bg-emerald-50 border-emerald-300 text-emerald-700 font-black"
                    : "bg-slate-100 border-slate-200 text-slate-400"
                }`}
              >
                9001-4.4
              </div>
            </div>

            <button
              id="btn-nav-ged-44"
              onClick={() => onNavigate("documents")}
              className="w-full mt-1 px-3 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center justify-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer"
            >
              <FolderOpen className="w-3.5 h-3.5" />
              Consulter en GED (Module)
            </button>
          </div>
        </div>

        {/* Barre d'onglets de vue */}
        <div className="relative z-10 mt-8 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            <button
              id="tab-view-pdca"
              onClick={() => setActiveView("pdca")}
              className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                activeView === "pdca"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "bg-white/10 text-slate-300 hover:bg-white/15"
              }`}
            >
              <Workflow className="w-3.5 h-3.5" />
              Diagramme PDCA Dynamique
            </button>
            <button
              id="tab-view-matrice"
              onClick={() => setActiveView("matrice")}
              className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                activeView === "matrice"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "bg-white/10 text-slate-300 hover:bg-white/15"
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              Matrice d'Interaction (SIPOC)
            </button>
            <button
              id="tab-view-fiches"
              onClick={() => setActiveView("fiches")}
              className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                activeView === "fiches"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "bg-white/10 text-slate-300 hover:bg-white/15"
              }`}
            >
              <FileText className="w-3.5 h-3.5" />
              Fiches d'Identité Processus ({PROCESS_DATA.length})
            </button>
            <button
              id="tab-view-audit44"
              onClick={() => setActiveView("audit44")}
              className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition-all cursor-pointer ${
                activeView === "audit44"
                  ? "bg-indigo-600 text-white shadow-md shadow-indigo-600/30"
                  : "bg-white/10 text-slate-300 hover:bg-white/15"
              }`}
            >
              <CheckSquare className="w-3.5 h-3.5" />
              Critères d'Audit Clause 4.4
            </button>
          </div>

          {/* Sélecteur de Norme */}
          <div className="flex items-center gap-2 bg-black/30 p-1 rounded-xl border border-white/10">
            <span className="text-[10px] font-bold text-slate-400 px-2 uppercase tracking-wider">Filtre :</span>
            {(["ALL", "ISO_45001", "ISO_14001", "ISO_9001"] as const).map((norme) => (
              <button
                key={norme}
                onClick={() => setSelectedNorme(norme)}
                className={`px-2.5 py-1 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                  selectedNorme === norme
                    ? "bg-[#D4AF37] text-slate-900 shadow-sm"
                    : "text-slate-300 hover:text-white"
                }`}
              >
                {norme === "ALL" ? "SMI Intégré" : norme.replace("_", " ")}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* ─── VUE 1 : DIAGRAMME DYNAMIQUE PDCA ────────────────────────────── */}
      {activeView === "pdca" && (
        <div className="space-y-6 animate-fade-in">
          {/* Barre de filtrage PDCA */}
          <div className="flex flex-wrap items-center justify-between gap-4 p-4 rounded-2xl border bg-white/50 backdrop-blur-sm dark:bg-zinc-900/50 dark:border-zinc-800">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider opacity-60 flex items-center gap-1">
                <Filter className="w-3.5 h-3.5" /> Phase PDCA :
              </span>
              {(["ALL", "PLAN", "DO", "CHECK", "ACT"] as const).map((ph) => {
                const isActive = selectedPhase === ph;
                return (
                  <button
                    key={ph}
                    onClick={() => setSelectedPhase(ph)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold uppercase transition-all cursor-pointer ${
                      isActive
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-600 dark:text-slate-300"
                    }`}
                  >
                    {ph === "ALL" ? "Toutes les phases" : ph}
                  </button>
                );
              })}
            </div>

            <div className="relative w-full sm:w-64">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                placeholder="Rechercher un processus ou clause..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 rounded-xl text-xs border border-slate-200 dark:border-zinc-700 bg-white dark:bg-zinc-800 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          </div>

          {/* 4 QUADRANTS PDCA */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 relative">
            {/* Ligne médiane visuelle SVG d'interaction (Visible sur desktop) */}
            <div className="hidden lg:block absolute inset-0 pointer-events-none z-0">
              <svg className="w-full h-full" xmlns="http://www.w3.org/2000/svg">
                <defs>
                  <marker id="arrowhead" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
                    <polygon points="0 0, 8 4, 0 8" fill="#6366f1" opacity="0.6" />
                  </marker>
                </defs>
                {/* Boucle circulaire PDCA */}
                <circle
                  cx="50%"
                  cy="50%"
                  r="60"
                  fill="none"
                  stroke="#6366f1"
                  strokeWidth="2"
                  strokeDasharray="6 6"
                  opacity="0.25"
                />
              </svg>
            </div>

            {/* QUADRANT 1: PLAN (Planifier) */}
            <div
              className={`p-6 rounded-3xl border transition-all relative ${
                teslaMode ? "bg-zinc-900/60 border-sky-900/30" : "bg-sky-50/40 border-sky-200 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-sky-500 text-white flex items-center justify-center font-black text-sm shadow-md shadow-sky-500/20">
                    P
                  </div>
                  <div>
                    <h2 className="font-black text-base text-sky-600 dark:text-sky-400 tracking-tight uppercase">
                      PLAN • PLANIFIER
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Politique, Identification des Risques & Cibles
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-1 rounded-md bg-sky-500/10 text-sky-600 dark:text-sky-300 border border-sky-500/20">
                  Clauses 4, 5, 6
                </span>
              </div>

              <div className="space-y-3">
                {filteredProcesses
                  .filter((p) => p.phase === "PLAN")
                  .map((p) => (
                    <ProcessNodeCard
                      key={p.id}
                      process={p}
                      isSelected={selectedProcessId === p.id}
                      onSelect={() => setSelectedProcessId(p.id)}
                      onNavigate={onNavigate}
                      teslaMode={teslaMode}
                      onHover={(h) => setHoveredProcessId(h ? p.id : null)}
                    />
                  ))}
              </div>
            </div>

            {/* QUADRANT 2: DO (Déployer) */}
            <div
              className={`p-6 rounded-3xl border transition-all relative ${
                teslaMode ? "bg-zinc-900/60 border-emerald-900/30" : "bg-emerald-50/40 border-emerald-200 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-emerald-500 text-white flex items-center justify-center font-black text-sm shadow-md shadow-emerald-500/20">
                    D
                  </div>
                  <div>
                    <h2 className="font-black text-base text-emerald-600 dark:text-emerald-400 tracking-tight uppercase">
                      DO • DÉPLOYER & RÉALISER
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Opérations minières, Sous-traitance & Compétences
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-1 rounded-md bg-emerald-500/10 text-emerald-600 dark:text-emerald-300 border border-emerald-500/20">
                  Clauses 7, 8
                </span>
              </div>

              <div className="space-y-3">
                {filteredProcesses
                  .filter((p) => p.phase === "DO")
                  .map((p) => (
                    <ProcessNodeCard
                      key={p.id}
                      process={p}
                      isSelected={selectedProcessId === p.id}
                      onSelect={() => setSelectedProcessId(p.id)}
                      onNavigate={onNavigate}
                      teslaMode={teslaMode}
                      onHover={(h) => setHoveredProcessId(h ? p.id : null)}
                    />
                  ))}
              </div>
            </div>

            {/* QUADRANT 3: CHECK (Contrôler) */}
            <div
              className={`p-6 rounded-3xl border transition-all relative ${
                teslaMode ? "bg-zinc-900/60 border-amber-900/30" : "bg-amber-50/40 border-amber-200 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-amber-500 text-white flex items-center justify-center font-black text-sm shadow-md shadow-amber-500/20">
                    C
                  </div>
                  <div>
                    <h2 className="font-black text-base text-amber-600 dark:text-amber-400 tracking-tight uppercase">
                      CHECK • CONTRÔLER & MESURER
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Audits de terrain, Surveillance, KPIs & Score
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-1 rounded-md bg-amber-500/10 text-amber-600 dark:text-amber-300 border border-amber-500/20">
                  Clause 9
                </span>
              </div>

              <div className="space-y-3">
                {filteredProcesses
                  .filter((p) => p.phase === "CHECK")
                  .map((p) => (
                    <ProcessNodeCard
                      key={p.id}
                      process={p}
                      isSelected={selectedProcessId === p.id}
                      onSelect={() => setSelectedProcessId(p.id)}
                      onNavigate={onNavigate}
                      teslaMode={teslaMode}
                      onHover={(h) => setHoveredProcessId(h ? p.id : null)}
                    />
                  ))}
              </div>
            </div>

            {/* QUADRANT 4: ACT (Améliorer) */}
            <div
              className={`p-6 rounded-3xl border transition-all relative ${
                teslaMode ? "bg-zinc-900/60 border-indigo-900/30" : "bg-indigo-50/40 border-indigo-200 shadow-sm"
              }`}
            >
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2.5">
                  <div className="w-9 h-9 rounded-2xl bg-indigo-500 text-white flex items-center justify-center font-black text-sm shadow-md shadow-indigo-500/20">
                    A
                  </div>
                  <div>
                    <h2 className="font-black text-base text-indigo-600 dark:text-indigo-400 tracking-tight uppercase">
                      ACT • AMÉLIORER & GOUVERNER
                    </h2>
                    <p className="text-[11px] text-slate-500 dark:text-slate-400">
                      Revue de Direction, GED & Traitement des Écarts
                    </p>
                  </div>
                </div>
                <span className="text-[10px] font-mono font-bold px-2 py-1 rounded-md bg-indigo-500/10 text-indigo-600 dark:text-indigo-300 border border-indigo-500/20">
                  Clauses 4.4, 7.5, 9.3, 10
                </span>
              </div>

              <div className="space-y-3">
                {filteredProcesses
                  .filter((p) => p.phase === "ACT")
                  .map((p) => (
                    <ProcessNodeCard
                      key={p.id}
                      process={p}
                      isSelected={selectedProcessId === p.id}
                      onSelect={() => setSelectedProcessId(p.id)}
                      onNavigate={onNavigate}
                      teslaMode={teslaMode}
                      onHover={(h) => setHoveredProcessId(h ? p.id : null)}
                    />
                  ))}
              </div>
            </div>
          </div>

          {/* INSPECTEUR DE PROCESSUS SÉLECTIONNÉ */}
          {selectedProcess && (
            <div
              id="process-inspector"
              className={`p-6 rounded-3xl border transition-all ${
                teslaMode
                  ? "bg-zinc-900/80 border-zinc-800 shadow-xl"
                  : "bg-white border-slate-200 shadow-lg"
              }`}
            >
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-5 border-b border-slate-200 dark:border-zinc-800">
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-2xl bg-indigo-600 text-white flex items-center justify-center shadow-md">
                    <selectedProcess.icon className="w-6 h-6" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-indigo-500/20 text-indigo-400">
                        {selectedProcess.code}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          getCategoryBadge(selectedProcess.categorie).bg
                        }`}
                      >
                        {getCategoryBadge(selectedProcess.categorie).label}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          getPhaseBadge(selectedProcess.phase).bg
                        }`}
                      >
                        {getPhaseBadge(selectedProcess.phase).label}
                      </span>
                    </div>
                    <h3 className="text-xl font-black mt-1">{selectedProcess.nom}</h3>
                  </div>
                </div>

                <button
                  onClick={() => onNavigate(selectedProcess.appTab)}
                  className="px-4 py-2.5 rounded-2xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer self-start md:self-auto"
                >
                  <span>Accéder au module : {selectedProcess.appTabLabel}</span>
                  <ArrowUpRight className="w-4 h-4" />
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-5">
                {/* Entrées */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <ArrowRight className="w-3.5 h-3.5 text-sky-500" />
                    Données d'Entrée (Inputs)
                  </h4>
                  <div className="space-y-2">
                    {selectedProcess.entrees.map((entree, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl border bg-slate-50 dark:bg-zinc-800/60 border-slate-200 dark:border-zinc-700/60 text-xs"
                      >
                        <p className="font-bold text-indigo-500 dark:text-indigo-300">{entree.source}</p>
                        <p className="text-slate-600 dark:text-slate-300 mt-0.5">{entree.label}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Activités & Pilote */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <Workflow className="w-3.5 h-3.5 text-emerald-500" />
                    Finalité & Responsabilité
                  </h4>
                  <div className="p-4 rounded-xl border bg-slate-50 dark:bg-zinc-800/60 border-slate-200 dark:border-zinc-700/60 space-y-3 text-xs">
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Pilote du processus :</span>
                      <p className="font-bold text-slate-800 dark:text-zinc-100">{selectedProcess.pilote}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Description :</span>
                      <p className="text-slate-600 dark:text-slate-300 leading-relaxed">{selectedProcess.description}</p>
                    </div>
                    <div>
                      <span className="text-[10px] font-bold text-slate-400 uppercase">Clauses applicables :</span>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {selectedProcess.clauses.map((cl) => (
                          <span
                            key={cl}
                            className="px-2 py-0.5 rounded bg-slate-200 dark:bg-zinc-700 font-mono text-[10px] font-bold"
                          >
                            Clause {cl}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Sorties & Livrables */}
                <div className="space-y-3">
                  <h4 className="text-xs font-black uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                    <ArrowRight className="w-3.5 h-3.5 text-amber-500" />
                    Données de Sortie (Outputs / Livrables)
                  </h4>
                  <div className="space-y-2">
                    {selectedProcess.sorties.map((sortie, idx) => (
                      <div
                        key={idx}
                        className="p-3 rounded-xl border bg-slate-50 dark:bg-zinc-800/60 border-slate-200 dark:border-zinc-700/60 text-xs"
                      >
                        <p className="font-bold text-emerald-500 dark:text-emerald-300">{sortie.cible}</p>
                        <p className="text-slate-600 dark:text-slate-300 mt-0.5">{sortie.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* KPIs & Documents associés */}
              <div className="mt-5 pt-4 border-t border-slate-200 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-4 text-xs">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-400 uppercase text-[10px]">Indicateurs Clés (KPIs) :</span>
                  {selectedProcess.kpis.map((kpi, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950/40 text-indigo-700 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800 text-[11px] font-medium"
                    >
                      {kpi}
                    </span>
                  ))}
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  <span className="font-bold text-slate-400 uppercase text-[10px]">Documents associés :</span>
                  {selectedProcess.documentsCles.map((doc, idx) => (
                    <span
                      key={idx}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 dark:bg-amber-950/40 text-amber-700 dark:text-amber-300 border border-amber-200 dark:border-amber-800 text-[11px] font-medium flex items-center gap-1"
                    >
                      <FileText className="w-3 h-3" />
                      {doc}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* ─── VUE 2 : MATRICE D'INTERACTION DES PROCESSUS (SIPOC) ───────────── */}
      {activeView === "matrice" && (
        <div className="space-y-6 animate-fade-in">
          <div
            className={`p-6 rounded-3xl border ${
              teslaMode ? "bg-zinc-900/60 border-zinc-800" : "bg-white border-slate-200 shadow-md"
            }`}
          >
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-lg font-black tracking-tight flex items-center gap-2">
                  <Layers className="w-5 h-5 text-indigo-500" />
                  Matrice des Interactions de Processus (SMI)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                  Tableau auditable des flux amont/aval démontrant l'alignement avec les clauses 4.4 des normes ISO.
                </p>
              </div>

              <span className="text-xs font-mono font-bold px-3 py-1.5 rounded-xl bg-indigo-500/10 text-indigo-500 border border-indigo-500/30">
                Total : {PROCESS_DATA.length} Processus Métier Maillés
              </span>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-zinc-800">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-100 dark:bg-zinc-800/80 text-slate-600 dark:text-slate-300 font-bold uppercase text-[10px] tracking-wider border-b border-slate-200 dark:border-zinc-700">
                    <th className="p-3">Code</th>
                    <th className="p-3">Processus & Pilote</th>
                    <th className="p-3">Phase PDCA</th>
                    <th className="p-3">Données d'Entrée (Amont)</th>
                    <th className="p-3">Données de Sortie (Aval)</th>
                    <th className="p-3">Clauses ISO</th>
                    <th className="p-3 text-right">Module App</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-zinc-800/60">
                  {PROCESS_DATA.map((p) => (
                    <tr
                      key={p.id}
                      className="hover:bg-slate-50 dark:hover:bg-zinc-800/40 transition-colors"
                    >
                      <td className="p-3 font-mono font-black text-indigo-500 dark:text-indigo-400">
                        {p.code}
                      </td>
                      <td className="p-3">
                        <p className="font-bold text-slate-800 dark:text-zinc-100">{p.nom}</p>
                        <p className="text-[10px] text-slate-400 mt-0.5">{p.pilote}</p>
                      </td>
                      <td className="p-3">
                        <span
                          className={`px-2 py-0.5 rounded-full text-[9px] font-bold border ${
                            getPhaseBadge(p.phase).bg
                          }`}
                        >
                          {p.phase}
                        </span>
                      </td>
                      <td className="p-3 max-w-xs">
                        <div className="space-y-1">
                          {p.entrees.map((e, idx) => (
                            <div key={idx} className="text-[11px]">
                              <span className="font-semibold text-slate-700 dark:text-slate-200">{e.source} :</span>{" "}
                              <span className="text-slate-500 dark:text-slate-400">{e.label}</span>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="p-3 max-w-xs">
                        <div className="space-y-1">
                          {p.sorties.map((s, idx) => (
                            <div key={idx} className="text-[11px]">
                              <span className="font-semibold text-emerald-600 dark:text-emerald-400">{s.cible} :</span>{" "}
                              <span className="text-slate-500 dark:text-slate-400">{s.label}</span>
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="p-3">
                        <div className="flex flex-wrap gap-1">
                          {p.clauses.map((c) => (
                            <span
                              key={c}
                              className="px-1.5 py-0.5 rounded bg-slate-100 dark:bg-zinc-800 text-[9px] font-mono"
                            >
                              {c}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="p-3 text-right">
                        <button
                          onClick={() => onNavigate(p.appTab)}
                          className="px-2.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 dark:bg-indigo-950/40 dark:hover:bg-indigo-900/60 text-indigo-600 dark:text-indigo-300 font-bold text-[11px] inline-flex items-center gap-1 transition-all cursor-pointer"
                        >
                          <span>{p.appTabLabel}</span>
                          <ArrowRight className="w-3 h-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ─── VUE 3 : FICHES D'IDENTITÉ PROCESSUS ───────────────────────────── */}
      {activeView === "fiches" && (
        <div className="space-y-6 animate-fade-in">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {PROCESS_DATA.map((p) => (
              <div
                key={p.id}
                className={`p-5 rounded-3xl border transition-all flex flex-col justify-between gap-4 ${
                  teslaMode
                    ? "bg-zinc-900/60 border-zinc-800 hover:border-zinc-700"
                    : "bg-white border-slate-200 hover:border-indigo-300 shadow-sm hover:shadow-md"
                }`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-black text-xs px-2 py-0.5 rounded bg-indigo-500/10 text-indigo-500 border border-indigo-500/20">
                        {p.code}
                      </span>
                      <span
                        className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${
                          getPhaseBadge(p.phase).bg
                        }`}
                      >
                        {p.phase}
                      </span>
                    </div>
                    <div className="w-8 h-8 rounded-xl bg-indigo-50 dark:bg-zinc-800 text-indigo-600 dark:text-indigo-400 flex items-center justify-center">
                      <p.icon className="w-4 h-4" />
                    </div>
                  </div>

                  <h4 className="font-black text-base text-slate-800 dark:text-zinc-100">{p.nom}</h4>
                  <p className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 leading-relaxed">
                    {p.description}
                  </p>

                  <div className="pt-2 border-t border-slate-100 dark:border-zinc-800/80 space-y-1.5 text-xs">
                    <p className="text-slate-600 dark:text-slate-300">
                      <strong className="text-slate-400 text-[10px] uppercase">Pilote :</strong> {p.pilote}
                    </p>
                    <p className="text-slate-600 dark:text-slate-300">
                      <strong className="text-slate-400 text-[10px] uppercase">Clauses :</strong>{" "}
                      {p.clauses.join(", ")}
                    </p>
                  </div>
                </div>

                <div className="pt-3 border-t border-slate-100 dark:border-zinc-800 flex items-center justify-between gap-2">
                  <button
                    onClick={() => {
                      setSelectedProcessId(p.id);
                      setActiveView("pdca");
                    }}
                    className="text-xs font-bold text-slate-500 hover:text-indigo-600 dark:text-slate-400 dark:hover:text-indigo-400 flex items-center gap-1 cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    Détail SIPOC
                  </button>

                  <button
                    onClick={() => onNavigate(p.appTab)}
                    className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs flex items-center gap-1 transition-all cursor-pointer"
                  >
                    <span>Ouvrir</span>
                    <ArrowRight className="w-3 h-3" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ─── VUE 4 : CRITÈRES D'AUDIT CLAUSE 4.4 ──────────────────────────── */}
      {activeView === "audit44" && (
        <div className="space-y-6 animate-fade-in">
          <div
            className={`p-6 md:p-8 rounded-3xl border ${
              teslaMode ? "bg-zinc-900/60 border-zinc-800" : "bg-white border-slate-200 shadow-md"
            }`}
          >
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-md shadow-amber-500/20">
                <CheckSquare className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-black tracking-tight">
                  Guide d'Audit Externe : Clause 4.4 (SST, SME, SMQ)
                </h3>
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  Ce que les auditeurs de certification vérifient impérativement pour valider la conformité de la clause 4.4.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* ISO 45001:2018 */}
              <div className="p-5 rounded-2xl border bg-slate-50 dark:bg-zinc-800/40 border-slate-200 dark:border-zinc-700/60 space-y-3">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-rose-500/10 text-rose-500 border border-rose-500/30">
                  ISO 45001:2018 — Clause 4.4
                </span>
                <h4 className="font-bold text-sm">Système de management SST et ses processus</h4>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>L'organisme a-t-il établi, mis en œuvre, tenu à jour et amélioré en continu un système SST ?</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Les processus nécessaires et leurs interactions sont-ils clairement cartographiés ?</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Le document obligatoire <strong className="text-indigo-500">45001-4.4</strong> est-il validé en GED ?</span>
                  </li>
                </ul>
              </div>

              {/* ISO 14001:2026 */}
              <div className="p-5 rounded-2xl border bg-slate-50 dark:bg-zinc-800/40 border-slate-200 dark:border-zinc-700/60 space-y-3">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-emerald-500/10 text-emerald-500 border border-emerald-500/30">
                  ISO 14001:2026 — Clause 4.4
                </span>
                <h4 className="font-bold text-sm">Système de management environnemental (SME)</h4>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Prise en compte des connaissances acquises sur les enjeux environnementaux et parties intéressées ?</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Interaction démontrée entre la maîtrise des rejets/déchets et les processus opérationnels ?</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Le document obligatoire <strong className="text-indigo-500">14001-4.4</strong> est-il validé en GED ?</span>
                  </li>
                </ul>
              </div>

              {/* ISO 9001:2026 */}
              <div className="p-5 rounded-2xl border bg-slate-50 dark:bg-zinc-800/40 border-slate-200 dark:border-zinc-700/60 space-y-3">
                <span className="px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-wider bg-sky-500/10 text-sky-500 border border-sky-500/30">
                  ISO 9001:2026 — Clause 4.4
                </span>
                <h4 className="font-bold text-sm">Système de management de la qualité (SMQ)</h4>
                <ul className="space-y-2 text-xs text-slate-600 dark:text-slate-300">
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Éléments d'entrée et résultats attendus (outputs) déterminés pour chaque processus ?</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Séquence et interaction de ces processus formalisées et audités périodiquement ?</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                    <span>Le document obligatoire <strong className="text-indigo-500">9001-4.4</strong> est-il validé en GED ?</span>
                  </li>
                </ul>
              </div>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-200 dark:border-zinc-800 flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-slate-500 dark:text-slate-400">
                <p>
                  💡 <strong className="text-slate-700 dark:text-zinc-200">Recommandation Auditeur HSE Senior :</strong> Intégrez cette cartographie visuelle 
                  en annexe officielle du Manuel SMI et assurez-vous que les pilotes de processus connaissent leurs entrées/sorties lors de l'audit terrain.
                </p>
              </div>

              <button
                onClick={() => onNavigate("iso")}
                className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2f] text-slate-900 font-bold text-xs flex items-center gap-2 transition-all shadow-md shrink-0 cursor-pointer"
              >
                <Award className="w-4 h-4" />
                Voir le Score ISO Global
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Module Contexte, Périmètre et Politique Environnementale (ISO 14001:2026 §4.1, §4.3, §5.2) */}
      <div className="mt-12 pt-8 border-t border-slate-200 dark:border-zinc-800">
        <ContexteEnvironnementalModule teslaMode={teslaMode} />
      </div>
    </div>
  );
};

interface ProcessNodeCardProps {
  process: ProcessItem;
  isSelected: boolean;
  onSelect: () => void;
  onNavigate: (tab: string) => void;
  teslaMode?: boolean;
  onHover: (hovered: boolean) => void;
}

const ProcessNodeCard: React.FC<ProcessNodeCardProps> = ({
  process,
  isSelected,
  onSelect,
  onNavigate,
  teslaMode = false,
  onHover
}) => {
  const Icon = process.icon;

  return (
    <div
      onClick={onSelect}
      onMouseEnter={() => onHover(true)}
      onMouseLeave={() => onHover(false)}
      className={`p-4 rounded-2xl border transition-all cursor-pointer relative group ${
        isSelected
          ? "border-indigo-500 ring-2 ring-indigo-500/20 shadow-md " +
            (teslaMode ? "bg-zinc-850" : "bg-white")
          : teslaMode
          ? "bg-zinc-900/80 border-zinc-800 hover:border-zinc-700"
          : "bg-white border-slate-200 hover:border-indigo-200 shadow-2xs"
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div
            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-105 ${
              isSelected
                ? "bg-indigo-600 text-white shadow-sm"
                : "bg-slate-100 dark:bg-zinc-800 text-slate-600 dark:text-slate-300"
            }`}
          >
            <Icon className="w-4.5 h-4.5" />
          </div>

          <div>
            <div className="flex items-center gap-1.5">
              <span className="font-mono text-[10px] font-black text-indigo-500 dark:text-indigo-400">
                {process.code}
              </span>
              <span className="text-slate-300 dark:text-zinc-700">•</span>
              <span className="text-[10px] font-medium text-slate-400">
                {process.clauses.map((c) => `cl.${c}`).slice(0, 2).join(", ")}
              </span>
            </div>
            <h4 className="font-black text-xs text-slate-800 dark:text-zinc-100 mt-0.5 leading-snug">
              {process.nom}
            </h4>
            <p className="text-[10px] text-slate-500 dark:text-slate-400 mt-1 line-clamp-1">
              Pilote : {process.pilote}
            </p>
          </div>
        </div>

        <button
          onClick={(e) => {
            e.stopPropagation();
            onNavigate(process.appTab);
          }}
          title={`Accéder à ${process.appTabLabel}`}
          className="w-7 h-7 rounded-lg bg-slate-100 hover:bg-indigo-600 hover:text-white dark:bg-zinc-800 dark:hover:bg-indigo-600 text-slate-400 flex items-center justify-center transition-all cursor-pointer shrink-0"
        >
          <ArrowRight className="w-3.5 h-3.5" />
        </button>
      </div>

      {/* Mini résumé des flux */}
      <div className="mt-3 pt-2.5 border-t border-slate-100 dark:border-zinc-800/80 flex items-center justify-between text-[9px] text-slate-400 font-medium">
        <span className="truncate max-w-[140px]">
          In: {process.entrees[0]?.source || "N/A"}
        </span>
        <span className="text-indigo-400 font-bold">➔</span>
        <span className="truncate max-w-[140px] text-right">
          Out: {process.sorties[0]?.cible || "N/A"}
        </span>
      </div>
    </div>
  );
};
