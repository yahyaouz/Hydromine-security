import React, { useState } from "react";
import { PackageCheck } from "lucide-react";
import { db } from "../lib/db";
import { BienClient, Site, UserProfile } from "../types";
import { canWriteData, isSuperUser, lockedSiteOf } from "../lib/permissions";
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
  const [client, setClient] = useState("");
  const [designation, setDesignation] = useState("");
  const [quantite, setQuantite] = useState("");
  const [dateVerif, setDateVerif] = useState("");
  const [etat, setEtat] = useState<"" | BienClient["etat"]>("");
  const [dateNotif, setDateNotif] = useState("");
  const [notifResume, setNotifResume] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [list, setList] = useState<BienClient[]>(() => db.getBiensClient());

  const visible = list
    .filter((b) => !ownSite || b.site === ownSite)
    .sort((a, b) => a.site.localeCompare(b.site) || a.designation.localeCompare(b.designation));

  const reset = () => {
    setEditId(null);
    if (!ownSite) setSite("");
    setClient(""); setDesignation(""); setQuantite(""); setDateVerif(""); setEtat(""); setDateNotif(""); setNotifResume("");
  };

  const startEdit = (b: BienClient) => {
    setError(null);
    setEditId(b.id);
    setSite(b.site); setClient(b.client); setDesignation(b.designation); setQuantite(String(b.quantite));
    setDateVerif(b.dateVerification); setEtat(b.etat); setDateNotif(b.dateNotificationClient || ""); setNotifResume(b.notificationResume || "");
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const today = localDateStr();
    if (!site) return setError("Le site est obligatoire.");
    if (!sitesAllowed.includes(site as Site)) return setError("Vous ne pouvez saisir que pour votre site.");
    if (!client.trim()) return setError("Le client propriétaire du bien est obligatoire.");
    if (designation.trim().length < 3) return setError("La désignation du bien est obligatoire (3 caractères minimum).");
    const q = Number(quantite);
    if (!quantite || !Number.isInteger(q) || q < 1) return setError("La quantité doit être un nombre entier supérieur ou égal à 1.");
    if (!dateVerif) return setError("La date de la dernière vérification est obligatoire.");
    if (dateVerif > today) return setError("La date de vérification ne peut pas être dans le futur.");
    if (!etat) return setError("L'état constaté est obligatoire.");
    const notifRequise = etat !== "BON";
    if (notifRequise) {
      if (!dateNotif) return setError("Pour un bien perdu, endommagé ou impropre, la date de notification au client est obligatoire (ISO 9001 §8.5.3).");
      if (dateNotif > today) return setError("La date de notification ne peut pas être dans le futur.");
      if (notifResume.trim().length < 15) return setError("Résumez ce qui a été notifié au client (15 caractères minimum).");
    }

    const existing = editId ? list.find((b) => b.id === editId) : undefined;
    const item: BienClient = {
      id: existing?.id || crypto.randomUUID(),
      site: site as Site,
      client: client.trim(),
      designation: designation.trim(),
      quantite: q,
      dateVerification: dateVerif,
      etat,
      ...(notifRequise ? { dateNotificationClient: dateNotif, notificationResume: notifResume.trim() } : {}),
      createdBy: existing?.createdBy || user.name,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    try {
      await db.saveBienClient(item);
      const labels: Record<string, string> = {
        client: "Client", designation: "Désignation", quantite: "Quantité", dateVerification: "Vérification",
        etat: "État", dateNotificationClient: "Notification au client", notificationResume: "Résumé de la notification",
      };
      const changes: Change[] = existing
        ? Object.keys(labels)
            .filter((k) => String((existing as any)[k] ?? "") !== String((item as any)[k] ?? ""))
            .map((k) => ({ field: labels[k], oldVal: (existing as any)[k] ?? "", newVal: (item as any)[k] ?? "" }))
        : [{ field: "Création", oldVal: "", newVal: `${item.designation} ×${item.quantite} (${item.client}) — ${etatLabel(item.etat)}` }];
      onLog("BIEN_CLIENT", item.id, item.site, `Bien client ${item.site} ${item.designation}`, changes);
      setList(db.getBiensClient());
      reset();
      onSuccess(existing ? "Bien du client mis à jour." : "Bien du client enregistré.");
    } catch (err: any) {
      setError("Erreur lors de l'enregistrement : " + (err?.message || err));
    }
  };

  const rows = visible.length === 0 ? (
    <p className="text-xs font-bold text-slate-400">Aucun bien du client inventorié.</p>
  ) : (
    visible.map((b) => (
      <div key={b.id} data-testid="bien-row" className="flex items-start justify-between gap-3 text-[11px] font-bold text-slate-600">
        <p>
          {b.site} • {b.designation} ×{b.quantite} • {b.client} — vérifié le {b.dateVerification} • {etatLabel(b.etat)}
          {b.etat !== "BON" && b.dateNotificationClient ? ` • notifié le ${b.dateNotificationClient}` : ""}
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
          <select data-testid="bien-site" className={inputCls} value={site} onChange={(e) => setSite(e.target.value)} disabled={!!editId}>
            {!ownSite && <option value="">— Choisir —</option>}
            {sitesAllowed.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></label>
        <label className="space-y-1"><span className={labelCls}>Client propriétaire</span>
          <input data-testid="bien-client" type="text" className={inputCls} value={client} onChange={(e) => setClient(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Désignation du bien</span>
          <input data-testid="bien-designation" type="text" className={inputCls} value={designation} onChange={(e) => setDesignation(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Quantité</span>
          <input data-testid="bien-quantite" type="number" min={1} step={1} className={inputCls} value={quantite} onChange={(e) => setQuantite(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Dernière vérification</span>
          <input data-testid="bien-date-verif" type="date" className={inputCls} value={dateVerif} onChange={(e) => setDateVerif(e.target.value)} /></label>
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
