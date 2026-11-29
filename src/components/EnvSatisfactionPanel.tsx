import React, { useRef, useState } from "react";
import { Leaf, Smile } from "lucide-react";
import { lireFocusPreuve } from "../lib/focusPreuve";
import { db } from "../lib/db";
import { EnvMonitoring, RisqueRegistre, SatisfactionClientDonneurOrdre, Site, UserProfile } from "../types";
import { canWriteData, isSuperUser, lockedSiteOf } from "../lib/permissions";
import { ResponsableSelect } from "./ResponsableSelect";
import { storage } from "../lib/firebase";
import { ref as storageRef, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { CONTEXTES_RETOUR_CLIENT, APPRECIATIONS_RETOUR_CLIENT } from "../constants/retourClient";

const MAX_SCAN_MO = 10;

type Change = { field: string; oldVal: string | number; newVal: string | number };
type LogFn = (
  refType: "ENVIRONNEMENT" | "SATISFACTION",
  refId: string,
  site: string,
  libelle: string,
  changes: Change[]
) => void;

const ALL_SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

const localDateStr = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const localMonthStr = (d: Date = new Date()): string => localDateStr(d).slice(0, 7);

const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500";
const labelCls = "text-[10px] font-black text-slate-500 uppercase tracking-widest";

// Saisie des données environnementales et de la satisfaction client.
// Aucune valeur par défaut : toutes les mesures sont saisies par l'utilisateur.
export function EnvSatisfactionPanel({
  user,
  onLog,
  onSuccess,
}: {
  user: UserProfile;
  onLog: LogFn;
  onSuccess: (msg: string) => void;
}) {
  // Superadmin : tous les chantiers ; Responsable HSE / de site : leur chantier ; Direction : lecture seule
  const ownSite: Site | null = lockedSiteOf(user) || null;
  const isSuper = isSuperUser(user);
  const canWrite = canWriteData(user) && (isSuper || !!ownSite);
  const sitesAllowed: Site[] = ownSite ? [ownSite] : ALL_SITES;

  const [envSite, setEnvSite] = useState<string>(ownSite || "");
  const [envPeriode, setEnvPeriode] = useState("");
  const [eau, setEau] = useState("");
  const [gasoil, setGasoil] = useState("");
  const [sourceConso, setSourceConso] = useState("");
  const [arrosage, setArrosage] = useState<"" | "OUI" | "PARTIEL" | "NON">("");
  const [poussiereConstatee, setPoussiereConstatee] = useState<"" | "AUCUNE" | "PONCTUELLE" | "PERMANENTE">("");
  const [poussieres, setPoussieres] = useState("");
  const [poussieresSource, setPoussieresSource] = useState("");
  const [dechets, setDechets] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [motif, setMotif] = useState("");
  const [confirmeHausse, setConfirmeHausse] = useState(false);
  const [defResp, setDefResp] = useState("");
  const [defDelai, setDefDelai] = useState("");
  const [showDefaut, setShowDefaut] = useState(false);
  const [aspectId, setAspectId] = useState("");
  const [envError, setEnvError] = useState<string | null>(null);
  const [envList, setEnvList] = useState<EnvMonitoring[]>(() => db.getEnvMonitoring());

  const [satSite, setSatSite] = useState<string>(ownSite || "");
  const [clientSel, setClientSel] = useState("");
  const [clientNouveau, setClientNouveau] = useState("");
  const [typeSaisie, setTypeSaisie] = useState<"RETOUR" | "AUCUN_RETOUR">("RETOUR");
  const [periode, setPeriode] = useState("");
  const [dateRetour, setDateRetour] = useState("");
  const [contexte, setContexte] = useState<"" | keyof typeof CONTEXTES_RETOUR_CLIENT>("");
  const [donnePar, setDonnePar] = useState("");
  const [fonctionDonnePar, setFonctionDonnePar] = useState("");
  const [recuPar, setRecuPar] = useState(user.name || "");
  const [contenu, setContenu] = useState("");
  const [appreciation, setAppreciation] = useState<"" | keyof typeof APPRECIATIONS_RETOUR_CLIENT>("");
  const [pvReference, setPvReference] = useState("");
  const [scanUrl, setScanUrl] = useState("");
  const [scanNom, setScanNom] = useState("");
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [satResp, setSatResp] = useState("");
  const [satDelai, setSatDelai] = useState("");
  const [satEditingId, setSatEditingId] = useState<string | null>(null);
  const [satMotif, setSatMotif] = useState("");
  const draftSatId = useRef<string>(crypto.randomUUID());
  const [satError, setSatError] = useState<string | null>(null);
  const [voirToutSat, setVoirToutSat] = useState(() => Boolean(lireFocusPreuve())); // ouvert depuis la salle d'audit : liste complète
  const [voirToutEnv, setVoirToutEnv] = useState(false);
  const [satList, setSatList] = useState<SatisfactionClientDonneurOrdre[]>(() => db.getSatisfactionClients());

  // Clients du site (Paramètres). Le site est obligatoire : « TOUS » n'est pas un chantier (anciens enregistrements en lecture seule)
  const clientsSatSite: string[] = satSite && satSite !== "TOUS" ? db.getSiteConfig(satSite as Site).clients || [] : [];
  const clientSat = (clientSel === "__NOUVEAU__" || satSite === "TOUS" ? clientNouveau : clientSel).trim();

  // Aspects environnementaux du registre (§6.1.2) du site choisi, pour rattacher le relevé (§9.1)
  const aspectsDuSite: RisqueRegistre[] = envSite
    ? db.getRegistreRisques(envSite as Site).filter(
        (r) => (r.typeRisque === "ENVIRONNEMENT" || r.typeRisque === "MULTIPLE") && r.statut !== "OBSOLETE"
      )
    : [];
  const libelleAspect = (r: RisqueRegistre) =>
    [r.activiteConcernee, r.dangerIdentifie].filter(Boolean).join(" — ") || r.categorie;

  const num = (v: string): number | null => {
    if (v.trim() === "") return null;
    const n = Number(v.replace(",", "."));
    return Number.isFinite(n) ? n : null;
  };

  const periodeOf = (m: EnvMonitoring) => m.periode || (m.date || "").slice(0, 7);
  const MOIS_FUTUR = () => envPeriode > localMonthStr();

  // Déchets réellement enlevés sur le mois (registre des enlèvements) : à comparer aux déchets produits
  const dechetsEnleves = (site: string, per: string): number =>
    db.getEnlevementsDechets()
      .filter((x) => x.site === site && (x.date || "").startsWith(per) && (x.unite === undefined || x.unite === "KG"))
      .reduce((acc, x) => acc + (x.quantite ?? x.quantiteKg ?? 0), 0);

  const evalSite = envSite
    ? db.getEnvMonitoringEvaluation({ id: "x", site: envSite as Site, date: "", consommationEau: 0, consommationGasoil: 0, dechetsProduits: 0, poussieres: 0 })
    : null;

  const resetEnvForm = () => {
    setEnvPeriode(""); setEau(""); setGasoil(""); setSourceConso(""); setArrosage(""); setPoussiereConstatee("");
    setPoussieres(""); setPoussieresSource(""); setDechets(""); setAspectId(""); setEditingId(null); setMotif("");
    setConfirmeHausse(false); setDefResp(""); setDefDelai(""); setShowDefaut(false);
  };

  const startEdit = (m: EnvMonitoring) => {
    setEditingId(m.id); setEnvSite(m.site); setEnvPeriode(periodeOf(m));
    setEau(String(m.consommationEau)); setGasoil(String(m.consommationGasoil)); setSourceConso(m.sourceConsommations || "");
    setArrosage(m.arrosage || ""); setPoussiereConstatee(m.poussiereConstatee || "");
    setPoussieres(m.poussieres !== undefined ? String(m.poussieres) : ""); setPoussieresSource(m.poussieresSource || "");
    setDechets(String(m.dechetsProduits)); setAspectId(m.aspectEnvironnementalLie || "");
    setMotif(""); setConfirmeHausse(false); setDefResp(""); setDefDelai(""); setShowDefaut(false); setEnvError(null);
  };

  const submitEnv = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnvError(null);
    if (!envSite) return setEnvError("Le site est obligatoire.");
    if (!sitesAllowed.includes(envSite as Site)) return setEnvError("Vous ne pouvez saisir que pour votre site.");
    if (!envPeriode) return setEnvError("Le mois concerné est obligatoire.");
    if (MOIS_FUTUR()) return setEnvError("Le mois ne peut pas être dans le futur.");
    const vals = [num(eau), num(gasoil), num(dechets)];
    if (vals.some((v) => v === null)) return setEnvError("Eau, gasoil et déchets produits sont obligatoires (nombres).");
    if (vals.some((v) => (v as number) < 0)) return setEnvError("Les mesures ne peuvent pas être négatives.");
    if (sourceConso.trim().length < 3) return setEnvError("Indiquez la source des chiffres (compteur, bon de livraison, facture…).");
    if (!arrosage) return setEnvError("Indiquez si l'arrosage des galeries a été pratiqué.");
    if (!poussiereConstatee) return setEnvError("Indiquez la poussière constatée ce mois-ci.");
    let pouss: number | undefined;
    if (poussieres.trim() !== "") {
      const pv = num(poussieres);
      if (pv === null || pv < 0) return setEnvError("La mesure de poussières du donneur d'ordre doit être un nombre positif.");
      if (poussieresSource.trim().length < 3) return setEnvError("Indiquez la référence du rapport du donneur d'ordre pour la mesure de poussières.");
      pouss = pv;
    }
    if (aspectId && !aspectsDuSite.some((r) => r.id === aspectId)) {
      return setEnvError("L'aspect choisi n'appartient pas au registre de ce site.");
    }
    if (db.getEnvMonitoring().some((m) => m.id !== editingId && m.site === envSite && periodeOf(m) === envPeriode)) {
      return setEnvError("Un relevé existe déjà pour ce site et ce mois : utilisez « Corriger ».");
    }
    const [vEau, vGasoil, vDechets] = vals as number[];
    const prev = db.getEnvMonitoring()
      .filter((m) => m.id !== editingId && m.site === envSite && periodeOf(m) < envPeriode)
      .sort((a, b) => periodeOf(b).localeCompare(periodeOf(a)))[0];
    if (prev && !confirmeHausse) {
      const hausses: string[] = [];
      if (prev.consommationEau > 0 && vEau > 3 * prev.consommationEau) hausses.push("eau");
      if (prev.consommationGasoil > 0 && vGasoil > 3 * prev.consommationGasoil) hausses.push("gasoil");
      if (prev.dechetsProduits > 0 && vDechets > 3 * prev.dechetsProduits) hausses.push("déchets");
      if (hausses.length) return setEnvError(`Valeur plus de 3 fois supérieure au dernier relevé (${hausses.join(", ")}) : vérifiez, puis cochez la confirmation.`);
    }
    if (editingId && motif.trim().length < 5) return setEnvError("Indiquez le motif de la correction.");
    const old = editingId ? db.getEnvMonitoring().find((m) => m.id === editingId) : undefined;
    const rec: EnvMonitoring = {
      id: editingId || crypto.randomUUID(),
      site: envSite as Site,
      date: `${envPeriode}-01`,
      periode: envPeriode,
      consommationEau: vEau,
      consommationGasoil: vGasoil,
      sourceConsommations: sourceConso.trim(),
      arrosage: arrosage as EnvMonitoring["arrosage"],
      poussiereConstatee: poussiereConstatee as EnvMonitoring["poussiereConstatee"],
      ...(pouss !== undefined ? { poussieres: pouss, poussieresSource: poussieresSource.trim() } : {}),
      dechetsProduits: vDechets,
      ...(aspectId ? { aspectEnvironnementalLie: aspectId } : {}),
      ...(old?.anomalyId ? { anomalyId: old.anomalyId } : {}),
    };
    // Dépassement de seuil, arrosage non pratiqué ou poussière permanente : une anomalie est créée (ISO 14001 §10.2)
    const evalRes = db.getEnvMonitoringEvaluation(rec);
    const raisons: string[] = [...evalRes.depassements];
    if (rec.arrosage === "NON") raisons.push("Arrosage des galeries non pratiqué");
    if (rec.poussiereConstatee === "PERMANENTE") raisons.push("Poussière visible en permanence");
    const besoinAnomalie = raisons.length > 0 && !rec.anomalyId;
    if (besoinAnomalie && (!defResp.trim() || !defDelai)) {
      setShowDefaut(true);
      return setEnvError(`Point à traiter : ${raisons.join(" ; ")}. Indiquez le responsable et le délai de l'action.`);
    }
    if (besoinAnomalie && defDelai < localDateStr()) return setEnvError("Le délai de l'action ne peut pas être dans le passé.");
    const defect = besoinAnomalie ? {
      description: `Suivi environnemental ${rec.site} ${envPeriode} : ${raisons.join(" ; ")}`,
      zone: "Suivi environnemental",
      responsable: defResp.trim(),
      delai: defDelai,
      actionCorrective: [
        evalRes.depassements.length ? "Rechercher la cause du dépassement et ramener la consommation sous le seuil" : "",
        rec.arrosage === "NON" || rec.poussiereConstatee === "PERMANENTE" ? "Rétablir l'arrosage systématique des galeries" : "",
      ].filter(Boolean).join(" ; "),
      detecteur: user.name,
    } : undefined;
    try {
      let anomalie;
      if (editingId) {
        await db.updateEnvMonitoring(rec, defect).then((a) => { anomalie = a; });
        const labels: Record<string, string> = {
          periode: "Mois", consommationEau: "Eau (m³)", consommationGasoil: "Gasoil (L)", sourceConsommations: "Source des chiffres",
          arrosage: "Arrosage", poussiereConstatee: "Poussière constatée", poussieres: "Poussières donneur d'ordre (mg/m³)",
          poussieresSource: "Référence rapport poussières", dechetsProduits: "Déchets produits (kg)",
        };
        const changes: Change[] = Object.keys(labels)
          .filter((k) => String((old as any)?.[k] ?? "") !== String((rec as any)[k] ?? ""))
          .map((k) => ({ field: labels[k], oldVal: (old as any)?.[k] ?? "", newVal: (rec as any)[k] ?? "" }));
        changes.push({ field: "Motif de la correction", oldVal: "", newVal: motif.trim() });
        onLog("ENVIRONNEMENT", rec.id, rec.site, `Correction mesure environnement ${rec.site} ${envPeriode}`, changes);
      } else {
        anomalie = await db.addEnvMonitoring(rec, defect);
        onLog("ENVIRONNEMENT", rec.id, rec.site, `Mesure environnement ${rec.site} ${envPeriode}`, [
          { field: "Création", oldVal: "", newVal: `${envPeriode} — eau ${rec.consommationEau} m³, gasoil ${rec.consommationGasoil} L, déchets ${rec.dechetsProduits} kg, arrosage ${rec.arrosage}, poussière ${rec.poussiereConstatee}${aspectId ? `, aspect lié ${aspectId}` : ""}` },
        ]);
      }
      setEnvList(db.getEnvMonitoring());
      resetEnvForm();
      const base = editingId ? "Relevé corrigé." : "Relevé environnemental enregistré.";
      onSuccess(anomalie ? `${base} Une anomalie a été créée dans les Plans d'actions.` : evalRes.evaluable ? base : `${base} Aucun seuil validé : relevé non évalué.`);
    } catch (err: any) {
      setEnvError("Erreur lors de l'enregistrement : " + (err?.message || err));
    }
  };

  const resetSatForm = () => {
    setClientSel(""); setClientNouveau(""); setTypeSaisie("RETOUR"); setPeriode(""); setDateRetour(""); setContexte("");
    setDonnePar(""); setFonctionDonnePar(""); setRecuPar(user.name || ""); setContenu(""); setAppreciation("");
    setPvReference(""); setScanUrl(""); setScanNom(""); setUploadPct(null); setSatResp(""); setSatDelai("");
    setSatEditingId(null); setSatMotif(""); draftSatId.current = crypto.randomUUID();
  };

  const startEditSat = (s: SatisfactionClientDonneurOrdre) => {
    if (!s.typeSaisie) return; // ancien relevé en pourcentage : lecture seule
    setSatEditingId(s.id); setSatSite(String(s.site));
    const connu = s.site !== "TOUS" && (db.getSiteConfig(s.site as Site).clients || []).includes(s.client);
    setClientSel(connu ? s.client : "__NOUVEAU__"); setClientNouveau(connu ? "" : s.client);
    setTypeSaisie(s.typeSaisie); setPeriode(s.periode); setDateRetour(s.dateRetour || "");
    setContexte(s.contexte || ""); setDonnePar(s.donnePar || ""); setFonctionDonnePar(s.fonctionDonnePar || "");
    setRecuPar(s.recuPar || user.name || ""); setContenu(s.contenu || ""); setAppreciation(s.appreciation || "");
    setPvReference(s.pvReference || ""); setScanUrl(""); setScanNom(""); setUploadPct(null);
    setSatResp(""); setSatDelai(""); setSatMotif(""); draftSatId.current = s.id; setSatError(null);
  };

  const handleSatScan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setSatError(null);
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return setSatError("Hors ligne : le scan ne peut pas être envoyé maintenant. Enregistrez sans scan, puis joignez-le avec « Corriger » une fois en ligne.");
    }
    if (!(file.type === "application/pdf" || /^image\/(jpeg|png|webp|heic|heif)$/.test(file.type))) return setSatError("Le scan doit être un PDF ou une photo.");
    if (file.size > MAX_SCAN_MO * 1024 * 1024) return setSatError(`Fichier trop volumineux (maximum ${MAX_SCAN_MO} Mo).`);
    const safeName = file.name.replace(/[^\w.\-]+/g, "_");
    setUploadPct(0);
    const task = uploadBytesResumable(storageRef(storage, `satisfaction_clients/${draftSatId.current}/${Date.now()}_${safeName}`), file);
    task.on(
      "state_changed",
      (st) => setUploadPct(Math.min(Math.round((st.bytesTransferred / st.totalBytes) * 100), 99)),
      () => { setSatError("Erreur lors de l'envoi du scan."); setUploadPct(null); },
      async () => {
        try { setScanUrl(await getDownloadURL(task.snapshot.ref)); setScanNom(file.name); setUploadPct(100); }
        catch { setSatError("Scan envoyé mais récupération du lien impossible. Réessayez."); setUploadPct(null); }
      }
    );
  };

  const submitSat = async (e: React.FormEvent) => {
    e.preventDefault();
    setSatError(null);
    if (!satSite) return setSatError("Le site est obligatoire.");
    if (satSite === "TOUS" ? !isSuper : !sitesAllowed.includes(satSite as Site)) {
      return setSatError("Vous ne pouvez saisir que pour votre site.");
    }
    if (!clientSat) return setSatError("Le client / donneur d'ordre est obligatoire.");
    if (uploadPct !== null && uploadPct < 100) return setSatError("Envoi du scan en cours : patientez avant d'enregistrer.");
    const old = satEditingId ? db.getSatisfactionClients().find((s) => s.id === satEditingId) : undefined;
    const sameClient = (s: SatisfactionClientDonneurOrdre) => s.site === satSite && s.client.trim().toLowerCase() === clientSat.toLowerCase();
    let per = periode;
    if (typeSaisie === "AUCUN_RETOUR") {
      if (!periode) return setSatError("Le mois concerné est obligatoire.");
      if (periode > localMonthStr()) return setSatError("Le mois ne peut pas être dans le futur.");
      const autres = db.getSatisfactionClients().filter((s) => s.id !== satEditingId && sameClient(s) && s.periode === periode && s.typeSaisie);
      if (autres.some((s) => s.typeSaisie === "AUCUN_RETOUR")) return setSatError("« Aucun retour » est déjà déclaré pour ce client et ce mois.");
      if (autres.some((s) => s.typeSaisie === "RETOUR")) return setSatError("Un retour existe déjà pour ce client ce mois-ci : « aucun retour » est impossible.");
    } else {
      if (!dateRetour) return setSatError("La date du retour est obligatoire.");
      if (dateRetour > localDateStr()) return setSatError("La date du retour ne peut pas être dans le futur.");
      per = dateRetour.slice(0, 7);
      if (!contexte) return setSatError("Indiquez où le retour a été donné (comité, visite, appel…).");
      if (donnePar.trim().length < 2) return setSatError("Indiquez qui, chez le client, a donné le retour.");
      if (recuPar.trim().length < 2) return setSatError("Indiquez qui l'a reçu chez Hydromines.");
      if (contenu.trim().length < 10) return setSatError("Notez la remarque du client avec ses mots (10 caractères minimum).");
      if (!appreciation) return setSatError("Indiquez si le retour est positif, neutre ou à améliorer.");
      const aucun = db.getSatisfactionClients().find((s) => s.id !== satEditingId && sameClient(s) && s.periode === per && s.typeSaisie === "AUCUN_RETOUR");
      if (aucun) return setSatError("« Aucun retour » est déclaré pour ce mois : corrigez cette ligne (bouton « Corriger ») au lieu d'en ajouter une.");
    }
    const aAmeliorer = typeSaisie === "RETOUR" && appreciation === "A_AMELIORER";
    const besoinAnomalie = aAmeliorer && !old?.anomalyId;
    if (besoinAnomalie) {
      if (satSite === "TOUS") return setSatError("Un retour « à améliorer » doit être rattaché à un site précis, pour que l'action soit suivie.");
      if (!satResp.trim() || !satDelai) return setSatError("Retour à améliorer : indiquez le responsable et le délai de l'action.");
      if (satDelai < localDateStr()) return setSatError("Le délai de l'action ne peut pas être dans le passé.");
    }
    if (satEditingId && satMotif.trim().length < 5) return setSatError("Indiquez le motif de la correction.");
    try {
      let anomalyId = old?.anomalyId;
      if (besoinAnomalie) {
        const ano = await db.createAutoAnomalie({
          site: satSite as Site,
          description: `Retour du client ${clientSat} (${dateRetour}) à améliorer : ${contenu.trim()}`,
          zone: "Retour du client",
          categorie: "Qualité",
          responsable: satResp.trim(),
          actionCorrective: "Traiter la remarque du client et lui rendre compte du traitement",
          delai: satDelai,
          detecteur: user.name,
        });
        anomalyId = ano.id;
      }
      const item: SatisfactionClientDonneurOrdre = {
        id: satEditingId || draftSatId.current,
        site: satSite as Site | "TOUS",
        client: clientSat,
        periode: per,
        typeSaisie,
        ...(typeSaisie === "RETOUR" ? {
          dateRetour,
          contexte: contexte as SatisfactionClientDonneurOrdre["contexte"],
          donnePar: donnePar.trim(),
          ...(fonctionDonnePar.trim() ? { fonctionDonnePar: fonctionDonnePar.trim() } : {}),
          recuPar: recuPar.trim(),
          contenu: contenu.trim(),
          appreciation: appreciation as SatisfactionClientDonneurOrdre["appreciation"],
          ...(pvReference.trim() ? { pvReference: pvReference.trim() } : {}),
          ...((scanUrl || old?.scanUrl) ? { scanUrl: scanUrl || old?.scanUrl, scanNom: scanUrl ? scanNom : old?.scanNom } : {}),
          ...(anomalyId ? { anomalyId } : {}),
        } : {}),
        createdBy: old?.createdBy || user.name,
        createdAt: old?.createdAt || new Date().toISOString(),
      };
      await db.saveSatisfactionClient(item);
      // Retour corrigé : le texte de l'anomalie liée suit, tant que l'action n'est pas clôturée
      let anomalieMiseAJour = false;
      if (old?.anomalyId && typeSaisie === "RETOUR" && appreciation === "A_AMELIORER") {
        const ano = db.getAnomalies().find((x) => x.id === old.anomalyId);
        const nouveauTexte = `Retour du client ${clientSat} (${dateRetour}) à améliorer : ${contenu.trim()}`;
        if (ano && ano.statut !== "RESOLU" && ano.description !== nouveauTexte) {
          // Pas d'attente du réseau : la modification est déjà en local et sera envoyée par la synchronisation
          db.updateAnomaly(ano.id, { description: nouveauTexte }).catch(() => undefined);
          anomalieMiseAJour = true;
        }
      }
      if (satSite !== "TOUS" && !clientsSatSite.some((c) => c.toLowerCase() === clientSat.toLowerCase())) {
        const cfg = db.getSiteConfig(satSite as Site);
        await db.saveSiteConfig({ ...cfg, clients: [...(cfg.clients || []), clientSat] });
      }
      const labels: Record<string, string> = {
        client: "Client", typeSaisie: "Type", dateRetour: "Date du retour", contexte: "Contexte", donnePar: "Donné par",
        fonctionDonnePar: "Fonction", recuPar: "Reçu par", contenu: "Remarque du client", appreciation: "Appréciation",
        pvReference: "Référence PV / email", scanNom: "Scan joint", periode: "Mois",
      };
      const changes: Change[] = old
        ? Object.keys(labels)
            .filter((k) => String((old as any)[k] ?? "") !== String((item as any)[k] ?? ""))
            .map((k) => ({ field: labels[k], oldVal: (old as any)[k] ?? "", newVal: (item as any)[k] ?? "" }))
        : [{ field: "Création", oldVal: "", newVal: typeSaisie === "RETOUR"
            ? `${item.client} ${dateRetour} — ${APPRECIATIONS_RETOUR_CLIENT[appreciation as keyof typeof APPRECIATIONS_RETOUR_CLIENT]} (${CONTEXTES_RETOUR_CLIENT[contexte as keyof typeof CONTEXTES_RETOUR_CLIENT]})`
            : `${item.client} ${per} — aucun retour du client ce mois-ci` }];
      if (old) changes.push({ field: "Motif de la correction", oldVal: "", newVal: satMotif.trim() });
      onLog("SATISFACTION", item.id, String(item.site), `Retour client ${item.client} ${per}`, changes);
      setSatList(db.getSatisfactionClients());
      resetSatForm();
      const base = old ? "Retour du client corrigé." : typeSaisie === "RETOUR" ? "Retour du client enregistré." : "« Aucun retour » enregistré.";
      onSuccess(besoinAnomalie ? `${base} Une anomalie a été créée dans les Plans d'actions.` : anomalieMiseAJour ? `${base} L'anomalie liée a été mise à jour.` : base);
    } catch (err: any) {
      setSatError("Erreur lors de l'enregistrement : " + (err?.message || err));
    }
  };

  const ligneSat = (s: SatisfactionClientDonneurOrdre): string => {
    const tete = `${s.dateRetour || s.periode} • ${s.site} • ${s.client}`;
    if (s.typeSaisie === "AUCUN_RETOUR") return `${tete} — aucun retour du client ce mois-ci`;
    if (s.typeSaisie === "RETOUR") {
      const qui = [s.donnePar, s.fonctionDonnePar].filter(Boolean).join(", ");
      const texte = (s.contenu || "").length > 140 ? `${(s.contenu || "").slice(0, 140)}…` : s.contenu || "";
      const ctx = s.contexte ? CONTEXTES_RETOUR_CLIENT[s.contexte] : "";
      const app = s.appreciation ? APPRECIATIONS_RETOUR_CLIENT[s.appreciation] : "";
      return `${tete} — ${ctx}${qui ? ` • ${qui}` : ""} • ${app} : « ${texte} »`;
    }
    return `${tete} — ancien relevé en pourcentage (satisfaction ${s.tauxSatisfaction ?? "-"} %)`;
  };

  const ligneEnv = (m: EnvMonitoring) => {
    const per = periodeOf(m);
    const enl = dechetsEnleves(m.site, per);
    const pouss = m.poussieres !== undefined ? ` (donneur d'ordre : ${m.poussieres} mg/m³)` : "";
    const obs = m.arrosage || m.poussiereConstatee
      ? ` • arrosage ${m.arrosage === "OUI" ? "oui" : m.arrosage === "PARTIEL" ? "partiel" : m.arrosage === "NON" ? "non" : "-"} • poussière ${m.poussiereConstatee === "AUCUNE" ? "aucune" : m.poussiereConstatee === "PONCTUELLE" ? "ponctuelle" : m.poussiereConstatee === "PERMANENTE" ? "permanente" : "-"}${pouss}`
      : m.poussieres !== undefined ? ` • poussières ${m.poussieres} mg/m³` : "";
    return `${per} • ${m.site} — eau ${m.consommationEau} m³ • gasoil ${m.consommationGasoil} L${obs} • déchets produits ${m.dechetsProduits} kg (enlevés : ${enl} kg)`;
  };

  const visibleEnv = envList.filter((m) => !ownSite || m.site === ownSite).sort((a, b) => periodeOf(b).localeCompare(periodeOf(a)));
  const listeEnv = voirToutEnv ? visibleEnv : visibleEnv.slice(0, 8);
  const visibleSat = satList.filter((s) => !ownSite || s.site === ownSite || s.site === "TOUS").sort((a, b) => (b.dateRetour || b.periode).localeCompare(a.dateRetour || a.periode));
  const listeSat = voirToutSat ? visibleSat : visibleSat.slice(0, 8);

  if (!canWrite) {
    return (
      <div data-testid="envsat-readonly" className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 space-y-2">
          <h3 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-2">
            <Leaf className="w-4 h-4" /> Suivi environnemental (consultation)
          </h3>
          {visibleEnv.length === 0 ? (
            <p className="text-xs font-bold text-slate-400">Aucune mesure enregistrée.</p>
          ) : visibleEnv.map((m) => (
            <p key={m.id} className="text-[11px] font-bold text-slate-600">
              {ligneEnv(m)}
            </p>
          ))}
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 space-y-2">
          <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-widest flex items-center gap-2">
            <Smile className="w-4 h-4" /> Retours du client (consultation)
          </h3>
          {visibleSat.length === 0 ? (
            <p className="text-xs font-bold text-slate-400">Aucun retour du client enregistré.</p>
          ) : visibleSat.map((x) => (
            <p key={x.id} className="text-[11px] font-bold text-slate-600">
              {ligneSat(x)}
            </p>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-8" data-testid="envsat-panel">
      <form onSubmit={submitEnv} noValidate data-testid="env-form" className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-5">
        <h3 className="text-[10px] font-black text-emerald-600 uppercase tracking-widest flex items-center gap-2">
          <Leaf className="w-4 h-4" /> Suivi environnemental — relevé mensuel (ISO 14001:2026 §9.1.1)
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <label className="space-y-1"><span className={labelCls}>Site</span>
            <select data-testid="env-site" className={inputCls} value={envSite} onChange={(e) => { setEnvSite(e.target.value); setAspectId(""); }} disabled={!!editingId}>
              {!ownSite && <option value="">— Choisir —</option>}
              {sitesAllowed.map((s) => <option key={s} value={s}>{s}</option>)}
            </select></label>
          <label className="space-y-1"><span className={labelCls}>Mois concerné</span>
            <input data-testid="env-date" type="month" className={inputCls} value={envPeriode} onChange={(e) => setEnvPeriode(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Eau consommée (m³)</span>
            <input data-testid="env-eau" type="number" step="any" min="0" className={inputCls} value={eau} onChange={(e) => { setEau(e.target.value); setConfirmeHausse(false); }} /></label>
          <label className="space-y-1"><span className={labelCls}>Gasoil consommé (L)</span>
            <input data-testid="env-gasoil" type="number" step="any" min="0" className={inputCls} value={gasoil} onChange={(e) => { setGasoil(e.target.value); setConfirmeHausse(false); }} /></label>
          <label className="space-y-1"><span className={labelCls}>Déchets produits (kg)</span>
            <input data-testid="env-dechets" type="number" step="any" min="0" className={inputCls} value={dechets} onChange={(e) => { setDechets(e.target.value); setConfirmeHausse(false); }} />
            {envSite && envPeriode && <span className="block text-[10px] font-semibold text-slate-400">Enlevés ce mois (registre des enlèvements) : {dechetsEnleves(envSite, envPeriode)} kg</span>}</label>
          <label className="space-y-1 col-span-2"><span className={labelCls}>Source des chiffres (compteur, bon de livraison, facture…)</span>
            <input type="text" className={inputCls} value={sourceConso} onChange={(e) => setSourceConso(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Arrosage des galeries pratiqué</span>
            <select className={inputCls} value={arrosage} onChange={(e) => setArrosage(e.target.value as typeof arrosage)}>
              <option value="">— Choisir —</option><option value="OUI">Oui, systématique</option><option value="PARTIEL">Partiel</option><option value="NON">Non</option>
            </select></label>
          <label className="space-y-1"><span className={labelCls}>Poussière constatée</span>
            <select className={inputCls} value={poussiereConstatee} onChange={(e) => setPoussiereConstatee(e.target.value as typeof poussiereConstatee)}>
              <option value="">— Choisir —</option><option value="AUCUNE">Aucune</option><option value="PONCTUELLE">Ponctuelle (ex. purge sans arrosage)</option><option value="PERMANENTE">Permanente</option>
            </select></label>
          <label className="space-y-1"><span className={labelCls}>Mesure du donneur d'ordre (mg/m³, facultatif)</span>
            <input data-testid="env-poussieres" type="number" step="any" min="0" className={inputCls} value={poussieres} onChange={(e) => setPoussieres(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Référence du rapport (si mesure)</span>
            <input type="text" className={inputCls} value={poussieresSource} onChange={(e) => setPoussieresSource(e.target.value)} /></label>
          <label className="space-y-1 col-span-2"><span className={labelCls}>Aspect environnemental surveillé (registre §6.1.2)</span>
            <select data-testid="env-aspect" className={inputCls} value={aspectId} onChange={(e) => setAspectId(e.target.value)} disabled={!envSite}>
              <option value="">{!envSite ? "— Choisir d'abord le site —" : aspectsDuSite.length === 0 ? "— Aucun aspect environnemental dans le registre de ce site —" : "— Choisir l'aspect lié —"}</option>
              {aspectsDuSite.map((r) => <option key={r.id} value={r.id}>{libelleAspect(r)}</option>)}
            </select>
            <span className="block text-[10px] font-semibold text-slate-400">Compte pour la traçabilité de la surveillance (ISO 14001 §9.1, 20 %).</span></label>
        </div>
        {evalSite && !evalSite.evaluable && (
          <p className="text-[11px] font-bold text-amber-700">Aucun seuil validé pour ce site : le relevé sera enregistré mais non évalué (voir Paramètres, seuils environnementaux).</p>
        )}
        <label className="flex items-center gap-2 text-[11px] font-bold text-slate-500">
          <input type="checkbox" checked={confirmeHausse} onChange={(e) => setConfirmeHausse(e.target.checked)} /> Je confirme les valeurs si elles sont très supérieures au dernier relevé
        </label>
        {showDefaut && (
          <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-amber-50 border border-amber-200">
            <label className="space-y-1"><span className={labelCls}>Responsable de l'action</span>
              <ResponsableSelect workers={db.getTravailleurs().filter((w) => w.site === envSite && w.actif !== false)} value={defResp} onChange={setDefResp} className={inputCls} /></label>
            <label className="space-y-1"><span className={labelCls}>Délai</span>
              <input type="date" className={inputCls} value={defDelai} onChange={(e) => setDefDelai(e.target.value)} /></label>
          </div>
        )}
        {editingId && (
          <label className="space-y-1 block"><span className={labelCls}>Motif de la correction</span>
            <input type="text" className={inputCls} value={motif} onChange={(e) => setMotif(e.target.value)} /></label>
        )}
        {envError && <p data-testid="env-error" className="text-xs font-bold text-red-600">{envError}</p>}
        <button type="submit" data-testid="env-submit" className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">{editingId ? "Enregistrer la correction" : "Enregistrer le relevé"}</button>
        {editingId && <button type="button" onClick={() => { resetEnvForm(); setEnvError(null); }} className="ml-3 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest text-slate-500 border border-slate-200 cursor-pointer">Annuler</button>}
        <div data-testid="env-list" className="space-y-1 pt-2">
          {visibleEnv.length === 0 ? (
            <p className="text-xs font-bold text-slate-400">Aucune mesure enregistrée.</p>
          ) : listeEnv.map((m) => (
            <p key={m.id} className="text-[11px] font-bold text-slate-600">
              {ligneEnv(m)} <button type="button" onClick={() => startEdit(m)} className="text-indigo-600 underline cursor-pointer">Corriger</button>
            </p>
          ))}
          {visibleEnv.length > 8 && <button type="button" data-testid="env-voir-tout" onClick={() => setVoirToutEnv((v) => !v)} className="text-[11px] font-black text-indigo-600 underline cursor-pointer">{voirToutEnv ? "Voir moins" : `Voir tout (${visibleEnv.length})`}</button>}
        </div>
      </form>

      <form onSubmit={submitSat} noValidate data-testid="sat-form" className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-5">
        <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-widest flex items-center gap-2">
          <Smile className="w-4 h-4" /> Retours du client / donneur d'ordre (ISO 9001:2026 §9.1.2)
        </h3>
        <p className="text-[11px] font-semibold text-slate-500">Le client donne ses remarques à l'oral : notez-les ici avec ses mots, ou déclarez qu'il n'y en a pas eu ce mois-ci.</p>
        <div className="grid grid-cols-2 gap-4">
          <label className="space-y-1"><span className={labelCls}>Site</span>
            <select data-testid="sat-site" className={inputCls} value={satSite} onChange={(e) => { setSatSite(e.target.value); setClientSel(""); setClientNouveau(""); }} disabled={!!satEditingId}>
              {!ownSite && <option value="">— Choisir —</option>}
              {sitesAllowed.map((s) => <option key={s} value={s}>{s}</option>)}
            </select></label>
          <label className="space-y-1"><span className={labelCls}>Client / donneur d'ordre</span>
            {satSite === "TOUS" ? (
              <input data-testid="sat-client-new" type="text" className={inputCls} value={clientNouveau} onChange={(e) => setClientNouveau(e.target.value)} />
            ) : (
              <>
                <select data-testid="sat-client" className={inputCls} value={clientSel} onChange={(e) => setClientSel(e.target.value)} disabled={!satSite}>
                  <option value="">{!satSite ? "— Choisir d'abord le site —" : "— Choisir le client —"}</option>
                  {clientsSatSite.map((c) => <option key={c} value={c}>{c}</option>)}
                  <option value="__NOUVEAU__">+ Autre client (sera ajouté à la liste du site)</option>
                </select>
                {clientSel === "__NOUVEAU__" && (
                  <input data-testid="sat-client-new" type="text" className={`${inputCls} mt-2`} value={clientNouveau} onChange={(e) => setClientNouveau(e.target.value)} placeholder="Nom du client" />
                )}
              </>
            )}</label>
          <label className="space-y-1 col-span-2"><span className={labelCls}>Ce mois-ci</span>
            <select data-testid="sat-type" className={inputCls} value={typeSaisie} onChange={(e) => setTypeSaisie(e.target.value as typeof typeSaisie)} disabled={!!satEditingId && satList.find((x) => x.id === satEditingId)?.typeSaisie === "RETOUR"}>
              <option value="RETOUR">Le client a donné un retour</option>
              <option value="AUCUN_RETOUR">Aucun retour du client ce mois-ci</option>
            </select></label>
          {typeSaisie === "AUCUN_RETOUR" ? (
            <label className="space-y-1"><span className={labelCls}>Mois concerné</span>
              <input data-testid="sat-periode" type="month" className={inputCls} value={periode} onChange={(e) => setPeriode(e.target.value)} /></label>
          ) : (
            <>
              <label className="space-y-1"><span className={labelCls}>Date du retour</span>
                <input data-testid="sat-date" type="date" max={localDateStr()} className={inputCls} value={dateRetour} onChange={(e) => setDateRetour(e.target.value)} /></label>
              <label className="space-y-1"><span className={labelCls}>Où le retour a été donné</span>
                <select data-testid="sat-contexte" className={inputCls} value={contexte} onChange={(e) => setContexte(e.target.value as typeof contexte)}>
                  <option value="">— Choisir —</option>
                  {Object.entries(CONTEXTES_RETOUR_CLIENT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select></label>
              <label className="space-y-1"><span className={labelCls}>Donné par (chez le client)</span>
                <input data-testid="sat-donnepar" type="text" className={inputCls} value={donnePar} onChange={(e) => setDonnePar(e.target.value)} /></label>
              <label className="space-y-1"><span className={labelCls}>Sa fonction (facultatif)</span>
                <input data-testid="sat-fonction" type="text" className={inputCls} value={fonctionDonnePar} onChange={(e) => setFonctionDonnePar(e.target.value)} /></label>
              <label className="space-y-1"><span className={labelCls}>Reçu par (chez Hydromines)</span>
                <input data-testid="sat-recupar" type="text" className={inputCls} value={recuPar} onChange={(e) => setRecuPar(e.target.value)} /></label>
              <label className="space-y-1"><span className={labelCls}>Appréciation</span>
                <select data-testid="sat-appreciation" className={inputCls} value={appreciation} onChange={(e) => setAppreciation(e.target.value as typeof appreciation)}>
                  <option value="">— Choisir —</option>
                  {Object.entries(APPRECIATIONS_RETOUR_CLIENT).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
                </select></label>
            </>
          )}
        </div>
        {typeSaisie === "RETOUR" && (
          <>
            <label className="space-y-1 block"><span className={labelCls}>Remarque du client (avec ses mots)</span>
              <textarea data-testid="sat-contenu" rows={3} className={inputCls} value={contenu} onChange={(e) => setContenu(e.target.value)} /></label>
            <div className="grid grid-cols-2 gap-4">
              <label className="space-y-1"><span className={labelCls}>Référence du PV / email (facultatif)</span>
                <input data-testid="sat-pv" type="text" className={inputCls} value={pvReference} onChange={(e) => setPvReference(e.target.value)} placeholder="Sans trace écrite, le mois compte pour moitié en 9.1.2" /></label>
              <label className="space-y-1"><span className={labelCls}>Scan du PV (PDF ou photo, facultatif)</span>
                <input data-testid="sat-scan" type="file" accept="application/pdf,image/*" className={inputCls} onChange={handleSatScan} /></label>
            </div>
            {uploadPct !== null && <p className="text-[11px] font-bold text-slate-500">{uploadPct < 100 ? `Envoi du scan : ${uploadPct} %` : `Scan joint : ${scanNom}`}</p>}
            {appreciation === "A_AMELIORER" && !(satEditingId && satList.find((x) => x.id === satEditingId)?.anomalyId) && (
              <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-amber-50 border border-amber-200">
                <label className="space-y-1"><span className={labelCls}>Responsable de l'action</span>
                  <ResponsableSelect workers={db.getTravailleurs().filter((w) => w.site === satSite && w.actif !== false)} value={satResp} onChange={setSatResp} className={inputCls} /></label>
                <label className="space-y-1"><span className={labelCls}>Délai</span>
                  <input data-testid="sat-delai" type="date" className={inputCls} value={satDelai} onChange={(e) => setSatDelai(e.target.value)} /></label>
              </div>
            )}
          </>
        )}
        {satSite && satSite !== "TOUS" && (typeSaisie === "RETOUR" ? dateRetour : periode) && (() => {
          const m = (typeSaisie === "RETOUR" ? dateRetour : periode).slice(0, 7);
          const n = db.getCommunicationsExternes().filter((c) => c.site === satSite && c.categorieClient === "RETOUR_RECLAMATION" && (c.date || "").startsWith(m)).length;
          return <p data-testid="sat-reclam-info" className="text-[10px] font-semibold text-slate-400">Réclamations du client enregistrées ce mois (Communications externes) : {n}</p>;
        })()}
        {satEditingId && (
          <label className="space-y-1 block"><span className={labelCls}>Motif de la correction</span>
            <input data-testid="sat-motif" type="text" className={inputCls} value={satMotif} onChange={(e) => setSatMotif(e.target.value)} /></label>
        )}
        {satError && <p data-testid="sat-error" className="text-xs font-bold text-red-600">{satError}</p>}
        <button type="submit" data-testid="sat-submit" className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">{satEditingId ? "Enregistrer la correction" : "Enregistrer"}</button>
        {satEditingId && <button type="button" onClick={() => { resetSatForm(); setSatError(null); }} className="ml-3 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest text-slate-500 border border-slate-200 cursor-pointer">Annuler</button>}
        <div data-testid="sat-list" className="space-y-1 pt-2">
          {visibleSat.length === 0 ? (
            <p className="text-xs font-bold text-slate-400">Aucun retour du client enregistré.</p>
          ) : listeSat.map((s) => (
            <p key={s.id} data-focus-id={s.id} className="text-[11px] font-bold text-slate-600">
              {ligneSat(s)}
              {s.scanUrl && s.scanUrl.startsWith("https://") && <> • <a href={s.scanUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline">scan</a></>}
              {s.typeSaisie && s.site !== "TOUS" && <> <button type="button" onClick={() => startEditSat(s)} className="text-indigo-600 underline cursor-pointer">Corriger</button></>}
            </p>
          ))}
          {visibleSat.length > 8 && <button type="button" data-testid="sat-voir-tout" onClick={() => setVoirToutSat((v) => !v)} className="text-[11px] font-black text-indigo-600 underline cursor-pointer">{voirToutSat ? "Voir moins" : `Voir tout (${visibleSat.length})`}</button>}
        </div>
      </form>
    </div>
  );
}
