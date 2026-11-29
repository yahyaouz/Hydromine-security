import React, { useState, useEffect, useRef } from "react";
import { Search, Plus, Activity, CheckCircle, AlertTriangle, Trash2 } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Site, VehicleCheck, IsoScoreStatus } from "../types";
import { db } from "../lib/db";
import { sanitizeInput } from "../lib/security";
import { getTodayLocalDateString } from "../lib/dateUtils";
import { getIsoScoreColor } from "../constants/isoMapping";
import { Pagination } from "./CommonUI";
import { CHECKLIST_PAR_TYPE, TYPE_ENGIN_LABELS } from "../constants/engins";
import { seesAllSites, canWriteData } from "../lib/permissions";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

// Les points de contrôle dépendent du type d'engin : voir constants/engins.ts

const normalizeText = (t?: string | null): string =>
  (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

// 2026-11-06 → 06/11/2026 (valeur non conforme au format ISO renvoyée telle quelle)
const formatDateFr = (d?: string | null): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || "");
  return m ? `${m[3]}/${m[2]}/${m[1]}` : d || "";
};

const isAdminUser = (u: any): boolean =>
  seesAllSites(u);

export function VGPModule() {
  const user = db.getCurrentUser();
  const isAdmin = isAdminUser(user);
  const userSite = user?.site && user.site !== "TOUS" ? (user.site as string) : "";

  const [showForm, setShowForm] = useState(false);
  const [, setVersion] = useState(0);
  const [search, setSearch] = useState("");
  const [selectedEngine, setSelectedEngine] = useState<string>("TOUS");
  const [siteFilterAdmin, setSiteFilterAdmin] = useState<string>("TOUS");
  const [deleteTarget, setDeleteTarget] = useState<string | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [notice, setNotice] = useState<{ text: string; type: "success" | "error" | "warning" } | null>(null);

  // Rafraîchit la liste quand les données changent (clôture de l'anomalie liée, synchro...)
  useEffect(() => {
    const off = db.onChange(() => setVersion((v) => v + 1));
    return off;
  }, []);

  // Échap ferme le formulaire
  useEffect(() => {
    if (!showForm) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setShowForm(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showForm]);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 7000);
    return () => clearTimeout(t);
  }, [notice]);

  // Un non-administrateur reste enfermé dans son chantier
  const siteFilter = isAdmin ? siteFilterAdmin : userSite;
  const allChecks = db.getVehicleChecks();
  const anomalies = db.getAnomalies();

  const scoped = allChecks
    .filter((it) => !siteFilter || siteFilter === "TOUS" || it.site === siteFilter)
    .slice()
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  const uniqueEngines = Array.from(
    new Set(scoped.map((it) => (it.vehiculeId || "").toUpperCase().trim()))
  )
    .filter(Boolean)
    .sort();

  const engine = uniqueEngines.includes(selectedEngine) ? selectedEngine : "TOUS";

  const filteredItems = scoped.filter((it) => {
    const q = normalizeText(search);
    const matchesSearch =
      !q || normalizeText(it.vehiculeId).includes(q) || normalizeText(it.inspecteur).includes(q);
    const matchesEngine = engine === "TOUS" || (it.vehiculeId || "").toUpperCase().trim() === engine;
    return matchesSearch && matchesEngine;
  });

  const handleDelete = async (id: string) => {
    if (deleting) return;
    setDeleting(true);
    try {
      const res = await Promise.race([
        db.removeVehicleCheck(id),
        new Promise<{ ok: boolean; timeout: true }>((resolve) =>
          setTimeout(() => resolve({ ok: false, timeout: true }), 8000)
        ),
      ]);
      if ((res as any).ok) {
        const r = res as { ok: boolean; anomalyDeleted?: boolean; anomalyKept?: boolean };
        if (r.anomalyDeleted) {
          setNotice({ text: "Contrôle supprimé, ainsi que son anomalie (encore « A FAIRE »).", type: "success" });
        } else if (r.anomalyKept) {
          setNotice({
            text: "Contrôle supprimé. L'anomalie liée est conservée : son traitement est déjà commencé.",
            type: "warning",
          });
        } else {
          setNotice({ text: "Contrôle supprimé.", type: "success" });
        }
        setDeleteTarget(null);
        setVersion((v) => v + 1);
      } else if ((res as any).offline) {
        setNotice({ text: "Suppression impossible hors ligne. Réessayez avec une connexion.", type: "error" });
      } else if ((res as any).timeout) {
        setNotice({ text: "Le serveur ne répond pas. Réessayez dans un instant.", type: "error" });
      } else {
        setNotice({ text: "Échec de la suppression. Vérifiez vos droits et votre connexion.", type: "error" });
      }
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase leading-none">
          Contrôle d'engins
        </h2>
        {canWriteData(db.getCurrentUser()) && <button
          onClick={() => setShowForm(true)}
          aria-label="Nouveau contrôle d'engin"
          className="w-14 h-14 bg-orange-600 text-white rounded-3xl flex items-center justify-center shadow-xl active:scale-95 transition-all"
        >
          <Plus className="w-8 h-8" />
        </button>}
      </div>

      {notice && (
        <div
          role="status"
          className={`p-4 rounded-2xl text-xs font-bold leading-relaxed border ${
            notice.type === "error"
              ? "bg-rose-50 text-rose-800 border-rose-200"
              : notice.type === "warning"
              ? "bg-amber-50 text-amber-900 border-amber-200"
              : "bg-emerald-50 text-emerald-800 border-emerald-200"
          }`}
        >
          {notice.text}
        </div>
      )}

      {/* Engine History Search Panel */}
      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        <p className="text-[10px] font-black text-orange-600 uppercase tracking-widest pl-2 border-l-2 border-orange-500">
          Recherche & Fiche Historique par Engin
        </p>
        <div className={`grid grid-cols-1 ${isAdmin ? "md:grid-cols-3" : "md:grid-cols-2"} gap-3`}>
          <div className="relative">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
            <input
              type="text"
              placeholder="Chercher ID Engin ou Inspecteur..."
              aria-label="Chercher un engin ou un inspecteur"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-slate-50 border-transparent rounded-2xl pl-12 pr-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300 focus:bg-white focus:border-slate-200 transition-all"
            />
          </div>

          {isAdmin && (
            <div className="relative">
              <select
                value={siteFilterAdmin}
                onChange={(e) => setSiteFilterAdmin(e.target.value)}
                aria-label="Filtrer par site"
                className="w-full bg-slate-50 border-transparent rounded-2xl px-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 shadow-sm"
              >
                <option value="TOUS">-- TOUS LES SITES --</option>
                {SITES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="relative">
            <select
              value={engine}
              onChange={(e) => setSelectedEngine(e.target.value)}
              aria-label="Historique par engin"
              className="w-full bg-slate-50 border-transparent rounded-2xl px-5 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 shadow-sm"
            >
              <option value="TOUS">-- TOUT LE VÉHICULAIRE --</option>
              {uniqueEngines.map((eng) => (
                <option key={eng} value={eng}>
                  HISTORIQUE COMPLET : {eng}
                </option>
              ))}
            </select>
          </div>
        </div>

        {engine !== "TOUS" && (
          <div className="flex items-center justify-between p-4 bg-orange-50/50 border border-orange-100 rounded-2xl">
            <p className="text-xs font-bold text-orange-950">
              📍 Filtre actif : Historique complet pour l'engin <span className="font-extrabold text-orange-600">{engine}</span> ({filteredItems.length} inspections)
            </p>
            <button
              onClick={() => setSelectedEngine("TOUS")}
              className="text-[10px] font-black uppercase bg-white text-orange-600 px-3 py-1.5 rounded-xl border border-orange-200 hover:bg-orange-50 transition-all shadow-sm"
            >
              Réinitialiser
            </button>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <React.Fragment key={`${siteFilter}|${engine}|${search}`}>
          <Pagination
            items={filteredItems}
            itemsPerPage={5}
            renderItem={(item: VehicleCheck) => {
              const checkpoints = Array.isArray(item.items) ? item.items : [];
              const nonCompliantCheckpoints = checkpoints.filter((it) => !it.conforme);
              const isNonConforme = nonCompliantCheckpoints.length > 0;
              const linked = item.anomalyId ? anomalies.find((a) => a.id === item.anomalyId) : undefined;
              const isDeleting = deleteTarget === item.id;

              return (
                <div
                  key={item.id}
                  data-focus-id={item.id}
                  className={`p-6 bg-white border rounded-[2.5rem] shadow-sm space-y-4 hover:shadow-md transition-all relative overflow-hidden ${
                    isNonConforme ? "border-rose-100 bg-white" : "border-slate-100 bg-white"
                  }`}
                >
                  {isNonConforme && <div className="absolute top-0 left-0 right-0 h-1 bg-red-600" />}

                  <div className="flex justify-between items-start gap-4">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-[8px] font-black bg-slate-900 text-orange-400 px-3 py-1 rounded-full uppercase tracking-widest">
                          {item.site}
                        </span>
                        {isNonConforme ? (
                          <span className="text-[9px] font-black bg-red-50 text-red-600 border border-red-100 px-2.5 py-1 rounded-full uppercase tracking-wider animate-pulse flex items-center gap-1">
                            🚨 NON CONFORME • CAPA Auto
                          </span>
                        ) : (
                          <span className="text-[9px] font-black bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-full uppercase tracking-wider flex items-center gap-1">
                            ✔ CONFORME
                          </span>
                        )}
                      </div>

                      <h4 className="text-xl font-black text-slate-900 tracking-tight">
                        {(item.vehiculeId || "").toUpperCase()}
                      </h4>
                      <p className="text-[10px] text-slate-400 font-bold uppercase">
                        {item.typeEngin ? `${TYPE_ENGIN_LABELS[item.typeEngin]} • ` : ""}Contrôlé par {item.controlePar || item.inspecteur}
                        {item.controlePar && item.controlePar !== item.inspecteur ? ` (saisi par ${item.inspecteur})` : ""} • {formatDateFr(item.date)}
                      </p>
                    </div>

                    <div className="flex items-start gap-3">
                      {item.kilometrage != null && (
                        <div className="text-right shrink-0">
                          <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
                            Horamètre / KM
                          </p>
                          <p className="text-lg font-black text-slate-900 leading-none pt-1">
                            {item.kilometrage} <span className="text-[8px] text-slate-400 uppercase">hrs/km</span>
                          </p>
                        </div>
                      )}
                      {isAdmin && (
                        (canWriteData(db.getCurrentUser()) && <button
                          onClick={() => setDeleteTarget(isDeleting ? null : item.id)}
                          aria-label={`Supprimer le contrôle ${(item.vehiculeId || "").toUpperCase()} du ${formatDateFr(item.date)}`}
                          className="p-2 text-slate-300 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>)
                      )}
                    </div>
                  </div>

                  {isDeleting && (
                    <div className="p-4 bg-red-50 border border-red-100 rounded-2xl space-y-3">
                      <p className="text-xs font-bold text-red-900 leading-relaxed">
                        Supprimer le contrôle de {(item.vehiculeId || "").toUpperCase()} du {formatDateFr(item.date)} ?
                        {item.anomalyId
                          ? " L'anomalie liée sera supprimée aussi si elle est encore « A FAIRE »."
                          : ""}{" "}
                        Cette action est définitive.
                      </p>
                      <div className="flex gap-2">
                        <button
                          onClick={() => setDeleteTarget(null)}
                          disabled={deleting}
                          className="px-4 py-2 bg-white text-slate-600 text-[10px] font-black uppercase rounded-xl border border-slate-200"
                        >
                          Annuler
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          disabled={deleting}
                          className="px-4 py-2 bg-red-600 text-white text-[10px] font-black uppercase rounded-xl disabled:opacity-50"
                        >
                          {deleting ? "Suppression..." : "Supprimer"}
                        </button>
                      </div>
                    </div>
                  )}

                  {/* Checklist Summary */}
                  <div className="bg-slate-50/60 p-4 rounded-2xl border border-slate-100/50 space-y-2.5">
                    <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Points de contrôle :</p>
                    <div className="flex flex-wrap gap-1.5">
                      {checkpoints.map((it, idx) => (
                        <span
                          key={idx}
                          className={`text-[9px] font-bold px-2.5 py-1 rounded-lg border flex items-center gap-1 ${
                            it.conforme
                              ? "bg-white border-emerald-100 text-emerald-800"
                              : "bg-red-50 border-red-200 text-red-700 font-black"
                          }`}
                        >
                          {it.conforme ? "✔" : "✘"} {it.label}
                        </span>
                      ))}
                    </div>

                    {isNonConforme && (
                      <div className="pt-3 mt-3 border-t border-rose-100 space-y-1">
                        <p className="text-[9px] font-black text-red-600 uppercase tracking-wider">
                          {linked ? "Défaillances à traiter :" : "Défaillances constatées :"}
                        </p>
                        <ul className="list-disc pl-4 text-xs font-semibold text-rose-950 space-y-0.5">
                          {nonCompliantCheckpoints.map((nc, ncIdx) => (
                            <li key={ncIdx}>{nc.label}</li>
                          ))}
                        </ul>
                        {linked && (
                          <div className="pt-2 flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold text-slate-600">
                            <span className="font-black text-slate-900">{linked.ref}</span>
                            <span
                              className={`px-2 py-0.5 rounded-full border font-black uppercase ${
                                linked.statut === "RESOLU"
                                  ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                                  : linked.statut === "EN COURS"
                                  ? "bg-amber-50 text-amber-800 border-amber-100"
                                  : "bg-red-50 text-red-700 border-red-100"
                              }`}
                            >
                              {linked.statut === "RESOLU" ? "Résolu" : linked.statut}
                            </span>
                            <span>Responsable : {linked.responsable}</span>
                            {linked.statut === "RESOLU" && linked.dateResolution ? (
                              <span>Réparé le {formatDateFr(linked.dateResolution)}</span>
                            ) : (
                              <span>Échéance : {formatDateFr(linked.delai)}</span>
                            )}
                          </div>
                        )}
                        {item.anomalyId && !linked && (
                          <p className="pt-2 text-[10px] font-bold text-slate-500">
                            Anomalie liée supprimée ou introuvable.
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              );
            }}
          />
        </React.Fragment>
      </div>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            role="dialog"
            aria-modal="true"
            aria-label="Contrôle d'engin"
            className="fixed inset-0 z-50 bg-black/60 pt-20 overflow-y-auto"
          >
            <div className="min-h-full">
              <div className="sticky top-0 p-4 flex justify-end">
                <button
                  onClick={() => setShowForm(false)}
                  aria-label="Fermer le formulaire"
                  className="w-12 h-12 bg-white/20 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black shadow-lg"
                >
                  ✕
                </button>
              </div>
              <VGPForm
                defaultSite={isAdmin && siteFilterAdmin !== "TOUS" ? siteFilterAdmin : undefined}
                onSuccess={() => {
                  setVersion((v) => v + 1);
                  setShowForm(false);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function VGPForm({ onSuccess, defaultSite }: { onSuccess: () => void; defaultSite?: string }) {
  const user = db.getCurrentUser();
  const isAdmin = isAdminUser(user);
  const userSite = user?.site && user.site !== "TOUS" ? (user.site as string) : "";
  const today = getTodayLocalDateString();

  // Non-administrateur : chantier verrouillé. Administrateur : à choisir (aucun défaut inventé).
  const [site, setSite] = useState<string>(isAdmin ? defaultSite || "" : userSite);
  const [date, setDate] = useState<string>(today);
  const [enginId, setEnginId] = useState("");
  const [controleurId, setControleurId] = useState("");
  const [confirmArret, setConfirmArret] = useState(false);
  const [answers, setAnswers] = useState<(boolean | null)[]>([]);
  const [zone, setZone] = useState("");
  const [responsable, setResponsable] = useState("");
  const [delai, setDelai] = useState("");
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: "error" | "success" | "warning" } | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    return () => {
      if (closeTimer.current) clearTimeout(closeTimer.current);
    };
  }, []);

  const siteConfig = site ? db.getSiteConfig(site as Site) : null;
  const siteEngins = siteConfig?.engins || [];
  const selectedEngin = siteEngins.find((e) => e.id === enginId);
  const checklist = selectedEngin ? CHECKLIST_PAR_TYPE[selectedEngin.type] : [];
  const siteWorkers = site ? db.getTravailleurs().filter((w) => w.site === site && w.actif !== false) : [];
  const hasDefect = answers.some((a) => a === false);
  const criticalDefect = checklist.some((c, i) => c.critique && answers[i] === false);
  const secteurs: string[] = siteConfig?.secteurs || [];
  const unanswered = checklist.length - answers.filter((a) => a !== null && a !== undefined).length;

  const handleEnginChange = (id: string) => {
    setEnginId(id);
    setConfirmArret(false);
    const e = siteEngins.find((x) => x.id === id);
    setAnswers(e ? CHECKLIST_PAR_TYPE[e.type].map(() => null) : []);
  };

  const setAnswer = (idx: number, value: boolean) =>
    setAnswers((prev) => prev.map((a, i) => (i === idx ? value : a)));

  const handleSave = () => {
    if (saving) return;
    const fail = (text: string) => setStatusMessage({ text, type: "error" });

    if (!user?.name) return fail("ERREUR : Inspecteur non identifié. Reconnectez-vous.");
    if (!site) return fail("ERREUR : Site obligatoire.");
    if (!selectedEngin) return fail("ERREUR : Choisissez l'engin contrôlé dans la liste du site.");
    const controleur = siteWorkers.find((w) => w.id === controleurId);
    if (!controleur) return fail("ERREUR : Indiquez qui a effectué le contrôle (liste de l'effectif).");
    if (!date) return fail("ERREUR : Date obligatoire.");
    if (date > today) return fail("ERREUR : La date du contrôle ne peut pas être dans le futur.");

    if (unanswered > 0) {
      return fail(`ERREUR : ${unanswered} point(s) de contrôle sans réponse. Choisissez Conforme ou Non conforme pour chacun.`);
    }

    if (criticalDefect && !confirmArret) {
      return fail("ERREUR : Point critique non conforme : confirmez que l'engin est arrêté et que le chef de poste est prévenu.");
    }

    let defect: { zone: string; responsable: string; delai: string } | undefined;
    if (hasDefect) {
      if (secteurs.length === 0) {
        return fail("ERREUR : Aucun secteur configuré pour ce site. Les secteurs se configurent dans Paramètres › Configuration.");
      }
      if (!zone || !secteurs.includes(zone)) return fail("ERREUR : Zone de l'engin obligatoire pour une non-conformité.");
      const resp = sanitizeInput(responsable).trim();
      if (resp.length < 2) return fail("ERREUR : Responsable de la réparation obligatoire pour une non-conformité.");
      if (!delai) return fail("ERREUR : Date limite de réparation obligatoire pour une non-conformité.");
      if (delai < today) return fail("ERREUR : La date limite de réparation ne peut pas être dans le passé.");
      defect = { zone, responsable: resp, delai };
    }

    setSaving(true);
    try {
      const check: VehicleCheck = {
        id: crypto.randomUUID(),
        site: site as Site,
        date,
        inspecteur: user.name,
        vehiculeId: selectedEngin.id,
        typeEngin: selectedEngin.type,
        controlePar: `${controleur.prenom} ${controleur.nom}`.trim(),
        ...(criticalDefect ? { engArretePrevenu: true } : {}),
        items: checklist.map(({ label }, i) => ({ label, conforme: answers[i] === true })),
        synced: false,
      };
      const res = db.addVehicleCheck(check, defect);
      res.done.catch((err) => console.warn("Envoi VGP différé :", err));

      const offlineNote =
        typeof navigator !== "undefined" && !navigator.onLine
          ? " Enregistré sur l'appareil, il sera synchronisé au retour de la connexion."
          : "";
      if (res.anomaly) {
        setStatusMessage({
          text: `🚨 Inspection non conforme enregistrée. Anomalie ${res.anomaly.ref} créée (responsable : ${res.anomaly.responsable}, échéance : ${formatDateFr(res.anomaly.delai)}).${offlineNote}`,
          type: "warning",
        });
      } else {
        setStatusMessage({ text: `✓ Contrôle d'engin conforme enregistré avec succès !${offlineNote}`, type: "success" });
      }
      closeTimer.current = setTimeout(onSuccess, 1500);
    } catch (err) {
      console.error("Enregistrement VGP échoué :", err);
      setStatusMessage({ text: "ERREUR : L'enregistrement a échoué. Rien n'a été sauvegardé, réessayez.", type: "error" });
      setSaving(false);
    }
  };

  return (
    <div className="p-6 bg-white rounded-t-[2.5rem] shadow-2xl space-y-6 pb-12">
      <div className="flex items-center gap-3">
        <div className="p-4 bg-orange-600 text-white rounded-2xl shadow-lg">
          <Activity />
        </div>
        <h3 className="text-xl font-black text-gray-900 tracking-tighter uppercase">
          Contrôle d'engin
        </h3>
      </div>

      <div className="space-y-4">
        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="vgp-engin" className="text-[10px] font-black text-gray-400 uppercase ml-1">
              Engin contrôlé
            </label>
            <select
              id="vgp-engin"
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 font-black text-slate-800"
              value={enginId}
              disabled={!site}
              onChange={(e) => handleEnginChange(e.target.value)}
            >
              <option value="">{site ? "-- Choisir l'engin --" : "-- Choisir d'abord le site --"}</option>
              {siteEngins.map((e) => (
                <option key={e.id} value={e.id}>
                  {e.id} ({TYPE_ENGIN_LABELS[e.type]})
                </option>
              ))}
            </select>
            {site && siteEngins.length === 0 && (
              <p className="text-[10px] font-bold text-red-600 pl-1">
                Aucun engin configuré pour {site}. Paramètres › Configuration.
              </p>
            )}
          </div>
          <div className="space-y-1">
            <label htmlFor="vgp-controleur" className="text-[10px] font-black text-gray-400 uppercase ml-1">
              Contrôle effectué par
            </label>
            <select
              id="vgp-controleur"
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 font-black text-slate-800"
              value={controleurId}
              disabled={!site}
              onChange={(e) => setControleurId(e.target.value)}
            >
              <option value="">-- Choisir dans l'effectif --</option>
              {siteWorkers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.prenom} {w.nom}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="vgp-site" className="text-[10px] font-black text-gray-400 uppercase ml-1">
              Site d'Exploitation
            </label>
            {isAdmin ? (
              <select
                id="vgp-site"
                className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 font-black text-slate-800"
                value={site}
                onChange={(e) => {
                  setSite(e.target.value);
                  setZone("");
                  setEnginId("");
                  setControleurId("");
                  setAnswers([]);
                  setConfirmArret(false);
                }}
              >
                <option value="">-- Choisir le site --</option>
                {SITES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            ) : (
              <div
                id="vgp-site"
                className="w-full bg-gray-100 rounded-2xl px-5 py-4 font-black text-slate-800"
              >
                {site || "—"}
              </div>
            )}
          </div>
          <div className="space-y-1">
            <label htmlFor="vgp-date" className="text-[10px] font-black text-gray-400 uppercase ml-1">
              Date du contrôle
            </label>
            <input
              id="vgp-date"
              type="date"
              max={today}
              className="w-full bg-gray-50 border-transparent rounded-2xl px-5 py-4 font-black text-slate-800"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <p className="text-[10px] font-black text-orange-500 uppercase tracking-widest pl-2 border-l-2 border-orange-500">
              Checklist de l'engin
            </p>
            <p className="text-[10px] font-black text-slate-400 uppercase">
              {checklist.length - unanswered}/{checklist.length} répondus
            </p>
          </div>
          {!selectedEngin && (
            <p className="text-[11px] font-bold text-slate-400 italic px-2">
              Choisissez l'engin pour afficher ses points de contrôle.
            </p>
          )}
          {checklist.map(({ label }, idx) => {
            const a = answers[idx];
            return (
              <div
                key={label}
                className={`w-full p-4 rounded-2xl flex items-center justify-between gap-3 border transition-all ${
                  a === null
                    ? "bg-slate-50 border-slate-100 text-slate-700"
                    : a
                    ? "bg-emerald-50 border-emerald-100 text-emerald-900"
                    : "bg-red-50 border-red-100 text-red-900 font-extrabold"
                }`}
              >
                <span className="text-xs font-bold text-left">{label}</span>
                <div className="flex gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => setAnswer(idx, true)}
                    aria-pressed={a === true}
                    aria-label={`${label} : conforme`}
                    className={`px-3 py-2 rounded-xl border text-[10px] font-black uppercase flex items-center gap-1 transition-all ${
                      a === true
                        ? "bg-emerald-600 text-white border-emerald-600"
                        : "bg-white text-slate-500 border-slate-200 hover:border-emerald-300"
                    }`}
                  >
                    <CheckCircle className="w-4 h-4" /> Conforme
                  </button>
                  <button
                    type="button"
                    onClick={() => setAnswer(idx, false)}
                    aria-pressed={a === false}
                    aria-label={`${label} : non conforme`}
                    className={`px-3 py-2 rounded-xl border text-[10px] font-black uppercase flex items-center gap-1 transition-all ${
                      a === false
                        ? "bg-red-600 text-white border-red-600"
                        : "bg-white text-slate-500 border-slate-200 hover:border-red-300"
                    }`}
                  >
                    <AlertTriangle className="w-4 h-4" /> Non conforme
                  </button>
                </div>
              </div>
            );
          })}
        </div>

        {hasDefect && (
          <div className="p-5 bg-red-50/60 border border-red-100 rounded-2xl space-y-4">
            <p className="text-[10px] font-black text-red-600 uppercase tracking-widest">
              Non-conformité : une anomalie sera créée
            </p>
            <div className="space-y-1">
              <label htmlFor="vgp-zone" className="text-[10px] font-black text-gray-500 uppercase ml-1">
                Zone de l'engin
              </label>
              <select
                id="vgp-zone"
                className="w-full bg-white border border-red-100 rounded-2xl px-5 py-4 font-black text-slate-800"
                value={zone}
                onChange={(e) => setZone(e.target.value)}
              >
                <option value="">-- Choisir le secteur --</option>
                {secteurs.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              {site && secteurs.length === 0 && (
                <p className="text-[10px] font-bold text-red-600 pl-1">
                  Aucun secteur configuré pour {site}. Paramètres › Configuration.
                </p>
              )}
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label htmlFor="vgp-resp" className="text-[10px] font-black text-gray-500 uppercase ml-1">
                  Responsable de la réparation
                </label>
                <input
                  id="vgp-resp"
                  className="w-full bg-white border border-red-100 rounded-2xl px-5 py-4 font-black text-slate-800"
                  placeholder="Nom et prénom"
                  maxLength={80}
                  value={responsable}
                  onChange={(e) => setResponsable(e.target.value)}
                />
              </div>
              <div className="space-y-1">
                <label htmlFor="vgp-delai" className="text-[10px] font-black text-gray-500 uppercase ml-1">
                  Date limite de réparation
                </label>
                <input
                  id="vgp-delai"
                  type="date"
                  min={today}
                  className="w-full bg-white border border-red-100 rounded-2xl px-5 py-4 font-black text-slate-800"
                  value={delai}
                  onChange={(e) => setDelai(e.target.value)}
                />
              </div>
            </div>
          </div>
        )}

        {criticalDefect && (
          <label className="flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-2xl cursor-pointer">
            <input
              type="checkbox"
              className="w-5 h-5 mt-0.5 accent-red-600"
              checked={confirmArret}
              onChange={(e) => setConfirmArret(e.target.checked)}
            />
            <span className="text-[11px] font-black text-red-800 uppercase leading-snug">
              Point critique non conforme : l'engin est arrêté et le chef de poste est prévenu
            </span>
          </label>
        )}

        {statusMessage && (
          <div
            role="status"
            className={`p-4 rounded-2xl text-xs font-bold leading-relaxed ${
              statusMessage.type === "error"
                ? "bg-rose-50 text-rose-800 border border-rose-200"
                : statusMessage.type === "warning"
                ? "bg-amber-50 text-amber-900 border border-amber-200"
                : "bg-emerald-50 text-emerald-800 border border-emerald-200"
            }`}
          >
            {statusMessage.text}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-6 bg-orange-600 text-white font-black rounded-3xl shadow-xl uppercase tracking-widest text-xs active:scale-95 transition-all shadow-orange-600/35 disabled:opacity-60"
        >
          {saving ? "Enregistrement..." : "Valider le contrôle d'engin"}
        </button>
      </div>
    </div>
  );
}

/* ==========================================================================
   CERTIFICATION ISO MODULE (SESSION 2)
   ========================================================================== */

export function CircularGauge({
  score,
  status,
  size = 160,
  label,
  teslaMode = false,
}: {
  score: number;
  status: IsoScoreStatus;
  size?: number;
  label?: string;
  teslaMode?: boolean;
}) {
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const clampedScore = Math.min(100, Math.max(0, score));
  const strokeDashoffset = circumference - (clampedScore / 100) * circumference;
  const colorHex = getIsoScoreColor(status);

  return (
    <div className="relative flex flex-col items-center justify-center my-2">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={teslaMode ? "#334155" : "#e2e8f0"}
          strokeWidth={strokeWidth}
          fill="transparent"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={colorHex}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          strokeDashoffset={strokeDashoffset}
          strokeLinecap="round"
          fill="transparent"
          style={{ transition: "stroke-dashoffset 1.2s ease-out, stroke 0.5s ease" }}
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className={`text-4xl font-black tracking-tighter ${teslaMode ? "text-white" : "text-slate-900"}`}>{score}</span>
        <span className={`text-xs font-bold ${teslaMode ? "text-slate-400" : "text-gray-400"}`}>/100</span>
      </div>
      {label && <p className={`text-[10px] font-black uppercase mt-2 ${teslaMode ? "text-slate-400" : "text-gray-500"}`}>{label}</p>}
    </div>
  );
}
