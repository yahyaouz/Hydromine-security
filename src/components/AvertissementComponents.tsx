import React, { useState, useEffect, useRef } from "react";
import { AlertTriangle, Clock, ExternalLink, Shield, FileDown, History } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  Site, Avertissement, AvertissementNiveau, AvertissementNotificationMode, AvertissementStatut, Travailleur,
} from "../types";
import { db } from "../lib/db";
import { sanitizeInput } from "../lib/security";
import { getTodayLocalDateString } from "../lib/dateUtils";
import { generateAvertissementPDF } from "../lib/pdf";
import { Pagination } from "./CommonUI";
import { MANQUEMENTS, MANQUEMENT_AUTRE, STATUT_LABELS, MODE_LABELS, LOG_LABELS, FENETRE_RECIDIVE_MOIS } from "../constants/avertissement";
import { seesAllSites, isSuperUser, canWriteData } from "../lib/permissions";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

const normalizeText = (t?: string | null): string =>
  (t || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim();

const formatDateFr = (d?: string | null): string => {
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(d || "");
  return m ? `${m[3]}/${m[2]}/${m[1]}` : d || "";
};

const formatDateTimeFr = (iso?: string): string => {
  if (!iso) return "";
  const d = new Date(iso);
  return isNaN(d.getTime()) ? iso : d.toLocaleString("fr-FR", { dateStyle: "short", timeStyle: "short" });
};

const isAdminUser = (u: any): boolean =>
  seesAllSites(u);

const statutPlan = (s?: string): string => (s === "FAIT" ? "TERMINE" : s || "A FAIRE");

const STATUT_STYLES: Record<AvertissementStatut, string> = {
  EMIS: "bg-slate-100 text-slate-700 border-slate-200",
  NOTIFIE: "bg-sky-50 text-sky-700 border-sky-100",
  SIGNE: "bg-emerald-50 text-emerald-700 border-emerald-100",
  REFUS_SIGNATURE: "bg-amber-50 text-amber-800 border-amber-200",
  ANNULE: "bg-gray-200 text-gray-600 border-gray-300",
};

/* ==========================================================================
   MODULE : ÉMETTRE / HISTORIQUE / JOURNAL
   ========================================================================== */

export function AvertissementModule({ onViewWorkforce }: { onViewWorkforce: (name: string) => void }) {
  const user = db.getCurrentUser();
  const isAdmin = isAdminUser(user);
  // Superadmin : annulation ; Direction : consultation seule ; Responsable HSE / de site : émission sur leur chantier
  const isSuper = isSuperUser(user);
  const canWrite = canWriteData(user);
  const userSite = user?.site && user.site !== "TOUS" ? (user.site as string) : "";

  const [view, setView] = useState<"form" | "history" | "journal">(canWrite ? "form" : "history");
  const [, setVersion] = useState(0);
  const [search, setSearch] = useState("");
  const [filterSiteAdmin, setFilterSiteAdmin] = useState<Site | "TOUS">("TOUS");
  const [filterStatut, setFilterStatut] = useState<AvertissementStatut | "TOUS">("TOUS");
  const [notice, setNotice] = useState<{ text: string; type: "success" | "error" } | null>(null);

  useEffect(() => {
    const off = db.onChange(() => setVersion((v) => v + 1));
    return off;
  }, []);

  useEffect(() => {
    if (!notice) return;
    const t = setTimeout(() => setNotice(null), 8000);
    return () => clearTimeout(t);
  }, [notice]);

  // Un chef de site reste enfermé dans son chantier
  const siteScope = isAdmin ? filterSiteAdmin : userSite;
  const scoped = db
    .getAllAvertissements()
    .filter((i) => !siteScope || siteScope === "TOUS" || i.site === siteScope)
    .slice()
    .sort((a, b) => `${b.date || ""}|${b.createdAt || ""}`.localeCompare(`${a.date || ""}|${a.createdAt || ""}`));

  const q = normalizeText(search);
  const filtered = scoped.filter((i) => {
    const st = i.statut || "EMIS";
    if (filterStatut !== "TOUS" && st !== filterStatut) return false;
    if (!q) return true;
    return (
      normalizeText(i.nom).includes(q) ||
      normalizeText(i.ref).includes(q) ||
      normalizeText(i.matricule).includes(q) ||
      normalizeText(i.manquement).includes(q)
    );
  });

  // Journal global (admin) : toutes les lignes de journal des rappels du périmètre
  const journalRows = scoped
    .flatMap((a) => (a.historique || []).map((h) => ({ a, h })))
    .filter(({ a, h }) => {
      if (!q) return true;
      return (
        normalizeText(a.nom).includes(q) ||
        normalizeText(a.ref).includes(q) ||
        normalizeText(h.userName).includes(q) ||
        normalizeText(LOG_LABELS[h.action]).includes(q)
      );
    })
    .sort((x, y) => (y.h.timestamp || "").localeCompare(x.h.timestamp || ""));

  const tabClass = (v: string) =>
    `flex-1 py-3 rounded-xl font-bold text-sm ${view === v ? "bg-orange-600 text-white shadow-lg" : "bg-gray-100 text-gray-500"}`;

  return (
    <div className="space-y-4">
      <div className="flex p-4 pb-0 gap-2">
        {canWrite && (
          <button onClick={() => setView("form")} className={tabClass("form")}>
            ÉMETTRE
          </button>
        )}
        <button onClick={() => setView("history")} className={tabClass("history")}>
          HISTORIQUE ({scoped.length})
        </button>
        {isAdmin && (
          <button onClick={() => setView("journal")} className={tabClass("journal")}>
            JOURNAL
          </button>
        )}
      </div>

      {notice && (
        <div
          role="status"
          className={`mx-4 p-4 rounded-2xl text-xs font-bold border ${
            notice.type === "success"
              ? "bg-emerald-50 text-emerald-800 border-emerald-200"
              : "bg-rose-50 text-rose-800 border-rose-200"
          }`}
        >
          {notice.text}
        </div>
      )}

      <AnimatePresence mode="wait">
        {view === "form" && canWrite ? (
          <AvertissementForm
            defaultSite={isAdmin && filterSiteAdmin !== "TOUS" ? filterSiteAdmin : undefined}
            onSuccess={(created) => {
              setNotice({
                text: `Rappel à l'ordre ${created?.ref || ""} enregistré. Vous pouvez télécharger la notification (PDF) depuis l'historique.`,
                type: "success",
              });
              setView("history");
            }}
          />
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="px-4 pb-10 space-y-3">
            <div className="space-y-2 sticky top-0 bg-white pt-2 z-10 pb-2">
              <input
                type="text"
                placeholder={view === "journal" ? "Rechercher (salarié, réf., utilisateur, événement)..." : "Rechercher (salarié, réf., matricule, manquement)..."}
                aria-label="Rechercher"
                className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-sm font-bold"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              {isAdmin && (
                <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-hide">
                  {(["TOUS", ...SITES] as (Site | "TOUS")[]).map((s) => (
                    <button
                      key={s}
                      onClick={() => setFilterSiteAdmin(s)}
                      className={`px-3 py-1.5 rounded-full text-[10px] font-bold border transition-all shrink-0 ${
                        filterSiteAdmin === s
                          ? "bg-orange-500 border-orange-500 text-white"
                          : "bg-white border-gray-200 text-gray-500"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
              {view === "history" && (
                <select
                  aria-label="Filtrer par statut"
                  value={filterStatut}
                  onChange={(e) => setFilterStatut(e.target.value as AvertissementStatut | "TOUS")}
                  className="w-full bg-gray-50 border border-gray-200 rounded-xl px-4 py-2 text-xs font-black uppercase tracking-wider text-gray-600"
                >
                  <option value="TOUS">Tous les statuts</option>
                  {(Object.keys(STATUT_LABELS) as AvertissementStatut[]).map((s) => (
                    <option key={s} value={s}>
                      {STATUT_LABELS[s]}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {view === "history" ? (
              <React.Fragment key={`${siteScope}|${filterStatut}|${search}`}>
                <Pagination
                  items={filtered}
                  itemsPerPage={10}
                  noItemsMessage="Aucun rappel à l'ordre trouvé."
                  renderItem={(item: Avertissement) => (
                    <React.Fragment key={item.id}>
                      <AvertissementCard
                        item={item}
                        isAdmin={isSuper}
                        canWrite={canWrite}
                        onViewWorkforce={onViewWorkforce}
                        onNotice={setNotice}
                      />
                    </React.Fragment>
                  )}
                />
              </React.Fragment>
            ) : (
              <React.Fragment key={`j|${siteScope}|${search}`}>
                <Pagination
                  items={journalRows}
                  itemsPerPage={15}
                  noItemsMessage="Aucune entrée de journal."
                  renderItem={(row: { a: Avertissement; h: any }) => (
                    <div
                      key={row.h.id}
                      className="bg-white border border-gray-100 rounded-2xl p-4 shadow-sm flex flex-col gap-1"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="text-[10px] font-black text-slate-900 uppercase tracking-wider">
                          {LOG_LABELS[row.h.action] || row.h.action}
                        </span>
                        <span className="text-[10px] font-bold text-slate-400">{formatDateTimeFr(row.h.timestamp)}</span>
                      </div>
                      <p className="text-xs font-bold text-slate-700">
                        {row.a.ref || "—"} • {row.a.nom} • {row.a.site}
                      </p>
                      {row.h.details && <p className="text-xs font-medium text-slate-500">{row.h.details}</p>}
                      <p className="text-[10px] font-bold text-slate-400">par {row.h.userName || "—"}</p>
                    </div>
                  )}
                />
              </React.Fragment>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ==========================================================================
   CARTE D'UN RAPPEL À L'ORDRE
   ========================================================================== */

function AvertissementCard({
  item,
  isAdmin,
  canWrite,
  onViewWorkforce,
  onNotice,
}: {
  item: Avertissement;
  isAdmin: boolean;
  canWrite: boolean;
  onViewWorkforce: (name: string) => void;
  onNotice: (n: { text: string; type: "success" | "error" }) => void;
}) {
  const today = getTodayLocalDateString();
  const statut: AvertissementStatut = item.statut || "EMIS";
  const annule = statut === "ANNULE";
  const antecedents = db.getAvertissementAntecedents(item);
  const rang = antecedents.length + 1;

  const [panel, setPanel] = useState<null | "notif" | "sign" | "annul">(null);
  const [showJournal, setShowJournal] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Champs des panneaux
  const [notifDate, setNotifDate] = useState(today);
  const [notifMode, setNotifMode] = useState<AvertissementNotificationMode | "">("");
  const [signResultat, setSignResultat] = useState<"SIGNE" | "REFUS" | "">("");
  const [signDate, setSignDate] = useState(today);
  const [temoin, setTemoin] = useState("");
  const [observations, setObservations] = useState("");
  const [motif, setMotif] = useState("");

  const closePanel = () => {
    setPanel(null);
    setError(null);
  };

  const handleDownload = async () => {
    if (downloading) return;
    setDownloading(true);
    try {
      await generateAvertissementPDF(item, antecedents);
      db.journaliserTelechargementAvertissement(item.id);
    } catch (e) {
      console.error("PDF rappel à l'ordre :", e);
      onNotice({ text: "Impossible de générer le PDF. Réessayez.", type: "error" });
    } finally {
      setDownloading(false);
    }
  };

  const submitNotif = () => {
    if (!notifMode) return setError("Choisissez le mode de notification.");
    if (!notifDate) return setError("Date de notification obligatoire.");
    if (notifDate > today) return setError("La date de notification ne peut pas être dans le futur.");
    if (notifDate < item.date) return setError("La notification ne peut pas précéder la date des faits.");
    if (!db.notifierAvertissement(item.id, { date: notifDate, mode: notifMode })) {
      return setError("Notification impossible : l'état du rappel a changé.");
    }
    closePanel();
  };

  const submitSign = () => {
    if (!signResultat) return setError("Indiquez si le salarié a signé ou refusé de signer.");
    if (!signDate) return setError("Date obligatoire.");
    if (signDate > today) return setError("La date ne peut pas être dans le futur.");
    if (item.notification && signDate < item.notification.date) {
      return setError("La signature ne peut pas précéder la date de notification.");
    }
    const t = sanitizeInput(temoin).trim();
    if (signResultat === "REFUS" && t.length < 2) return setError("Le nom du témoin est obligatoire en cas de refus de signer.");
    const obs = sanitizeInput(observations).trim();
    if (!db.enregistrerSignatureAvertissement(item.id, { resultat: signResultat, date: signDate, temoin: t || undefined, observations: obs || undefined })) {
      return setError("Enregistrement impossible : l'état du rappel a changé.");
    }
    closePanel();
  };

  const submitAnnul = () => {
    const m = sanitizeInput(motif).trim();
    if (m.length < 15) return setError("Le motif d'annulation doit comporter au moins 15 caractères.");
    if (!db.annulerAvertissement(item.id, m)) return setError("Annulation impossible.");
    closePanel();
  };

  return (
    <div
      className={`border rounded-[2rem] p-5 shadow-sm space-y-4 hover:shadow-md transition-all relative overflow-hidden ${
        annule ? "bg-gray-50 border-gray-200 opacity-90" : "bg-white border-gray-100"
      }`}
    >
      {!annule && rang > 1 && <div className="absolute top-0 left-0 right-0 h-1 bg-rose-600 animate-pulse" />}

      <div className="flex justify-between items-start gap-3">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 flex-wrap">
            <span className="text-[9px] bg-slate-900 text-orange-400 px-2.5 py-1 rounded-full font-black uppercase tracking-widest">
              {item.site}
            </span>
            <span className={`text-[9px] px-2.5 py-1 rounded-full font-black uppercase tracking-wider border ${STATUT_STYLES[statut]}`}>
              {STATUT_LABELS[statut]}
            </span>
            {!annule &&
              (rang > 1 ? (
                <span className="text-[9px] bg-red-50 text-red-600 border border-red-100 px-2.5 py-1 rounded-full font-black uppercase tracking-wider flex items-center gap-1">
                  ⚠️ Récidive ({rang}ème sur {FENETRE_RECIDIVE_MOIS} mois)
                </span>
              ) : (
                <span className="text-[9px] bg-emerald-50 text-emerald-700 border border-emerald-100 px-2.5 py-1 rounded-full font-black uppercase tracking-wider">
                  🟢 Premier rappel
                </span>
              ))}
          </div>

          {item.ref && <p className="text-[10px] font-black text-slate-400 tracking-widest">{item.ref}</p>}
          <h4 className={`font-black text-base ${annule ? "text-gray-500 line-through" : "text-gray-950"}`}>{item.nom}</h4>
          {(item.matricule || item.poste) && (
            <p className="text-[10px] font-bold text-slate-400 uppercase">
              {[item.matricule ? `Matricule ${item.matricule}` : "", item.poste || ""].filter(Boolean).join(" • ")}
            </p>
          )}
          <p className="text-xs font-semibold text-slate-500 bg-slate-50 p-3 rounded-2xl border border-slate-100/50">
            Manquement : <span className="font-extrabold text-slate-800">{item.manquement}</span>
            {item.lieu && <span className="block text-[11px] mt-1">Lieu : {item.lieu}</span>}
            {item.description && (
              <span className="block text-[11px] mt-1 font-medium whitespace-pre-wrap">{item.description}</span>
            )}
          </p>
        </div>
        <p className="text-[10px] text-gray-500 font-bold shrink-0">{formatDateFr(item.date)}</p>
      </div>

      <div className="flex flex-wrap items-center gap-1.5">
        <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Sanction :</span>
        <span
          className={`text-[10px] font-black px-3 py-1.5 rounded-xl uppercase tracking-wider ${
            item.niveau === "MISE_A_PIED" || (item.sanction || "").toLowerCase().includes("mise à pied")
              ? "bg-rose-600 text-white shadow-sm"
              : item.niveau === "ECRIT" || (item.sanction || "").toLowerCase().includes("écrit")
              ? "bg-amber-100 text-amber-900 border border-amber-200"
              : "bg-amber-50 text-amber-800 border border-amber-100"
          }`}
        >
          {item.sanction}
        </span>
        {item.niveau === "MISE_A_PIED" && item.dateDebutMiseAPied && (
          <span className="text-[10px] font-bold text-slate-500">à compter du {formatDateFr(item.dateDebutMiseAPied)}</span>
        )}
      </div>

      {item.planAction && item.planAction.description && (
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-1">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Mesure de remédiation</p>
          <p className="text-xs font-semibold text-slate-700">{item.planAction.description}</p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[10px] font-bold text-slate-500">
            <span>Responsable : {item.planAction.responsable || "—"}</span>
            <span>Délai : {formatDateFr(item.planAction.delai)}</span>
            <span
              className={`px-2 py-0.5 rounded-full border font-black uppercase ${
                statutPlan(item.planAction.statut) === "TERMINE"
                  ? "bg-emerald-50 text-emerald-700 border-emerald-100"
                  : statutPlan(item.planAction.statut) === "EN COURS"
                  ? "bg-amber-50 text-amber-800 border-amber-100"
                  : "bg-red-50 text-red-700 border-red-100"
              }`}
            >
              {statutPlan(item.planAction.statut) === "TERMINE" ? "Terminé" : statutPlan(item.planAction.statut)}
            </span>
          </div>
        </div>
      )}

      {(item.notification || item.signature || (annule && item.annulation)) && (
        <div className="text-[11px] font-semibold text-slate-600 space-y-0.5">
          {item.notification && (
            <p>
              Notifié le {formatDateFr(item.notification.date)} ({MODE_LABELS[item.notification.mode]}) par {item.notification.par}
            </p>
          )}
          {item.signature && (
            <p>
              {item.signature.resultat === "SIGNE"
                ? `Signé par le salarié le ${formatDateFr(item.signature.date)}`
                : `Refus de signer le ${formatDateFr(item.signature.date)} — témoin : ${item.signature.temoin || ""}`}
              {item.signature.observations ? ` — « ${item.signature.observations} »` : ""}
            </p>
          )}
          {annule && item.annulation && (
            <p className="text-rose-700 font-bold">
              Annulé le {formatDateFr(item.annulation.date)} par {item.annulation.par} — {item.annulation.motif}
            </p>
          )}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2 border-t border-slate-100/60 pt-4">
        <button
          onClick={handleDownload}
          disabled={downloading}
          aria-label={`Télécharger la notification ${item.ref || ""} (PDF)`}
          className="px-4 py-2 bg-orange-600 hover:bg-orange-700 text-white font-black text-[9px] uppercase tracking-widest rounded-xl transition-all flex items-center gap-1.5 shadow-sm active:scale-95 disabled:opacity-60"
        >
          <FileDown className="w-3.5 h-3.5" /> {downloading ? "Génération..." : "Télécharger (PDF)"}
        </button>
        <button
          onClick={() => setShowJournal((v) => !v)}
          aria-expanded={showJournal}
          className="px-4 py-2 bg-white border border-slate-200 text-slate-700 font-black text-[9px] uppercase tracking-widest rounded-xl flex items-center gap-1.5"
        >
          <History className="w-3.5 h-3.5" /> Journal ({(item.historique || []).length})
        </button>
        <button
          onClick={() => onViewWorkforce(item.nom)}
          className="px-4 py-2 bg-slate-950 hover:bg-slate-800 text-white font-black text-[9px] uppercase tracking-widest rounded-xl transition-all flex items-center gap-1.5 shadow-sm active:scale-95"
        >
          <ExternalLink className="w-3.5 h-3.5 text-orange-400" /> Fiche Effectif
        </button>
        {canWrite && statut === "EMIS" && (
          <button
            onClick={() => { setError(null); setPanel(panel === "notif" ? null : "notif"); }}
            className="px-4 py-2 bg-sky-600 text-white font-black text-[9px] uppercase tracking-widest rounded-xl"
          >
            Notifier au salarié
          </button>
        )}
        {canWrite && statut === "NOTIFIE" && (
          <button
            onClick={() => { setError(null); setPanel(panel === "sign" ? null : "sign"); }}
            className="px-4 py-2 bg-emerald-600 text-white font-black text-[9px] uppercase tracking-widest rounded-xl"
          >
            Enregistrer la signature
          </button>
        )}
        {isAdmin && !annule && (
          <button
            onClick={() => { setError(null); setPanel(panel === "annul" ? null : "annul"); }}
            className="px-4 py-2 bg-white border border-rose-200 text-rose-700 font-black text-[9px] uppercase tracking-widest rounded-xl"
          >
            Annuler
          </button>
        )}
      </div>

      {panel === "notif" && (
        <div className="p-4 bg-sky-50 border border-sky-100 rounded-2xl space-y-3">
          <p className="text-[10px] font-black text-sky-800 uppercase tracking-widest">Notification au salarié</p>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <select
              aria-label="Mode de notification"
              value={notifMode}
              onChange={(e) => setNotifMode(e.target.value as AvertissementNotificationMode | "")}
              className="bg-white border border-sky-100 rounded-xl px-3 py-2 text-xs font-bold"
            >
              <option value="">-- Mode de notification --</option>
              {(Object.keys(MODE_LABELS) as AvertissementNotificationMode[]).map((m) => (
                <option key={m} value={m}>{MODE_LABELS[m]}</option>
              ))}
            </select>
            <input
              type="date"
              aria-label="Date de notification"
              max={today}
              min={item.date}
              value={notifDate}
              onChange={(e) => setNotifDate(e.target.value)}
              className="bg-white border border-sky-100 rounded-xl px-3 py-2 text-xs font-bold"
            />
          </div>
          {error && <p role="alert" className="text-xs font-bold text-red-700">{error}</p>}
          <div className="flex gap-2">
            <button onClick={closePanel} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 text-[10px] font-black uppercase rounded-xl">Fermer</button>
            <button onClick={submitNotif} className="px-4 py-2 bg-sky-600 text-white text-[10px] font-black uppercase rounded-xl">Valider la notification</button>
          </div>
        </div>
      )}

      {panel === "sign" && (
        <div className="p-4 bg-emerald-50 border border-emerald-100 rounded-2xl space-y-3">
          <p className="text-[10px] font-black text-emerald-800 uppercase tracking-widest">Signature du salarié</p>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              aria-pressed={signResultat === "SIGNE"}
              onClick={() => setSignResultat("SIGNE")}
              className={`px-4 py-2 rounded-xl border text-[10px] font-black uppercase ${signResultat === "SIGNE" ? "bg-emerald-600 text-white border-emerald-600" : "bg-white text-slate-600 border-slate-200"}`}
            >
              Le salarié a signé
            </button>
            <button
              type="button"
              aria-pressed={signResultat === "REFUS"}
              onClick={() => setSignResultat("REFUS")}
              className={`px-4 py-2 rounded-xl border text-[10px] font-black uppercase ${signResultat === "REFUS" ? "bg-amber-600 text-white border-amber-600" : "bg-white text-slate-600 border-slate-200"}`}
            >
              Refus de signer
            </button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <input
              type="date"
              aria-label="Date de signature"
              max={today}
              min={item.notification?.date}
              value={signDate}
              onChange={(e) => setSignDate(e.target.value)}
              className="bg-white border border-emerald-100 rounded-xl px-3 py-2 text-xs font-bold"
            />
            {signResultat === "REFUS" && (
              <input
                type="text"
                aria-label="Nom du témoin"
                placeholder="Nom du témoin (obligatoire)"
                maxLength={80}
                value={temoin}
                onChange={(e) => setTemoin(e.target.value)}
                className="bg-white border border-emerald-100 rounded-xl px-3 py-2 text-xs font-bold"
              />
            )}
          </div>
          <textarea
            aria-label="Observations du salarié"
            placeholder="Observations du salarié (facultatif)"
            maxLength={500}
            value={observations}
            onChange={(e) => setObservations(e.target.value)}
            className="w-full bg-white border border-emerald-100 rounded-xl px-3 py-2 text-xs font-medium h-16"
          />
          {error && <p role="alert" className="text-xs font-bold text-red-700">{error}</p>}
          <div className="flex gap-2">
            <button onClick={closePanel} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 text-[10px] font-black uppercase rounded-xl">Fermer</button>
            <button onClick={submitSign} className="px-4 py-2 bg-emerald-600 text-white text-[10px] font-black uppercase rounded-xl">Enregistrer</button>
          </div>
        </div>
      )}

      {panel === "annul" && (
        <div className="p-4 bg-rose-50 border border-rose-100 rounded-2xl space-y-3">
          <p className="text-[10px] font-black text-rose-800 uppercase tracking-widest">
            Annulation (le rappel reste consultable et tracé, il n'est jamais supprimé)
          </p>
          <textarea
            aria-label="Motif d'annulation"
            placeholder="Motif de l'annulation (15 caractères minimum)"
            maxLength={500}
            value={motif}
            onChange={(e) => setMotif(e.target.value)}
            className="w-full bg-white border border-rose-100 rounded-xl px-3 py-2 text-xs font-medium h-20"
          />
          {error && <p role="alert" className="text-xs font-bold text-red-700">{error}</p>}
          <div className="flex gap-2">
            <button onClick={closePanel} className="px-4 py-2 bg-white border border-slate-200 text-slate-600 text-[10px] font-black uppercase rounded-xl">Fermer</button>
            <button onClick={submitAnnul} className="px-4 py-2 bg-rose-600 text-white text-[10px] font-black uppercase rounded-xl">Confirmer l'annulation</button>
          </div>
        </div>
      )}

      {showJournal && (
        <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-2">
          <p className="text-[9px] font-black text-slate-400 uppercase tracking-widest">Journal (non modifiable)</p>
          {(item.historique || []).length === 0 ? (
            <p className="text-xs font-medium text-slate-400">
              Aucune entrée : rappel émis avant la mise en place du journal.
            </p>
          ) : (
            <ol className="space-y-2">
              {(item.historique || []).map((h) => (
                <li key={h.id} className="text-xs border-l-2 border-orange-300 pl-3">
                  <p className="font-black text-slate-800">
                    {LOG_LABELS[h.action] || h.action}
                    <span className="font-bold text-slate-400"> — {formatDateTimeFr(h.timestamp)} — {h.userName || "—"}</span>
                  </p>
                  {h.details && <p className="font-medium text-slate-500">{h.details}</p>}
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </div>
  );
}

/* ==========================================================================
   FORMULAIRE D'ÉMISSION
   ========================================================================== */

export function AvertissementForm({
  onSuccess,
  defaultSite,
}: {
  onSuccess: (created?: Avertissement) => void;
  defaultSite?: string;
}) {
  const user = db.getCurrentUser();
  const isAdmin = isAdminUser(user);
  const userSite = user?.site && user.site !== "TOUS" ? (user.site as string) : "";
  const today = getTodayLocalDateString();

  const [workers] = useState<Travailleur[]>(() => db.getTravailleurs());
  // Chef de site : chantier verrouillé. Administrateur : à choisir, sans valeur par défaut inventée.
  const [site, setSite] = useState<string>(isAdmin ? defaultSite || "" : userSite);
  const [workerId, setWorkerId] = useState("");
  const [date, setDate] = useState(today);
  const [lieu, setLieu] = useState("");
  const [manquement, setManquement] = useState("");
  const [manquementAutre, setManquementAutre] = useState("");
  const [niveau, setNiveau] = useState<AvertissementNiveau | "">("");
  const [mapJours, setMapJours] = useState("");
  const [mapDebut, setMapDebut] = useState("");
  const [customSanc, setCustomSanc] = useState("");
  const [description, setDescription] = useState("");
  const [actionDesc, setActionDesc] = useState("");
  const [actionResp, setActionResp] = useState("");
  const [actionDelai, setActionDelai] = useState("");
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const mounted = useRef(true);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  const siteWorkers = workers.filter((w) => w.site === site && w.actif !== false);
  const worker = siteWorkers.find((w) => w.id === workerId);
  const secteurs: string[] = site ? db.getSiteConfig(site as Site).secteurs || [] : [];

  // Antécédents du salarié choisi sur les 12 derniers mois (aperçu avant émission)
  const antecedents = worker
    ? db.getAvertissementAntecedents({
        id: "__nouveau__",
        nom: `${worker.prenom} ${worker.nom}`.trim(),
        travailleurId: worker.id,
        date: date || today,
        createdAt: "9999",
      })
    : [];

  const niveauBtn = (value: AvertissementNiveau, title: string, sub: string, tone: string) => (
    <button
      type="button"
      onClick={() => setNiveau(value)}
      aria-pressed={niveau === value}
      className={`p-4 rounded-2xl border text-left flex flex-col justify-between transition-all ${
        niveau === value ? `${tone} shadow-sm` : "bg-gray-50/50 border-gray-100 text-gray-600 hover:bg-gray-100"
      }`}
    >
      <span className="text-xs font-black">{title}</span>
      <span className="text-[9px] font-semibold text-gray-400 mt-1">{sub}</span>
    </button>
  );

  const handleSave = () => {
    if (saving) return;
    const fail = (t: string) => setFormError(t);
    setFormError(null);

    if (!site) return fail("Site obligatoire.");
    if (!worker) return fail("Salarié obligatoire : choisissez-le dans la liste du site.");
    if (!date) return fail("Date des faits obligatoire.");
    if (date > today) return fail("La date des faits ne peut pas être située dans le futur.");
    if (db.isMonthLocked(date)) return fail("Ce mois est clôturé : impossible d'émettre un rappel à l'ordre avec cette date.");
    if (!manquement) return fail("Nature du manquement obligatoire.");
    const manquementFinal =
      manquement === MANQUEMENT_AUTRE ? `Autre : ${sanitizeInput(manquementAutre).trim()}` : manquement;
    if (manquement === MANQUEMENT_AUTRE && sanitizeInput(manquementAutre).trim().length < 3) {
      return fail("Précisez le manquement constaté (champ obligatoire pour « Autre »).");
    }
    if (!niveau) return fail("Choisissez le niveau de sanction.");

    let sanction = "";
    let jours: number | undefined;
    if (niveau === "VERBAL") sanction = "Rappel à l'ordre verbal";
    else if (niveau === "ECRIT") sanction = "Avertissement écrit";
    else if (niveau === "MISE_A_PIED") {
      jours = parseInt(mapJours, 10);
      if (!jours || jours < 1 || jours > 8) return fail("Indiquez le nombre de jours de mise à pied (de 1 à 8).");
      if (!mapDebut) return fail("Indiquez la date de début de la mise à pied.");
      if (mapDebut < date) return fail("La mise à pied ne peut pas commencer avant la date des faits.");
      sanction = `Mise à pied (${jours} jour${jours > 1 ? "s" : ""})`;
    } else {
      sanction = sanitizeInput(customSanc).trim();
      if (sanction.length < 3) return fail("Précisez la mesure prise (champ obligatoire pour « Autre »).");
    }

    const faits = sanitizeInput(description).trim();
    if ((niveau === "ECRIT" || niveau === "MISE_A_PIED") && faits.length < 15) {
      return fail("La description des faits (15 caractères minimum) est obligatoire pour un avertissement écrit ou une mise à pied.");
    }

    const action = sanitizeInput(actionDesc).trim();
    const resp = sanitizeInput(actionResp).trim();
    if ((niveau === "ECRIT" || niveau === "MISE_A_PIED") && !action) {
      return fail("Une mesure de remédiation est obligatoire pour un avertissement écrit ou une mise à pied.");
    }
    if (action) {
      if (resp.length < 2) return fail("Responsable de la mesure de remédiation obligatoire.");
      if (!actionDelai) return fail("Délai de la mesure de remédiation obligatoire.");
      if (actionDelai < today) return fail("Le délai de la mesure de remédiation ne peut pas être dans le passé.");
    }

    setSaving(true);
    try {
      const id = crypto.randomUUID();
      const payload: Avertissement = {
        id,
        nom: `${worker.prenom} ${worker.nom}`.trim(),
        travailleurId: worker.id,
        site: site as Site,
        manquement: manquementFinal,
        date,
        niveau,
        sanction,
        synced: false,
      };
      if (worker.matricule) payload.matricule = worker.matricule;
      if (worker.poste) payload.poste = worker.poste;
      if (lieu) payload.lieu = lieu;
      if (faits) payload.description = faits;
      if (jours) {
        payload.joursMiseAPied = jours;
        payload.dateDebutMiseAPied = mapDebut;
      }
      if (action) {
        payload.planAction = {
          id: crypto.randomUUID(),
          description: action,
          responsable: resp,
          delai: actionDelai,
          statut: "A FAIRE",
          originId: id,
          originType: "AVERTISSEMENT",
          site: site as Site,
          createdAt: today,
        } as any;
      }
      const created = db.addAvertissement(payload);
      onSuccess(created);
    } catch (e) {
      console.error("Émission du rappel à l'ordre échouée :", e);
      setFormError("L'enregistrement a échoué. Rien n'a été sauvegardé, réessayez.");
      if (mounted.current) setSaving(false);
    }
  };

  const labelCls = "block text-[10px] font-black text-gray-400 uppercase ml-1";
  const fieldCls = "w-full bg-white border border-gray-100 rounded-2xl px-5 py-4 font-bold text-gray-700 shadow-sm";

  return (
    <div className="p-4 space-y-6 bg-white rounded-t-[2.5rem] shadow-2xl">
      <div className="bg-orange-50 border border-orange-100 p-6 rounded-[2rem] flex items-center gap-4">
        <div className="bg-orange-500 p-3 rounded-2xl shadow-lg shrink-0">
          <AlertTriangle className="text-white w-6 h-6" />
        </div>
        <p className="text-[10px] text-orange-900 font-bold leading-tight uppercase tracking-tight">
          Chaque rappel à l'ordre reçoit une référence unique et un journal horodaté non modifiable. Il peut être annulé avec motif, jamais supprimé.
        </p>
      </div>

      <div className="space-y-6">
        <div className="bg-gray-50/50 p-6 rounded-[2rem] border border-gray-100 space-y-5">
          <div className="space-y-1">
            <label htmlFor="rao-site" className={labelCls}>Site d'Exploitation</label>
            {isAdmin ? (
              <select
                id="rao-site"
                className={fieldCls}
                value={site}
                onChange={(e) => {
                  setSite(e.target.value);
                  setWorkerId("");
                  setLieu("");
                }}
              >
                <option value="">-- Choisir le site --</option>
                {SITES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            ) : (
              <div id="rao-site" className="w-full bg-gray-100 rounded-2xl px-5 py-4 font-black text-gray-700">
                {site || "—"}
              </div>
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="rao-salarie" className={labelCls}>Salarié concerné</label>
            <select
              id="rao-salarie"
              className={fieldCls}
              value={workerId}
              onChange={(e) => setWorkerId(e.target.value)}
              disabled={!site}
            >
              <option value="">-- Sélectionner --</option>
              {siteWorkers.map((w) => (
                <option key={w.id} value={w.id}>
                  {w.prenom} {w.nom}{w.matricule ? ` — ${w.matricule}` : ""} ({w.poste})
                </option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label htmlFor="rao-date" className={labelCls}>Date des faits</label>
              <input id="rao-date" type="date" max={today} className={fieldCls} value={date} onChange={(e) => setDate(e.target.value)} />
            </div>
            <div className="space-y-1">
              <label htmlFor="rao-lieu" className={labelCls}>Lieu / secteur (facultatif)</label>
              <select id="rao-lieu" className={fieldCls} value={lieu} onChange={(e) => setLieu(e.target.value)} disabled={!site}>
                <option value="">-- Non précisé --</option>
                {secteurs.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>
        </div>

        {worker && antecedents.length > 0 && (
          <div className="p-6 bg-red-50 border border-red-100 rounded-[2rem] space-y-3">
            <p className="text-[10px] font-black text-red-600 uppercase tracking-[0.2em] flex items-center gap-2">
              <Clock className="w-4 h-4" /> Récidive : {antecedents.length} antécédent{antecedents.length > 1 ? "s" : ""} sur les {FENETRE_RECIDIVE_MOIS} derniers mois
            </p>
            {antecedents.map((h) => (
              <div key={h.id} className="text-[11px] flex justify-between gap-3 border-b border-red-200/50 py-2 text-red-900 font-medium">
                <span>{formatDateFr(h.date)}</span>
                <span className="font-black uppercase text-right">{h.manquement} ({h.sanction})</span>
              </div>
            ))}
          </div>
        )}

        <div className="space-y-5">
          <div className="space-y-1">
            <label htmlFor="rao-manquement" className={labelCls}>Nature du Manquement constaté</label>
            <select id="rao-manquement" className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 font-bold" value={manquement} onChange={(e) => setManquement(e.target.value)}>
              <option value="">-- Choisir le manquement --</option>
              {MANQUEMENTS.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
              <option value={MANQUEMENT_AUTRE}>Autre (écrire manuellement)</option>
            </select>
            {manquement === MANQUEMENT_AUTRE && (
              <input
                type="text"
                maxLength={120}
                className="w-full mt-2 bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 font-bold"
                placeholder="Décrivez le manquement constaté..."
                value={manquementAutre}
                onChange={(e) => setManquementAutre(e.target.value)}
              />
            )}
          </div>

          <div className="space-y-1">
            <label htmlFor="rao-faits" className={labelCls}>
              Description des faits {niveau === "ECRIT" || niveau === "MISE_A_PIED" ? "(obligatoire)" : "(facultatif)"}
            </label>
            <textarea
              id="rao-faits"
              maxLength={1000}
              placeholder="Que s'est-il passé, où, dans quelles circonstances..."
              className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 h-28 text-sm font-medium"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>

          <div className="space-y-2">
            <label className={labelCls}>Structure & Niveau de Sanction</label>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
              {niveauBtn("VERBAL", "1. VERBAL", "Rappel oral immédiat", "bg-amber-50 border-amber-500 text-amber-900")}
              {niveauBtn("ECRIT", "2. ÉCRIT", "Lettre d'avertissement", "bg-amber-50 border-amber-600 text-amber-950")}
              {niveauBtn("MISE_A_PIED", "3. MISE À PIED", "Suspension temporaire", "bg-rose-50 border-rose-500 text-rose-950")}
              {niveauBtn("AUTRE", "4. AUTRE", "Mesure alternative", "bg-slate-100 border-slate-500 text-slate-950")}
            </div>
          </div>

          {niveau === "MISE_A_PIED" && (
            <div className="p-5 bg-rose-500/5 border border-rose-100 rounded-[2rem] space-y-3">
              <p className="text-[10px] font-black text-rose-700 uppercase">Mise à pied disciplinaire</p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="rao-jours" className="block text-[10px] font-black text-rose-700 uppercase">Nombre de jours</label>
                  <select id="rao-jours" className={fieldCls} value={mapJours} onChange={(e) => setMapJours(e.target.value)}>
                    <option value="">-- Choisir --</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((n) => (
                      <option key={n} value={n}>{n} jour{n > 1 ? "s" : ""}</option>
                    ))}
                  </select>
                </div>
                <div className="space-y-1">
                  <label htmlFor="rao-debut" className="block text-[10px] font-black text-rose-700 uppercase">À compter du</label>
                  <input id="rao-debut" type="date" min={date} className={fieldCls} value={mapDebut} onChange={(e) => setMapDebut(e.target.value)} />
                </div>
              </div>
            </div>
          )}

          {niveau === "AUTRE" && (
            <div className="space-y-1">
              <label htmlFor="rao-autre" className={labelCls}>Spécifier la sanction alternative / Mesure prise</label>
              <input
                id="rao-autre"
                type="text"
                maxLength={120}
                placeholder="Ex: Blâme, formation renforcée..."
                className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 font-bold text-slate-800"
                value={customSanc}
                onChange={(e) => setCustomSanc(e.target.value)}
              />
            </div>
          )}
        </div>

        <div className="bg-gray-900 p-6 rounded-[2.5rem] space-y-4 shadow-xl">
          <p className="text-[10px] font-black text-[#E82127] uppercase tracking-[0.2em] flex items-center gap-2">
            <Shield className="w-3.5 h-3.5" /> Mesure de remédiation (Action){niveau === "ECRIT" || niveau === "MISE_A_PIED" ? " — obligatoire" : ""}
          </p>
          <textarea
            aria-label="Action de remédiation"
            maxLength={500}
            placeholder="Action de sensibilisation spécifique ou formation..."
            className="w-full bg-white/5 border border-white/10 rounded-2xl px-5 py-4 h-24 text-sm font-medium text-white placeholder:text-gray-600"
            value={actionDesc}
            onChange={(e) => setActionDesc(e.target.value)}
          />
          {actionDesc.trim() && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                aria-label="Responsable de la remédiation"
                maxLength={80}
                placeholder="Responsable (nom et prénom)"
                className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-sm font-medium text-white placeholder:text-gray-600"
                value={actionResp}
                onChange={(e) => setActionResp(e.target.value)}
              />
              <input
                aria-label="Délai de la remédiation"
                type="date"
                min={today}
                className="bg-white/5 border border-white/10 rounded-2xl px-5 py-3 text-sm font-medium text-white"
                value={actionDelai}
                onChange={(e) => setActionDelai(e.target.value)}
              />
            </div>
          )}
        </div>

        <p className="text-[10px] font-bold text-gray-400 uppercase ml-1">
          Émis par : {user?.name || "—"}
        </p>

        {formError && (
          <div role="alert" className="p-3 bg-red-50 border border-red-200 text-red-700 text-xs font-bold rounded-2xl text-center">
            {formError}
          </div>
        )}

        <button
          onClick={handleSave}
          disabled={saving}
          className="w-full py-6 bg-orange-600 text-white font-black rounded-3xl shadow-xl shadow-orange-600/30 active:scale-95 transition-all mt-4 uppercase tracking-widest text-xs disabled:opacity-50"
        >
          {saving ? "Enregistrement..." : "CONFIRMER LA SANCTION DISCIPLINAIRE"}
        </button>
      </div>
    </div>
  );
}
