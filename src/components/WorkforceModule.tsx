import React, { useState, useEffect, useMemo, useRef } from "react";
import {
  Users, UserPlus, Search, Trash2, Edit, X, Plus, ShieldCheck, AlertTriangle, Stethoscope, Award, History,
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Site, Travailleur, Habilitation, SuiviMedicalTravailleur } from "../types";
import { db } from "../lib/db";
import { Pagination } from "./CommonUI";
import { sanitizeInput } from "../lib/security";
import { getTodayLocalDateString, getCurrentLocalDateTimeString } from "../lib/dateUtils";
import bannerExcellence from "../assets/images/Banner excellence.jpg";
import { seesAllSites, canWriteData } from "../lib/permissions";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
const HAB_TYPES: Habilitation["type"][] = [
  "ÉLECTRIQUE", "TRAVAIL EN HAUTEUR", "CONDUITE ENGINS", "ESPACE CONFINÉ", "PREMIERS SECOURS",
];
const FONCTIONS = [
  "Chef de poste", "Mineur", "Aide mineur", "Pompiste", "Conducteur d'engin", "Mécanicien", "Chaudronnier",
  "Électricien", "Treuilliste", "Ouvrier", "Magasinier", "Responsable de chantier", "Secrétaire de chantier",
  "Boutefeu", "Boutefeu gardien de dépôt explosifs",
];
const APTITUDES: { value: SuiviMedicalTravailleur["statutAptitude"]; label: string }[] = [
  { value: "APTE", label: "Apte" },
  { value: "APTE_AVEC_RESTRICTION", label: "Apte avec restriction" },
  { value: "INAPTE_TEMPORAIRE", label: "Inapte temporaire" },
  { value: "INAPTE_DEFINITIF", label: "Inapte définitif" },
];

const isAdminUser = (u: any) =>
  seesAllSites(u);

// Recherche insensible aux accents et à la casse
const normText = (s: string) =>
  (s || "").normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase().trim().replace(/\s+/g, " ");

// Majuscule en début de chaque mot (tirets et apostrophes compris) : "jean-pierre" -> "Jean-Pierre"
const capitalizeName = (s: string) =>
  (s || "").trim().replace(/\s+/g, " ").toLowerCase()
    .replace(/(^|[\s\-'’])(\p{L})/gu, (_m, sep, ch) => sep + ch.toUpperCase());

const inputCls =
  "w-full bg-gray-50 border border-gray-100 rounded-2xl px-5 py-4 text-sm font-bold text-slate-800 focus:outline-none focus:border-slate-300";
const labelCls = "text-[9px] font-black text-slate-400 uppercase ml-1 block mb-1";

interface WorkerForm {
  id?: string;
  nom: string;
  prenom: string;
  matricule: string;
  poste: string; // « Fonction » (liste fixe) — champ conservé sous le nom `poste` pour les autres modules
}
const emptyForm: WorkerForm = { nom: "", prenom: "", matricule: "", poste: "" };

export function WorkforceModule({
  initialSearch = "",
  onClearSearch,
}: {
  initialSearch?: string;
  onClearSearch?: () => void;
}) {
  const currentUser = db.getCurrentUser();
  const isAdmin = isAdminUser(currentUser);
  const lockedSite: string =
    !isAdmin && currentUser?.site && currentUser.site !== "TOUS" ? currentUser.site : "";

  const [filterSite, setFilterSite] = useState<Site>(((lockedSite || "SMI") as Site));
  const effectiveSite = (lockedSite || filterSite) as Site;
  const [search, setSearch] = useState(initialSearch);
  const [workers, setWorkers] = useState<Travailleur[]>(db.getTravailleurs());

  const [form, setForm] = useState<WorkerForm | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [dupWarning, setDupWarning] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<{ worker: Travailleur; links: string[] } | null>(null);
  const [dossierId, setDossierId] = useState<string | null>(null);
  const [tab, setTab] = useState<"points" | "discipline" | "habilitations">("points");

  const [toast, setToast] = useState<{ text: string; type: "success" | "error" } | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (text: string, type: "success" | "error" = "success") => {
    setToast({ text, type });
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 4000);
  };
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  // Synchronisation avec la base locale (abonnement correctement libéré)
  useEffect(() => {
    const refresh = () => setWorkers(db.getTravailleurs());
    const unsubscribe = db.onChange(refresh);
    return () => { if (typeof unsubscribe === "function") unsubscribe(); };
  }, []);

  // Recherche venant d'une autre page : appliquée uniquement quand elle change
  useEffect(() => {
    if (!initialSearch) return;
    setSearch(initialSearch);
    if (lockedSite) return;
    const target = normText(initialSearch);
    const found = db.getTravailleurs().find(
      (w) => normText(`${w.prenom} ${w.nom}`) === target || normText(`${w.nom} ${w.prenom}`) === target,
    );
    if (found && found.site) setFilterSite(found.site as Site);
  }, [initialSearch]); // eslint-disable-line react-hooks/exhaustive-deps

  const siteWorkers = useMemo(() => workers.filter((w) => w.site === effectiveSite), [workers, effectiveSite]);
  const q = normText(search);
  const filtered = useMemo(
    () =>
      siteWorkers
        .filter((w) => !q || normText(`${w.prenom} ${w.nom} ${w.nom} ${w.poste} ${w.matricule}`).includes(q))
        .sort((a, b) => (a.nom || "").localeCompare(b.nom || "", "fr") || (a.prenom || "").localeCompare(b.prenom || "", "fr")),
    [siteWorkers, q],
  );
  const dossierWorker = dossierId ? workers.find((w) => w.id === dossierId) || null : null;

  // ───────── Ajout / modification ─────────
  const openAdd = () => { setForm({ ...emptyForm }); setFormError(null); setDupWarning(null); };
  const openEdit = (w: Travailleur) => {
    setForm({ id: w.id, nom: w.nom || "", prenom: w.prenom || "", matricule: w.matricule || "", poste: w.poste || "" });
    setFormError(null); setDupWarning(null);
  };
  const updateForm = (patch: Partial<WorkerForm>) => {
    setForm((f) => (f ? { ...f, ...patch } : f));
    setDupWarning(null);
  };

  const handleSave = async () => {
    if (!form || saving) return;
    const nom = sanitizeInput(form.nom).trim().replace(/\s+/g, " ").toUpperCase();
    const prenom = capitalizeName(sanitizeInput(form.prenom));
    const matricule = sanitizeInput(form.matricule).trim();
    const poste = form.poste.trim();

    if (!nom || !prenom || !matricule || !poste) {
      setFormError("Nom, prénom, matricule et fonction sont obligatoires.");
      return;
    }
    const all = db.getTravailleurs();
    const sameMat = all.find((w) => w.id !== form.id && normText(w.matricule) === normText(matricule));
    if (sameMat) {
      setFormError(`Ce matricule est déjà utilisé par ${sameMat.prenom} ${sameMat.nom} (${sameMat.site}).`);
      return;
    }
    const editedSite = form.id ? (all.find((w) => w.id === form.id)?.site || effectiveSite) : effectiveSite;
    const sameName = all.find(
      (w) => w.id !== form.id && w.site === editedSite && normText(w.nom) === normText(nom) && normText(w.prenom) === normText(prenom),
    );
    if (sameName && !dupWarning) {
      setDupWarning(`Un collaborateur « ${sameName.prenom} ${sameName.nom} » (matricule ${sameName.matricule}) existe déjà sur ${editedSite}. Cliquez à nouveau pour confirmer qu'il s'agit d'une autre personne.`);
      return;
    }
    setFormError(null);
    setSaving(true);
    try {
      if (form.id) {
        await db.updateTravailleur(form.id, { nom, prenom, matricule, poste });
        showToast("Fiche mise à jour.");
      } else {
        const worker: Travailleur = {
          id: crypto.randomUUID(),
          nom, prenom, matricule, poste,
          site: effectiveSite,
          actif: true,
          points: 0,
          pointsExplanations: [],
        };
        await db.addTravailleur(worker);
        showToast("Collaborateur enregistré.");
      }
      setForm(null);
    } catch (err) {
      console.warn("[Effectifs] enregistrement impossible", err);
      setFormError("L'enregistrement a échoué (erreur réseau ou droits insuffisants). Vos saisies sont conservées : réessayez.");
    } finally {
      setSaving(false);
    }
  };

  // ───────── Actif / suppression ─────────
  const toggleActif = async (w: Travailleur) => {
    try {
      await db.updateTravailleur(w.id, { actif: w.actif === false });
    } catch (err) {
      console.warn("[Effectifs] changement de statut impossible", err);
      showToast("Échec : le statut n'a pas été modifié.");
      return;
    }
    showToast(w.actif === false ? "Collaborateur réactivé." : "Collaborateur passé en inactif.");
  };

  const findLinks = (w: Travailleur): string[] => {
    const full = [normText(`${w.prenom} ${w.nom}`), normText(`${w.nom} ${w.prenom}`)];
    const nameMatch = (n?: string) => !!n && full.includes(normText(n));
    const links: string[] = [];
    const nAud = db.getAudits().filter((a) => (a.pointages || []).some((p) => p.travailleurId === w.id)).length;
    if (nAud) links.push(`${nAud} visite(s) de terrain (pointage)`);
    const nAv = db.getAllAvertissements().filter((a) => a.travailleurId === w.id || (!a.travailleurId && nameMatch(a.nom))).length;
    if (nAv) links.push(`${nAv} rappel(s) à l'ordre / avertissement(s)`);
    const nEv = db.getEvenements().filter(
      (e) => e.travailleurId === w.id || (!e.travailleurId && e.site === w.site && full.includes(normText(`${e.prenom} ${e.nom}`))),
    ).length;
    if (nEv) links.push(`${nEv} événement(s)`);
    return links;
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const ok = await db.removeTravailleur(deleteTarget.worker.id);
    if (ok) {
      showToast("Collaborateur supprimé.");
      if (dossierId === deleteTarget.worker.id) setDossierId(null);
      setDeleteTarget(null);
    } else {
      showToast("Suppression impossible : appareil hors ligne ou refusée par le serveur. Réessayez en ligne.", "error");
    }
  };

  // ───────── Rendu ─────────
  return (
    <div className="space-y-6 pb-24 font-sans">
      {toast && (
        <div className={`fixed top-6 right-6 z-[100] px-5 py-3 rounded-2xl shadow-xl text-xs font-black text-white max-w-sm ${toast.type === "error" ? "bg-rose-600" : "bg-emerald-600"}`}>
          {toast.text}
        </div>
      )}

      <div
        className="p-6 rounded-[2rem] border border-[#D4AF37]/40 flex flex-col md:flex-row md:items-center justify-between gap-4 relative overflow-hidden shadow-md"
        style={{ backgroundImage: `url(${bannerExcellence})`, backgroundSize: "cover", backgroundPosition: "left center" }}
      >
        <div className="flex items-center gap-3.5 relative z-10">
          <div className="p-3 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] backdrop-blur-md">
            <Users className="w-6 h-6" />
          </div>
          <div>
            <h2 className="text-xl font-black text-white uppercase tracking-wider [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              Gestion des Effectifs
            </h2>
            <p className="text-[11px] font-bold uppercase tracking-widest text-amber-200/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Liste du personnel • pointage & liaison aux opérations
            </p>
          </div>
        </div>
        {canWriteData(db.getCurrentUser()) && <button
          onClick={openAdd}
          className="flex items-center gap-2 px-5 py-3 bg-white/90 hover:bg-white text-slate-900 border border-[#D4AF37]/40 rounded-xl font-black text-[10px] uppercase tracking-wider shadow-sm transition-all"
        >
          <UserPlus className="w-4 h-4 text-[#B8960C]" />
          <span>Nouveau collaborateur</span>
        </button>}
      </div>

      <div className="bg-white p-6 rounded-[2.5rem] shadow-sm border border-slate-100 space-y-4">
        {isAdmin && (
          <div className="flex gap-2 overflow-x-auto pb-2">
            {SITES.map((s) => (
              <button
                key={s}
                onClick={() => setFilterSite(s)}
                className={`px-6 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-widest border transition-all ${effectiveSite === s ? "bg-slate-900 border-slate-900 text-white shadow-md" : "bg-white border-slate-100 text-slate-400"}`}
              >
                {s}
              </button>
            ))}
          </div>
        )}
        {!isAdmin && (
          <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Chantier : {effectiveSite}</p>
        )}
        <div className="relative">
          <Search className="absolute left-5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
          <input
            type="text"
            placeholder="Rechercher par nom, prénom, fonction ou matricule..."
            className="w-full bg-slate-50 border-transparent rounded-2xl pl-14 pr-24 py-5 text-[10px] font-black uppercase tracking-widest text-slate-900 placeholder:text-slate-300"
            value={search}
            onChange={(e) => {
              setSearch(e.target.value);
              if (e.target.value === "" && onClearSearch) onClearSearch();
            }}
          />
          {search && (
            <button
              onClick={() => { setSearch(""); onClearSearch && onClearSearch(); }}
              className="absolute right-5 top-1/2 -translate-y-1/2 font-black text-[9px] bg-rose-50 text-rose-600 px-3.5 py-2 rounded-xl uppercase tracking-wider hover:bg-rose-100"
            >
              Effacer
            </button>
          )}
        </div>
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
          {filtered.length} collaborateur(s){search ? " trouvé(s)" : ""} • {siteWorkers.filter((w) => w.actif !== false).length} actif(s)
        </p>
      </div>

      <React.Fragment key={`${effectiveSite}|${q}`}>
        <Pagination
          items={filtered}
          itemsPerPage={20}
          noItemsMessage={siteWorkers.length === 0 ? `Aucun collaborateur enregistré sur ${effectiveSite}` : "Aucun résultat"}
          renderItem={(w: Travailleur) => {
            const pts = w.points || 0;
            return (
              <div
                key={w.id}
                className={`bg-white rounded-3xl border border-slate-100 shadow-sm p-5 flex flex-wrap items-center justify-between gap-4 mb-3 ${w.actif === false ? "opacity-60" : ""}`}
              >
                <button onClick={() => { setDossierId(w.id); setTab("points"); }} className="text-left flex-1 min-w-[200px]">
                  <p className="text-sm font-black text-slate-900 uppercase tracking-tight">
                    {w.prenom} {w.nom}
                    {w.actif === false && (
                      <span className="ml-2 text-[8px] bg-slate-200 text-slate-600 px-2 py-0.5 rounded-md">INACTIF</span>
                    )}
                  </p>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                    {w.matricule} • {w.poste}
                  </p>
                </button>
                <div className="text-right">
                  <p className="text-lg font-black text-slate-900 leading-none">{pts > 0 ? `+${pts}` : pts}</p>
                  <p className="text-[8px] font-black text-slate-400 uppercase tracking-widest">points</p>
                </div>
                <div className="flex items-center gap-2">
                  <button onClick={() => { setDossierId(w.id); setTab("points"); }} className="px-4 py-2 rounded-xl bg-slate-900 text-white text-[9px] font-black uppercase tracking-wider">
                    Dossier
                  </button>
                  {canWriteData(db.getCurrentUser()) && <button onClick={() => openEdit(w)} title="Modifier" className="p-2.5 rounded-xl bg-amber-50 text-amber-700 hover:bg-amber-100">
                    <Edit className="w-4 h-4" />
                  </button>}
                  <button onClick={() => toggleActif(w)} className="px-3 py-2 rounded-xl bg-slate-100 text-slate-600 text-[9px] font-black uppercase tracking-wider hover:bg-slate-200">
                    {w.actif === false ? "Réactiver" : "Inactif"}
                  </button>
                  {isAdmin && (
                    (canWriteData(db.getCurrentUser()) && <button
                      onClick={() => setDeleteTarget({ worker: w, links: findLinks(w) })}
                      title="Supprimer"
                      className="p-2.5 rounded-xl bg-rose-50 text-rose-600 hover:bg-rose-100"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>)
                  )}
                </div>
              </div>
            );
          }}
        />
      </React.Fragment>

      {/* FORMULAIRE AJOUT / MODIFICATION */}
      <AnimatePresence>
        {form && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4">
            <div className="max-w-xl mx-auto mt-10 bg-white rounded-[2rem] shadow-2xl p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">
                  {form.id ? "Modifier la fiche" : `Nouveau collaborateur • ${effectiveSite}`}
                </h3>
                <button onClick={() => setForm(null)} className="p-2 rounded-full bg-slate-100"><X className="w-4 h-4" /></button>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className={labelCls}>Prénom *</label>
                  <input className={inputCls} value={form.prenom} onChange={(e) => updateForm({ prenom: e.target.value })} data-testid="wf-prenom" />
                </div>
                <div>
                  <label className={labelCls}>Nom *</label>
                  <input className={inputCls} value={form.nom} onChange={(e) => updateForm({ nom: e.target.value })} data-testid="wf-nom" />
                </div>
                <div>
                  <label className={labelCls}>Matricule *</label>
                  <input className={inputCls} value={form.matricule} onChange={(e) => updateForm({ matricule: e.target.value })} data-testid="wf-matricule" />
                </div>
                <div>
                  <label className={labelCls}>Fonction *</label>
                  <select className={inputCls} value={form.poste} onChange={(e) => updateForm({ poste: e.target.value })} data-testid="wf-poste">
                    <option value="">-- Choisir --</option>
                    {form.poste && !FONCTIONS.includes(form.poste) && <option value={form.poste}>{form.poste}</option>}
                    {FONCTIONS.map((f) => <option key={f} value={f}>{f}</option>)}
                  </select>
                </div>
              </div>
              {formError && <p className="text-xs font-bold text-rose-600 bg-rose-50 rounded-xl px-4 py-3" data-testid="wf-error">{formError}</p>}
              {dupWarning && <p className="text-xs font-bold text-amber-700 bg-amber-50 rounded-xl px-4 py-3" data-testid="wf-dup">{dupWarning}</p>}
              <button
                onClick={handleSave}
                disabled={saving}
                className="w-full py-4 bg-slate-900 text-white font-black rounded-2xl uppercase tracking-widest text-xs disabled:opacity-50"
                data-testid="wf-save"
              >
                {dupWarning ? "Confirmer l'enregistrement" : "Enregistrer"}
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* SUPPRESSION */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[60] bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-[2rem] shadow-2xl max-w-md w-full p-6 space-y-4">
            <h3 className="text-base font-black uppercase text-slate-900">
              {deleteTarget.worker.prenom} {deleteTarget.worker.nom}
            </h3>
            {deleteTarget.links.length > 0 ? (
              <>
                <p className="text-xs font-bold text-slate-600" data-testid="wf-delete-blocked">
                  Suppression impossible : ce collaborateur est lié à {deleteTarget.links.join(", ")}. Pour ne pas casser l'historique, passez-le en « Inactif ».
                </p>
                <div className="flex gap-2">
                  {deleteTarget.worker.actif !== false && (
                    <button
                      onClick={async () => { await toggleActif(deleteTarget.worker); setDeleteTarget(null); }}
                      className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase"
                    >
                      Passer en inactif
                    </button>
                  )}
                  <button onClick={() => setDeleteTarget(null)} className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl text-[10px] font-black uppercase">Fermer</button>
                </div>
              </>
            ) : (
              <>
                <p className="text-xs font-bold text-slate-600">Supprimer définitivement ce collaborateur ? Cette action est irréversible.</p>
                <div className="flex gap-2">
                  <button onClick={confirmDelete} className="flex-1 py-3 bg-rose-600 text-white rounded-xl text-[10px] font-black uppercase" data-testid="wf-confirm-delete">Supprimer</button>
                  <button onClick={() => setDeleteTarget(null)} className="flex-1 py-3 bg-slate-100 text-slate-700 rounded-xl text-[10px] font-black uppercase">Annuler</button>
                </div>
              </>
            )}
          </div>
        </div>
      )}

      {/* DOSSIER */}
      <AnimatePresence>
        {dossierWorker && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 overflow-y-auto bg-black/60 p-4">
            <div className="max-w-2xl mx-auto mt-8 bg-white rounded-[2rem] shadow-2xl p-6 space-y-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-black uppercase tracking-tight text-slate-900">
                    {dossierWorker.prenom} {dossierWorker.nom}
                  </h3>
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mt-1">
                    {dossierWorker.matricule} • {dossierWorker.poste} • {dossierWorker.site}
                  </p>
                </div>
                <button onClick={() => setDossierId(null)} className="p-2 rounded-full bg-slate-100" data-testid="wf-close-dossier"><X className="w-4 h-4" /></button>
              </div>
              <div className="flex bg-slate-100 p-1 rounded-2xl">
                {([
                  ["points", "Points"],
                  ["discipline", "Discipline"],
                  ["habilitations", "Habilitations & aptitude"],
                ] as const).map(([k, label]) => (
                  <button
                    key={k}
                    onClick={() => setTab(k)}
                    className={`flex-1 py-2.5 rounded-xl text-[9px] font-black uppercase tracking-wider ${tab === k ? "bg-slate-900 text-white" : "text-slate-500"}`}
                  >
                    {label}
                  </button>
                ))}
              </div>
              {tab === "points" && <PointsTab worker={dossierWorker} showToast={showToast} />}
              {tab === "discipline" && <DisciplineTab worker={dossierWorker} />}
              {tab === "habilitations" && <HabilitationsTab worker={dossierWorker} showToast={showToast} />}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ───────────────────────── Onglet Points ─────────────────────────
function PointsTab({ worker, showToast }: { worker: Travailleur; showToast: (t: string, ty?: "success" | "error") => void }) {
  const [delta, setDelta] = useState<number>(1);
  const [motif, setMotif] = useState("");
  const [err, setErr] = useState<string | null>(null);
  const pts = worker.points || 0;
  const history = [...(worker.pointsExplanations || [])].reverse();

  const submit = async () => {
    const text = sanitizeInput(motif).trim();
    if (!text) { setErr("Le motif est obligatoire."); return; }
    const user = db.getCurrentUser();
    const auteur = (user?.name || "").trim();
    if (!auteur) { setErr("Utilisateur non identifié : reconnectez-vous."); return; }
    setErr(null);
    try {
      await db.addWorkerPointage(worker.id, {
        date: getCurrentLocalDateTimeString(),
        point: delta,
        rating: "Ajustement manuel",
        explanation: text,
        auditeur: auteur,
      });
    } catch (e) {
      setErr("Enregistrement impossible : droits insuffisants ou erreur réseau.");
      return;
    }
    setMotif("");
    showToast("Points mis à jour.");
  };

  return (
    <div className="space-y-5">
      <div className="bg-slate-50 rounded-2xl p-5 flex items-center justify-between">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">Total points</p>
        <p className="text-3xl font-black text-slate-900" data-testid="wf-points">{pts > 0 ? `+${pts}` : pts}</p>
      </div>
      <div className="border border-slate-100 rounded-2xl p-4 space-y-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500">Ajustement manuel</p>
        <div className="flex gap-2">
          {[-2, -1, 1, 2].map((d) => (
            <button
              key={d}
              onClick={() => setDelta(d)}
              className={`flex-1 py-2.5 rounded-xl text-xs font-black border ${delta === d ? "bg-slate-900 text-white border-slate-900" : "bg-white text-slate-500 border-slate-200"}`}
              data-testid={`wf-delta-${d}`}
            >
              {d > 0 ? `+${d}` : d}
            </button>
          ))}
        </div>
        <textarea
          className={inputCls}
          rows={2}
          placeholder="Motif (obligatoire)"
          value={motif}
          onChange={(e) => setMotif(e.target.value)}
          data-testid="wf-motif"
        />
        {err && <p className="text-xs font-bold text-rose-600" data-testid="wf-points-error">{err}</p>}
        <button onClick={submit} className="w-full py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest" data-testid="wf-apply">
          Appliquer
        </button>
      </div>
      <div className="space-y-2">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2"><History className="w-3.5 h-3.5" /> Historique</p>
        {history.length === 0 && <p className="text-xs text-slate-400 font-bold">Aucun mouvement de points.</p>}
        {history.map((h, i) => (
          <div key={i} className="flex items-start justify-between gap-3 bg-white border border-slate-100 rounded-xl p-3">
            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800">{h.explanation}</p>
              <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">
                {(h.date || "").slice(0, 10)} • {h.rating}{h.auditeur ? ` • ${h.auditeur}` : ""}
              </p>
            </div>
            <span className="text-sm font-black text-slate-900 shrink-0">{h.point > 0 ? `+${h.point}` : h.point}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

// ───────────────────────── Onglet Discipline ─────────────────────────
function DisciplineTab({ worker }: { worker: Travailleur }) {
  const names = [normText(`${worker.prenom} ${worker.nom}`), normText(`${worker.nom} ${worker.prenom}`)];
  const list = db
    .getAvertissements()
    .filter((a) => a.travailleurId === worker.id || (!a.travailleurId && names.includes(normText(a.nom))))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));
  return (
    <div className="space-y-2">
      {list.length === 0 && <p className="text-xs text-slate-400 font-bold">Aucun rappel à l'ordre ni avertissement enregistré.</p>}
      {list.map((a) => (
        <div key={a.id} className="bg-white border border-slate-100 rounded-xl p-3 flex items-start gap-3">
          <AlertTriangle className="w-4 h-4 text-amber-500 mt-0.5 shrink-0" />
          <div className="min-w-0">
            <p className="text-xs font-bold text-slate-800">{a.manquement}</p>
            <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">
              {(a.date || "").slice(0, 10)}{a.ref ? ` • ${a.ref}` : ""}{a.niveau ? ` • ${String(a.niveau).replace(/_/g, " ")}` : ""}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
}

// ───────────────────────── Onglet Habilitations & aptitude ─────────────────────────
function HabilitationsTab({ worker, showToast }: { worker: Travailleur; showToast: (t: string, ty?: "success" | "error") => void }) {
  const today = getTodayLocalDateString();
  const habs = worker.habilitations || [];

  const [hType, setHType] = useState<Habilitation["type"]>(HAB_TYPES[0]);
  const [hObt, setHObt] = useState("");
  const [hExp, setHExp] = useState("");
  const [hErr, setHErr] = useState<string | null>(null);
  const [removeIdx, setRemoveIdx] = useState<number | null>(null);

  const sm = worker.suiviMedical;
  const [statut, setStatut] = useState<SuiviMedicalTravailleur["statutAptitude"]>(sm?.statutAptitude || "APTE");
  const [lastVisit, setLastVisit] = useState(sm?.dateDerniereVisite || "");
  const [nextVisit, setNextVisit] = useState(sm?.dateProchaineVisite || "");
  const [medecin, setMedecin] = useState(sm?.medecinTravail || "");
  const [risque, setRisque] = useState(!!sm?.posteRisqueRenforce);
  const [mErr, setMErr] = useState<string | null>(null);
  const [clearAsk, setClearAsk] = useState(false);

  const addHab = async () => {
    if (!hObt) { setHErr("La date d'obtention est obligatoire."); return; }
    if (hExp && hExp < hObt) { setHErr("La date d'expiration ne peut pas précéder la date d'obtention."); return; }
    setHErr(null);
    const entry: Habilitation = { type: hType, dateObtention: hObt, dateExpiration: hExp };
    try { await db.updateTravailleur(worker.id, { habilitations: [...habs, entry] }); }
    catch (e) { setHErr("Enregistrement impossible : droits insuffisants ou erreur réseau."); return; }
    setHObt(""); setHExp("");
    showToast("Habilitation ajoutée.");
  };
  const removeHab = async (idx: number) => {
    try { await db.updateTravailleur(worker.id, { habilitations: habs.filter((_, i) => i !== idx) }); }
    catch (e) { setRemoveIdx(null); showToast("Suppression impossible : droits insuffisants ou erreur réseau."); return; }
    setRemoveIdx(null);
    showToast("Habilitation retirée.");
  };

  const saveMedical = async () => {
    if (!lastVisit || !nextVisit) { setMErr("Les dates de dernière et de prochaine visite sont obligatoires."); return; }
    if (nextVisit < lastVisit) { setMErr("La prochaine visite ne peut pas précéder la dernière."); return; }
    setMErr(null);
    const suivi: SuiviMedicalTravailleur = {
      statutAptitude: statut,
      dateDerniereVisite: lastVisit,
      dateProchaineVisite: nextVisit,
      ...(medecin.trim() ? { medecinTravail: sanitizeInput(medecin).trim() } : {}),
      ...(risque ? { posteRisqueRenforce: true } : {}),
    };
    try { await db.updateTravailleur(worker.id, { suiviMedical: suivi }); }
    catch (e) { setMErr("Enregistrement impossible : droits insuffisants ou erreur réseau."); return; }
    showToast("Aptitude médicale enregistrée.");
  };
  const clearMedical = async () => {
    try { await db.updateTravailleur(worker.id, { suiviMedical: undefined }); }
    catch (e) { setClearAsk(false); showToast("Action impossible : droits insuffisants ou erreur réseau."); return; }
    setLastVisit(""); setNextVisit(""); setMedecin(""); setRisque(false); setStatut("APTE"); setClearAsk(false);
    showToast("Aptitude médicale effacée.");
  };

  return (
    <div className="space-y-6">
      <p className="text-[10px] font-bold text-slate-400 leading-relaxed">
        Saisie manuelle : ces informations alimentent les indicateurs ISO 45001 de la plateforme. Rien n'est pré-rempli.
      </p>

      <div className="space-y-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2"><Award className="w-3.5 h-3.5" /> Habilitations</p>
        {habs.length === 0 && <p className="text-xs text-slate-400 font-bold">Aucune habilitation saisie.</p>}
        {habs.map((h, i) => {
          const expired = !!h.dateExpiration && h.dateExpiration.slice(0, 10) < today;
          return (
            <div key={i} className="bg-white border border-slate-100 rounded-xl p-3 flex items-center justify-between gap-3">
              <div>
                <p className="text-xs font-black text-slate-800 uppercase">{h.type}</p>
                <p className="text-[9px] font-bold text-slate-400 uppercase mt-0.5">
                  Obtenue {(h.dateObtention || "").slice(0, 10)} • {h.dateExpiration ? `Expire ${h.dateExpiration.slice(0, 10)}` : "Sans date d'expiration"}
                </p>
              </div>
              <div className="flex items-center gap-2">
                <span className={`text-[8px] font-black px-2 py-1 rounded-md uppercase ${expired ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-700"}`}>
                  {expired ? "Expirée" : "Valide"}
                </span>
                {removeIdx === i ? (
                  <>
                    <button onClick={() => removeHab(i)} className="px-2.5 py-1.5 bg-rose-600 text-white rounded-lg text-[9px] font-black uppercase">Confirmer</button>
                    <button onClick={() => setRemoveIdx(null)} className="px-2.5 py-1.5 bg-slate-100 rounded-lg text-[9px] font-black uppercase">Non</button>
                  </>
                ) : (
                  <button onClick={() => setRemoveIdx(i)} title="Retirer" className="p-2 rounded-lg bg-rose-50 text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                )}
              </div>
            </div>
          );
        })}
        <div className="border border-slate-100 rounded-2xl p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Type</label>
              <select className={inputCls} value={hType} onChange={(e) => setHType(e.target.value as Habilitation["type"])} data-testid="wf-hab-type">
                {HAB_TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Date d'obtention *</label>
              <input type="date" className={inputCls} value={hObt} onChange={(e) => setHObt(e.target.value)} data-testid="wf-hab-obt" />
            </div>
            <div>
              <label className={labelCls}>Date d'expiration</label>
              <input type="date" className={inputCls} value={hExp} onChange={(e) => setHExp(e.target.value)} data-testid="wf-hab-exp" />
            </div>
          </div>
          {hErr && <p className="text-xs font-bold text-rose-600">{hErr}</p>}
          <button onClick={addHab} className="w-full py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest flex items-center justify-center gap-2" data-testid="wf-hab-add">
            <Plus className="w-3.5 h-3.5" /> Ajouter l'habilitation
          </button>
        </div>
      </div>

      <div className="space-y-3">
        <p className="text-[10px] font-black uppercase tracking-widest text-slate-500 flex items-center gap-2"><Stethoscope className="w-3.5 h-3.5" /> Aptitude médicale</p>
        <div className="border border-slate-100 rounded-2xl p-4 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="sm:col-span-2">
              <label className={labelCls}>Statut d'aptitude</label>
              <select className={inputCls} value={statut} onChange={(e) => setStatut(e.target.value as any)} data-testid="wf-apt-statut">
                {APTITUDES.map((a) => <option key={a.value} value={a.value}>{a.label}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Dernière visite *</label>
              <input type="date" className={inputCls} value={lastVisit} onChange={(e) => setLastVisit(e.target.value)} data-testid="wf-apt-last" />
            </div>
            <div>
              <label className={labelCls}>Prochaine visite *</label>
              <input type="date" className={inputCls} value={nextVisit} onChange={(e) => setNextVisit(e.target.value)} data-testid="wf-apt-next" />
            </div>
            <div>
              <label className={labelCls}>Médecin du travail</label>
              <input className={inputCls} value={medecin} onChange={(e) => setMedecin(e.target.value)} />
            </div>
            <label className="flex items-center gap-2 text-xs font-bold text-slate-600 mt-6">
              <input type="checkbox" checked={risque} onChange={(e) => setRisque(e.target.checked)} />
              Poste à risque renforcé
            </label>
          </div>
          {mErr && <p className="text-xs font-bold text-rose-600">{mErr}</p>}
          <div className="flex gap-2">
            <button onClick={saveMedical} className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-[10px] font-black uppercase tracking-widest" data-testid="wf-apt-save">
              Enregistrer l'aptitude
            </button>
            {worker.suiviMedical && (
              clearAsk ? (
                <>
                  <button onClick={clearMedical} className="px-4 py-3 bg-rose-600 text-white rounded-xl text-[10px] font-black uppercase">Confirmer</button>
                  <button onClick={() => setClearAsk(false)} className="px-4 py-3 bg-slate-100 rounded-xl text-[10px] font-black uppercase">Non</button>
                </>
              ) : (
                <button onClick={() => setClearAsk(true)} className="px-4 py-3 bg-rose-50 text-rose-600 rounded-xl text-[10px] font-black uppercase">Effacer</button>
              )
            )}
          </div>
          {worker.suiviMedical && (
            <p className="text-[9px] font-bold text-slate-400 uppercase flex items-center gap-1.5">
              <ShieldCheck className="w-3 h-3" /> Saisi : {APTITUDES.find((a) => a.value === worker.suiviMedical!.statutAptitude)?.label} • prochaine visite {worker.suiviMedical.dateProchaineVisite}
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
