import { ResponsableSelect } from "./ResponsableSelect";
import React, { useState, useEffect } from "react";
import {
  BookOpen, AlertTriangle, CheckCircle, User, Clock, Users, Plus, Search, Trash2,
  FileDown, ClipboardCheck, Activity, Lock, Calendar, ShieldAlert, XCircle, Check,
  Layers
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Site, PlanAction, TypeMesurePrevention, CoordinationSite } from "../types";
import { db } from "../lib/db";
import { sanitizeInput } from "../lib/security";
import { DemandeSuppressionModal } from "./DemandeSuppressionModal";
import { Pagination } from "./CommonUI";
import { getTodayLocalDateString } from "../lib/dateUtils";
import { seesAllSites, isSuperUser, canWriteData } from "../lib/permissions";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

export const NIVEAUX_HIERARCHIE: { value: TypeMesurePrevention; label: string; desc: string }[] = [
  { value: "ELIMINATION", label: "1. Élimination du danger (§8.1.2 a)", desc: "Supprimer physiquement le danger" },
  { value: "SUBSTITUTION", label: "2. Substitution (§8.1.2 b)", desc: "Remplacer par un équipement ou procédé moins dangereux" },
  { value: "INGENIERIE_COLLECTIVE", label: "3. Protection collective & ingénierie (§8.1.2 c)", desc: "Contrôles techniques, purge, soutènement, grillage, ventilation" },
  { value: "ORGANISATIONNELLE", label: "4. Contrôles administratifs & formation (§8.1.2 d)", desc: "Consignes, procédures de travail, formation" },
  { value: "EPI", label: "5. Équipements de protection individuelle (§8.1.2 e)", desc: "EPI appropriés et conformes" }
];

export function CAPAModule() {
  const [actions, setActions] = useState(db.getPlanActions());
  const [filter, setFilter] = useState<"TOUS" | "A FAIRE" | "EN COURS" | "TERMINE">("TOUS");
  
  const user = db.getCurrentUser();
  const isUserAdmin = seesAllSites(user);
  // Réouverture / suppression : Superadmin ; la Direction consulte seulement
  const isSuper = isSuperUser(user);
  const canWrite = canWriteData(user);
  const defaultSite = isUserAdmin ? "TOUS" : (user?.site || "SMI");
  const userName = user?.name || "";

  // Filtres de site distincts pour chaque onglet ; un non-administrateur reste enfermé dans son chantier
  const [siteFilterActions, setSiteFilterActions] = useState<string>(defaultSite);
  const [siteFilterCoord, setSiteFilterCoord] = useState<string>(defaultSite);
  const [activeMainTab, setActiveMainTab] = useState<"ACTIONS" | "COORDINATION">("ACTIONS");
  const siteFilter = isUserAdmin ? (activeMainTab === "ACTIONS" ? siteFilterActions : siteFilterCoord) : defaultSite;
  const setSiteFilter = (v: string) => {
    if (!isUserAdmin) return;
    if (activeMainTab === "ACTIONS") setSiteFilterActions(v);
    else setSiteFilterCoord(v);
  };
  const [sourceFilter, setSourceFilter] = useState<string>("TOUS");
  const [searchQuery, setSearchQuery] = useState("");
  const [reopenTarget, setReopenTarget] = useState<PlanAction | null>(null);

  // States for requested improvements
  // 1. Manual Creation State
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [newDesc, setNewDesc] = useState("");
  const [newResp, setNewResp] = useState("");
  const [newDelai, setNewDelai] = useState("");
  const [newSite, setNewSite] = useState<Site | "">((user?.site && (SITES as string[]).includes(user.site) ? user.site : "") as Site | "");
  const [newTypeMesure, setNewTypeMesure] = useState<TypeMesurePrevention | "">("");
  const [newJustificationHierarchie, setNewJustificationHierarchie] = useState("");

  // 2. Hierarchy 8.1.2 Definition State
  const [showHierarchieModal, setShowHierarchieModal] = useState(false);
  const [hierarchieActionId, setHierarchieActionId] = useState<string | null>(null);
  const [selectedTypeMesure, setSelectedTypeMesure] = useState<TypeMesurePrevention | "">("");
  const [selectedJustification, setSelectedJustification] = useState("");
  const [hierarchieError, setHierarchieError] = useState("");

  // 3. Proof of Closure State
  const [showClosureModal, setShowClosureModal] = useState(false);
  const [closingActionId, setClosingActionId] = useState<string | null>(null);
  const [closureComment, setClosureComment] = useState("");
  const [closureRealiseeLe, setClosureRealiseeLe] = useState("");
  const [closureCause, setClosureCause] = useState("");
  const [closureEfficacite, setClosureEfficacite] = useState("");
  const [closureSimilaires, setClosureSimilaires] = useState("");
  const [closureVerifCorrection, setClosureVerifCorrection] = useState("");
  // ISO 9001:2026 §8.7.1 : une anomalie qualité traitée par correction doit avoir sa vérification de conformité
  const anomalieEnCloture = closingActionId ? db.getAnomalies().find(an => an.id === closingActionId) : undefined;
  const verifCorrectionRequise = Boolean(anomalieEnCloture && anomalieEnCloture.traitementNonConformite === "CORRECTION");
  // Clôture complète (cause, efficacité, risques, système) pour les actions correctives de non-conformité ;
  // clôture simple (preuve écrite + date de réalisation) pour les petites actions courantes
  const actionEnCloture = closingActionId ? db.getPlanActions().find((a) => a.id === closingActionId) : undefined;
  const clotureComplete = !!actionEnCloture && ["INCIDENT", "AUDIT", "FOURNISSEUR", "URGENCE", "COORDINATION"].includes(actionEnCloture.originType);
  const [closureRisques, setClosureRisques] = useState<"" | "MIS_A_JOUR" | "NON_NECESSAIRE">("");
  const [closureRisquesDetail, setClosureRisquesDetail] = useState("");
  const [closureSysteme, setClosureSysteme] = useState<"" | "MODIFIE" | "NON_NECESSAIRE">("");
  const [closureSystemeDetail, setClosureSystemeDetail] = useState("");
  const [closureError, setClosureError] = useState("");
  // Options considérées pour l'action (ISO 14001:2026 §6.1.5)
  const [optionsActionId, setOptionsActionId] = useState<string | null>(null);
  const [optionsText, setOptionsText] = useState("");
  const [optionsError, setOptionsError] = useState("");

  // Coordination states (ISO 45001 §8.1.1)
  const [coordinations, setCoordinations] = useState<CoordinationSite[]>(db.getCoordinationsSite());
  const [showCoordinationModal, setShowCoordinationModal] = useState(false);

  // Form states for Coordination
  const todayStr = getTodayLocalDateString();
  const [coordDate, setCoordDate] = useState(todayStr);
  const [coordSite, setCoordSite] = useState<Site | "">((siteFilter !== "TOUS" ? siteFilter : ((SITES as string[]).includes(user?.site) ? user.site : "")) as Site | "");
  const [coordPartie, setCoordPartie] = useState<'DONNEUR_ORDRE' | 'AUTRE_ENTREPRISE'>('DONNEUR_ORDRE');
  const [coordObjet, setCoordObjet] = useState<'PLAN_PREVENTION' | 'REUNION_COORDINATION' | 'PLAN_URGENCE_SITE' | 'PERMIS_INTERVENTION' | 'AUTRE'>('PLAN_PREVENTION');
  const [coordInterlocuteur, setCoordInterlocuteur] = useState("");
  const [coordObservations, setCoordObservations] = useState("");
  const [coordPlanActionId, setCoordPlanActionId] = useState<string>("");
  const [coordError, setCoordError] = useState("");

  // General Notification System
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    type: "success" | "warning" | "error";
  }>({ show: false, message: "", type: "success" });

  const refresh = () => {
    setActions(db.getPlanActions());
    setCoordinations(db.getCoordinationsSite());
  };

  useEffect(() => {
    // db.onChange renvoie une fonction de désinscription (évite l'accumulation d'écouteurs)
    const off: any = db.onChange(refresh);
    return () => {
      if (typeof off === "function") off();
    };
  }, []);

  const normalizeText = (t?: string | null): string =>
    (t || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim();

  // Auto close notification after 6s
  useEffect(() => {
    if (notification.show) {
      const timer = setTimeout(() => {
        setNotification(prev => ({ ...prev, show: false }));
      }, 6000);
      return () => clearTimeout(timer);
    }
  }, [notification.show]);

  // Différence en jours calendaires (heure locale, sans décalage UTC)
  const getDaysDifference = (today: string, delai: string) => {
    if (!delai) return 0;
    const [ty, tm, td] = today.split("-").map(Number);
    const [dy, dm, dd] = delai.split("-").map(Number);
    if ([ty, tm, td, dy, dm, dd].some(isNaN)) return 0;
    const t = new Date(ty, tm - 1, td).getTime();
    const d = new Date(dy, dm - 1, dd).getTime();
    return Math.round((t - d) / (1000 * 60 * 60 * 24));
  };

  // 3. Status rotation click wrapper with backward blocking
  const reopenAction = (a: PlanAction) => {
    // Mise à jour locale immédiate ; l'envoi au serveur continue en arrière-plan
    db.updatePlanAction(a.id, {
      statut: "A FAIRE",
      commentaireCloture: "",
      cloturePar: "",
      clotureDate: ""
    }).catch((e) => console.warn("Envoi de la réouverture en attente :", e));
    setReopenTarget(null);
    setNotification({
      show: true,
      message: "L'administrateur a réouvert l'action avec succès.",
      type: "success"
    });
    refresh();
  };

  const handleStatusChangeClick = (a: PlanAction) => {
    if (a.statut === "TERMINE") {
      // Retour arrière depuis « clôturé » : réservé à l'administrateur, avec confirmation
      if (!isSuper) {
        setNotification({
          show: true,
          message: "🔒 Action Clôturée : Seul le Superadmin possède les permissions requises pour annuler la clôture d'une action.",
          type: "error"
        });
        return;
      }
      setReopenTarget(a);
    } else if (a.statut === "A FAIRE") {
      db.updatePlanAction(a.id, { statut: "EN COURS" }).catch((e) => console.warn("Envoi en attente :", e));
      refresh();
    } else if (a.statut === "EN COURS") {
      // Must prompt for closure proof written comment
      setClosingActionId(a.id);
      setClosureComment("");
      setClosureRealiseeLe("");
      setClosureCause("");
      setClosureEfficacite("");
      setClosureSimilaires("");
      setClosureVerifCorrection("");
      setClosureRisques(""); setClosureRisquesDetail(""); setClosureSysteme(""); setClosureSystemeDetail("");
      setClosureError("");
      setShowClosureModal(true);
    }
  };

  // 1. Manual Creation Handler
  const handleCreateCAPA = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isUserAdmin && !newSite) {
      setNotification({ show: true, message: "Choisissez le site concerné.", type: "error" });
      return;
    }
    if (!newDesc.trim()) {
      setNotification({ show: true, message: "La description de l'action est obligatoire.", type: "error" });
      return;
    }
    if (!newResp.trim()) {
      setNotification({ show: true, message: "Le responsable désigné est obligatoire.", type: "error" });
      return;
    }
    if (!newDelai) {
      setNotification({ show: true, message: "L'échéance de délai est obligatoire.", type: "error" });
      return;
    }
    if (newDelai < todayStr) {
      setNotification({ show: true, message: "L'échéance ne peut pas être antérieure à aujourd'hui : une action créée en retard fausserait le suivi.", type: "error" });
      return;
    }
    if ((newTypeMesure === "ORGANISATIONNELLE" || newTypeMesure === "EPI") && (!newJustificationHierarchie.trim() || newJustificationHierarchie.trim().length < 15)) {
      setNotification({
        show: true,
        message: "Pour les contrôles administratifs ou les EPI, veuillez justifier pourquoi une mesure de niveau supérieur n'est pas réalisable (au moins 15 caractères, règle de saisie de l'application ; ISO 45001 §8.1.2 : hiérarchie des mesures de prévention).",
        type: "error"
      });
      return;
    }

    const newAction: PlanAction = {
      id: crypto.randomUUID(),
      description: sanitizeInput(newDesc).trim(),
      responsable: sanitizeInput(newResp).trim(),
      delai: newDelai,
      statut: "A FAIRE",
      originId: crypto.randomUUID(),
      originType: "MANUEL",
      site: ((isUserAdmin ? newSite : (user?.site as Site)) as Site),
      typeMesure: newTypeMesure ? newTypeMesure : undefined,
      justificationHierarchie: (newTypeMesure === "ORGANISATIONNELLE" || newTypeMesure === "EPI") ? sanitizeInput(newJustificationHierarchie).trim() : undefined,
      commentaireCloture: "",
      cloturePar: "",
      clotureDate: "",
      createdAt: todayStr
    };

    db.addPlanAction(newAction).catch((e) => console.warn("Envoi de l'action en attente :", e));
    setNewDesc("");
    setNewResp("");
    setNewDelai("");
    setNewTypeMesure("");
    setNewJustificationHierarchie("");
    setShowCreateModal(false);
    setNotification({
      show: true,
      message: "Action corrective (CAPA) manuelle créée avec succès dans le registre centralisé !",
      type: "success"
    });
    refresh();
  };

  // 1b. Hierarchy Level Modal Handlers for existing CAPA
  const handleOpenHierarchieModal = (action: PlanAction) => {
    setHierarchieActionId(action.id);
    setSelectedTypeMesure(action.typeMesure || "");
    setSelectedJustification(action.justificationHierarchie || "");
    setHierarchieError("");
    setShowHierarchieModal(true);
  };

  const handleSaveHierarchie = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!hierarchieActionId) return;
    if (!selectedTypeMesure) {
      setHierarchieError("Veuillez sélectionner un niveau dans la hiérarchie des mesures.");
      return;
    }
    if ((selectedTypeMesure === "ORGANISATIONNELLE" || selectedTypeMesure === "EPI") && (!selectedJustification.trim() || selectedJustification.trim().length < 15)) {
      setHierarchieError("Pourquoi une mesure de niveau supérieur n'est-elle pas réalisable ? (au moins 15 caractères, règle de saisie de l'application ; ISO 45001 §8.1.2).");
      return;
    }

    db.updatePlanAction(hierarchieActionId, {
      typeMesure: selectedTypeMesure,
      justificationHierarchie: (selectedTypeMesure === "ORGANISATIONNELLE" || selectedTypeMesure === "EPI") ? sanitizeInput(selectedJustification).trim() : undefined
    }).catch((e) => console.warn("Envoi du niveau 8.1.2 en attente :", e));

    setShowHierarchieModal(false);
    setHierarchieActionId(null);
    setSelectedTypeMesure("");
    setSelectedJustification("");
    setNotification({
      show: true,
      message: "Niveau hiérarchique ISO 45001 §8.1.2 enregistré avec succès !",
      type: "success"
    });
    refresh();
  };

  // 2. Closure Written Comment Submit Handler
  const handleClosureSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!closureComment.trim() || closureComment.trim().length < 15) {
      setClosureError("Une preuve de clôture avec un commentaire écrit d'au moins 15 caractères est obligatoire pour fermer l'action (règle de saisie de l'application ; ISO 9001 §10.2 : conserver l'information documentée sur les actions correctives et leurs résultats).");
      return;
    }

    if (!closureRealiseeLe) {
      setClosureError("La date de réalisation de l'action est obligatoire.");
      return;
    }
    if (closureRealiseeLe > todayStr) {
      setClosureError("La date de réalisation ne peut pas être dans le futur.");
      return;
    }
    if (actionEnCloture?.createdAt && closureRealiseeLe < actionEnCloture.createdAt) {
      setClosureError("L'action ne peut pas être réalisée avant sa date de création.");
      return;
    }

    if (clotureComplete && closureCause.trim().length < 15) {
      setClosureError("La cause de la non-conformité est obligatoire (au moins 15 caractères ; ISO 9001:2026 §10.2.1 b).");
      return;
    }
    if (clotureComplete && closureEfficacite.trim().length < 15) {
      setClosureError("La vérification de l'efficacité de l'action est obligatoire (au moins 15 caractères ; ISO 9001:2026 §10.2.1 d).");
      return;
    }
    if (verifCorrectionRequise && closureVerifCorrection.trim().length < 15) {
      setClosureError("La vérification de la conformité après correction est obligatoire (au moins 15 caractères ; ISO 9001:2026 §8.7.1).");
      return;
    }
    if (clotureComplete && closureSimilaires.trim().length < 15) {
      setClosureError("Indiquez si des non-conformités similaires existent ou peuvent survenir ailleurs (au moins 15 caractères ; ISO 9001:2026 §10.2.1 b 3 et ISO 14001:2026 §10.2 b 3).");
      return;
    }
    if (clotureComplete && (!closureRisques || closureRisquesDetail.trim().length < 15)) {
      setClosureError("Indiquez si les risques et opportunités ont été mis à jour ou pourquoi ce n'est pas nécessaire (au moins 15 caractères ; ISO 9001:2026 §10.2.1 e).");
      return;
    }
    if (clotureComplete && (!closureSysteme || closureSystemeDetail.trim().length < 15)) {
      setClosureError("Indiquez si le système de management a été modifié ou pourquoi ce n'est pas nécessaire (au moins 15 caractères ; ISO 9001:2026 §10.2.1 f / ISO 14001:2026 §10.2 e).");
      return;
    }

    if (closingActionId) {
      db.updatePlanAction(closingActionId, {
        statut: "TERMINE",
        ...(clotureComplete
          ? {
              causeRacine: sanitizeInput(closureCause).trim(),
              verificationEfficacite: sanitizeInput(closureEfficacite).trim(),
              nonConformitesSimilaires: sanitizeInput(closureSimilaires).trim(),
              miseAJourRisques: closureRisques,
              miseAJourRisquesDetail: sanitizeInput(closureRisquesDetail).trim(),
              modificationSysteme: closureSysteme,
              modificationSystemeDetail: sanitizeInput(closureSystemeDetail).trim(),
            }
          : {}),
        ...(verifCorrectionRequise ? { verificationApresCorrection: sanitizeInput(closureVerifCorrection).trim() } : {}),
        commentaireCloture: sanitizeInput(closureComment).trim(),
        cloturePar: userName,
        clotureDate: closureRealiseeLe
      }).catch((e) => console.warn("Envoi de la clôture en attente :", e));

      setNotification({
        show: true,
        message: "Action validée et clôturée avec succès avec preuve écrite !",
        type: "success"
      });

      setShowClosureModal(false);
      setClosingActionId(null);
      setClosureComment("");
      setClosureRealiseeLe("");
      setClosureCause("");
      setClosureEfficacite("");
      setClosureSimilaires("");
      setClosureVerifCorrection("");
      setClosureRisques(""); setClosureRisquesDetail(""); setClosureSysteme(""); setClosureSystemeDetail("");
      refresh();
    }
  };

  // 5. Export CSV : fichier généré par Blob (le caractère # ne coupe plus le contenu) et cellules protégées contre l'injection de formules Excel
  const csvCell = (v: any): string => {
    let t = String(v ?? "");
    if (/^[=+\-@\t\r]/.test(t)) t = "'" + t;
    return `"${t.replace(/"/g, '""')}"`;
  };

  const handleExportCSV = () => {
    const headers = [
      "ID",
      "Source d'Origine",
      "Site",
      "Qualité / Description Action",
      "Responsable Désigné",
      "Echéance Fixée",
      "Statut Actuel",
      "Preuve écrite Clôture",
      "Clôturé Par (Validateur)",
      "Date Clôture"
    ];

    const rows = filtered.map(a => [
      a.id,
      a.originType === "MANUEL" ? "CONSIGNATION DIRECTE" : a.originType,
      a.site,
      a.description,
      a.responsable,
      a.delai || "N/C",
      a.statut,
      a.commentaireCloture || "N/A",
      a.cloturePar || "N/A",
      a.clotureDate || "N/A"
    ].map(csvCell));

    const csvContent = "\uFEFF" + [headers.map(csvCell).join(","), ...rows.map(r => r.join(","))].join("\r\n");
    const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `EXPORT_PLAN_ACTIONS_CAPA_EXCELLENCE_${todayStr}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    setTimeout(() => URL.revokeObjectURL(url), 1000);

    setNotification({
      show: true,
      message: "Exportation du registre CAPA au format Excel/CSV complétée.",
      type: "success"
    });
  };

  const handleSaveCoordination = async (e: React.FormEvent) => {
    e.preventDefault();
    setCoordError("");
    if (!coordDate) {
      setCoordError("La date de la coordination est obligatoire.");
      return;
    }
    if (isUserAdmin && !coordSite) {
      setCoordError("Choisissez le site minier concerné.");
      return;
    }
    if (coordDate > todayStr) {
      setCoordError("La date d'une coordination déjà réalisée ne peut pas être dans le futur.");
      return;
    }
    if (!coordInterlocuteur.trim()) {
      setCoordError("Le nom et la fonction de l'interlocuteur sont obligatoires.");
      return;
    }
    if (!coordObservations.trim() || coordObservations.trim().length < 15) {
      setCoordError("Les observations et points de coordination doivent comporter au moins 15 caractères (règle de saisie de l'application, ISO 45001 §8.1.1).");
      return;
    }

    const newCoord: CoordinationSite = {
      id: crypto.randomUUID(),
      site: ((isUserAdmin ? coordSite : (user?.site as Site)) as Site),
      date: coordDate,
      partie: coordPartie,
      objet: coordObjet,
      interlocuteur: sanitizeInput(coordInterlocuteur).trim(),
      observations: sanitizeInput(coordObservations).trim(),
      planActionId: coordPlanActionId ? coordPlanActionId : undefined,
      createdAt: todayStr,
    };

    db.addCoordinationSite(newCoord).catch((e) => console.warn("Envoi de la coordination en attente :", e));
    setNotification({
      show: true,
      message: "Coordination de site enregistrée avec succès (ISO 45001 §8.1.1 multi-employeurs) !",
      type: "success"
    });
    setShowCoordinationModal(false);
    setCoordInterlocuteur("");
    setCoordObservations("");
    setCoordPlanActionId("");
    refresh();
  };

  const [deleteTargetCoord, setDeleteTargetCoord] = useState<CoordinationSite | null>(null);

  const handleDeleteCoordination = (c: CoordinationSite) => {
    setDeleteTargetCoord(c);
  };

  const filteredCoordinations = coordinations
    .filter((c) => siteFilter === "TOUS" || c.site === siteFilter)
    .filter((c) => {
      const q = normalizeText(searchQuery);
      if (!q) return true;
      return (
        normalizeText(c.interlocuteur).includes(q) ||
        normalizeText(c.observations).includes(q) ||
        normalizeText(c.partie).includes(q) ||
        normalizeText(c.objet).includes(q)
      );
    })
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  // Périmètre des indicateurs : le site choisi (administrateur) ou le chantier de l'utilisateur
  const scopedActions = actions.filter((a) => siteFilter === "TOUS" || a.site === siteFilter);
  const total = scopedActions.length;
  const termine = scopedActions.filter((a) => a.statut === "TERMINE").length;
  const enCours = scopedActions.filter((a) => a.statut === "EN COURS").length;
  const aFaire = scopedActions.filter((a) => a.statut === "A FAIRE").length;
  const overdue = scopedActions.filter(
    (a) => a.statut !== "TERMINE" && a.delai && a.delai < todayStr
  ).length;

  // 4. Escalated delays > 7 days
  const escalatedActions = scopedActions.filter(
    (a) => a.statut !== "TERMINE" && a.delai && getDaysDifference(todayStr, a.delai) > 7
  );
  const escalatedCount = escalatedActions.length;

  // Sans aucune action, le taux n'est pas défini (pas de « 100 % » inventé)
  const rate: number | null = total > 0 ? Math.round((termine / total) * 100) : null;

  // Filter actions safely
  const filtered = actions.filter((a) => {
    const matchStatus = filter === "TOUS" || a.statut === filter;
    const matchSite = siteFilter === "TOUS" || a.site === siteFilter;
    const matchSource =
      sourceFilter === "TOUS" ||
      (sourceFilter === "INCIDENT" && a.originType === "INCIDENT") ||
      (sourceFilter === "ANOMALIE" && a.originType === "ANOMALIE") ||
      (sourceFilter === "AVERTISSEMENT" && a.originType === "AVERTISSEMENT") ||
      (sourceFilter === "MANUEL" && a.originType === "MANUEL") ||
      (sourceFilter === "AUDIT" && a.originType === "AUDIT") ||
      (sourceFilter === "VGP" && a.originType === "VGP") ||
      (sourceFilter === "FOURNISSEUR" && a.originType === "FOURNISSEUR") ||
      (sourceFilter === "URGENCE" && a.originType === "URGENCE") ||
      (sourceFilter === "COORDINATION" && a.originType === "COORDINATION");

    const q = normalizeText(searchQuery);
    const matchSearch =
      q === "" ||
      normalizeText(a.description).includes(q) ||
      normalizeText(a.responsable).includes(q) ||
      normalizeText(a.site).includes(q);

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

      {/* En-tête */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
            {activeMainTab === "ACTIONS" ? "Plan d'Actions CAPA" : "Coordination Multi-Employeurs"}
          </h2>
          <p className="text-xs text-gray-500 font-bold uppercase tracking-wider">
            {activeMainTab === "ACTIONS"
              ? `Corrective and Preventive Actions Portal • Niveau d'accès : ${user?.role || "—"} (${userName})`
              : `ISO 45001:2018 Clause 8.1.1 in fine • Donneur d'ordre & entreprises extérieures • ${userName}`}
          </p>
        </div>

        {/* Action Buttons: Manual Creation & CSV Export */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {activeMainTab === "ACTIONS" ? (
            <>
              {canWrite && <button
                onClick={() => {
                  setNewDesc("");
                  setNewResp("");
                  setNewDelai("");
                  setShowCreateModal(true);
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-black text-[10px] uppercase tracking-widest px-4 py-3 rounded-2xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
              >
                <Plus className="w-4 h-4" /> Consigner action CAPA
              </button>}

              <button
                onClick={handleExportCSV}
                className="bg-slate-900 hover:bg-slate-800 text-white font-black text-[10px] uppercase tracking-widest px-4 py-3 rounded-2xl shadow-md transition-all flex items-center gap-1.5 border border-slate-800 cursor-pointer active:scale-95"
              >
                <FileDown className="w-4 h-4" /> Exporter CSV
              </button>
            </>
          ) : (
            (canWrite && <button
              onClick={() => {
                setCoordInterlocuteur("");
                setCoordObservations("");
                setCoordPlanActionId("");
                setCoordError("");
                setCoordSite((siteFilter !== "TOUS" ? siteFilter : ((SITES as string[]).includes(user?.site) ? user.site : "")) as Site | "");
                setShowCoordinationModal(true);
              }}
              className="bg-sky-600 hover:bg-sky-500 text-white font-black text-[10px] uppercase tracking-widest px-4 py-3 rounded-2xl shadow-md transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" /> Consigner coordination site
            </button>)
          )}
        </div>
      </div>

      {/* Sélecteur d'onglets principaux CAPA vs Coordination */}
      <div className="flex items-center gap-3 bg-white p-2 rounded-2xl border border-slate-200 shadow-sm max-w-xl">
        <button
          onClick={() => setActiveMainTab("ACTIONS")}
          className={`flex-1 py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeMainTab === "ACTIONS"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <CheckCircle className="w-4 h-4 text-emerald-500" />
          <span>Plans d'actions ({actions.length})</span>
        </button>
        <button
          onClick={() => setActiveMainTab("COORDINATION")}
          className={`flex-1 py-3 px-4 rounded-xl font-black text-xs uppercase tracking-wider transition-all flex items-center justify-center gap-2 cursor-pointer ${
            activeMainTab === "COORDINATION"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-600 hover:bg-slate-100"
          }`}
        >
          <Users className="w-4 h-4 text-sky-500" />
          <span>Coordination Donneur d'Ordre ({coordinations.length})</span>
        </button>
      </div>

      {activeMainTab === "ACTIONS" ? (
        <>
          {/* 4. Escalade Retard +7J (Notification visible à l'ADMIN) */}
      {isUserAdmin && escalatedCount > 0 && (
        <div className="bg-gradient-to-r from-red-600 to-rose-700 text-white p-5 rounded-[2rem] border border-red-500/30 shadow-lg relative overflow-hidden flex flex-col md:flex-row md:items-center justify-between gap-4 animate-pulse">
          <div className="space-y-1 relative z-10">
            <span className="text-[8px] font-black uppercase tracking-[0.2em] bg-white/20 text-white px-2.5 py-1 rounded-full border border-white/10">
              🚨 Escalade Retard Critique (+7 Jours) des Actions Terrain
            </span>
            <h3 className="text-sm font-black uppercase tracking-tight pt-1">
              Rapport d'infraction : {escalatedCount} action(s) CAPA en surcharge de délai dépassée depuis plus d'une semaine !
            </h3>
            <p className="text-[10px] text-red-100 font-bold max-w-2xl leading-normal">
              Les actions ci-dessous requièrent une intervention managériale immédiate avec les chefs de chantier concernés pour rétablir la conformité et supprimer tout risque résiduel.
            </p>
          </div>
          <div className="font-extrabold font-mono text-3xl md:text-5xl tracking-tighter shrink-0 bg-black/20 px-5 py-2.5 rounded-2xl">
            +{escalatedCount} Action(s)
          </div>
        </div>
      )}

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
          Le plan d'actions centralisé (CAPA) d'Excellence extrait automatiquement ses données en temps réel depuis les différents modules HSE du Registre Terrain :
        </p>
         <div className="grid grid-cols-1 md:grid-cols-4 gap-3 pt-2">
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
          <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100/50">
            <span className="text-[8px] font-black uppercase text-emerald-600 tracking-widest block mb-1">🛠️ Consignations Directes</span>
            <p className="text-[10px] text-gray-600 leading-normal">Améliorations directes et CAPA manuelles prescrites par l'encadrement supérieur.</p>
          </div>
        </div>
      </div>

      {/* Tableau de bord - Indicateurs Clés de Performance */}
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
            <span className="text-[10px] font-semibold text-gray-400">({rate === null ? "—" : `${rate}%`})</span>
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
          <span className="text-emerald-500 font-black">{rate === null ? "—" : `${rate}%`}</span>
        </div>
        <div className="w-full bg-slate-100 h-3.5 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${rate ?? 0}%` }}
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
              <option value="ANOMALIE">ANOMALIES CONSTATÉES</option>
              <option value="AVERTISSEMENT">RAPPELS À L'ORDRE</option>
              <option value="AUDIT">CONSTATS D'AUDIT</option>
              <option value="VGP">CONTRÔLES D'ENGINS</option>
              <option value="FOURNISSEUR">ÉVALUATIONS FOURNISSEURS</option>
              <option value="URGENCE">EXERCICES D'URGENCE</option>
              <option value="COORDINATION">COORDINATIONS DE SITE</option>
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
              Aucune action ne correspond à ces critères
            </p>
          </div>
        ) : (
          <React.Fragment key={`${filter}|${siteFilter}|${sourceFilter}|${searchQuery}`}>
          <Pagination
            items={filtered}
            itemsPerPage={10}
            renderItem={(a: PlanAction) => {
            const isExceeded = a.statut !== "TERMINE" && a.delai && a.delai < todayStr;
            const delayDays = a.delai ? getDaysDifference(todayStr, a.delai) : 0;
            const isEscalated = a.statut !== "TERMINE" && delayDays > 7;

            return (
              <motion.div
                key={a.id}
                data-focus-id={a.id}
                layout
                className={`bg-white p-6 rounded-[2.5rem] shadow-sm border relative overflow-hidden group transition-all duration-300 ${
                  isEscalated 
                    ? "border-red-400 bg-red-50/10 shadow-red-200/50 ring-2 ring-red-500/20" 
                    : isExceeded 
                      ? "border-rose-200 bg-rose-50/10 shadow-rose-100/50" 
                      : "border-gray-100"
                }`}
              >
                {/* Filigrane d'Avertissement si En Retard / Escaladé */}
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
                                : a.originType === "AUDIT"
                                  ? "bg-purple-50 text-purple-600 border border-purple-100"
                                  : a.originType === "VGP"
                                    ? "bg-cyan-50 text-cyan-600 border border-cyan-100"
                                    : a.originType === "FOURNISSEUR"
                                      ? "bg-amber-50 text-amber-600 border border-amber-100"
                                      : "bg-emerald-50 text-emerald-600 border border-emerald-100"
                        }`}
                      >
                        {a.originType === "INCIDENT" ? "FLASH ACCIDENT"
                          : a.originType === "MANUEL" ? "CONSIGNATION DIRECTE"
                          : a.originType === "AUDIT" ? "CONSTAT D'AUDIT"
                          : a.originType === "VGP" ? "CONTRÔLE D'ENGIN"
                          : a.originType === "FOURNISSEUR" ? "ÉVALUATION FOURNISSEUR"
                          : a.originType} • {a.site}
                      </span>

                      {/* Overdue/Escalation Badges */}
                      {isEscalated ? (
                        <span className="text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest bg-red-600 text-white animate-pulse flex items-center gap-1 shrink-0">
                          ⚙️ ESCALADE RETARD CRITIQUE (+{delayDays} jours)
                        </span>
                      ) : isExceeded ? (
                        <span className="text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest bg-amber-500 text-white animate-pulse flex items-center gap-1 shrink-0">
                          ⚠️ EN Retard ({delayDays} jours)
                        </span>
                      ) : null}
                    </div>

                    <h4 className="text-sm font-black text-gray-800 leading-tight pt-1">
                      {a.description}
                    </h4>
                  </div>

                  {/* 3. Bouton de Changement Rapide d'État with protection */}
                  {canWrite && <button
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
                        ? "Action Clôturée (Verrouillée : seul le Superadmin peut la rouvrir, après confirmation)"
                        : "Cliquer pour incrémenter l'état"
                    }
                  >
                    {a.statut === "TERMINE" ? (
                      <div className="flex items-center gap-1">
                        {!isSuper && <Lock className="w-3 h-3 text-emerald-100 shrink-0" />}
                        <CheckCircle className="w-5 h-5 shrink-0" />
                      </div>
                    ) : a.statut === "EN COURS" ? (
                      <Activity className="w-5 h-5 shrink-0" />
                    ) : (
                      <Clock className="w-5 h-5 shrink-0" />
                    )}
                  </button>}
                </div>

                {/* Show Proof of closure details if terminee */}
                {a.statut === "TERMINE" && a.commentaireCloture && (
                  <div className="bg-emerald-50/50 border border-emerald-100 p-4 rounded-2xl my-3 text-emerald-800 space-y-1">
                    <p className="text-[9px] font-black uppercase tracking-wider flex items-center gap-1.5 leading-none">
                      ✅ PREUVE DE CLÔTURE SÉCURISÉE (COMMENTAIRE OBLIGATOIRE ENREGISTRÉ)
                    </p>
                    <p className="text-xs italic font-medium">
                      "{a.commentaireCloture}"
                    </p>
                    {a.causeRacine && <p className="text-[10px] font-semibold text-emerald-900">Cause : {a.causeRacine}</p>}
                    {a.verificationEfficacite && <p className="text-[10px] font-semibold text-emerald-900">Efficacité vérifiée : {a.verificationEfficacite}</p>}
                    {a.nonConformitesSimilaires && <p className="text-[10px] font-semibold text-emerald-900">Non-conformités similaires : {a.nonConformitesSimilaires}</p>}
                    {a.miseAJourRisques && <p className="text-[10px] font-semibold text-emerald-900">Risques : {a.miseAJourRisques === "MIS_A_JOUR" ? "mis à jour" : "mise à jour non nécessaire"} — {a.miseAJourRisquesDetail}</p>}
                    {a.modificationSysteme && <p className="text-[10px] font-semibold text-emerald-900">Système : {a.modificationSysteme === "MODIFIE" ? "modifié" : "modification non nécessaire"} — {a.modificationSystemeDetail}</p>}
                    <div className="text-[8px] font-black uppercase text-emerald-600/80 pt-1 leading-none">
                      Validateur : {a.cloturePar || "HSE Expert"} • Date de clôture : {a.clotureDate || "non renseignée"}
                    </div>
                  </div>
                )}

                {/* Niveau hiérarchique ISO 45001 §8.1.2 */}
                {a.typeMesure ? (
                  <div className="flex items-center gap-2 flex-wrap py-2 border-t border-slate-50">
                    <span className="text-[9px] font-black px-2.5 py-1 rounded-full uppercase tracking-wider bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1">
                      <Layers className="w-3 h-3 text-indigo-500" />
                      §8.1.2 : {
                        a.typeMesure === 'ELIMINATION' ? '1. Élimination' :
                        a.typeMesure === 'SUBSTITUTION' ? '2. Substitution' :
                        a.typeMesure === 'INGENIERIE_COLLECTIVE' ? '3. Ingénierie / Collectif' :
                        a.typeMesure === 'ORGANISATIONNELLE' ? '4. Organisationnel' : '5. EPI'
                      }
                    </span>
                    {a.justificationHierarchie && (
                      <span className="text-[10px] text-slate-600 italic max-w-md truncate" title={a.justificationHierarchie}>
                        Justif : "{a.justificationHierarchie}"
                      </span>
                    )}
                  </div>
                ) : (
                  <div className="py-2 border-t border-slate-50">
                    <button
                      type="button"
                      onClick={() => handleOpenHierarchieModal(a)}
                      className="text-[9px] font-black px-3 py-1 rounded-xl uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200 hover:bg-amber-100 transition-colors flex items-center gap-1.5"
                    >
                      <Layers className="w-3.5 h-3.5 text-amber-600" />
                      Définir le niveau 8.1.2
                    </button>
                  </div>
                )}

                {/* Options considérées (ISO 14001:2026 §6.1.5) */}
                <div className="py-2 border-t border-slate-50" data-testid="capa-options-bloc">
                  {optionsActionId === a.id ? (
                    <div className="space-y-2">
                      <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                        Options considérées : technologiques, financières, opérationnelles et métier (ISO 14001:2026 §6.1.5) — {optionsText.trim().length}/15 caractères min.
                      </label>
                      <textarea
                        data-testid="capa-options-text"
                        className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold h-16 text-slate-800"
                        placeholder="Ex. : bac de rétention retenu plutôt qu'un engin neuf (coût), absorbants disponibles au magasin"
                        value={optionsText}
                        onChange={(e) => { setOptionsText(e.target.value); if (optionsError) setOptionsError(""); }}
                      />
                      {optionsError && <p className="text-[9px] font-extrabold text-rose-600 ml-1">{optionsError}</p>}
                      <div className="flex gap-2 justify-end">
                        <button type="button" onClick={() => setOptionsActionId(null)} className="text-[9px] text-slate-500 font-bold uppercase cursor-pointer">Annuler</button>
                        <button
                          type="button"
                          data-testid="capa-options-save"
                          onClick={() => {
                            const txt = sanitizeInput(optionsText).trim();
                            if (txt.length < 15) { setOptionsError("15 caractères minimum."); return; }
                            db.updatePlanAction(a.id, { optionsConsiderees: txt }).catch((e) => console.warn("Envoi des options en attente :", e));
                            setOptionsActionId(null);
                            setNotification({ show: true, message: "Options considérées enregistrées (ISO 14001 §6.1.5).", type: "success" });
                            refresh();
                          }}
                          className="text-[9px] text-emerald-700 font-black uppercase cursor-pointer"
                        >
                          Enregistrer
                        </button>
                      </div>
                    </div>
                  ) : a.optionsConsiderees ? (
                    <p className="text-[10px] font-semibold text-slate-600">
                      <span className="font-black uppercase text-slate-500">Options considérées (§6.1.5) :</span> {a.optionsConsiderees}
                      {canWrite && a.statut !== "TERMINE" && (
                        <button type="button" onClick={() => { setOptionsActionId(a.id); setOptionsText(a.optionsConsiderees || ""); setOptionsError(""); }} className="ml-2 text-[9px] text-indigo-600 font-black uppercase cursor-pointer">Modifier</button>
                      )}
                    </p>
                  ) : (canWrite && a.statut !== "TERMINE") ? (
                    <button
                      type="button"
                      data-testid="capa-options-open"
                      onClick={() => { setOptionsActionId(a.id); setOptionsText(""); setOptionsError(""); }}
                      className="text-[9px] font-black px-3 py-1 rounded-xl uppercase tracking-wider bg-slate-50 text-slate-600 border border-slate-200 hover:bg-slate-100"
                    >
                      Options considérées (§6.1.5)
                    </button>
                  ) : null}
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
            }}
          />
          </React.Fragment>
        )}
      </div>
        </>
      ) : (
        <div className="space-y-6">
          {/* Bannière explicative Coordination */}
          <div className="p-6 bg-gradient-to-r from-sky-900 to-slate-900 text-white rounded-[2.5rem] border border-sky-700/40 shadow-md relative overflow-hidden">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 relative z-10">
              <div className="space-y-1">
                <span className="text-[9px] font-black uppercase tracking-widest bg-sky-500/20 text-sky-200 border border-sky-400/30 px-3 py-1 rounded-full">
                  ISO 45001 §8.1.1 in fine • Multi-employeurs
                </span>
                <h3 className="text-lg font-black uppercase tracking-tight text-white pt-1">
                  Registre de Coordination avec le Donneur d'Ordre & Co-traitants
                </h3>
                <p className="text-xs text-sky-100/90 font-medium max-w-2xl leading-relaxed">
                  Hydromines assure la traçabilité continue de ses interfaces avec l'exploitant minier et les entreprises extérieures : plans de prévention partagés, réunions de sécurité, protocoles d'urgence et permis conjoints.
                </p>
              </div>
              {canWrite && <button
                onClick={() => {
                  setCoordInterlocuteur("");
                  setCoordObservations("");
                  setCoordPlanActionId("");
                  setCoordError("");
                  setCoordSite((siteFilter !== "TOUS" ? siteFilter : ((SITES as string[]).includes(user?.site) ? user.site : "")) as Site | "");
                  setShowCoordinationModal(true);
                }}
                className="px-5 py-3 bg-white text-slate-900 rounded-2xl font-black text-xs uppercase tracking-wider hover:bg-sky-50 transition-all shadow-md shrink-0 cursor-pointer active:scale-95 flex items-center gap-2"
              >
                <Plus className="w-4 h-4 text-sky-600" />
                <span>Nouvelle coordination</span>
              </button>}
            </div>
          </div>

          {/* Filtres de coordination */}
          <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
            <div className="relative">
              <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
              <input
                type="text"
                placeholder="RECHERCHER UNE COORDINATION (INTERLOCUTEUR, OBSERVATIONS, OBJET)..."
                className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-5 py-4 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
            {isUserAdmin ? (
            <div className="flex gap-2 overflow-x-auto pb-1 scrollbar-hide">
              {["TOUS", ...SITES].map((s) => (
                <button
                  key={s}
                  onClick={() => setSiteFilter(s)}
                  className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all shrink-0 cursor-pointer ${siteFilter === s ? "bg-slate-900 border-slate-900 text-white shadow-md" : "bg-white border-slate-100 text-slate-400 hover:text-slate-600"}`}
                >
                  {s}
                </button>
              ))}
            </div>
            ) : (
              <p className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-1">
                Site : {user?.site || ""}
              </p>
            )}
          </div>

          {/* Liste des enregistrements */}
          {filteredCoordinations.length === 0 ? (
            <div className="p-12 text-center bg-white rounded-[2.5rem] border border-slate-200 space-y-3 shadow-sm">
              <div className="w-16 h-16 bg-sky-50 text-sky-600 rounded-2xl flex items-center justify-center mx-auto shadow-sm">
                <Users className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-black text-slate-900 uppercase">
                Aucune coordination de site enregistrée pour ce périmètre
              </h3>
              <p className="text-xs text-slate-500 max-w-md mx-auto font-medium">
                Pour satisfaire la clause ISO 45001 §8.1.1 (multi-employeurs, 20% du score de maîtrise opérationnelle), consignez au moins un enregistrement de coordination (plan de prévention, réunion ou permis conjoint) par site sur les 12 derniers mois.
              </p>
              {canWrite && <button
                onClick={() => {
                  setCoordInterlocuteur("");
                  setCoordObservations("");
                  setCoordPlanActionId("");
                  setCoordError("");
                  setCoordSite((siteFilter !== "TOUS" ? siteFilter : ((SITES as string[]).includes(user?.site) ? user.site : "")) as Site | "");
                  setShowCoordinationModal(true);
                }}
                className="mt-4 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md inline-flex items-center gap-2"
              >
                <Plus className="w-4 h-4" /> Consigner une coordination
              </button>}
            </div>
          ) : (
            <div className="grid grid-cols-1 gap-4">
              {filteredCoordinations.map((c) => (
                <motion.div
                  key={c.id}
                  layout
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="p-6 bg-white border border-gray-100 rounded-[2.5rem] shadow-sm hover:shadow-md transition-all relative overflow-hidden space-y-4"
                >
                  <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[8px] font-black bg-blue-50 text-blue-600 px-2.5 py-1 rounded-full uppercase tracking-widest">
                          {c.site}
                        </span>
                        <span className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest border ${
                          c.partie === 'DONNEUR_ORDRE'
                            ? 'bg-sky-50 text-sky-700 border-sky-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}>
                          {c.partie === 'DONNEUR_ORDRE' ? "Donneur d'ordre / Exploitant" : "Autre entreprise extérieure / Co-traitant"}
                        </span>
                        <span className="text-[8px] font-black bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-1 rounded-full uppercase tracking-widest">
                          {c.objet === 'PLAN_PREVENTION' ? "Plan de Prévention"
                            : c.objet === 'REUNION_COORDINATION' ? "Réunion de Coordination"
                            : c.objet === 'PLAN_URGENCE_SITE' ? "Plan d'Urgence Commun"
                            : c.objet === 'PERMIS_INTERVENTION' ? "Permis d'Intervention Conjoint"
                            : "Autre Coordination"}
                        </span>
                      </div>
                      <div className="flex items-center gap-3 pt-1 text-xs text-slate-500 font-bold">
                        <span className="flex items-center gap-1.5">
                          <Calendar className="w-3.5 h-3.5 text-slate-400" />
                          {c.date}
                        </span>
                        <span className="text-slate-300">•</span>
                        <span className="flex items-center gap-1.5 text-slate-700 font-black">
                          <User className="w-3.5 h-3.5 text-slate-400" />
                          Interlocuteur : {c.interlocuteur}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 self-end sm:self-auto">
                      {isSuper && (
                        <button
                          onClick={() => handleDeleteCoordination(c)}
                          className="p-3 bg-red-50 text-red-600 hover:bg-red-600 hover:text-white border border-red-200 rounded-2xl transition-all shadow-sm cursor-pointer active:scale-95 shrink-0"
                          title="Supprimer la coordination"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Observations */}
                  <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-1">
                    <p className="text-[9px] font-black uppercase text-slate-400 tracking-wider">📋 Constats, points abordés & engagements mutuels :</p>
                    <p className="text-xs font-semibold text-slate-800 leading-relaxed whitespace-pre-wrap">{c.observations}</p>
                  </div>

                  {/* CAPA rattachée si existante */}
                  {c.planActionId && (
                    <div className="flex items-center gap-2 pt-2 border-t border-slate-100">
                      <span className="text-[10px] font-black bg-emerald-50 text-emerald-800 border border-emerald-200 px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        Action CAPA rattachée : {(() => {
                          const pa = actions.find((x) => x.id === c.planActionId);
                          return pa ? `${(pa.description || "").slice(0, 80)} (${pa.statut})` : `#${c.planActionId.slice(-6)} (introuvable)`;
                        })()}
                      </span>
                    </div>
                  )}
                </motion.div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Confirmation de réouverture d'une action clôturée (administrateur) */}
      {reopenTarget && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2.5rem] border border-slate-100 max-w-md w-full shadow-2xl p-6 space-y-4">
            <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Rouvrir cette action ?</h3>
            <p className="text-xs text-slate-600 font-medium leading-relaxed">
              « {reopenTarget.description} »<br />
              La preuve de clôture, la date et le validateur seront effacés. L'action repassera à « A FAIRE ».
            </p>
            <div className="flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setReopenTarget(null)}
                className="px-5 py-3 rounded-xl border border-slate-200 text-xs font-black text-slate-500 hover:bg-slate-50 uppercase tracking-wider"
              >
                Annuler
              </button>
              <button
                type="button"
                onClick={() => reopenAction(reopenTarget)}
                className="px-5 py-3 rounded-xl bg-rose-600 text-white text-xs font-black hover:bg-rose-500 uppercase tracking-wider"
              >
                Rouvrir l'action
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal 1: Mandatory Proof of Closure Written Comment */}
      {showClosureModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[2.5rem] border border-slate-100 max-w-lg w-full max-h-[90vh] overflow-y-auto shadow-2xl p-6 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-emerald-50 text-emerald-600 rounded-xl">
                  <CheckCircle className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-850 uppercase tracking-tight">
                    Preuve de Clôture Obligatoire
                  </h3>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    Commentaire écrit exigé conforme aux normes HSE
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
                <div className="flex items-center justify-between ml-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase">
                    Saisir la preuve écrite des mesures correctives appliquées
                  </label>
                  <span className={`text-[8px] font-bold ${closureComment.trim().length >= 15 ? "text-emerald-600" : "text-slate-400"}`}>
                    {closureComment.trim().length}/15 caractères min.
                  </span>
                </div>
                <textarea
                  required
                  placeholder="ex: Les roches instables ont été purgées et un ancrage d'appoint de 3m a été installé par l'équipe de soutènement..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold h-28 text-slate-800 placeholder:text-slate-350 focus:ring-1 focus:ring-emerald-500"
                  value={closureComment}
                  onChange={(e) => {
                    setClosureComment(e.target.value);
                    if (closureError) setClosureError("");
                  }}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Réalisée le (date à laquelle l'action a vraiment été faite)
                </label>
                <input
                  type="date"
                  max={todayStr}
                  data-testid="closure-realisee-le"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-800"
                  value={closureRealiseeLe}
                  onChange={(e) => { setClosureRealiseeLe(e.target.value); if (closureError) setClosureError(""); }}
                />
              </div>

              {clotureComplete && (
              <>
              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Cause de la non-conformité (ISO 9001:2026 §10.2.1 b / ISO 14001:2026 §10.2 b 2) — {closureCause.trim().length}/15 caractères min.
                </label>
                <textarea
                  data-testid="closure-cause"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold h-20 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                  value={closureCause}
                  onChange={(e) => { setClosureCause(e.target.value); if (closureError) setClosureError(""); }}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Vérification de l'efficacité de l'action (ISO 9001:2026 §10.2.1 d) — {closureEfficacite.trim().length}/15 caractères min.
                </label>
                <textarea
                  data-testid="closure-efficacite"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold h-20 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                  value={closureEfficacite}
                  onChange={(e) => { setClosureEfficacite(e.target.value); if (closureError) setClosureError(""); }}
                />
              </div>

              </>
              )}

              {verifCorrectionRequise && (
                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Vérification de la conformité après correction (ISO 9001:2026 §8.7.1) — {closureVerifCorrection.trim().length}/15 caractères min.
                  </label>
                  <textarea
                    data-testid="closure-verif-correction"
                    placeholder="Comment a-t-on vérifié que la correction est conforme ? (contrôle, mesure, validation du donneur d'ordre)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold h-20 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                    value={closureVerifCorrection}
                    onChange={(e) => { setClosureVerifCorrection(e.target.value); if (closureError) setClosureError(""); }}
                  />
                </div>
              )}

              {clotureComplete && (
              <>
              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Non-conformités similaires existantes ou possibles ailleurs (ISO 9001 §10.2.1 b 3, ISO 14001 §10.2 b 3) — {closureSimilaires.trim().length}/15 caractères min.
                </label>
                <textarea
                  data-testid="closure-similaires"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold h-20 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                  value={closureSimilaires}
                  onChange={(e) => { setClosureSimilaires(e.target.value); if (closureError) setClosureError(""); }}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Risques et opportunités (ISO 9001:2026 §10.2.1 e) — décision et justification, {closureRisquesDetail.trim().length}/15 caractères min.
                </label>
                <select
                  data-testid="closure-risques"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-800"
                  value={closureRisques}
                  onChange={(e) => { setClosureRisques(e.target.value as any); if (closureError) setClosureError(""); }}
                >
                  <option value="">— Choisir —</option>
                  <option value="MIS_A_JOUR">Registre des risques mis à jour</option>
                  <option value="NON_NECESSAIRE">Mise à jour non nécessaire</option>
                </select>
                <textarea
                  data-testid="closure-risques-detail"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold h-16 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                  placeholder="Quel risque a été ajouté ou modifié, ou pourquoi aucune mise à jour n'est nécessaire"
                  value={closureRisquesDetail}
                  onChange={(e) => { setClosureRisquesDetail(e.target.value); if (closureError) setClosureError(""); }}
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Système de management (ISO 9001:2026 §10.2.1 f / ISO 14001:2026 §10.2 e) — décision et justification, {closureSystemeDetail.trim().length}/15 caractères min.
                </label>
                <select
                  data-testid="closure-systeme"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold text-slate-800"
                  value={closureSysteme}
                  onChange={(e) => { setClosureSysteme(e.target.value as any); if (closureError) setClosureError(""); }}
                >
                  <option value="">— Choisir —</option>
                  <option value="MODIFIE">Système modifié (procédure, document, processus)</option>
                  <option value="NON_NECESSAIRE">Modification non nécessaire</option>
                </select>
                <textarea
                  data-testid="closure-systeme-detail"
                  className="w-full bg-slate-50 border border-slate-200 rounded-2xl px-4 py-3 text-xs font-semibold h-16 text-slate-800 focus:ring-1 focus:ring-emerald-500"
                  placeholder="Quel document ou processus a changé, ou pourquoi aucune modification n'est nécessaire"
                  value={closureSystemeDetail}
                  onChange={(e) => { setClosureSystemeDetail(e.target.value); if (closureError) setClosureError(""); }}
                />
              </div>
              </>
              )}

              {closureError && (
                <p className="text-[9px] font-extrabold text-rose-650 ml-1 uppercase">
                  ❌ {closureError}
                </p>
              )}

              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 text-[10px] text-slate-500 space-y-1">
                <span className="font-extrabold text-slate-700 block uppercase tracking-wide">🔍 Signature numérique de l'action</span>
                En validant, l'action sera enregistrée comme réalisée le <span className="font-bold text-slate-800 font-mono">{closureRealiseeLe || "…"}</span> (saisie du {todayStr}) au nom de l'agent <span className="font-bold text-slate-800">{userName}</span>.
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
                  Confirmer la Clôture ✅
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
                    Création manuelle hors anomalies/incident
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
                  Site Excellence concerné
                </label>
                <select
                  value={isUserAdmin ? newSite : (user?.site || "")}
                  onChange={(e) => setNewSite(e.target.value as Site)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-700 disabled:opacity-75 disabled:bg-slate-100"
                  disabled={!isUserAdmin}
                >
                  {!isUserAdmin ? (
                    <option value={user?.site || ""}>{user?.site || ""}</option>
                  ) : (
                    <>
                      <option value="" disabled>— Choisir le site —</option>
                      {SITES.map((s) => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </>
                  )}
                </select>
              </div>

              {/* Description */}
              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Description de l'action corrective / préventive prescrite
                </label>
                <textarea
                  required
                  placeholder="ex: Installer des grilles de protection latérales sur la section perforatrice..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-semibold h-20 text-slate-850 placeholder:text-slate-350 focus:ring-1 focus:ring-emerald-500"
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                />
              </div>

              {/* Responsable & Echéance Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Responsable désigné
                  </label>
                  <div key={isUserAdmin ? String(newSite) : String(user?.site || "")}>
                    <ResponsableSelect
                      workers={db.getTravailleurs().filter((w) => w.site === (isUserAdmin ? newSite : user?.site) && w.actif !== false)}
                      value={newResp}
                      onChange={setNewResp}
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Date d'échéance (Délai de résolution)
                  </label>
                  <input
                    type="date"
                    required
                    min={todayStr}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800"
                    value={newDelai}
                    onChange={(e) => setNewDelai(e.target.value)}
                  />
                </div>
              </div>

              {/* Niveau dans la hiérarchie des mesures (ISO 45001 §8.1.2) - Optionnel */}
              <div className="space-y-2 bg-indigo-50/40 border border-indigo-100 p-3.5 rounded-2xl">
                <label className="block text-[8px] font-black text-indigo-800 uppercase ml-1 flex items-center gap-1.5">
                  <Layers className="w-3.5 h-3.5 text-indigo-600" />
                  Niveau dans la hiérarchie des mesures (ISO 45001 §8.1.2) — Optionnel
                </label>
                <select
                  value={newTypeMesure}
                  onChange={(e) => setNewTypeMesure(e.target.value as TypeMesurePrevention | "")}
                  className="w-full bg-white border border-indigo-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">— non renseigné —</option>
                  {NIVEAUX_HIERARCHIE.map((n) => (
                    <option key={n.value} value={n.value}>{n.label}</option>
                  ))}
                </select>

                {(newTypeMesure === "ORGANISATIONNELLE" || newTypeMesure === "EPI") && (
                  <div className="pt-1 space-y-1">
                    <label className="block text-[8px] font-black text-amber-800 uppercase ml-1">
                      Pourquoi une mesure de niveau supérieur n'est-elle pas réalisable ? * (≥ 15 caractères)
                    </label>
                    <textarea
                      required
                      rows={2}
                      value={newJustificationHierarchie}
                      onChange={(e) => setNewJustificationHierarchie(e.target.value)}
                      placeholder="Justifiez pourquoi l'élimination, substitution ou protection collective ne sont pas techniquement réalisables..."
                      className="w-full bg-white border border-amber-300 rounded-xl p-2.5 text-xs font-semibold text-slate-900 focus:outline-none focus:border-amber-500"
                    />
                  </div>
                )}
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
                  Ajouter au Registre 🛠️
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Modal 3: Set Hierarchy Level 8.1.2 on Existing CAPA */}
      {showHierarchieModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[2.5rem] border border-slate-100 max-w-lg w-full overflow-hidden shadow-2xl p-6 space-y-6"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-indigo-50 text-indigo-600 rounded-xl">
                  <Layers className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-850 uppercase tracking-tight">
                    Niveau Hiérarchique des Mesures
                  </h3>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    Exigence ISO 45001 §8.1.2
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowHierarchieModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            <form onSubmit={handleSaveHierarchie} className="space-y-4">
              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Niveau dans la hiérarchie des mesures (ISO 45001 §8.1.2) *
                </label>
                <select
                  required
                  value={selectedTypeMesure}
                  onChange={(e) => {
                    setSelectedTypeMesure(e.target.value as TypeMesurePrevention | "");
                    if (hierarchieError) setHierarchieError("");
                  }}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-3 text-xs font-bold text-slate-800 focus:ring-1 focus:ring-indigo-500"
                >
                  <option value="">— Sélectionner un niveau —</option>
                  {NIVEAUX_HIERARCHIE.map((n) => (
                    <option key={n.value} value={n.value}>{n.label}</option>
                  ))}
                </select>
              </div>

              {(selectedTypeMesure === "ORGANISATIONNELLE" || selectedTypeMesure === "EPI") && (
                <div className="space-y-1 bg-amber-50/50 border border-amber-200 p-3.5 rounded-2xl">
                  <div className="flex items-center justify-between ml-1">
                    <label className="block text-[8px] font-black text-amber-900 uppercase">
                      Pourquoi une mesure de niveau supérieur n'est-elle pas réalisable ? *
                    </label>
                    <span className={`text-[8px] font-bold ${selectedJustification.trim().length >= 15 ? "text-emerald-600" : "text-slate-400"}`}>
                      {selectedJustification.trim().length}/15 car. min.
                    </span>
                  </div>
                  <textarea
                    required
                    rows={3}
                    placeholder="Justifiez l'impossibilité technique ou opérationnelle d'éliminer, substituer ou protéger collectivement avant d'appliquer ce niveau..."
                    className="w-full bg-white border border-amber-300 rounded-xl p-3 text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-amber-500"
                    value={selectedJustification}
                    onChange={(e) => {
                      setSelectedJustification(e.target.value);
                      if (hierarchieError) setHierarchieError("");
                    }}
                  />
                </div>
              )}

              {hierarchieError && (
                <p className="text-[9px] font-extrabold text-rose-650 ml-1 uppercase">
                  ❌ {hierarchieError}
                </p>
              )}

              <div className="flex items-center justify-end gap-2.5 pt-3">
                <button
                  type="button"
                  onClick={() => setShowHierarchieModal(false)}
                  className="px-5 py-3 rounded-xl border border-slate-200 text-xs font-black text-slate-500 hover:bg-slate-50 uppercase tracking-wider"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-3 rounded-xl bg-indigo-600 text-white text-xs font-black hover:bg-indigo-500 hover:shadow-lg transition-all uppercase tracking-wider"
                >
                  Enregistrer le Niveau 8.1.2 🛡️
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* Modal 4: Coordination Creation Modal */}
      {showCoordinationModal && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 flex items-center justify-center p-4 overflow-y-auto">
          <motion.div
            initial={{ scale: 0.95, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-[2.5rem] border border-slate-100 max-w-lg w-full overflow-hidden shadow-2xl p-6 space-y-5 my-8"
          >
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-sky-50 text-sky-600 rounded-xl">
                  <Users className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-850 uppercase tracking-tight">
                    Consigner une Coordination de Site
                  </h3>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">
                    ISO 45001 §8.1.1 in fine • Multi-employeurs & donneur d'ordre
                  </p>
                </div>
              </div>
              <button
                onClick={() => setShowCoordinationModal(false)}
                className="text-slate-400 hover:text-slate-600 cursor-pointer"
              >
                <XCircle className="w-6 h-6" />
              </button>
            </div>

            {coordError && (
              <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-rose-700 text-xs font-bold flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>{coordError}</span>
              </div>
            )}

            <form onSubmit={handleSaveCoordination} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Date de la coordination *
                  </label>
                  <input
                    type="date"
                    required
                    max={todayStr}
                    value={coordDate}
                    onChange={(e) => setCoordDate(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                  />
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Site minier concerné *
                  </label>
                  <select
                    value={isUserAdmin ? coordSite : (user?.site || "")}
                    onChange={(e) => setCoordSite(e.target.value as Site)}
                    disabled={!isUserAdmin}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 disabled:opacity-75 disabled:bg-slate-100"
                  >
                    {isUserAdmin && <option value="" disabled>— Choisir le site —</option>}
                    {(isUserAdmin ? SITES : [(user?.site as Site)]).map((s) => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Partie intervenante *
                  </label>
                  <select
                    value={coordPartie}
                    onChange={(e) => setCoordPartie(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                  >
                    <option value="DONNEUR_ORDRE">DONNEUR_ORDRE — Exploitant minier principal</option>
                    <option value="AUTRE_ENTREPRISE">AUTRE_ENTREPRISE — Entreprise extérieure / Co-traitant</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                    Objet de la coordination *
                  </label>
                  <select
                    value={coordObjet}
                    onChange={(e) => setCoordObjet(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800"
                  >
                    <option value="PLAN_PREVENTION">Plan de prévention partagé</option>
                    <option value="REUNION_COORDINATION">Réunion de coordination sécurité</option>
                    <option value="PLAN_URGENCE_SITE">Plan d'urgence commun de site</option>
                    <option value="PERMIS_INTERVENTION">Permis d'intervention conjoint</option>
                    <option value="AUTRE">Autre protocole de coordination</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Interlocuteur (Nom, fonction & entité) *
                </label>
                <input
                  type="text"
                  required
                  placeholder="ex: M. El Amrani (Ingénieur Sécurité Managem / Exploitant)"
                  value={coordInterlocuteur}
                  onChange={(e) => setCoordInterlocuteur(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-bold text-slate-800 placeholder:text-slate-350"
                />
              </div>

              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Observations, engagements mutuels & consignes partagées (≥ 15 car.) *
                </label>
                <textarea
                  required
                  rows={3}
                  placeholder="ex: Validation conjointe des accès en galerie -200m et calage des horaires de tir pour éviter toute co-activité dangereuse..."
                  value={coordObservations}
                  onChange={(e) => setCoordObservations(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-xs font-semibold text-slate-800 leading-relaxed placeholder:text-slate-350"
                />
                <span className="text-[9px] text-slate-400 font-bold block text-right">{coordObservations.trim().length}/15 car. min</span>
              </div>

              <div className="space-y-1">
                <label className="block text-[8px] font-black text-slate-500 uppercase ml-1">
                  Rattacher une action CAPA existante (Optionnel)
                </label>
                <select
                  value={coordPlanActionId}
                  onChange={(e) => setCoordPlanActionId(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl px-4 py-2.5 text-xs font-medium text-slate-800"
                >
                  <option value="">-- Aucune action CAPA rattachée --</option>
                  {actions
                    .filter(a => a.site === coordSite || coordSite === 'TOUS')
                    .map(a => (
                      <option key={a.id} value={a.id}>
                        #{a.id.slice(-6)} • {(a.description || "").slice(0, 60)} ({a.statut})
                      </option>
                    ))}
                </select>
              </div>

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setShowCoordinationModal(false)}
                  className="px-5 py-2.5 rounded-xl border border-slate-200 text-slate-600 font-black text-xs uppercase hover:bg-slate-100 transition-all cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs uppercase tracking-wider shadow-md transition-all cursor-pointer"
                >
                  Enregistrer la coordination
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTargetCoord && (
        <DemandeSuppressionModal
          isOpen={!!deleteTargetCoord}
          onClose={() => setDeleteTargetCoord(null)}
          collection="coordinations_site"
          recordId={deleteTargetCoord.id}
          libelle={`Coordination du ${deleteTargetCoord.date} — ${deleteTargetCoord.interlocuteur}`}
          site={deleteTargetCoord.site}
          currentUser={user}
          onDirectDelete={async () => {
            const ok = await db.deleteCoordinationSite(deleteTargetCoord.id);
            if (ok) {
              setNotification({
                show: true,
                message: "Coordination supprimée définitivement.",
                type: "success"
              });
              refresh();
            }
            return ok;
          }}
          onSuccess={(msg) => {
            setNotification({
              show: true,
              message: msg,
              type: "success"
            });
            refresh();
          }}
        />
      )}
    </div>
  );
}

