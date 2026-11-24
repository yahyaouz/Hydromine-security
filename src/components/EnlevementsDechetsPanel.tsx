import React, { useRef, useState } from "react";
import { Recycle } from "lucide-react";
import { db } from "../lib/db";
import { storage } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { EnlevementDechet, Site, UserProfile } from "../types";
import { canWriteData, isSuperUser, lockedSiteOf } from "../lib/permissions";

type Change = { field: string; oldVal: string | number; newVal: string | number };
type LogFn = (refType: "ENLEVEMENT_DECHET", refId: string, site: string, libelle: string, changes: Change[]) => void;

const ALL_SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
const MAX_SCAN_MO = 10;

const localDateStr = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500";
const labelCls = "text-[10px] font-black text-slate-500 uppercase tracking-widest";

// Registre des enlèvements de déchets dangereux avec bordereau (ISO 14001:2026 §8.1 : maîtrise des opérations et preuve).
// Aucune valeur par défaut : tout est saisi par l'utilisateur.
export function EnlevementsDechetsPanel({ user, onLog, onSuccess }: { user: UserProfile; onLog: LogFn; onSuccess: (msg: string) => void }) {
  const ownSite: Site | null = lockedSiteOf(user) || null;
  const isSuper = isSuperUser(user);
  const canWrite = canWriteData(user) && (isSuper || !!ownSite);
  const sitesAllowed: Site[] = ownSite ? [ownSite] : ALL_SITES;

  const [site, setSite] = useState<string>(ownSite || "");
  const [date, setDate] = useState("");
  const [typeDechet, setTypeDechet] = useState("");
  const [quantite, setQuantite] = useState("");
  const [collecteur, setCollecteur] = useState("");
  const [numero, setNumero] = useState("");
  const [error, setError] = useState<string | null>(null);
  const draftId = useRef<string>(crypto.randomUUID());
  const [scanUrl, setScanUrl] = useState("");
  const [scanNom, setScanNom] = useState("");
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [list, setList] = useState<EnlevementDechet[]>(() => db.getEnlevementsDechets());

  const visible = list
    .filter((x) => !ownSite || x.site === ownSite)
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 15);

  const handleScan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return setError("Hors ligne : le bordereau ne peut pas être envoyé maintenant. Réessayez une fois en ligne.");
    }
    if (!(file.type === "application/pdf" || file.type.startsWith("image/"))) {
      return setError("Le bordereau doit être un PDF ou une photo.");
    }
    if (file.size > MAX_SCAN_MO * 1024 * 1024) {
      return setError(`Fichier trop volumineux (maximum ${MAX_SCAN_MO} Mo).`);
    }
    const safeName = file.name.replace(/[^\w.\-]+/g, "_");
    const task = uploadBytesResumable(ref(storage, `enlevements_dechets/${draftId.current}/${Date.now()}_${safeName}`), file);
    setUploadPct(0);
    task.on(
      "state_changed",
      (s) => setUploadPct(Math.min(Math.round((s.bytesTransferred / s.totalBytes) * 100), 99)),
      () => { setError("Erreur lors de l'envoi du bordereau."); setUploadPct(null); },
      async () => {
        try {
          setScanUrl(await getDownloadURL(task.snapshot.ref));
          setScanNom(file.name);
          setUploadPct(100);
        } catch {
          setError("Bordereau envoyé mais lien introuvable. Réessayez.");
          setUploadPct(null);
        }
      }
    );
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (uploadPct !== null && uploadPct < 100) return setError("Envoi du bordereau en cours : patientez avant d'enregistrer.");
    if (!site) return setError("Le site est obligatoire.");
    if (!sitesAllowed.includes(site as Site)) return setError("Vous ne pouvez saisir que pour votre site.");
    if (!date) return setError("La date d'enlèvement est obligatoire.");
    if (date > localDateStr()) return setError("La date d'enlèvement ne peut pas être dans le futur.");
    if (typeDechet.trim().length < 3) return setError("Le type de déchet est obligatoire (3 caractères minimum).");
    const q = Number(quantite);
    if (!quantite || !Number.isFinite(q) || q <= 0) return setError("La quantité enlevée (kg) doit être un nombre positif.");
    if (collecteur.trim().length < 2) return setError("Le collecteur est obligatoire.");
    if (numero.trim().length < 2) return setError("Le numéro du bordereau est obligatoire.");
    if (!scanUrl) return setError("Joignez le scan ou la photo du bordereau signé : c'est la preuve demandée.");

    const item: EnlevementDechet = {
      id: crypto.randomUUID(),
      site: site as Site,
      date,
      typeDechet: typeDechet.trim(),
      quantiteKg: q,
      collecteur: collecteur.trim(),
      numeroBordereau: numero.trim(),
      scanUrl,
      scanNom,
      createdBy: user.name,
      createdAt: new Date().toISOString(),
    };
    try {
      await db.saveEnlevementDechet(item);
      onLog("ENLEVEMENT_DECHET", item.id, item.site, `Enlèvement ${item.site} ${item.date}`,
        [{ field: "Création", oldVal: "", newVal: `${item.typeDechet} ${item.quantiteKg} kg — ${item.collecteur}, bordereau ${item.numeroBordereau}` }]);
      setList(db.getEnlevementsDechets());
      setDate(""); setTypeDechet(""); setQuantite(""); setCollecteur(""); setNumero(""); setScanUrl(""); setScanNom(""); setUploadPct(null);
      draftId.current = crypto.randomUUID();
      onSuccess("Enlèvement enregistré.");
    } catch (err: any) {
      setError("Erreur lors de l'enregistrement : " + (err?.message || err));
    }
  };

  const rows = visible.length === 0 ? (
    <p className="text-xs font-bold text-slate-400">Aucun enlèvement enregistré.</p>
  ) : (
    visible.map((x) => (
      <p key={x.id} data-testid="dechet-row" className="text-[11px] font-bold text-slate-600">
        {x.date} • {x.site} • {x.typeDechet} {x.quantiteKg} kg • {x.collecteur} • bordereau {x.numeroBordereau}
        {x.scanUrl && x.scanUrl.startsWith("https://") ? (
          <> • <a href={x.scanUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline">voir</a></>
        ) : " • scan manquant"}
      </p>
    ))
  );

  if (!canWrite) {
    return (
      <div data-testid="dechet-readonly" className="bg-white p-6 rounded-[2rem] border border-slate-200 space-y-2">
        <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
          <Recycle className="w-4 h-4" /> Enlèvements de déchets dangereux (consultation)
        </h3>
        {rows}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate data-testid="dechet-form" className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-5">
      <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
        <Recycle className="w-4 h-4" /> Enlèvements de déchets dangereux avec bordereau (ISO 14001:2026 §8.1)
      </h3>
      <p className="text-[11px] font-semibold text-slate-500">
        Huiles usagées, filtres, chiffons souillés, emballages d'explosifs… Chaque enlèvement est enregistré avec le bordereau signé par le collecteur.
      </p>
      <div className="grid grid-cols-2 gap-4">
        <label className="space-y-1"><span className={labelCls}>Site</span>
          <select data-testid="dechet-site" className={inputCls} value={site} onChange={(e) => setSite(e.target.value)}>
            {!ownSite && <option value="">— Choisir —</option>}
            {sitesAllowed.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></label>
        <label className="space-y-1"><span className={labelCls}>Date d'enlèvement</span>
          <input data-testid="dechet-date" type="date" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Type de déchet</span>
          <input data-testid="dechet-type" type="text" className={inputCls} value={typeDechet} onChange={(e) => setTypeDechet(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Quantité enlevée (kg)</span>
          <input data-testid="dechet-quantite" type="number" min={0} step="any" className={inputCls} value={quantite} onChange={(e) => setQuantite(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Collecteur</span>
          <input data-testid="dechet-collecteur" type="text" className={inputCls} value={collecteur} onChange={(e) => setCollecteur(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>N° du bordereau</span>
          <input data-testid="dechet-numero" type="text" className={inputCls} value={numero} onChange={(e) => setNumero(e.target.value)} /></label>
      </div>
      <label className="space-y-1 block"><span className={labelCls}>Scan ou photo du bordereau signé (PDF ou image, {MAX_SCAN_MO} Mo max)</span>
        <input data-testid="dechet-scan" type="file" accept="application/pdf,image/*" className={inputCls} onChange={handleScan} /></label>
      {uploadPct !== null && <p className="text-[11px] font-bold text-slate-500">{uploadPct < 100 ? `Envoi du bordereau : ${uploadPct} %` : `Bordereau joint : ${scanNom}`}</p>}
      {error && <p data-testid="dechet-error" className="text-xs font-bold text-red-600">{error}</p>}
      <button type="submit" data-testid="dechet-submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">Enregistrer l'enlèvement</button>
      <div data-testid="dechet-list" className="space-y-1 pt-2">{rows}</div>
    </form>
  );
}
