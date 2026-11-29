import { TYPE_ENGIN_LABELS } from "../constants/engins";
import React, { useState, useEffect } from "react";
import { libelleFonction } from "../constants/fonctions";
import {
  Shield, CheckCircle, User, MapPin, Clock, Edit2, Users, Settings, Plus, Sparkles,
  FileText, Trash2, FileDown, ClipboardCheck, Activity, ShieldCheck, BrainCircuit,
  History, Lock, ShieldAlert, MessageSquare, Cpu, Trophy, Send, Eye, Megaphone, Monitor,
  X
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  Site, StatsHeures, UserProfile, LockedMonth, SiteConfig, ChecklistItemConfig, TypeEngin,
  MessageOfficiel, MessageReponse, CommunicationExterne, SeuilEnv, SeuilParametre,
  SeuilNature, EquipementCritiqueEtalonnage, ParametreEditLog
} from "../types";
import { db, SecurityThreat, BannedUser } from "../lib/db";
import { sanitizeInput, detectThreat } from "../lib/security";
import { db as firestore } from "../lib/firebase";
import { onSnapshot, collection } from "firebase/firestore";
import { DemandeSuppressionModal } from "./DemandeSuppressionModal";
import { EnvSatisfactionPanel } from "./EnvSatisfactionPanel";
import { AttachementsPanel } from "./AttachementsPanel";
import { BiensClientPanel } from "./BiensClientPanel";
import { ContratsClientPanel } from "./ContratsClientPanel";
import { EnlevementsDechetsPanel } from "./EnlevementsDechetsPanel";
import { ProgrammeAuditPanel } from "./ProgrammeAuditPanel";
import { CATEGORIES_COMM_CLIENT } from "../constants/qualite9001";
import { UNITE_MESURE_ENV, uniteSeuilCompatible } from "../constants/contexteEnvironnemental";
import { LAWS_DATA, CATEGORIES_LOIS_ENV } from "../constants/laws";
import { isSuperUser, seesAllSites, canWriteData, lockedSiteOf, roleLabel, SITE_LIST } from "../lib/permissions";
import { generateMonthlyHSEReport } from "../lib/pdf";
import bannerExcellence from "../assets/images/Banner excellence.jpg";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

// Dates locales (jamais UTC)
const monthBounds = (offset: number) => {
  const now = new Date();
  return { start: new Date(now.getFullYear(), now.getMonth() + offset, 1), end: new Date(now.getFullYear(), now.getMonth() + offset + 1, 1) };
};
const monthLabel = (offset: number): string => {
  const { start } = monthBounds(offset);
  return start.toLocaleDateString("fr-FR", { month: "long", year: "numeric" });
};
const inLeaderboardPeriod = (filter: string, date: Date): boolean => {
  if (filter === "TOUS") return true;
  const { start, end } = monthBounds(filter === "CE_MOIS" ? 0 : -1);
  return date >= start && date < end;
};
const IA_SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
const localDateStr = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

// Différences champ par champ pour le journal des paramètres
const diffFields = (
  prev: Record<string, any> | undefined,
  next: Record<string, any>,
  labels: Record<string, string>
): { field: string; oldVal: string | number; newVal: string | number }[] => {
  const out: { field: string; oldVal: string | number; newVal: string | number }[] = [];
  for (const k of Object.keys(labels)) {
    const o = prev?.[k] ?? "";
    const n = next?.[k] ?? "";
    if (String(o) !== String(n)) out.push({ field: labels[k], oldVal: typeof o === "boolean" ? (o ? "Oui" : "Non") : o, newVal: typeof n === "boolean" ? (n ? "Oui" : "Non") : n });
  }
  return out;
};
const SEUIL_LABELS: Record<string, string> = {
  site: "Site", parametre: "Paramètre", nomParametre: "Désignation", seuilMax: "Seuil max", seuilMin: "Seuil min",
  unite: "Unité", nature: "Nature", referenceLegale: "Référence (source)", actif: "Actif", valide: "Validé", dateValidation: "Date de validation",
};
const EQUIP_LABELS: Record<string, string> = {
  nom: "Désignation", type: "Type", site: "Site", dateDernierEtalonnage: "Dernier étalonnage", dateProchainEtalonnage: "Prochaine échéance",
  certificatUrl: "Certificat (lien)", conforme: "Certificat conforme", usageEnvironnemental: "Usage environnemental",
};
export function SettingsModule({
  user,
  setUser,
  onSuccess,
  messagesOfficiels = [],
  messagesReponses = [],
  initialTab,
}: {
  user: UserProfile;
  setUser: (u: UserProfile) => void;
  onSuccess?: (m: string) => void;
  messagesOfficiels?: MessageOfficiel[];
  messagesReponses?: MessageReponse[];
  /** Onglet ouvert à l'arrivée (lien d'une preuve depuis la salle d'audit) */
  initialTab?: "HEURES" | "CHANTIERS" | "MESSAGERIE";
}) {

  const [accounts, setAccounts] = useState<any[]>([]);
  const [accountsLoading, setAccountsLoading] = useState(true);

  const [activeTab, setActiveTab] = useState<"PROFIL" | "ACCES" | "HEURES" | "CHANTIERS" | "MESSAGERIE" | "CYBER" | "IA_ANALYSE">(initialTab || "PROFIL");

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

  const isSuperAdmin = isSuperUser(user);
  // Périmètre (tous chantiers) : Superadmin + Direction ; écriture : tous sauf Direction (lecture seule)
  const isUserAdmin = seesAllSites(user);
  const canWrite = canWriteData(user);
  const lockedSite = lockedSiteOf(user);
  // Compte limité à un chantier mais sans chantier valide affecté : aucune donnée ni écriture
  const noScope = !isUserAdmin && !lockedSite;
  const visibleSites: Site[] = lockedSite ? [lockedSite] : (isUserAdmin ? SITES : []);
  // Un enregistrement « TOUS » (groupe) n'est modifiable que par le Superadmin ; les autres rôles restent sur leur chantier
  const canEditSettingFor = (site: string) => canWrite && !noScope && (site === "TOUS" ? isSuperAdmin : !lockedSite || site === lockedSite);
  const [deleteTargetItem, setDeleteTargetItem] = useState<{ id: string; libelle: string; site: Site; collection: string; directDelete: () => Promise<boolean | void> } | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [confirmAction, setConfirmAction] = useState<{ title: string; message: string; confirmLabel: string; onConfirm: () => void | Promise<void> } | null>(null);
  const [paramLogs, setParamLogs] = useState<ParametreEditLog[]>(() => db.getParametreEditLogs());
  const [journalOpen, setJournalOpen] = useState<Record<string, boolean>>({});
  const logParam = (
    refType: ParametreEditLog["refType"], refId: string, site: string, libelle: string,
    changes: { field: string; oldVal: string | number; newVal: string | number }[]
  ) => {
    if (changes.length === 0) return;
    Promise.resolve(db.addParametreEditLog({ refType, refId, site, libelle, changes })).catch((e) => console.warn("[Paramètres] journal non écrit", e));
    setTimeout(() => setParamLogs(db.getParametreEditLogs()), 0);
  };
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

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
    const target = banEmail.trim().toLowerCase();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(target)) {
      showToast("Adresse e-mail invalide.");
      return;
    }
    if (target === "yahyaouzrirou@gmail.com" || target === (((user as any).email as string) || "").toLowerCase()) {
      showToast("Impossible de bannir votre propre compte ou le compte super-admin.");
      return;
    }
    try {
      await db.rawBanEmail(banEmail.trim().toLowerCase(), banReason.trim(), (user as any).email || user.name, true);
      setBanEmail("");
      setBanReason("");
      showToast(`L'utilisateur ${banEmail} a été banni avec succès.`);
    } catch (e: any) {
      console.warn("[Paramètres] bannissement refusé", e);
      showToast("Échec du bannissement : action refusée ou erreur réseau.");
    }
  };

  const handleUnbanUser = async (email: string) => {
    setConfirmAction({
      title: "Réhabiliter l'utilisateur",
      message: `Voulez-vous réhabiliter (débannir) ${email} ?`,
      confirmLabel: "Réhabiliter",
      onConfirm: async () => {
        try {
          await db.rawUnbanEmail(email);
          showToast(`L'utilisateur ${email} a été réhabilité.`);
        } catch (e: any) {
          showToast(`Erreur lors du débannissement: ${e.message}`);
        }
      },
    });
  };

  const [msgTitre, setMsgTitre] = useState("");
  const [msgContenu, setMsgContenu] = useState("");
  const [msgImportance, setMsgImportance] = useState<"INFO" | "URGENT" | "CRITIQUE">("INFO");
  const [msgNorme, setMsgNorme] = useState<'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE'>('SECURITE');
  const [msgResultats, setMsgResultats] = useState(false); // ISO 14001 §9.1.1 : résultats de performance environnementale
  const [msgDestinataires, setMsgDestinataires] = useState<"TOUS" | Site>("TOUS");
  const [isSendingMsg, setIsSendingMsg] = useState(false);
  const [composerBanner, setComposerBanner] = useState("");

  // Communications Externes (ISO 14001 §7.4)
  const [commSubTab, setCommSubTab] = useState<'INTERNE' | 'EXTERNE'>('INTERNE');
  const [commSite, setCommSite] = useState<Site | ''>(lockedSite || '');
  const [commDate, setCommDate] = useState(() => localDateStr());
  const [commNorme, setCommNorme] = useState<'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE'>('ENVIRONNEMENT');
  const [commDestinataire, setCommDestinataire] = useState<'DONNEUR_ORDRE' | 'AUTORITE' | 'AUTRE'>('DONNEUR_ORDRE');
  const [commObjet, setCommObjet] = useState('');
  const [commResume, setCommResume] = useState('');
  const [commDecisionConsignee, setCommDecisionConsignee] = useState(false);
  const [commSens, setCommSens] = useState<'ENVOYEE' | 'RECUE'>('ENVOYEE');
  const [commCategorieClient, setCommCategorieClient] = useState<'' | NonNullable<CommunicationExterne['categorieClient']>>('');
  const [commObligationId, setCommObligationId] = useState('');
  const commEnv = commNorme === 'ENVIRONNEMENT' || commNorme === 'MULTIPLE';
  const categorieClientRequise = (commNorme === 'QUALITE' || commNorme === 'MULTIPLE') && commDestinataire === 'DONNEUR_ORDRE';
  const [commReponseDate, setCommReponseDate] = useState('');
  const [commReponseResume, setCommReponseResume] = useState('');
  const [reponseEditId, setReponseEditId] = useState<string | null>(null);
  const [reponseEditDate, setReponseEditDate] = useState(() => localDateStr());
  const [reponseEditResume, setReponseEditResume] = useState('');
  const [isSavingComm, setIsSavingComm] = useState(false);
  const [commList, setCommList] = useState<CommunicationExterne[]>(() => db.getCommunicationsExternes());

  // Seuils Environnementaux (ISO 14001 Clauses 9.1 & 9.1.2)
  const [seuilsEnvList, setSeuilsEnvList] = useState<SeuilEnv[]>(() => db.getSeuilsEnv());
  const [showSeuilModal, setShowSeuilModal] = useState(false);
  const [editingSeuilId, setEditingSeuilId] = useState<string | null>(null);
  const [seuilFormError, setSeuilFormError] = useState<string | null>(null);
  const [seuilFormData, setSeuilFormData] = useState<{
    site: Site | 'TOUS';
    parametre: SeuilParametre | '';
    nomParametre: string;
    seuilMax: string;
    seuilMin: string;
    unite: string;
    nature: SeuilNature;
    referenceLegale: string;
    actif: boolean;
    valide: boolean;
    dateValidation?: string;
  }>({
    site: 'TOUS',
    parametre: '',
    nomParametre: '',
    seuilMax: '',
    seuilMin: '',
    unite: '',
    nature: 'INTERNE',
    referenceLegale: '',
    actif: true,
    valide: false,
    dateValidation: undefined
  });

  const refreshSeuils = () => {
    setSeuilsEnvList(db.getSeuilsEnv());
  };

  const handleSaveSeuilEnv = async (e: React.FormEvent) => {
    e.preventDefault();
    setSeuilFormError(null);
    if (!canEditSettingFor(seuilFormData.site)) {
      setSeuilFormError("Ce seuil n'est pas modifiable avec votre rôle (site non autorisé ou seuil de groupe).");
      return;
    }
    if (!seuilFormData.parametre) {
      setSeuilFormError("Le paramètre est obligatoire : choisissez-le dans la liste.");
      return;
    }
    if (!seuilFormData.nomParametre.trim()) {
      setSeuilFormError("Le nom du paramètre est obligatoire.");
      return;
    }
    const maxStr = String(seuilFormData.seuilMax).trim();
    const maxNum = Number(maxStr);
    if (maxStr === "" || !Number.isFinite(maxNum)) {
      setSeuilFormError("La valeur du seuil max est obligatoire (aucune valeur par défaut n'est appliquée).");
      return;
    }
    if (!uniteSeuilCompatible(seuilFormData.parametre, seuilFormData.unite)) {
      setSeuilFormError(`L'unité doit être celle du relevé (${UNITE_MESURE_ENV[seuilFormData.parametre as SeuilParametre]}). Rechoisissez le paramètre.`);
      return;
    }
    if (seuilFormData.valide && (!seuilFormData.referenceLegale || seuilFormData.referenceLegale.trim().length < 5)) {
      setSeuilFormError("La référence (source) est obligatoire (minimum 5 caractères) pour un seuil validé avec le donneur d'ordre ou le site.");
      return;
    }
    const todayStr = localDateStr();
    const dateValidation = seuilFormData.valide ? (seuilFormData.dateValidation || todayStr) : undefined;
    const previous = editingSeuilId ? seuilsEnvList.find(x => x.id === editingSeuilId) : undefined;
    try {
      const base = {
        site: seuilFormData.site,
        parametre: seuilFormData.parametre,
        nomParametre: seuilFormData.nomParametre.trim(),
        seuilMax: maxNum,
        seuilMin: undefined, // aucun paramètre relevé n'a de seuil minimum
        unite: seuilFormData.unite.trim(),
        nature: seuilFormData.nature,
        referenceLegale: seuilFormData.referenceLegale.trim() || undefined,
        actif: seuilFormData.actif,
        valide: seuilFormData.valide,
        dateValidation,
      };
      if (editingSeuilId) {
        const updated: SeuilEnv = { ...(previous || {}), id: editingSeuilId, ...base, synced: false } as SeuilEnv;
        await db.updateSeuilEnv(updated);
        logParam("SEUIL", editingSeuilId, base.site, `Seuil ${base.nomParametre}`, diffFields(previous, base, SEUIL_LABELS));
      } else {
        const item: SeuilEnv = {
          id: crypto.randomUUID(),
          ...base,
          createdAt: new Date().toISOString(),
          synced: false
        };
        await db.addSeuilEnv(item);
        logParam("SEUIL", item.id, base.site, `Seuil ${base.nomParametre}`, [{ field: "Création", oldVal: "", newVal: `${base.nomParametre} (${base.seuilMax} ${base.unite})` }]);
      }
      refreshSeuils();
      setShowSeuilModal(false);
      setEditingSeuilId(null);
      setSeuilFormError(null);
    } catch (err: any) {
      setSeuilFormError("Erreur lors de l'enregistrement du seuil : " + err.message);
    }
  };

  // Toute modification d'une valeur d'un seuil déjà validé retire la validation : elle doit être reconfirmée avec la source
  const numericSeuilChange = (patch: Partial<typeof seuilFormData>) => {
    setSeuilFormData(f => {
      const prev = editingSeuilId ? seuilsEnvList.find(x => x.id === editingSeuilId) : undefined;
      const reset = prev?.valide ? { valide: false, dateValidation: undefined } : {};
      return { ...f, ...patch, ...reset };
    });
  };

  // Équipements Critiques & Étalonnage (ISO 45001 §9.1.1, ISO 14001 §9.1)
  const [equipementsList, setEquipementsList] = useState<EquipementCritiqueEtalonnage[]>(() => db.getEquipementsEtalonnage());
  const [showEquipementModal, setShowEquipementModal] = useState(false);
  const [editingEquipementId, setEditingEquipementId] = useState<string | null>(null);
  const [equipementFormError, setEquipementFormError] = useState<string | null>(null);
  const [equipementFormData, setEquipementFormData] = useState<{
    nom: string;
    type: EquipementCritiqueEtalonnage['type'];
    site: Site | 'TOUS';
    dateDernierEtalonnage: string;
    dateProchainEtalonnage: string;
    certificatUrl: string;
    conforme: boolean;
    usageEnvironnemental: boolean;
  }>({
    nom: '',
    type: 'DETECTEUR_4GAZ',
    site: 'TOUS',
    dateDernierEtalonnage: '',
    dateProchainEtalonnage: '',
    certificatUrl: '',
    conforme: false,
    usageEnvironnemental: false
  });

  const refreshEquipements = () => {
    setEquipementsList(db.getEquipementsEtalonnage());
  };

  const handleSaveEquipement = async (e: React.FormEvent) => {
    e.preventDefault();
    setEquipementFormError(null);
    if (!canEditSettingFor(equipementFormData.site)) {
      setEquipementFormError("Cet équipement n'est pas modifiable avec votre rôle (site non autorisé ou équipement de groupe).");
      return;
    }
    if (!equipementFormData.nom.trim()) {
      setEquipementFormError("Le nom de l'équipement est obligatoire.");
      return;
    }
    if (!equipementFormData.dateDernierEtalonnage) {
      setEquipementFormError("La date du dernier étalonnage est obligatoire.");
      return;
    }
    if (!equipementFormData.dateProchainEtalonnage) {
      setEquipementFormError("La date du prochain étalonnage est obligatoire.");
      return;
    }
    if (equipementFormData.dateDernierEtalonnage > localDateStr()) {
      setEquipementFormError("La date du dernier étalonnage ne peut pas être dans le futur.");
      return;
    }
    if (equipementFormData.dateProchainEtalonnage < equipementFormData.dateDernierEtalonnage) {
      setEquipementFormError("La prochaine échéance doit être postérieure au dernier étalonnage.");
      return;
    }
    try {
      const previousEq = editingEquipementId ? equipementsList.find(x => x.id === editingEquipementId) : undefined;
      const item: EquipementCritiqueEtalonnage = {
        id: editingEquipementId || crypto.randomUUID(),
        nom: equipementFormData.nom.trim(),
        type: equipementFormData.type,
        site: equipementFormData.site,
        dateDernierEtalonnage: equipementFormData.dateDernierEtalonnage,
        dateProchainEtalonnage: equipementFormData.dateProchainEtalonnage,
        certificatUrl: equipementFormData.certificatUrl.trim() || undefined,
        conforme: equipementFormData.conforme,
        usageEnvironnemental: equipementFormData.usageEnvironnemental
      };
      await db.saveEquipementEtalonnage(item);
      logParam("EQUIPEMENT", item.id, item.site, `Équipement ${item.nom}`,
        previousEq ? diffFields(previousEq, item, EQUIP_LABELS) : [{ field: "Création", oldVal: "", newVal: item.nom }]);
      refreshEquipements();
      setShowEquipementModal(false);
      setEditingEquipementId(null);
      setEquipementFormError(null);
    } catch (err: any) {
      setEquipementFormError("Erreur lors de l'enregistrement de l'équipement : " + err.message);
    }
  };

  const handleDeleteSeuilEnv = (id: string) => {
    const s = seuilsEnvList.find(x => x.id === id);
    if (s && !canEditSettingFor(s.site)) return;
    setDeleteTargetItem({
      id,
      libelle: `Seuil environnemental ${s?.parametre || ''} (${s?.site || 'TOUS'})`,
      site: (s?.site || 'TOUS') as Site,
      collection: 'seuils_env',
      directDelete: async () => {
        const ok = await db.deleteSeuilEnv(id);
        if (ok) {
          refreshSeuils();
          logParam("SEUIL", id, s?.site || "TOUS", `Seuil ${s?.nomParametre || ""}`, [{ field: "Suppression", oldVal: s?.nomParametre || "", newVal: "" }]);
        }
        return ok;
      }
    });
  };

  const handleToggleSeuilActif = async (s: SeuilEnv) => {
    if (!canEditSettingFor(s.site)) return;
    try {
      await db.updateSeuilEnv({ ...s, actif: !s.actif });
      logParam("SEUIL", s.id, s.site, `Seuil ${s.nomParametre}`, [{ field: "Actif", oldVal: s.actif ? "Oui" : "Non", newVal: s.actif ? "Non" : "Oui" }]);
      refreshSeuils();
    } catch (err: any) {
      showToast("Erreur mise à jour : " + err.message);
    }
  };

  const handleSaveCommExterne = async (e: React.FormEvent) => {
    e.preventDefault();
    const objetClean = sanitizeInput(commObjet).trim();
    const resumeClean = sanitizeInput(commResume).trim();
    if (!commSite || !canEditSettingFor(commSite)) {
      showToast("Choisissez un site autorisé pour cette communication.");
      return;
    }
    if (!commDate || commDate > localDateStr()) {
      showToast("La date de la communication est obligatoire et ne peut pas être dans le futur.");
      return;
    }
    if (!objetClean || !resumeClean) {
      showToast("L'objet et le résumé sont obligatoires.");
      return;
    }
    if (!(user.name || "").trim()) {
      showToast("Utilisateur non identifié : reconnectez-vous pour consigner la communication.");
      return;
    }
    if (categorieClientRequise && !commCategorieClient) {
      showToast("Pour un échange qualité avec le donneur d'ordre, choisissez sa catégorie (ISO 9001 §8.2.1 a à e).");
      return;
    }
    const repResumeClean = sanitizeInput(commReponseResume).trim();
    const reponseSaisie = commSens === 'RECUE' && (commReponseDate || repResumeClean);
    if (reponseSaisie) {
      if (!commReponseDate || commReponseDate > localDateStr() || commReponseDate < commDate) {
        showToast("La date de réponse est obligatoire, ne peut pas être dans le futur ni précéder la communication reçue.");
        return;
      }
      if (repResumeClean.length < 15) {
        showToast("Le résumé de la réponse doit contenir au moins 15 caractères.");
        return;
      }
    }
    setIsSavingComm(true);
    try {
      const item: CommunicationExterne = {
        id: crypto.randomUUID(),
        site: commSite,
        date: commDate,
        norme: commNorme,
        destinataire: commDestinataire,
        objet: objetClean,
        resume: resumeClean,
        decisionConsignee: commDecisionConsignee,
        sens: commSens,
        ...(reponseSaisie ? { reponseDate: commReponseDate, reponseResume: repResumeClean } : {}),
        ...(categorieClientRequise && commCategorieClient ? { categorieClient: commCategorieClient } : {}),
        ...(commEnv && commObligationId ? { obligationLieeId: commObligationId } : {}),
        auteur: user.name.trim(),
        synced: false,
        createdAt: new Date().toISOString()
      };
      await db.addCommunicationExterne(item);
      logParam("COMMUNICATION", item.id, item.site, `Communication ${item.objet}`, [{ field: "Création", oldVal: "", newVal: item.objet }]);
      setCommList(db.getCommunicationsExternes());
      setCommObjet('');
      setCommResume('');
      setCommDecisionConsignee(false);
      setCommReponseDate('');
      setCommReponseResume('');
      setCommCategorieClient('');
      setCommObligationId('');
      showToast("Communication externe consignée avec succès !");
    } catch (err: any) {
      console.warn("[Paramètres] communication non enregistrée", err);
      showToast("Échec de l'enregistrement de la communication : réessayez.");
    } finally {
      setIsSavingComm(false);
    }
  };

  const handleSaveReponseComm = async (comm: CommunicationExterne) => {
    if (!canEditSettingFor(comm.site)) {
      showToast("Vous n'avez pas le droit de modifier cette communication.");
      return;
    }
    const resume = sanitizeInput(reponseEditResume).trim();
    if (!reponseEditDate || reponseEditDate > localDateStr() || reponseEditDate < comm.date) {
      showToast("La date de réponse est obligatoire, ne peut pas être dans le futur ni précéder la communication reçue.");
      return;
    }
    if (resume.length < 15) {
      showToast("Le résumé de la réponse doit contenir au moins 15 caractères.");
      return;
    }
    try {
      await db.updateCommunicationExterne(comm.id, { reponseDate: reponseEditDate, reponseResume: resume });
      logParam("COMMUNICATION", comm.id, comm.site, `Communication ${comm.objet}`, [{ field: "Réponse consignée", oldVal: "", newVal: resume }]);
      setCommList(db.getCommunicationsExternes());
      setReponseEditId(null);
      setReponseEditResume('');
      showToast("Réponse consignée (ISO 14001 §7.4.1) !");
    } catch (err: any) {
      console.warn("[Paramètres] réponse non enregistrée", err);
      showToast("Échec de l'enregistrement de la réponse : réessayez.");
    }
  };

  const handleDeleteCommExterne = (id: string) => {
    const c = commList.find(x => x.id === id);
    setDeleteTargetItem({
      id,
      libelle: `Communication externe ${c?.destinataire || ''} — ${c?.objet || ''}`,
      site: (c?.site || 'TOUS') as Site,
      collection: 'communications_externes',
      directDelete: async () => {
        const ok = await db.deleteCommunicationExterne(id);
        if (ok) {
          setCommList(db.getCommunicationsExternes());
          logParam("COMMUNICATION", id, c?.site || "TOUS", `Communication ${c?.objet || ""}`, [{ field: "Suppression", oldVal: c?.objet || "", newVal: "" }]);
        }
        return ok;
      }
    });
  };

  const [activeTracksMsgId, setActiveTracksMsgId] = useState<string | null>(null);
  const [activeRepliesMsgId, setActiveRepliesMsgId] = useState<string | null>(null);

  const renderParamJournal = (types: ParametreEditLog["refType"][], testid: string) => {
    const list = paramLogs.filter((l) => types.includes(l.refType));
    const open = !!journalOpen[testid];
    return (
      <div className="bg-white rounded-[2rem] border border-slate-200/80 shadow-sm" data-testid={testid}>
        <button
          type="button"
          data-testid={`${testid}-toggle`}
          onClick={() => setJournalOpen((o) => ({ ...o, [testid]: !o[testid] }))}
          className="w-full flex items-center justify-between gap-3 px-6 py-4 cursor-pointer"
        >
          <span className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-slate-700">
            <ClipboardCheck className="w-4 h-4 text-slate-400" /> Journal des modifications ({list.length})
          </span>
        </button>
        {open && (
          <div className="px-6 pb-5 space-y-2 max-h-96 overflow-y-auto">
            {list.length === 0 ? (
              <p className="text-xs text-slate-400 italic">Aucune modification enregistrée.</p>
            ) : list.slice(0, 100).map((l) => (
              <div key={l.id} className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-[11px] space-y-1" data-testid={`${testid}-row`}>
                <div className="flex flex-wrap items-center justify-between gap-2 font-bold text-slate-700">
                  <span>{l.site} · {l.libelle}</span>
                  <span className="text-slate-400 font-mono">{new Date(l.modifiedAt).toLocaleString("fr-FR")} · {l.modifiedBy || "auteur non renseigné"}</span>
                </div>
                {(l.changes || []).map((c, i) => (
                  <p key={i} className="text-slate-600">{c.field} : {String(c.oldVal) || "—"} → {String(c.newVal) || "—"}</p>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgTitre.trim() || !msgContenu.trim()) {
      showToast("Veuillez remplir le titre et le contenu du message.");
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
      showToast(`🚨 ACTIVITÉ SUSPECTE BLOQUÉE : Tentative de ${threatType} détectée sur le champ "${threatField}".`);
      return;
    }
    
    if (!(user.name || "").trim() || !user.id) {
      showToast("Utilisateur non identifié : reconnectez-vous pour diffuser un message.");
      return;
    }
    setIsSendingMsg(true);
    setComposerBanner("");
    try {
      await db.sendMessageOfficiel({
        titre: sanitizedTitre.slice(0, 100),
        contenu: sanitizedContenu.slice(0, 1000),
        importance: msgImportance,
        norme: msgNorme,
        ...((msgNorme === 'ENVIRONNEMENT' || msgNorme === 'MULTIPLE') && msgResultats ? { resultatsPerformance: true } : {}),
        auteur: user.name.trim(),
        auteurUid: user.id,
        destinataires: msgDestinataires,
      });

      // Log HSE Audit Event
      await db.logAuditEvent(
        "ENVOI_MESSAGE_OFFICIEL",
        `Diffusion de message [${msgImportance}] - "${sanitizedTitre.slice(0, 30)}..." vers ${msgDestinataires}`
      );

      // On Success
      const destLabel = msgDestinataires === "TOUS" ? "TOUS LES SITES" : msgDestinataires;
      setComposerBanner(`✓ Message envoyé à ${destLabel}`);
      if (onSuccess) onSuccess(`✓ Message envoyé à ${destLabel}`);
      
      // Clear Form Fields
      setMsgTitre("");
      setMsgContenu("");
      setMsgImportance("INFO");
      setMsgDestinataires("TOUS");
      setMsgResultats(false);
      
      // Clear banner after 3000 ms
      setTimeout(() => {
        setComposerBanner("");
      }, 3000);
    } catch (error) {
      console.error("Error sending official message:", error);
      showToast("Erreur lors de la publication du message.");
    } finally {
      setIsSendingMsg(false);
    }
  };

  const handleUpdateAccount = async (uid: string, field: string, value: any) => {
    const target = accounts.find((a: any) => a.uid === uid);
    if (target && (field === "role" || field === "site")) {
      const nextRole = field === "role" ? value : target.role;
      const nextSite = field === "site" ? value : target.site;
      if ((nextRole === "HSE_AGENT" || nextRole === "CHEF_SITE") && !(SITE_LIST as string[]).includes(nextSite)) {
        showToast("Un Responsable HSE / de site doit être affecté à un site précis (pas « TOUS »). Choisissez d'abord le site.");
        return;
      }
    }
    if (!isSuperAdmin) {
      showToast("Action réservée au Superadmin.");
      return;
    }
    // Garde-fous : un Superadmin ne se rétrograde / désactive pas lui-même, et le dernier Superadmin actif reste en place
    if (target && target.role === "SUPER_ADMIN" && ((field === "role" && value !== "SUPER_ADMIN") || (field === "active" && value === false))) {
      const autresSuperActifs = accounts.filter((a: any) => a.uid !== uid && a.role === "SUPER_ADMIN" && a.active !== false).length;
      if (target.uid === user?.id || autresSuperActifs === 0) {
        showToast("Impossible : ce compte est le dernier Superadmin actif ou votre propre compte.");
        return;
      }
    }
    let success = false;
    try {
      if (field === "active") {
        success = await db.updateAccount(uid, "active", value);
        if (success) {
          // Enregistrer la désactivation ou l'activation manuelle pour distinguer de l'attente initiale
          await db.updateAccount(uid, "deactivatedManually", !value);
        }
      } else {
        success = await db.updateAccount(uid, field, value);
      }
    } catch (e) {
      console.warn("[Paramètres] mise à jour du compte refusée", e);
      success = false;
    }

    if (success) {
      db.logAuditEvent(`MODIFICATION_COMPTE_${field.toUpperCase()}`, `${uid}: ${value}`);
      if (onSuccess) onSuccess("Compte mis à jour !");
    } else {
      showToast("Erreur lors de la mise à jour");
    }
  };

  const handleApproveUser = async (uid: string, name: string, site: string) => {
    if (!isSuperAdmin) {
      showToast("Action réservée au Superadmin.");
      return;
    }
    const target = accounts.find((a: any) => a.uid === uid);
    if (target && (target.role === "HSE_AGENT" || target.role === "CHEF_SITE" || !target.role) && !(SITE_LIST as string[]).includes(target.site)) {
      showToast("Affectez d'abord un site précis à ce compte (SMI, Oumejrane, Koudia, Ouansimi ou Bou-Azzer) avant de l'approuver.");
      return;
    }
    try {
      await db.approveUser(uid);
      if (onSuccess) onSuccess(`Compte approuvé — ${name} a été activé sur ${site}`);
      db.logAuditEvent("APPROBATION_COMPTE", `${name} (${uid}) activé pour site ${site}`);
    } catch (e: any) {
      console.error("Error approving user:", e);
      showToast("Erreur lors de l'approbation du compte");
    }
  };

  const handleRejectUser = async (uid: string, name: string) => {
    setConfirmAction({
      title: "Refuser le compte",
      message: `Êtes-vous sûr de vouloir refuser et supprimer le compte de ${name} ?`,
      confirmLabel: "Refuser et supprimer",
      onConfirm: async () => {
        try {
          await db.rejectUser(uid);
          if (onSuccess) onSuccess(`Compte refusé — Le compte de ${name} a été supprimé.`);
          db.logAuditEvent("REFUS_COMPTE", `Compte de ${name} (${uid}) a été supprimé.`);
        } catch (e: any) {
          console.error("Error rejecting user:", e);
          showToast("Erreur lors du refus du compte");
        }
      },
    });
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
    localDateStr().slice(0, 7),
  );
  const [siteHours, setSiteHours] = useState<Record<Site, string>>({
    SMI: "",
    OUMEJRANE: "",
    KOUDIA: "",
    OUANSIMI: "",
    "BOU-AZZER": "",
  });

  // Site Config variables
  const [configSite, setConfigSite] = useState<Site>(lockedSiteOf(user) || "SMI");
  const [currentConfig, setCurrentConfig] = useState<SiteConfig>(
    db.getSiteConfig("SMI"),
  );

  // Sync current config when selected site changes
  useEffect(() => {
    setCurrentConfig(db.getSiteConfig(configSite));
  }, [configSite]);

  // States to add new items
  const [newSector, setNewSector] = useState("");
  const [newClientNom, setNewClientNom] = useState("");
  const [newEnginId, setNewEnginId] = useState("");
  const [newEnginType, setNewEnginType] = useState<TypeEngin | "">("");
  const [activeChecklistNorme, setActiveChecklistNorme] = useState<'SECURITE' | 'QUALITE' | 'ENVIRONNEMENT'>('SECURITE');
  const [newItemCategory, setNewItemCategory] = useState(
    "Génie Minier & Soutènement",
  );
  const [newItemLabel, setNewItemLabel] = useState("");
  const [newItemConforme, setNewItemConforme] = useState("");
  const [newItemEcart, setNewItemEcart] = useState("");

  const getChecklistKey = (norme: 'SECURITE' | 'QUALITE' | 'ENVIRONNEMENT'): 'checklist' | 'checklistQualite' | 'checklistEnvironnement' =>
    norme === 'QUALITE' ? 'checklistQualite' : norme === 'ENVIRONNEMENT' ? 'checklistEnvironnement' : 'checklist';

  // Enregistre la configuration du chantier ; en cas d'échec (droits, réseau) on revient à l'état stocké et on le dit
  const persistSiteConfig = async (updated: SiteConfig): Promise<boolean> => {
    if (!canEditSettingFor(configSite)) {
      showToast("Modification non autorisée sur ce site.");
      return false;
    }
    try {
      // Les panneaux de saisie (clients, collecteurs…) peuvent avoir enregistré la configuration depuis le chargement de cet écran :
      // les champs que ce geste n'a PAS modifiés sont repris de la version la plus récente, pour ne rien écraser
      const fraiche = db.getSiteConfig(configSite) as any;
      const base = currentConfig as any;
      const cible = updated as any;
      for (const k of new Set([...Object.keys(fraiche), ...Object.keys(cible)])) {
        if (JSON.stringify(cible[k]) === JSON.stringify(base[k])) cible[k] = fraiche[k];
      }
      await db.saveSiteConfig(updated);
      return true;
    } catch (e) {
      console.warn("[Paramètres] configuration non enregistrée", e);
      setCurrentConfig(db.getSiteConfig(configSite));
      showToast("Échec : la modification n'a pas été enregistrée.");
      return false;
    }
  };

  // Un panneau de saisie peut avoir enregistré la configuration du chantier (client, collecteur) : on relit la version stockée
  const apresPanneau = (m: string) => {
    showToast(m);
    setCurrentConfig(db.getSiteConfig(configSite));
  };

  // Handlers
  const handleAddSector = async () => {
    if (!canEditSettingFor(configSite)) return;
    const trimmed = sanitizeInput(newSector).trim();
    if (!trimmed) return;
    if (
      currentConfig.secteurs
        .map((s) => s.toUpperCase())
        .includes(trimmed.toUpperCase())
    ) {
      showToast("Ce secteur existe déjà !");
      return;
    }
    const updated: SiteConfig = {
      ...currentConfig,
      secteurs: [...currentConfig.secteurs, trimmed],
    };
    if (!(await persistSiteConfig(updated))) return;
    setCurrentConfig(updated);
    logParam("CONFIG_SITE", `${configSite}-secteurs`, configSite, `Secteurs ${configSite}`, [{ field: "Ajout secteur", oldVal: "", newVal: trimmed }]);
    setNewSector("");
    if (onSuccess)
      onSuccess(`Secteur "${trimmed}" ajouté avec succès pour ${configSite}`);
  };

  const handleDeleteSector = (secToDelete: string) => {
    if (!canEditSettingFor(configSite)) return;
    const used = (db.getTravailleurs() || []).filter(
      (w) => w.site === configSite && (w.secteur || "").toUpperCase() === secToDelete.toUpperCase() && w.actif !== false
    ).length;
    if (used > 0) {
      showToast(`Secteur « ${secToDelete} » utilisé par ${used} travailleur(s) actif(s) : suppression impossible.`);
      return;
    }
    setConfirmAction({
      title: "Supprimer le secteur",
      message: `Voulez-vous supprimer le secteur "${secToDelete}" de ${configSite} ?`,
      confirmLabel: "Supprimer",
      onConfirm: async () => {
        const updated: SiteConfig = {
          ...currentConfig,
          secteurs: currentConfig.secteurs.filter((s) => s !== secToDelete),
        };
        if (!(await persistSiteConfig(updated))) return;
        setCurrentConfig(updated);
        logParam("CONFIG_SITE", `${configSite}-secteurs`, configSite, `Secteurs ${configSite}`, [{ field: "Suppression secteur", oldVal: secToDelete, newVal: "" }]);
        if (onSuccess) onSuccess("Secteur supprimé et sauvegardé");
      },
    });
  };

  const handleAddEngin = async () => {
    if (!canEditSettingFor(configSite)) return;
    const id = sanitizeInput(newEnginId).trim().toUpperCase();
    if (!id) {
      showToast("Saisissez l'identifiant de l'engin (ex. ST2G-1).");
      return;
    }
    if (!newEnginType) {
      showToast("Choisissez le type de l'engin.");
      return;
    }
    const list = currentConfig.engins || [];
    if (list.some((e) => e.id.toUpperCase() === id)) {
      showToast("Cet engin existe déjà sur ce site !");
      return;
    }
    const updated: SiteConfig = { ...currentConfig, engins: [...list, { id, type: newEnginType }] };
    if (!(await persistSiteConfig(updated))) return;
    setCurrentConfig(updated);
    logParam("CONFIG_SITE", `${configSite}-engins`, configSite, `Engins ${configSite}`, [{ field: "Ajout engin", oldVal: "", newVal: `${id} (${TYPE_ENGIN_LABELS[newEnginType]})` }]);
    setNewEnginId("");
    setNewEnginType("");
    if (onSuccess) onSuccess(`Engin "${id}" ajouté pour ${configSite}`);
  };

  const handleDeleteEngin = (id: string) => {
    if (!canEditSettingFor(configSite)) return;
    setConfirmAction({
      title: "Supprimer l'engin",
      message: `Voulez-vous retirer l'engin "${id}" de la liste de ${configSite} ? Les anciens contrôles sont conservés.`,
      confirmLabel: "Supprimer",
      onConfirm: async () => {
        const updated: SiteConfig = {
          ...currentConfig,
          engins: (currentConfig.engins || []).filter((e) => e.id !== id),
        };
        if (!(await persistSiteConfig(updated))) return;
        setCurrentConfig(updated);
        logParam("CONFIG_SITE", `${configSite}-engins`, configSite, `Engins ${configSite}`, [{ field: "Suppression engin", oldVal: id, newVal: "" }]);
        if (onSuccess) onSuccess("Engin supprimé et sauvegardé");
      },
    });
  };

  const handleAddClient = async () => {
    if (!canEditSettingFor(configSite)) return;
    const nom = sanitizeInput(newClientNom).trim();
    if (nom.length < 2) {
      showToast("Saisissez le nom du client.");
      return;
    }
    const list = currentConfig.clients || [];
    if (list.some((c) => c.toLowerCase() === nom.toLowerCase())) {
      showToast("Ce client existe déjà sur ce site !");
      return;
    }
    const updated: SiteConfig = { ...currentConfig, clients: [...list, nom] };
    if (!(await persistSiteConfig(updated))) return;
    setCurrentConfig(updated);
    logParam("CONFIG_SITE", `${configSite}-clients`, configSite, `Clients ${configSite}`, [{ field: "Ajout client", oldVal: "", newVal: nom }]);
    setNewClientNom("");
    if (onSuccess) onSuccess(`Client "${nom}" ajouté pour ${configSite}`);
  };

  const handleDeleteClient = (nom: string) => {
    if (!canEditSettingFor(configSite)) return;
    setConfirmAction({
      title: "Retirer le client",
      message: `Voulez-vous retirer "${nom}" de la liste des clients de ${configSite} ? Les anciens attachements et biens du client sont conservés.`,
      confirmLabel: "Retirer",
      onConfirm: async () => {
        const updated: SiteConfig = { ...currentConfig, clients: (currentConfig.clients || []).filter((c) => c !== nom) };
        if (!(await persistSiteConfig(updated))) return;
        setCurrentConfig(updated);
        logParam("CONFIG_SITE", `${configSite}-clients`, configSite, `Clients ${configSite}`, [{ field: "Suppression client", oldVal: nom, newVal: "" }]);
        if (onSuccess) onSuccess("Client retiré et sauvegardé");
      },
    });
  };

  const handleAddChecklistItem = async () => {
    if (!canEditSettingFor(configSite)) return;
    const trimmedLabel = sanitizeInput(newItemLabel).trim();
    if (!trimmedLabel) return;
    const key = getChecklistKey(activeChecklistNorme);
    const newItem: ChecklistItemConfig = {
      id: crypto.randomUUID(),
      category: newItemCategory,
      label: trimmedLabel,
      conformeDefault: sanitizeInput(newItemConforme).trim() || "Conforme",
      ecartDefault: sanitizeInput(newItemEcart).trim() || "Non conforme",
    };
    const currentList = currentConfig[key] || [];
    const updated: SiteConfig = {
      ...currentConfig,
      [key]: [...currentList, newItem],
    };
    if (!(await persistSiteConfig(updated))) return;
    setCurrentConfig(updated);
    logParam("CONFIG_SITE", newItem.id, configSite, `Grille ${activeChecklistNorme} ${configSite}`, [{ field: "Ajout point de contrôle", oldVal: "", newVal: trimmedLabel }]);
    setNewItemLabel("");
    setNewItemConforme("");
    setNewItemEcart("");
    if (onSuccess) onSuccess("Point de contrôle ajouté et sauvegardé");
  };

  // Modification locale pendant la frappe ; l'enregistrement (et le journal) se fait à la sortie du champ
  const handleUpdateChecklistItem = (
    id: string,
    field: "label" | "conformeDefault" | "ecartDefault" | "category",
    value: string,
  ) => {
    const key = getChecklistKey(activeChecklistNorme);
    const currentList = currentConfig[key] || [];
    setCurrentConfig({
      ...currentConfig,
      [key]: currentList.map((item) => (item.id === id ? { ...item, [field]: value } : item)),
    });
  };

  const commitChecklistEdits = async () => {
    if (!canEditSettingFor(configSite)) return;
    const key = getChecklistKey(activeChecklistNorme);
    const stored = db.getSiteConfig(configSite);
    const before = stored[key] || [];
    const after = currentConfig[key] || [];
    if (after.some((i) => !i.label.trim())) {
      showToast("Le libellé d'un point de contrôle ne peut pas être vide : modification annulée.");
      setCurrentConfig(stored);
      return;
    }
    const FIELD_LABELS: Record<string, string> = { label: "libellé", conformeDefault: "texte si OUI", ecartDefault: "texte si NON", category: "catégorie" };
    const changes: { field: string; oldVal: string | number; newVal: string | number }[] = [];
    after.forEach((item) => {
      const b = before.find((x) => x.id === item.id);
      if (!b) return;
      (Object.keys(FIELD_LABELS) as Array<keyof typeof FIELD_LABELS>).forEach((f) => {
        const o = (b as any)[f] ?? "";
        const n = (item as any)[f] ?? "";
        if (String(o) !== String(n)) changes.push({ field: `Point « ${b.label} » : ${FIELD_LABELS[f]}`, oldVal: o, newVal: n });
      });
    });
    if (changes.length === 0) return;
    const cleaned: SiteConfig = {
      ...currentConfig,
      [key]: after.map((i) => ({ ...i, label: sanitizeInput(i.label).trim(), conformeDefault: sanitizeInput(i.conformeDefault || "").trim(), ecartDefault: sanitizeInput(i.ecartDefault || "").trim() })),
    };
    if (!(await persistSiteConfig(cleaned))) return;
    setCurrentConfig(cleaned);
    logParam("CONFIG_SITE", `${configSite}-${key}`, configSite, `Grille ${activeChecklistNorme} ${configSite}`, changes);
  };

  const handleDeleteChecklistItem = (idToDelete: string) => {
    if (!canEditSettingFor(configSite)) return;
    const key = getChecklistKey(activeChecklistNorme);
    const currentList = currentConfig[key] || [];
    const target = currentList.find((i) => i.id === idToDelete);
    setConfirmAction({
      title: "Supprimer le point de contrôle",
      message: `Voulez-vous supprimer le point de contrôle « ${target?.label || ""} » ?`,
      confirmLabel: "Supprimer",
      onConfirm: async () => {
        const updated: SiteConfig = {
          ...currentConfig,
          [key]: currentList.filter((item) => item.id !== idToDelete),
        };
        if (!(await persistSiteConfig(updated))) return;
        setCurrentConfig(updated);
        logParam("CONFIG_SITE", idToDelete, configSite, `Grille ${activeChecklistNorme} ${configSite}`, [{ field: "Suppression point de contrôle", oldVal: target?.label || "", newVal: "" }]);
        if (onSuccess) onSuccess("Point de contrôle supprimé");
      },
    });
  };

  const refresh = () => {
    setStats(db.getStatsHeures());
    setLocked(db.getLockedMonths());
    setParamLogs(db.getParametreEditLogs());
    setSeuilsEnvList(db.getSeuilsEnv());
    setEquipementsList(db.getEquipementsEtalonnage());
    setCommList(db.getCommunicationsExternes());
  };

  useEffect(() => {
    const off = db.onChange(refresh);
    return () => { if (typeof off === "function") off(); };
  }, []);

  useEffect(() => {
    const hours = db.getStatsHeures().filter((h) => h.periode === monthToLock);
    const newSiteHours: Record<Site, string> = {
      SMI: "", OUMEJRANE: "", KOUDIA: "", OUANSIMI: "", "BOU-AZZER": "",
    };
    hours.forEach((h) => {
      newSiteHours[h.site] = String(h.heures);
    });
    setSiteHours(newSiteHours);
  }, [monthToLock]);

  const monthIsLocked = db.isMonthLocked(monthToLock + "-01");

  const saveHours = async () => {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(monthToLock)) {
      showToast("Choisissez d'abord un mois valide.");
      return;
    }
    if (monthIsLocked) {
      showToast("Mois clôturé : les heures ne sont plus modifiables.");
      return;
    }
    const existing = db.getStatsHeures();
    let savedCount = 0;
    try {
    for (const s of SITES) {
      const raw = (siteHours[s] ?? "").trim();
      if (raw === "") continue;
      const n = Number(raw);
      if (!Number.isFinite(n) || n < 0) {
        showToast(`Heures invalides pour ${s} : saisir un nombre positif ou nul.`);
        return;
      }
      const prev = existing.find((h) => h.site === s && h.periode === monthToLock);
      if (prev && prev.heures === n) continue;
      await db.saveStatsHeure({
        id: prev?.id || `${s}_${monthToLock}`,
        site: s,
        periode: monthToLock,
        heures: n,
        joursPerdus: prev?.joursPerdus ?? 0,
      });
      logParam("HEURES", `${s}_${monthToLock}`, s, `Heures ${s} ${monthToLock}`,
        prev
          ? [{ field: "Heures travaillées", oldVal: prev.heures, newVal: n }]
          : [{ field: "Heures travaillées (saisie)", oldVal: "", newVal: n }]);
      savedCount++;
    }
    } catch (e) {
      console.warn("[Paramètres] heures non enregistrées", e);
      refresh();
      showToast("Échec de l'enregistrement des heures : réessayez.");
      return;
    }
    refresh();
    showToast(savedCount > 0 ? `Heures enregistrées pour la période ${monthToLock}` : "Aucune modification à enregistrer.");
  };

  const handleLock = () => {
    setConfirmAction({
      title: "Clôturer le mois",
      message: `Voulez-vous clore le mois ${monthToLock} ? Cette action protégera les données contre toute modification.`,
      confirmLabel: "Clôturer le mois",
      onConfirm: async () => {
        try {
          await db.lockMonth(monthToLock, user.name);
        } catch (e) {
          console.warn("[Paramètres] clôture du mois refusée", e);
          showToast("Échec : le mois n'a pas été clôturé.");
          return;
        }
        refresh();
        if (onSuccess) onSuccess("Mois " + monthToLock + " clôturé avec succès");
      },
    });
  };

  const handleGenerateMonthly = async () => {
    if (noScope) { showToast("Aucun site affecté : rapport indisponible."); return; }
    // Le rapport ne contient que les chantiers visibles par l'utilisateur
    const inScope = (x: { site?: string }) => isUserAdmin || visibleSites.includes(x.site as Site);
    const data = {
      sites: visibleSites,
      getSiteStats: (s: Site | "TOUS") => ({
        score: db.getSafetyScore(s, monthToLock),
        tf1: db.getTF1(s, monthToLock),
        tf2: 0,
        daysSinceLast: db.getDaysSinceLastAccident(s, monthToLock),
      }),
      sensibs: db
        .getSensibilisations()
        .filter((s) => inScope(s as any) && s.date && s.date.startsWith(monthToLock)),
      anomalies: db
        .getAnomalies()
        .filter((a) => inScope(a as any) && a.date && a.date.startsWith(monthToLock)),
      events: db
        .getEvenements()
        .filter((e) => inScope(e as any) && e.date && e.date.startsWith(monthToLock)),
      averts: db
        .getAvertissements()
        .filter((a) => inScope(a as any) && a.date && a.date.startsWith(monthToLock)),
      plans: db.getPlanActions().filter((p) => inScope(p as any)),
      audits: db
        .getAudits()
        .filter((au) => inScope(au as any) && au.date && au.date.startsWith(monthToLock)),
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

  const siteSelectorEl = (
              <div className="flex flex-wrap gap-1 bg-slate-50 p-1.5 rounded-2xl border border-slate-100">
                {visibleSites.map((s) => (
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
  );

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
              Administration Système & Sécurité HSE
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

        {isSuperAdmin && (
        <button
          onClick={() => setActiveTab("ACCES")}
          className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
            activeTab === "ACCES"
              ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-950/20"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
        >
          <Users className="w-3.5 h-3.5" />
          ACCÈS {pendingCount > 0 ? `(${pendingCount})` : ""}
        </button>
        )}

        {isSuperAdmin && (
        <button
          onClick={() => setActiveTab("HEURES")}
          className={`flex items-center gap-1.5 px-3 py-2 sm:px-4 sm:py-3 rounded-full text-[9px] sm:text-[10px] font-black uppercase tracking-wider transition-all whitespace-nowrap shrink-0 border cursor-pointer ${
            activeTab === "HEURES"
              ? "bg-slate-900 border-slate-900 text-white shadow-md shadow-slate-950/20"
              : "bg-white border-slate-200 text-slate-500 hover:bg-slate-100"
          }`}
        >
          <Clock className="w-3.5 h-3.5" />
          HEURES & CLÔTURES
        </button>
        )}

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

        {isSuperAdmin && (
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
        )}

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
            🔒 CYBERSÉCURITÉ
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
            🤖 EXPERT IA & TRAÇABILITÉ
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
              {(user.name || "")
                .split(" ")
                .filter(Boolean)
                .map((n) => n[0])
                .join("")}
            </div>
            <div className="flex-1 space-y-4" data-testid="profil-readonly">
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Nom complet</label>
                <div className="w-full bg-slate-50 rounded-xl px-4 py-3 text-xs font-black text-slate-800">{user.name}</div>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Rôle HSE</label>
                <div className="w-full bg-slate-50 rounded-xl px-4 py-3 text-[10px] font-black uppercase text-slate-800">{roleLabel(user)}</div>
              </div>
              <div className="space-y-1">
                <label className="text-[9px] font-black uppercase text-slate-400 tracking-wider">Affectation Site</label>
                <div className="w-full bg-slate-50 rounded-xl px-4 py-3 text-[10px] font-black uppercase text-slate-800">{user.site === "TOUS" ? "TOUS LES SITES" : user.site}</div>
              </div>
              <p className="text-[10px] text-slate-400 font-bold">Rôle et affectation sont attribués depuis l'onglet « Accès » et ne se modifient pas ici.</p>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Gestion des Accès with automatic snapshot update */}
      {activeTab === "ACCES" && isSuperAdmin && (
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
          <div className="flex items-center justify-between border-b pb-4">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-hydro" />
              <h3 className="text-sm font-black text-slate-800 uppercase tracking-tight">
                Gestion de Comptes Souterrains & Rôles
              </h3>
            </div>
            <div className="px-3 py-1 bg-emerald-50 text-emerald-700 font-mono text-[9px] font-bold rounded-lg uppercase select-none flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-ping"></span>
              Synchronisé en Temps Réel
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
                              {libelleFonction(acc.fonction)}
                            </div>
                          )}
                          <p className="text-[10px] text-slate-400 italic">{acc.email}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          {/* Site assigned */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Site Minier</span>
                            <select
                              value={acc.site || ""}
                              onChange={(e) => handleUpdateAccount(acc.uid, "site", e.target.value)}
                              className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                            >
                              <option value="" disabled>— Choisir un site —</option>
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
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Privilèges</span>
                            <select
                              value={acc.role || ""}
                              onChange={(e) => handleUpdateAccount(acc.uid, "role", e.target.value)}
                              className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                            >
                              <option value="" disabled>— Choisir un rôle —</option>
<option value="SUPER_ADMIN">Superadmin</option>
                              <option value="ADMIN">Direction</option>
                              <option value="HSE_AGENT">Responsable HSE</option>
                              <option value="CHEF_SITE">Responsable de site</option>
                            </select>
                          </div>

                          {/* Options */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Actions d'accès</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => handleApproveUser(acc.uid, acc.name, acc.site || "")}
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
                            {libelleFonction(acc.fonction)}
                          </div>
                        )}
                        <p className="text-[10px] text-slate-400 italic">{acc.email}</p>
                      </div>

                      <div className="flex flex-wrap items-center gap-4">
                        {/* Site assigned */}
                        <div className="space-y-1">
                          <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Site Minier</span>
                          <select
                            value={acc.site || ""}
                            disabled={acc.email === 'yahyaouzrirou@gmail.com'}
                            onChange={(e) => handleUpdateAccount(acc.uid, "site", e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                          >
                            <option value="" disabled>— Choisir un site —</option>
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
                          <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Privilèges</span>
                          <select
                            value={acc.role || ""}
                            disabled={acc.email === 'yahyaouzrirou@gmail.com'}
                            onChange={(e) => handleUpdateAccount(acc.uid, "role", e.target.value)}
                            className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                          >
                            <option value="" disabled>— Choisir un rôle —</option>
<option value="SUPER_ADMIN">Superadmin</option>
                            <option value="ADMIN">Direction</option>
                            <option value="HSE_AGENT">Responsable HSE</option>
                            <option value="CHEF_SITE">Responsable de site</option>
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
                            Désactiver
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Comptes Désactivés */}
              {deactivatedAccounts.length > 0 && (
                <div className="space-y-3">
                  <h4 className="text-[10px] font-black text-red-600 uppercase tracking-wider pl-1 flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-red-500"></span>
                    Comptes Désactivés ({deactivatedAccounts.length})
                  </h4>
                  <div className="divide-y divide-slate-100 bg-red-50/5 border border-red-100/50 rounded-3xl p-4">
                    {deactivatedAccounts.map((acc: any) => (
                      <div key={acc.uid} className="py-4 first:pt-0 last:pb-0 flex flex-col md:flex-row md:items-center justify-between gap-4">
                        <div className="space-y-1">
                          <div className="flex items-center gap-2">
                            <span className="text-xs font-black text-slate-800">{acc.name}</span>
                            <span className="px-2 py-0.5 rounded-full text-[8px] font-bold font-mono tracking-wider bg-red-100 text-red-850 uppercase border border-red-200/30">
                              Désactivé
                            </span>
                          </div>
                          {acc.fonction && (
                            <div className="text-[9px] font-black uppercase text-amber-600 bg-amber-50 px-2 py-0.5 rounded-md inline-block border border-amber-250/30">
                              {libelleFonction(acc.fonction)}
                            </div>
                          )}
                          <p className="text-[10px] text-slate-400 italic">{acc.email}</p>
                        </div>

                        <div className="flex flex-wrap items-center gap-4">
                          {/* Site assigned */}
                          <div className="space-y-1">
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Site Minier</span>
                            <select
                              value={acc.site || ""}
                              onChange={(e) => handleUpdateAccount(acc.uid, "site", e.target.value)}
                              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                            >
                              <option value="" disabled>— Choisir un site —</option>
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
                            <span className="block text-[8px] font-black text-slate-400 uppercase font-mono">Privilèges</span>
                            <select
                              value={acc.role || ""}
                              onChange={(e) => handleUpdateAccount(acc.uid, "role", e.target.value)}
                              className="bg-slate-50 border border-slate-200 rounded-lg px-2 py-1 text-[10px] font-mono font-bold"
                            >
                              <option value="" disabled>— Choisir un rôle —</option>
<option value="SUPER_ADMIN">Superadmin</option>
                              <option value="ADMIN">Direction</option>
                              <option value="HSE_AGENT">Responsable HSE</option>
                              <option value="CHEF_SITE">Responsable de site</option>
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
                              Réactiver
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

      {/* Tab 3: Heures de Travail & Clôture */}
      {activeTab === "HEURES" && isSuperAdmin && (
        <div className="space-y-8 animate-fade-in">
          {/* Saisie heures block */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <div className="flex items-center justify-between">
              <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Clock className="w-3 h-3 text-orange-500" /> Saisie des Heures & Clôture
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
                    min={0}
                    step={1}
                    disabled={monthIsLocked}
                    value={siteHours[s] ?? ""}
                    onChange={(e) =>
                      setSiteHours({
                        ...siteHours,
                        [s]: e.target.value,
                      })
                    }
                  />
                </div>
              ))}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={saveHours}
                disabled={monthIsLocked}
                data-testid="heures-save"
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
                  ? "MOIS CLÔTURÉ"
                  : "CLÔTURER MOIS"}
              </button>
            </div>
          </div>

          {/* Historique block */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-4">
              <div className="space-y-1">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <ClipboardCheck className="w-3.5 h-3.5 text-mines" /> Historique des Saisies & Clôtures
                </h3>
                <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                  Consulter, filtrer et gérer les heures de travail par site
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {/* Filter by Site */}
                <select
                  value={hoursFilterSite}
                  onChange={(e) => setHoursFilterSite(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[9px] font-black uppercase text-slate-700 outline-none"
                >
                  <option value="TOUS">SITE: TOUS</option>
                  {SITES.map(s => <option key={s} value={s}>{s}</option>)}
                </select>

                {/* Filter by Year */}
                <select
                  value={hoursFilterYear}
                  onChange={(e) => setHoursFilterYear(e.target.value)}
                  className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-2 text-[9px] font-black uppercase text-slate-700 outline-none"
                >
                  <option value="TOUS">ANNÉE: TOUTES</option>
                  {Array.from(new Set<string>([localDateStr().slice(0, 4), ...stats.map((x) => x.periode.slice(0, 4))]))
                    .sort((a, b) => b.localeCompare(a))
                    .map((y) => <option key={y} value={y}>{y}</option>)}
                </select>
              </div>
            </div>

            <div className="overflow-x-auto rounded-2xl border border-slate-100">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-100">
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Site</th>
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Période</th>
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Heures de Travail</th>
                    <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider">Statut Clôture</th>
                    {isUserAdmin && <th className="py-3 px-4 text-[9px] font-black text-slate-400 uppercase tracking-wider text-right">Actions</th>}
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
                        {isUserAdmin && (
                          <td className="py-3 px-4 text-right">
                            <button
                              disabled={isLocked}
                              onClick={() => {
                                setDeleteTargetItem({
                                  id: st.id,
                                  libelle: `Heures travaillées ${st.site} — ${st.periode}`,
                                  site: st.site,
                                  collection: 'stats_heures',
                                  directDelete: async () => {
                                    const ok = await db.deleteStatsHeure(st.id);
                                    if (ok) {
                                      logParam("HEURES", st.id, st.site, `Heures ${st.site} ${st.periode}`, [{ field: "Suppression", oldVal: st.heures, newVal: "" }]);
                                      refresh();
                                      if (onSuccess) onSuccess("Enregistrement d'heures supprimé.");
                                    }
                                    return ok;
                                  }
                                });
                              }}
                              className={`p-1.5 rounded-lg border transition-all ${
                                isLocked 
                                  ? 'border-slate-100 text-slate-200 cursor-not-allowed' 
                                  : 'border-rose-200 text-rose-500 hover:bg-rose-50 cursor-pointer'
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
                      <td colSpan={isUserAdmin ? 5 : 4} className="py-8 text-center text-[10px] text-slate-400 font-bold uppercase italic0">
                        Aucune saisie d'heures trouvée pour les filtres sélectionnés
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {activeTab === "HEURES" && isSuperAdmin && renderParamJournal(["HEURES"], "param-journal-heures")}

      {/* Tab 4: Configuration Chantiers */}
      {activeTab === "CHANTIERS" && !canWrite && (
        <div className="bg-white p-4 rounded-[2rem] shadow-sm border border-slate-100 flex flex-wrap items-center gap-3">
          <span className="text-[9px] font-black uppercase tracking-widest text-slate-400">Site consulté</span>
          {siteSelectorEl}
        </div>
      )}
      {activeTab === "CHANTIERS" && (
        <fieldset disabled={!canWrite} className="space-y-8 animate-fade-in border-0 p-0 m-0 min-w-0 block">
          {/* Visites of terrain parameters block */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-8">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-5">
              <div className="space-y-1">
                <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-2">
                  <Settings className="w-3.5 h-3.5 text-mines" /> Paramétrage des Visites de Terrains
                </h3>
                <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                  Zones de travail & Points de contrôle critiques
                </p>
              </div>

              {canWrite && siteSelectorEl}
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
                    Aucun secteur configuré pour ce site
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

            {/* Clients du site (attachements, biens du client) */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-mines uppercase tracking-wider flex items-center gap-2 px-1">
                <Settings className="w-3 h-3" /> Clients du site ({configSite}) : donneurs d'ordre
              </h4>
              <div className="flex flex-wrap gap-2">
                {(currentConfig.clients || []).map((nom) => (
                  <span
                    key={nom}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl text-[10px] font-bold uppercase cursor-pointer transition hover:bg-rose-50 hover:text-rose-600"
                    onClick={() => handleDeleteClient(nom)}
                    title="Cliquer pour retirer"
                  >
                    {nom}
                    <Trash2 className="w-3.5 h-3.5 text-slate-400" />
                  </span>
                ))}
                {(currentConfig.clients || []).length === 0 && (
                  <p className="text-[10px] text-slate-400 font-bold uppercase italic p-1">
                    Aucun client configuré pour ce site
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2 max-w-xl pt-1">
                <input
                  type="text"
                  placeholder="Ex: Managem"
                  maxLength={60}
                  value={newClientNom}
                  onChange={(e) => setNewClientNom(e.target.value)}
                  className="flex-1 min-w-[140px] bg-slate-50 border border-slate-150 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-mines text-slate-800"
                />
                <button
                  onClick={handleAddClient}
                  className="px-4 py-2.5 bg-slate-800 text-white text-[9px] font-black uppercase tracking-wider rounded-xl flex items-center gap-1.5 hover:bg-slate-900 active:scale-95 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Ajouter
                </button>
              </div>
            </div>

            {/* Engins du site (contrôle d'engin) */}
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-mines uppercase tracking-wider flex items-center gap-2 px-1">
                <Settings className="w-3 h-3" /> Engins du site ({configSite}) : contrôle d'engin
              </h4>
              <div className="flex flex-wrap gap-2">
                {(currentConfig.engins || []).map((eng) => (
                  <span
                    key={eng.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 bg-slate-100 text-slate-700 rounded-xl text-[10px] font-bold uppercase cursor-pointer transition hover:bg-rose-50 hover:text-rose-600"
                    onClick={() => handleDeleteEngin(eng.id)}
                    title="Cliquer pour supprimer"
                  >
                    {eng.id} · {TYPE_ENGIN_LABELS[eng.type]}
                    <Trash2 className="w-3.5 h-3.5 text-slate-400" />
                  </span>
                ))}
                {(currentConfig.engins || []).length === 0 && (
                  <p className="text-[10px] text-slate-400 font-bold uppercase italic p-1">
                    Aucun engin configuré pour ce site
                  </p>
                )}
              </div>
              <div className="flex flex-wrap gap-2 max-w-xl pt-1">
                <input
                  type="text"
                  placeholder="Ex: ST2G-1, T23-02..."
                  maxLength={40}
                  value={newEnginId}
                  onChange={(e) => setNewEnginId(e.target.value)}
                  className="flex-1 min-w-[140px] bg-slate-50 border border-slate-150 rounded-xl px-4 py-2.5 text-xs font-semibold focus:outline-none focus:ring-1 focus:ring-mines text-slate-800"
                />
                <select
                  value={newEnginType}
                  onChange={(e) => setNewEnginType(e.target.value as TypeEngin | "")}
                  className="bg-slate-50 border border-slate-150 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800"
                >
                  <option value="">-- Type --</option>
                  {(Object.keys(TYPE_ENGIN_LABELS) as TypeEngin[]).map((t) => (
                    <option key={t} value={t}>{TYPE_ENGIN_LABELS[t]}</option>
                  ))}
                </select>
                <button
                  onClick={handleAddEngin}
                  className="px-4 py-2.5 bg-slate-800 text-white text-[9px] font-black uppercase tracking-wider rounded-xl flex items-center gap-1.5 hover:bg-slate-900 active:scale-95 transition"
                >
                  <Plus className="w-3.5 h-3.5" /> Ajouter
                </button>
              </div>
            </div>

            {/* Grille de Contrôle checklist */}
            <div className="space-y-6 pt-4 border-t border-slate-50">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-1">
                <h4 className="text-[10px] font-black text-mines uppercase tracking-wider flex items-center gap-2">
                  <CheckCircle className="w-3 h-3" /> Grille de Contrôle ({configSite})
                </h4>

                {/* Norm Selector Tabs */}
                <div className="flex items-center gap-1.5 p-1 bg-slate-100 rounded-2xl">
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChecklistNorme('SECURITE');
                      setNewItemCategory("Génie Minier & Soutènement");
                    }}
                    className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-xl transition cursor-pointer ${
                      activeChecklistNorme === 'SECURITE'
                        ? "bg-slate-900 text-white shadow-sm"
                        : "text-slate-600 hover:text-slate-900 hover:bg-slate-200/60"
                    }`}
                  >
                    Sécurité (ISO 45001)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChecklistNorme('QUALITE');
                      setNewItemCategory("Maîtrise des Processus");
                    }}
                    className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-xl transition cursor-pointer ${
                      activeChecklistNorme === 'QUALITE'
                        ? "bg-indigo-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-indigo-600 hover:bg-indigo-50"
                    }`}
                  >
                    Qualité (ISO 9001)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setActiveChecklistNorme('ENVIRONNEMENT');
                      setNewItemCategory("Aspects Environnementaux");
                    }}
                    className={`px-3 py-1.5 text-[9px] font-black uppercase tracking-wider rounded-xl transition cursor-pointer ${
                      activeChecklistNorme === 'ENVIRONNEMENT'
                        ? "bg-emerald-600 text-white shadow-sm"
                        : "text-slate-600 hover:text-emerald-600 hover:bg-emerald-50"
                    }`}
                  >
                    Environnement (ISO 14001)
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {(() => {
                  const currentList = currentConfig[getChecklistKey(activeChecklistNorme)] || [];
                  const defaultCategories = activeChecklistNorme === 'SECURITE'
                    ? [
                        "Aérage & Environnement",
                        "Génie Minier & Soutènement",
                        "Matériels & Équipements de Sécurité",
                        "Risques Généraux",
                      ]
                    : activeChecklistNorme === 'QUALITE'
                    ? [
                        "Maîtrise des Processus",
                        "Maîtrise Documentaire",
                        "Non-conformités",
                        "Équipements de Mesure",
                      ]
                    : [
                        "Gestion des Déchets",
                        "Aspects Environnementaux",
                        "Gestion de l'Eau",
                        "Conformité Réglementaire",
                        "Situations d'urgence",
                      ];
                  
                  // Collect unique categories present in the list plus defaults
                  const allCategories = Array.from(
                    new Set([...defaultCategories, ...currentList.map(item => item.category)])
                  );

                  return allCategories.map((cat) => {
                    const catItems = currentList.filter(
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
                                  onBlur={commitChecklistEdits}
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
                                    onBlur={commitChecklistEdits}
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
                                    onBlur={commitChecklistEdits}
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
                              Aucun point de contrôle pour cette catégorie
                            </p>
                          )}
                        </div>
                      </div>
                    );
                  });
                })()}
              </div>

              {/* Form to add control point */}
              <div className="bg-slate-50/70 p-5 rounded-[2rem] border border-slate-100 space-y-4">
                <p className="text-[9px] font-black text-slate-500 uppercase tracking-wider">
                  Ajouter un nouveau point de contrôle ({activeChecklistNorme})
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-slate-400 uppercase pl-1">
                      Libellé / Point de contrôle
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Contrôle ou vérification spécifique"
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
                      {activeChecklistNorme === 'SECURITE' ? (
                        <>
                          <option value="Aérage & Environnement">Aérage & Environnement</option>
                          <option value="Génie Minier & Soutènement">Génie Minier & Soutènement</option>
                          <option value="Matériels & Équipements de Sécurité">Matériels & Équipements de Sécurité</option>
                          <option value="Risques Généraux">Risques Généraux</option>
                        </>
                      ) : activeChecklistNorme === 'QUALITE' ? (
                        <>
                          <option value="Maîtrise des Processus">Maîtrise des Processus</option>
                          <option value="Maîtrise Documentaire">Maîtrise Documentaire</option>
                          <option value="Non-conformités">Non-conformités</option>
                          <option value="Équipements de Mesure">Équipements de Mesure</option>
                        </>
                      ) : (
                        <>
                          <option value="Gestion des Déchets">Gestion des Déchets</option>
                          <option value="Aspects Environnementaux">Aspects Environnementaux</option>
                          <option value="Gestion de l'Eau">Gestion de l'Eau</option>
                          <option value="Conformité Réglementaire">Conformité Réglementaire</option>
                          <option value="Situations d'urgence">Situations d'urgence</option>
                        </>
                      )}
                    </select>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[8px] font-black text-emerald-600 uppercase pl-1">
                      Texte automatique si OUI (Conforme)
                    </label>
                    <input
                      type="text"
                      placeholder="Ex: Conforme / Vérifié"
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
                      placeholder="Ex: Non conforme / Écart constaté"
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
                  <Plus className="w-3.5 h-3.5" /> Enregistrer ce point de contrôle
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
              <FileText className="w-6 h-6" /> Générer Rapport Souterrain Professionnel
            </button>
            <p className="text-[8px] text-slate-400 font-bold uppercase text-center italic">
              Priorité Sécurité & Excellence Opérationnelle -{" "}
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
                    <th className="py-2 font-black uppercase tracking-widest text-center">Score Sécurité</th>
                    <th className="py-2 font-black uppercase tracking-widest text-center">Taux Fréquence</th>
                    <th className="py-2 font-black uppercase tracking-widest text-center">J. Sans Acc.</th>
                  </tr>
                </thead>
                <tbody>
                  {visibleSites.map((s) => (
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

          {/* Bloc Seuils Environnementaux (ISO 14001 - Clauses 9.1 & 9.1.2) */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-5">
              <div className="space-y-1">
                <h3 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-2">
                  <Activity className="w-3.5 h-3.5 text-emerald-600" /> Seuils Environnementaux (ISO 14001 - Clauses 9.1 & 9.1.2)
                </h3>
                <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                  Paramètres de surveillance des sites (fond) (Poussières TSP, Eau, Gasoil, Déchets)
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingSeuilId(null);
                  setSeuilFormError(null);
                  setSeuilFormData({
                    site: configSite,
                    parametre: '',
                    nomParametre: '',
                    seuilMax: '',
                    seuilMin: '',
                    unite: '',
                    nature: 'INTERNE',
                    referenceLegale: '',
                    actif: true,
                    valide: false,
                    dateValidation: undefined
                  });
                  setShowSeuilModal(true);
                }}
                className="px-4 py-2 bg-emerald-600 text-white text-[9px] font-black uppercase tracking-wider rounded-xl flex items-center gap-1.5 hover:bg-emerald-700 active:scale-95 transition cursor-pointer shadow-sm w-fit"
              >
                <Plus className="w-3.5 h-3.5" /> Nouveau Seuil
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-[9px]">
                    <th className="py-2.5 font-black uppercase tracking-wider">Site</th>
                    <th className="py-2.5 font-black uppercase tracking-wider">Paramètre</th>
                    <th className="py-2.5 font-black uppercase tracking-wider">Désignation</th>
                    <th className="py-2.5 font-black uppercase tracking-wider text-center">Valeur Seuil</th>
                    <th className="py-2.5 font-black uppercase tracking-wider text-center">Nature</th>
                    <th className="py-2.5 font-black uppercase tracking-wider">Référence (Source)</th>
                    <th className="py-2.5 font-black uppercase tracking-wider text-center">Validation</th>
                    <th className="py-2.5 font-black uppercase tracking-wider text-center">Statut</th>
                    <th className="py-2.5 font-black uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {seuilsEnvList.filter((s) => s.site === 'TOUS' || s.site === configSite).length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 px-4 text-center text-xs text-slate-500 font-medium bg-slate-50/50 rounded-2xl">
                        Aucun seuil défini. Chaque site saisit les seuils validés avec le donneur d&apos;ordre ; sans seuil validé, les relevés restent enregistrés mais ne sont pas évalués.
                      </td>
                    </tr>
                  ) : (
                    seuilsEnvList
                      .filter((s) => s.site === 'TOUS' || s.site === configSite)
                      .map((s) => (
                        <tr key={s.id} className="hover:bg-slate-50/50 transition font-medium">
                          <td className="py-3 font-black text-slate-800">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                              s.site === 'TOUS' ? 'bg-slate-100 text-slate-700' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                            }`}>
                              {s.site}
                            </span>
                          </td>
                          <td className="py-3">
                            <span className="font-bold text-slate-900 uppercase text-[10px]">
                              {s.parametre === 'poussieres' ? '💨 Poussières TSP' :
                               s.parametre === 'consommationEau' ? '💧 Eau' :
                               s.parametre === 'consommationGasoil' ? '⛽ Gasoil' :
                               s.parametre === 'dechetsProduits' ? '♻️ Déchets' : s.parametre}
                            </span>
                          </td>
                          <td className="py-3 text-slate-600 font-semibold max-w-xs text-[11px]">
                            {s.nomParametre}
                          </td>
                          <td className="py-3 text-center font-black text-slate-900">
                            <span className="text-rose-700">≤ {s.seuilMax} {s.unite}</span>
                            {!uniteSeuilCompatible(s.parametre, s.unite) && (
                              <span data-testid="seuil-unite-incompatible" className="block text-[9px] font-black text-amber-700 uppercase mt-1">
                                Unité différente du relevé ({UNITE_MESURE_ENV[s.parametre]}) : seuil non appliqué, à modifier
                              </span>
                            )}
                          </td>
                          <td className="py-3 text-center">
                            <span className={`px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider ${
                              s.nature === 'REGLEMENTAIRE' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                              s.nature === 'CLIENT' ? 'bg-blue-50 text-blue-700 border border-blue-200' :
                              'bg-slate-100 text-slate-700'
                            }`}>
                              {s.nature}
                            </span>
                          </td>
                          <td className="py-3 text-[10px] text-slate-500 italic max-w-xs truncate">
                            {s.referenceLegale || '—'}
                          </td>
                          <td className="py-3 text-center">
                            <span className={`px-2.5 py-1 rounded-full text-[9px] font-black uppercase tracking-wider inline-flex items-center gap-1 ${
                              s.valide ? 'bg-emerald-100 text-emerald-800 border border-emerald-300' : 'bg-amber-100 text-amber-800 border border-amber-300'
                            }`}>
                              {s.valide ? '✓ Validé' : 'À valider'}
                            </span>
                          </td>
                          <td className="py-3 text-center">
                            <button
                              type="button"
                              disabled={!canEditSettingFor(s.site)}
                              onClick={() => handleToggleSeuilActif(s)}
                              className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer transition ${
                                s.actif ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-400'
                              }`}
                            >
                              {s.actif ? 'ACTIF' : 'INACTIF'}
                            </button>
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                disabled={!canEditSettingFor(s.site)}
                                onClick={() => {
                                  setEditingSeuilId(s.id);
                                  setSeuilFormError(null);
                                  setSeuilFormData({
                                    site: s.site,
                                    parametre: s.parametre,
                                    nomParametre: s.nomParametre,
                                    seuilMax: String(s.seuilMax),
                                    seuilMin: s.seuilMin !== undefined ? String(s.seuilMin) : '',
                                    unite: s.unite,
                                    nature: s.nature,
                                    referenceLegale: s.referenceLegale || '',
                                    actif: s.actif,
                                    valide: s.valide ?? false,
                                    dateValidation: s.dateValidation
                                  });
                                  setShowSeuilModal(true);
                                }}
                                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                                title="Modifier"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                disabled={!canEditSettingFor(s.site)}
                                onClick={() => handleDeleteSeuilEnv(s.id)}
                                className="p-1.5 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded-lg transition cursor-pointer"
                                title="Supprimer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal Ajout/Édition Seuil Environnemental */}
          {showSeuilModal && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-[2.5rem] p-6 max-w-lg w-full space-y-5 border border-slate-100 shadow-2xl animate-fade-in">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Activity className="w-4 h-4 text-emerald-600" />
                    <h3 className="text-xs font-black uppercase text-slate-900 tracking-wider">
                      {editingSeuilId ? 'Modifier le Seuil Environnemental' : 'Nouveau Seuil Environnemental'}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowSeuilModal(false);
                      setEditingSeuilId(null);
                      setSeuilFormError(null);
                    }}
                    className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {seuilFormError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-700">
                    {seuilFormError}
                  </div>
                )}

                <form onSubmit={handleSaveSeuilEnv} className="space-y-4">
                  {/* Case validation avec le donneur d'ordre */}
                  <div className="p-3.5 bg-emerald-50/70 border border-emerald-200 rounded-2xl space-y-1.5">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={seuilFormData.valide}
                        onChange={(e) => setSeuilFormData({ ...seuilFormData, valide: e.target.checked, dateValidation: undefined })}
                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
                      />
                      <span className="text-xs font-black text-emerald-950 uppercase tracking-tight">
                        Valeur validée avec le donneur d'ordre / le site
                      </span>
                    </label>
                    <p className="text-[11px] text-emerald-800 pl-6.5 font-medium leading-relaxed">
                      {seuilFormData.valide
                        ? `Seuil officiellement validé avec le site${seuilFormData.dateValidation ? ` le ${seuilFormData.dateValidation}` : ''}. Pris en compte pour l'évaluation de conformité (ISO 14001 Clauses 9.1 & 9.1.2).`
                        : "Sans validation formelle, ce seuil reste enregistré mais sera ignoré lors des évaluations de conformité environnementale."}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Site d'application</label>
                      <select
                        value={seuilFormData.site}
                        onChange={(e) => setSeuilFormData({ ...seuilFormData, site: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                      >
                        {isSuperAdmin && <option value="TOUS">TOUS LES SITES</option>}
                        {visibleSites.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Paramètre mesuré</label>
                      <select
                        value={seuilFormData.parametre}
                        onChange={(e) => {
                          const param = e.target.value as SeuilParametre;
                          // L'unité est celle du formulaire de relevé : un seuil dans une autre unité ne serait pas comparable
                          const defaultUnite = UNITE_MESURE_ENV[param];
                          let defaultNom = 'Poussières TSP en suspension';
                          if (param === 'consommationEau') {
                            defaultNom = 'Consommation d\'eau de forage et abattage poussières';
                          } else if (param === 'consommationGasoil') {
                            defaultNom = 'Consommation de carburant engins fond';
                          } else if (param === 'dechetsProduits') {
                            defaultNom = 'Quantité de déchets produits';
                          }
                          // Aucune valeur de seuil préremplie : à saisir depuis la source (donneur d'ordre, texte, etc.)
                          numericSeuilChange({
                            parametre: param,
                            unite: defaultUnite,
                            nomParametre: seuilFormData.nomParametre.trim() ? seuilFormData.nomParametre : defaultNom,
                            seuilMax: '',
                            seuilMin: ''
                          });
                        }}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                      >
                        <option value="" disabled>— Choisir un paramètre —</option>
                        <option value="poussieres">Poussières TSP (mg/m³)</option>
                        <option value="consommationEau">Consommation Eau (m³)</option>
                        <option value="consommationGasoil">Consommation Gasoil (L)</option>
                        <option value="dechetsProduits">Déchets produits (kg)</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase">Désignation du paramètre</label>
                    <input
                      type="text"
                      required
                      value={seuilFormData.nomParametre}
                      onChange={(e) => setSeuilFormData({ ...seuilFormData, nomParametre: e.target.value })}
                      placeholder="Ex: Poussières totales TSP en suspension"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Seuil Max</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={seuilFormData.seuilMax}
                        onChange={(e) => numericSeuilChange({ seuilMax: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                      />
                    </div>


                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Unité</label>
                      <input
                        type="text"
                        required
                        value={seuilFormData.unite}
                        readOnly
                        title="Unité fixée par le formulaire de relevé environnemental"
                        className="w-full bg-slate-100 border border-slate-200 rounded-xl p-2.5 text-xs font-bold text-slate-500"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Nature d'exigence</label>
                      <select
                        value={seuilFormData.nature}
                        onChange={(e) => setSeuilFormData({ ...seuilFormData, nature: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                      >
                        <option value="REGLEMENTAIRE">RÉGLEMENTAIRE (Légal)</option>
                        <option value="INTERNE">INTERNE (HydroMines)</option>
                        <option value="CLIENT">CLIENT (Donneur d'ordre)</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase flex items-center justify-between">
                        <span>Référence (source) {seuilFormData.valide && <span className="text-rose-600 font-bold">*</span>}</span>
                      </label>
                      <input
                        type="text"
                        required={seuilFormData.valide}
                        value={seuilFormData.referenceLegale}
                        onChange={(e) => setSeuilFormData({ ...seuilFormData, referenceLegale: e.target.value })}
                        placeholder={seuilFormData.valide ? "Ex: Protocole donneur d'ordre art. 4 (min. 5 car.)" : "Ex: texte ou procédure"}
                        className={`w-full bg-slate-50 border rounded-xl p-2.5 text-xs font-bold ${
                          seuilFormData.valide && seuilFormData.referenceLegale.trim().length < 5
                            ? 'border-rose-400 focus:border-rose-500'
                            : 'border-slate-200'
                        }`}
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setShowSeuilModal(false);
                        setEditingSeuilId(null);
                        setSeuilFormError(null);
                      }}
                      className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all cursor-pointer"
                    >
                      {editingSeuilId ? 'Mettre à jour' : 'Créer le Seuil'}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}

          {/* Bloc Équipements Critiques & Étalonnage (ISO 45001 §9.1.1, ISO 14001 §9.1) */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-50 pb-5">
              <div className="space-y-1">
                <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-widest flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-amber-600" /> Équipements Critiques & Étalonnage (ISO 45001 §9.1.1 • ISO 14001 §9.1)
                </h3>
                <p className="text-xs font-black text-slate-800 uppercase tracking-tight">
                  Métrologie, détecteurs 4-gaz, sonomètres, anémomètres et poussièromètres de surveillance
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  setEditingEquipementId(null);
                  setEquipementFormError(null);
                  setEquipementFormData({
                    nom: '',
                    type: 'POUSSIEROMETRE',
                    site: configSite,
                    dateDernierEtalonnage: '',
                    dateProchainEtalonnage: '',
                    certificatUrl: '',
                    conforme: false,
                    usageEnvironnemental: false
                  });
                  setShowEquipementModal(true);
                }}
                className="px-4 py-2 bg-amber-600 text-white text-[9px] font-black uppercase tracking-wider rounded-xl flex items-center gap-1.5 hover:bg-amber-700 active:scale-95 transition cursor-pointer shadow-sm w-fit"
              >
                <Plus className="w-3.5 h-3.5" /> Nouvel Équipement
              </button>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-100 text-slate-400 text-[9px]">
                    <th className="py-2.5 font-black uppercase tracking-wider">Site</th>
                    <th className="py-2.5 font-black uppercase tracking-wider">Équipement</th>
                    <th className="py-2.5 font-black uppercase tracking-wider text-center">Type</th>
                    <th className="py-2.5 font-black uppercase tracking-wider text-center">Usage ENV</th>
                    <th className="py-2.5 font-black uppercase tracking-wider text-center">Dernier Étalonnage</th>
                    <th className="py-2.5 font-black uppercase tracking-wider text-center">Prochaine Échéance</th>
                    <th className="py-2.5 font-black uppercase tracking-wider text-center">Conformité</th>
                    <th className="py-2.5 font-black uppercase tracking-wider text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-50">
                  {equipementsList.filter((e) => e.site === 'TOUS' || e.site === configSite).length === 0 ? (
                    <tr>
                      <td colSpan={8} className="py-8 px-4 text-center text-xs text-slate-500 font-medium bg-slate-50/50 rounded-2xl">
                        Aucun équipement d&apos;étalonnage enregistré pour ce périmètre.
                      </td>
                    </tr>
                  ) : (
                    equipementsList
                      .filter((e) => e.site === 'TOUS' || e.site === configSite)
                      .map((e) => (
                        <tr key={e.id} className="hover:bg-slate-50/50 transition font-medium">
                          <td className="py-3 font-black text-slate-800">
                            <span className={`px-2 py-0.5 rounded text-[9px] font-black uppercase ${
                              e.site === 'TOUS' ? 'bg-slate-100 text-slate-700' : 'bg-amber-50 text-amber-700 border border-amber-200'
                            }`}>
                              {e.site}
                            </span>
                          </td>
                          <td className="py-3 font-bold text-slate-900">
                            {e.nom}
                          </td>
                          <td className="py-3 text-center">
                            <span className="px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider bg-slate-100 text-slate-700">
                              {e.type === 'DETECTEUR_4GAZ' ? '4-Gaz' :
                               e.type === 'ANEMOMETRE' ? 'Anémomètre' :
                               e.type === 'SONOMÈTRE' ? 'Sonomètre' :
                               e.type === 'POUSSIEROMETRE' ? 'Poussièromètre' : 'Instrument critique minier'}
                            </span>
                          </td>
                          <td className="py-3 text-center">
                            {e.usageEnvironnemental ? (
                              <span className="px-2 py-0.5 rounded-full text-[8px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 border border-emerald-300">
                                🌿 Usage ENV
                              </span>
                            ) : (
                              <span className="text-slate-400 text-[10px]">—</span>
                            )}
                          </td>
                          <td className="py-3 text-center text-slate-600 font-semibold text-[11px]">
                            {e.dateDernierEtalonnage || '—'}
                          </td>
                          <td className="py-3 text-center font-bold text-[11px]">
                            <span className={e.dateProchainEtalonnage && e.dateProchainEtalonnage < localDateStr() ? 'text-rose-600 font-black' : 'text-slate-900'}>
                              {e.dateProchainEtalonnage || '—'}{e.dateProchainEtalonnage && e.dateProchainEtalonnage < localDateStr() ? ' · ÉCHU' : ''}
                            </span>
                          </td>
                          <td className="py-3 text-center">
                            <span className={`px-2 py-0.5 rounded-lg text-[9px] font-black uppercase tracking-wider ${
                              e.conforme ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                            }`}>
                              {e.conforme ? 'CONFORME' : 'NON CONFORME'}
                            </span>
                          </td>
                          <td className="py-3 text-right">
                            <div className="flex items-center justify-end gap-1.5">
                              <button
                                type="button"
                                disabled={!canEditSettingFor(e.site)}
                                onClick={() => {
                                  setEditingEquipementId(e.id);
                                  setEquipementFormError(null);
                                  setEquipementFormData({
                                    nom: e.nom,
                                    type: e.type,
                                    site: e.site,
                                    dateDernierEtalonnage: e.dateDernierEtalonnage,
                                    dateProchainEtalonnage: e.dateProchainEtalonnage,
                                    certificatUrl: e.certificatUrl || '',
                                    conforme: e.conforme,
                                    usageEnvironnemental: e.usageEnvironnemental ?? false
                                  });
                                  setShowEquipementModal(true);
                                }}
                                className="p-1.5 text-slate-500 hover:text-slate-900 hover:bg-slate-100 rounded-lg transition cursor-pointer"
                                title="Modifier"
                              >
                                <Edit2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* Modal Ajout/Édition Équipement */}
          {showEquipementModal && (
            <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
              <div className="bg-white rounded-[2.5rem] p-6 max-w-lg w-full space-y-5 border border-slate-100 shadow-2xl animate-fade-in">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <Cpu className="w-4 h-4 text-amber-600" />
                    <h3 className="text-xs font-black uppercase text-slate-900 tracking-wider">
                      {editingEquipementId ? "Modifier l'Équipement d'Étalonnage" : "Nouvel Équipement d'Étalonnage"}
                    </h3>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setShowEquipementModal(false);
                      setEditingEquipementId(null);
                      setEquipementFormError(null);
                    }}
                    className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {equipementFormError && (
                  <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold text-rose-700">
                    {equipementFormError}
                  </div>
                )}

                <form onSubmit={handleSaveEquipement} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] font-black text-slate-500 uppercase">Désignation de l'équipement</label>
                    <input
                      type="text"
                      required
                      value={equipementFormData.nom}
                      onChange={(e) => setEquipementFormData({ ...equipementFormData, nom: e.target.value })}
                      placeholder="Ex: Poussièromètre optique Casella Microdust Pro"
                      className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Type d'équipement</label>
                      <select
                        value={equipementFormData.type}
                        onChange={(e) => setEquipementFormData({ ...equipementFormData, type: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                      >
                        <option value="DETECTEUR_4GAZ">Détecteur 4-Gaz Portatif (CO/NO2/O2/H2S)</option>
                        <option value="ANEMOMETRE">Anémomètre d'Aérage Minier</option>
                        <option value="SONOMÈTRE">Sonomètre Intégrateur</option>
                        <option value="POUSSIEROMETRE">Poussièromètre (Mesure poussières TSP)</option>
                        <option value="AUTRE">Autre Instrument de Mesure</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Site d'affectation</label>
                      <select
                        value={equipementFormData.site}
                        onChange={(e) => setEquipementFormData({ ...equipementFormData, site: e.target.value as any })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                      >
                        {isSuperAdmin && <option value="TOUS">TOUS LES SITES (Groupe)</option>}
                        {visibleSites.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Case Utilisé pour la surveillance environnementale */}
                  <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-2xl">
                    <label className="flex items-center gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={equipementFormData.usageEnvironnemental}
                        onChange={(e) => setEquipementFormData({ ...equipementFormData, usageEnvironnemental: e.target.checked })}
                        className="w-4 h-4 text-emerald-600 rounded focus:ring-emerald-500 cursor-pointer"
                      />
                      <span className="text-xs font-black text-emerald-950 uppercase tracking-tight">
                        Utilisé pour la surveillance environnementale
                      </span>
                    </label>
                    <p className="text-[11px] text-emerald-800 pl-6.5 font-medium mt-1">
                      Cocher si cet appareil sert à la surveillance environnementale (ISO 14001 Clause 9.1).
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Dernier Étalonnage</label>
                      <input
                        type="date"
                        required
                        value={equipementFormData.dateDernierEtalonnage}
                        onChange={(e) => setEquipementFormData({ ...equipementFormData, dateDernierEtalonnage: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[10px] font-black text-slate-500 uppercase">Prochaine Échéance</label>
                      <input
                        type="date"
                        required
                        value={equipementFormData.dateProchainEtalonnage}
                        onChange={(e) => setEquipementFormData({ ...equipementFormData, dateProchainEtalonnage: e.target.value })}
                        className="w-full bg-slate-50 border border-slate-200 rounded-xl p-2.5 text-xs font-bold"
                      />
                    </div>
                  </div>

                  <div className="flex items-center gap-2 p-2 bg-slate-50 rounded-xl">
                    <input
                      type="checkbox"
                      id="eqConformeCheck"
                      checked={equipementFormData.conforme}
                      onChange={(e) => setEquipementFormData({ ...equipementFormData, conforme: e.target.checked })}
                      className="w-4 h-4 text-amber-600 rounded cursor-pointer"
                    />
                    <label htmlFor="eqConformeCheck" className="text-xs font-bold text-slate-800 cursor-pointer">
                      Certificat d'étalonnage conforme / dans les tolérances
                    </label>
                  </div>

                  <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100">
                    <button
                      type="button"
                      onClick={() => {
                        setShowEquipementModal(false);
                        setEditingEquipementId(null);
                        setEquipementFormError(null);
                      }}
                      className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold"
                    >
                      Annuler
                    </button>
                    <button
                      type="submit"
                      className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all cursor-pointer"
                    >
                      {editingEquipementId ? 'Mettre à jour' : "Enregistrer l'Équipement"}
                    </button>
                  </div>
                </form>
              </div>
            </div>
          )}
        </fieldset>
      )}

      {activeTab === "CHANTIERS" && (
        <EnvSatisfactionPanel user={user} onLog={logParam} onSuccess={apresPanneau} />
      )}
      {activeTab === "CHANTIERS" && (
        <AttachementsPanel user={user} onLog={logParam} onSuccess={apresPanneau} />
      )}
      {activeTab === "CHANTIERS" && (
        <ContratsClientPanel user={user} onLog={logParam} onSuccess={apresPanneau} />
      )}
      {activeTab === "CHANTIERS" && (
        <BiensClientPanel user={user} onLog={logParam} onSuccess={apresPanneau} />
      )}
      {activeTab === "CHANTIERS" && (
        <EnlevementsDechetsPanel user={user} onLog={logParam} onSuccess={apresPanneau} />
      )}
      {activeTab === "CHANTIERS" && (
        <ProgrammeAuditPanel user={user} onLog={logParam} onSuccess={showToast} />
      )}
      {activeTab === "CHANTIERS" && isSuperAdmin && renderParamJournal(["SEUIL", "EQUIPEMENT", "CONFIG_SITE", "ENVIRONNEMENT", "SATISFACTION", "ATTACHEMENT", "CONTRAT_CLIENT", "BIEN_CLIENT", "ENLEVEMENT_DECHET", "PROGRAMME_AUDIT"], "param-journal-sites")}

      {/* Tab 5: Messagerie Officielle (Fully functional Composer or Inbox based on roles) */}
      {activeTab === "MESSAGERIE" && isSuperAdmin && (
        <div className="space-y-6">
          {/* Sous-navigation: Messages internes vs Communications externes (§7.4) */}
          <div className="flex gap-2 p-1.5 bg-slate-100/80 rounded-2xl w-fit">
            <button
              type="button"
              onClick={() => setCommSubTab('INTERNE')}
              className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                commSubTab === 'INTERNE'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Messages Officiels (Interne §7.4.2)
            </button>
            <button
              type="button"
              onClick={() => setCommSubTab('EXTERNE')}
              className={`px-4 py-2 text-xs font-black uppercase tracking-wider rounded-xl transition-all cursor-pointer ${
                commSubTab === 'EXTERNE'
                  ? 'bg-emerald-600 text-white shadow-xs'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Communications Externes (§7.4.3)
            </button>
          </div>

          {commSubTab === 'EXTERNE' ? (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
              {/* Formulaire Communication Externe */}
              <div className="lg:col-span-5 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-dashed border-slate-150">
                  <div className="p-2.5 bg-emerald-50 rounded-xl text-emerald-600">
                    <Megaphone className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">COMMUNICATION EXTERNE</h3>
                    <p className="text-[9px] font-bold text-emerald-600 uppercase">ISO 14001 §7.4.3 & Décision Consignée</p>
                  </div>
                </div>

                <form onSubmit={handleSaveCommExterne} className="space-y-4">
                  {/* Site */}
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Site Exploitation</span>
                    <select
                      value={commSite}
                      disabled={!!lockedSite}
                      onChange={(e) => setCommSite(e.target.value as any)}
                      className="w-full text-xs font-bold px-3 py-2.5 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                    >
                      <option value="" disabled>— Choisir le site —</option>
                      {visibleSites.map(s => (
                        <option key={s} value={s}>{s}</option>
                      ))}
                    </select>
                  </div>

                  {/* Date */}
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Date</span>
                    <input
                      type="date"
                      value={commDate}
                      onChange={(e) => setCommDate(e.target.value)}
                      className="w-full text-xs font-bold px-3 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                    />
                  </div>

                  {/* Norme */}
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Périmètre / Norme ISO</span>
                    <select
                      value={commNorme}
                      onChange={(e) => setCommNorme(e.target.value as any)}
                      className="w-full text-xs font-bold px-3 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                    >
                      <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
                      <option value="SECURITE">SST (ISO 45001)</option>
                      <option value="QUALITE">Qualité (ISO 9001)</option>
                      <option value="MULTIPLE">Intégré QSE / Multi-normes</option>
                    </select>
                  </div>

                  {/* Sens */}
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Sens de la communication</span>
                    <select
                      data-testid="comm-sens"
                      value={commSens}
                      onChange={(e) => setCommSens(e.target.value as 'ENVOYEE' | 'RECUE')}
                      className="w-full text-xs font-bold px-3 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                    >
                      <option value="ENVOYEE">Envoyée par Hydromines (ISO 14001 §7.4.3)</option>
                      <option value="RECUE">Reçue d'une partie intéressée (ISO 14001 §7.4.1)</option>
                    </select>
                  </div>

                  {/* Destinataire */}
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">{commSens === 'RECUE' ? 'Partie externe émettrice' : 'Destinataire Externe'}</span>
                    <select
                      value={commDestinataire}
                      onChange={(e) => setCommDestinataire(e.target.value as any)}
                      className="w-full text-xs font-bold px-3 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                    >
                      <option value="DONNEUR_ORDRE">Donneur d'ordre / Client minier</option>
                      <option value="AUTORITE">Autorité de tutelle / Administration</option>
                      <option value="AUTRE">Autre partie intéressée externe</option>
                    </select>
                  </div>

                  {categorieClientRequise && (
                    <div className="space-y-1" data-testid="comm-categorie-client-bloc">
                      <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Catégorie de l'échange avec le client (ISO 9001 §8.2.1) *</span>
                      <select
                        data-testid="comm-categorie-client"
                        value={commCategorieClient}
                        onChange={(e) => setCommCategorieClient(e.target.value as any)}
                        className="w-full text-xs font-bold px-3 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                      >
                        <option value="">— Choisir —</option>
                        {CATEGORIES_COMM_CLIENT.map(c => <option key={c.id} value={c.id}>{c.label}</option>)}
                      </select>
                    </div>
                  )}

                  {commEnv && (
                    <div className="space-y-1" data-testid="comm-obligation-bloc">
                      <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Texte légal qui impose cette communication (ISO 14001 §7.4.3){commDestinataire === 'AUTORITE' && commSens !== 'RECUE' ? ' *' : ''}</span>
                      <select
                        data-testid="comm-obligation"
                        value={commObligationId}
                        onChange={(e) => setCommObligationId(e.target.value)}
                        className="w-full text-xs font-bold px-3 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                      >
                        <option value="">— Aucun —</option>
                        {LAWS_DATA.filter(l => CATEGORIES_LOIS_ENV.includes(l.category)).map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
                      </select>
                      {commDestinataire === 'AUTORITE' && commSens !== 'RECUE' && (
                        <span className="block text-[10px] font-semibold text-slate-400">Une communication envoyée à l'autorité ne compte en 7.4 que si le texte qui l'impose est indiqué.</span>
                      )}
                    </div>
                  )}

                  {/* Objet */}
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Objet de la communication</span>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Suivi trimestriel de gestion des eaux d'exhaure"
                      value={commObjet}
                      onChange={(e) => setCommObjet(e.target.value)}
                      className="w-full text-xs font-bold px-3 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                    />
                  </div>

                  {/* Résumé */}
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Résumé & Contenu</span>
                    <textarea
                      required
                      rows={3}
                      placeholder="Détails de la communication ou justification de la décision..."
                      value={commResume}
                      onChange={(e) => setCommResume(e.target.value)}
                      className="w-full text-xs font-medium px-3 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                    />
                  </div>

                  {commSens === 'RECUE' && (
                    <div className="p-3 bg-blue-50/70 border border-blue-200 rounded-xl space-y-2" data-testid="comm-reponse-bloc">
                      <span className="block text-[9px] font-black uppercase tracking-widest text-blue-700">Réponse d'Hydromines (si déjà donnée — sinon, à consigner plus tard depuis la liste)</span>
                      <input
                        type="date"
                        data-testid="comm-reponse-date"
                        value={commReponseDate}
                        onChange={(e) => setCommReponseDate(e.target.value)}
                        className="w-full text-xs font-bold px-3 py-2 bg-white border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                      />
                      <textarea
                        data-testid="comm-reponse-resume"
                        rows={2}
                        placeholder="Résumé de la réponse donnée (15 caractères minimum)"
                        value={commReponseResume}
                        onChange={(e) => setCommReponseResume(e.target.value)}
                        className="w-full text-xs font-medium px-3 py-2 bg-white border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                      />
                    </div>
                  )}

                  {/* Décision Consignée */}
                  <div className="p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl">
                    <label className="flex items-start gap-2.5 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={commDecisionConsignee}
                        onChange={(e) => setCommDecisionConsignee(e.target.checked)}
                        className="mt-0.5 w-4 h-4 rounded text-emerald-600 focus:ring-0"
                      />
                      <span className="text-xs font-bold text-emerald-950">
                        Décision de communiquer (ou non) consignée — utilisée par la clause 7.4 ISO 45001 ; non exigée par ISO 14001:2026 §7.4.3
                      </span>
                    </label>
                  </div>

                  <button
                    type="submit"
                    disabled={isSavingComm}
                    className="w-full py-3.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-wider transition-all cursor-pointer shadow-md"
                  >
                    {isSavingComm ? "Enregistrement..." : "Consigner la communication externe"}
                  </button>
                </form>
              </div>

              {/* Registre Communications Externes col-span-7 */}
              <div className="lg:col-span-7 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center justify-between pb-3 border-b border-dashed border-slate-150">
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">REGISTRE DES COMMUNICATIONS EXTERNES</h3>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Traçabilité ISO 14001 §7.4</p>
                  </div>
                  <span className="px-3 py-1 bg-emerald-50 text-emerald-700 border border-emerald-200 rounded-lg text-[9px] font-mono font-black">
                    {commList.length} ENREGISTREMENT(S)
                  </span>
                </div>

                {commList.length === 0 ? (
                  <div className="text-center py-20 border border-dashed border-slate-150 rounded-[2rem] bg-slate-50/50">
                    <p className="text-xs text-slate-500 font-bold uppercase">Aucune communication externe enregistrée</p>
                  </div>
                ) : (
                  <div className="space-y-3 max-h-[550px] overflow-y-auto pr-1">
                    {commList.map((comm) => (
                      <div key={comm.id} className="p-4 rounded-2xl border border-slate-100 bg-slate-50/30 space-y-2">
                        <div className="flex items-center justify-between">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="px-2 py-0.5 bg-slate-900 text-white rounded text-[8px] font-black uppercase font-mono">
                              {comm.site}
                            </span>
                            <span className="px-2 py-0.5 bg-emerald-100 text-emerald-800 border border-emerald-200 rounded text-[8px] font-black uppercase font-mono">
                              {comm.norme}
                            </span>
                            <span className="px-2 py-0.5 bg-blue-100 text-blue-800 rounded text-[8px] font-black uppercase font-mono">
                              {comm.destinataire}
                            </span>
                            <span className={`px-2 py-0.5 rounded text-[8px] font-black uppercase font-mono ${comm.sens === 'RECUE' ? 'bg-amber-100 text-amber-800' : 'bg-slate-100 text-slate-700'}`}>
                              {comm.sens === 'RECUE' ? 'Reçue' : 'Envoyée'}
                            </span>
                            {comm.categorieClient && (
                              <span className="px-2 py-0.5 rounded text-[8px] font-black uppercase font-mono bg-indigo-100 text-indigo-800">
                                §8.2.1 {CATEGORIES_COMM_CLIENT.find(c => c.id === comm.categorieClient)?.label.split(' (')[0] || comm.categorieClient}
                              </span>
                            )}
                            {comm.decisionConsignee && (
                              <span className="px-2 py-0.5 bg-emerald-600 text-white rounded text-[8px] font-black uppercase">
                                ✓ Décision Consignée
                              </span>
                            )}
                          </div>
                          <span className="text-[9px] font-mono text-slate-400 font-bold">{comm.date}</span>
                        </div>
                        <h4 className="text-xs font-bold text-slate-900 uppercase">{comm.objet}</h4>
                        <p className="text-xs text-slate-600 whitespace-pre-wrap">{comm.resume}</p>
                        {comm.sens === 'RECUE' && comm.reponseDate && (
                          <div className="p-2 bg-emerald-50 border border-emerald-200 rounded-lg text-xs text-emerald-900">
                            <strong>Réponse du {comm.reponseDate} :</strong> {comm.reponseResume}
                          </div>
                        )}
                        {comm.sens === 'RECUE' && !comm.reponseDate && (
                          reponseEditId === comm.id ? (
                            <div className="p-2 bg-blue-50 border border-blue-200 rounded-lg space-y-2" data-testid="comm-reponse-edit">
                              <input type="date" data-testid="comm-reponse-edit-date" value={reponseEditDate} onChange={(e) => setReponseEditDate(e.target.value)} className="w-full text-xs font-bold px-3 py-2 bg-white border border-slate-100 rounded-xl" />
                              <textarea data-testid="comm-reponse-edit-resume" rows={2} placeholder="Résumé de la réponse donnée (15 caractères minimum)" value={reponseEditResume} onChange={(e) => setReponseEditResume(e.target.value)} className="w-full text-xs font-medium px-3 py-2 bg-white border border-slate-100 rounded-xl" />
                              <div className="flex gap-2 justify-end">
                                <button type="button" onClick={() => setReponseEditId(null)} className="text-[9px] text-slate-500 font-bold uppercase cursor-pointer">Annuler</button>
                                <button type="button" data-testid="comm-reponse-edit-save" onClick={() => handleSaveReponseComm(comm)} className="text-[9px] text-blue-700 font-black uppercase cursor-pointer">Enregistrer la réponse</button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between p-2 bg-amber-50 border border-amber-200 rounded-lg">
                              <span className="text-[10px] font-bold text-amber-800 uppercase">Réponse non consignée</span>
                              <button type="button" data-testid="comm-reponse-open" onClick={() => { setReponseEditId(comm.id); setReponseEditDate(localDateStr()); setReponseEditResume(''); }} className="text-[9px] text-blue-700 font-black uppercase cursor-pointer">Consigner la réponse</button>
                            </div>
                          )
                        )}
                        <div className="flex justify-end pt-1">
                          <button
                            type="button"
                            onClick={() => handleDeleteCommExterne(comm.id)}
                            className="text-[9px] text-red-600 hover:text-red-800 font-bold uppercase cursor-pointer"
                          >
                            Supprimer
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : user && ((user.role as any) === 'SUPER_ADMIN' || user.role === 'ADMIN_HSE' || (user as any).actualRole === 'SUPER_ADMIN' || (user as any).actualRole === 'ADMIN') ? (
            // ADMIN SENDER VIEW
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start text-left">
              {/* Compose Form col-span-5 */}
              <div className="lg:col-span-5 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
                <div className="flex items-center gap-3 pb-3 border-b border-dashed border-slate-150">
                  <div className="p-2.5 bg-red-50 rounded-xl text-[#E82127]">
                    <Megaphone className="w-5 h-5 animate-bounce" />
                  </div>
                  <div>
                    <h3 className="text-xs font-black uppercase text-slate-800 tracking-wider">DIFFUSION SÉCURISÉE</h3>
                    <p className="text-[9px] font-bold text-[#E82127] uppercase">Messagerie Officielle Tracée</p>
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
                      placeholder="Ex: Arrêt immédiat de la purge manuelle"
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
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Degré de Priorité</span>
                    <div className="grid grid-cols-3 gap-2">
                      {[
                        { val: "INFO", label: "INFO", color: "border-blue-200 text-blue-600 bg-blue-50/50", active: "bg-blue-600 border-blue-600 text-white shadow-sm" },
                        { val: "URGENT", label: "URGENT", color: "border-amber-200 text-amber-600 bg-amber-50/50", active: "bg-amber-600 border-amber-600 text-white shadow-sm" },
                        { val: "CRITIQUE", label: "🚨 CRITIQUE", color: "border-red-200 text-red-600 bg-red-50/50 animate-pulse", active: "bg-red-600 border-red-600 text-white shadow-sm animate-pulse" },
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

                  {/* Norme / Périmètre ISO */}
                  <div className="space-y-1">
                    <span className="block text-[9px] font-black uppercase tracking-widest text-slate-400">Périmètre / Norme ISO (§7.4)</span>
                    <select
                      value={msgNorme}
                      onChange={(e) => setMsgNorme(e.target.value as any)}
                      className="w-full text-xs font-bold px-3 py-2 bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:border-hydro"
                    >
                      <option value="SECURITE">SST (ISO 45001)</option>
                      <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
                      <option value="QUALITE">Qualité (ISO 9001)</option>
                      <option value="MULTIPLE">Intégré QSE / Multi-normes</option>
                    </select>
                  </div>

                  {(msgNorme === 'ENVIRONNEMENT' || msgNorme === 'MULTIPLE') && (
                    <label className="flex items-start gap-2 p-3 bg-emerald-50/70 border border-emerald-200 rounded-xl cursor-pointer" data-testid="msg-resultats-bloc">
                      <input data-testid="msg-resultats" type="checkbox" checked={msgResultats} onChange={(e) => setMsgResultats(e.target.checked)} className="mt-0.5 w-4 h-4" />
                      <span className="text-[11px] font-semibold text-emerald-900">Ce message communique les résultats de la performance environnementale du mois (relevés, écarts aux seuils, objectifs) — ISO 14001 §9.1.1</span>
                    </label>
                  )}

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
                      placeholder="Saisissez les consignes impératives..."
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
                        DIFFUSER LE MESSAGE TRACÉ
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
                    <p className="text-[9px] font-bold text-slate-400 uppercase">Suivi en temps réel des accusés de lecture</p>
                  </div>
                  <span className="px-3 py-1 bg-slate-50 border rounded-lg text-[9px] font-mono font-black text-slate-500">
                    {messagesOfficiels.length} MESSAGES
                  </span>
                </div>

                {messagesOfficiels.length === 0 ? (
                  <div className="text-center py-24 border border-dashed border-slate-150 rounded-[2rem] bg-slate-50/50">
                    <MessageSquare className="w-10 h-10 text-slate-300 mx-auto mb-2" />
                    <p className="text-xs text-slate-500 font-bold uppercase">Aucun message envoyé actuellement</p>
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
                              Réponses ({messagesReponses.filter(r => r.messageId === msg.id).length})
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
                                  <span className="text-[9px] font-black uppercase text-slate-600 tracking-wider">Statut Détaillé par Agent</span>
                                  <span className="text-[8.5px] font-mono font-black text-slate-500">CONCERNÉS: {totalConcerned}</span>
                                </div>
                                
                                {activeOnSite.length === 0 ? (
                                  <p className="text-[9px] font-black uppercase text-center text-slate-400 py-3">Aucun agent configuré pour ce périmètre</p>
                                ) : (
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-1.5 max-h-48 overflow-y-auto pr-1">
                                    {activeOnSite.map((acc) => {
                                      const lu = msg.lu?.includes(acc.uid);
                                      return (
                                        <div key={acc.uid} className="flex items-center justify-between p-2 rounded-xl bg-slate-50/50 border border-slate-100">
                                          <div className="min-w-0">
                                            <p className="text-[9px] font-black uppercase text-slate-700 truncate">{acc.name || acc.email}</p>
                                            <p className="text-[8px] font-semibold text-slate-400 uppercase tracking-tight">{acc.role} • {acc.site}</p>
                                          </div>
                                          {lu ? (
                                            <span className="px-2 py-0.5 bg-emerald-50 border border-emerald-200 text-emerald-700 text-[7.5px] font-mono font-black rounded-md shrink-0">
                                              LU ✓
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

                          {/* Option A: Panel Réponses Reçues */}
                          <AnimatePresence>
                            {activeRepliesMsgId === msg.id && (
                              <motion.div
                                initial={{ opacity: 0, height: 0 }}
                                animate={{ opacity: 1, height: "auto" }}
                                exit={{ opacity: 0, height: 0 }}
                                className="overflow-hidden border-t border-slate-100 pt-3 space-y-2 text-left"
                              >
                                <div className="flex justify-between items-center bg-slate-50 px-3 py-1.5 rounded-xl border border-dashed border-slate-150">
                                  <span className="text-[9px] font-black uppercase text-slate-600 tracking-wider">Réponses reçues des Mineurs</span>
                                  <span className="text-[8.5px] font-mono font-black text-slate-500">TOTAL: {messagesReponses.filter(r => r.messageId === msg.id).length}</span>
                                </div>

                                {messagesReponses.filter(r => r.messageId === msg.id).length === 0 ? (
                                  <div className="text-center py-6 border border-dashed border-slate-150 rounded-2xl bg-slate-50/50">
                                    <MessageSquare className="w-5 h-5 text-slate-300 mx-auto mb-1" />
                                    <p className="text-[9px] text-slate-400 font-bold uppercase">Aucune réponse écrite pour cette directive</p>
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
                                              <span>{rep.userName} • {rep.userSite}</span>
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
                  {messagesOfficiels.length} REÇUS
                </span>
              </div>

              {messagesOfficiels.length === 0 ? (
                <div className="text-center py-24 border border-dashed border-slate-150 rounded-[2rem] bg-slate-50/50">
                  <MessageSquare className="w-12 h-12 text-slate-300 mx-auto mb-3" />
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-tight">Aucun message officiel</h4>
                  <p className="text-[10px] text-slate-500 font-medium max-w-sm mx-auto mt-1 text-center">
                    Les directives et alertes critiques adressées à votre site s'afficheront en temps réel dans cet onglet.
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
                                if (onSuccess) onSuccess("✓ Lecture validée");
                              }}
                              className="px-3.5 py-1.5 bg-slate-900 hover:bg-black text-white rounded-lg text-[9px] font-black uppercase tracking-wider cursor-pointer flex items-center gap-1.5 transition-all shadow-xs"
                            >
                              <CheckCircle className="w-3.5 h-3.5 text-emerald-400" />
                              ACCUSER RÉCEPTION
                            </button>
                          )}
                          {hasRead && (
                            <span className="text-[9px] text-emerald-600 font-black uppercase tracking-widest font-mono flex items-center gap-1 select-none">
                              ✓ Lu & Validé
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

      {activeTab === "MESSAGERIE" && isSuperAdmin && commSubTab === "EXTERNE" && renderParamJournal(["COMMUNICATION"], "param-journal-comm")}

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
                DÉTECTION DES SAISIES ACTIVE
              </span>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Shield className="w-5 h-5 text-red-500 animate-pulse" />
                  <h3 className="text-sm font-mono tracking-widest text-slate-100 font-black uppercase">
                    EXCELLENCE • CYBER SHIELD
                  </h3>
                </div>
                <p className="text-[10px] text-slate-400 uppercase font-mono">
                  Console d'administration de cybersécurité opérationnelle en temps réel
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
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Menaces Détectées</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-mono font-black text-white">{totalThreats}</span>
                <span className="text-[9px] font-mono text-slate-400 font-bold">{securityThreats.filter(t => t.blocked).length} bloquée(s) · {securityThreats.filter(t => !t.blocked).length} tracée(s)</span>
              </div>
            </div>

            {/* Last 24h Alerts */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Alertes Récentes (24h)</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-mono font-black text-white">{threats24h.length}</span>
                {threats24h.length > 0 ? (
                  <span className="px-2 py-0.5 bg-red-950 border border-red-800 text-red-400 text-[8px] font-mono rounded animate-pulse">
                    ATTENTION ⚠️
                  </span>
                ) : (
                  <span className="text-[9px] font-mono text-slate-500 font-medium">Aucune</span>
                )}
              </div>
            </div>

            {/* Critical/High Threats */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Niveau Élevé / Critique</span>
              <div className="flex items-baseline justify-between">
                <span className="text-3xl font-mono font-black text-red-500">{criticalThreats}</span>
                <span className="text-[9px] font-mono text-red-500 font-bold">RISQUE SÉCURITÉ</span>
              </div>
            </div>

            {/* Most Targeted Field */}
            <div className="bg-slate-950 rounded-3xl p-5 border border-slate-900 flex flex-col justify-between h-32 min-w-0">
              <span className="text-[9px] font-mono tracking-wider text-slate-400 uppercase font-bold">Champ le Plus Visé</span>
              <div className="space-y-0.5">
                <p className="text-xs font-mono font-black text-amber-500 truncate">{mostTargetedField}</p>
                <p className="text-[8px] font-mono text-slate-500 uppercase">{maxFieldCount} tentatives détectées</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            {/* Threat Logger Panel (col-span-8) */}
            <div className="lg:col-span-8 bg-white p-6 rounded-[2.5rem] border border-slate-100 shadow-sm space-y-4">
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pb-3 border-b border-dashed">
                <div>
                  <h4 className="text-xs font-black uppercase text-slate-800 tracking-wider">LOG DES TENTATIVES DE PIRATAGE</h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">Tracé immuable des requêtes de menaces interceptées</p>
                </div>

                {/* Filters */}
                <div className="flex items-center gap-2">
                  <select 
                    value={threatFilterSeverity} 
                    onChange={(e) => setThreatFilterSeverity(e.target.value)}
                    className="bg-slate-50 border px-2.5 py-1.5 rounded-lg text-[9px] font-bold text-slate-700"
                  >
                    <option value="TOUS">GRAVITÉ (TOUS)</option>
                    <option value="CRITICAL">CRITIQUE</option>
                    <option value="HIGH">ÉLEVÉ</option>
                    <option value="MEDIUM">MOYEN</option>
                    <option value="LOW">BAS</option>
                  </select>
                </div>
              </div>

              {filteredThreats.length === 0 ? (
                <div className="text-center py-24 border border-dashed rounded-[2rem] bg-slate-50/50">
                  <ShieldCheck className="w-10 h-10 text-emerald-400 mx-auto mb-2" />
                  <p className="text-xs font-black uppercase text-slate-500">Aucun incident de sécurité enregistré</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-500">
                    <thead>
                      <tr className="border-b uppercase text-[9px] font-black tracking-widest text-slate-400">
                        <th className="py-2.5">Date / Heure</th>
                        <th>Type / Champ</th>
                        <th>Utilisateur</th>
                        <th>Gravité</th>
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
                      placeholder="Ex: Tentatives de script XSS répétés..."
                      value={banReason}
                      onChange={(e) => setBanReason(e.target.value)}
                      className="w-full px-3 py-2 bg-slate-50 border rounded-xl"
                    />
                  </div>

                  <button 
                    type="submit"
                    className="w-full py-3 bg-red-600 hover:bg-red-700 text-white font-black uppercase tracking-widest rounded-xl text-[9px] cursor-pointer"
                  >
                    Bannir et Forcer Déconnexion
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
                            Réhabiliter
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
                <p className="text-[9px] font-bold text-slate-400 uppercase">Enregistrements détaillés des traces d'audit géographiques et de profils matériels</p>
              </div>
            </div>

            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs text-slate-500 font-mono">
                <thead>
                  <tr className="border-b uppercase text-[9px] font-black tracking-widest text-slate-400">
                    <th className="py-2.5">Date / Heure</th>
                    <th>Action / Événement</th>
                    <th>Email</th>
                    <th>Fuseau Horaire / Langue</th>
                    <th>Système / Résolution</th>
                  </tr>
                </thead>
                <tbody className="divide-y font-mono text-[10px]">
                  {auditLogs.slice(0, 15).map((log) => {
                    const date = log.timestamp?.toDate ? log.timestamp.toDate() : new Date(log.timestamp);
                    const suspiciousFlag = log.sessionInfo?.suspiciousDetails || log.suspiciousFlag;
                    return (
                      <tr key={log.id} className={`hover:bg-slate-50/50 ${suspiciousFlag ? 'bg-red-50/50' : ''}`}>
                        <td className="py-2.5 text-slate-700">
                          {date.toLocaleString("fr-FR", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", second: "2-digit" })}
                        </td>
                        <td>
                          <div>
                            <span className="font-bold text-slate-800 uppercase">{log.action || "CONNEXION"}</span>
                            {suspiciousFlag && (
                              <span className="ml-2 px-1.5 py-0.5 bg-red-600 text-white rounded text-[8px] font-sans font-black">
                                🚨 SUSPECT: {suspiciousFlag}
                              </span>
                            )}
                          </div>
                        </td>
                        <td className="text-slate-650 font-semibold">{log.email}</td>
                        <td>
                          <div className="text-[9px]">
                            <p>{log.deviceInfo?.timezone || "non renseigné"}</p>
                            <p className="text-slate-400">{log.deviceInfo?.language || "non renseigné"}</p>
                          </div>
                        </td>
                        <td>
                          <div className="text-[9px]">
                            <p className="text-slate-650 truncate max-w-xs">{log.deviceInfo?.platform || (typeof log.deviceInfo === "string" ? log.deviceInfo : "non renseigné")}</p>
                            <p className="text-slate-400">{log.deviceInfo?.screenResolution || "non renseigné"}</p>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <p className="text-[8px] text-slate-400 font-mono mt-2 uppercase">* Seuls les 15 derniers événements d'audit sont affichés pour de meilleures performances</p>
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
                    × FERMER
                  </button>
                </div>
                
                <div className="p-6 overflow-y-auto space-y-4 text-left text-xs leading-relaxed">
                  <div className="grid grid-cols-2 gap-4 border-b border-slate-900 pb-4">
                    <div>
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider">Identifiant Menace</p>
                      <p className="text-slate-100 font-black">{selectedThreatDetails.id}</p>
                    </div>
                    <div>
                      <p className="text-slate-400 text-[9px] uppercase tracking-wider">Gravité de la menace</p>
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
                    <p className="text-slate-400 text-[9px] uppercase tracking-wider">Charge Utile Brute Interceptée (RAW)</p>
                    <div className="bg-red-950/20 text-red-400 p-3 rounded-xl border border-red-950 font-mono text-[10px] break-all max-h-40 overflow-y-auto">
                      {selectedThreatDetails.rawValue}
                    </div>
                  </div>

                  <div className="border-b border-slate-900 pb-4 space-y-1">
                    <p className="text-slate-400 text-[9px] uppercase tracking-wider">Version Assainie Sécurisée (SANITIZED)</p>
                    <div className="bg-slate-900 text-slate-300 p-3 rounded-xl border border-slate-850 font-mono text-[10px] break-all">
                      {selectedThreatDetails.sanitizedValue || "[VIDE]"}
                    </div>
                  </div>

                  <div className="space-y-1">
                    <p className="text-slate-400 text-[9px] uppercase tracking-wider">Détails Système Appareil (USER AGENT)</p>
                    <p className="text-slate-400 text-[10px] bg-slate-900 p-2.5 rounded-xl border border-slate-850 truncate" title={selectedThreatDetails.deviceInfo}>
                      {selectedThreatDetails.deviceInfo}
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-slate-900 border-t border-slate-850 flex items-center justify-between text-[10px]">
                  <span className="text-slate-500">STATUT : {selectedThreatDetails.blocked ? "BLOQUÉE" : "TRACÉE (non bloquée)"}</span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        setBanEmail(selectedThreatDetails.userEmail);
                        setBanReason(`Suite à tentative de piratage ${selectedThreatDetails.threatType}`);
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
                SYNTHÈSE DES DONNÉES DE LA PLATEFORME
              </span>
            </div>

            <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
              <div className="space-y-2">
                <div className="flex items-center gap-3">
                  <BrainCircuit className="w-6 h-6 text-indigo-650 animate-pulse" />
                  <h3 className="text-base font-black tracking-widest uppercase text-slate-900 leading-tight">
                    SUPERVISION INTERNE & SYNTHÈSE MULTI-SITE
                  </h3>
                </div>
                <p className="text-[11px] text-slate-500 uppercase tracking-wide max-w-2xl leading-relaxed">
                  SYNTHÈSE FACTUELLE DES ANOMALIES, ACTIONS ET ACTIVITÉ DES COMPTES, CALCULÉE À PARTIR DES DONNÉES ENREGISTRÉES
                </p>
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
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Sites Actifs</p>
                    <p className="text-sm font-black text-slate-800 leading-none">{IA_SITES.length} CHANTIERS</p>
                    <p className="text-[9px] text-slate-400 uppercase">{IA_SITES.join(", ")}</p>
                  </div>
                </div>

                {/* Metric 2 */}
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-3 transition-all hover:border-slate-200">
                  <div className="p-2.5 bg-indigo-50 rounded-xl text-indigo-600 shrink-0">
                    <Clock className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Vigilance Cumulée</p>
                    <p className="text-sm font-black text-slate-800 leading-none font-mono">
                      {totalActiveMinutes} MINS
                    </p>
                    <p className="text-[9px] text-slate-400 uppercase">Durée de connexion générale</p>
                  </div>
                </div>

                {/* Metric 3 */}
                <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm flex items-start gap-3 transition-all hover:border-slate-200">
                  <div className="p-2.5 bg-cyan-50 rounded-xl text-cyan-600 shrink-0">
                    <ShieldCheck className="w-5 h-5" />
                  </div>
                  <div className="space-y-1">
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Traces Enregistrées</p>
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
                    <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Menaces Détectées</p>
                    <p className="text-sm font-black text-rose-650 leading-none font-mono">
                      {totalThreatsDetected} ALERTE{totalThreatsDetected > 1 ? "S" : ""}
                    </p>
                    <p className="text-[9px] text-slate-400 uppercase font-bold text-rose-600">{securityThreats.filter(t => t.blocked).length} bloquée(s) · {securityThreats.filter(t => !t.blocked).length} tracée(s)</p>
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
                    SITUATION PAR SITE (DONNÉES ENREGISTRÉES)
                  </h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase">
                    Anomalies ouvertes, anomalies critiques et actions en retard, calculées à partir des données de la plateforme
                  </p>
                </div>

                {/* Sub-grid of sites */}
                <div className="space-y-4">
                  {IA_SITES.filter((sn) => visibleSites.includes(sn)).map((siteName) => {
                    const siteAnomalies = db.getAnomalies().filter(a => a.site === siteName && a.statut !== "RESOLU");
                    const today = localDateStr();
                    const lateActions = db.getPlanActions().filter(a => a.site === siteName && a.statut !== "TERMINE" && /^\d{4}-\d{2}-\d{2}/.test(a.delai || "") && (a.delai || "").slice(0, 10) < today).length;
                    const siteSensibilisations = db.getSensibilisations().filter(s => s.site === siteName);
                    const critCount = siteAnomalies.filter(a => a.criticite === "CRITIQUE" || a.criticite === "Haute").length;

                    return (
                      <div key={siteName} className="p-5 bg-slate-50/50 rounded-2xl border border-slate-100 hover:border-slate-200 transition-all space-y-3">
                        <div className="flex items-center justify-between border-b pb-2 border-slate-200/60">
                          <span className="text-xs font-black text-slate-800 uppercase tracking-widest flex items-center gap-1.5">
                            <span className="w-2.5 h-2.5 rounded-full bg-[#1A365D]"></span>
                            SITE : {siteName}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[8px] font-bold text-slate-600 uppercase">
                              {siteAnomalies.length} Anomalies ouvertes
                            </span>
                            <span className="px-2 py-0.5 bg-slate-100 border border-slate-200 rounded text-[8px] font-bold text-slate-600 uppercase">
                              {siteSensibilisations.length} Sensibilisations
                            </span>
                            {critCount > 0 && (
                              <span className="px-2 py-0.5 bg-red-100 border border-red-200 rounded text-[8px] font-black text-red-650 uppercase animate-pulse">
                                {critCount} Critiques ⚠️
                              </span>
                            )}
                          </div>
                        </div>

                        <ul className="text-xs space-y-1.5 text-slate-600 pl-1" data-testid={`ia-synthese-${siteName}`}>
                          <li><strong>{siteAnomalies.length}</strong> anomalie(s) ouverte(s), dont <strong>{critCount}</strong> critique(s) ou de criticité haute.</li>
                          <li><strong>{lateActions}</strong> action(s) du plan d'actions en retard (échéance dépassée, non terminées).</li>
                        </ul>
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
                      ACTIVITÉ DES COMPTES (ACTIONS TRACÉES & MINUTES)
                    </h4>
                    <p className="text-[9px] font-bold text-slate-400 uppercase">
                      Actions enregistrées dans le journal d'audit et minutes de connexion, par compte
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
                      {monthLabel(0)} (Ce mois)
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
                      {monthLabel(-1)} (Mois précédent)
                    </button>
                  </div>
                </div>

                <p className="text-[9px] font-bold text-slate-400 uppercase" data-testid="activite-note">
                  Les minutes de connexion sont cumulées depuis la création du compte : elles ne sont pas ventilées par mois. Aucun score ni classement n'est calculé.
                </p>

                <div className="overflow-x-auto text-xs text-slate-650">
                  <table className="w-full text-left">
                    <thead>
                      <tr className="border-b uppercase text-[9px] font-black text-slate-400 tracking-widest">
                        <th className="py-2.5">Nom d'Utilisateur</th>
                        <th>Email / Profil</th>
                        <th>Site</th>
                        <th>Minutes cumulées</th>
                        <th>Actions tracées</th>
                        <th>Alertes cyber</th>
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
                            return inLeaderboardPeriod(leaderboardMonthFilter, date);
                          });

                          const displayMin: number | null = leaderboardMonthFilter === "TOUS" ? totalMin : null;
                          const cyberCount = securityThreats.filter(t => 
                            t.userId === acc.uid || 
                            t.userEmail?.toLowerCase().trim() === acc.email?.toLowerCase().trim()
                          ).length;

                          return { 
                            ...acc, 
                            stats: { minutes: displayMin, actions: filteredLogsForScore.length, cyberCount } 
                          };
                        })
                        .sort((a, b) => (a.name || "").localeCompare(b.name || "", "fr"))
                        .map((acc) => {
                          const isSelected = selectedLeaderboardUser === acc.uid;

                          return (
                            <tr 
                              key={acc.uid} 
                              onClick={() => setSelectedLeaderboardUser(isSelected ? null : acc.uid)}
                              className={`cursor-pointer transition-all border-l-4 ${
                                isSelected 
                                  ? "bg-indigo-50 border-l-indigo-600 font-semibold" 
                                  : "hover:bg-slate-50/80 border-l-transparent"
                              }`}
                            >
                              <td className="py-3 text-slate-900 font-bold max-w-xs truncate">{acc.name || "Collaborateur"}</td>
                              <td className="font-mono text-[10px] text-slate-500">{acc.email || "—"}</td>
                              <td>
                                <span className="px-2 py-0.5 bg-slate-100 rounded text-[9px] font-bold uppercase text-slate-600 font-sans">
                                  {acc.site || "SMI"}
                                </span>
                              </td>
                              <td className="font-mono font-black text-slate-700">{acc.stats.minutes === null ? "—" : `${acc.stats.minutes} min`}</td>
                              <td className="font-mono font-bold text-indigo-650">{acc.stats.actions} actions</td>
                              <td className="font-mono font-bold text-slate-700">{acc.stats.cyberCount}</td>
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
                            return inLeaderboardPeriod(leaderboardMonthFilter, date);
                  });

                  const displayMin: number | null = leaderboardMonthFilter === "TOUS" ? totalMin : null;
                  const cyberCount = securityThreats.filter(t => 
                    t.userId === selectedUserAcc.uid || 
                    t.userEmail?.toLowerCase().trim() === selectedUserAcc.email?.toLowerCase().trim()
                  ).length;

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
                              RÉSUMÉ INTERNE : {selectedUserAcc.name || "Collaborateur"}
                            </h5>
                            <p className="text-[9px] font-bold text-slate-400 uppercase">
                              Email: {selectedUserAcc.email} | Site : {selectedUserAcc.site || "SMI"}
                            </p>
                          </div>
                        </div>

                        {/* Close button */}
                        <button 
                          type="button"
                          onClick={() => setSelectedLeaderboardUser(null)}
                          className="px-2.5 py-1 bg-white border border-slate-200 hover:bg-slate-100 rounded-xl text-[9px] font-black text-slate-500 hover:text-slate-900 transition-all flex items-center gap-1 cursor-pointer"
                        >
                          ✕ FERMER
                        </button>
                      </div>

                      {/* Detail blocks */}
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Période</p>
                          <p className="text-slate-800 text-sm font-black leading-none">{leaderboardMonthFilter === "TOUS" ? "Global" : leaderboardMonthFilter === "CE_MOIS" ? monthLabel(0) : monthLabel(-1)}</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Minutes cumulées</p>
                          <p className="text-slate-800 text-sm font-black font-mono leading-none">{displayMin === null ? "—" : `${displayMin} MIN`}</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Actions tracées</p>
                          <p className="text-slate-800 text-sm font-black font-mono leading-none">{filteredLogsForDetails.length} ACTIONS</p>
                        </div>
                        <div className="bg-white p-3.5 rounded-2xl border border-slate-100 shadow-xs space-y-1">
                          <p className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">Alertes cyber</p>
                          <p className="text-slate-800 text-sm font-black font-mono leading-none">{cyberCount}</p>
                        </div>
                      </div>

                      {/* Timeline of Logs */}
                      <div className="space-y-2">
                        <p className="text-[9px] font-black text-indigo-950 uppercase tracking-wider flex items-center gap-1">
                          <Activity className="w-3.5 h-3.5 text-indigo-650" />
                          HISTORIQUE COMPORTEMENTAL DE LA PÉRIODE ({filteredLogsForDetails.length}) :
                        </p>

                        {filteredLogsForDetails.length === 0 ? (
                          <div className="bg-white p-6 rounded-2xl border border-dashed border-slate-200 text-center text-[10px] text-slate-400 uppercase font-black">
                            Aucune trace enregistrée pour ce collaborateur sur la période sélectionnée.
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
                                      {log.details || "—"}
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
                          📋 BILAN EXCLUSIF DE L'EXPERT HSE SENIOR :
                        </p>
                        <p className="text-slate-600 leading-relaxed uppercase tracking-tight">
                          {userLogs.length >= 10
                            ? `Collaborateur ${selectedUserAcc.name} est un maillon fort de l'arbre comportemental d'EXCELLENCE. Excellence observée.`
                            : `Preuve d'implication modérée. Encourager des interventions opérationnelles régulières sur le terrain (causeries).`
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
                    TRAÇABILITÉ DES MOUVEMENTS DE SÉANCE
                  </h4>
                  <p className="text-[9px] font-bold text-slate-400 uppercase font-sans">
                    Parcours chronologique précis des actions de l'utilisateur de sa connexion à sa déconnexion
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
                        <option key={acc.uid} value={acc.uid}>{acc.name || "Collaborateur"} ({acc.email || "—"})</option>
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
                              {isThreatTyped ? "🚨 SAISIE SUSPECTE DÉTECTÉE" : log.action}
                              {log.suspiciousAlert === "HIGH" && <span className="text-red-650 lowercase text-[8px] animate-pulse">!cyber_shield!</span>}
                            </p>
                            <p className="text-slate-500 font-medium mb-1 break-all text-[11px] font-sans">
                              {log.email} • {log.suspicionReason || `Action HSE enregistrée sur la plateforme.`}
                            </p>
                            <div className="flex items-center gap-1 bg-slate-100 p-1.5 rounded-lg text-[9px] font-mono text-slate-500 truncate">
                              <Monitor className="w-3 h-3 text-slate-400 shrink-0" />
                              <span>{log.screenResolution || "non renseigné"} | {log.platform || "non renseigné"}</span>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>

            </div>

          </div>

          <div className="h-6" />
        </div>
      )}

      {confirmAction && (
        <div className="fixed inset-0 z-[300] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" data-testid="confirm-modal">
          <div className="bg-white rounded-[2rem] p-6 max-w-md w-full space-y-4 border border-slate-100 shadow-2xl">
            <h3 className="text-sm font-black uppercase text-slate-900 tracking-wider">{confirmAction.title}</h3>
            <p className="text-xs font-medium text-slate-600 leading-relaxed">{confirmAction.message}</p>
            <div className="flex items-center justify-end gap-3 pt-2">
              <button
                type="button"
                data-testid="confirm-cancel"
                onClick={() => setConfirmAction(null)}
                className="px-4 py-2 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold cursor-pointer"
              >
                Annuler
              </button>
              <button
                type="button"
                data-testid="confirm-ok"
                onClick={async () => {
                  const act = confirmAction;
                  setConfirmAction(null);
                  await act.onConfirm();
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl text-xs font-black uppercase tracking-wider cursor-pointer"
              >
                {confirmAction.confirmLabel}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTargetItem && (
        <DemandeSuppressionModal
          isOpen={!!deleteTargetItem}
          onClose={() => setDeleteTargetItem(null)}
          collection={deleteTargetItem.collection}
          recordId={deleteTargetItem.id}
          libelle={deleteTargetItem.libelle}
          site={deleteTargetItem.site}
          currentUser={user}
          onDirectDelete={deleteTargetItem.directDelete}
          onSuccess={(msg) => {
            showToast(msg);
            if (onSuccess) onSuccess(msg);
          }}
        />
      )}

      {/* TOAST NOTIFICATION */}
      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-50 flex items-center gap-2.5 px-4 py-3 bg-slate-900 text-white rounded-2xl shadow-2xl border border-slate-700/50 text-xs font-bold animate-in fade-in slide-in-from-bottom-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span>{toastMsg}</span>
        </div>
      )}

      {/* FOOTER PANE GAP */}
      <div className="h-6" />
    </div>
  );
}

// --- UTILS: COMPRESSION D'IMAGE POUR FIRESTORE ---
/**
 * Compresse une image Base64 en utilisant l'API Canvas de manière asynchrone.
 * Requis pour s'assurer que les documents Firestore ne dépassent jamais la limite physique de 1 Mo.
 */
export function compressImage(base64Str: string, maxWidth = 800, maxHeight = 600, quality = 0.7): Promise<string> {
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
