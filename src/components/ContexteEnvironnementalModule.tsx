import React, { useState, useEffect, useMemo } from "react";
import { Leaf, AlertTriangle, CheckCircle2, Clock, Save, RotateCw, Building, Calendar, AlertCircle } from "lucide-react";
import {
  Site,
  ConditionEnv,
  EtapeCycleVieEnv,
  EngagementPolitique,
  ContexteEnvironnemental,
  PertinenceCondition,
  NiveauMaitriseCycleVie
} from "../types";
import { db } from "../lib/db";
import { ETAPES_ANCIENNES_LABELS, estEtapeAncienne, normaliserEtapeCycleDeVie } from "../constants/isoData";
import { getTodayLocalDateString } from "../lib/dateUtils";
import { seesAllSites, canWriteData, lockedSiteOf } from "../lib/permissions";
import {
  PERIODE_REVUE_CONTEXTE_MOIS,
  CONDITIONS_ENVIRONNEMENTALES,
  ENGAGEMENTS_POLITIQUE,
  ETAPES_CYCLE_VIE_CONFIG,
  MIN_TEXTE_CONTEXTE
} from "../constants/contexteEnvironnemental";

interface ContexteEnvironnementalModuleProps {
  defaultSite?: Site;
}

const SITES_LIST: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

function isDatePerimeeContexte(dateStr?: string): boolean {
  if (!dateStr) return true;
  const d = new Date(dateStr);
  if (isNaN(d.getTime())) return true;
  const limit = new Date();
  limit.setMonth(limit.getMonth() - PERIODE_REVUE_CONTEXTE_MOIS);
  return d < limit;
}

function getTodayIso(): string {
  return getTodayLocalDateString();
}

export const ContexteEnvironnementalModule: React.FC<ContexteEnvironnementalModuleProps> = ({
  defaultSite
}) => {
  const currentUser = useMemo(() => db.getCurrentUser(), []);
  const canSwitchSite = seesAllSites(currentUser);
  const canWrite = canWriteData(currentUser);

  const [selectedSite, setSelectedSite] = useState<Site>(() => {
    if (defaultSite && defaultSite !== "TOUS") return defaultSite;
    return lockedSiteOf(currentUser) || "SMI";
  });

  const [conditions, setConditions] = useState<ConditionEnv[]>([]);
  const [etapes, setEtapes] = useState<EtapeCycleVieEnv[]>([]);
  // Anciennes étapes (avant le 23 novembre 2026) qui couvrent plusieurs nouvelles : gardées jusqu'au report de leur texte
  const [anciennesEtapes, setAnciennesEtapes] = useState<EtapeCycleVieEnv[]>([]);
  const [engagements, setEngagements] = useState<EngagementPolitique[]>([]);
  const [postesFormationEnv, setPostesFormationEnv] = useState<string[]>([]);

  const [saveStatus, setSaveStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [statusMessage, setStatusMessage] = useState<string>("");

  // Initialisation à partir de la base ou des constantes
  const loadDataForSite = (site: Site) => {
    const existing = db.getContexteEnvironnemental(site);

    // Initialiser les 5 conditions
    const initialConditions: ConditionEnv[] = CONDITIONS_ENVIRONNEMENTALES.map((cfg) => {
      const found = existing?.conditions?.find((c) => c.code === cfg.code);
      return {
        code: cfg.code,
        libelle: cfg.libelle,
        pertinence: found?.pertinence || "A_DETERMINER",
        analyse: found?.analyse || "",
        dateDetermination: found?.dateDetermination || "",
        auteur: found?.auteur || ""
      };
    });

    // Initialiser les étapes de cycle de vie (métier Hydromines)
    const savedEtapes = existing?.cycleVie || [];
    const initialEtapes: EtapeCycleVieEnv[] = ETAPES_CYCLE_VIE_CONFIG.map((cfg) => {
      const found = savedEtapes.find((e) => e.etape === cfg.etape);
      if (found) {
        return {
          etape: cfg.etape,
          libelle: cfg.libelle,
          niveau: found.niveau || "A_DETERMINER",
          justification: found.justification || "",
          dateDetermination: found.dateDetermination || "",
          responsable: found.responsable || "",
          ...(found.repriseDe ? { repriseDe: found.repriseDe } : {})
        };
      }
      // Reprise d'une ancienne étape équivalente : le texte est gardé, le niveau et la date sont à reconfirmer
      const ancienne = savedEtapes.find(
        (e) => estEtapeAncienne(e.etape) && normaliserEtapeCycleDeVie(e.etape) === cfg.etape && (e.justification || "").trim()
      );
      if (ancienne && estEtapeAncienne(ancienne.etape)) {
        return {
          etape: cfg.etape,
          libelle: cfg.libelle,
          niveau: "A_DETERMINER",
          justification: ancienne.justification || "",
          dateDetermination: "",
          responsable: ancienne.responsable || "",
          repriseDe: ETAPES_ANCIENNES_LABELS[ancienne.etape]
        };
      }
      return {
        etape: cfg.etape,
        libelle: cfg.libelle,
        niveau: "A_DETERMINER",
        justification: "",
        dateDetermination: "",
        responsable: ""
      };
    });
    const nonReprises = savedEtapes.filter(
      (e) => estEtapeAncienne(e.etape) && normaliserEtapeCycleDeVie(e.etape) === null && (e.justification || "").trim()
    );

    // Initialiser les 3 engagements de la politique
    const savedEngagements = existing?.engagements || [];
    const initialEngagements: EngagementPolitique[] = ENGAGEMENTS_POLITIQUE.map((cfg) => {
      const found = savedEngagements.find((e) => e.code === cfg.code);
      return {
        code: cfg.code,
        libelle: cfg.libelle,
        reference: found?.reference || "",
        dateRevue: found?.dateRevue || ""
      };
    });

    setConditions(initialConditions);
    setEtapes(initialEtapes);
    setAnciennesEtapes(nonReprises);
    setEngagements(initialEngagements);
    setPostesFormationEnv(existing?.postesFormationEnv || []);
    setSaveStatus("idle");
    setStatusMessage("");
  };

  useEffect(() => {
    loadDataForSite(selectedSite);
  }, [selectedSite]);

  // Actions de mise à jour des conditions
  const updateCondition = (
    code: ConditionEnv["code"],
    field: keyof ConditionEnv,
    value: string
  ) => {
    setConditions((prev) =>
      prev.map((c) => {
        if (c.code !== code) return c;
        const updated = { ...c, [field]: value };
        // Si on change la pertinence ou l'analyse et qu'aucune date n'est fixée, initialiser avec aujourd'hui
        if ((field === "pertinence" || field === "analyse") && !updated.dateDetermination) {
          updated.dateDetermination = getTodayIso();
          updated.auteur = currentUser.nom || currentUser.email;
        }
        return updated;
      })
    );
  };

  const reconfirmCondition = (code: ConditionEnv["code"]) => {
    setConditions((prev) =>
      prev.map((c) =>
        c.code === code
          ? {
              ...c,
              dateDetermination: getTodayIso(),
              auteur: currentUser.nom || currentUser.email
            }
          : c
      )
    );
  };

  // Actions de mise à jour des étapes du cycle de vie
  const updateEtape = (
    etape: EtapeCycleVieEnv["etape"],
    field: keyof EtapeCycleVieEnv,
    value: string
  ) => {
    setEtapes((prev) =>
      prev.map((e) => {
        if (e.etape !== etape) return e;
        const updated: EtapeCycleVieEnv = { ...e, [field]: value };
        if (field === "niveau" && value !== "A_DETERMINER") delete updated.repriseDe;
        if ((field === "niveau" || field === "justification") && !updated.dateDetermination) {
          updated.dateDetermination = getTodayIso();
          updated.auteur = currentUser.nom || currentUser.email;
        }
        return updated;
      })
    );
  };

  const reconfirmEtape = (etape: EtapeCycleVieEnv["etape"]) => {
    setEtapes((prev) =>
      prev.map((e) =>
        e.etape === etape
          ? {
              ...e,
              dateDetermination: getTodayIso(),
              auteur: currentUser.nom || currentUser.email
            }
          : e
      )
    );
  };

  // Actions de mise à jour des engagements de la politique
  const updateEngagement = (
    code: EngagementPolitique["code"],
    field: keyof EngagementPolitique,
    value: string
  ) => {
    setEngagements((prev) =>
      prev.map((eng) => {
        if (eng.code !== code) return eng;
        const updated = { ...eng, [field]: value };
        if (field === "reference" && !updated.dateRevue) {
          updated.dateRevue = getTodayIso();
          updated.auteur = currentUser.nom || currentUser.email;
        }
        return updated;
      })
    );
  };

  const reconfirmEngagement = (code: EngagementPolitique["code"]) => {
    setEngagements((prev) =>
      prev.map((eng) =>
        eng.code === code
          ? {
              ...eng,
              dateRevue: getTodayIso(),
              auteur: currentUser.nom || currentUser.email
            }
          : eng
      )
    );
  };

  // Validation
  const validationErrors = useMemo(() => {
    const errs: string[] = [];

    // Conditions : si OUI ou NON, analyse requise >= MIN_TEXTE_CONTEXTE
    conditions.forEach((c) => {
      if (c.pertinence === "OUI" || c.pertinence === "NON") {
        if (!c.analyse || c.analyse.trim().length < MIN_TEXTE_CONTEXTE) {
          errs.push(`Condition « ${c.libelle} » : l'analyse détaillée doit contenir au moins ${MIN_TEXTE_CONTEXTE} caractères.`);
        }
      }
    });

    // Cycle de vie : si != A_DETERMINER, justification requise >= MIN_TEXTE_CONTEXTE
    etapes.forEach((e) => {
      if (e.niveau !== "A_DETERMINER") {
        if (!e.justification || e.justification.trim().length < MIN_TEXTE_CONTEXTE) {
          errs.push(`Étape « ${e.libelle} » : la justification doit contenir au moins ${MIN_TEXTE_CONTEXTE} caractères.`);
        }
      }
    });

    // Engagements : si reference renseignée, >= MIN_TEXTE_CONTEXTE
    engagements.forEach((eng) => {
      if (eng.reference && eng.reference.trim().length > 0 && eng.reference.trim().length < MIN_TEXTE_CONTEXTE) {
        errs.push(`Engagement « ${eng.libelle} » : la référence doit contenir au moins ${MIN_TEXTE_CONTEXTE} caractères.`);
      }
    });

    return errs;
  }, [conditions, etapes, engagements]);

  // Sauvegarde
  const handleSave = async () => {
    if (validationErrors.length > 0) {
      setSaveStatus("error");
      setStatusMessage("Veuillez corriger les anomalies de saisie avant d'enregistrer.");
      return;
    }

    try {
      setSaveStatus("saving");
      setStatusMessage("");

      const nowIso = new Date().toISOString();
      const payload: ContexteEnvironnemental = {
        id: `ctx-${selectedSite}`,
        site: selectedSite,
        conditions,
        cycleVie: [...etapes, ...anciennesEtapes],
        engagements,
        postesFormationEnv,
        updatedAt: nowIso
      };

      await db.saveContexteEnvironnemental(payload);
      setSaveStatus("success");
      setStatusMessage(`Données de contexte et politique pour le site ${selectedSite} enregistrées avec succès.`);
    } catch (err: any) {
      setSaveStatus("error");
      setStatusMessage(err?.message || "Erreur lors de l'enregistrement.");
    }
  };

  return (
    <div className="space-y-8">
      {/* En-tête du module */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-2xl bg-gradient-to-r from-emerald-950/40 via-slate-900 to-teal-950/40 border border-emerald-500/30">
        <div>
          <div className="flex items-center gap-2">
            <Leaf className="w-5 h-5 text-emerald-400" />
            <span className="text-[11px] font-black uppercase tracking-wider text-emerald-400">
              ISO 14001:2026 — Clauses 4.1, 4.3 & 5.2
            </span>
          </div>
          <h3 className="text-lg md:text-xl font-black text-white mt-1">
            Contexte, périmètre et politique environnementale
          </h3>
          <p className="text-xs text-slate-300 mt-1 max-w-3xl">
            Détermination structurée des conditions environnementales affectées ou affectant le site, intégration de la perspective de cycle de vie et vérification des engagements formels de la politique environnementale.
          </p>
        </div>

        {/* Sélecteur de site */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-slate-950/80 px-3 py-2 rounded-xl border border-slate-700">
            <Building className="w-4 h-4 text-emerald-400" />
            <span className="text-xs text-slate-400 font-semibold">Site :</span>
            {canSwitchSite ? (
              <select
                value={selectedSite}
                onChange={(e) => setSelectedSite(e.target.value as Site)}
                className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer"
              >
                {SITES_LIST.map((s) => (
                  <option key={s} value={s} className="bg-slate-900 text-white">
                    {s}
                  </option>
                ))}
              </select>
            ) : (
              <span className="text-white font-bold text-xs">{selectedSite}</span>
            )}
          </div>

          {canWrite && <button
            onClick={handleSave}
            disabled={saveStatus === "saving"}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white font-bold text-xs flex items-center gap-2 transition-all shadow-md active:scale-98 cursor-pointer"
          >
            <Save className="w-4 h-4" />
            {saveStatus === "saving" ? "Enregistrement..." : "Enregistrer le contexte"}
          </button>}
        </div>
      </div>

      {/* Bannière de notification */}
      {statusMessage && (
        <div
          className={`p-4 rounded-xl flex items-center gap-3 border text-xs font-medium ${
            saveStatus === "success"
              ? "bg-emerald-500/10 border-emerald-500/30 text-emerald-300"
              : saveStatus === "error"
              ? "bg-rose-500/10 border-rose-500/30 text-rose-300"
              : "bg-slate-800 text-slate-200 border-slate-700"
          }`}
        >
          {saveStatus === "success" ? (
            <CheckCircle2 className="w-4 h-4 shrink-0 text-emerald-400" />
          ) : (
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-400" />
          )}
          <span>{statusMessage}</span>
        </div>
      )}

      {/* Erreurs de validation dans la page */}
      {validationErrors.length > 0 && (
        <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-200 text-xs space-y-1">
          <div className="flex items-center gap-2 font-bold text-amber-400">
            <AlertTriangle className="w-4 h-4" />
            <span>Exigences normatives à compléter ({validationErrors.length}) :</span>
          </div>
          <ul className="list-disc list-inside space-y-0.5 text-[11px] text-amber-200/90 pl-1">
            {validationErrors.map((err, i) => (
              <li key={i}>{err}</li>
            ))}
          </ul>
        </div>
      )}

      {/* 3 Cartes principales (lecture seule pour la Direction) */}
      <fieldset disabled={!canWrite} className="space-y-8 border-0 p-0 m-0 min-w-0 block">
        {/* CARTE 1 : CONDITIONS ENVIRONNEMENTALES (4.1) */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-zinc-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400 border border-emerald-300 dark:border-emerald-800">
                  ISO 14001:2026 §4.1
                </span>
                <h4 className="font-black text-base text-slate-800 dark:text-zinc-100">
                  Conditions environnementales pertinentes
                </h4>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                L'organisme doit déterminer les conditions environnementales (pollution, climat, eau, biodiversité, écosystèmes) qui l'affectent ou qu'il affecte.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {CONDITIONS_ENVIRONNEMENTALES.map((cfg) => {
              const cond = conditions.find((c) => c.code === cfg.code) || {
                code: cfg.code,
                libelle: cfg.libelle,
                pertinence: "A_DETERMINER" as PertinenceCondition,
                analyse: "",
                dateDetermination: ""
              };
              const isExpired = cond.dateDetermination ? isDatePerimeeContexte(cond.dateDetermination) : false;
              const isDetermined = cond.pertinence === "OUI" || cond.pertinence === "NON";
              const isAnalyseValid = cond.analyse && cond.analyse.trim().length >= MIN_TEXTE_CONTEXTE;

              return (
                <div
                  key={cfg.code}
                  className={`p-4 rounded-xl border transition-all ${
                    cond.pertinence === "OUI"
                      ? "bg-emerald-50/50 dark:bg-emerald-950/20 border-emerald-200 dark:border-emerald-800/60"
                      : cond.pertinence === "NON"
                      ? "bg-slate-50 dark:bg-zinc-800/40 border-slate-200 dark:border-zinc-700/60"
                      : "bg-amber-50/30 dark:bg-amber-950/10 border-amber-200 dark:border-amber-800/40"
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 mb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono text-xs font-black text-slate-400 dark:text-slate-500">
                        [{cfg.code}]
                      </span>
                      <h5 className="font-bold text-sm text-slate-800 dark:text-zinc-100">
                        {cfg.libelle}
                      </h5>
                    </div>

                    {/* Sélecteur OUI / NON / À déterminer */}
                    <div className="flex items-center gap-1 bg-white dark:bg-zinc-900 p-1 rounded-xl border border-slate-200 dark:border-zinc-700">
                      {(["OUI", "NON", "A_DETERMINER"] as PertinenceCondition[]).map((val) => (
                        <button
                          key={val}
                          type="button"
                          onClick={() => updateCondition(cfg.code, "pertinence", val)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                            cond.pertinence === val
                              ? val === "OUI"
                                ? "bg-emerald-600 text-white shadow-sm"
                                : val === "NON"
                                ? "bg-slate-600 text-white shadow-sm"
                                : "bg-amber-600 text-white shadow-sm"
                              : "text-slate-500 hover:text-slate-800 dark:hover:text-zinc-200"
                          }`}
                        >
                          {val === "OUI" ? "Oui (Pertinente)" : val === "NON" ? "Non pertinente" : "À déterminer"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Textarea d'analyse */}
                  <div className="space-y-1.5">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Analyse d'impact & justification sur le site {selectedSite} (min. {MIN_TEXTE_CONTEXTE} caractères) :
                    </label>
                    <textarea
                      rows={2}
                      value={cond.analyse || ""}
                      onChange={(e) => updateCondition(cfg.code, "analyse", e.target.value)}
                      placeholder={cfg.aide}
                      className="w-full p-2.5 rounded-xl border bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-emerald-500"
                    />
                    {isDetermined && !isAnalyseValid && (
                      <p className="text-[10px] text-rose-500 font-medium">
                        ⚠️ Une analyse explicite d'au moins {MIN_TEXTE_CONTEXTE} caractères est requise pour valider cette condition.
                      </p>
                    )}
                  </div>

                  {/* Métadonnées de revue */}
                  <div className="mt-3 pt-2.5 border-t border-slate-200/60 dark:border-zinc-800 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        Dernière détermination :{" "}
                        {cond.dateDetermination ? (
                          <strong className={isExpired ? "text-amber-500" : "text-slate-700 dark:text-zinc-200"}>
                            {cond.dateDetermination} {isExpired && `à renouveler (plus de ${PERIODE_REVUE_CONTEXTE_MOIS} mois)`}
                          </strong>
                        ) : (
                          <span className="italic text-slate-400">Non renseignée</span>
                        )}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => reconfirmCondition(cfg.code)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-semibold text-[10px] flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <RotateCw className="w-3 h-3" />
                      Reconfirmer aujourd'hui
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CARTE 2 : CYCLE DE VIE DU PÉRIMÈTRE (4.3) */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-zinc-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-teal-100 text-teal-800 dark:bg-teal-950/60 dark:text-teal-400 border border-teal-300 dark:border-teal-800">
                  ISO 14001:2026 §4.3
                </span>
                <h4 className="font-black text-base text-slate-800 dark:text-zinc-100">
                  Perspective de cycle de vie dans le périmètre du SME
                </h4>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                L'organisme doit considérer la maîtrise et l'influence qu'il peut exercer sur chaque étape du cycle de vie de ses activités, produits et services (ISO 14001:2026 §4.3 e).
              </p>
            </div>
          </div>

          {anciennesEtapes.length > 0 && (
            <div data-testid="cycle-anciennes" className="p-4 rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/30 dark:border-amber-800 space-y-2">
              <p className="text-xs font-bold text-amber-800 dark:text-amber-300">
                Le cycle de vie a changé : ces anciennes étapes couvrent plusieurs nouvelles étapes. Reportez leur texte dans les bonnes cartes ci-dessous, puis retirez-les.
              </p>
              {anciennesEtapes.map((a) => (
                <div key={a.etape} className="flex items-start justify-between gap-3 text-xs text-amber-900 dark:text-amber-200">
                  <p>
                    <strong>{estEtapeAncienne(a.etape) ? ETAPES_ANCIENNES_LABELS[a.etape] : a.etape}</strong> : {a.justification}
                  </p>
                  <button
                    type="button"
                    data-testid="cycle-ancienne-retirer"
                    onClick={() => setAnciennesEtapes((prev) => prev.filter((x) => x.etape !== a.etape))}
                    className="shrink-0 px-2 py-0.5 rounded bg-amber-200 hover:bg-amber-300 text-[10px] font-bold text-amber-900 cursor-pointer disabled:opacity-50"
                  >
                    Texte reporté, retirer
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {ETAPES_CYCLE_VIE_CONFIG.map((cfg) => {
              const etp = etapes.find((e) => e.etape === cfg.etape) || {
                etape: cfg.etape,
                libelle: cfg.libelle,
                niveau: "A_DETERMINER" as NiveauMaitriseCycleVie,
                justification: "",
                dateDetermination: ""
              };
              const isExpired = etp.dateDetermination ? isDatePerimeeContexte(etp.dateDetermination) : false;
              const isDetermined = etp.niveau !== "A_DETERMINER";
              const isJustifValid = etp.justification && etp.justification.trim().length >= MIN_TEXTE_CONTEXTE;

              return (
                <div
                  key={cfg.etape}
                  className="p-4 rounded-xl border bg-slate-50 dark:bg-zinc-800/40 border-slate-200 dark:border-zinc-700/60 flex flex-col justify-between space-y-3"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <h5 className="font-bold text-sm text-slate-800 dark:text-zinc-100">
                        {cfg.libelle}
                      </h5>
                    </div>
                    {etp.repriseDe && (
                      <p data-testid="cycle-reprise" className="text-[10px] font-semibold text-amber-700 dark:text-amber-400">
                        Texte repris de l'ancienne étape « {etp.repriseDe} » : relisez-le, choisissez le niveau puis enregistrez.
                      </p>
                    )}

                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        Niveau d'autorité exercé :
                      </label>
                      <select
                        value={etp.niveau}
                        onChange={(e) => updateEtape(cfg.etape, "niveau", e.target.value)}
                        className="w-full p-2 rounded-xl border bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-xs font-semibold text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-teal-500"
                      >
                        <option value="A_DETERMINER">À déterminer</option>
                        <option value="MAITRISE">Maîtrise directe (contrôle opérationnel total)</option>
                        <option value="INFLUENCE">Influence (clauses contractuelles, cahiers des charges)</option>
                        <option value="HORS_PERIMETRE">Hors périmètre d'action</option>
                      </select>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                        Justification / Modalités sur {selectedSite} (min. {MIN_TEXTE_CONTEXTE} car.) :
                      </label>
                      <textarea
                        rows={2}
                        value={etp.justification || ""}
                        onChange={(e) => updateEtape(cfg.etape, "justification", e.target.value)}
                        placeholder={cfg.aide}
                        className="w-full p-2 rounded-xl border bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-teal-500"
                      />
                      {isDetermined && !isJustifValid && (
                        <p className="text-[10px] text-rose-500 font-medium">
                          ⚠️ Une justification d'au moins {MIN_TEXTE_CONTEXTE} caractères est requise.
                        </p>
                      )}
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-zinc-700/60 flex items-center justify-between text-[11px] text-slate-500 dark:text-slate-400">
                    <span>
                      Revu :{" "}
                      {etp.dateDetermination ? (
                        <strong className={isExpired ? "text-amber-500" : "text-slate-700 dark:text-zinc-200"}>
                          {etp.dateDetermination} {isExpired && `à renouveler (plus de ${PERIODE_REVUE_CONTEXTE_MOIS} mois)`}
                        </strong>
                      ) : (
                        "Non daté"
                      )}
                    </span>
                    <button
                      type="button"
                      onClick={() => reconfirmEtape(cfg.etape)}
                      className="px-2 py-0.5 rounded bg-slate-200/80 hover:bg-slate-300 dark:bg-zinc-700 dark:hover:bg-zinc-600 text-[10px] font-bold text-slate-700 dark:text-zinc-200 cursor-pointer"
                    >
                      Reconfirmer
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* CARTE 3 : ENGAGEMENTS DE LA POLITIQUE (5.2) */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-zinc-800 pb-4">
            <div>
              <div className="flex items-center gap-2">
                <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-400 border border-sky-300 dark:border-sky-800">
                  ISO 14001:2026 §5.2
                </span>
                <h4 className="font-black text-base text-slate-800 dark:text-zinc-100">
                  Engagements formels de la politique environnementale
                </h4>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                La direction doit formaliser par écrit dans sa politique environnementale les trois engagements clés exigés par la norme.
              </p>
              <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
                Les engagements restent valables tant que la politique en vigueur les contient. Reconfirmez-les après chaque révision de la politique.
              </p>
            </div>
          </div>

          <div className="space-y-4">
            {ENGAGEMENTS_POLITIQUE.map((cfg) => {
              const eng = engagements.find((e) => e.code === cfg.code) || {
                code: cfg.code,
                libelle: cfg.libelle,
                reference: "",
                dateRevue: ""
              };
              const isFilled = eng.reference && eng.reference.trim().length >= MIN_TEXTE_CONTEXTE;

              return (
                <div
                  key={cfg.code}
                  className="p-4 rounded-xl border bg-slate-50 dark:bg-zinc-800/40 border-slate-200 dark:border-zinc-700/60 space-y-3"
                >
                  <div className="flex items-center justify-between gap-2">
                    <h5 className="font-bold text-sm text-slate-800 dark:text-zinc-100">
                      {cfg.libelle}
                    </h5>
                    {isFilled ? (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-400">
                        Formalisé
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950/60 dark:text-amber-400">
                        À préciser
                      </span>
                    )}
                  </div>

                  <div className="space-y-1">
                    <label className="block text-[11px] font-semibold text-slate-600 dark:text-slate-300">
                      Extrait / Référence précise dans la Politique Environnementale en vigueur (min. {MIN_TEXTE_CONTEXTE} car.) :
                    </label>
                    <textarea
                      rows={2}
                      value={eng.reference || ""}
                      onChange={(e) => updateEngagement(cfg.code, "reference", e.target.value)}
                      placeholder="Extrait ou paragraphe précis de la politique environnementale signée..."
                      className="w-full p-2.5 rounded-xl border bg-white dark:bg-zinc-900 border-slate-200 dark:border-zinc-700 text-xs text-slate-800 dark:text-zinc-100 focus:outline-none focus:border-sky-500"
                    />
                  </div>

                  <div className="pt-2 border-t border-slate-200 dark:border-zinc-700/60 flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-500 dark:text-slate-400">
                    <div className="flex items-center gap-2">
                      <Clock className="w-3.5 h-3.5 text-slate-400" />
                      <span>
                        Dernière revue :{" "}
                        {eng.dateRevue ? (
                          <strong className="text-slate-700 dark:text-zinc-200">
                            {eng.dateRevue}
                          </strong>
                        ) : (
                          <span className="italic text-slate-400">Non renseignée</span>
                        )}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => reconfirmEngagement(cfg.code)}
                      className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-slate-700 dark:text-zinc-300 font-semibold text-[10px] flex items-center gap-1.5 transition-all cursor-pointer"
                    >
                      <RotateCw className="w-3 h-3" />
                      Reconfirmer aujourd'hui
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* §7.2 a : postes dont le travail a un impact environnemental */}
        <div className="p-6 rounded-2xl bg-white dark:bg-zinc-900 border border-slate-200 dark:border-zinc-800 shadow-sm space-y-4" data-testid="ctx-postes-bloc">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-wider bg-sky-100 text-sky-800 dark:bg-sky-950/60 dark:text-sky-400 border border-sky-300 dark:border-sky-800">
                ISO 14001:2026 §7.2 a
              </span>
              <h4 className="font-black text-base text-slate-800 dark:text-zinc-100">
                Postes dont le travail a un impact environnemental
              </h4>
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-1">
              Cochez les postes qui doivent suivre une formation environnementale (par exemple foreur, boutefeu, conducteur d'engin, mécanicien, magasinier du parking).
              La clause 7.2 vérifie ensuite que chaque travailleur actif de ces postes a été coché présent à une formation environnementale sur 12 mois.
            </p>
          </div>
          {(() => {
            const postesSite = Array.from(new Set([
              ...db.getTravailleurs().filter(t => t.site === selectedSite && t.actif !== false).map(t => (t.poste || "").trim()).filter(Boolean),
              ...postesFormationEnv,
            ])).sort((a, b) => a.localeCompare(b));
            if (postesSite.length === 0) {
              return <p className="text-xs font-bold text-slate-400">Aucun poste : enregistrez d'abord les travailleurs du site avec leur poste.</p>;
            }
            return (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {postesSite.map((poste) => {
                  const coche = postesFormationEnv.includes(poste);
                  const nb = db.getTravailleurs().filter(t => t.site === selectedSite && t.actif !== false && (t.poste || "").trim() === poste).length;
                  return (
                    <label key={poste} className="flex items-center gap-2 text-xs font-semibold text-slate-700 dark:text-zinc-300 cursor-pointer">
                      <input type="checkbox" data-testid="ctx-poste" checked={coche}
                        onChange={() => setPostesFormationEnv(coche ? postesFormationEnv.filter(x => x !== poste) : [...postesFormationEnv, poste])} />
                      <span>{poste}</span>
                      <span className="text-slate-400 font-medium">· {nb} travailleur(s) actif(s)</span>
                    </label>
                  );
                })}
              </div>
            );
          })()}
          <p className="text-[11px] text-slate-400">Pensez à enregistrer le contexte après avoir coché les postes.</p>
        </div>
      </fieldset>
    </div>
  );
};
