import React, { useRef, useState } from "react";
import { FileSignature } from "lucide-react";
import { db } from "../lib/db";
import { storage } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { AttachementMensuel, Site, UserProfile } from "../types";
import { canWriteData, isSuperUser, lockedSiteOf } from "../lib/permissions";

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
  const [client, setClient] = useState("");
  const [periode, setPeriode] = useState("");
  const [dateSig, setDateSig] = useState("");
  const [signataire, setSignataire] = useState("");
  const [reserves, setReserves] = useState("");
  const [error, setError] = useState<string | null>(null);
  const draftId = useRef<string>(crypto.randomUUID());
  const [scanUrl, setScanUrl] = useState("");
  const [scanNom, setScanNom] = useState("");
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [list, setList] = useState<AttachementMensuel[]>(() => db.getAttachementsMensuels());

  const visible = list
    .filter((a) => !ownSite || a.site === ownSite)
    .sort((a, b) => b.periode.localeCompare(a.periode) || a.site.localeCompare(b.site))
    .slice(0, 10);

  const handleScan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return setError("Hors ligne : le scan ne peut pas être envoyé maintenant. Enregistrez sans scan, puis rouvrez la saisie du même mois pour le joindre une fois en ligne.");
    }
    if (!(file.type === "application/pdf" || file.type.startsWith("image/"))) {
      return setError("Le scan doit être un PDF ou une photo.");
    }
    if (file.size > MAX_SCAN_MO * 1024 * 1024) {
      return setError(`Fichier trop volumineux (maximum ${MAX_SCAN_MO} Mo).`);
    }
    const safeName = file.name.replace(/[^\w.\-]+/g, "_");
    const task = uploadBytesResumable(ref(storage, `attachements_mensuels/${draftId.current}/${Date.now()}_${safeName}`), file);
    setUploadPct(0);
    task.on(
      "state_changed",
      (s) => setUploadPct(Math.min(Math.round((s.bytesTransferred / s.totalBytes) * 100), 99)),
      () => { setError("Erreur lors de l'envoi du scan."); setUploadPct(null); },
      async () => {
        try {
          setScanUrl(await getDownloadURL(task.snapshot.ref));
          setScanNom(file.name);
          setUploadPct(100);
        } catch {
          setError("Scan envoyé mais lien introuvable. Réessayez.");
          setUploadPct(null);
        }
      }
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (uploadPct !== null && uploadPct < 100) return setError("Envoi du scan en cours : patientez avant d'enregistrer.");
    if (!site) return setError("Le chantier est obligatoire.");
    if (!sitesAllowed.includes(site as Site)) return setError("Vous ne pouvez saisir que pour votre chantier.");
    if (!client.trim()) return setError("Le client qui a signé est obligatoire.");
    if (!periode) return setError("Le mois couvert par l'attachement est obligatoire.");
    if (periode > localDateStr().slice(0, 7)) return setError("Le mois couvert ne peut pas être dans le futur.");
    if (!dateSig) return setError("La date de signature est obligatoire.");
    if (dateSig > localDateStr()) return setError("La date de signature ne peut pas être dans le futur.");
    if (dateSig.slice(0, 7) < periode) return setError("La date de signature ne peut pas précéder le mois couvert.");
    if (!signataire.trim()) return setError("Le nom du signataire (côté client) est obligatoire.");

    const existing = list.find(
      (a) => a.site === site && a.periode === periode && a.client.trim().toLowerCase() === client.trim().toLowerCase()
    );
    const item: AttachementMensuel = {
      id: existing?.id || crypto.randomUUID(),
      site: site as Site,
      client: client.trim(),
      periode,
      dateSignature: dateSig,
      signataire: signataire.trim(),
      ...(reserves.trim() ? { reserves: reserves.trim() } : {}),
      ...((scanUrl || existing?.scanUrl) ? { scanUrl: scanUrl || existing?.scanUrl, scanNom: scanUrl ? scanNom : existing?.scanNom } : {}),
      createdBy: existing?.createdBy || user.name,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    try {
      await db.saveAttachementMensuel(item);
      const labels: Record<string, string> = { dateSignature: "Date de signature", signataire: "Signataire", reserves: "Réserves", scanNom: "Scan joint" };
      const changes: Change[] = existing
        ? Object.keys(labels)
            .filter((k) => String((existing as any)[k] ?? "") !== String((item as any)[k] ?? ""))
            .map((k) => ({ field: labels[k], oldVal: (existing as any)[k] ?? "", newVal: (item as any)[k] ?? "" }))
        : [{ field: "Création", oldVal: "", newVal: `${item.client} ${item.periode} — signé le ${item.dateSignature} par ${item.signataire}` }];
      onLog("ATTACHEMENT", item.id, item.site, `Attachement ${item.site} ${item.periode}`, changes);
      setList(db.getAttachementsMensuels());
      setClient(""); setPeriode(""); setDateSig(""); setSignataire(""); setReserves(""); setScanUrl(""); setScanNom(""); setUploadPct(null); draftId.current = crypto.randomUUID();
      onSuccess(existing ? "Attachement mis à jour." : "Attachement enregistré.");
    } catch (err: any) {
      setError("Erreur lors de l'enregistrement : " + (err?.message || err));
    }
  };

  const rows = visible.length === 0 ? (
    <p className="text-xs font-bold text-slate-400">Aucun attachement enregistré.</p>
  ) : (
    visible.map((a) => (
      <p key={a.id} className="text-[11px] font-bold text-slate-600">
        {a.periode} • {a.site} • {a.client} — signé le {a.dateSignature} par {a.signataire}
        {a.reserves ? ` • réserves : ${a.reserves}` : ""}
        {a.scanUrl && a.scanUrl.startsWith("https://") ? (
          <> • <a href={a.scanUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline">scan</a></>
        ) : " • scan non joint"}
      </p>
    ))
  );

  if (!canWrite) {
    return (
      <div data-testid="att-readonly" className="bg-white p-6 rounded-[2rem] border border-slate-200 space-y-2">
        <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
          <FileSignature className="w-4 h-4" /> Attachements mensuels signés (consultation)
        </h3>
        {rows}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate data-testid="att-form" className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-5">
      <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
        <FileSignature className="w-4 h-4" /> Attachement mensuel signé par le client (ISO 9001:2026 §8.6)
      </h3>
      <div className="grid grid-cols-2 gap-4">
        <label className="space-y-1"><span className={labelCls}>Chantier</span>
          <select data-testid="att-site" className={inputCls} value={site} onChange={(e) => setSite(e.target.value)}>
            {!ownSite && <option value="">— Choisir —</option>}
            {sitesAllowed.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></label>
        <label className="space-y-1"><span className={labelCls}>Client qui signe</span>
          <input data-testid="att-client" type="text" className={inputCls} value={client} onChange={(e) => setClient(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Mois couvert</span>
          <input data-testid="att-periode" type="month" className={inputCls} value={periode} onChange={(e) => setPeriode(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Date de signature</span>
          <input data-testid="att-date" type="date" className={inputCls} value={dateSig} onChange={(e) => setDateSig(e.target.value)} /></label>
        <label className="space-y-1 col-span-2"><span className={labelCls}>Signataire (côté client)</span>
          <input data-testid="att-signataire" type="text" className={inputCls} value={signataire} onChange={(e) => setSignataire(e.target.value)} /></label>
      </div>
      <label className="space-y-1 block"><span className={labelCls}>Réserves du client (facultatif)</span>
        <textarea data-testid="att-reserves" rows={2} className={inputCls} value={reserves} onChange={(e) => setReserves(e.target.value)} /></label>
      <label className="space-y-1 block"><span className={labelCls}>Scan ou photo de l'attachement signé (facultatif, PDF ou image, {MAX_SCAN_MO} Mo max)</span>
        <input data-testid="att-scan" type="file" accept="application/pdf,image/*" className={inputCls} onChange={handleScan} /></label>
      {uploadPct !== null && <p className="text-[11px] font-bold text-slate-500">{uploadPct < 100 ? `Envoi du scan : ${uploadPct} %` : `Scan joint : ${scanNom}`}</p>}
      {error && <p data-testid="att-error" className="text-xs font-bold text-red-600">{error}</p>}
      <button type="submit" data-testid="att-submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">Enregistrer l'attachement</button>
      <div data-testid="att-list" className="space-y-1 pt-2">{rows}</div>
    </form>
  );
}
