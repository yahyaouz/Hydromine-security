import {
  BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell
} from "recharts";
import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  AlertTriangle, CheckCircle, ChevronDown, Plus, FileText, Search, Trash2, FileDown,
  ClipboardCheck, ShieldCheck, Edit, Calendar, ShieldAlert, RotateCcw, Bell, Sliders,
  CheckCheck
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import {
  Site, AuditSection, Travailleur, Audit, UserProfile, SiteConfig, ChecklistItemConfig,
  AuditPointage, PlannedDay, AuditStatut, AuditEditLog
} from "../types";
import { db } from "../lib/db";
import { sanitizeInput } from "../lib/security";
import { PDFDownloadLink } from "./PDFDownloadLink";
import { generateAuditPDF } from "../lib/pdf";
import { Pagination } from "./CommonUI";
import { isSuperUser, canWriteData, canValidate as canValidateRole, lockedSiteOf } from "../lib/permissions";
import { getCurrentLocalDateTimeString, getTodayLocalDateString } from "../lib/dateUtils";
import { splitChantiers, getCellStatus, computeAuditStats, isCriticalItem, AUDIT_POINTAGE_POINTS } from "../lib/auditUtils";

// Recherche insensible à la casse et aux accents
const normText = (v: string) => (v || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
const fileDate = (d?: string) => (d || "").slice(0, 10);

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
export function AuditModule({
  user,
  setUser,
}: {
  user: UserProfile;
  setUser?: (u: UserProfile) => void;
}) {
  const [showForm, setShowForm] = useState(false);
  const [selectedAudit, setSelectedAudit] = useState<Audit | null>(null);
  const [auditToEdit, setAuditToEdit] = useState<Audit | null>(null);
  const [audits, setAudits] = useState(db.getAudits());

  // Verrou de site : un utilisateur rattaché à un site ne voit et ne crée que les visites de son site (l'admin voit tout)
  const lockedSite: string = lockedSiteOf(user);
  // Suppression directe, restauration et planning : Superadmin ; la Direction consulte et valide ; les autres demandent la suppression
  const isSuper = isSuperUser(user);
  const canWrite = canWriteData(user);

  const [filterSiteState, setFilterSite] = useState<string>("TOUS");
  const filterSite = lockedSite || filterSiteState;
  const [filterPortee, setFilterPortee] = useState<string>("TOUS");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [subTab, setSubTab] = useState<"active" | "trash">("active");
  const [confirmDeleteAudit, setConfirmDeleteAudit] = useState<Audit | null>(
    null,
  );
  const [confirmRestoreAudit, setConfirmRestoreAudit] = useState<Audit | null>(
    null,
  );
  const [notification, setNotification] = useState<{
    show: boolean;
    message: string;
    description?: string;
    type: "success" | "info" | "error";
  }>({ show: false, message: "", type: "success" });

  const [plannedDays, setPlannedDays] = useState<PlannedDay[]>(db.getPlannedDays());
  const [showCalendar, setShowCalendar] = useState<boolean>(false);
  const [isEditingSchedule, setIsEditingSchedule] = useState<boolean>(false);
  const [tempPlannedDays, setTempPlannedDays] = useState<PlannedDay[] | null>(null);

  // Indicateur interne : sites sans audit croisé depuis plus de 90 jours
  const rotationDelays = useMemo(() => {
    const active = audits.filter(a => !a.deleted);
    const now = new Date().getTime();
    const delays: { site: Site; message: string; daysAgo?: number }[] = [];

    SITES.forEach(s => {
      // Recherche des audits croisés réels pour ce site (créateur extérieur ou direction centrale)
      const crossAudits = active
        .filter(a => a.site === s && a.createurSite !== undefined && (a.createurSite === 'TOUS' || a.createurSite !== s))
        .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

      if (crossAudits.length === 0) {
        delays.push({ site: s, message: "aucun audit croisé enregistré" });
      } else {
        const lastDate = new Date(crossAudits[0].date).getTime();
        if (!isNaN(lastDate)) {
          const diffDays = Math.floor((now - lastDate) / (1000 * 60 * 60 * 24));
          if (diffDays > 90) {
            delays.push({ site: s, message: `dernier audit croisé il y a ${diffDays} jours`, daysAgo: diffDays });
          }
        }
      }
    });

    return delays;
  }, [audits]);

  const refresh = () => {
    setAudits(db.getAudits());
    setPlannedDays(db.getPlannedDays());
  };

  useEffect(() => {
    const off = db.onChange(refresh);
    return () => { off(); };
  }, []);

  // Set timeout to close notification
  useEffect(() => {
    if (notification.show) {
      const t = setTimeout(() => {
        setNotification((prev) => ({ ...prev, show: false }));
      }, 7000);
      return () => clearTimeout(t);
    }
  }, [notification.show]);

  // Le créateur du rapport peut le valider ; la validation est aussi ouverte aux rôles de responsabilité
  const canValidate = (a: Audit) =>
    canValidateRole(user) ||
    (!!a.createurUid && a.createurUid === user?.id) ||
    (canWrite && !!lockedSite && a.site === lockedSite);

  const handleValiderAudit = async (a: Audit) => {
    const currentUser = db.getCurrentUser() || user;
    const uid = currentUser?.id || user?.id || "";
    const nom = currentUser?.name || user?.name || "";
    if (!uid || !nom) {
      setNotification({ show: true, message: "Validation impossible", description: "Utilisateur non identifié.", type: "error" });
      return;
    }
    try {
      await db.runValidation(() => db.updateAudit(a.id, {
        valideParUid: uid,
        valideParNom: nom,
        dateValidation: getTodayLocalDateString(),
      }));
      setAudits(db.getAudits());
      setNotification({
        show: true,
        message: "Audit validé et clôturé",
        description: `L'audit du chantier "${a.chantier || '—'}" a été validé par ${nom}.`,
        type: "success"
      });
    } catch (err) {
      console.error("Erreur validation audit:", err);
      setNotification({
        show: true,
        message: "Erreur lors de la validation",
        description: "Impossible d'enregistrer la validation de l'audit.",
        type: "error"
      });
    }
  };

  const executeDeleteAudit = async (a: Audit) => {
    const userName = user.name;

    if (isSuper) {
      try {
        await db.deleteAudit(a.id, userName);
        setNotification({
          show: true,
          message: "Rapport supprimé avec succès",
          description: `Le rapport du chantier "${a.chantier || "—"}" a été déplacé vers le Journal des suppressions.`,
          type: "success",
        });
      } catch (error) {
        console.error("Suppression d'audit :", error);
        setNotification({
          show: true,
          message: "Suppression enregistrée localement",
          description: `Le rapport du chantier "${a.chantier || "—"}" a été déplacé vers le Journal des suppressions sur cet appareil.`,
          type: "info",
        });
      } finally {
        refresh();
        setConfirmDeleteAudit(null);
      }
    } else {
      try {
        await db.updateAudit(a.id, {
          deleteRequested: true,
          deleteRequestedBy: userName,
          deleteRequestedAt: new Date().toISOString(),
        });
        setNotification({
          show: true,
          message: "Demande de suppression enregistrée",
          description: `Votre demande pour le chantier "${a.chantier || "—"}" a été transmise à l'Administrateur HSE pour validation.`,
          type: "success",
        });
      } catch (error) {
        console.error(error);
        setNotification({
          show: true,
          message: "Demande enregistrée localement",
          description: `La demande de suppression pour le chantier "${a.chantier || "—"}" est enregistrée sur cet appareil.`,
          type: "info",
        });
      } finally {
        refresh();
        setConfirmDeleteAudit(null);
      }
    }
  };

  const executeRestoreAudit = async (a: Audit) => {
    try {
      await db.restoreAudit(a.id);
      setNotification({
        show: true,
        message: "Rapport d'audit restauré avec succès",
        description: `Le rapport du chantier "${a.chantier || "—"}" a été réintégré dans la liste des visites de terrain actives.`,
        type: "success",
      });
    } catch (error) {
      console.error("Restauration d'audit :", error);
      setNotification({
        show: true,
        message: "Restauré localement",
        description: `Le rapport de visite "${a.chantier || "—"}" a été réintégré sur cet appareil.`,
        type: "info",
      });
    } finally {
      refresh();
      setConfirmRestoreAudit(null);
    }
  };

  // Un utilisateur rattaché à un site ne voit que son site
  const visibleAudits = lockedSite ? audits.filter((a) => a.site === lockedSite) : audits;
  const activeAudits = visibleAudits.filter((a) => !a.deleted);
  const deletedAudits = visibleAudits.filter((a) => a.deleted);

  const auditsToFilter = subTab === "active" ? activeAudits : deletedAudits;

  const filteredAudits = auditsToFilter
    .filter((a) => filterSite === "TOUS" || a.site === filterSite)
    .filter((a) => {
      if (filterPortee === "TOUS") return true;
      const p = a.portee || "SECURITE";
      return p === filterPortee;
    })
    .filter((a) => {
      const query = normText(searchQuery).trim();
      if (!query) return true;
      return [a.auditeur, a.secteur, a.chantier, a.objetVisite, a.typeTravaux, a.personnesRencontrees, a.poste]
        .some((v) => normText(v || "").includes(query));
    });

  const sortedAudits = [...filteredAudits].sort((a, b) =>
    subTab === "trash"
      ? (b.deletedAt || "").localeCompare(a.deletedAt || "")
      : (b.date || "").localeCompare(a.date || ""),
  );

  return (
    <div className="p-6 space-y-8 bg-slate-50 min-h-screen pb-24">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-black text-slate-900 tracking-tighter uppercase">
            Visites de terrain
          </h2>
          <div className="flex flex-wrap items-center gap-2 mt-1">
            <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider">
              Rapports des inspections de chantier et sécurité fond
            </p>
          </div>
        </div>
        {canWrite && <button
          onClick={() => setShowForm(true)}
          className="w-14 h-14 bg-hydro text-white rounded-3xl flex items-center justify-center shadow-xl hover:scale-105 active:scale-95 transition-all cursor-pointer"
        >
          <Plus className="w-8 h-8 font-black" />
        </button>}
      </div>

      <AnimatePresence>
        {notification.show && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`p-5 rounded-[2rem] border flex items-start gap-4 shadow-xl ${
              notification.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-950"
                : notification.type === "error"
                  ? "bg-rose-50 border-rose-200 text-rose-950"
                  : "bg-amber-50 border-amber-200 text-amber-950"
            }`}
          >
            <div className="p-2.5 bg-white rounded-2xl shadow-sm shrink-0 mt-0.5">
              {notification.type === "success" ? (
                <CheckCircle className="w-5 h-5 text-emerald-600" />
              ) : notification.type === "error" ? (
                <AlertTriangle className="w-5 h-5 text-rose-600" />
              ) : (
                <Bell className="w-5 h-5 text-amber-600" />
              )}
            </div>
            <div className="flex-1 space-y-1 text-left">
              <h4 className="text-xs font-black uppercase tracking-tight">
                {notification.message}
              </h4>
              {notification.description && (
                <p className="text-[11px] opacity-90 font-medium leading-relaxed leading-tight text-slate-600">
                  {notification.description}
                </p>
              )}
              {subTab !== "trash" && notification.type === "success" && (
                <button
                  onClick={() => setSubTab("trash")}
                  className="text-[10px] text-emerald-700 font-extrabold underline cursor-pointer hover:text-emerald-800 uppercase block mt-1"
                >
                  Ouvrir le Journal des suppressions →
                </button>
              )}
            </div>
            <button
              onClick={() =>
                setNotification({ show: false, message: "", type: "success" })
              }
              className="text-xs font-black opacity-50 hover:opacity-100 p-1 cursor-pointer"
            >
              ✕
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="grid grid-cols-2 gap-4">
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-center gap-2 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            Visites Réalisées
          </span>
          <span className="text-3xl font-black text-slate-900 tracking-tighter font-tech">
            {activeAudits.length}
          </span>
        </div>
        <div className="bg-white p-6 rounded-[2.5rem] border border-slate-100 flex flex-col items-center justify-center text-center gap-2 shadow-sm">
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
            Taux de Conformité
          </span>
          <span className="text-3xl font-black text-emerald-600 tracking-tighter font-tech">
            {activeAudits.length > 0
              ? Math.round(
                  activeAudits.reduce((acc, curr) => acc + curr.score, 0) /
                    activeAudits.length,
                )
              : 0}
            %
          </span>
        </div>
      </div>



      <div className="flex bg-white p-1.5 rounded-[2rem] border border-slate-100 shadow-sm gap-1.5 matches-tab flex-wrap md:flex-nowrap">
        <button
          onClick={() => setSubTab("active")}
          className={`flex-1 py-3 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer ${
            subTab === "active"
              ? "bg-slate-900 text-white shadow-md"
              : "text-slate-400 hover:text-slate-800 hover:bg-slate-100"
          }`}
        >
          <ShieldCheck className="w-4 h-4 text-emerald-500" />
          <span>Rapports Actifs ({activeAudits.length})</span>
        </button>
        <button
          onClick={() => setSubTab("trash")}
          className={`flex-1 py-3 px-4 rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2 transition-all cursor-pointer ${
            subTab === "trash"
              ? "bg-rose-600 text-white shadow-md"
              : "text-slate-400 hover:text-slate-800 hover:bg-slate-100"
          }`}
        >
          <Trash2 className="w-4 h-4" />
          <span>Journal des suppressions ({deletedAudits.length})</span>
        </button>
      </div>

      {subTab === "trash" && (
        <div className="p-5 bg-rose-50/70 border border-rose-100 rounded-[2rem] text-rose-950 flex flex-col sm:flex-row gap-4 items-start sm:items-center">
          <div className="p-3 bg-white rounded-2xl shadow-xs text-rose-600 shrink-0 self-start">
            <RotateCcw
              className="w-6 h-6 shrink-0 animate-spin text-rose-600"
              style={{ animationDuration: "4s" }}
            />
          </div>
          <div className="space-y-1 text-left">
            <h4 className="text-[11px] font-black uppercase tracking-widest text-rose-800 flex items-center gap-2">
              <span>🗑️ Journal des Suppressions ({deletedAudits.length})</span>
            </h4>
            <p className="text-[10px] text-rose-700/90 font-medium leading-relaxed uppercase tracking-wide">
              Les rapports d'inspections de terrain et sécurité fond supprimés
              ou archivés sont historisés dans cet espace sécurisé.
            </p>
            <p className="text-[11px] text-slate-600 font-medium leading-relaxed">
              {isSuper ? (
                <span>
                  En tant que Superadmin, vous disposez de
                  l'accès exclusif pour{" "}
                  <strong>Restaurer le rapport d'audit</strong> en un clic pour
                  le remettre en service actif.
                </span>
              ) : (
                <span>
                  Cet historique contient les rapports archivés. Seul
                  le Superadmin est habilité à restaurer un rapport
                  supprimé.
                </span>
              )}
            </p>
          </div>
        </div>
      )}

      {/* Planning hebdomadaire (saisi par l'utilisateur, vide par défaut) */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        <div className="flex items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setShowCalendar(!showCalendar)}
            className="flex items-center gap-2 text-[10px] font-black text-slate-700 uppercase tracking-widest cursor-pointer"
          >
            <Calendar className="w-4 h-4 text-hydro" />
            Planning de la semaine
            <ChevronDown className={`w-4 h-4 transition-transform ${showCalendar ? "rotate-180" : ""}`} />
          </button>
          {showCalendar && isSuper && (
            <button
              type="button"
              onClick={() => {
                setTempPlannedDays(plannedDays.map((d) => ({ ...d })));
                setIsEditingSchedule(true);
              }}
              className="px-3 py-1.5 bg-slate-900 text-white rounded-xl text-[9px] font-black uppercase tracking-wider cursor-pointer hover:bg-slate-800 transition"
            >
              Éditer le planning
            </button>
          )}
        </div>
        {showCalendar && (
          <div className="grid grid-cols-1 md:grid-cols-7 gap-2">
            {plannedDays.map((d) => {
              const planned = d.site !== "PAS_DE_VISITE" || !!d.note;
              const zone = d.secteur || d.customZone || "";
              return (
                <div key={d.id} className="p-3 bg-slate-50 border border-slate-100 rounded-2xl space-y-1">
                  <p className="text-[9px] font-black text-slate-800 uppercase tracking-wider">{d.dayName}</p>
                  {planned ? (
                    <>
                      <p className="text-[10px] font-bold text-hydro uppercase">
                        {d.site === "PAS_DE_VISITE" ? "Pas de visite" : d.site === "PARC_EXCELLENCE" ? "Parc Excellence" : d.site}
                      </p>
                      {zone && <p className="text-[9px] font-semibold text-slate-600 uppercase">{zone}</p>}
                      {d.note && <p className="text-[9px] text-slate-500 font-medium">{d.note}</p>}
                    </>
                  ) : (
                    <p className="text-[9px] font-bold text-slate-300 uppercase">Non planifié</p>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-3xl border border-slate-100 shadow-sm space-y-3">
        {!lockedSite && (
        <div className="flex flex-wrap gap-1.5">
          <button
            onClick={() => setFilterSite("TOUS")}
            className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
              filterSite === "TOUS"
                ? "bg-slate-900 text-white"
                : "bg-gray-100 text-gray-500 hover:bg-gray-200"
            }`}
          >
            TOUS SITES
          </button>
          {SITES.map((s) => (
            <button
              key={s}
              onClick={() => setFilterSite(s)}
              className={`px-3 py-1.5 rounded-xl text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                filterSite === s
                  ? "bg-hydro text-white"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {s}
            </button>
          ))}
        </div>
        )}

        {/* Filtre par Portée d audit */}
        <div className={`flex flex-wrap items-center gap-1.5 ${lockedSite ? "" : "pt-2 border-t border-slate-100"}`}>
          <span className="text-[8px] font-black text-slate-400 uppercase tracking-widest mr-1">Portée :</span>
          {[
            { id: "TOUS", label: "TOUTES PORTÉES", color: "bg-slate-900" },
            { id: "SECURITE", label: "SÉCURITÉ SST", color: "bg-emerald-600" },
            { id: "QUALITE", label: "QUALITÉ (ISO 9001)", color: "bg-purple-600" },
            { id: "ENVIRONNEMENT", label: "ENVIRONNEMENT (ISO 14001)", color: "bg-teal-600" },
            { id: "MULTIPLE", label: "MULTIDISCIPLINAIRE", color: "bg-amber-600" }
          ].map((p) => (
            <button
              key={p.id}
              onClick={() => setFilterPortee(p.id)}
              className={`px-2.5 py-1 rounded-xl text-[8px] font-black uppercase tracking-wider transition-all cursor-pointer ${
                filterPortee === p.id
                  ? p.color + " text-white shadow-xs"
                  : "bg-gray-100 text-gray-500 hover:bg-gray-200"
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 text-gray-400 absolute left-4 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher par Animateur, Secteur, Chantier, Travaux, Équipe..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-11 pr-5 py-3 text-xs bg-gray-50 border border-gray-100 rounded-2xl focus:outline-none focus:ring-2 focus:ring-hydro/30 transition-all text-slate-800"
          />
        </div>
      </div>

      <div className="space-y-4">
        {/* Indicateur interne : rotation d'audit croisé (90 jours) */}
        {rotationDelays.length > 0 && subTab === "active" && !lockedSite && (
          <div className="p-5 bg-amber-500/10 border border-amber-500/30 rounded-[2.5rem] flex items-start gap-4 shadow-sm">
            <div className="p-2.5 bg-amber-500 text-white rounded-2xl shadow-sm shrink-0 mt-0.5">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div className="flex-1 space-y-1">
              <h4 className="text-xs font-black text-amber-950 uppercase tracking-wider flex items-center gap-2">
                Rotation d'audit croisé en retard (plus de 90 jours)
              </h4>
              <p className="text-[11px] font-semibold text-amber-900 leading-relaxed">
                {rotationDelays.map((r, idx) => (
                  <span key={r.site}>
                    <strong className="font-black text-amber-950">{r.site}</strong> ({r.message})
                    {idx < rotationDelays.length - 1 ? ", " : ""}
                  </span>
                ))}
              </p>
            </div>
          </div>
        )}

        {filteredAudits.length === 0 ? (
          <div className="text-center py-20 bg-white rounded-[2.5rem] border border-gray-100 border-dashed">
            {subTab === "trash" ? (
              <>
                <Trash2 className="w-12 h-12 text-rose-200 mx-auto mb-4" />
                <p className="text-[10px] font-black text-rose-300 uppercase tracking-widest">
                  La corbeille HSE est vide
                </p>
              </>
            ) : (
              <>
                <ShieldCheck className="w-12 h-12 text-gray-200 mx-auto mb-4" />
                <p className="text-[10px] font-black text-gray-300 uppercase tracking-widest">
                  Aucun rapport d'audit correspondant
                </p>
              </>
            )}
          </div>
        ) : (
          <React.Fragment key={`${subTab}|${filterSite}|${filterPortee}|${searchQuery}`}>
          <Pagination
            items={sortedAudits}
            itemsPerPage={5}
            renderItem={(a: Audit) => (
              <motion.div
                key={a.id}
                layout
                className={`p-6 bg-white border ${subTab === "trash" ? "border-rose-200 bg-rose-50/5" : a.deleteRequested ? "border-amber-300 bg-amber-50/10" : "border-gray-100"} rounded-[2.5rem] shadow-sm relative overflow-hidden group hover:border-slate-200 transition-all`}
              >
                {subTab === "trash" && (
                  <div className="mb-6 bg-rose-50 border border-rose-100 text-rose-800 rounded-3xl px-5 py-3 text-[10px] font-bold flex flex-col gap-1">
                    <div className="flex items-center gap-1.5">
                      <Trash2 className="w-4 h-4 text-rose-600 shrink-0" />
                      <span className="uppercase font-black text-rose-800">
                        RAPPORT D'AUDIT SUPPRIMÉ (Archivé)
                      </span>
                    </div>
                    <div className="text-[9px] text-rose-600 font-semibold uppercase tracking-wider">
                      Supprimé par :{" "}
                      <strong className="font-extrabold">
                        {a.deletedBy || "—"}
                      </strong>{" "}
                      • Le{" "}
                      {a.deletedAt
                        ? new Date(a.deletedAt).toLocaleDateString("fr-FR") +
                          " à " +
                          new Date(a.deletedAt).toLocaleTimeString("fr-FR", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })
                        : "Date Inconnue"}
                    </div>
                  </div>
                )}

                {!a.deleted && a.deleteRequested && (
                  <div className="mb-4 bg-amber-100 border border-amber-200 text-amber-800 rounded-2xl px-4 py-2.5 text-[10px] font-bold flex items-center gap-1.5 animate-pulse">
                    <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
                    <span>
                      DEMANDE DE SUPPRESSION EN ATTENTE (Par:{" "}
                      {a.deleteRequestedBy || "Animateur"})
                    </span>
                  </div>
                )}

                <div className="flex justify-between items-start mb-6">
                  <div className="space-y-1">
                    <span className="text-[8px] font-black bg-hydro/10 text-hydro px-3 py-1 rounded-full uppercase tracking-widest">
                      {a.site}
                    </span>
                    {a.secteur && (
                      <span className="text-[8px] font-black bg-slate-100 text-slate-700 px-3 py-1 rounded-full uppercase tracking-widest ml-1">
                        {a.secteur}
                      </span>
                    )}
                    <span className={`text-[8px] font-black px-2.5 py-1 rounded-full uppercase tracking-widest ml-1 ${
                      (a.portee || "SECURITE") === "QUALITE"
                        ? "bg-purple-100 text-purple-700 border border-purple-200"
                        : (a.portee || "SECURITE") === "ENVIRONNEMENT"
                          ? "bg-teal-100 text-teal-700 border border-teal-200"
                          : (a.portee || "SECURITE") === "MULTIPLE"
                            ? "bg-amber-100 text-amber-800 border border-amber-200"
                            : "bg-emerald-100 text-emerald-800 border border-emerald-200"
                    }`}>
                      {(a.portee || "SECURITE") === "QUALITE"
                        ? "Qualité"
                        : (a.portee || "SECURITE") === "ENVIRONNEMENT"
                          ? "Environnement"
                          : (a.portee || "SECURITE") === "MULTIPLE"
                            ? "Multi-domaines"
                            : "SST / Sécurité"}
                    </span>
                    {a.valideParNom && (
                      <span className="text-[8px] font-black bg-emerald-100 text-emerald-800 border border-emerald-300 px-2.5 py-1 rounded-full uppercase tracking-widest ml-1 inline-flex items-center gap-1">
                        <CheckCheck className="w-3 h-3 text-emerald-700" />
                        Validé par {a.valideParNom}
                      </span>
                    )}
                    <h4 className="text-sm font-black text-gray-900 pt-3 tracking-tight">
                      Visite — Chantier {a.chantier || "—"}
                    </h4>
                    <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tight">
                      Par: {a.auditeur} •{" "}
                      {new Date(a.date).toLocaleDateString("fr-FR")}
                    </p>
                  </div>
                  <div
                    className={`w-14 h-14 rounded-2xl flex flex-col items-center justify-center font-black text-xs shadow-inner ${a.score >= 80 ? "text-emerald-500 bg-emerald-50 border border-emerald-100" : a.score >= 50 ? "text-orange-500 bg-orange-50 border border-orange-100" : "text-red-500 bg-red-50 border border-red-100"}`}
                  >
                    <span className="text-[7px] font-black text-gray-400 uppercase">
                      SCORE
                    </span>
                    <span className="text-xs font-black">{a.score}%</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex gap-2 text-[10px] font-bold text-gray-500 bg-slate-50 p-3 rounded-2xl">
                    <div className="flex-1">
                      <span className="block text-[8px] text-gray-400 font-black uppercase">
                        TYPE TRAVAUX
                      </span>
                      <span className="text-slate-800 line-clamp-1">
                        {a.typeTravaux || "—"}
                      </span>
                    </div>
                    <div className="w-[1px] bg-gray-200" />
                    <div className="flex-1 pl-2">
                      <span className="block text-[8px] text-gray-400 font-black uppercase">
                        PERSONNES
                      </span>
                      <span className="text-slate-800 line-clamp-1">
                        {a.personnesRencontrees || "—"}
                      </span>
                    </div>
                  </div>

                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-[0.2em]">
                    Aperçu des écarts
                  </p>
                  {(() => {
                    const chs = splitChantiers(a.chantier, true);
                    const ecarts = a.sections
                      .flatMap((sec) => sec.items)
                      .filter((it) => chs.some((ch) => getCellStatus(it, ch).statut === "ECART"));
                    if (ecarts.length === 0) {
                      return (
                        <div className="flex items-center gap-2 text-[10px] font-bold p-2 bg-emerald-50 text-emerald-700 rounded-xl">
                          <CheckCircle className="w-3.5 h-3.5 shrink-0" /> Aucun écart relevé
                        </div>
                      );
                    }
                    return (
                      <div className="grid grid-cols-1 gap-1">
                        {ecarts.slice(0, 3).map((p, idx) => (
                          <div
                            key={idx}
                            className="flex items-center justify-between text-[10px] font-medium p-2 bg-gray-50 rounded-xl"
                          >
                            <span className="text-gray-700 truncate max-w-[80%]">{p.label}</span>
                            <AlertTriangle className="w-3.5 h-3.5 text-red-500 shrink-0" />
                          </div>
                        ))}
                        {ecarts.length > 3 && (
                          <p className="text-[9px] font-bold text-gray-400 uppercase pl-1">
                            + {ecarts.length - 3} autre{ecarts.length - 3 > 1 ? "s" : ""} écart{ecarts.length - 3 > 1 ? "s" : ""}
                          </p>
                        )}
                      </div>
                    );
                  })()}

                  {subTab === "trash" ? (
                    <div className="pt-2 font-sans flex flex-col gap-2">
                      <button
                        onClick={() => setSelectedAudit(a)}
                        className="py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-xs"
                      >
                        <FileText className="w-4 h-4" /> Visualiser les détails
                      </button>
                      {isSuper ? (
                        <button
                          onClick={() => setConfirmRestoreAudit(a)}
                          className="w-full py-3.5 bg-emerald-50 hover:bg-emerald-100 border border-emerald-100 text-emerald-700 rounded-2xl text-[9.5px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-sm"
                        >
                          <RotateCcw className="w-4 h-4 text-emerald-600" />{" "}
                          Restaurer le rapport d'audit
                        </button>
                      ) : (
                        <div className="w-full py-3 bg-slate-50 border border-slate-100 text-slate-400 rounded-2xl text-[8.5px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-not-allowed">
                          <ShieldAlert className="w-3.5 h-3.5 text-slate-400" />{" "}
                          Restauration réservée à l'Admin
                        </div>
                      )}
                    </div>
                  ) : (
                    <>
                      {/* Action Buttons */}
                      <div className="grid grid-cols-2 gap-2 pt-2 border-b border-gray-100 pb-3">
                        <button
                          onClick={() => setSelectedAudit(a)}
                          className="py-3 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95 shadow-xs"
                        >
                          <FileText className="w-4 h-4" /> Rapport Interactif
                        </button>
                        <PDFDownloadLink
                          generateFn={() => generateAuditPDF(a, true)}
                          filename={`VT_${a.site}_${(a.secteur || 'secteur').trim().replace(/[^a-zA-Z0-9]/g, '_')}_${(a.chantier || 'chantier').replace(/[^a-zA-Z0-9]/g, '_')}_${fileDate(a.date)}.pdf`}
                          className="py-3 bg-gray-100 hover:bg-gray-200 text-gray-900 rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-2 cursor-pointer transition-all active:scale-95"
                        >
                          <FileDown className="w-4 h-4" /> Télécharger PDF
                        </PDFDownloadLink>
                      </div>

                      {/* Modification / Deletion buttons row */}
                      {canWrite && <div className="grid grid-cols-2 gap-2 pt-1 font-sans">
                        <button
                          onClick={() => {
                            setAuditToEdit(a);
                            setShowForm(true);
                          }}
                          className="py-2.5 bg-amber-50 hover:bg-amber-100 border border-amber-100 text-amber-700 rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95"
                        >
                          <Edit className="w-3.5 h-3.5" /> Modifier la Visite
                        </button>
                        <button
                          onClick={() => setConfirmDeleteAudit(a)}
                          className={`py-2.5 ${
                            a.deleteRequested
                              ? "bg-amber-100 border border-amber-300 text-amber-800 cursor-not-allowed animate-pulse"
                              : "bg-red-50 hover:bg-red-100 border border-red-100 text-red-700 cursor-pointer active:scale-95"
                          } rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 transition-all`}
                          disabled={!!a.deleteRequested}
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          {a.deleteRequested ? "En attente" : "Supprimer"}
                        </button>
                      </div>}

                      {/* Validation et clôture du rapport */}
                      {!a.valideParUid && canValidate(a) ? (
                        <div className="pt-1 font-sans">
                          <button
                            onClick={() => handleValiderAudit(a)}
                            className="w-full py-2.5 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white rounded-2xl text-[9px] font-black uppercase tracking-widest flex items-center justify-center gap-1.5 cursor-pointer transition-all active:scale-95 shadow-xs"
                          >
                            <CheckCheck className="w-3.5 h-3.5" /> Valider et clôturer le rapport
                          </button>
                        </div>
                      ) : a.valideParNom ? (
                        <div className="pt-1 font-sans flex items-center justify-center gap-1.5 py-2 px-3 bg-emerald-50 border border-emerald-200 rounded-2xl text-[9px] font-black uppercase tracking-wider text-emerald-800">
                          <CheckCheck className="w-3.5 h-3.5 text-emerald-600" />
                          <span>Validé par {a.valideParNom} {a.dateValidation ? `le ${new Date(a.dateValidation).toLocaleDateString('fr-FR')}` : ''}</span>
                        </div>
                      ) : null}
                    </>
                  )}
                </div>
              </motion.div>
            )}
          />
          </React.Fragment>
        )}
      </div>

      {/* Interactive Detail Modal matching real report visual print format */}
      <AnimatePresence>
        {selectedAudit && (
          <AuditDetailModal
            audit={selectedAudit}
            onClose={() => setSelectedAudit(null)}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {showForm && (
          <motion.div
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            className="fixed inset-0 z-50 bg-black/60 pt-10 overflow-y-auto"
          >
            <div className="min-h-full pb-10">
              <div className="sticky top-0 p-4 flex justify-end z-10">
                <button
                  onClick={() => {
                    setShowForm(false);
                    setAuditToEdit(null);
                  }}
                  className="w-12 h-12 bg-white/20 hover:bg-white/30 backdrop-blur-md text-white rounded-full flex items-center justify-center font-black cursor-pointer transition-all"
                >
                  ✕
                </button>
              </div>
              <AuditForm
                user={user}
                auditToEdit={auditToEdit}
                onSuccess={() => {
                  refresh();
                  setShowForm(false);
                  setAuditToEdit(null);
                }}
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialogue de confirmation de suppression custom */}
      <AnimatePresence>
        {confirmDeleteAudit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-[2rem] border border-slate-100 max-w-md w-full p-6 shadow-2xl overflow-hidden relative text-center"
            >
              <div className="absolute top-0 left-0 right-0 h-2 bg-red-500" />
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-red-50 rounded-2xl text-red-600">
                  <Trash2 className="w-8 h-8 shrink-0" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                    {isSuper
                      ? "Confirmer la mise à la corbeille"
                      : "Demande de suppression HSE"}
                  </h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    {isSuper
                      ? `Voulez-vous déplacer le rapport d'audit pour le chantier "${
                          confirmDeleteAudit.chantier || ""
                        }" vers le Journal des suppressions ?`
                      : `Une demande de suppression va être transmise à l'Administrateur HSE pour validation. Voulez-vous continuer ?`}
                  </p>
                </div>

                {/* Moroccan Darija Section Rule 4 & 5 */}
                <div
                  className="w-full bg-slate-50 p-4 rounded-2xl text-right dir-rtl space-y-1 border border-slate-100"
                  style={{ direction: "rtl" }}
                >
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                    Traduction de sécurité (Darija Minière)
                  </span>
                  <p className="text-[12px] font-bold text-slate-800 leading-normal">
                    {isSuper
                      ? "هل تريد إرسال تقرير EXCELLENCE إلى سلة المهملات بأمان؟ الترجمة واسترجاع البيانات ممكنة دائما من طرف المشرف."
                      : "سيتم إرسال طلب حذف هذا التقرير لمدير EXCELLENCE للموافقة."}
                  </p>
                </div>

                <div className="flex gap-3 w-full pt-2">
                  <button
                    onClick={() => setConfirmDeleteAudit(null)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => executeDeleteAudit(confirmDeleteAudit)}
                    className="flex-1 py-3 bg-red-600 hover:bg-red-700 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all shadow-md shadow-red-200"
                  >
                    {isSuper ? "Archiver" : "Envoyer"}
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dialogue de confirmation de restauration custom */}
      <AnimatePresence>
        {confirmRestoreAudit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-xs"
          >
            <motion.div
              initial={{ scale: 0.95, y: 15 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.95, y: 15 }}
              className="bg-white rounded-[2rem] border border-slate-100 max-w-md w-full p-6 shadow-2xl overflow-hidden relative text-center"
            >
              <div className="absolute top-0 left-0 right-0 h-2 bg-emerald-500" />
              <div className="flex flex-col items-center gap-4">
                <div className="p-4 bg-emerald-50 rounded-2xl text-emerald-600">
                  <RotateCcw className="w-8 h-8 shrink-0" />
                </div>

                <div className="space-y-2">
                  <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                    Restaurer le Rapport d'Audit
                  </h3>
                  <p className="text-xs text-slate-500 font-medium leading-relaxed">
                    Voulez-vous réintégrer le rapport d'audit pour le chantier{" "}
                    <strong className="text-slate-800">
                      "{confirmRestoreAudit.chantier || ""}"
                    </strong>{" "}
                    dans la liste active ? Il sera immédiatement visible par l'ensemble
                    des collaborateurs.
                  </p>
                </div>

                {/* Moroccan Darija Section Rule 4 & 5 */}
                <div
                  className="w-full bg-slate-50 p-4 rounded-2xl text-right dir-rtl space-y-1 border border-slate-100"
                  style={{ direction: "rtl" }}
                >
                  <span className="text-[9px] font-black uppercase text-slate-400 tracking-wider block">
                    Traduction de restauration
                  </span>
                  <p className="text-[12px] font-bold text-slate-800 leading-normal">
                    هل تريد استرجاع تقرير EXCELLENCE النشط للموقع؟ سيعود التقرير فوراً للعمل.
                  </p>
                </div>

                <div className="flex gap-3 w-full pt-2">
                  <button
                    onClick={() => setConfirmRestoreAudit(null)}
                    className="flex-1 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all"
                  >
                    Annuler
                  </button>
                  <button
                    onClick={() => executeRestoreAudit(confirmRestoreAudit)}
                    className="flex-1 py-3 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-[10px] font-extrabold uppercase tracking-widest cursor-pointer transition-all shadow-md shadow-emerald-200"
                  >
                    Confirmer
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 5. EDITING SCHEDULE MODAL OVERLAY (Requirement 5) */}
      <AnimatePresence>
        {isEditingSchedule && tempPlannedDays && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 overflow-y-auto flex items-center justify-center p-4 bg-slate-900/70"
          >
            <motion.div
              initial={{ scale: 0.95 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.95 }}
              className="bg-white rounded-[2.5rem] border border-slate-100 max-w-4xl w-full p-6 md:p-8 shadow-2xl relative max-h-[90vh] overflow-y-auto animate-fadeIn"
            >
              <div className="absolute top-0 left-0 right-0 h-2 bg-slate-900" />
              
              <div className="flex justify-between items-center border-b border-gray-100 pb-3 mb-6">
                <div>
                  <h3 className="text-base font-black text-slate-900 uppercase tracking-wider">
                    Saisir et Éditer la planification hebdomadaire
                  </h3>
                  <p className="text-[10px] text-gray-400 font-bold uppercase tracking-widest mt-0.5">
                    Planification de la semaine (optionnelle)
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditingSchedule(false)}
                  className="text-gray-400 hover:text-slate-800 font-black text-xs p-1.5 bg-slate-50 hover:bg-slate-100 rounded-full cursor-pointer transition text-center"
                >
                  ✕
                </button>
              </div>

              <div className="space-y-4">
                {tempPlannedDays.map((dayPlan, idx) => {
                  let siteSectors: string[] = [];
                  if (dayPlan.site && dayPlan.site !== "PAS_DE_VISITE" && dayPlan.site !== "PARC_EXCELLENCE") {
                    siteSectors = db.getSiteConfig(dayPlan.site as any)?.secteurs || [];
                  }
                  
                  const isPredefinedSite = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"].includes(dayPlan.site);
                  
                  return (
                    <div key={dayPlan.id} className="bg-slate-50 p-4 rounded-2xl border border-slate-150 grid grid-cols-1 md:grid-cols-4 gap-4 items-center">
                      <div className="flex items-center gap-2">
                        <span className="w-5 h-5 flex items-center justify-center bg-slate-900 text-white font-black text-[9px] rounded-md shrink-0">
                          {idx + 1}
                        </span>
                        <span className="text-xs font-black text-slate-800 uppercase tracking-wider">
                          {dayPlan.dayName}
                        </span>
                      </div>

                      <div>
                        <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                          Site d'audit
                        </label>
                        <select
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
                          value={dayPlan.site}
                          onChange={(e) => {
                            const val = e.target.value;
                            const copy = tempPlannedDays.map((d) => ({ ...d }));
                            copy[idx].site = val as any;
                            copy[idx].secteur = "";
                            copy[idx].customZone = undefined;
                            setTempPlannedDays(copy);
                          }}
                        >
                          {SITES.map((s) => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                          <option value="PARC_EXCELLENCE">🚜 PARC EXCELLENCE</option>
                          <option value="PAS_DE_VISITE">🏠 BUREAU / REPOS (PAS DE VISITE)</option>
                        </select>
                      </div>

                      <div>
                        {isPredefinedSite ? (
                          <div className="space-y-2">
                            <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                              Secteur prédéfini ou Zone libre
                            </label>
                            <select
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] font-bold text-slate-800 focus:outline-none focus:border-slate-400 cursor-pointer"
                              value={dayPlan.secteur || (dayPlan.customZone !== undefined ? "AUTRE" : "")}
                              onChange={(e) => {
                                const val = e.target.value;
                                const copy = tempPlannedDays.map((d) => ({ ...d }));
                                if (val === "AUTRE") {
                                  copy[idx].secteur = "";
                                  copy[idx].customZone = "";
                                } else {
                                  copy[idx].secteur = val;
                                  copy[idx].customZone = undefined;
                                }
                                setTempPlannedDays(copy);
                              }}
                            >
                              <option value="">— Choisir —</option>
                              {siteSectors.map((sect) => (
                                <option key={sect} value={sect}>{sect}</option>
                              ))}
                              <option value="AUTRE">✍️ AUTRE ZONE (saisie libre)</option>
                            </select>

                            {(!dayPlan.secteur && dayPlan.customZone !== undefined) && (
                              <input
                                type="text"
                                className="w-full bg-white border border-slate-200 rounded-xl px-3 py-1.5 text-[10px] font-bold text-slate-700 placeholder-slate-350 focus:outline-none"
                                placeholder="Saisir la zone auditée"
                                value={dayPlan.customZone || ""}
                                onChange={(e) => {
                                  const copy = tempPlannedDays.map((d) => ({ ...d }));
                                  copy[idx].customZone = e.target.value;
                                  copy[idx].secteur = "";
                                  setTempPlannedDays(copy);
                                }}
                              />
                            )}
                          </div>
                        ) : dayPlan.site === "PARC_EXCELLENCE" ? (
                          <div>
                            <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                              Secteur du Parc
                            </label>
                            <input
                              type="text"
                              className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-800 focus:outline-none"
                              placeholder="Saisir le secteur du parc"
                              value={dayPlan.customZone || ""}
                              onChange={(e) => {
                                const copy = tempPlannedDays.map((d) => ({ ...d }));
                                copy[idx].customZone = e.target.value;
                                copy[idx].secteur = "";
                                setTempPlannedDays(copy);
                              }}
                            />
                          </div>
                        ) : (
                          <div className="text-gray-400 opacity-60 text-[9px] italic text-center py-2">
                            Aucun secteur à configurer
                          </div>
                        )}
                      </div>

                      <div>
                        <label className="block text-[7px] text-gray-400 font-black uppercase tracking-widest mb-1">
                          Indication HSE / Note libre
                        </label>
                        <input
                          type="text"
                          className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-[10px] font-bold text-slate-800 placeholder-slate-350 focus:outline-none"
                          placeholder="Indication pour la journée"
                          value={dayPlan.note || ""}
                          onChange={(e) => {
                            const copy = tempPlannedDays.map((d) => ({ ...d }));
                            copy[idx].note = e.target.value;
                            setTempPlannedDays(copy);
                          }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="flex gap-3 justify-end pt-6 mt-6 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setIsEditingSchedule(false)}
                  className="px-5 py-3 bg-slate-100 hover:bg-slate-200 text-slate-700 text-[9px] font-black uppercase tracking-widest rounded-xl transition cursor-pointer"
                >
                  Annuler l'édition
                </button>
                <button
                  type="button"
                  onClick={() => {
                    db.savePlannedDays(tempPlannedDays).catch((e) => console.warn("savePlannedDays", e));
                    setPlannedDays(tempPlannedDays);
                    setIsEditingSchedule(false);
                    setNotification({
                      show: true,
                      message: "Planification enregistrée",
                      description: "Le planning de la semaine a été enregistré.",
                      type: "success"
                    });
                  }}
                  className="px-5 py-3 bg-slate-900 hover:bg-slate-800 text-white text-[9px] font-black uppercase tracking-widest rounded-xl transition cursor-pointer shadow-md"
                >
                  Sauvegarder le planning
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export function AuditDetailModal({
  audit,
  onClose,
}: {
  audit: Audit;
  onClose: () => void;
}) {


  // 1 & 6. HISTORICAL AUDITS FOR THE SAME CHANTIER / SITE
  const allAudits = db.getAudits();
  const sameChantierAudits = allAudits
    .filter((a) => a.site === audit.site && a.chantier === audit.chantier && !a.deleted)
    .sort((a, b) => (a.date || "").localeCompare(b.date || "")); // chronological order

  const currentAuditIndex = sameChantierAudits.findIndex((a) => a.id === audit.id);

  // previous 5 audits before the current one
  const previousAudits = currentAuditIndex !== -1
    ? sameChantierAudits.slice(Math.max(0, currentAuditIndex - 5), currentAuditIndex)
    : sameChantierAudits.filter((a) => a.id !== audit.id).slice(-5);

  const prevScoresCount = previousAudits.length;
  const avgPrevScore = prevScoresCount > 0
    ? Math.round(previousAudits.reduce((acc, curr) => acc + curr.score, 0) / prevScoresCount)
    : null;

  // Evolution vs the previous audit
  const lastAudit = previousAudits[previousAudits.length - 1];
  const scoreDiff = lastAudit ? audit.score - lastAudit.score : null;

  // Chart data for evolution over time (same chantier audits, maximum 6 audits including actual one)
  const evolutionHistory = currentAuditIndex !== -1
    ? sameChantierAudits.slice(Math.max(0, currentAuditIndex - 5), currentAuditIndex + 1)
    : [...previousAudits, audit];

  const chartData = evolutionHistory.map((a) => ({
    date: new Date(a.date).toLocaleDateString("fr-FR", { month: "short", day: "numeric" }),
    score: a.score,
    label: `${a.score}%`,
  }));

  // 2. RECURRENCE : même point de contrôle en écart sur le même chantier, visites successives (3 ou plus = récurrent)
  const checkRecurrency = (itemLabel: string, ch: string): { isRecurring: boolean; count: number } => {
    const history = allAudits
      .filter((a) => a.site === audit.site && !a.deleted && splitChantiers(a.chantier, true).includes(ch))
      .sort((a, b) => (a.date || "").localeCompare(b.date || ""));
    const idx = history.findIndex((a) => a.id === audit.id);
    if (idx === -1) return { isRecurring: false, count: 0 };
    let failCount = 0;
    for (const aud of history.slice(0, idx + 1).reverse()) {
      let statut: AuditStatut | null = null;
      for (const sec of aud.sections) {
        const matchingItem = sec.items.find((i) => i.label === itemLabel);
        if (matchingItem) { statut = getCellStatus(matchingItem, ch).statut; break; }
      }
      if (statut === "ECART") failCount++;
      else if (statut === "CONFORME") break;
      // N/A, non évalué ou point absent : on ne conclut pas, on passe à la visite précédente
    }
    return { isRecurring: failCount >= 3, count: failCount };
  };

  // 3. SCORE PAR SECTION (N/A et non évalué exclus)
  const listChantiersForScore = splitChantiers(audit.chantier, true);

  const sectionScores = audit.sections.map((sec) => {
    const st = computeAuditStats([sec], listChantiersForScore);
    return {
      title: sec.title,
      conforme: st.conforme,
      total: st.evalues,
      pct: st.score,
    };
  });

  const editLogs = db.getAuditEditLogs().filter((l) => l.auditId === audit.id)
    .sort((a, b) => (b.modifiedAt || "").localeCompare(a.modifiedAt || ""));

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4 overflow-y-auto"
    >
      <motion.div
        initial={{ scale: 0.95 }}
        animate={{ scale: 1 }}
        exit={{ scale: 0.95 }}
        className="bg-slate-900 w-full max-w-4xl rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col my-8 border border-white/10"
      >
        {/* Header bar */}
        <div className="px-6 py-4 bg-slate-950 flex items-center justify-between border-b border-white/5">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-hydro" />
            <span className="text-[10px] font-black tracking-[0.2em] text-gray-400">
              FEUILLE D'AUDIT INTERNE
            </span>
          </div>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-white font-black text-sm p-2 bg-white/5 hover:bg-white/10 rounded-full transition-all cursor-pointer"
          >
            ✕
          </button>
        </div>

        {/* Scrollable Container */}
        <div className="flex-1 overflow-y-auto p-6 md:p-8 space-y-8 max-h-[80vh]">
          {/* Paper Document Layout styling */}
          <div className="bg-white text-slate-900 p-6 md:p-10 rounded-[2rem] shadow-lg border border-gray-100 max-w-3xl mx-auto space-y-8">
            {/* Upper Brand Header */}
            <div className="flex justify-between items-start border-b-2 border-slate-900 pb-5">
              <div>
                <h3 className="text-[20px] font-black text-slate-900 uppercase tracking-tighter">
                  HYDRO<span className="text-red-700">MINE</span>
                </h3>
                <p className="text-[8px] text-gray-400 font-bold uppercase tracking-wider">
                  Mines - eau - environnement
                </p>
              </div>
              <div className="text-right flex flex-col items-end">
                <span className="text-[20px] font-black text-slate-800 tracking-tighter block font-sans">
                  EXCELLENCE
                </span>
                <span className="text-[7px] text-gray-400 font-bold tracking-widest uppercase">
                  Sécurité et Environnement
                </span>
              </div>
            </div>

            {/* Document Title Row */}
            <div className="text-center bg-slate-50 py-4 px-2 rounded-xl border border-slate-100">
              <span className="text-xs font-black text-slate-800 uppercase tracking-wider block">
                RAPPORT DE VISITE DE TERRAIN MINIÈRE
              </span>
              <span className="text-[10px] text-gray-400 font-black tracking-widest uppercase">
                SERVICE HSE - {audit.site}
              </span>
            </div>

            {/* Metadata 2-Column Table */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs font-medium border-b border-gray-100 pb-6">
              <div className="space-y-2">
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Animateur HSE :
                  </span>
                  <span className="text-slate-800 font-black">
                    {audit.auditeur}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Secteur Mine :
                  </span>
                  <span className="text-slate-800 font-black">
                    {audit.secteur || "—"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50 flex-wrap">
                  <span className="text-gray-400 font-bold">
                    Chantiers Visités :
                  </span>
                  <span className="text-red-700 font-black">
                    {audit.chantier || "—"}
                  </span>
                </div>
              </div>
              <div className="space-y-2">
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Date de Visite :
                  </span>
                  <span className="text-slate-800 font-black">
                    {new Date(audit.date).toLocaleDateString("fr-FR")}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Poste de Travail :
                  </span>
                  <span className="text-amber-700 font-black uppercase">
                    {audit.poste || "—"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Personnes rencontrées :
                  </span>
                  <span
                    className="text-slate-800 font-bold truncate max-w-[200px]"
                    title={audit.personnesRencontrees}
                  >
                    {audit.personnesRencontrees || "—"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Type de travaux :
                  </span>
                  <span
                    className="text-slate-800 font-bold truncate max-w-[200px]"
                    title={audit.typeTravaux}
                  >
                    {audit.typeTravaux || "—"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Type :
                  </span>
                  <span
                    className="text-slate-800 font-bold truncate max-w-[200px]"
                    title={audit.typeVisite === "AUDIT_INTERNE" ? "Audit interne" : audit.typeVisite === "INSPECTION" ? "Inspection terrain" : "Non précisé (ancien rapport)"}
                  >
                    {audit.typeVisite === "AUDIT_INTERNE" ? "Audit interne" : audit.typeVisite === "INSPECTION" ? "Inspection terrain" : "Non précisé (ancien rapport)"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Responsable de la zone :
                  </span>
                  <span
                    className="text-slate-800 font-bold truncate max-w-[200px]"
                    title={audit.responsableZone}
                  >
                    {audit.responsableZone || "—"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Critères et périmètre :
                  </span>
                  <span
                    className="text-slate-800 font-bold truncate max-w-[200px]"
                    title={audit.objectifAudit}
                  >
                    {audit.objectifAudit || "—"}
                  </span>
                </div>
                <div className="flex justify-between py-1 border-b border-gray-50">
                  <span className="text-gray-400 font-bold">
                    Résultats aux travailleurs :
                  </span>
                  <span
                    className="text-slate-800 font-bold truncate max-w-[200px]"
                    title={audit.resultatsTravailleursDate ? `${new Date(audit.resultatsTravailleursDate + "T00:00:00").toLocaleDateString("fr-FR")}${audit.resultatsTravailleursMoyen ? ` · ${audit.resultatsTravailleursMoyen}` : ""}` : "Pas encore présentés"}
                  >
                    {audit.resultatsTravailleursDate ? `${new Date(audit.resultatsTravailleursDate + "T00:00:00").toLocaleDateString("fr-FR")}${audit.resultatsTravailleursMoyen ? ` · ${audit.resultatsTravailleursMoyen}` : ""}` : "Pas encore présentés"}
                  </span>
                </div>
              </div>
            </div>

            {/* I - Performance & Évolution Historique du Chantier (Benchmark) */}
            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-4">
              <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
                <ShieldCheck className="w-4 h-4 text-hydro" />
                <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest leading-none">
                  Performance & Évolution du Chantier (6 dernières visites)
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
                <div className="space-y-4 text-left">
                  <div className="flex justify-between items-baseline">
                    <span className="text-[11px] font-bold text-gray-500 uppercase tracking-tight">Score de cette visite :</span>
                    <span className="text-2xl font-black text-slate-900 tracking-tighter">{audit.score}%</span>
                  </div>
                  {avgPrevScore !== null ? (
                    <div className="space-y-2">
                      <div className="flex justify-between text-[11px] font-bold">
                        <span className="text-gray-500 uppercase">Moyenne des {prevScoresCount} audits précédents :</span>
                        <span className="text-slate-800">{avgPrevScore}%</span>
                      </div>
                      <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden">
                        <div className="bg-slate-700 h-full" style={{ width: `${avgPrevScore}%` }} />
                      </div>
                      <div className="flex items-center justify-between pt-1">
                        <span className="text-[9px] text-gray-400 font-bold uppercase">Situation :</span>
                        {scoreDiff !== null && (
                          <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-md ${scoreDiff > 0 ? "bg-emerald-50 text-emerald-700" : scoreDiff < 0 ? "bg-rose-50 text-rose-700" : "bg-gray-100 text-gray-700"}`}>
                            {scoreDiff > 0 ? `+${scoreDiff}% d'amélioration 📈` : scoreDiff < 0 ? `${scoreDiff}% en baisse 📉` : "Constant"}
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="p-4 bg-white rounded-xl border border-dashed border-gray-200 text-center text-gray-400">
                      <span className="text-[10px] font-black uppercase tracking-wider">Aucune visite historique trouvée pour ce chantier</span>
                    </div>
                  )}
                </div>
                
                {/* Score Evolution Chart */}
                <div className="space-y-1">
                  <span className="text-[9px] font-black text-slate-400 uppercase tracking-widest text-center block mb-2">Historique des Scores (%)</span>
                  <div className="h-[120px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={chartData} margin={{ top: 10, right: 10, left: -25, bottom: 0 }}>
                        <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e2e8f0" />
                        <XAxis dataKey="date" tick={{ fontSize: 8, fontWeight: 700, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <YAxis domain={[0, 100]} tick={{ fontSize: 8, fontWeight: 700, fill: '#64748b' }} axisLine={false} tickLine={false} />
                        <Tooltip contentStyle={{ fontSize: '9px', borderRadius: '8px', zIndex: 100 }} />
                        <Bar dataKey="score" fill="#10b981" radius={[4, 4, 0, 0]} maxBarSize={30}>
                          {chartData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.score >= 85 ? '#10b981' : entry.score >= 70 ? '#f59e0b' : '#ef4444'} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* II - Score Section par Section */}
            <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100 space-y-3">
              <div className="flex items-center gap-2 border-b border-gray-200 pb-3">
                <Sliders className="w-4 h-4 text-hydro" />
                <h4 className="text-[10px] font-black text-slate-800 uppercase tracking-widest leading-none">
                  Scores Thématiques Détaillés (Section par Section)
                </h4>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {sectionScores.map((secScore, sIdx) => {
                  const color = secScore.pct >= 85 ? 'bg-emerald-500' : secScore.pct >= 70 ? 'bg-amber-500' : 'bg-rose-500';
                  const textColor = secScore.pct >= 85 ? 'text-emerald-700' : secScore.pct >= 70 ? 'text-amber-700' : 'text-rose-700';
                  const bgColor = secScore.pct >= 85 ? 'bg-emerald-50/70' : secScore.pct >= 70 ? 'bg-amber-50/70' : 'bg-rose-50/70';
                  return (
                    <div key={sIdx} className="bg-white p-3 border border-gray-150 rounded-2xl flex flex-col justify-between space-y-2 shadow-xs">
                      <div className="flex justify-between items-start gap-1">
                        <span className="font-extrabold text-[10px] text-slate-800 uppercase tracking-tight leading-tight line-clamp-2" title={secScore.title}>
                          {secScore.title}
                        </span>
                        <span className={`font-black text-[10px] px-1.5 py-0.5 rounded ${textColor} ${bgColor} shrink-0`}>
                          {secScore.pct}%
                        </span>
                      </div>
                      <div className="space-y-1">
                        <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                          <div className={`h-full ${color}`} style={{ width: `${secScore.pct}%` }} />
                        </div>
                        <div className="text-[8px] text-slate-400 font-bold uppercase tracking-tight">
                          {secScore.total > 0 ? `${secScore.conforme} / ${secScore.total} conformes` : "Aucun point évalué"}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Main Inspection Grid Table */}
            <div className="space-y-4">
              <div className="flex justify-between items-center">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest border-l-4 border-slate-900 pl-2">
                  État des chantiers (Tableau d'évaluation)
                </h4>
                <span className="text-[10px] bg-slate-900 text-white font-black py-1 px-3 rounded-full">
                  Score Global: {audit.score}%
                </span>
              </div>

              {(() => {
                const listChantiers = splitChantiers(audit.chantier, true);
                return (
                  <div className="border border-slate-200 rounded-3xl overflow-hidden overflow-x-auto shadow-sm">
                    <table className="w-full text-[11px] text-left border-collapse min-w-[650px]">
                      <thead>
                        <tr className="bg-slate-900 text-white text-[9px] font-black uppercase tracking-wider">
                          <th className="p-4 w-[280px] border-r border-slate-800">
                            Point de Contrôle / Sécurité
                          </th>
                          {listChantiers.map((ch, idx) => (
                            <th
                              key={idx}
                              className="p-4 text-center border-r border-slate-800 last:border-r-0 bg-slate-950"
                            >
                              <span className="block text-slate-400 text-[7px] font-medium uppercase tracking-widest">
                                Chantier
                              </span>
                              <span className="text-white text-[10px] font-black tracking-tight">
                                {ch}
                              </span>
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody>
                        {audit.sections.map((sec, sIdx) => (
                          <React.Fragment key={sIdx}>
                            <tr className="bg-slate-100 border-b border-slate-200">
                              <td
                                colSpan={1 + listChantiers.length}
                                className="p-3 font-black text-[9px] uppercase tracking-widest text-[#0ea5e9] bg-slate-50 font-tech"
                              >
                                {sec.title}
                              </td>
                            </tr>
                            {sec.items.map((item, iIdx) => (
                              <tr
                                key={iIdx}
                                className="border-b border-slate-100 hover:bg-slate-50/50 transition-colors"
                              >
                                <td className="p-4 font-bold text-slate-800 border-r border-slate-100 bg-white">
                                  {item.label}
                                </td>
                                {listChantiers.map((ch, cIdx) => {
                                  const cell = getCellStatus(item, ch);
                                  return (
                                    <td
                                      key={cIdx}
                                      className="p-4 text-center border-r border-slate-100 last:border-r-0 bg-white min-w-[150px]"
                                    >
                                      {cell.statut === "CONFORME" ? (
                                        <div className="space-y-1 flex flex-col items-center">
                                          <span className="inline-flex items-center gap-1 text-[8px] font-black bg-emerald-50 text-emerald-700 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                            ✓ Conforme
                                          </span>
                                          {cell.commentaire && (
                                            <p className="text-[9px] text-emerald-600 line-clamp-2 italic font-medium">
                                              {cell.commentaire}
                                            </p>
                                          )}
                                        </div>
                                      ) : cell.statut === "ECART" ? (
                                        <div className="space-y-1 flex flex-col items-center">
                                          <span className="inline-flex items-center gap-1 text-[8px] font-black bg-rose-50 text-rose-700 px-2 py-0.5 rounded-md uppercase tracking-wider font-tag font-bold">
                                            ✗ Écart
                                          </span>
                                          {(() => {
                                            const rec = checkRecurrency(item.label, ch);
                                            if (rec.isRecurring) {
                                              return (
                                                <span className="inline-flex items-center gap-1 text-[8px] font-black bg-[#fef2f2] text-red-600 border border-red-200 px-2 py-0.5 rounded-md uppercase tracking-wider animate-pulse">
                                                  NC Récurrente ({rec.count}x)
                                                </span>
                                              );
                                            }
                                            return null;
                                          })()}
                                          {cell.commentaire ? (
                                            <p
                                              className="text-[9px] text-rose-600 font-bold max-w-[150px]"
                                              style={{ wordBreak: "break-word" }}
                                            >
                                              {cell.commentaire}
                                            </p>
                                          ) : (
                                            <span className="text-[8px] text-rose-350 italic font-bold uppercase tracking-wider">
                                              Sans observation
                                            </span>
                                          )}
                                        </div>
                                      ) : (
                                        <span className="inline-flex items-center gap-1 text-[8px] font-black bg-slate-100 text-slate-500 px-2 py-0.5 rounded-md uppercase tracking-wider">
                                          {cell.statut === "NA" ? "N/A" : "Non évalué"}
                                        </span>
                                      )}
                                    </td>
                                  );
                                })}
                              </tr>
                            ))}
                          </React.Fragment>
                        ))}
                      </tbody>
                    </table>
                  </div>
                );
              })()}
            </div>

            {editLogs.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-widest border-l-4 border-slate-900 pl-2">
                  Historique des modifications
                </h4>
                <div className="space-y-2">
                  {editLogs.map((l) => (
                    <div key={l.id} className="bg-slate-50 border border-slate-100 rounded-2xl p-3 text-[10px] text-slate-700">
                      <p className="font-black uppercase tracking-wider text-slate-500">
                        {new Date(l.modifiedAt).toLocaleDateString("fr-FR")} {new Date(l.modifiedAt).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} — {l.modifiedBy}
                      </p>
                      <ul className="mt-1 space-y-0.5">
                        {(l.changes || []).map((c, i) => (
                          <li key={i} className="font-medium">
                            <strong className="font-black">{c.field}</strong> : {String(c.oldVal) || "—"} → {String(c.newVal) || "—"}
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Signature section */}
            <div className="grid grid-cols-2 gap-4 pt-10 text-[9px] font-black uppercase tracking-widest text-slate-400">
              <div>
                <span>Chef de Chantier / Mineur</span>
                <div className="h-14 border border-dashed border-gray-200 rounded-xl mt-2 flex items-center justify-center text-gray-300">
                  Signature
                </div>
              </div>
              <div className="text-right">
                <span>Animateur de Sécurité</span>
                <div className="h-14 border border-dashed border-gray-200 rounded-xl mt-2 flex items-center justify-center text-gray-300 font-bold">
                  {audit.auditeur}
                </div>
              </div>
            </div>
          </div>


        </div>

        {/* Footer actions scale */}
        <div className="px-6 py-4 bg-slate-950 border-t border-white/5 flex justify-end gap-2">
          <PDFDownloadLink
            generateFn={() => generateAuditPDF(audit, true)}
            filename={`VT_${audit.site}_${(audit.secteur || 'secteur').trim().replace(/[^a-zA-Z0-9]/g, '_')}_${(audit.chantier || 'chantier').replace(/[^a-zA-Z0-9]/g, '_')}_${fileDate(audit.date)}.pdf`}
            className="px-5 py-3.5 bg-hydro hover:bg-hydro-dark text-white rounded-2xl text-[10px] font-black uppercase tracking-widest flex items-center gap-2 cursor-pointer transition-all"
          >
            <FileDown className="w-4 h-4" /> Exporter PDF Officiel
          </PDFDownloadLink>
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-3.5 bg-gray-600 hover:bg-gray-550 text-white rounded-2xl text-[10px] font-black uppercase tracking-widest cursor-pointer transition-all"
          >
            Fermer
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

const STATUT_LABEL: Record<AuditStatut, string> = {
  CONFORME: "Conforme",
  ECART: "Écart",
  NA: "N/A",
  NON_EVALUE: "Non évalué",
};

// Grille vierge : aucun point n'est présélectionné, l'auditeur doit évaluer chaque point
const compileChecklistToSections = (checklist: ChecklistItemConfig[]): AuditSection[] => {
  const categoriesMap: Record<string, ChecklistItemConfig[]> = {};
  checklist.forEach((item) => {
    if (!categoriesMap[item.category]) categoriesMap[item.category] = [];
    categoriesMap[item.category].push(item);
  });
  return Object.entries(categoriesMap).map(([category, items]) => ({
    title: category,
    items: items.map((item) => ({
      label: item.label,
      conforme: true,
      statut: "NON_EVALUE" as AuditStatut,
      commentaire: "",
      chantiersStatuses: {},
      conformeDefault: item.conformeDefault,
      ecartDefault: item.ecartDefault,
    })),
  }));
};

type AuditItem = AuditSection["items"][number];

/** Recalcule les champs dérivés d'un point (statut global, conforme, commentaire) à partir des cellules par chantier. */
const deriveItem = (
  cells: NonNullable<AuditItem["chantiersStatuses"]>,
  chs: string[],
): Pick<AuditItem, "statut" | "conforme" | "commentaire"> => {
  const sts = chs.map((ch) => cells[ch]?.statut ?? "NON_EVALUE");
  const statut: AuditStatut = sts.includes("ECART")
    ? "ECART"
    : sts.includes("CONFORME")
      ? "CONFORME"
      : sts.length > 0 && sts.every((x) => x === "NA")
        ? "NA"
        : "NON_EVALUE";
  const parts = chs
    .map((ch) => {
      const c = cells[ch]?.commentaire;
      return c ? (chs.length > 1 ? `[${ch}]: ${c}` : c) : "";
    })
    .filter(Boolean);
  return { statut, conforme: statut !== "ECART", commentaire: parts.join(" | ") };
};

function CellEditor({
  statut,
  commentaire,
  hintConforme,
  hintEcart,
  missing,
  onStatut,
  onComment,
}: {
  statut: AuditStatut;
  commentaire: string;
  hintConforme?: string;
  hintEcart?: string;
  missing?: boolean;
  onStatut: (s: AuditStatut) => void;
  onComment: (t: string) => void;
}) {
  const btn = (v: AuditStatut, label: string, active: string) => (
    <button
      type="button"
      onClick={() => onStatut(statut === v ? "NON_EVALUE" : v)}
      className={`px-3 py-2 rounded-xl text-[9px] font-black uppercase tracking-wider border transition cursor-pointer ${
        statut === v ? active : "bg-white text-slate-400 border-slate-200 hover:bg-slate-50"
      }`}
    >
      {label}
    </button>
  );
  return (
    <div className={`space-y-2 ${missing && statut === "NON_EVALUE" ? "p-2 rounded-2xl border border-amber-300 bg-amber-50/60" : ""}`}>
      <div className="flex flex-wrap gap-1.5 justify-center">
        {btn("CONFORME", "Conforme", "bg-emerald-50 text-emerald-700 border-emerald-300")}
        {btn("ECART", "Écart", "bg-rose-50 text-rose-700 border-rose-300")}
        {btn("NA", "N/A", "bg-slate-200 text-slate-700 border-slate-300")}
      </div>
      {(statut === "CONFORME" || statut === "ECART") && (
        <input
          type="text"
          placeholder={
            statut === "ECART"
              ? hintEcart || "Observation obligatoire sur l'écart"
              : hintConforme || "Observation (facultatif)"
          }
          value={commentaire}
          onChange={(e) => onComment(e.target.value)}
          className={`w-full bg-white border px-3 py-2 rounded-xl text-[10px] font-semibold text-slate-800 focus:outline-none focus:ring-1 focus:ring-hydro ${
            statut === "ECART" && !commentaire.trim() ? "border-rose-300" : "border-gray-200"
          }`}
        />
      )}
    </div>
  );
}

const getChecklistForPortee = (
  config: SiteConfig,
  currentPortee: "SECURITE" | "QUALITE" | "ENVIRONNEMENT" | "MULTIPLE",
): ChecklistItemConfig[] => {
  if (currentPortee === "QUALITE") {
    return config.checklistQualite && config.checklistQualite.length > 0
      ? config.checklistQualite
      : config.checklist || [];
  }
  if (currentPortee === "ENVIRONNEMENT") {
    return config.checklistEnvironnement && config.checklistEnvironnement.length > 0
      ? config.checklistEnvironnement
      : config.checklist || [];
  }
  if (currentPortee === "MULTIPLE") {
    const combined = [
      ...(config.checklist || []),
      ...(config.checklistQualite || []),
      ...(config.checklistEnvironnement || []),
    ];
    return combined.length > 0 ? combined : config.checklist || [];
  }
  return config.checklist || [];
};

type PorteeValue = "" | "SECURITE" | "QUALITE" | "ENVIRONNEMENT" | "MULTIPLE";

export function AuditForm({
  onSuccess,
  auditToEdit,
  user,
}: {
  onSuccess: () => void;
  auditToEdit?: Audit | null;
  user: UserProfile;
}) {
  const isEdit = !!auditToEdit;
  const lockedSite: string = lockedSiteOf(user);

  const auditIdRef = useRef<string>(auditToEdit?.id || crypto.randomUUID());
  const auditId = auditIdRef.current;

  // Aucun préremplissage métier : tout est saisi par l'auditeur (le site est imposé pour un utilisateur rattaché à un site)
  const [site, setSite] = useState<Site | "">(auditToEdit ? auditToEdit.site : ((lockedSite as Site) || ""));
  const [secteur, setSecteur] = useState<string>(auditToEdit?.secteur || "");
  const [chantier, setChantier] = useState<string>(auditToEdit?.chantier || "");
  const [personnes, setPersonnes] = useState<string>(auditToEdit?.personnesRencontrees || "");
  const [pointagesList, setPointagesList] = useState<AuditPointage[]>(auditToEdit?.pointages || []);
  const [searchWorkerQuery, setSearchWorkerQuery] = useState("");
  const [showAllWorkersSearch, setShowAllWorkersSearch] = useState(false);
  const [objet, setObjet] = useState<string>(auditToEdit?.objetVisite || "");
  const [objectifAudit, setObjectifAudit] = useState<string>(auditToEdit?.objectifAudit || "");
  const [typeVisite, setTypeVisite] = useState<"" | "INSPECTION" | "AUDIT_INTERNE">(auditToEdit?.typeVisite || "");
  const [responsableZone, setResponsableZone] = useState<string>(auditToEdit?.responsableZone || "");
  const [resTravDate, setResTravDate] = useState<string>(auditToEdit?.resultatsTravailleursDate || "");
  const [resTravMoyen, setResTravMoyen] = useState<string>(auditToEdit?.resultatsTravailleursMoyen || "");
  const [travaux, setTravaux] = useState<string>(auditToEdit?.typeTravaux || "");
  const [date, setDate] = useState<string>(
    auditToEdit
      ? auditToEdit.date.length === 10 ? `${auditToEdit.date}T00:00` : auditToEdit.date
      : getCurrentLocalDateTimeString(),
  );
  const auditeur = auditToEdit ? auditToEdit.auditeur : db.getCurrentUser().name;
  const [poste, setPoste] = useState<string>(auditToEdit?.poste || "");
  const [portee, setPortee] = useState<PorteeValue>(auditToEdit?.portee || "");
  const [sections, setSections] = useState<AuditSection[]>(auditToEdit ? auditToEdit.sections : []);

  const [error, setError] = useState<string>("");
  const [attempted, setAttempted] = useState(false);
  const [saving, setSaving] = useState(false);
  const [capaInputs, setCapaInputs] = useState<Record<string, { responsable: string; delai: string }>>({});
  const errorRef = useRef<HTMLDivElement | null>(null);

  const chs = useMemo(() => splitChantiers(chantier), [chantier]);
  const siteConfig = useMemo(() => (site ? db.getSiteConfig(site as Site) : null), [site]);
  const secteursList: string[] = siteConfig?.secteurs || [];

  // Reconstruit la grille quand le site ou la portée change (les évaluations déjà saisies sont conservées par section + libellé)
  const initialKey = useRef({ site: auditToEdit?.site, portee: auditToEdit?.portee });
  useEffect(() => {
    if (isEdit && site === initialKey.current.site && portee === initialKey.current.portee) return;
    if (!site || !portee) {
      setSections([]);
      return;
    }
    const config = db.getSiteConfig(site as Site);
    const compiled = compileChecklistToSections(getChecklistForPortee(config, portee));
    setSections((prev) => {
      const old = new Map<string, AuditItem>();
      prev.forEach((sec) => sec.items.forEach((it) => old.set(`${sec.title}||${it.label}`, it)));
      return compiled.map((sec) => ({
        ...sec,
        items: sec.items.map((it) => {
          const o = old.get(`${sec.title}||${it.label}`);
          return o
            ? { ...it, chantiersStatuses: o.chantiersStatuses || {}, statut: o.statut, conforme: o.conforme, commentaire: o.commentaire }
            : it;
        }),
      }));
    });
  }, [site, portee]);

  const setCell = (sIdx: number, iIdx: number, ch: string, patch: { statut?: AuditStatut; commentaire?: string }) => {
    setSections((prev) =>
      prev.map((sec, si) =>
        si !== sIdx
          ? sec
          : {
              ...sec,
              items: sec.items.map((it, ii) => {
                if (ii !== iIdx) return it;
                const cur = it.chantiersStatuses?.[ch];
                const statut: AuditStatut = patch.statut ?? cur?.statut ?? "NON_EVALUE";
                // changement de statut : on repart sans observation (rien n'est présaisi)
                const commentaire =
                  patch.commentaire !== undefined
                    ? patch.commentaire
                    : patch.statut && patch.statut !== cur?.statut
                      ? ""
                      : cur?.commentaire || "";
                const cells = {
                  ...(it.chantiersStatuses || {}),
                  [ch]: { statut, conforme: statut === "CONFORME", commentaire },
                };
                return { ...it, chantiersStatuses: cells, ...deriveItem(cells, chs) };
              }),
            },
      ),
    );
  };

  const addPointage = (w: Travailleur) => {
    if (pointagesList.some((p) => p.travailleurId === w.id)) return;
    setPointagesList([
      ...pointagesList,
      { travailleurId: w.id, nomComplet: `${w.prenom} ${w.nom}`, matricule: w.matricule, rating: "", point: 0, explanation: "" },
    ]);
  };

  // Écarts critiques → plan d'action (détection par mots-clés)
  const criticalRows = useMemo(() => {
    const plans = db.getPlanActions();
    const rows: { id: string; marker: string; label: string; ch: string; commentaire: string; exists: boolean }[] = [];
    sections.forEach((sec, sIdx) =>
      sec.items.forEach((item, iIdx) =>
        chs.forEach((ch) => {
          const cell = getCellStatus(item, ch);
          if (cell.statut !== "ECART" || !isCriticalItem(sec.title, item.label)) return;
          const id = `capa-${auditId}-${sIdx}-${iIdx}-${ch.replace(/[^a-zA-Z0-9]/g, "")}`;
          const marker = `Chantier ${ch}) : ${item.label}.`;
          const exists = plans.some(
            (p) => p.id === id || (p.originId === auditId && p.originType === "AUDIT" && (p.description || "").includes(marker)),
          );
          rows.push({ id, marker, label: item.label, ch, commentaire: cell.commentaire, exists });
        }),
      ),
    );
    return rows;
  }, [sections, chs, auditId]);
  const pendingCapas = criticalRows.filter((r) => !r.exists);

  const fail = (msg: string) => {
    setError(msg);
    setAttempted(true);
    setTimeout(() => errorRef.current?.scrollIntoView({ behavior: "smooth", block: "center" }), 50);
  };

  const handleSave = () => {
    if (saving) return;
    setError("");

    if (!site) return fail("Choisissez le site.");
    if (!portee) return fail("Choisissez la portée de l'audit.");
    if (!typeVisite) return fail("Choisissez le type : inspection terrain ou audit interne.");
    if (secteursList.length > 0 && !secteur) return fail("Choisissez le secteur (liste des zones du site).");
    if (chs.length === 0) return fail("Saisissez au moins un chantier d'inspection (séparés par une virgule s'il y en a plusieurs).");
    if (!date) return fail("La date et l'heure de la visite sont obligatoires.");
    if (!poste) return fail("Choisissez le poste de travail.");
    if (!objet.trim()) return fail("L'objet de la visite est obligatoire.");
    if (!travaux.trim()) return fail("Le type de travaux est obligatoire.");
    if (typeVisite === "AUDIT_INTERNE" && !objectifAudit.trim()) return fail("Les critères et le périmètre de l'audit sont obligatoires (ISO 45001 §9.2.2 b).");
    if (typeVisite === "AUDIT_INTERNE" && !responsableZone.trim()) return fail("Le responsable de la zone auditée est obligatoire (impartialité, ISO 45001 §9.2.2 c).");
    if (resTravMoyen.trim() && !resTravDate) return fail("Indiquez la date à laquelle les résultats ont été présentés aux travailleurs.");
    if (resTravDate && !resTravMoyen.trim()) return fail("Indiquez comment les résultats ont été présentés aux travailleurs (ex. causerie).");
    if (resTravDate && resTravDate < date.slice(0, 10)) return fail("Les résultats ne peuvent pas être présentés aux travailleurs avant la date de la visite.");
    if (sections.length === 0) {
      return fail("Aucune grille de contrôle n'est configurée pour ce site et cette portée. Configurez la checklist dans Paramètres.");
    }

    // Nettoyage : ne garder que les chantiers actifs + champs dérivés recalculés
    const cleanSections: AuditSection[] = sections.map((sec) => ({
      ...sec,
      items: sec.items.map((it) => {
        const cells: NonNullable<AuditItem["chantiersStatuses"]> = {};
        chs.forEach((ch) => {
          const c = it.chantiersStatuses?.[ch];
          if (c) cells[ch] = { statut: c.statut ?? "NON_EVALUE", conforme: (c.statut ?? "NON_EVALUE") === "CONFORME", commentaire: sanitizeInput(c.commentaire || "").trim() };
        });
        return { ...it, chantiersStatuses: cells, ...deriveItem(cells, chs) };
      }),
    }));

    const stats = computeAuditStats(cleanSections, chs);
    if (stats.nonEvalues > 0) {
      let first = "";
      outer: for (const sec of cleanSections) {
        for (const it of sec.items) {
          for (const ch of chs) {
            if (getCellStatus(it, ch).statut === "NON_EVALUE") { first = `${it.label}${chs.length > 1 ? ` (${ch})` : ""}`; break outer; }
          }
        }
      }
      return fail(`${stats.nonEvalues} point(s) ne sont pas encore évalués (Conforme / Écart / N/A). Premier point : « ${first} ».`);
    }
    if (stats.evalues === 0) return fail("Aucun point n'est évalué : tous les points sont N/A. Évaluez au moins un point (Conforme ou Écart).");
    for (const sec of cleanSections) {
      for (const it of sec.items) {
        for (const ch of chs) {
          const c = getCellStatus(it, ch);
          if (c.statut === "ECART" && !c.commentaire.trim()) {
            return fail(`L'écart « ${it.label} »${chs.length > 1 ? ` (${ch})` : ""} doit avoir une observation.`);
          }
        }
      }
    }

    for (const p of pointagesList) {
      if (!p.rating) return fail(`Choisissez l'évaluation de l'esprit de sécurité pour ${p.nomComplet}.`);
      if (p.point < 0 && !p.explanation.trim()) return fail(`Le motif est obligatoire pour l'avertissement de ${p.nomComplet}.`);
    }

    const visitDay = date.slice(0, 10);
    for (const r of pendingCapas) {
      const inp = capaInputs[r.id] || { responsable: "", delai: "" };
      if (!inp.responsable.trim()) return fail(`Plan d'action : le responsable est obligatoire pour l'écart critique « ${r.label} » (${r.ch}).`);
      if (!inp.delai) return fail(`Plan d'action : le délai est obligatoire pour l'écart critique « ${r.label} » (${r.ch}).`);
      if (inp.delai < visitDay) return fail(`Plan d'action : le délai de « ${r.label} » (${r.ch}) ne peut pas précéder la date de visite.`);
    }

    setSaving(true);
    try {
      const currentUser = db.getCurrentUser();
      const pointagesClean: AuditPointage[] = pointagesList.map((p) => ({
        ...p,
        point: AUDIT_POINTAGE_POINTS[p.rating] ?? 0,
        explanation: sanitizeInput(p.explanation || "").trim(),
      }));
      const personnesFinal = pointagesClean.length > 0
        ? pointagesClean.map((p) => `${p.nomComplet} (${p.rating}${p.point !== 0 ? ` ${p.point > 0 ? "+" : ""}${p.point}` : ""})`).join(", ")
        : sanitizeInput(personnes).trim();

      const payload = {
        site: site as Site,
        secteur: secteur,
        chantier: chs.join(", "),
        personnesRencontrees: personnesFinal,
        objetVisite: sanitizeInput(objet).trim(),
        objectifAudit: sanitizeInput(objectifAudit).trim(),
        typeVisite: typeVisite as "INSPECTION" | "AUDIT_INTERNE",
        responsableZone: sanitizeInput(responsableZone).trim(),
        resultatsTravailleursDate: resTravDate,
        resultatsTravailleursMoyen: sanitizeInput(resTravMoyen).trim(),
        typeTravaux: sanitizeInput(travaux).trim(),
        date,
        auditeur,
        score: stats.score,
        sections: cleanSections,
        poste,
        portee: portee as Exclude<PorteeValue, "">,
        pointages: pointagesClean,
      };

      if (isEdit && auditToEdit) {
        // Journal des modifications (champs métier + points de la grille)
        const changes: AuditEditLog["changes"] = [];
        const cmp = (field: string, a: any, b: any) => {
          if ((a ?? "") !== (b ?? "")) changes.push({ field, oldVal: a ?? "", newVal: b ?? "" });
        };
        cmp("Site", auditToEdit.site, payload.site);
        cmp("Secteur", auditToEdit.secteur, payload.secteur);
        cmp("Chantier(s)", auditToEdit.chantier, payload.chantier);
        cmp("Date de visite", auditToEdit.date, payload.date);
        cmp("Poste", auditToEdit.poste, payload.poste);
        cmp("Portée", auditToEdit.portee, payload.portee);
        cmp("Objet", auditToEdit.objetVisite, payload.objetVisite);
        cmp("Type de travaux", auditToEdit.typeTravaux, payload.typeTravaux);
        cmp("Type", auditToEdit.typeVisite, payload.typeVisite);
        cmp("Critères et périmètre", auditToEdit.objectifAudit, payload.objectifAudit);
        cmp("Responsable de la zone auditée", auditToEdit.responsableZone, payload.responsableZone);
        cmp("Résultats présentés aux travailleurs (date)", auditToEdit.resultatsTravailleursDate, payload.resultatsTravailleursDate);
        cmp("Résultats présentés aux travailleurs (moyen)", auditToEdit.resultatsTravailleursMoyen, payload.resultatsTravailleursMoyen);
        cmp("Personnes rencontrées", auditToEdit.personnesRencontrees, payload.personnesRencontrees);
        cmp("Score", auditToEdit.score, payload.score);
        let gridChanged = 0;
        cleanSections.forEach((sec) =>
          sec.items.forEach((it) =>
            chs.forEach((ch) => {
              const oldItem = auditToEdit.sections.flatMap((s) => s.items).find((x) => x.label === it.label);
              const o = oldItem ? getCellStatus(oldItem, ch) : { statut: "NON_EVALUE" as AuditStatut, commentaire: "" };
              const n = getCellStatus(it, ch);
              if (o.statut !== n.statut || (o.commentaire || "") !== (n.commentaire || "")) {
                gridChanged++;
                if (gridChanged <= 10) {
                  changes.push({
                    field: `Point « ${it.label} »${chs.length > 1 ? ` (${ch})` : ""}`,
                    oldVal: `${STATUT_LABEL[o.statut]}${o.commentaire ? ` — ${o.commentaire}` : ""}`,
                    newVal: `${STATUT_LABEL[n.statut]}${n.commentaire ? ` — ${n.commentaire}` : ""}`,
                  });
                }
              }
            }),
          ),
        );
        if (gridChanged > 10) changes.push({ field: "Grille de contrôle", oldVal: "", newVal: `${gridChanged - 10} autre(s) point(s) modifié(s)` });
        if (JSON.stringify(auditToEdit.pointages || []) !== JSON.stringify(pointagesClean)) {
          changes.push({ field: "Pointages de sécurité", oldVal: (auditToEdit.pointages || []).length, newVal: pointagesClean.length });
        }

        db.updateAudit(auditToEdit.id, payload).catch((e) => console.warn("updateAudit", e));
        if (changes.length > 0) {
          db.addAuditEditLog({
            id: crypto.randomUUID(),
            auditId: auditToEdit.id,
            modifiedAt: new Date().toISOString(),
            modifiedBy: currentUser?.name || auditeur,
            site: payload.site,
            chantier: payload.chantier,
            changes,
          }).catch((e) => console.warn("addAuditEditLog", e));
        }
      } else {
        db.addAudit({
          id: auditId,
          ...payload,
          synced: false,
          createurUid: currentUser?.id,
          createurSite: currentUser?.site,
        }).catch((e) => console.warn("addAudit", e));
      }

      db.applyAuditPointages(auditId, pointagesClean, date, auditeur);

      // Plans d'action des écarts critiques : responsable et délai saisis par l'auditeur, création idempotente
      const siteLabel = [site, secteur].filter(Boolean).join(" - ");
      pendingCapas.forEach((r) => {
        const inp = capaInputs[r.id];
        db.ensureAuditCapa(
          {
            id: r.id,
            description: `CAPA Auto (Audit ${siteLabel} - Chantier ${r.ch}) : ${r.label}. Écart constaté : ${r.commentaire}`,
            responsable: sanitizeInput(inp.responsable).trim(),
            delai: inp.delai,
            statut: "A FAIRE",
            originId: auditId,
            originType: "AUDIT",
            site: site as Site,
            createdAt: new Date().toISOString(),
          },
          r.marker,
        ).catch((e) => console.warn("ensureAuditCapa", e));
      });

      onSuccess();
    } catch (e) {
      console.error("Enregistrement de la visite :", e);
      setSaving(false);
      fail("Erreur lors de l'enregistrement. Vérifiez les champs et réessayez.");
    }
  };

  const inputCls = "w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-medium text-slate-800";
  const labelCls = "text-[9px] font-black text-gray-400 uppercase ml-1";

  const localWorkers = (db.getTravailleurs() || []).filter(
    (w) => w.actif !== false && w.site === site && !!secteur && w.secteur === secteur,
  );
  const searchMatches = (() => {
    const q = normText(searchWorkerQuery).trim();
    if (!q) return [];
    return (db.getTravailleurs() || []).filter(
      (w) =>
        w.actif !== false &&
        (!lockedSite || w.site === lockedSite) &&
        (normText(`${w.prenom} ${w.nom}`).includes(q) || normText(w.nom + " " + w.prenom).includes(q) || normText(w.matricule || "").includes(q)),
    );
  })();

  return (
    <div className="p-6 bg-white rounded-t-[2.5rem] shadow-2xl space-y-8 pb-12 max-w-4xl mx-auto border border-gray-100">
      {/* Header Form */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-gray-100 pb-5">
        <div className="flex items-center gap-3">
          <div className="p-4 bg-hydro text-white rounded-2xl shadow-lg">
            <ShieldCheck className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xl font-black text-gray-900 tracking-tighter uppercase">
              {isEdit ? "Modification de l'Audit" : "Nouvel Audit de Terrain"}
            </h3>
            <p className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">
              {isEdit
                ? `Modification du rapport — Chantier ${auditToEdit?.chantier || "—"}`
                : "Rédaction de rapport de visite de conformité"}
            </p>
          </div>
        </div>
      </div>

      {/* Inputs block */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1">
          <label className={labelCls}>Site / Compagnie *</label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 disabled:opacity-70"
            value={site}
            disabled={!!lockedSite}
            onChange={(e) => {
              setSite(e.target.value as Site | "");
              setSecteur("");
            }}
          >
            <option value="">— Choisir le site —</option>
            {SITES.map((s) => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>
          {lockedSite && <p className="text-[9px] text-slate-400 font-semibold ml-1">Site imposé par votre profil.</p>}
        </div>

        <div className="space-y-1">
          <label className={labelCls}>Secteur Mine (Liste des Zones) {secteursList.length > 0 ? "*" : ""}</label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 uppercase"
            value={secteur}
            disabled={!site}
            onChange={(e) => setSecteur(e.target.value)}
          >
            <option value="">{!site ? "Choisir d'abord le site" : secteursList.length === 0 ? "Aucun secteur configuré" : "— Choisir le secteur —"}</option>
            {secteursList.map((sec) => (
              <option key={sec} value={sec}>{sec}</option>
            ))}
          </select>
        </div>

        <div className="space-y-1">
          <label className={labelCls}>Chantier(s) d'inspection * (séparés par une virgule)</label>
          <input
            type="text"
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-red-700"
            value={chantier}
            onChange={(e) => setChantier(e.target.value)}
          />
        </div>

        <div className="space-y-1">
          <label className={labelCls}>Poste de Travail (Équipe) *</label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 uppercase"
            value={poste}
            onChange={(e) => setPoste(e.target.value)}
          >
            <option value="">— Choisir le poste —</option>
            <option value="Premier Poste">Premier Poste (Poste 1)</option>
            <option value="Deuxième Poste">Deuxième Poste (Poste 2)</option>
            <option value="Troisième Poste">Troisième Poste (Poste 3)</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className={labelCls}>Portée de l'audit *</label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800 uppercase"
            value={portee}
            onChange={(e) => setPortee(e.target.value as PorteeValue)}
          >
            <option value="">— Choisir la portée —</option>
            <option value="SECURITE">SANTÉ & SÉCURITÉ AU TRAVAIL (ISO 45001)</option>
            <option value="QUALITE">MANAGEMENT DE LA QUALITÉ (ISO 9001)</option>
            <option value="ENVIRONNEMENT">ENVIRONNEMENT (ISO 14001)</option>
            <option value="MULTIPLE">AUDIT MULTIDISCIPLINAIRE (TOUTES NORMES)</option>
          </select>
        </div>

        <div className="space-y-1">
          <label className={labelCls}>Type *</label>
          <select
            className="w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-3.5 text-xs font-black text-slate-800"
            value={typeVisite}
            onChange={(e) => setTypeVisite(e.target.value as "" | "INSPECTION" | "AUDIT_INTERNE")}
          >
            <option value="">— Choisir le type —</option>
            <option value="INSPECTION">Inspection terrain (surveillance du chantier)</option>
            <option value="AUDIT_INTERNE">Audit interne (vérifie le système de management)</option>
          </select>
          <p className="text-[9px] text-slate-400 font-semibold ml-1">
            {typeVisite === "AUDIT_INTERNE"
              ? "Compte pour l'audit interne (§9.2) des 3 normes. Une fois par an, utilisez la Carte ISO comme grille pour auditer tout le système."
              : typeVisite === "INSPECTION"
                ? "Compte pour la surveillance (ISO 45001 §9.1.1), pas pour l'audit interne (§9.2)."
                : "Inspection : surveiller le chantier. Audit interne : vérifier que le système fonctionne."}
          </p>
        </div>

        <div className="space-y-1">
          <label className={labelCls}>Responsable de la zone auditée{typeVisite === "AUDIT_INTERNE" ? " *" : " (facultatif)"}</label>
          <input
            type="text"
            className={`${inputCls} placeholder:text-gray-400`}
            placeholder="Nom du chef de chantier ou du responsable"
            value={responsableZone}
            onChange={(e) => setResponsableZone(e.target.value)}
          />
          <p className="text-[9px] text-slate-400 font-semibold ml-1">Impartialité : on n'audite pas son propre travail (ISO 45001 §9.2.2 c).</p>
        </div>

        <div className="space-y-1">
          <label className={labelCls}>Date & Heure de Visite *</label>
          <input type="datetime-local" className={inputCls} value={date} onChange={(e) => setDate(e.target.value)} />
        </div>

        <div className="space-y-1">
          <label className={labelCls}>Objet de la visite *</label>
          <input type="text" className={inputCls} value={objet} onChange={(e) => setObjet(e.target.value)} />
        </div>

        <div className="space-y-1">
          <label className={labelCls}>Type de Travaux *</label>
          <input type="text" className={inputCls} value={travaux} onChange={(e) => setTravaux(e.target.value)} />
        </div>

        <div className="space-y-1 md:col-span-2">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1 flex items-center justify-between">
            <span>Critères et périmètre de l'audit{typeVisite === "AUDIT_INTERNE" ? " *" : " (facultatif)"}</span>
            <span className="text-[8px] text-slate-400 normal-case font-bold">ISO 45001 §9.2.2 b</span>
          </label>
          <input
            type="text"
            className={`${inputCls} placeholder:text-gray-400`}
            placeholder="Ce qu'on vérifie et par rapport à quoi (ex. soutènement du chantier 12 selon le mode opératoire)"
            value={objectifAudit}
            onChange={(e) => setObjectifAudit(e.target.value)}
          />
        </div>

        <div className="space-y-1 md:col-span-2">
          <label className="text-[9px] font-black text-gray-400 uppercase ml-1 flex items-center justify-between">
            <span>Résultats présentés aux travailleurs</span>
            <span className="text-[8px] text-slate-400 normal-case font-bold">ISO 45001 §9.2.2 d · à remplir quand c'est fait</span>
          </label>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <input
              type="date"
              aria-label="Date de présentation des résultats aux travailleurs"
              className={inputCls}
              value={resTravDate}
              onChange={(e) => setResTravDate(e.target.value)}
            />
            <input
              type="text"
              aria-label="Moyen de présentation des résultats aux travailleurs"
              className={`${inputCls} placeholder:text-gray-400`}
              placeholder="Comment (ex. causerie du poste 1)"
              value={resTravMoyen}
              onChange={(e) => setResTravMoyen(e.target.value)}
            />
          </div>
        </div>

        <div className="space-y-4 md:col-span-2 pt-4 border-t border-dashed border-gray-150">
          <div>
            <label className="text-[10px] font-black text-gray-400 uppercase tracking-widest block mb-1">
              Personnes rencontrées & Pointage de Sécurité (Challenge Homme du Mois)
            </label>
            <p className="text-[10px] text-slate-500 font-semibold mb-3">
              Le pointage est comptabilisé pour désigner "L'homme de Sécurité du Mois". Sélectionnez d'abord l'effectif, puis choisissez l'évaluation.
            </p>
          </div>

          <div className="space-y-2">
            <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider">
              Effectif du secteur {secteur ? `« ${secteur} »` : ""} ({localWorkers.length}) :
            </p>
            {!site || !secteur ? (
              <p className="text-[10px] text-slate-400 font-semibold italic">Choisissez le site et le secteur pour afficher l'effectif.</p>
            ) : localWorkers.length > 0 ? (
              <div className="flex flex-wrap gap-2">
                {localWorkers.map((w) => {
                  const isSelected = pointagesList.some((p) => p.travailleurId === w.id);
                  return (
                    <button
                      key={w.id}
                      type="button"
                      disabled={isSelected}
                      onClick={() => addPointage(w)}
                      className={`text-[10px] font-bold px-3 py-1.5 rounded-full border transition-all ${
                        isSelected
                          ? "bg-slate-100 border-slate-100 text-slate-300 cursor-not-allowed"
                          : "bg-white hover:bg-slate-50 border-slate-200 text-slate-700 active:scale-95"
                      }`}
                    >
                      + {w.prenom} {w.nom} ({w.matricule})
                    </button>
                  );
                })}
              </div>
            ) : (
              <p className="text-[10px] text-amber-600 font-semibold italic">
                Aucun effectif enregistré sur le secteur {secteur}. Utilisez la recherche ci-dessous.
              </p>
            )}
          </div>

          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-black text-slate-700 uppercase tracking-wider">
                Chercher un autre collaborateur {lockedSite ? "(votre site)" : "(tous sites)"}
              </span>
              <button
                type="button"
                onClick={() => setShowAllWorkersSearch(!showAllWorkersSearch)}
                className="text-[10px] text-hydro font-black uppercase hover:underline"
              >
                {showAllWorkersSearch ? "Masquer la recherche" : "Ouvrir la recherche"}
              </button>
            </div>

            {showAllWorkersSearch && (
              <div className="space-y-3">
                <input
                  type="text"
                  placeholder="Nom, prénom ou matricule..."
                  className="w-full bg-white border border-gray-200 rounded-xl px-4 py-2.5 text-xs font-semibold text-slate-800"
                  value={searchWorkerQuery}
                  onChange={(e) => setSearchWorkerQuery(e.target.value)}
                />
                {searchWorkerQuery.trim().length > 0 && (
                  <div className="bg-white border border-slate-100 rounded-xl divide-y divide-slate-50 shadow-sm max-h-40 overflow-y-auto">
                    {searchMatches.length === 0 ? (
                      <p className="p-3 text-center text-[10px] text-slate-400 font-medium">
                        Aucun collaborateur trouvé. Un collaborateur absent de la liste doit d'abord être créé dans Gestion Effectifs.
                      </p>
                    ) : (
                      searchMatches.map((w) => {
                        const isSelected = pointagesList.some((p) => p.travailleurId === w.id);
                        return (
                          <button
                            key={w.id}
                            type="button"
                            disabled={isSelected}
                            onClick={() => {
                              addPointage(w);
                              setSearchWorkerQuery("");
                            }}
                            className="w-full text-left p-3 hover:bg-slate-50 flex justify-between items-center transition-all disabled:opacity-40"
                          >
                            <div>
                              <p className="text-xs font-bold text-slate-800">{w.prenom} {w.nom}</p>
                              <p className="text-[9px] text-slate-400 font-semibold uppercase">{w.poste} • Site: {w.site} ({w.secteur || "—"})</p>
                            </div>
                            <span className="text-[10px] font-mono font-bold text-slate-400 bg-slate-50 px-2 py-0.5 rounded border border-slate-100">
                              {w.matricule}
                            </span>
                          </button>
                        );
                      })
                    )}
                  </div>
                )}
              </div>
            )}
          </div>

          {pointagesList.length > 0 && (
            <div className="space-y-3">
              <p className="text-[9px] font-black text-slate-400 uppercase tracking-wider pl-1">
                Collaborateurs audités & Pointage de Comportement ({pointagesList.length}) :
              </p>
              {pointagesList.map((p, idx) => {
                const resolvedW = (db.getTravailleurs() || []).find((w) => w.id === p.travailleurId);
                return (
                  <div key={p.travailleurId} className="bg-white p-4 rounded-2xl border border-gray-150/80 shadow-sm flex flex-col gap-3">
                    <div className="flex justify-between items-center bg-slate-50/50 p-2 rounded-xl border border-slate-100">
                      <div>
                        <span className="bg-[#e82127]/10 text-[#e82127] text-[9px] font-bold px-2 py-0.5 rounded-full uppercase mr-2 font-mono">
                          {p.matricule || "—"}
                        </span>
                        <span className="text-xs font-black text-slate-800 uppercase">{p.nomComplet}</span>
                        <span className="text-[10px] text-slate-400 italic font-medium ml-2">({resolvedW?.secteur || "—"})</span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setPointagesList(pointagesList.filter((_, i) => i !== idx))}
                        className="text-red-500 hover:text-red-700 text-xs font-bold px-2 py-1"
                      >
                        Retirer
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase">Esprit de Sécurité (Pointage) * :</label>
                        <select
                          className={`w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs font-bold text-slate-700 focus:ring-1 focus:ring-hydro ${attempted && !p.rating ? "border-amber-400" : "border-slate-200"}`}
                          value={p.rating}
                          onChange={(e) => {
                            const val = e.target.value;
                            const newList = [...pointagesList];
                            newList[idx] = { ...newList[idx], rating: val, point: AUDIT_POINTAGE_POINTS[val] ?? 0 };
                            setPointagesList(newList);
                          }}
                        >
                          <option value="">— Choisir —</option>
                          <option value="Excellent">Excellent (+1 point)</option>
                          <option value="Moyen">Moyen (+0 points)</option>
                          <option value="Avertissement verbal">Avertissement verbal (-1 point)</option>
                          <option value="Avertissement écrit">Avertissement écrit (-2 points)</option>
                        </select>
                      </div>
                      <div className="space-y-1">
                        <label className="text-[9px] font-black text-slate-400 uppercase">
                          Explication (Motif){p.point < 0 ? " * obligatoire" : ""} :
                        </label>
                        <input
                          type="text"
                          placeholder="Explications / circonstances observées"
                          className={`w-full bg-slate-50 border rounded-xl px-3 py-2 text-xs font-bold text-slate-800 placeholder:text-slate-400 focus:ring-1 focus:ring-hydro ${p.point < 0 && !p.explanation.trim() ? "border-rose-300" : "border-slate-200"}`}
                          value={p.explanation}
                          onChange={(e) => {
                            const newList = [...pointagesList];
                            newList[idx] = { ...newList[idx], explanation: e.target.value };
                            setPointagesList(newList);
                          }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {pointagesList.length === 0 && (
            <div className="space-y-1 bg-slate-50/60 p-4 rounded-2xl border border-slate-100">
              <label className="text-[9px] font-black text-slate-500 uppercase ml-1">Personnes rencontrées (texte libre, si non pointées)</label>
              <input
                type="text"
                className="w-full bg-white border border-gray-150 rounded-xl px-4 py-3 text-xs font-semibold text-slate-700 focus:outline-none"
                value={personnes}
                onChange={(e) => setPersonnes(e.target.value)}
              />
            </div>
          )}
        </div>
      </div>

      {/* Checklist section */}
      <div className="space-y-6 pt-4 border-t border-gray-100">
        <h4 className="text-xs font-black text-gray-800 uppercase tracking-widest pl-1 border-l-4 border-hydro ml-1">
          Grille d'Évaluation Opérationnelle
        </h4>

        {sections.length === 0 ? (
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-center py-6 bg-slate-50 rounded-2xl">
            {!site || !portee
              ? "Choisissez le site et la portée pour charger la grille de contrôle."
              : "Aucune grille de contrôle configurée pour ce site et cette portée (Paramètres)."}
          </p>
        ) : chs.length === 0 ? (
          <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider text-center py-6 bg-slate-50 rounded-2xl">
            Saisissez le ou les chantiers d'inspection pour évaluer la grille.
          </p>
        ) : (
          <div className="space-y-8">
            {sections.map((section, sIdx) => (
              <div key={sIdx} className="space-y-4 bg-slate-50 p-5 rounded-3xl border border-slate-100">
                <p className="text-[10px] font-black text-hydro uppercase tracking-widest px-1 ml-1">{section.title}</p>

                {chs.length === 1 ? (
                  <div className="space-y-3">
                    {section.items.map((item, iIdx) => {
                      const cell = getCellStatus(item, chs[0]);
                      return (
                        <div key={iIdx} className="bg-white p-5 rounded-3xl border border-gray-150/80 space-y-3 shadow-sm">
                          <span className="text-xs font-black text-slate-800 uppercase tracking-tight block">{item.label}</span>
                          <CellEditor
                            statut={cell.statut}
                            commentaire={cell.commentaire}
                            hintConforme={item.conformeDefault}
                            hintEcart={item.ecartDefault}
                            missing={attempted}
                            onStatut={(s) => setCell(sIdx, iIdx, chs[0], { statut: s })}
                            onComment={(t) => setCell(sIdx, iIdx, chs[0], { commentaire: t })}
                          />
                        </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-gray-150 rounded-3xl bg-white shadow-sm">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="bg-slate-100/80 border-b border-gray-200">
                          <th className="p-4 text-[10px] font-black text-slate-700 uppercase tracking-wider min-w-[260px]">Point de Contrôle</th>
                          {chs.map((ch) => (
                            <th key={ch} className="p-4 text-[10px] font-black text-rose-700 uppercase tracking-wider text-center min-w-[200px] border-l border-gray-150 bg-rose-50/20">
                              Chantier : {ch}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-150">
                        {section.items.map((item, iIdx) => (
                          <tr key={iIdx} className="hover:bg-slate-50/50 transition">
                            <td className="p-4 align-middle">
                              <div className="text-xs font-black text-slate-800 uppercase tracking-tight">{item.label}</div>
                            </td>
                            {chs.map((ch) => {
                              const cell = getCellStatus(item, ch);
                              return (
                                <td key={ch} className="p-3 align-middle border-l border-gray-150 bg-slate-50/20">
                                  <CellEditor
                                    statut={cell.statut}
                                    commentaire={cell.commentaire}
                                    hintConforme={item.conformeDefault}
                                    hintEcart={item.ecartDefault}
                                    missing={attempted}
                                    onStatut={(s) => setCell(sIdx, iIdx, ch, { statut: s })}
                                    onComment={(t) => setCell(sIdx, iIdx, ch, { commentaire: t })}
                                  />
                                </td>
                              );
                            })}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Plans d'action des écarts critiques */}
      {pendingCapas.length > 0 && (
        <div className="space-y-4 pt-4 border-t border-gray-100">
          <div>
            <h4 className="text-xs font-black text-rose-700 uppercase tracking-widest pl-1 border-l-4 border-rose-500 ml-1">
              Plans d'action — écarts critiques ({pendingCapas.length})
            </h4>
            <p className="text-[10px] text-slate-500 font-semibold mt-2">
              Un plan d'action est créé pour chaque écart critique. Désignez le responsable et le délai.
            </p>
          </div>
          <div className="space-y-3">
            {pendingCapas.map((r) => {
              const inp = capaInputs[r.id] || { responsable: "", delai: "" };
              return (
                <div key={r.id} className="bg-rose-50/40 border border-rose-100 rounded-2xl p-4 grid grid-cols-1 md:grid-cols-3 gap-3 items-end">
                  <div>
                    <p className="text-[10px] font-black text-slate-800 uppercase">{r.label}</p>
                    <p className="text-[9px] font-bold text-rose-600 uppercase">Chantier {r.ch}</p>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase">Responsable *</label>
                    <input
                      type="text"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                      value={inp.responsable}
                      onChange={(e) => setCapaInputs({ ...capaInputs, [r.id]: { ...inp, responsable: e.target.value } })}
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[9px] font-black text-slate-400 uppercase">Délai *</label>
                    <input
                      type="date"
                      className="w-full bg-white border border-slate-200 rounded-xl px-3 py-2 text-xs font-bold text-slate-800"
                      value={inp.delai}
                      onChange={(e) => setCapaInputs({ ...capaInputs, [r.id]: { ...inp, delai: e.target.value } })}
                    />
                  </div>
                </div>
              );
            })}
          </div>
          {pendingCapas.length > 1 && (
            <button
              type="button"
              onClick={() => {
                const first = capaInputs[pendingCapas[0].id] || { responsable: "", delai: "" };
                const next = { ...capaInputs };
                pendingCapas.forEach((r) => { next[r.id] = { ...first }; });
                setCapaInputs(next);
              }}
              className="text-[10px] text-hydro font-black uppercase hover:underline cursor-pointer"
            >
              Appliquer la première ligne à tous les écarts critiques
            </button>
          )}
        </div>
      )}

      {error && (
        <div ref={errorRef} className="p-4 bg-rose-50 border border-rose-200 rounded-2xl text-[11px] font-bold text-rose-800 flex items-start gap-2">
          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <button
        type="button"
        onClick={handleSave}
        disabled={saving}
        className="w-full py-5 bg-hydro text-white font-black rounded-3xl shadow-xl uppercase tracking-[0.2em] hover:bg-hydro-dark active:scale-95 cursor-pointer transition-all text-xs disabled:opacity-60 disabled:cursor-not-allowed"
      >
        {isEdit ? "Enregistrer les modifications" : "Valider et Enregistrer le Rapport de Visite"}
      </button>
    </div>
  );
}
