import React, { useState } from "react";
import { PackageCheck } from "lucide-react";
import { db } from "../lib/db";
import { BienClient, Site, UserProfile } from "../types";
import { canWriteData, isSuperUser, lockedSiteOf } from "../lib/permissions";
import { ResponsableSelect } from "./ResponsableSelect";
import { ETATS_BIEN_CLIENT, PERIODE_VERIF_BIENS_CLIENT_MOIS } from "../constants/qualite9001";

type Change = { field: string; oldVal: string | number; newVal: string | number };
type LogFn = (
  refType: "BIEN_CLIENT",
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
const labelCls = "text-[10px] font-black text-slate-500 uppercase tracking-widest";

const etatLabel = (e: BienClient["etat"]) => ETATS_BIEN_CLIENT.find((x) => x.id === e)?.label || e;

// Inventaire des biens fournis par le client et utilisés par Hydromines (ISO 9001:2026 §8.5.3 :
// identifier, vérifier, protéger, notifier toute perte ou dégât). Aucune valeur par défaut : tout est saisi.
export function BiensClientPanel({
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

  const [editId, setEditId] = useState<string | null>(null);
  const [site, setSite] = useState<string>(ownSite || "");
  const [clientSel, setClientSel] = useState("");
  const [clientNouveau, setClientNouveau] = useState("");
  const [designation, setDesignation] = useState("");
  const [identifiant, setIdentifiant] = useState("");
  const [emplacement, setEmplacement] = useState("");
  const [quantite, setQuantite] = useState("");
  const [unite, setUnite] = useState<"unités" | "mètres" | "lots">("unités");
  const [dateVerif, setDateVerif] = useState("");
  const [verifiePar, setVerifiePar] = useState("");
  const [etat, setEtat] = useState<"" | BienClient["etat"]>("");
  const [dateNotif, setDateNotif] = useState("");
  const [notifResume, setNotifResume] = useState("");
  const [defResp, setDefResp] = useState("");
  const [defDelai, setDefDelai] = useState("");
  const [restitue, setRestitue] = useState(false);
  const [dateRestit, setDateRestit] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [list, setList] = useState<BienClient[]>(() => db.getBiensClient());

  const clientsSite = site ? db.getSiteConfig(site as Site).clients || [] : [];
  const clientNom = clientSel === "__NOUVEAU__" ? clientNouveau.trim() : clientSel;
  const existingEdit = editId ? list.find((b) => b.id === editId) : undefined;

  const visible = list
    .filter((b) => !ownSite || b.site === ownSite)
    .sort((a, b) => Number(!!a.restitueLe) - Number(!!b.restitueLe) || a.site.localeCompare(b.site) || a.designation.localeCompare(b.designation));

  // Vérification en retard : au-delà de la période retenue (méthode Hydromines), hors biens restitués
  const limiteVerif = (() => {
    const d = new Date();
    d.setMonth(d.getMonth() - PERIODE_VERIF_BIENS_CLIENT_MOIS);
    return localDateStr(d);
  })();
  const enRetard = (b: BienClient) => !b.restitueLe && b.dateVerification < limiteVerif;

  const reset = () => {
    setEditId(null);
    if (!ownSite) setSite("");
    setClientSel(""); setClientNouveau(""); setDesignation(""); setIdentifiant(""); setEmplacement(""); setQuantite(""); setUnite("unités");
    setDateVerif(""); setVerifiePar(""); setEtat(""); setDateNotif(""); setNotifResume(""); setDefResp(""); setDefDelai("");
    setRestitue(false); setDateRestit("");
  };

  const startEdit = (b: BienClient) => {
    setError(null);
    setEditId(b.id);
    setSite(b.site);
    const connu = (db.getSiteConfig(b.site).clients || []).includes(b.client);
    setClientSel(connu ? b.client : "__NOUVEAU__"); setClientNouveau(connu ? "" : b.client);
    setDesignation(b.designation); setIdentifiant(b.identifiant || ""); setEmplacement(b.emplacement || "");
    setQuantite(String(b.quantite)); setUnite(b.unite || "unités");
    setDateVerif(b.dateVerification); setVerifiePar(b.verifiePar || ""); setEtat(b.etat);
    setDateNotif(b.dateNotificationClient || ""); setNotifResume(b.notificationResume || ""); setDefResp(""); setDefDelai("");
    setRestitue(!!b.restitueLe); setDateRestit(b.restitueLe || "");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const today = localDateStr();
    if (!site) return setError("Le site est obligatoire.");
    if (!sitesAllowed.includes(site as Site)) return setError("Vous ne pouvez saisir que pour votre site.");
    if (!clientSel) return setError("Le client propriétaire du bien est obligatoire.");
    if (clientNom.length < 2) return setError("Le nom du client propriétaire est obligatoire.");
    if (designation.trim().length < 3) return setError("La désignation du bien est obligatoire (3 caractères minimum).");
    const q = Number(quantite);
    if (unite === "mètres") {
      if (!quantite || !Number.isFinite(q) || q <= 0) return setError("La longueur en mètres doit être un nombre supérieur à 0.");
    } else if (!quantite || !Number.isInteger(q) || q < 1) {
      return setError("La quantité doit être un nombre entier supérieur ou égal à 1.");
    }
    if (!dateVerif) return setError("La date de la dernière vérification est obligatoire.");
    if (dateVerif > today) return setError("La date de vérification ne peut pas être dans le futur.");
    if (existingEdit && dateVerif < existingEdit.dateVerification) return setError("La nouvelle vérification ne peut pas être antérieure à la précédente.");
    if (!verifiePar.trim()) return setError("Indiquez qui a vérifié le bien.");
    if (!etat) return setError("L'état constaté est obligatoire.");
    const notifRequise = etat !== "BON";
    if (notifRequise) {
      if (!dateNotif) return setError("Pour un bien perdu, endommagé ou impropre, la date de notification au client est obligatoire (ISO 9001 §8.5.3).");
      if (dateNotif > today) return setError("La date de notification ne peut pas être dans le futur.");
      if (notifResume.trim().length < 15) return setError("Résumez ce qui a été notifié au client (15 caractères minimum).");
    }
    if (restitue) {
      if (!dateRestit) return setError("La date de restitution au client est obligatoire.");
      if (dateRestit > today) return setError("La date de restitution ne peut pas être dans le futur.");
      if (dateRestit < dateVerif) return setError("La restitution ne peut pas précéder la dernière vérification.");
    }
    const cle = (x: { client: string; designation: string; identifiant?: string }) => `${x.client}|${x.designation}|${x.identifiant || ""}`.trim().toLowerCase();
    if (list.some((b) => b.id !== editId && b.site === site && cle(b) === cle({ client: clientNom, designation: designation.trim(), identifiant: identifiant.trim() }))) {
      return setError("Ce bien existe déjà pour ce client : augmentez sa quantité, ou renseignez un n° d'identification pour le distinguer.");
    }
    // Bien perdu, endommagé ou impropre : une action interne est obligatoire (anomalie dans les Plans d'actions)
    const besoinAnomalie = notifRequise && !restitue && !existingEdit?.anomalyId;
    if (besoinAnomalie && (!defResp.trim() || !defDelai)) return setError("Bien non conforme : indiquez le responsable et le délai de l'action à mener.");
    if (besoinAnomalie && defDelai < today) return setError("Le délai de l'action ne peut pas être dans le passé.");

    try {
      let anomalyId = existingEdit?.anomalyId;
      if (besoinAnomalie) {
        const ano = await db.createAutoAnomalie({
          site: site as Site,
          description: `Bien du client ${etat === "PERDU" ? "perdu" : etat === "ENDOMMAGE" ? "endommagé" : "impropre à l'usage"} : ${designation.trim()}${identifiant.trim() ? ` (${identifiant.trim()})` : ""} — ${clientNom}`,
          zone: emplacement.trim() || "Biens du client",
          categorie: "Qualité",
          responsable: defResp.trim(),
          actionCorrective: etat === "PERDU"
            ? "Rechercher le bien, établir le constat avec le client et décider du remplacement"
            : "Réparer, remplacer ou retirer le bien après accord du client",
          delai: defDelai,
          detecteur: user.name,
        });
        anomalyId = ano.id;
      }
      const item: BienClient = {
        id: existingEdit?.id || crypto.randomUUID(),
        site: site as Site,
        client: clientNom,
        designation: designation.trim(),
        ...(identifiant.trim() ? { identifiant: identifiant.trim() } : {}),
        ...(emplacement.trim() ? { emplacement: emplacement.trim() } : {}),
        quantite: q,
        ...(unite !== "unités" ? { unite } : {}),
        dateVerification: dateVerif,
        verifiePar: verifiePar.trim(),
        etat,
        ...(notifRequise ? { dateNotificationClient: dateNotif, notificationResume: notifResume.trim() } : {}),
        ...(restitue ? { restitueLe: dateRestit } : {}),
        ...(anomalyId ? { anomalyId } : {}),
        createdBy: existingEdit?.createdBy || user.name,
        createdAt: existingEdit?.createdAt || new Date().toISOString(),
      };
      await db.saveBienClient(item);
      if (!clientsSite.some((c) => c.toLowerCase() === clientNom.toLowerCase())) {
        const cfg = db.getSiteConfig(item.site);
        await db.saveSiteConfig({ ...cfg, clients: [...(cfg.clients || []), clientNom] });
      }
      const labels: Record<string, string> = {
        client: "Client", designation: "Désignation", identifiant: "N° d'identification", emplacement: "Emplacement", quantite: "Quantité",
        unite: "Unité", dateVerification: "Vérification", verifiePar: "Vérifié par", etat: "État",
        dateNotificationClient: "Notification au client", notificationResume: "Résumé de la notification", restitueLe: "Restitué au client le",
      };
      const changes: Change[] = existingEdit
        ? Object.keys(labels)
            .filter((k) => String((existingEdit as any)[k] ?? "") !== String((item as any)[k] ?? ""))
            .map((k) => ({ field: labels[k], oldVal: (existingEdit as any)[k] ?? "", newVal: (item as any)[k] ?? "" }))
        : [{ field: "Création", oldVal: "", newVal: `${item.designation} ×${item.quantite} (${item.client}) — ${etatLabel(item.etat)}, vérifié par ${item.verifiePar}` }];
      onLog("BIEN_CLIENT", item.id, item.site, `Bien client ${item.site} ${item.designation}`, changes);
      setList(db.getBiensClient());
      reset();
      onSuccess(besoinAnomalie ? "Bien enregistré. Une anomalie a été créée dans les Plans d'actions." : existingEdit ? "Bien du client mis à jour." : "Bien du client enregistré.");
    } catch (err: any) {
      setError("Erreur lors de l'enregistrement : " + (err?.message || err));
    }
  };

  const rows = visible.length === 0 ? (
    <p className="text-xs font-bold text-slate-400">Aucun bien du client inventorié.</p>
  ) : (
    visible.map((b) => (
      <div key={b.id} data-focus-id={b.id} data-testid="bien-row" className="flex items-start justify-between gap-3 text-[11px] font-bold text-slate-600">
        <p className={b.restitueLe ? "text-slate-400" : ""}>
          {b.site} • {b.designation}{b.identifiant ? ` (${b.identifiant})` : ""} ×{b.quantite}{b.unite && b.unite !== "unités" ? ` ${b.unite}` : ""}{b.emplacement ? ` • ${b.emplacement}` : ""} • {b.client} — vérifié le {b.dateVerification}{b.verifiePar ? ` par ${b.verifiePar}` : ""} • {etatLabel(b.etat)}
          {b.etat !== "BON" && b.dateNotificationClient ? ` • notifié le ${b.dateNotificationClient}` : ""}
          {b.restitueLe ? ` • restitué au client le ${b.restitueLe}` : ""}
          {enRetard(b) ? <span className="text-red-600"> • vérification en retard (plus de {PERIODE_VERIF_BIENS_CLIENT_MOIS} mois)</span> : null}
        </p>
        {canWrite && (
          <button type="button" data-testid="bien-edit" onClick={() => startEdit(b)} className="text-[9px] text-indigo-600 font-black uppercase cursor-pointer shrink-0">
            Mettre à jour
          </button>
        )}
      </div>
    ))
  );

  if (!canWrite) {
    return (
      <div data-testid="bien-readonly" className="bg-white p-6 rounded-[2rem] border border-slate-200 space-y-2">
        <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
          <PackageCheck className="w-4 h-4" /> Biens fournis par le client (consultation)
        </h3>
        {rows}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate data-testid="bien-form" className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-5">
      <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
        <PackageCheck className="w-4 h-4" /> Biens fournis par le client (ISO 9001:2026 §8.5.3)
      </h3>
      <p className="text-[11px] font-semibold text-slate-500">
        Matériel du client utilisé sur le site (ventilation, pompes à eau, colliers, becs ou pinces à purger…). Chaque bien doit être vérifié au moins tous les {PERIODE_VERIF_BIENS_CLIENT_MOIS} mois (méthode Hydromines) ; toute perte, dégât ou inaptitude doit être notifiée au client.
      </p>
      <div className="grid grid-cols-2 gap-4">
        <label className="space-y-1"><span className={labelCls}>Site</span>
          <select data-testid="bien-site" className={inputCls} value={site} onChange={(e) => { setSite(e.target.value); setClientSel(""); setVerifiePar(""); }} disabled={!!editId}>
            {!ownSite && <option value="">— Choisir —</option>}
            {sitesAllowed.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></label>
        <label className="space-y-1"><span className={labelCls}>Client propriétaire</span>
          <select data-testid="bien-client" className={inputCls} value={clientSel} onChange={(e) => setClientSel(e.target.value)}>
            <option value="">— Choisir —</option>
            {clientsSite.map((c) => <option key={c} value={c}>{c}</option>)}
            <option value="__NOUVEAU__">Autre (nouveau client)…</option>
          </select>
          {clientSel === "__NOUVEAU__" && <input data-testid="bien-client-nouveau" type="text" placeholder="Nom du client" className={inputCls + " mt-2"} value={clientNouveau} onChange={(e) => setClientNouveau(e.target.value)} />}
        </label>
        <label className="space-y-1"><span className={labelCls}>Désignation du bien</span>
          <input data-testid="bien-designation" type="text" className={inputCls} value={designation} onChange={(e) => setDesignation(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>N° d'identification (facultatif)</span>
          <input data-testid="bien-identifiant" type="text" className={inputCls} value={identifiant} onChange={(e) => setIdentifiant(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Emplacement (galerie, chantier, magasin…)</span>
          <input data-testid="bien-emplacement" type="text" className={inputCls} value={emplacement} onChange={(e) => setEmplacement(e.target.value)} /></label>
        <div className="grid grid-cols-2 gap-2">
          <label className="space-y-1"><span className={labelCls}>Quantité</span>
            <input data-testid="bien-quantite" type="number" min={unite === "mètres" ? 0 : 1} step={unite === "mètres" ? "any" : 1} className={inputCls} value={quantite} onChange={(e) => setQuantite(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Unité</span>
            <select data-testid="bien-unite" className={inputCls} value={unite} onChange={(e) => setUnite(e.target.value as typeof unite)}>
              <option value="unités">unités</option><option value="mètres">mètres</option><option value="lots">lots</option>
            </select></label>
        </div>
        <label className="space-y-1"><span className={labelCls}>Dernière vérification</span>
          <input data-testid="bien-date-verif" type="date" className={inputCls} value={dateVerif} onChange={(e) => setDateVerif(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Vérifié par</span>
          <ResponsableSelect workers={db.getTravailleurs().filter((w) => w.site === site && w.actif !== false)} value={verifiePar} onChange={setVerifiePar} className={inputCls} /></label>
        <label className="space-y-1"><span className={labelCls}>État constaté</span>
          <select data-testid="bien-etat" className={inputCls} value={etat} onChange={(e) => setEtat(e.target.value as any)}>
            <option value="">— Choisir —</option>
            {ETATS_BIEN_CLIENT.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select></label>
      </div>
      {etat && etat !== "BON" && (
        <div data-testid="bien-notif-bloc" className="p-4 bg-rose-50 border border-rose-200 rounded-2xl grid grid-cols-2 gap-4">
          <label className="space-y-1"><span className={labelCls}>Date de notification au client</span>
            <input data-testid="bien-date-notif" type="date" className={inputCls} value={dateNotif} onChange={(e) => setDateNotif(e.target.value)} /></label>
          <label className="space-y-1 col-span-2"><span className={labelCls}>Ce qui a été notifié (15 caractères minimum)</span>
            <textarea data-testid="bien-notif-resume" rows={2} className={inputCls} value={notifResume} onChange={(e) => setNotifResume(e.target.value)} /></label>
        </div>
      )}
      {etat && etat !== "BON" && !restitue && !existingEdit?.anomalyId && (
        <div data-testid="bien-defaut-bloc" className="p-4 bg-amber-50 border border-amber-200 rounded-2xl grid grid-cols-2 gap-4">
          <label className="space-y-1"><span className={labelCls}>Responsable de l'action (réparer, remplacer, retrouver)</span>
            <ResponsableSelect workers={db.getTravailleurs().filter((w) => w.site === site && w.actif !== false)} value={defResp} onChange={setDefResp} className={inputCls} /></label>
          <label className="space-y-1"><span className={labelCls}>Délai</span>
            <input data-testid="bien-delai" type="date" className={inputCls} value={defDelai} onChange={(e) => setDefDelai(e.target.value)} /></label>
        </div>
      )}
      {editId && (
        <div className="space-y-2">
          <label className="flex items-center gap-2 text-[11px] font-bold text-slate-600">
            <input data-testid="bien-restitue" type="checkbox" checked={restitue} onChange={(e) => setRestitue(e.target.checked)} /> Bien restitué au client (il sort de la vérification périodique)
          </label>
          {restitue && (
            <label className="space-y-1 block"><span className={labelCls}>Date de restitution</span>
              <input data-testid="bien-date-restit" type="date" className={inputCls} value={dateRestit} onChange={(e) => setDateRestit(e.target.value)} /></label>
          )}
        </div>
      )}
      {error && <p data-testid="bien-error" className="text-xs font-bold text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" data-testid="bien-submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">
          {editId ? "Enregistrer la mise à jour" : "Enregistrer le bien"}
        </button>
        {editId && (
          <button type="button" onClick={reset} className="px-5 py-2.5 border border-slate-200 text-slate-500 rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">
            Annuler
          </button>
        )}
      </div>
      <div data-testid="bien-list" className="space-y-1 pt-2">{rows}</div>
    </form>
  );
}
