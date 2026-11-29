import React, { useRef, useState } from "react";
import { FileSignature } from "lucide-react";
import { lireFocusPreuve } from "../lib/focusPreuve";
import { db } from "../lib/db";
import { storage } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { AttachementMensuel, Site, UserProfile } from "../types";
import { canWriteData, isSuperUser, lockedSiteOf } from "../lib/permissions";
import { ResponsableSelect } from "./ResponsableSelect";

type Change = { field: string; oldVal: string | number; newVal: string | number };
type LogFn = (
  refType: "ATTACHEMENT",
  refId: string,
  site: string,
  libelle: string,
  changes: Change[]
) => void;

const ALL_SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

const localDateStr = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500";
const MAX_SCAN_MO = 10;
const labelCls = "text-[10px] font-black text-slate-500 uppercase tracking-widest";

// Registre des attachements mensuels signés par le client (ISO 9001:2026 §8.6 : preuve d'acceptation
// des mètres avancés avant libération). Aucune valeur par défaut : tout est saisi par l'utilisateur.
export function AttachementsPanel({
  user,
  onLog,
  onSuccess,
}: {
  user: UserProfile;
  onLog: LogFn;
  onSuccess: (msg: string) => void;
}) {
  const ownSite: Site | null = lockedSiteOf(user) || null;
  const isSuper = isSuperUser(user);
  const canWrite = canWriteData(user) && (isSuper || !!ownSite);
  const sitesAllowed: Site[] = ownSite ? [ownSite] : ALL_SITES;

  const [site, setSite] = useState<string>(ownSite || "");
  const [clientSel, setClientSel] = useState("");
  const [clientNouveau, setClientNouveau] = useState("");
  const [statut, setStatut] = useState<"SIGNE" | "EN_ATTENTE">("SIGNE");
  const [periode, setPeriode] = useState("");
  const [dateEnvoi, setDateEnvoi] = useState("");
  const [dateSig, setDateSig] = useState("");
  const [signataire, setSignataire] = useState("");
  const [fonction, setFonction] = useState("");
  const [reserves, setReserves] = useState("");
  const [defResp, setDefResp] = useState("");
  const [defDelai, setDefDelai] = useState("");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [motif, setMotif] = useState("");
  const [error, setError] = useState<string | null>(null);
  const draftId = useRef<string>(crypto.randomUUID());
  const [scanUrl, setScanUrl] = useState("");
  const [scanNom, setScanNom] = useState("");
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [list, setList] = useState<AttachementMensuel[]>(() => db.getAttachementsMensuels());
  const [voirTout, setVoirTout] = useState(() => Boolean(lireFocusPreuve())); // ouvert depuis la salle d'audit : liste complète

  const estSigne = (a: AttachementMensuel) => a.statut !== "EN_ATTENTE";
  const clientsSite = site ? db.getSiteConfig(site as Site).clients || [] : [];
  const clientNom = clientSel === "__NOUVEAU__" ? clientNouveau.trim() : clientSel;
  const editing = editingId ? list.find((a) => a.id === editingId) : undefined;

  const visible = list
    .filter((a) => !ownSite || a.site === ownSite)
    .sort((a, b) => b.periode.localeCompare(a.periode) || a.site.localeCompare(b.site));
  const listeAff = voirTout ? visible : visible.slice(0, 10);

  // Mois écoulés (6 derniers) sans aucun attachement pour le site : affichage seul, pour que l'oubli se voie
  const moisManquants = (): string[] => {
    if (!site) return [];
    const out: string[] = [];
    const d = new Date();
    for (let i = 1; i <= 6; i++) {
      const m = new Date(d.getFullYear(), d.getMonth() - i, 1);
      const key = `${m.getFullYear()}-${String(m.getMonth() + 1).padStart(2, "0")}`;
      if (!list.some((a) => a.site === site && a.periode === key)) out.push(key);
    }
    return out;
  };

  const resetForm = () => {
    setClientSel(""); setClientNouveau(""); setStatut("SIGNE"); setPeriode(""); setDateEnvoi(""); setDateSig(""); setSignataire("");
    setFonction(""); setReserves(""); setDefResp(""); setDefDelai(""); setEditingId(null); setMotif("");
    setScanUrl(""); setScanNom(""); setUploadPct(null); draftId.current = crypto.randomUUID();
  };

  // mode : "corriger" ou "signer" (compléter un attachement envoyé et pas encore signé)
  const startEdit = (a: AttachementMensuel, mode: "corriger" | "signer") => {
    setEditingId(a.id); setSite(a.site);
    const connu = (db.getSiteConfig(a.site).clients || []).includes(a.client);
    setClientSel(connu ? a.client : "__NOUVEAU__"); setClientNouveau(connu ? "" : a.client);
    setStatut(mode === "signer" ? "SIGNE" : (a.statut || "SIGNE")); setPeriode(a.periode); setDateEnvoi(a.dateEnvoi || "");
    setDateSig(mode === "signer" ? "" : a.dateSignature || ""); setSignataire(mode === "signer" ? "" : a.signataire || "");
    setFonction(a.fonctionSignataire || ""); setReserves(a.reserves || ""); setDefResp(""); setDefDelai(""); setMotif("");
    setScanUrl(""); setScanNom(""); setUploadPct(null); draftId.current = a.id; setError(null);
  };

  // Envoi d'un fichier : pour le formulaire (id courant) ou pour une ligne existante (joindre plus tard)
  const uploadFile = (file: File, folderId: string, onUrl: (url: string) => Promise<void> | void) => {
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return setError("Hors ligne : le scan ne peut pas être envoyé maintenant. Enregistrez sans scan, puis joignez-le depuis la ligne une fois en ligne.");
    }
    if (!(file.type === "application/pdf" || /^image\/(jpeg|png|webp|heic|heif)$/.test(file.type))) return setError("Le scan doit être un PDF ou une photo.");
    if (file.size > MAX_SCAN_MO * 1024 * 1024) return setError(`Fichier trop volumineux (maximum ${MAX_SCAN_MO} Mo).`);
    const safeName = file.name.replace(/[^\w.\-]+/g, "_");
    const task = uploadBytesResumable(ref(storage, `attachements_mensuels/${folderId}/${Date.now()}_${safeName}`), file);
    task.on(
      "state_changed",
      (st) => setUploadPct(Math.min(Math.round((st.bytesTransferred / st.totalBytes) * 100), 99)),
      () => { setError("Erreur lors de l'envoi du scan."); setUploadPct(null); },
      async () => {
        try { await onUrl(await getDownloadURL(task.snapshot.ref)); setUploadPct(100); }
        catch { setError("Scan envoyé mais enregistrement impossible. Réessayez."); setUploadPct(null); }
      }
    );
  };

  const handleScan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null); setUploadPct(0);
    uploadFile(file, draftId.current, (url) => { setScanUrl(url); setScanNom(file.name); });
  };

  const attachScan = (a: AttachementMensuel, file?: File) => {
    if (!file) return;
    setError(null);
    uploadFile(file, a.id, async (url) => {
      await db.saveAttachementMensuel({ ...a, scanUrl: url, scanNom: file.name });
      onLog("ATTACHEMENT", a.id, a.site, `Attachement ${a.site} ${a.periode}`, [{ field: "Scan joint", oldVal: "", newVal: file.name }]);
      setList(db.getAttachementsMensuels());
      setUploadPct(null);
      onSuccess("Scan joint.");
    });
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (uploadPct !== null && uploadPct < 100) return setError("Envoi du scan en cours : patientez avant d'enregistrer.");
    if (!site) return setError("Le site est obligatoire.");
    if (!sitesAllowed.includes(site as Site)) return setError("Vous ne pouvez saisir que pour votre site.");
    if (!clientSel) return setError("Le client est obligatoire.");
    if (clientNom.length < 2) return setError("Le nom du client est obligatoire.");
    if (!periode) return setError("Le mois couvert par l'attachement est obligatoire.");
    if (periode > localDateStr().slice(0, 7)) return setError("Le mois couvert ne peut pas être dans le futur.");
    if (statut === "EN_ATTENTE") {
      if (!dateEnvoi) return setError("La date d'envoi au client est obligatoire.");
      if (dateEnvoi > localDateStr()) return setError("La date d'envoi ne peut pas être dans le futur.");
      if (dateEnvoi.slice(0, 7) < periode) return setError("La date d'envoi ne peut pas précéder le mois couvert.");
    } else {
      if (!dateSig) return setError("La date de signature est obligatoire.");
      if (dateSig > localDateStr()) return setError("La date de signature ne peut pas être dans le futur.");
      if (dateSig.slice(0, 7) < periode) return setError("La date de signature ne peut pas précéder le mois couvert.");
      if (dateEnvoi && dateSig < dateEnvoi) return setError("La date de signature ne peut pas précéder la date d'envoi.");
      if (!signataire.trim()) return setError("Le nom du signataire (côté client) est obligatoire.");
    }
    if (list.some((a) => a.id !== editingId && a.site === site && a.periode === periode && a.client.trim().toLowerCase() === clientNom.toLowerCase())) {
      return setError("Un attachement existe déjà pour ce site, ce mois et ce client : utilisez « Corriger » ou « Signer » sur sa ligne.");
    }
    const corrigeSigne = !!editing && estSigne(editing) && statut === "SIGNE";
    if (corrigeSigne && motif.trim().length < 5) return setError("Indiquez le motif de la correction.");

    // Réserves du client : une action est obligatoire (anomalie dans les Plans d'actions)
    const besoinAnomalie = statut === "SIGNE" && reserves.trim() !== "" && !editing?.reservesAnomalyId;
    if (besoinAnomalie && (!defResp.trim() || !defDelai)) {
      return setError("Le client a formulé des réserves : indiquez le responsable et le délai pour les traiter.");
    }
    if (besoinAnomalie && defDelai < localDateStr()) return setError("Le délai de traitement des réserves ne peut pas être dans le passé.");

    try {
      let anomalyId = editing?.reservesAnomalyId;
      if (besoinAnomalie) {
        const ano = await db.createAutoAnomalie({
          site: site as Site,
          description: `Réserves du client sur l'attachement ${site} ${periode} (${clientNom}) : ${reserves.trim()}`,
          zone: "Attachement mensuel",
          categorie: "Qualité",
          responsable: defResp.trim(),
          actionCorrective: "Traiter les réserves formulées par le client et obtenir leur levée",
          delai: defDelai,
          detecteur: user.name,
        });
        anomalyId = ano.id;
      }
      const item: AttachementMensuel = {
        id: editingId || crypto.randomUUID(),
        site: site as Site,
        client: clientNom,
        periode,
        statut,
        ...(dateEnvoi ? { dateEnvoi } : {}),
        ...(statut === "SIGNE" ? { dateSignature: dateSig, signataire: signataire.trim() } : {}),
        ...(statut === "SIGNE" && fonction.trim() ? { fonctionSignataire: fonction.trim() } : {}),
        ...(statut === "SIGNE" && reserves.trim() ? { reserves: reserves.trim() } : {}),
        ...(anomalyId ? { reservesAnomalyId: anomalyId } : {}),
        ...((scanUrl || editing?.scanUrl) ? { scanUrl: scanUrl || editing?.scanUrl, scanNom: scanUrl ? scanNom : editing?.scanNom } : {}),
        createdBy: editing?.createdBy || user.name,
        createdAt: editing?.createdAt || new Date().toISOString(),
      };
      await db.saveAttachementMensuel(item);
      if (!clientsSite.some((c) => c.toLowerCase() === clientNom.toLowerCase())) {
        const cfg = db.getSiteConfig(item.site);
        await db.saveSiteConfig({ ...cfg, clients: [...(cfg.clients || []), clientNom] });
      }
      const labels: Record<string, string> = { client: "Client", periode: "Mois couvert", statut: "Statut", dateEnvoi: "Date d'envoi", dateSignature: "Date de signature", signataire: "Signataire", fonctionSignataire: "Fonction du signataire", reserves: "Réserves", scanNom: "Scan joint" };
      const changes: Change[] = editing
        ? Object.keys(labels)
            .filter((k) => String((editing as any)[k] ?? "") !== String((item as any)[k] ?? ""))
            .map((k) => ({ field: labels[k], oldVal: (editing as any)[k] ?? "", newVal: (item as any)[k] ?? "" }))
        : [{ field: "Création", oldVal: "", newVal: statut === "SIGNE" ? `${item.client} ${item.periode} — signé le ${item.dateSignature} par ${item.signataire}` : `${item.client} ${item.periode} — envoyé le ${item.dateEnvoi}, en attente de signature` }];
      if (motif.trim()) changes.push({ field: "Motif de la correction", oldVal: "", newVal: motif.trim() });
      onLog("ATTACHEMENT", item.id, item.site, `Attachement ${item.site} ${item.periode}`, changes);
      setList(db.getAttachementsMensuels());
      resetForm();
      onSuccess(besoinAnomalie ? "Attachement enregistré. Une anomalie a été créée dans les Plans d'actions pour les réserves." : editing ? "Attachement mis à jour." : "Attachement enregistré.");
    } catch (err: any) {
      setError("Erreur lors de l'enregistrement : " + (err?.message || err));
    }
  };

  const rows = visible.length === 0 ? (
    <p className="text-xs font-bold text-slate-400">Aucun attachement enregistré.</p>
  ) : (
    listeAff.map((a) => (
      <p key={a.id} data-focus-id={a.id} className="text-[11px] font-bold text-slate-600">
        {a.periode} • {a.site} • {a.client} —{" "}
        {estSigne(a)
          ? <>signé le {a.dateSignature}{a.signataire ? ` par ${a.signataire}` : ""}{a.fonctionSignataire ? ` (${a.fonctionSignataire})` : ""}</>
          : <span className="text-amber-700">en attente de signature (envoyé le {a.dateEnvoi})</span>}
        {a.reserves ? ` • réserves : ${a.reserves}` : ""}
        {a.scanUrl && a.scanUrl.startsWith("https://") ? (
          <> • <a href={a.scanUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline">scan</a></>
        ) : estSigne(a) ? (
          <> • <span className="text-red-600">signé sans scan</span>
            {canWrite && <> <input type="file" accept="application/pdf,image/*" className="text-[10px]" onChange={(e) => { attachScan(a, e.target.files?.[0]); e.target.value = ""; }} /></>}</>
        ) : null}
        {canWrite && (
          <> • {estSigne(a)
            ? <button type="button" onClick={() => startEdit(a, "corriger")} className="text-indigo-600 underline cursor-pointer">Corriger</button>
            : <button type="button" onClick={() => startEdit(a, "signer")} className="text-indigo-600 underline cursor-pointer">Signer</button>}</>
        )}
      </p>
    ))
  );
  const boutonVoirTout = visible.length > 10 ? (
    <button type="button" data-testid="att-voir-tout" onClick={() => setVoirTout((v) => !v)} className="text-[11px] font-black text-indigo-600 underline cursor-pointer">{voirTout ? "Voir moins" : `Voir tout (${visible.length})`}</button>
  ) : null;

  if (!canWrite) {
    return (
      <div data-testid="att-readonly" className="bg-white p-6 rounded-[2rem] border border-slate-200 space-y-2">
        <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
          <FileSignature className="w-4 h-4" /> Attachements mensuels signés (consultation)
        </h3>
        {rows}
        {boutonVoirTout}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate data-testid="att-form" className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-5">
      <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
        <FileSignature className="w-4 h-4" /> Attachements mensuels du client (ISO 9001:2026 §8.6)
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <label className="space-y-1"><span className={labelCls}>Site</span>
          <select data-testid="att-site" className={inputCls} value={site} onChange={(e) => { setSite(e.target.value); setClientSel(""); }} disabled={!!editingId}>
            {!ownSite && <option value="">— Choisir —</option>}
            {sitesAllowed.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></label>
        <label className="space-y-1"><span className={labelCls}>Client</span>
          <select data-testid="att-client" className={inputCls} value={clientSel} onChange={(e) => setClientSel(e.target.value)}>
            <option value="">— Choisir —</option>
            {clientsSite.map((c) => <option key={c} value={c}>{c}</option>)}
            <option value="__NOUVEAU__">Autre (nouveau client)…</option>
          </select>
          {clientSel === "__NOUVEAU__" && <input data-testid="att-client-nouveau" type="text" placeholder="Nom du client" className={inputCls + " mt-2"} value={clientNouveau} onChange={(e) => setClientNouveau(e.target.value)} />}
        </label>
        <label className="space-y-1"><span className={labelCls}>Mois couvert</span>
          <input data-testid="att-periode" type="month" className={inputCls} value={periode} onChange={(e) => setPeriode(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Situation</span>
          <select data-testid="att-statut" className={inputCls} value={statut} onChange={(e) => setStatut(e.target.value as "SIGNE" | "EN_ATTENTE")} disabled={!!editing && estSigne(editing)}>
            <option value="SIGNE">Signé par le client</option>
            <option value="EN_ATTENTE">Envoyé, en attente de signature</option>
          </select></label>
        <label className="space-y-1"><span className={labelCls}>Date d'envoi au client{statut === "SIGNE" ? " (facultatif)" : ""}</span>
          <input data-testid="att-envoi" type="date" className={inputCls} value={dateEnvoi} onChange={(e) => setDateEnvoi(e.target.value)} /></label>
        {statut === "SIGNE" && (
          <>
            <label className="space-y-1"><span className={labelCls}>Date de signature</span>
              <input data-testid="att-date" type="date" className={inputCls} value={dateSig} onChange={(e) => setDateSig(e.target.value)} /></label>
            <label className="space-y-1"><span className={labelCls}>Signataire (côté client)</span>
              <input data-testid="att-signataire" type="text" className={inputCls} value={signataire} onChange={(e) => setSignataire(e.target.value)} /></label>
            <label className="space-y-1"><span className={labelCls}>Fonction du signataire (facultatif)</span>
              <input data-testid="att-fonction" type="text" className={inputCls} value={fonction} onChange={(e) => setFonction(e.target.value)} /></label>
          </>
        )}
      </div>
      {statut === "SIGNE" && (
        <label className="space-y-1 block"><span className={labelCls}>Réserves du client (facultatif)</span>
          <textarea data-testid="att-reserves" rows={2} className={inputCls} value={reserves} onChange={(e) => setReserves(e.target.value)} disabled={!!editing?.reservesAnomalyId} /></label>
      )}
      {statut === "SIGNE" && reserves.trim() !== "" && !editing?.reservesAnomalyId && (
        <div className="grid grid-cols-2 gap-4 p-4 rounded-2xl bg-amber-50 border border-amber-200">
          <label className="space-y-1"><span className={labelCls}>Responsable du traitement des réserves</span>
            <ResponsableSelect workers={db.getTravailleurs().filter((w) => w.site === site && w.actif !== false)} value={defResp} onChange={setDefResp} className={inputCls} /></label>
          <label className="space-y-1"><span className={labelCls}>Délai</span>
            <input data-testid="att-delai" type="date" className={inputCls} value={defDelai} onChange={(e) => setDefDelai(e.target.value)} /></label>
        </div>
      )}
      {statut === "SIGNE" && (
        <label className="space-y-1 block"><span className={labelCls}>Scan ou photo de l'attachement signé (facultatif, PDF ou image, {MAX_SCAN_MO} Mo max)</span>
          <input data-testid="att-scan" type="file" accept="application/pdf,image/*" className={inputCls} onChange={handleScan} /></label>
      )}
      {editing && estSigne(editing) && statut === "SIGNE" && (
        <label className="space-y-1 block"><span className={labelCls}>Motif de la correction</span>
          <input data-testid="att-motif" type="text" className={inputCls} value={motif} onChange={(e) => setMotif(e.target.value)} /></label>
      )}
      {site && moisManquants().length > 0 && (
        <p data-testid="att-manquants" className="text-[11px] font-bold text-amber-700">Mois sans attachement pour {site} : {moisManquants().join(", ")}</p>
      )}
      {uploadPct !== null && <p className="text-[11px] font-bold text-slate-500">{uploadPct < 100 ? `Envoi du scan : ${uploadPct} %` : `Scan joint : ${scanNom}`}</p>}
      {error && <p data-testid="att-error" className="text-xs font-bold text-red-600">{error}</p>}
      <button type="submit" data-testid="att-submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">{editing ? (statut === "SIGNE" && !estSigne(editing) ? "Enregistrer la signature" : "Enregistrer la correction") : "Enregistrer l'attachement"}</button>
      {editing && <button type="button" onClick={() => { resetForm(); setError(null); }} className="ml-3 px-4 py-2.5 rounded-xl text-xs font-black uppercase tracking-widest text-slate-500 border border-slate-200 cursor-pointer">Annuler</button>}
      <div data-testid="att-list" className="space-y-1 pt-2">{rows}{boutonVoirTout}</div>
    </form>
  );
}
