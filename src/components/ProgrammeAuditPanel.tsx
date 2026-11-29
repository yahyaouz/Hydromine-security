import React, { useState } from "react";
import { CalendarCheck } from "lucide-react";
import { db } from "../lib/db";
import { AuditProgramme, Site, UserProfile } from "../types";
import { canWriteData, isSuperUser, lockedSiteOf } from "../lib/permissions";

type Change = { field: string; oldVal: string | number; newVal: string | number };
type LogFn = (refType: "PROGRAMME_AUDIT", refId: string, site: string, libelle: string, changes: Change[]) => void;

const ALL_SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
const PORTEES: { id: AuditProgramme["portee"]; label: string }[] = [
  { id: "ENVIRONNEMENT", label: "Environnement (ISO 14001)" },
  { id: "SECURITE", label: "SST (ISO 45001)" },
  { id: "QUALITE", label: "Qualité (ISO 9001)" },
  { id: "MULTIPLE", label: "Intégré QSE" },
];

const inputCls =
  "w-full px-3 py-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500";
const labelCls = "text-[10px] font-black text-slate-500 uppercase tracking-widest";

// Programme d'audit interne : dates prévues par chantier (ISO 14001:2026 §9.2.1 « à intervalles planifiés »).
// La clause 9.2 compare ces dates aux audits réellement faits dans Visites de terrain. Aucune date n'est préremplie.
export function ProgrammeAuditPanel({ user, onLog, onSuccess }: { user: UserProfile; onLog: LogFn; onSuccess: (msg: string) => void }) {
  const ownSite: Site | null = lockedSiteOf(user) || null;
  const isSuper = isSuperUser(user);
  const canWrite = canWriteData(user) && (isSuper || !!ownSite);
  const sitesAllowed: Site[] = ownSite ? [ownSite] : ALL_SITES;

  const [site, setSite] = useState<string>(ownSite || "");
  const [datePrevue, setDatePrevue] = useState("");
  const [portee, setPortee] = useState<"" | AuditProgramme["portee"]>("");
  const [processus, setProcessus] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [list, setList] = useState<AuditProgramme[]>(() => db.getProgrammeAudits());

  // Réalisé = un audit de même portée (ou intégré) du même chantier dans le même mois que la date prévue
  const audits = db.getAudits().filter((a) => !a.deleted);
  const realise = (p: AuditProgramme) =>
    audits.some((a) => a.site === p.site && (a.date || "").slice(0, 7) === p.datePrevue.slice(0, 7) &&
      (a.portee === p.portee || a.portee === "MULTIPLE" || p.portee === "MULTIPLE"));

  const visible = list
    .filter((p) => !ownSite || p.site === ownSite)
    .sort((a, b) => b.datePrevue.localeCompare(a.datePrevue) || a.site.localeCompare(b.site))
    .slice(0, 24);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!site) return setError("Le site est obligatoire.");
    if (!sitesAllowed.includes(site as Site)) return setError("Vous ne pouvez saisir que pour votre site.");
    if (!datePrevue) return setError("La date prévue est obligatoire.");
    if (!portee) return setError("La portée de l'audit est obligatoire.");
    if (processus.trim().length < 3) return setError("Indiquez le processus ou la zone à auditer (3 caractères minimum).");
    if (list.some((p) => p.site === site && p.datePrevue === datePrevue && p.portee === portee)) {
      return setError("Cet audit est déjà prévu à cette date pour ce site.");
    }
    const item: AuditProgramme = {
      id: crypto.randomUUID(),
      site: site as Site,
      datePrevue,
      portee,
      processus: processus.trim(),
      createdBy: user.name,
      createdAt: new Date().toISOString(),
    };
    try {
      await db.saveProgrammeAudit(item);
      onLog("PROGRAMME_AUDIT", item.id, item.site, `Audit prévu ${item.site} ${item.datePrevue}`,
        [{ field: "Création", oldVal: "", newVal: `${item.datePrevue} — ${item.processus} (${item.portee})` }]);
      setList(db.getProgrammeAudits());
      setDatePrevue(""); setPortee(""); setProcessus("");
      onSuccess("Audit ajouté au programme.");
    } catch (err: any) {
      setError("Erreur lors de l'enregistrement : " + (err?.message || err));
    }
  };

  const today = new Date();
  const moisCourant = `${today.getFullYear()}-${String(today.getMonth() + 1).padStart(2, "0")}`;
  const rows = visible.length === 0 ? (
    <p className="text-xs font-bold text-slate-400">Aucun audit prévu au programme.</p>
  ) : (
    visible.map((p) => {
      const fait = realise(p);
      const futur = p.datePrevue.slice(0, 7) > moisCourant;
      const ceMois = p.datePrevue.slice(0, 7) === moisCourant;
      return (
        <p key={p.id} data-testid="prog-row" className="text-[11px] font-bold text-slate-600">
          {p.datePrevue} • {p.site} • {p.processus} • {PORTEES.find((x) => x.id === p.portee)?.label || p.portee} —{" "}
          <span className={fait ? "text-emerald-700" : futur ? "text-slate-400" : ceMois ? "text-amber-700" : "text-rose-700"}>
            {fait ? "réalisé" : futur ? "à venir" : ceMois ? "prévu ce mois" : "non réalisé"}
          </span>
        </p>
      );
    })
  );

  if (!canWrite) {
    return (
      <div data-testid="prog-readonly" className="bg-white p-6 rounded-[2rem] border border-slate-200 space-y-2">
        <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
          <CalendarCheck className="w-4 h-4" /> Programme d'audit interne (consultation)
        </h3>
        {rows}
      </div>
    );
  }

  return (
    <form onSubmit={submit} noValidate data-testid="prog-form" className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-5">
      <h3 className="text-[10px] font-black text-indigo-600 uppercase tracking-widest flex items-center gap-2">
        <CalendarCheck className="w-4 h-4" /> Programme d'audit interne : audits prévus (ISO 45001, ISO 14001 et ISO 9001 §9.2)
      </h3>
      <p className="text-[11px] font-semibold text-slate-500">
        Inscrivez chaque audit prévu dans l'année. La clause 9.2 compare ce programme aux audits réellement faits dans Visites de terrain :
        un audit prévu est « réalisé » si un audit interne de même portée du même site a lieu dans le même mois (les inspections terrain ne comptent pas).
      </p>
      <div className="grid grid-cols-2 gap-4">
        <label className="space-y-1"><span className={labelCls}>Site</span>
          <select data-testid="prog-site" className={inputCls} value={site} onChange={(e) => setSite(e.target.value)}>
            {!ownSite && <option value="">— Choisir —</option>}
            {sitesAllowed.map((s) => <option key={s} value={s}>{s}</option>)}
          </select></label>
        <label className="space-y-1"><span className={labelCls}>Date prévue</span>
          <input data-testid="prog-date" type="date" className={inputCls} value={datePrevue} onChange={(e) => setDatePrevue(e.target.value)} /></label>
        <label className="space-y-1"><span className={labelCls}>Portée</span>
          <select data-testid="prog-portee" className={inputCls} value={portee} onChange={(e) => setPortee(e.target.value as any)}>
            <option value="">— Choisir —</option>
            {PORTEES.map((x) => <option key={x.id} value={x.id}>{x.label}</option>)}
          </select></label>
        <label className="space-y-1"><span className={labelCls}>Processus ou zone à auditer</span>
          <input data-testid="prog-processus" type="text" className={inputCls} value={processus} onChange={(e) => setProcessus(e.target.value)} /></label>
      </div>
      {error && <p data-testid="prog-error" className="text-xs font-bold text-red-600">{error}</p>}
      <button type="submit" data-testid="prog-submit" className="px-5 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">Ajouter au programme</button>
      <div data-testid="prog-list" className="space-y-1 pt-2">{rows}</div>
    </form>
  );
}
