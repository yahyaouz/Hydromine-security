import React, { useState } from "react";
import { Leaf, Smile } from "lucide-react";
import { db } from "../lib/db";
import { EnvMonitoring, RisqueRegistre, SatisfactionClientDonneurOrdre, Site, UserProfile } from "../types";
import { canWriteData, isSuperUser, lockedSiteOf } from "../lib/permissions";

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
  const [envDate, setEnvDate] = useState("");
  const [eau, setEau] = useState("");
  const [gasoil, setGasoil] = useState("");
  const [poussieres, setPoussieres] = useState("");
  const [dechets, setDechets] = useState("");
  const [aspectId, setAspectId] = useState("");
  const [envError, setEnvError] = useState<string | null>(null);
  const [envList, setEnvList] = useState<EnvMonitoring[]>(() => db.getEnvMonitoring());

  const [satSite, setSatSite] = useState<string>(ownSite || "");
  const [client, setClient] = useState("");
  const [periode, setPeriode] = useState("");
  const [taux, setTaux] = useState("");
  const [reclam, setReclam] = useState("");
  const [lots, setLots] = useState("");
  const [comm, setComm] = useState("");
  const [sourceSat, setSourceSat] = useState("");
  const [satError, setSatError] = useState<string | null>(null);
  const [satList, setSatList] = useState<SatisfactionClientDonneurOrdre[]>(() => db.getSatisfactionClients());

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

  const submitEnv = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnvError(null);
    if (!envSite) return setEnvError("Le site est obligatoire.");
    if (!sitesAllowed.includes(envSite as Site)) return setEnvError("Vous ne pouvez saisir que pour votre site.");
    if (!envDate) return setEnvError("La date de la mesure est obligatoire.");
    if (envDate > localDateStr()) return setEnvError("La date ne peut pas être dans le futur.");
    const vals = [num(eau), num(gasoil), num(poussieres), num(dechets)];
    if (vals.some((v) => v === null)) return setEnvError("Les quatre mesures sont obligatoires (nombres).");
    if (vals.some((v) => (v as number) < 0)) return setEnvError("Les mesures ne peuvent pas être négatives.");
    if (aspectId && !aspectsDuSite.some((r) => r.id === aspectId)) {
      return setEnvError("L'aspect choisi n'appartient pas au registre de ce site.");
    }
    if (db.getEnvMonitoring().some((m) => m.site === envSite && m.date === envDate)) {
      return setEnvError("Une mesure existe déjà pour ce site à cette date.");
    }
    const rec: EnvMonitoring = {
      id: crypto.randomUUID(),
      site: envSite as Site,
      date: envDate,
      consommationEau: vals[0] as number,
      consommationGasoil: vals[1] as number,
      poussieres: vals[2] as number,
      dechetsProduits: vals[3] as number,
      ...(aspectId ? { aspectEnvironnementalLie: aspectId } : {}),
    };
    try {
      await db.addEnvMonitoring(rec);
      onLog("ENVIRONNEMENT", rec.id, rec.site, `Mesure environnement ${rec.site} ${rec.date}`, [
        { field: "Création", oldVal: "", newVal: `${rec.date} — eau ${rec.consommationEau} m³, gasoil ${rec.consommationGasoil} L, poussières ${rec.poussieres} mg/m³, déchets ${rec.dechetsProduits} kg${aspectId ? `, aspect lié ${libelleAspect(aspectsDuSite.find((r) => r.id === aspectId)!)}` : ""}` },
      ]);
      setEnvList(db.getEnvMonitoring());
      setEnvDate(""); setEau(""); setGasoil(""); setPoussieres(""); setDechets(""); setAspectId("");
      onSuccess("Mesure environnementale enregistrée.");
    } catch (err: any) {
      setEnvError("Erreur lors de l'enregistrement : " + (err?.message || err));
    }
  };

  const submitSat = async (e: React.FormEvent) => {
    e.preventDefault();
    setSatError(null);
    if (!satSite) return setSatError("Le site est obligatoire.");
    if (satSite === "TOUS" ? !isSuper : !sitesAllowed.includes(satSite as Site)) {
      return setSatError("Vous ne pouvez saisir que pour votre site.");
    }
    if (!client.trim()) return setSatError("Le client / donneur d'ordre est obligatoire.");
    if (!periode) return setSatError("La période est obligatoire.");
    if (periode > localMonthStr()) return setSatError("La période ne peut pas être dans le futur.");
    const t = num(taux), r = num(reclam), l = num(lots);
    if (t === null || r === null || l === null) return setSatError("Taux de satisfaction, réclamations et conformité des lots sont obligatoires.");
    if (t < 0 || t > 100 || l < 0 || l > 100) return setSatError("Les taux doivent être compris entre 0 et 100 %.");
    if (r < 0 || !Number.isInteger(r)) return setSatError("Le nombre de réclamations doit être un entier positif ou nul.");
    const existing = db.getSatisfactionClients().find(
      (s) => s.site === satSite && s.periode === periode && s.client.trim().toLowerCase() === client.trim().toLowerCase()
    );
    const item: SatisfactionClientDonneurOrdre = {
      id: existing?.id || crypto.randomUUID(),
      site: satSite as Site | "TOUS",
      client: client.trim(),
      periode,
      tauxSatisfaction: t,
      nbReclamations: r,
      tauxConformiteLots: l,
      ...(comm.trim() ? { commentaires: comm.trim() } : {}),
      ...(sourceSat.trim() ? { source: sourceSat.trim() } : {}),
    };
    try {
      await db.saveSatisfactionClient(item);
      const labels: Record<string, string> = {
        tauxSatisfaction: "Taux de satisfaction (%)", nbReclamations: "Réclamations", tauxConformiteLots: "Conformité des lots (%)", commentaires: "Commentaires", source: "Source",
      };
      const changes: Change[] = existing
        ? Object.keys(labels)
            .filter((k) => String((existing as any)[k] ?? "") !== String((item as any)[k] ?? ""))
            .map((k) => ({ field: labels[k], oldVal: (existing as any)[k] ?? "", newVal: (item as any)[k] ?? "" }))
        : [{ field: "Création", oldVal: "", newVal: `${item.client} ${item.periode} — satisfaction ${t} %, réclamations ${r}, lots conformes ${l} %` }];
      onLog("SATISFACTION", item.id, String(item.site), `Satisfaction ${item.client} ${item.periode}`, changes);
      setSatList(db.getSatisfactionClients());
      setClient(""); setPeriode(""); setTaux(""); setReclam(""); setLots(""); setComm(""); setSourceSat("");
      onSuccess(existing ? "Satisfaction client mise à jour." : "Satisfaction client enregistrée.");
    } catch (err: any) {
      setSatError("Erreur lors de l'enregistrement : " + (err?.message || err));
    }
  };

  const visibleEnv = envList.filter((m) => !ownSite || m.site === ownSite).sort((a, b) => b.date.localeCompare(a.date)).slice(0, 8);
  const visibleSat = satList.filter((s) => !ownSite || s.site === ownSite || s.site === "TOUS").sort((a, b) => b.periode.localeCompare(a.periode)).slice(0, 8);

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
              {m.date} • {m.site} — eau {m.consommationEau} m³ • gasoil {m.consommationGasoil} L • poussières {m.poussieres} mg/m³ • déchets {m.dechetsProduits} kg
            </p>
          ))}
        </div>
        <div className="bg-white p-6 rounded-[2rem] border border-slate-200 space-y-2">
          <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-widest flex items-center gap-2">
            <Smile className="w-4 h-4" /> Satisfaction client (consultation)
          </h3>
          {visibleSat.length === 0 ? (
            <p className="text-xs font-bold text-slate-400">Aucune donnée de satisfaction enregistrée.</p>
          ) : visibleSat.map((x) => (
            <p key={x.id} className="text-[11px] font-bold text-slate-600">
              {x.periode} • {x.site} • {x.client} — satisfaction {x.tauxSatisfaction} % • réclamations {x.nbReclamations} • lots conformes {x.tauxConformiteLots} %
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
          <Leaf className="w-4 h-4" /> Suivi environnemental — nouvelle mesure
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <label className="space-y-1"><span className={labelCls}>Site</span>
            <select data-testid="env-site" className={inputCls} value={envSite} onChange={(e) => { setEnvSite(e.target.value); setAspectId(""); }}>
              {!ownSite && <option value="">— Choisir —</option>}
              {sitesAllowed.map((s) => <option key={s} value={s}>{s}</option>)}
            </select></label>
          <label className="space-y-1"><span className={labelCls}>Date</span>
            <input data-testid="env-date" type="date" className={inputCls} value={envDate} onChange={(e) => setEnvDate(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Eau (m³)</span>
            <input data-testid="env-eau" type="number" step="any" min="0" className={inputCls} value={eau} onChange={(e) => setEau(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Gasoil (L)</span>
            <input data-testid="env-gasoil" type="number" step="any" min="0" className={inputCls} value={gasoil} onChange={(e) => setGasoil(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Poussières (mg/m³)</span>
            <input data-testid="env-poussieres" type="number" step="any" min="0" className={inputCls} value={poussieres} onChange={(e) => setPoussieres(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Déchets produits (kg)</span>
            <input data-testid="env-dechets" type="number" step="any" min="0" className={inputCls} value={dechets} onChange={(e) => setDechets(e.target.value)} /></label>
          <label className="space-y-1 col-span-2"><span className={labelCls}>Aspect environnemental surveillé (registre §6.1.2)</span>
            <select data-testid="env-aspect" className={inputCls} value={aspectId} onChange={(e) => setAspectId(e.target.value)} disabled={!envSite}>
              <option value="">{!envSite ? "— Choisir d'abord le site —" : aspectsDuSite.length === 0 ? "— Aucun aspect environnemental dans le registre de ce site —" : "— Choisir l'aspect lié —"}</option>
              {aspectsDuSite.map((r) => <option key={r.id} value={r.id}>{libelleAspect(r)}</option>)}
            </select>
            <span className="block text-[10px] font-semibold text-slate-400">Compte pour la traçabilité de la surveillance (ISO 14001 §9.1, 20 %).</span></label>
        </div>
        {envError && <p data-testid="env-error" className="text-xs font-bold text-red-600">{envError}</p>}
        <button type="submit" data-testid="env-submit" className="px-5 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">Enregistrer la mesure</button>
        <div data-testid="env-list" className="space-y-1 pt-2">
          {visibleEnv.length === 0 ? (
            <p className="text-xs font-bold text-slate-400">Aucune mesure enregistrée.</p>
          ) : visibleEnv.map((m) => (
            <p key={m.id} className="text-[11px] font-bold text-slate-600">
              {m.date} • {m.site} — eau {m.consommationEau} m³ • gasoil {m.consommationGasoil} L • poussières {m.poussieres} mg/m³ • déchets {m.dechetsProduits} kg
            </p>
          ))}
        </div>
      </form>

      <form onSubmit={submitSat} noValidate data-testid="sat-form" className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-5">
        <h3 className="text-[10px] font-black text-amber-600 uppercase tracking-widest flex items-center gap-2">
          <Smile className="w-4 h-4" /> Satisfaction client / donneur d'ordre
        </h3>
        <div className="grid grid-cols-2 gap-4">
          <label className="space-y-1"><span className={labelCls}>Site</span>
            <select data-testid="sat-site" className={inputCls} value={satSite} onChange={(e) => setSatSite(e.target.value)}>
              {!ownSite && <option value="">— Choisir —</option>}
              {sitesAllowed.map((s) => <option key={s} value={s}>{s}</option>)}
              {isSuper && <option value="TOUS">TOUS</option>}
            </select></label>
          <label className="space-y-1"><span className={labelCls}>Client / donneur d'ordre</span>
            <input data-testid="sat-client" type="text" className={inputCls} value={client} onChange={(e) => setClient(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Période</span>
            <input data-testid="sat-periode" type="month" className={inputCls} value={periode} onChange={(e) => setPeriode(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Satisfaction (%)</span>
            <input data-testid="sat-taux" type="number" step="any" min="0" max="100" className={inputCls} value={taux} onChange={(e) => setTaux(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Réclamations</span>
            <input data-testid="sat-reclam" type="number" step="1" min="0" className={inputCls} value={reclam} onChange={(e) => setReclam(e.target.value)} /></label>
          <label className="space-y-1"><span className={labelCls}>Conformité des lots (%)</span>
            <input data-testid="sat-lots" type="number" step="any" min="0" max="100" className={inputCls} value={lots} onChange={(e) => setLots(e.target.value)} /></label>
        </div>
        <label className="space-y-1 block"><span className={labelCls}>Source du taux (email du donneur d'ordre, PV de réunion, évaluation écrite)</span>
          <input data-testid="sat-source" className={inputCls} value={sourceSat} onChange={(e) => setSourceSat(e.target.value)} placeholder="Sans source, le taux compte pour moitié en 9.1.2" /></label>
        <label className="space-y-1 block"><span className={labelCls}>Commentaires (facultatif)</span>
          <textarea data-testid="sat-comm" rows={2} className={inputCls} value={comm} onChange={(e) => setComm(e.target.value)} /></label>
        {satError && <p data-testid="sat-error" className="text-xs font-bold text-red-600">{satError}</p>}
        <button type="submit" data-testid="sat-submit" className="px-5 py-2.5 bg-amber-600 hover:bg-amber-700 text-white rounded-xl text-xs font-black uppercase tracking-widest cursor-pointer">Enregistrer</button>
        <div data-testid="sat-list" className="space-y-1 pt-2">
          {visibleSat.length === 0 ? (
            <p className="text-xs font-bold text-slate-400">Aucune donnée de satisfaction enregistrée.</p>
          ) : visibleSat.map((s) => (
            <p key={s.id} className="text-[11px] font-bold text-slate-600">
              {s.periode} • {s.site} • {s.client} — satisfaction {s.tauxSatisfaction} % • réclamations {s.nbReclamations} • lots conformes {s.tauxConformiteLots} %
            </p>
          ))}
        </div>
      </form>
    </div>
  );
}
