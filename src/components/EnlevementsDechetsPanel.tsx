import React, { useRef, useState } from "react";
import { Recycle } from "lucide-react";
import { lireFocusPreuve } from "../lib/focusPreuve";
import { db } from "../lib/db";
import { storage } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { EnlevementDechet, Site, UserProfile } from "../types";
import { COLLECTEUR_DONNEUR_ORDRE, TYPES_DECHETS, TYPE_DECHET_AUTRE, UNITES_DECHET, SEUIL_CONFIRMATION, DESTINATIONS_DECHET } from "../constants/dechets";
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
  const [typeId, setTypeId] = useState("");
  const [typeAutre, setTypeAutre] = useState("");
  const [autreDangereux, setAutreDangereux] = useState<"" | "OUI" | "NON">("");
  const [quantite, setQuantite] = useState("");
  const [unite, setUnite] = useState<"KG" | "L" | "UNITE">("KG");
  const [confirmeQte, setConfirmeQte] = useState(false);
  const [collecteurSel, setCollecteurSel] = useState("");
  const [collecteurNouveau, setCollecteurNouveau] = useState("");
  const [autorisation, setAutorisation] = useState("");
  const [destination, setDestination] = useState("");
  const [origine, setOrigine] = useState("");
  const [numero, setNumero] = useState("");
  const [error, setError] = useState<string | null>(null);
  const draftId = useRef<string>(crypto.randomUUID());
  const [scanUrl, setScanUrl] = useState("");
  const [scanNom, setScanNom] = useState("");
  const [uploadPct, setUploadPct] = useState<number | null>(null);
  const [list, setList] = useState<EnlevementDechet[]>(() => db.getEnlevementsDechets());

  const tries = list
    .filter((x) => !ownSite || x.site === ownSite)
    .sort((a, b) => b.date.localeCompare(a.date));
  // Les 15 plus récents ; ouvert depuis la salle d'audit sur un enlèvement plus ancien : liste complète
  const focus = lireFocusPreuve();
  const visible = focus && tries.findIndex((x) => x.id === focus.id) >= 15 ? tries : tries.slice(0, 15);

  const typeConnu = TYPES_DECHETS.find((t) => t.id === typeId);
  const dangereux = typeId === TYPE_DECHET_AUTRE ? autreDangereux === "OUI" : !!typeConnu?.dangereux;
  const collecteursSite = site ? db.getSiteConfig(site as Site).collecteurs || [] : [];
  const parDonneurOrdre = collecteurSel === COLLECTEUR_DONNEUR_ORDRE;
  const collecteurNom = parDonneurOrdre ? "Donneur d'ordre" : collecteurSel === "__NOUVEAU__" ? collecteurNouveau.trim() : collecteurSel;

  const qteLabel = (x: EnlevementDechet) =>
    x.quantite !== undefined ? `${x.quantite} ${UNITES_DECHET[x.unite || "KG"]}` : `${x.quantiteKg ?? 0} kg`;

  const onType = (id: string) => {
    setTypeId(id);
    const t = TYPES_DECHETS.find((x) => x.id === id);
    if (t) setUnite(t.uniteDefaut);
  };
  const onCollecteur = (nom: string) => {
    setCollecteurSel(nom);
    if (nom === COLLECTEUR_DONNEUR_ORDRE) { setDestination("DONNEUR_ORDRE"); setAutorisation(""); return; }
    const c = collecteursSite.find((x) => x.nom === nom);
    setAutorisation(c?.autorisation || "");
  };

  // Joindre plus tard le bordereau d'un enlèvement saisi sans scan
  const attachScan = (item: EnlevementDechet, file?: File) => {
    if (!file) return;
    setError(null);
    if (typeof navigator !== "undefined" && !navigator.onLine) return setError("Hors ligne : réessayez une fois connecté.");
    if (!(file.type === "application/pdf" || /^image\/(jpeg|png|webp|heic|heif)$/.test(file.type))) return setError("Le bordereau doit être un PDF ou une photo.");
    if (file.size > MAX_SCAN_MO * 1024 * 1024) return setError(`Fichier trop volumineux (maximum ${MAX_SCAN_MO} Mo).`);
    const safeName = file.name.replace(/[^\w.\-]+/g, "_");
    const task = uploadBytesResumable(ref(storage, `enlevements_dechets/${item.id}/${Date.now()}_${safeName}`), file);
    task.on("state_changed", undefined,
      () => setError("Erreur lors de l'envoi du bordereau."),
      async () => {
        try {
          const url = await getDownloadURL(task.snapshot.ref);
          await db.saveEnlevementDechet({ ...item, scanUrl: url, scanNom: file.name });
          onLog("ENLEVEMENT_DECHET", item.id, item.site, `Enlèvement ${item.site} ${item.date}`,
            [{ field: "Bordereau joint", oldVal: "", newVal: file.name }]);
          setList(db.getEnlevementsDechets());
          onSuccess("Bordereau joint.");
        } catch { setError("Bordereau envoyé mais enregistrement impossible. Réessayez."); }
      });
  };

  const handleScan = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    setError(null);
    if (typeof navigator !== "undefined" && !navigator.onLine) {
      return setError("Hors ligne : le bordereau ne peut pas être envoyé maintenant. Réessayez une fois en ligne.");
    }
    if (!(file.type === "application/pdf" || /^image\/(jpeg|png|webp|heic|heif)$/.test(file.type))) {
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
    if (!typeId) return setError("Choisissez le type de déchet.");
    if (typeId === TYPE_DECHET_AUTRE) {
      if (typeAutre.trim().length < 3) return setError("Précisez le type de déchet (3 caractères minimum).");
      if (!autreDangereux) return setError("Indiquez si ce déchet est dangereux ou non.");
    }
    const q = Number(quantite);
    if (!quantite || !Number.isFinite(q) || q <= 0) return setError(`La quantité enlevée (${UNITES_DECHET[unite]}) doit être un nombre positif.`);
    if (q > SEUIL_CONFIRMATION[unite] && !confirmeQte) return setError(`Quantité inhabituelle (${q} ${UNITES_DECHET[unite]}) : cochez la confirmation si elle est exacte.`);
    if (!collecteurSel) return setError("Choisissez le collecteur.");
    if (collecteurNom.length < 2) return setError("Le nom du collecteur est obligatoire.");
    if (dangereux && !parDonneurOrdre && autorisation.trim().length < 2) return setError("Pour un déchet dangereux, le n° d'autorisation du collecteur est obligatoire.");
    if (!destination) return setError("La destination du déchet est obligatoire.");
    if (!parDonneurOrdre && numero.trim().length < 2) return setError("Le numéro du bordereau est obligatoire.");
    const doublon = numero.trim() !== "" && list.some((x) => x.collecteur.trim().toLowerCase() === collecteurNom.toLowerCase() && x.numeroBordereau.trim().toLowerCase() === numero.trim().toLowerCase());
    if (doublon) return setError("Ce numéro de bordereau est déjà enregistré pour ce collecteur.");
    const item: EnlevementDechet = {
      id: crypto.randomUUID(),
      site: site as Site,
      date,
      typeDechet: typeId === TYPE_DECHET_AUTRE ? `Autre : ${typeAutre.trim()}` : typeConnu!.label,
      dangereux,
      quantite: q,
      unite,
      collecteur: collecteurNom,
      autorisationCollecteur: autorisation.trim() || undefined,
      destination: destination as EnlevementDechet["destination"],
      origine: origine.trim() || undefined,
      numeroBordereau: numero.trim(),
      scanUrl: scanUrl || undefined,
      scanNom: scanNom || undefined,
      createdBy: user.name,
      createdAt: new Date().toISOString(),
    };
    try {
      await db.saveEnlevementDechet(item);
      if (!parDonneurOrdre && (!collecteursSite.some((c) => c.nom.toLowerCase() === collecteurNom.toLowerCase()) || (autorisation.trim() && collecteursSite.find((c) => c.nom === collecteurNom)?.autorisation !== autorisation.trim()))) {
        const cfg = db.getSiteConfig(item.site);
        const autres = (cfg.collecteurs || []).filter((c) => c.nom.toLowerCase() !== collecteurNom.toLowerCase());
        await db.saveSiteConfig({ ...cfg, collecteurs: [...autres, { nom: collecteurNom, autorisation: autorisation.trim() || undefined }] });
      }
      onLog("ENLEVEMENT_DECHET", item.id, item.site, `Enlèvement ${item.site} ${item.date}`,
        [{ field: "Création", oldVal: "", newVal: `${item.typeDechet} ${item.quantite} ${UNITES_DECHET[item.unite || "KG"]} — ${item.collecteur}, bordereau ${item.numeroBordereau}` }]);
      setList(db.getEnlevementsDechets());
      setDate(""); setTypeId(""); setTypeAutre(""); setAutreDangereux(""); setQuantite(""); setConfirmeQte(false); setCollecteurSel(""); setCollecteurNouveau(""); setAutorisation(""); setDestination(""); setOrigine(""); setNumero(""); setScanUrl(""); setScanNom(""); setUploadPct(null);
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
      <p key={x.id} data-focus-id={x.id} data-testid="dechet-row" className="text-[11px] font-bold text-slate-600">
        {x.date} • {x.site} • {x.typeDechet}{x.dangereux ? " (dangereux)" : ""} {qteLabel(x)} • {x.collecteur} • {x.destination ? DESTINATIONS_DECHET[x.destination] + " • " : ""}{x.numeroBordereau ? `bordereau ${x.numeroBordereau}` : "sans bordereau"}
        {x.scanUrl && x.scanUrl.startsWith("https://") ? (
          <> • <a href={x.scanUrl} target="_blank" rel="noopener noreferrer" className="text-indigo-600 underline">voir</a></>
        ) : x.destination === "DONNEUR_ORDRE" ? (
          <> • remis au donneur d'ordre</>
        ) : (
          <> • <span className="text-red-600">Bordereau à joindre</span>
            {canWrite && <> <input type="file" accept="application/pdf,image/*" className="text-[10px]" onChange={(e) => { attachScan(x, e.target.files?.[0]); e.target.value = ""; }} /></>}
          </>
        )}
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
        <Recycle className="w-4 h-4" /> Enlèvements de déchets avec bordereau (ISO 14001:2026 §8.1)
      </h3>
      <p className="text-[11px] font-semibold text-slate-500">
        Chaque enlèvement est enregistré avec le bordereau signé par le collecteur.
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
          <select data-testid="dechet-type" className={inputCls} value={typeId} onChange={(e) => onType(e.target.value)}>
            <option value="">— Choisir —</option>
            {TYPES_DECHETS.map((t) => <option key={t.id} value={t.id}>{t.label}</option>)}
            <option value={TYPE_DECHET_AUTRE}>Autre…</option>
          </select></label>
        {typeId === TYPE_DECHET_AUTRE ? (
          <div className="space-y-1">
            <input type="text" placeholder="Précisez le déchet" className={inputCls} value={typeAutre} onChange={(e) => setTypeAutre(e.target.value)} />
            <select className={inputCls} value={autreDangereux} onChange={(e) => setAutreDangereux(e.target.value as "" | "OUI" | "NON")}>
              <option value="">Dangereux ?</option><option value="OUI">Oui, dangereux</option><option value="NON">Non dangereux</option>
            </select>
          </div>
        ) : <p className="text-[11px] font-bold self-end pb-3 text-slate-500">{typeConnu ? (typeConnu.dangereux ? "Déchet dangereux" : "Déchet non dangereux") : ""}</p>}
        <label className="space-y-1"><span className={labelCls}>Quantité enlevée</span>
          <input data-testid="dechet-quantite" type="number" min={0} step="any" className={inputCls} value={quantite} onChange={(e) => { setQuantite(e.target.value); setConfirmeQte(false); }} /></label>
        <label className="space-y-1"><span className={labelCls}>Unité</span>
          <select className={inputCls} value={unite} onChange={(e) => setUnite(e.target.value as "KG" | "L" | "UNITE")}>
            {(Object.keys(UNITES_DECHET) as ("KG" | "L" | "UNITE")[]).map((u) => <option key={u} value={u}>{UNITES_DECHET[u]}</option>)}
          </select></label>
        {Number(quantite) > SEUIL_CONFIRMATION[unite] && (
          <label className="col-span-2 flex items-center gap-2 text-[11px] font-bold text-amber-700">
            <input type="checkbox" checked={confirmeQte} onChange={(e) => setConfirmeQte(e.target.checked)} /> Quantité inhabituelle : je confirme {quantite} {UNITES_DECHET[unite]}
          </label>
        )}
        <label className="space-y-1"><span className={labelCls}>Collecteur</span>
          <select data-testid="dechet-collecteur" className={inputCls} value={collecteurSel} onChange={(e) => onCollecteur(e.target.value)}>
            <option value="">— Choisir —</option>
            {collecteursSite.map((c) => <option key={c.nom} value={c.nom}>{c.nom}</option>)}
            <option value={COLLECTEUR_DONNEUR_ORDRE}>Donneur d'ordre (il évacue lui-même)</option>
            <option value="__NOUVEAU__">Autre (nouveau collecteur)…</option>
          </select>
          {collecteurSel === "__NOUVEAU__" && <input type="text" placeholder="Nom du collecteur" className={inputCls + " mt-2"} value={collecteurNouveau} onChange={(e) => setCollecteurNouveau(e.target.value)} />}
        </label>
        <label className="space-y-1"><span className={labelCls}>N° d'autorisation du collecteur{dangereux ? " (obligatoire)" : ""}</span>
          <input type="text" className={inputCls} value={autorisation} onChange={(e) => setAutorisation(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Destination du déchet</span>
          <select className={inputCls} value={destination} onChange={(e) => setDestination(e.target.value)}>
            <option value="">— Choisir —</option>
            {Object.entries(DESTINATIONS_DECHET).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
          </select></label>
        <label className="space-y-1"><span className={labelCls}>Origine du déchet (facultatif)</span>
          <input type="text" placeholder="atelier, chantier, base vie…" className={inputCls} value={origine} onChange={(e) => setOrigine(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>N° du bordereau{parDonneurOrdre ? " (facultatif)" : ""}</span>
          <input data-testid="dechet-numero" type="text" className={inputCls} value={numero} onChange={(e) => setNumero(e.target.value)} /></label>
      </div>
      <label className="space-y-1 block"><span className={labelCls}>Scan ou photo du bordereau signé (PDF ou image, {MAX_SCAN_MO} Mo max) : à joindre plus tard si vous êtes hors ligne</span>
        <input data-testid="dechet-scan" type="file" accept="application/pdf,image/*" className={inputCls} onChange={handleScan} /></label>
      {uploadPct !== null && <p className="text-[11px] font-bold text-slate-500">{uploadPct < 100 ? `Envoi du bordereau : ${uploadPct} %` : `Bordereau joint : ${scanNom}`}</p>}
      {error && <p data-testid="dechet-error" className="text-xs font-bold text-red-600">{error}</p>}
      <button type="submit" data-testid="dechet-submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">Enregistrer l'enlèvement</button>
      <div data-testid="dechet-list" className="space-y-1 pt-2">{rows}</div>
    </form>
  );
}
