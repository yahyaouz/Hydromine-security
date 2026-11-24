import React, { useState } from "react";
import { FileSignature } from "lucide-react";
import { db } from "../lib/db";
import { ContratClient, Site, UserProfile } from "../types";
import { canWriteData, isSuperUser, lockedSiteOf } from "../lib/permissions";

type Change = { field: string; oldVal: string | number; newVal: string | number };
type LogFn = (refType: "CONTRAT_CLIENT", refId: string, site: string, libelle: string, changes: Change[]) => void;

const ALL_SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

const localDateStr = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;

const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500";
const labelCls = "text-[10px] font-black text-slate-500 uppercase tracking-widest";

// Points de la revue avant engagement (ISO 9001:2026 §8.2.3.1 a à e)
export const POINTS_REVUE_CONTRAT: { id: ContratClient["pointsRevus"][number]; label: string }[] = [
  { id: "A", label: "a) Exigences du client, y compris la remise et l'après-remise de la galerie" },
  { id: "B", label: "b) Exigences non écrites mais nécessaires à l'usage prévu" },
  { id: "C", label: "c) Exigences fixées par Hydromines" },
  { id: "D", label: "d) Exigences légales et réglementaires" },
  { id: "E", label: "e) Écarts avec ce qui avait été exprimé avant" },
];

// Registre des contrats et avenants du donneur d'ordre (ISO 9001:2026 §8.2.3 et §8.2.4).
// Chaque contrat ou avenant est revu AVANT l'engagement ; un avenant met à jour les documents et prévient les équipes.
// Aucune valeur par défaut : tout est saisi.
export function ContratsClientPanel({ user, onLog, onSuccess }: { user: UserProfile; onLog: LogFn; onSuccess: (msg: string) => void }) {
  const ownSite: Site | null = lockedSiteOf(user) || null;
  const isSuper = isSuperUser(user);
  const canWrite = canWriteData(user) && (isSuper || !!ownSite);
  const sitesAllowed: Site[] = ownSite ? [ownSite] : ALL_SITES;

  const [editId, setEditId] = useState<string | null>(null);
  const [site, setSite] = useState<string>(ownSite || "");
  const [type, setType] = useState<"" | ContratClient["type"]>("");
  const [client, setClient] = useState("");
  const [reference, setReference] = useState("");
  const [objet, setObjet] = useState("");
  const [dateRevue, setDateRevue] = useState("");
  const [revuePar, setRevuePar] = useState("");
  const [points, setPoints] = useState<ContratClient["pointsRevus"]>([]);
  const [ecarts, setEcarts] = useState("");
  const [dateEngagement, setDateEngagement] = useState("");
  const [majDocs, setMajDocs] = useState("");
  const [dateComm, setDateComm] = useState("");
  const [commA, setCommA] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [list, setList] = useState<ContratClient[]>(() => db.getContratsClient());

  const visible = list
    .filter((c) => !ownSite || c.site === ownSite)
    .sort((a, b) => (b.dateRevue || "").localeCompare(a.dateRevue || ""));

  const reset = () => {
    setEditId(null);
    if (!ownSite) setSite("");
    setType(""); setClient(""); setReference(""); setObjet(""); setDateRevue(""); setRevuePar(""); setPoints([]);
    setEcarts(""); setDateEngagement(""); setMajDocs(""); setDateComm(""); setCommA("");
  };

  const startEdit = (c: ContratClient) => {
    setError(null);
    setEditId(c.id);
    setSite(c.site); setType(c.type); setClient(c.client); setReference(c.reference); setObjet(c.objet);
    setDateRevue(c.dateRevue); setRevuePar(c.revuePar); setPoints(c.pointsRevus || []); setEcarts(c.ecartsResolus);
    setDateEngagement(c.dateEngagement); setMajDocs(c.documentsMisAJour || ""); setDateComm(c.dateCommunication || ""); setCommA(c.communiqueA || "");
  };

  const togglePoint = (id: ContratClient["pointsRevus"][number]) =>
    setPoints((p) => (p.includes(id) ? p.filter((x) => x !== id) : [...p, id]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    const today = localDateStr();
    if (!site) return setError("Le site est obligatoire.");
    if (!sitesAllowed.includes(site as Site)) return setError("Vous ne pouvez saisir que pour votre site.");
    if (!type) return setError("Choisissez : contrat ou avenant.");
    if (!client.trim()) return setError("Le donneur d'ordre est obligatoire.");
    if (reference.trim().length < 2) return setError("La référence du contrat ou de l'avenant est obligatoire.");
    if (objet.trim().length < 5) return setError("L'objet est obligatoire (5 caractères minimum).");
    if (!dateRevue) return setError("La date de la revue est obligatoire (ISO 9001 §8.2.3.1).");
    if (dateRevue > today) return setError("La date de revue ne peut pas être dans le futur.");
    if (revuePar.trim().length < 3) return setError("Indiquez qui a fait la revue.");
    if (ecarts.trim().length < 10) return setError("Écrivez comment les écarts ont été résolus, ou qu'il n'y en a pas (10 caractères minimum).");
    if (!dateEngagement) return setError("La date de signature ou d'engagement est obligatoire.");
    if (dateEngagement > today) return setError("La date d'engagement ne peut pas être dans le futur.");
    if (type === "AVENANT") {
      if (majDocs.trim().length < 5) return setError("Avenant : indiquez les documents mis à jour (ISO 9001 §8.2.4).");
      if (!dateComm) return setError("Avenant : la date de communication aux personnes concernées est obligatoire (ISO 9001 §8.2.4).");
      if (dateComm > today) return setError("La date de communication ne peut pas être dans le futur.");
      if (commA.trim().length < 3) return setError("Avenant : indiquez à qui la modification a été communiquée.");
    }
    const existing = editId ? list.find((c) => c.id === editId) : undefined;
    const item: ContratClient = {
      id: existing?.id || crypto.randomUUID(),
      site: site as Site,
      type,
      client: client.trim(),
      reference: reference.trim(),
      objet: objet.trim(),
      dateRevue,
      revuePar: revuePar.trim(),
      pointsRevus: points,
      ecartsResolus: ecarts.trim(),
      dateEngagement,
      ...(type === "AVENANT" ? { documentsMisAJour: majDocs.trim(), dateCommunication: dateComm, communiqueA: commA.trim() } : {}),
      createdBy: existing?.createdBy || user.name,
      createdAt: existing?.createdAt || new Date().toISOString(),
    };
    try {
      await db.saveContratClient(item);
      const labels: Record<string, string> = {
        type: "Type", client: "Donneur d'ordre", reference: "Référence", objet: "Objet", dateRevue: "Date de revue", revuePar: "Revue par",
        ecartsResolus: "Écarts résolus", dateEngagement: "Engagement", documentsMisAJour: "Documents mis à jour", dateCommunication: "Communication", communiqueA: "Communiqué à",
      };
      const changes: Change[] = existing
        ? Object.keys(labels)
            .filter((k) => String((existing as any)[k] ?? "") !== String((item as any)[k] ?? ""))
            .map((k) => ({ field: labels[k], oldVal: (existing as any)[k] ?? "", newVal: (item as any)[k] ?? "" }))
        : [{ field: "Création", oldVal: "", newVal: `${item.type === "CONTRAT" ? "Contrat" : "Avenant"} ${item.reference} (${item.client}), revu le ${item.dateRevue}` }];
      onLog("CONTRAT_CLIENT", item.id, item.site, `${item.type === "CONTRAT" ? "Contrat" : "Avenant"} ${item.site} ${item.reference}`, changes);
      setList(db.getContratsClient());
      reset();
      onSuccess(existing ? "Contrat ou avenant mis à jour." : "Contrat ou avenant enregistré.");
    } catch (err: any) {
      setError("Erreur lors de l'enregistrement : " + (err?.message || err));
    }
  };

  const rows = visible.length === 0 ? (
    <p className="text-xs font-bold text-slate-400">Aucun contrat ni avenant enregistré.</p>
  ) : (
    visible.map((c) => (
      <div key={c.id} data-testid="contrat-row" className="flex items-start justify-between gap-3 text-[11px] font-bold text-slate-600">
        <p>
          {c.site} • {c.type === "CONTRAT" ? "Contrat" : "Avenant"} {c.reference} • {c.client} — revu le {c.dateRevue} par {c.revuePar} ({c.pointsRevus.length}/5 points) • engagé le {c.dateEngagement}
          {c.dateRevue > c.dateEngagement ? " • revue APRÈS l'engagement" : ""}
          {c.type === "AVENANT" && c.dateCommunication ? ` • communiqué le ${c.dateCommunication}` : ""}
        </p>
        {canWrite && (
          <button type="button" data-testid="contrat-edit" onClick={() => startEdit(c)} className="text-[9px] text-indigo-600 font-black uppercase cursor-pointer shrink-0">
            Mettre à jour
          </button>
        )}
      </div>
    ))
  );

  if (!canWrite) {
    return (
      <div data-testid="contrat-readonly" className="bg-white p-6 rounded-[2rem] border border-slate-200 space-y-2">
        <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
          <FileSignature className="w-4 h-4" /> Contrats et avenants du donneur d'ordre (consultation)
        </h3>
        {rows}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate data-testid="contrat-form" className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-5">
      <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
        <FileSignature className="w-4 h-4" /> Contrats et avenants du donneur d'ordre (ISO 9001:2026 §8.2.3 et §8.2.4)
      </h3>
      <p className="text-[11px] font-semibold text-slate-500">
        Chaque contrat ou avenant est revu avant de s'engager (points a à e, écarts résolus). Un avenant demande en plus la mise à jour des documents et la communication aux personnes concernées.
      </p>
      <div className="grid grid-cols-2 gap-4">
        <label className="space-y-1"><span className={labelCls}>Site</span>
          <select data-testid="contrat-site" className={inputCls} value={site} onChange={(e) => setSite(e.target.value)} disabled={!!editId}>
            {!ownSite && <option value="">— Choisir —</option>}
            {sitesAllowed.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></label>
        <label className="space-y-1"><span className={labelCls}>Contrat ou avenant</span>
          <select data-testid="contrat-type" className={inputCls} value={type} onChange={(e) => setType(e.target.value as any)}>
            <option value="">— Choisir —</option>
            <option value="CONTRAT">Contrat</option>
            <option value="AVENANT">Avenant</option>
          </select></label>
        <label className="space-y-1"><span className={labelCls}>Donneur d'ordre</span>
          <input data-testid="contrat-client" type="text" className={inputCls} value={client} onChange={(e) => setClient(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Référence</span>
          <input data-testid="contrat-ref" type="text" className={inputCls} value={reference} onChange={(e) => setReference(e.target.value)} /></label>
        <label className="space-y-1 col-span-2"><span className={labelCls}>Objet (galerie, métrage, section, délai…)</span>
          <input data-testid="contrat-objet" type="text" className={inputCls} value={objet} onChange={(e) => setObjet(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Date de la revue</span>
          <input data-testid="contrat-date-revue" type="date" className={inputCls} value={dateRevue} onChange={(e) => setDateRevue(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Revue faite par</span>
          <input data-testid="contrat-revue-par" type="text" className={inputCls} value={revuePar} onChange={(e) => setRevuePar(e.target.value)} /></label>
      </div>
      <div className="p-4 bg-indigo-50/60 border border-indigo-200 rounded-2xl space-y-2">
        <span className={labelCls}>Points revus avant l'engagement (§8.2.3.1)</span>
        {POINTS_REVUE_CONTRAT.map((pt) => (
          <label key={pt.id} className="flex items-center gap-2 text-xs font-semibold text-slate-700 cursor-pointer">
            <input type="checkbox" data-testid={`contrat-point-${pt.id}`} checked={points.includes(pt.id)} onChange={() => togglePoint(pt.id)} />
            {pt.label}
          </label>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-4">
        <label className="space-y-1 col-span-2"><span className={labelCls}>Écarts trouvés et comment ils ont été résolus (ou « aucun écart »)</span>
          <textarea data-testid="contrat-ecarts" rows={2} className={inputCls} value={ecarts} onChange={(e) => setEcarts(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Date de signature ou d'engagement</span>
          <input data-testid="contrat-date-engagement" type="date" className={inputCls} value={dateEngagement} onChange={(e) => setDateEngagement(e.target.value)} /></label>
      </div>
      {type === "AVENANT" && (
        <div data-testid="contrat-avenant-bloc" className="p-4 bg-amber-50 border border-amber-200 rounded-2xl grid grid-cols-2 gap-4">
          <label className="space-y-1 col-span-2"><span className={labelCls}>Documents mis à jour (§8.2.4)</span>
            <input data-testid="contrat-maj-docs" type="text" className={inputCls} value={majDocs} onChange={(e) => setMajDocs(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Date de communication</span>
            <input data-testid="contrat-date-comm" type="date" className={inputCls} value={dateComm} onChange={(e) => setDateComm(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Communiqué à</span>
            <input data-testid="contrat-comm-a" type="text" className={inputCls} value={commA} onChange={(e) => setCommA(e.target.value)} placeholder="Ex : responsable de site, chefs de poste" /></label>
        </div>
      )}
      {error && <p data-testid="contrat-error" className="text-xs font-bold text-red-600">{error}</p>}
      <div className="flex gap-3">
        <button type="submit" data-testid="contrat-submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">
          {editId ? "Enregistrer la mise à jour" : "Enregistrer"}
        </button>
        {editId && (
          <button type="button" onClick={reset} className="px-5 py-2.5 border border-slate-200 text-slate-500 rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">
            Annuler
          </button>
        )}
      </div>
      <div data-testid="contrat-list" className="space-y-1 pt-2">{rows}</div>
    </form>
  );
}
