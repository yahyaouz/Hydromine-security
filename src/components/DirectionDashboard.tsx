import React, { useState, useEffect, useCallback, useRef } from "react";
import {
  FileText, Plus, CheckCircle, AlertTriangle,
  Calendar, Upload, X, ChevronDown,
  Edit, Trash2, Paperclip, Award, BarChart2,
  TrendingUp, Users, Activity,
  ClipboardCheck, FileDown, ChevronUp, RefreshCw
} from "lucide-react";
import {
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine
} from "recharts";
import {
  Site, RevueDirection, DecisionRevueDirection, IsoScoreResult
} from "../types";
import { db } from "../lib/db";
import { storage } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import bannerExcellence from "../assets/images/Banner excellence.jpg";
import excellenceLogo from "../assets/images/excellence_logo.webp";
import { DemandeSuppressionModal } from "./DemandeSuppressionModal";
import { canWriteData, canWriteRevueDirection } from "../lib/permissions";

// ---------- Aides de date (heure LOCALE, jamais UTC) ----------
const localMonth = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
const localDay = (d: Date = new Date()): string =>
  `${localMonth(d)}-${String(d.getDate()).padStart(2, '0')}`;

// Résumé des retours du client sur les 12 mois se terminant à moisFin (ISO 9001:2026 §9.3.2 : satisfaction du client et retours d'information)
const resumeRetoursClient = (site: Site | 'TOUS', moisFin: string): { texte: string; nb: number } => {
  const fin = /^\d{4}-\d{2}$/.test(moisFin) ? moisFin : localMonth();
  const d = new Date(Number(fin.slice(0, 4)), Number(fin.slice(5, 7)) - 1 - 11, 1);
  const debut = localMonth(d);
  const liste = db.getSatisfactionClients(site)
    .filter(s => Boolean(s.periode) && s.periode >= debut && s.periode <= fin);
  const retours = liste.filter(s => s.typeSaisie === 'RETOUR' && (s.contenu || '').trim().length >= 10);
  const aucun = liste.filter(s => s.typeSaisie === 'AUCUN_RETOUR').length;
  if (retours.length === 0) {
    return { nb: 0, texte: `Aucun retour du client enregistré de ${debut} à ${fin}${aucun > 0 ? ` (${aucun} mois déclaré(s) « aucun retour »)` : ''}.` };
  }
  const anomalies = db.getAnomalies();
  const positifs = retours.filter(r => r.appreciation === 'POSITIF').length;
  const neutres = retours.filter(r => r.appreciation === 'NEUTRE').length;
  const aAmeliorer = retours.filter(r => r.appreciation === 'A_AMELIORER');
  const resolus = aAmeliorer.filter(r => anomalies.find(a => a.id === r.anomalyId)?.statut === 'RESOLU').length;
  const lignes = [
    `Retours du client de ${debut} à ${fin} : ${retours.length} retour(s) — ${positifs} positif(s), ${neutres} neutre(s), ${aAmeliorer.length} à améliorer (${resolus} action(s) résolue(s), ${aAmeliorer.length - resolus} en cours ou sans action).${aucun > 0 ? ` ${aucun} mois déclaré(s) « aucun retour ».` : ''}`,
    ...aAmeliorer.map(r => {
      const a = anomalies.find(x => x.id === r.anomalyId);
      return `- ${r.dateRetour || r.periode} ${r.client} : ${(r.contenu || '').trim()} (${a ? `action ${a.ref}, ${a.statut}` : 'aucune action liée'})`;
    })
  ];
  return { nb: retours.length, texte: lignes.join('\n') };
};

// Jours entiers écoulés entre une date AAAA-MM-JJ et aujourd'hui (minuit local). null si date illisible.
const joursDepuis = (dateStr?: string): number | null => {
  if (!dateStr) return null;
  const parts = dateStr.split('T')[0].split('-').map(Number);
  if (parts.length !== 3 || parts.some(isNaN)) return null;
  const d = new Date(parts[0], parts[1] - 1, parts[2]);
  const now = new Date();
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((today.getTime() - d.getTime()) / 86400000);
};

// Seuils d'affichage de la page Direction (jauges, graphique, bandeau, alertes)
const SEUIL_AUDIT = 85;
const SEUIL_ATTENTION = 70;
const RETARD_PLAN_ACTION_JOURS = 15;
const MAX_PDF_MO = 20;

const newRevueId = () => `revue_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;

export function RevueDirectionSection({ user, onUpdateScores }: { user: any; onUpdateScores?: () => void }) {
  const [revues, setRevues] = useState<RevueDirection[]>([]);
  const [filterSite, setFilterSite] = useState<Site | 'TOUS'>('TOUS');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRevue, setEditingRevue] = useState<RevueDirection | null>(null);
  const [expandedRevueId, setExpandedRevueId] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [activeFormTab, setActiveFormTab] = useState<'GENERAL' | 'ENTREES' | 'DECISIONS' | 'PIECES'>('GENERAL');
  const [saving, setSaving] = useState(false);
  // Identifiant fixe pour une nouvelle revue : le PDF téléversé est rangé sous le même id que la revue créée
  const draftIdRef = useRef<string>(newRevueId());
  // Compteur de session de formulaire : ignore les téléversements terminés après fermeture/réinitialisation
  const formSessionRef = useRef(0);

  // Form State
  const [formSite, setFormSite] = useState<Site | 'TOUS'>('TOUS');
  const [formPeriode, setFormPeriode] = useState('');
  const [formDateRevue, setFormDateRevue] = useState(localDay());
  const [formResponsable, setFormResponsable] = useState(user?.name || user?.displayName || user?.email || 'Direction HSE');
  const [formStatut, setFormStatut] = useState<'PLANIFIEE' | 'REALISEE' | 'CLOTUREE'>('REALISEE');
  const [formParticipants, setFormParticipants] = useState('');
  const [formSuiviActions, setFormSuiviActions] = useState('');
  const [formChangementsContexte, setFormChangementsContexte] = useState('');
  const [formPerfKpi, setFormPerfKpi] = useState('');
  const [formAudits, setFormAudits] = useState('');
  const [formSatisfaction, setFormSatisfaction] = useState('');
  const [formRessources, setFormRessources] = useState('');
  const [formEntreeOpportunites, setFormEntreeOpportunites] = useState('');
  const [formOpportunites, setFormOpportunites] = useState('');
  const [formBesoinsChangement, setFormBesoinsChangement] = useState('');
  // Nouveaux champs ISO 45001 §9.3 & ISO 14001 §9.3
  const [formAtteintePolitiqueObjectifs, setFormAtteintePolitiqueObjectifs] = useState('');
  const [formTendancesEvenementsNC, setFormTendancesEvenementsNC] = useState('');
  const [formResultatsConformiteLegale, setFormResultatsConformiteLegale] = useState('');
  const [formConsultationParticipation, setFormConsultationParticipation] = useState('');
  const [formRisquesOpportunites, setFormRisquesOpportunites] = useState('');
  const [formEvolutionObligations, setFormEvolutionObligations] = useState('');
  const [formEvolutionAspects, setFormEvolutionAspects] = useState('');
  const [formQ1, setFormQ1] = useState('');
  const [formQ2, setFormQ2] = useState('');
  const [formQ3, setFormQ3] = useState('');
  const [formQ4, setFormQ4] = useState('');
  const [formQ5, setFormQ5] = useState('');
  const [formQ6, setFormQ6] = useState('');
  const [formCommunicationsPartiesInteressees, setFormCommunicationsPartiesInteressees] = useState('');
  const [formConclusionAdequationEfficacite, setFormConclusionAdequationEfficacite] = useState('');
  const [formBesoinsRessources, setFormBesoinsRessources] = useState('');
  const [formActionsObjectifsNonAtteints, setFormActionsObjectifsNonAtteints] = useState('');
  const [formIntegrationProcessus, setFormIntegrationProcessus] = useState('');
  const [formImplicationsStrategiques, setFormImplicationsStrategiques] = useState('');
  const [formDateCommunicationSorties, setFormDateCommunicationSorties] = useState('');
  const [formDecisions, setFormDecisions] = useState<DecisionRevueDirection[]>([]);
  const [formFileUrl, setFormFileUrl] = useState<string | null>(null);
  const [formFileName, setFormFileName] = useState<string | null>(null);

  const loadRevues = useCallback(() => {
    const data = db.getRevuesDirection(filterSite);
    setRevues(data.sort((a, b) => new Date(b.dateRevue || 0).getTime() - new Date(a.dateRevue || 0).getTime()));
  }, [filterSite]);

  useEffect(() => {
    loadRevues();
  }, [loadRevues]);

  const resetForm = () => {
    formSessionRef.current += 1;
    draftIdRef.current = newRevueId();
    setEditingRevue(null);
    setFormSite('TOUS');
    setFormPeriode(`${new Date().getFullYear()}-Q${Math.ceil((new Date().getMonth() + 1) / 3)}`);
    setFormDateRevue(localDay());
    setFormResponsable(user?.name || user?.displayName || user?.email || 'Direction HSE');
    setFormStatut('REALISEE');
    setFormParticipants('Membres de la Direction, Responsables HSE, Chefs de site');
    setFormSuiviActions('');
    setFormChangementsContexte('');
    setFormPerfKpi('');
    setFormAudits('');
    setFormSatisfaction('');
    setFormRessources('');
    setFormEntreeOpportunites('');
    setFormOpportunites('');
    setFormBesoinsChangement('');
    setFormAtteintePolitiqueObjectifs('');
    setFormTendancesEvenementsNC('');
    setFormResultatsConformiteLegale('');
    setFormConsultationParticipation('');
    setFormRisquesOpportunites('');
    setFormEvolutionObligations('');
    setFormEvolutionAspects('');
    setFormQ1('');
    setFormQ2('');
    setFormQ3('');
    setFormQ4('');
    setFormQ5('');
    setFormQ6('');
    setFormCommunicationsPartiesInteressees('');
    setFormConclusionAdequationEfficacite('');
    setFormBesoinsRessources('');
    setFormActionsObjectifsNonAtteints('');
    setFormIntegrationProcessus('');
    setFormImplicationsStrategiques('');
    setFormDateCommunicationSorties('');
    setFormDecisions([]);
    setFormFileUrl(null);
    setFormFileName(null);
    setUploadProgress(null);
    setActiveFormTab('GENERAL');
  };

  const handleOpenNew = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (r: RevueDirection) => {
    formSessionRef.current += 1;
    setEditingRevue(r);
    setFormSite(r.site || 'TOUS');
    setFormPeriode(r.periode || '');
    setFormDateRevue(r.dateRevue || localDay());
    setFormResponsable(r.responsable || '');
    setFormStatut(r.statut || 'REALISEE');
    setFormParticipants(Array.isArray(r.participants) ? r.participants.join(', ') : (r.participants || ''));
    setFormSuiviActions(r.suiviActionsRevuePrecedente || '');
    setFormChangementsContexte(r.changementsContexteInterneExterne || '');
    setFormPerfKpi(r.performanceIndicateurs || '');
    setFormAudits(r.resultatsAudits || '');
    setFormSatisfaction(r.satisfactionPartiesInteressees || '');
    setFormRessources(r.adequationRessources || '');
    setFormEntreeOpportunites(r.entreeOpportunitesAmelioration || '');
    setFormOpportunites(r.opportunitesAmelioration || '');
    setFormBesoinsChangement(r.besoinsChangementSMQSE || '');
    setFormAtteintePolitiqueObjectifs(r.atteintePolitiqueObjectifs || '');
    setFormTendancesEvenementsNC(r.tendancesEvenementsNC || '');
    setFormResultatsConformiteLegale(r.resultatsConformiteLegale || '');
    setFormConsultationParticipation(r.consultationParticipation || '');
    setFormRisquesOpportunites(r.risquesOpportunites || '');
    setFormEvolutionObligations(r.evolutionObligationsPartiesInteressees || '');
    setFormEvolutionAspects(r.evolutionAspectsSignificatifs || '');
    setFormQ1(r.evolutionBesoinsAttentesQualite || '');
    setFormQ2(r.realisationObjectifsQualite || '');
    setFormQ3(r.performanceProcessusConformiteService || '');
    setFormQ4(r.performancePrestatairesExternes || '');
    setFormQ5(r.efficaciteActionsRisques || '');
    setFormQ6(r.efficaciteActionsOpportunites || '');
    setFormCommunicationsPartiesInteressees(r.communicationsPartiesInteressees || '');
    setFormConclusionAdequationEfficacite(r.conclusionAdequationEfficacite || '');
    setFormBesoinsRessources(r.besoinsRessources || '');
    setFormActionsObjectifsNonAtteints(r.actionsObjectifsNonAtteints || '');
    setFormIntegrationProcessus(r.integrationProcessus || '');
    setFormImplicationsStrategiques(r.implicationsStrategiques || '');
    setFormDateCommunicationSorties(r.dateCommunicationSorties || '');
    setFormDecisions(r.decisions || []);
    setFormFileUrl(r.fichierCompteRenduUrl || null);
    setFormFileName(r.fichierCompteRenduNom || null);
    setUploadProgress(null);
    setActiveFormTab('GENERAL');
    setIsModalOpen(true);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    // Permet de re-sélectionner le même fichier après une erreur
    e.target.value = '';
    if (!file) return;

    if (file.type !== 'application/pdf' && !/\.pdf$/i.test(file.name)) {
      showToast('Veuillez sélectionner un fichier au format PDF.');
      return;
    }
    if (file.size > MAX_PDF_MO * 1024 * 1024) {
      showToast(`Fichier trop volumineux (maximum ${MAX_PDF_MO} Mo).`);
      return;
    }

    const session = formSessionRef.current;
    const targetId = editingRevue ? editingRevue.id : draftIdRef.current;
    const safeName = file.name.replace(/[^\w.\-]+/g, '_');
    const storageRef = ref(storage, `revues_direction/${targetId}/${Date.now()}_${safeName}`);
    const uploadTask = uploadBytesResumable(storageRef, file);
    setUploadProgress(0);

    uploadTask.on(
      'state_changed',
      (snapshot) => {
        if (session !== formSessionRef.current) return;
        const progress = Math.round((snapshot.bytesTransferred / snapshot.totalBytes) * 100);
        setUploadProgress(Math.min(progress, 99));
      },
      (error) => {
        console.error('Erreur téléversement compte-rendu PDF:', error);
        if (session !== formSessionRef.current) return;
        showToast('Erreur lors du téléversement du fichier.');
        setUploadProgress(null);
      },
      async () => {
        try {
          const downloadUrl = await getDownloadURL(uploadTask.snapshot.ref);
          if (session !== formSessionRef.current) return;
          setFormFileUrl(downloadUrl);
          setFormFileName(file.name);
          setUploadProgress(100);
        } catch (err) {
          console.error('Erreur récupération du lien du compte-rendu PDF:', err);
          if (session !== formSessionRef.current) return;
          showToast('Fichier envoyé mais lien introuvable. Réessayez.');
          setUploadProgress(null);
        }
      }
    );
  };

  const handleAddDecision = () => {
    setFormDecisions([
      ...formDecisions,
      { texte: '', responsable: '', delai: '', statut: 'EN_COURS' }
    ]);
  };

  const handleUpdateDecision = (index: number, field: keyof DecisionRevueDirection, value: string) => {
    const updated = [...formDecisions];
    updated[index] = { ...updated[index], [field]: value };
    setFormDecisions(updated);
  };

  const handleRemoveDecision = (index: number) => {
    setFormDecisions(formDecisions.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    if (uploadProgress !== null && uploadProgress < 100) {
      showToast('Téléversement du PDF en cours — patientez avant d\'enregistrer.');
      setActiveFormTab('PIECES');
      return;
    }
    const decisionsNettoyees = formDecisions.map(d => ({
      ...d,
      texte: (d.texte || '').trim(),
      responsable: (d.responsable || '').trim(),
      delai: (d.delai || '').trim(),
    }));
    if (decisionsNettoyees.some(d => !d.texte)) {
      showToast('Chaque décision doit avoir un libellé (ou supprimez la ligne vide).');
      setActiveFormTab('DECISIONS');
      return;
    }
    if (formDateCommunicationSorties && formDateRevue && formDateCommunicationSorties < formDateRevue) {
      showToast('La date de communication aux travailleurs ne peut pas précéder la date de la revue.');
      setActiveFormTab('DECISIONS');
      return;
    }

    const id = editingRevue ? editingRevue.id : draftIdRef.current;
    const participantsList = formParticipants.split(',').map(p => p.trim()).filter(Boolean);

    const payload: RevueDirection = {
      id,
      site: formSite,
      periode: formPeriode,
      dateRevue: formDateRevue,
      participants: participantsList,
      suiviActionsRevuePrecedente: formSuiviActions,
      changementsContexteInterneExterne: formChangementsContexte,
      performanceIndicateurs: formPerfKpi,
      resultatsAudits: formAudits,
      satisfactionPartiesInteressees: formSatisfaction,
      adequationRessources: formRessources,
      decisions: decisionsNettoyees,
      entreeOpportunitesAmelioration: formEntreeOpportunites,
      opportunitesAmelioration: formOpportunites,
      besoinsChangementSMQSE: formBesoinsChangement,
      atteintePolitiqueObjectifs: formAtteintePolitiqueObjectifs,
      tendancesEvenementsNC: formTendancesEvenementsNC,
      resultatsConformiteLegale: formResultatsConformiteLegale,
      consultationParticipation: formConsultationParticipation,
      risquesOpportunites: formRisquesOpportunites,
      evolutionObligationsPartiesInteressees: formEvolutionObligations,
      evolutionAspectsSignificatifs: formEvolutionAspects,
      evolutionBesoinsAttentesQualite: formQ1,
      realisationObjectifsQualite: formQ2,
      performanceProcessusConformiteService: formQ3,
      performancePrestatairesExternes: formQ4,
      efficaciteActionsRisques: formQ5,
      efficaciteActionsOpportunites: formQ6,
      communicationsPartiesInteressees: formCommunicationsPartiesInteressees,
      conclusionAdequationEfficacite: formConclusionAdequationEfficacite,
      besoinsRessources: formBesoinsRessources,
      actionsObjectifsNonAtteints: formActionsObjectifsNonAtteints,
      integrationProcessus: formIntegrationProcessus,
      implicationsStrategiques: formImplicationsStrategiques,
      dateCommunicationSorties: formDateCommunicationSorties,
      responsable: formResponsable,
      statut: formStatut,
      fichierCompteRenduUrl: formFileUrl,
      fichierCompteRenduNom: formFileName,
      // Une édition conserve les normes d'origine ; une nouvelle revue couvre les trois normes
      clauseIds: editingRevue?.clauseIds && editingRevue.clauseIds.length > 0
        ? editingRevue.clauseIds
        : ['45001-9.3', '14001-9.3', '9001-9.3'],
      createdAt: editingRevue ? editingRevue.createdAt : new Date().toISOString(),
    };

    setSaving(true);
    try {
      if (editingRevue) {
        await db.updateRevueDirection(id, payload);
      } else {
        await db.createRevueDirection(payload);
      }
      setIsModalOpen(false);
      resetForm();
      loadRevues();
      if (onUpdateScores) onUpdateScores();
      showToast('Revue de direction enregistrée.');
    } catch (err) {
      console.error('Erreur enregistrement revue de direction:', err);
      showToast('Échec de l\'enregistrement. Réessayez.');
    } finally {
      setSaving(false);
    }
  };

  const [deleteTarget, setDeleteTarget] = useState<RevueDirection | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDelete = (revue: RevueDirection) => {
    setDeleteTarget(revue);
  };

  const handleToggleDecisionStatus = async (revue: RevueDirection, decisionIndex: number) => {
    const decisions = revue.decisions || [];
    if (!decisions[decisionIndex]) return;
    // Copie immuable : on ne modifie jamais l'objet partagé avec le cache avant la sauvegarde
    const updatedDecisions: DecisionRevueDirection[] = decisions.map((d, i) => {
      if (i !== decisionIndex) return d;
      const next: DecisionRevueDirection['statut'] = d.statut === 'TERMINE' ? 'EN_COURS' : 'TERMINE';
      return { ...d, statut: next };
    });
    try {
      await db.updateRevueDirection(revue.id, { decisions: updatedDecisions });
    } catch (err) {
      console.error('Erreur mise à jour décision:', err);
      showToast('Échec de la mise à jour de la décision.');
    }
    loadRevues();
    if (onUpdateScores) onUpdateScores();
  };

  return (
    <div className="space-y-4">
      {/* HEADER REVUE DE DIRECTION */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-6 rounded-[2.5rem] bg-slate-800/50 border border-slate-700/50">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <ClipboardCheck className="w-5 h-5 text-[#D4AF37]" />
            <h2 className="text-sm font-black uppercase tracking-widest text-[#D4AF37]">
              REVUES DE DIRECTION (CLAUSE ISO 9.3)
            </h2>
          </div>
          <p className="text-xs text-slate-400">
            Revue périodique du système de management par la direction — Exigence obligatoire ISO 45001, 14001 & 9001
          </p>
        </div>

        <div className="flex items-center gap-3">
          <select
            value={filterSite}
            onChange={(e) => setFilterSite(e.target.value as any)}
            className="bg-slate-900 border border-slate-700 text-slate-200 text-xs font-semibold px-3 py-2 rounded-xl focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="TOUS">Tous les sites</option>
            <option value="SMI">SMI</option>
            <option value="OUMEJRANE">Oumejrane</option>
            <option value="KOUDIA">Koudia</option>
            <option value="OUANSIMI">Ouansimi</option>
            <option value="BOU-AZZER">Bou-Azzer</option>
          </select>

          {canWriteRevueDirection(db.getCurrentUser()) && <button
            onClick={handleOpenNew}
            className="flex items-center gap-2 bg-[#D4AF37] hover:bg-[#B8960C] text-slate-950 font-black px-4 py-2 rounded-xl text-xs uppercase tracking-wider transition-all shadow-md shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            Nouvelle Revue
          </button>}
        </div>
      </div>

      {/* LISTE DES REVUES */}
      {revues.length === 0 ? (
        <div className="p-8 rounded-3xl bg-slate-900/60 border border-slate-800 text-center space-y-3">
          <ClipboardCheck className="w-10 h-10 text-slate-600 mx-auto" />
          <p className="text-sm text-slate-400 font-semibold">
            Aucune revue de direction enregistrée pour ce filtre.
          </p>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            La clause 9.3 exige une revue de direction au moins une fois par an (12 mois glissants) pour valider la conformité ISO.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {revues.map((r) => {
            const totalDecisions = r.decisions ? r.decisions.length : 0;
            const terminesCount = r.decisions ? r.decisions.filter(d => d.statut === 'TERMINE').length : 0;
            const ratioPct = totalDecisions > 0 ? Math.round((terminesCount / totalDecisions) * 100) : 0;
            const isExpanded = expandedRevueId === r.id;

            const badgeColor = r.statut === 'CLOTUREE' 
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30'
              : r.statut === 'REALISEE'
              ? 'bg-blue-500/20 text-blue-400 border-blue-500/30'
              : 'bg-amber-500/20 text-amber-400 border-amber-500/30';

            return (
              <div
                key={r.id}
                className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 shadow-md space-y-4 transition-all"
              >
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-slate-800">
                  <div className="space-y-1">
                    <div className="flex items-center gap-3">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-black uppercase tracking-wider border ${badgeColor}`}>
                        {r.statut}
                      </span>
                      <span className="text-xs font-black uppercase text-[#D4AF37] tracking-wider">
                        {r.site} {r.periode ? `· ${r.periode}` : ''}
                      </span>
                    </div>
                    <h3 className="text-base font-bold text-white flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-slate-400" />
                      Revue tenue le {r.dateRevue || 'Date non précisée'}
                    </h3>
                    <p className="text-xs text-slate-400 flex items-center gap-2">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      Animateur/Responsable : <strong className="text-slate-200">{r.responsable}</strong>
                      {r.participants && r.participants.length > 0 && (
                        <span>({r.participants.length} participant(s))</span>
                      )}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {r.fichierCompteRenduUrl && (
                      <a
                        href={r.fichierCompteRenduUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-all"
                      >
                        <FileDown className="w-3.5 h-3.5 text-[#D4AF37]" />
                        Compte-Rendu PDF
                      </a>
                    )}
                    {canWriteRevueDirection(db.getCurrentUser()) && <button
                      onClick={() => handleOpenEdit(r)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                      title="Éditer"
                    >
                      <Edit className="w-4 h-4" />
                    </button>}
                    {canWriteData(db.getCurrentUser()) && <button
                      onClick={() => handleDelete(r)}
                      className="p-2 rounded-xl bg-red-950/40 hover:bg-red-900/60 text-red-400 border border-red-800/50 cursor-pointer"
                      title="Supprimer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>}
                    <button
                      onClick={() => setExpandedRevueId(isExpanded ? null : r.id)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 cursor-pointer"
                    >
                      {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* SUIVI DÉCISIONS SUMMARY */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 bg-slate-950/50 p-4 rounded-2xl border border-slate-800 text-xs">
                  <div>
                    <span className="text-slate-400 block text-[10px] font-semibold uppercase">Avancement des Décisions</span>
                    <div className="flex items-center gap-2 mt-1">
                      {totalDecisions > 0 ? (
                        <>
                          <strong className="text-white font-mono text-sm">{terminesCount} / {totalDecisions}</strong>
                          <span className="text-slate-400">({ratioPct}%)</span>
                        </>
                      ) : (
                        <span className="text-slate-400 italic">Aucune décision enregistrée</span>
                      )}
                    </div>
                  </div>
                  <div className="md:col-span-2 flex items-center">
                    <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden border border-slate-700">
                      <div
                        className="bg-[#D4AF37] h-full transition-all duration-500"
                        style={{ width: `${ratioPct}%` }}
                      />
                    </div>
                  </div>
                </div>

                {/* CONTENU DÉTAILLÉ (COLLAPSIBLE) */}
                {isExpanded && (
                  <div className="space-y-4 pt-2 text-xs border-t border-slate-800">
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {r.suiviActionsRevuePrecedente && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Suivi des actions précédentes (9.3 a) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.suiviActionsRevuePrecedente}</p>
                        </div>
                      )}
                      {r.changementsContexteInterneExterne && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Changements de contexte (9.3 b) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.changementsContexteInterneExterne}</p>
                        </div>
                      )}
                      {r.atteintePolitiqueObjectifs && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Réalisation politique & objectifs (9.3 c) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.atteintePolitiqueObjectifs}</p>
                        </div>
                      )}
                      {r.tendancesEvenementsNC && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Événements indésirables, NC & CAPA (9.3 d.1) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.tendancesEvenementsNC}</p>
                        </div>
                      )}
                      {r.performanceIndicateurs && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Surveillance & Indicateurs (9.3 d.2) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.performanceIndicateurs}</p>
                        </div>
                      )}
                      {r.resultatsConformiteLegale && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Conformité légale SST (9.3 d.3) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.resultatsConformiteLegale}</p>
                        </div>
                      )}
                      {r.resultatsAudits && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Résultats d'audits (9.3 d.4) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.resultatsAudits}</p>
                        </div>
                      )}
                      {r.consultationParticipation && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Consultation & participation des travailleurs (9.3 d.5) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.consultationParticipation}</p>
                        </div>
                      )}
                      {r.risquesOpportunites && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Risques et opportunités SST (9.3 d.6) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.risquesOpportunites}</p>
                        </div>
                      )}
                      {r.evolutionObligationsPartiesInteressees && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Obligations & parties intéressées (14001 §9.3 b 2) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.evolutionObligationsPartiesInteressees}</p>
                        </div>
                      )}
                      {r.evolutionAspectsSignificatifs && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Aspects environnementaux significatifs (14001 §9.3 b 3) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.evolutionAspectsSignificatifs}</p>
                        </div>
                      )}
                      {r.communicationsPartiesInteressees && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Communications des parties intéressées, plaintes comprises (14001 §9.3 b 4) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.communicationsPartiesInteressees}</p>
                        </div>
                      )}
                      {r.evolutionBesoinsAttentesQualite && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Changements dans les besoins et attentes des parties intéressées pertinentes pour le SMQ (ISO 9001:2026 §9.3.2 c) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.evolutionBesoinsAttentesQualite}</p>
                        </div>
                      )}
                      {r.realisationObjectifsQualite && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Degré de réalisation des objectifs qualité (ISO 9001:2026 §9.3.2 d 5) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.realisationObjectifsQualite}</p>
                        </div>
                      )}
                      {r.performanceProcessusConformiteService && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Performance des processus et conformité du service rendu (ISO 9001:2026 §9.3.2 d 6) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.performanceProcessusConformiteService}</p>
                        </div>
                      )}
                      {r.performancePrestatairesExternes && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Performance des prestataires externes (ISO 9001:2026 §9.3.2 d 7) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.performancePrestatairesExternes}</p>
                        </div>
                      )}
                      {r.efficaciteActionsRisques && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Efficacité des actions mises en œuvre pour répondre aux risques (ISO 9001:2026 §9.3.2 g, voir 6.1.2) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.efficaciteActionsRisques}</p>
                        </div>
                      )}
                      {r.efficaciteActionsOpportunites && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Efficacité des actions mises en œuvre pour répondre aux opportunités (ISO 9001:2026 §9.3.2 h, voir 6.1.3) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.efficaciteActionsOpportunites}</p>
                        </div>
                      )}
                      {r.adequationRessources && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Adéquation des ressources (9.3 e) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.adequationRessources}</p>
                        </div>
                      )}
                      {r.satisfactionPartiesInteressees && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Communication avec les parties intéressées (9.3 f) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.satisfactionPartiesInteressees}</p>
                        </div>
                      )}
                      {r.conclusionAdequationEfficacite && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Pertinence, adéquation & efficacité (9.3 Sorties a) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.conclusionAdequationEfficacite}</p>
                        </div>
                      )}
                      {r.actionsObjectifsNonAtteints && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Actions objectifs non atteints (14001 §9.3 Sorties c) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.actionsObjectifsNonAtteints}</p>
                        </div>
                      )}
                      {r.entreeOpportunitesAmelioration && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Opportunités d'amélioration continue (élément d'entrée g) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.entreeOpportunitesAmelioration}</p>
                        </div>
                      )}
                      {r.opportunitesAmelioration && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Décisions sur les opportunités d'amélioration (élément de sortie) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.opportunitesAmelioration}</p>
                        </div>
                      )}
                      {r.besoinsChangementSMQSE && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Changements du système (9.3 Sorties c) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.besoinsChangementSMQSE}</p>
                        </div>
                      )}
                      {r.besoinsRessources && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Ressources nécessaires (9.3 Sorties d) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.besoinsRessources}</p>
                        </div>
                      )}
                      {r.integrationProcessus && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Intégration aux autres processus (9.3 Sorties f) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.integrationProcessus}</p>
                        </div>
                      )}
                      {r.implicationsStrategiques && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-slate-800/80">
                          <strong className="text-[#D4AF37] block font-semibold mb-1">Répercussions stratégiques (9.3 Sorties g) :</strong>
                          <p className="text-slate-300 whitespace-pre-wrap">{r.implicationsStrategiques}</p>
                        </div>
                      )}
                      {r.dateCommunicationSorties && (
                        <div className="p-3 bg-slate-950/40 rounded-xl border border-emerald-500/30">
                          <strong className="text-emerald-400 block font-semibold mb-1">Communication aux travailleurs (9.3 in fine) :</strong>
                          <p className="text-slate-200">Diffusé et communiqué le : <strong>{r.dateCommunicationSorties}</strong></p>
                        </div>
                      )}
                    </div>

                    {/* DÉCISIONS LIST */}
                    {r.decisions && r.decisions.length > 0 && (
                      <div className="space-y-2 pt-2">
                        <strong className="text-[#D4AF37] uppercase text-[11px] tracking-wider block">
                          Décisions et plan d'action de la revue ({r.decisions.length})
                        </strong>
                        <div className="space-y-2">
                          {r.decisions.map((dec, idx) => (
                            <div
                              key={idx}
                              className="flex flex-col sm:flex-row sm:items-center justify-between p-3 bg-slate-950 rounded-xl border border-slate-800 gap-2"
                            >
                              <div className="space-y-0.5">
                                <p className="text-slate-200 font-semibold">{dec.texte}</p>
                                <p className="text-[11px] text-slate-400">
                                  Responsable: <strong className="text-slate-300">{dec.responsable || 'Non assigné'}</strong> · Délai: <strong className="text-slate-300">{dec.delai || 'Non fixé'}</strong>
                                </p>
                              </div>
                              {canWriteRevueDirection(db.getCurrentUser()) && <button
                                onClick={() => handleToggleDecisionStatus(r, idx)}
                                className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border shrink-0 cursor-pointer transition-all ${
                                  dec.statut === 'TERMINE'
                                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 hover:bg-emerald-500/30'
                                    : 'bg-amber-500/20 text-amber-400 border-amber-500/40 hover:bg-amber-500/30'
                                }`}
                              >
                                {dec.statut === 'TERMINE' ? '✓ TERMINÉ' : 'EN COURS'}
                              </button>}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL FORMULAIRE NOUVELLE / ÉDITION REVUE */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-4xl max-h-[90vh] flex flex-col shadow-2xl text-white overflow-hidden my-auto">
            {/* MODAL HEADER */}
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-3">
                <ClipboardCheck className="w-6 h-6 text-[#D4AF37]" />
                <div>
                  <h3 className="text-base font-black uppercase tracking-wider text-[#D4AF37]">
                    {editingRevue ? 'Éditer la Revue de Direction' : 'Nouvelle Revue de Direction (Clause ISO 9.3)'}
                  </h3>
                  <p className="text-xs text-slate-400">
                    Saisie complète des données de la revue pour validation de conformité ISO
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white hover:bg-slate-700 transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* FORM TABS */}
            <div className="flex border-b border-slate-800 bg-slate-950/30 px-6 gap-2 overflow-x-auto text-xs font-bold uppercase tracking-wider">
              {[
                { id: 'GENERAL', label: '1. Général' },
                { id: 'ENTREES', label: '2. Entrées (§9.3.2)' },
                { id: 'DECISIONS', label: '3. Sorties & Décisions' },
                { id: 'PIECES', label: '4. Pièce Jointe PDF' },
              ].map(tab => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveFormTab(tab.id as any)}
                  className={`py-3 px-4 border-b-2 transition-all cursor-pointer whitespace-nowrap ${
                    activeFormTab === tab.id
                      ? 'border-[#D4AF37] text-[#D4AF37]'
                      : 'border-transparent text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* MODAL BODY */}
            <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* TAB 1: GENERAL */}
              {activeFormTab === 'GENERAL' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Site concerné *</label>
                    <select
                      value={formSite}
                      onChange={(e) => setFormSite(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="TOUS">TOUS les sites (Groupe)</option>
                      <option value="SMI">SMI</option>
                      <option value="OUMEJRANE">Oumejrane</option>
                      <option value="KOUDIA">Koudia</option>
                      <option value="OUANSIMI">Ouansimi</option>
                      <option value="BOU-AZZER">Bou-Azzer</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Période (ex: 2026-Q3) *</label>
                    <input
                      type="text"
                      required
                      value={formPeriode}
                      onChange={(e) => setFormPeriode(e.target.value)}
                      placeholder="Ex: 2026-Q3 ou Année 2026"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Date de réalisation *</label>
                    <input
                      type="date"
                      required
                      value={formDateRevue}
                      onChange={(e) => setFormDateRevue(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Statut *</label>
                    <select
                      value={formStatut}
                      onChange={(e) => setFormStatut(e.target.value as any)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    >
                      <option value="PLANIFIEE">PLANIFIÉE</option>
                      <option value="REALISEE">RÉALISÉE</option>
                      <option value="CLOTUREE">CLÔTURÉE</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Animateur / Responsable *</label>
                    <input
                      type="text"
                      required
                      value={formResponsable}
                      onChange={(e) => setFormResponsable(e.target.value)}
                      placeholder="Nom du responsable"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Participants (séparés par des virgules)</label>
                    <input
                      type="text"
                      value={formParticipants}
                      onChange={(e) => setFormParticipants(e.target.value)}
                      placeholder="Ex: Directeur Général, Responsable HSE, Chefs de site..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
              )}

              {/* TAB 2: ENTREES ISO */}
              {activeFormTab === 'ENTREES' && (
                <div className="space-y-4 text-xs">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">1. État des actions des revues précédentes (9.3 a)</label>
                    <textarea
                      rows={2}
                      value={formSuiviActions}
                      onChange={(e) => setFormSuiviActions(e.target.value)}
                      placeholder="Bilan de mise en œuvre des décisions de la précédente revue..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">2. Modifications des enjeux externes & internes / Contexte (9.3 b)</label>
                    <textarea
                      rows={2}
                      value={formChangementsContexte}
                      onChange={(e) => setFormChangementsContexte(e.target.value)}
                      placeholder="Évolution de la réglementation, organisation, nouvelles exigences..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">2b. Évolution des besoins/attentes des parties intéressées et obligations de conformité (ISO 14001 §9.3 b 2)</label>
                    <textarea
                      rows={2}
                      value={formEvolutionObligations}
                      onChange={(e) => setFormEvolutionObligations(e.target.value)}
                      placeholder="Besoins des parties intéressées (riverains, autorités, clients miniers) et nouvelles obligations de conformité environnementales..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">2c. Évolution des aspects environnementaux significatifs (ISO 14001 §9.3 b 3)</label>
                    <textarea
                      rows={2}
                      value={formEvolutionAspects}
                      onChange={(e) => setFormEvolutionAspects(e.target.value)}
                      placeholder="Modifications apportées aux activités de forage/marinage, consommations, rejets, déchets déblais..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">2d. Communications des parties intéressées, plaintes comprises (ISO 14001 §9.3 b 4)</label>
                    <textarea
                      rows={2}
                      value={formCommunicationsPartiesInteressees}
                      onChange={(e) => setFormCommunicationsPartiesInteressees(e.target.value)}
                      placeholder="Communications reçues, demandes riverains, remarques client minier ONA/Managem, plaintes éventuelles..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">3. Niveau de réalisation de la politique et des objectifs SST (9.3 c)</label>
                    <textarea
                      rows={2}
                      value={formAtteintePolitiqueObjectifs}
                      onChange={(e) => setFormAtteintePolitiqueObjectifs(e.target.value)}
                      placeholder="Degré d'atteinte des cibles quantifiées et de la politique SST..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">4. Événements indésirables, non-conformités, actions correctives et amélioration continue (9.3 d.1)</label>
                    <textarea
                      rows={2}
                      value={formTendancesEvenementsNC}
                      onChange={(e) => setFormTendancesEvenementsNC(e.target.value)}
                      placeholder="Analyse des accidents de fond/surface, incidents, presqu'accidents, actions correctives..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">5. Résultats de surveillance et de mesure / Indicateurs (9.3 d.2)</label>
                    <textarea
                      rows={2}
                      value={formPerfKpi}
                      onChange={(e) => setFormPerfKpi(e.target.value)}
                      placeholder="Statistiques TF1, TG, mesures de ventilation, VLEP poussières/gaz..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">6. Résultats de l'évaluation de conformité légale (9.3 d.3)</label>
                    <textarea
                      rows={2}
                      value={formResultatsConformiteLegale}
                      onChange={(e) => setFormResultatsConformiteLegale(e.target.value)}
                      placeholder="Conclusions des évaluations réglementaires (Code minier, RGM, normes applicables)..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">7. Résultats d'audit (9.3 d.4)</label>
                    <textarea
                      rows={2}
                      value={formAudits}
                      onChange={(e) => setFormAudits(e.target.value)}
                      placeholder="Synthèse des constats, écarts et opportunités d'audits internes et externes..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">8. Consultation et participation des travailleurs (9.3 d.5)</label>
                    <textarea
                      rows={2}
                      value={formConsultationParticipation}
                      onChange={(e) => setFormConsultationParticipation(e.target.value)}
                      placeholder="Retours des comités CSSCT, délégués mineurs, dialogues sécurité, droit de retrait..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">9. Risques et opportunités (9.3 d.6)</label>
                    <textarea
                      rows={2}
                      value={formRisquesOpportunites}
                      onChange={(e) => setFormRisquesOpportunites(e.target.value)}
                      placeholder="Évolution des risques de fond (purge, soutènement, tirs, ventilation) et opportunités SST..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">10. Adéquation des ressources (9.3 e)</label>
                    <textarea
                      rows={2}
                      value={formRessources}
                      onChange={(e) => setFormRessources(e.target.value)}
                      placeholder="Adéquation budget, effectifs qualifiés, matériel de fond, équipements..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">11. Communication avec les parties intéressées (9.3 f)</label>
                    {(() => {
                      const r = resumeRetoursClient(formSite, formPeriode || localMonth());
                      return (
                        <div data-testid="revue-resume-retours" className="mb-2 p-3 rounded-xl bg-slate-900 border border-slate-800 text-slate-300">
                          <p className="text-[#D4AF37] font-bold mb-1">Retours du client enregistrés (lecture seule)</p>
                          <p className="whitespace-pre-wrap">{r.texte}</p>
                          {r.nb > 0 && !formSatisfaction.includes(r.texte) && (
                            <button type="button" data-testid="revue-inserer-retours" onClick={() => setFormSatisfaction(formSatisfaction.trim() ? `${formSatisfaction.trim()}\n${r.texte}` : r.texte)} className="mt-2 px-3 py-1 rounded-lg border border-[#D4AF37] text-[#D4AF37] font-bold cursor-pointer">Insérer ce résumé dans le champ</button>
                          )}
                        </div>
                      );
                    })()}
                    <textarea
                      rows={2}
                      value={formSatisfaction}
                      onChange={(e) => setFormSatisfaction(e.target.value)}
                      placeholder="Retours des donneurs d'ordre miniers, inspection des mines, autorités..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Opportunités d'amélioration continue (élément d'entrée g)</label>
                    <textarea
                      rows={2}
                      value={formEntreeOpportunites}
                      onChange={(e) => setFormEntreeOpportunites(e.target.value)}
                      placeholder="Pistes de progrès et initiatives d'amélioration continue SST identifiées en entrée..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div className="pt-3 border-t border-slate-800">
                    <p className="text-[#D4AF37] font-black uppercase tracking-wider mb-1">Éléments d'entrée propres à ISO 9001:2026 §9.3.2</p>
                    <p className="text-slate-500 mb-3">Correspondance avec les champs ci-dessus : a = champ 1 ; b = champ 2 ; d 1 = champ 4 ; d 2 = champ 5 ; d 3 = champ 7 ; d 4 = champ 11 (satisfaction et retours) ; e = opportunités d'amélioration ; f = champ 10 (ressources).</p>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Changements dans les besoins et attentes des parties intéressées pertinentes pour le SMQ (ISO 9001:2026 §9.3.2 c)</label>
                    <textarea
                      rows={2}
                      value={formQ1}
                      onChange={(e) => setFormQ1(e.target.value)}
                      placeholder="Nouvelles exigences du client, des autorités ou d'autres parties intéressées depuis la dernière revue..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Degré de réalisation des objectifs qualité (ISO 9001:2026 §9.3.2 d 5)</label>
                    <textarea
                      rows={2}
                      value={formQ2}
                      onChange={(e) => setFormQ2(e.target.value)}
                      placeholder="Objectifs qualité atteints, en cours ou non atteints, avec les chiffres du site..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Performance des processus et conformité du service rendu (ISO 9001:2026 §9.3.2 d 6)</label>
                    <textarea
                      rows={2}
                      value={formQ3}
                      onChange={(e) => setFormQ3(e.target.value)}
                      placeholder="Respect des exigences du client (avancement, délais), attachements signés, réserves ou écarts constatés..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Performance des prestataires externes (ISO 9001:2026 §9.3.2 d 7)</label>
                    <textarea
                      rows={2}
                      value={formQ4}
                      onChange={(e) => setFormQ4(e.target.value)}
                      placeholder="Évaluation des fournisseurs et sous-traitants : livraison, conformité, incidents..."
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Efficacité des actions mises en œuvre pour répondre aux risques (ISO 9001:2026 §9.3.2 g, voir 6.1.2)</label>
                    <textarea
                      rows={2}
                      value={formQ5}
                      onChange={(e) => setFormQ5(e.target.value)}
                      placeholder="Les actions décidées face aux risques ont-elles produit l'effet attendu ?"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Efficacité des actions mises en œuvre pour répondre aux opportunités (ISO 9001:2026 §9.3.2 h, voir 6.1.3)</label>
                    <textarea
                      rows={2}
                      value={formQ6}
                      onChange={(e) => setFormQ6(e.target.value)}
                      placeholder="Les actions décidées face aux opportunités ont-elles produit l'effet attendu ?"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>
                </div>
              )}

              {/* TAB 3: DECISIONS & SORTIES */}
              {activeFormTab === 'DECISIONS' && (
                <div className="space-y-4 text-xs">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Décisions sur la pertinence, l'adéquation et l'efficacité (9.3 Sorties a)</label>
                      <textarea
                        rows={2}
                        value={formConclusionAdequationEfficacite}
                        onChange={(e) => setFormConclusionAdequationEfficacite(e.target.value)}
                        placeholder="Conclusion formelle de la direction sur l'efficacité du SM-SST (« Aucun » si sans objet)..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Décisions sur les opportunités d'amélioration (élément de sortie)</label>
                      <textarea
                        rows={2}
                        value={formOpportunites}
                        onChange={(e) => setFormOpportunites(e.target.value)}
                        placeholder="Axes d'amélioration retenus (« Aucun » si sans objet)..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Changements du système (9.3 Sorties c)</label>
                      <textarea
                        rows={2}
                        value={formBesoinsChangement}
                        onChange={(e) => setFormBesoinsChangement(e.target.value)}
                        placeholder="Modifications de la gouvernance, procédures, organisation (« Aucun » si sans objet)..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Ressources nécessaires (9.3 Sorties d)</label>
                      <textarea
                        rows={2}
                        value={formBesoinsRessources}
                        onChange={(e) => setFormBesoinsRessources(e.target.value)}
                        placeholder="Dotations budgétaires, investissements techniques (« Aucun » si sans objet)..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                      {(!editingRevue?.clauseIds || editingRevue.clauseIds.includes('14001-9.3') || (editingRevue as any)?.norme === 'ISO_14001') && (
                        <p className="text-[11px] text-slate-400 mt-1 font-medium">
                          ISO 14001 §9.3.3 c) : changements du système, y compris les ressources — renseigner l'un ou l'autre suffit pour ce point.
                        </p>
                      )}
                    </div>
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Actions si objectifs non atteints (ISO 14001 §9.3 Sorties c)</label>
                      <textarea
                        rows={2}
                        value={formActionsObjectifsNonAtteints}
                        onChange={(e) => setFormActionsObjectifsNonAtteints(e.target.value)}
                        placeholder="Actions correctives ou de rattrapage si les cibles environnementales ne sont pas atteintes (« Aucun » si sans objet)..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Opportunités d'intégration aux autres processus (9.3 Sorties f)</label>
                      <textarea
                        rows={2}
                        value={formIntegrationProcessus}
                        onChange={(e) => setFormIntegrationProcessus(e.target.value)}
                        placeholder="Synergies avec processus exploitation, maintenance, achats (« Aucun » si sans objet)..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                    <div>
                      <label className="block text-slate-400 font-semibold mb-1">Répercussions sur l'orientation stratégique (9.3 Sorties g)</label>
                      <textarea
                        rows={2}
                        value={formImplicationsStrategiques}
                        onChange={(e) => setFormImplicationsStrategiques(e.target.value)}
                        placeholder="Impacts sur orientations moyen terme, contrats d'exploitation (« Aucun » si sans objet)..."
                        className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>

                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                    <label className="block text-[#D4AF37] font-semibold text-xs uppercase tracking-wider">
                      Communication des sorties pertinentes aux travailleurs (ISO 45001 §9.3 in fine)
                    </label>
                    <p className="text-[11px] text-slate-400">
                      Renseignez la date de communication / restitution des conclusions de la revue aux travailleurs et représentants :
                    </p>
                    <div className="max-w-xs">
                      <input
                        type="date"
                        value={formDateCommunicationSorties}
                        onChange={(e) => setFormDateCommunicationSorties(e.target.value)}
                        className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#D4AF37]"
                      />
                    </div>
                  </div>

                  <div className="space-y-3 pt-2">
                    <div className="flex items-center justify-between">
                      <label className="text-[#D4AF37] font-bold uppercase tracking-wider text-xs">
                        Liste des Décisions & Actions d'Amélioration ({formDecisions.length})
                      </label>
                      <button
                        type="button"
                        onClick={handleAddDecision}
                        className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[#D4AF37] text-xs font-semibold border border-slate-700 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" />
                        Ajouter une décision
                      </button>
                    </div>

                    {formDecisions.length === 0 ? (
                      <p className="text-slate-500 italic p-4 bg-slate-950 rounded-xl border border-slate-800 text-center">
                        Aucune décision ajoutée pour le moment.
                      </p>
                    ) : (
                      <div className="space-y-3">
                        {formDecisions.map((dec, idx) => (
                          <div key={idx} className="p-3 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                            <div className="flex items-center justify-between gap-2">
                              <span className="text-[10px] font-mono text-[#D4AF37]">Décision #{idx + 1}</span>
                              <button
                                type="button"
                                onClick={() => handleRemoveDecision(idx)}
                                className="text-red-400 hover:text-red-300 p-1 cursor-pointer"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <input
                              type="text"
                              value={dec.texte}
                              onChange={(e) => handleUpdateDecision(idx, 'texte', e.target.value)}
                              placeholder="Libellé de la décision / action requise..."
                              className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-[#D4AF37]"
                            />
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                              <input
                                type="text"
                                value={dec.responsable}
                                onChange={(e) => handleUpdateDecision(idx, 'responsable', e.target.value)}
                                placeholder="Responsable"
                                className="bg-slate-900 border border-slate-800 rounded-xl p-2 text-white focus:outline-none focus:border-[#D4AF37]"
                              />
                              <input
                                type="text"
                                value={dec.delai}
                                onChange={(e) => handleUpdateDecision(idx, 'delai', e.target.value)}
                                placeholder="Délai / Échéance"
                                className="bg-slate-900 border border-slate-800 rounded-xl p-2 text-white focus:outline-none focus:border-[#D4AF37]"
                              />
                              <select
                                value={dec.statut}
                                onChange={(e) => handleUpdateDecision(idx, 'statut', e.target.value as any)}
                                className="bg-slate-900 border border-slate-800 rounded-xl p-2 text-white focus:outline-none focus:border-[#D4AF37]"
                              >
                                <option value="EN_COURS">EN COURS</option>
                                <option value="TERMINE">TERMINÉ</option>
                              </select>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* TAB 4: PIECES */}
              {activeFormTab === 'PIECES' && (
                <div className="space-y-4 text-xs">
                  <div className="p-6 bg-slate-950 rounded-2xl border border-slate-800 space-y-4 text-center">
                    <Paperclip className="w-8 h-8 text-[#D4AF37] mx-auto" />
                    <div>
                      <h4 className="font-bold text-white">Compte-Rendu Officiel de la Revue (PDF)</h4>
                      <p className="text-slate-400 text-xs mt-1">
                        Téléversez le procès-verbal ou compte-rendu signé en PDF.
                      </p>
                    </div>

                    {formFileName && (
                      <div className="p-3 bg-slate-900 rounded-xl border border-slate-700 flex items-center justify-between text-left">
                        <div className="flex items-center gap-2 overflow-hidden">
                          <FileText className="w-4 h-4 text-[#D4AF37] shrink-0" />
                          <span className="text-slate-200 font-mono truncate">{formFileName}</span>
                        </div>
                        {formFileUrl && (
                          <a
                            href={formFileUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-[#D4AF37] underline text-[11px] shrink-0"
                          >
                            Voir
                          </a>
                        )}
                      </div>
                    )}

                    {uploadProgress !== null && (
                      <div className="space-y-1">
                        <div className="w-full bg-slate-800 rounded-full h-2 overflow-hidden">
                          <div className="bg-[#D4AF37] h-full transition-all" style={{ width: `${uploadProgress}%` }} />
                        </div>
                        <span className="text-[10px] text-slate-400">{uploadProgress}% téléversé</span>
                      </div>
                    )}

                    <label className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-[#D4AF37] border border-slate-700 font-bold cursor-pointer transition-all">
                      <Upload className="w-4 h-4" />
                      {formFileName ? 'Remplacer le fichier PDF' : 'Sélectionner le PDF'}
                      <input
                        type="file"
                        accept="application/pdf"
                        onChange={handleFileUpload}
                        className="hidden"
                      />
                    </label>
                  </div>
                </div>
              )}

              {/* MODAL FOOTER */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-4">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold text-xs cursor-pointer"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-6 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#B8960C] text-slate-950 font-black text-xs uppercase tracking-wider cursor-pointer shadow-lg transition-all disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  {saving ? 'Enregistrement…' : (editingRevue ? 'Enregistrer les modifications' : 'Créer la Revue de Direction')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTarget && (
        <DemandeSuppressionModal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          collection="revues_direction"
          recordId={deleteTarget.id}
          libelle={`Revue de Direction ${deleteTarget.periode} (${deleteTarget.site})`}
          site={deleteTarget.site}
          currentUser={user}
          onDirectDelete={async () => {
            const ok = await db.deleteRevueDirection(deleteTarget.id);
            if (ok) {
              loadRevues();
              if (onUpdateScores) onUpdateScores();
            }
            return ok;
          }}
          onSuccess={(msg) => {
            showToast(msg);
            loadRevues();
            if (onUpdateScores) onUpdateScores();
          }}
        />
      )}

      {toastMsg && (
        <div className="fixed bottom-6 right-6 z-[300] bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-slate-700 text-xs font-bold flex items-center gap-2 animate-bounce">
          <CheckCircle className="w-4 h-4 text-emerald-400" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}

export function DirectionDashboard({ user }: { user: any }) {
  const SITES: Site[] = ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'];
  const currentMonth = localMonth();

  const [isoGroupe, setIsoGroupe] = useState<{
    iso45001: IsoScoreResult;
    iso14001: IsoScoreResult;
    iso9001: IsoScoreResult;
  } | null>(null);

  const [isoHistory, setIsoHistory] = useState<{
    mois: string;
    score45001: number | null;
    score14001: number | null;
    score9001: number | null;
  }[]>([]);

  const [loading, setLoading] = useState(true);
  const [isoError, setIsoError] = useState<string | null>(null);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  // Bloc 1 : mois en cours réel ou cumul depuis le début
  const [periodeMode, setPeriodeMode] = useState<'MOIS' | 'CUMUL'>('MOIS');
  const mountedRef = useRef(true);
  useEffect(() => {
    mountedRef.current = true;
    return () => { mountedRef.current = false; };
  }, []);

  const fusionnerHistorique = (
    h45001: IsoScoreResult[],
    h14001: IsoScoreResult[],
    h9001: IsoScoreResult[]
  ) => {
    const moisMap: Record<string, { score45001: number | null; score14001: number | null; score9001: number | null }> = {};

    const registerItem = (item: IsoScoreResult, key: 'score45001' | 'score14001' | 'score9001') => {
      if (!item) return;
      const m = item.moisAnnee || item.period || item.calculatedAt?.slice(0, 7) || currentMonth;
      if (!moisMap[m]) {
        // null = pas de valeur pour ce mois (le graphique laisse un trou au lieu de tracer un faux 0)
        moisMap[m] = { score45001: null, score14001: null, score9001: null };
      }
      moisMap[m][key] = typeof item.pourcentage === 'number' && !isNaN(item.pourcentage)
        ? Math.round(item.pourcentage)
        : null;
    };

    (h45001 || []).forEach(item => registerItem(item, 'score45001'));
    (h14001 || []).forEach(item => registerItem(item, 'score14001'));
    (h9001 || []).forEach(item => registerItem(item, 'score9001'));

    return Object.keys(moisMap)
      .sort()
      .map(m => ({
        mois: m,
        score45001: moisMap[m].score45001,
        score14001: moisMap[m].score14001,
        score9001: moisMap[m].score9001,
      }));
  };

  const loadIsoScores = useCallback(async () => {
    try {
      const [scores, hist45001, hist14001, hist9001] = await Promise.all([
        db.calculateAllIsoScores('TOUS', currentMonth),
        db.getIsoScoreHistory('TOUS', 'ISO_45001', 3),
        db.getIsoScoreHistory('TOUS', 'ISO_14001', 3),
        db.getIsoScoreHistory('TOUS', 'ISO_9001', 3),
      ]);
      if (!mountedRef.current) return;
      setIsoGroupe(scores);
      setIsoHistory(fusionnerHistorique(hist45001 || [], hist14001 || [], hist9001 || []));
      setIsoError(null);
      setLastRefresh(new Date());
    } catch (err) {
      console.error("Erreur chargement scores ISO Direction:", err);
      if (mountedRef.current) {
        setIsoError("Impossible de calculer les scores ISO pour le moment.");
      }
    }
  }, [currentMonth]);

  useEffect(() => {
    let active = true;
    setLoading(true);
    loadIsoScores().finally(() => {
      if (active) setLoading(false);
    });

    const timerClock = setInterval(() => {
      setCurrentTime(new Date());
    }, 60 * 1000);

    const timerIso = setInterval(() => {
      loadIsoScores();
    }, 5 * 60 * 1000);

    return () => {
      active = false;
      clearInterval(timerClock);
      clearInterval(timerIso);
    };
  }, [loadIsoScores]);

  // Calculs synchrones pour le Bloc 1 et le Bloc 3
  // Période du Bloc 1 : mois en cours réel (AAAA-MM) ou cumul complet ('TOUS')
  const periodeArg = periodeMode === 'MOIS' ? currentMonth : 'TOUS';
  const dansPeriode = (date?: string) => periodeArg === 'TOUS' || !!(date && date.startsWith(periodeArg));

  const allEvenements = db.getEvenements();
  const allAnomalies = db.getAnomalies();
  const allAudits = db.getAudits();
  const allSensibilisations = db.getSensibilisationsRealisees();
  const allStatsHeures = db.getStatsHeures();

  const sitesData = SITES.map(site => {
    const score = db.getSafetyScore(site, periodeArg);
    const tf1 = db.getTF1(site, periodeArg);
    const tg = db.getTG(site, periodeArg);

    // Heures réellement saisies pour la période : sans elles, TF1/TG n'ont pas de sens
    // (le moteur y substitue des heures par défaut — on ne les affiche pas).
    const heuresSaisies = allStatsHeures
      .filter(h => h.site === site && dansPeriode(h.periode))
      .reduce((acc, h) => acc + (Number(h.heures) || 0), 0);
    const hasHeures = heuresSaisies > 0;

    const evenementsSite = allEvenements
      .filter(e => e.site === site)
      .sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    const dernierEvenement = evenementsSite[0] || null;

    // Jours sans accident : indépendant de la période. null = aucun accident enregistré.
    const aDejaEuAccident = evenementsSite.some(e => e.type === 'ACCIDENT' && e.estLTA !== false);
    const jours: number | null = aDejaEuAccident ? db.getDaysSinceLastAccident(site) : null;

    // Arriéré d'anomalies : toujours cumulé (une anomalie ouverte reste ouverte)
    const anomaliesOuvertes = allAnomalies
      .filter(a => a.site === site && a.statut !== 'RESOLU').length;

    // Un chantier a des données s'il existe au moins une trace réelle sur la période
    const hasSufficientData =
      evenementsSite.some(e => dansPeriode(e.date)) ||
      anomaliesOuvertes > 0 ||
      allAnomalies.some(a => a.site === site && dansPeriode(a.date)) ||
      allAudits.some(a => !a.deleted && a.site === site && dansPeriode(a.date)) ||
      allSensibilisations.some(s => s.site === site && dansPeriode(s.date)) ||
      hasHeures;

    const tf1Evaluable = hasHeures ? tf1 : 0;

    let status: 'VERT' | 'AMBER' | 'ROUGE' | 'EN_ATTENTE' = 'VERT';
    if (!hasSufficientData) {
      status = 'EN_ATTENTE';
    } else if (score < 60 || tf1Evaluable > 10 || anomaliesOuvertes > 5) {
      status = 'ROUGE';
    } else if (score < 75 || tf1Evaluable > 5 || anomaliesOuvertes > 2) {
      status = 'AMBER';
    }

    return { site, score, tf1, tg, hasHeures, jours, anomaliesOuvertes, dernierEvenement, hasSufficientData, status };
  });

  // Alertes pour Bloc 3
  const alertes: { niveau: 'CRITIQUE' | 'URGENT' | 'ATTENTION'; texte: string }[] = [];

  const accidentsMois = allEvenements.filter(e =>
    e.type === 'ACCIDENT' && e.date?.startsWith(currentMonth)
  );
  if (accidentsMois.length > 0) {
    alertes.push({
      niveau: 'CRITIQUE',
      texte: `${accidentsMois.length} accident(s) ce mois — action immédiate requise`
    });
  }

  const capaEnRetard = db.getPlanActions().filter(p => {
    if (p.statut === 'TERMINE') return false;
    const joursDepasse = joursDepuis(p.delai);
    if (joursDepasse === null) return false;
    return joursDepasse > RETARD_PLAN_ACTION_JOURS;
  });
  if (capaEnRetard.length > 0) {
    alertes.push({
      niveau: 'URGENT',
      texte: `${capaEnRetard.length} plan(s) d'action en retard de plus de ${RETARD_PLAN_ACTION_JOURS} jours`
    });
  }

  const docsStats = db.getDocumentsIsoStats();
  if (docsStats.manquants > 0) {
    alertes.push({
      niveau: 'ATTENTION',
      texte: `${docsStats.manquants} document(s) ISO manquant(s) — compléter le registre documentaire`
    });
  }
  if (docsStats.aReviser > 0) {
    alertes.push({
      niveau: 'ATTENTION',
      texte: `${docsStats.aReviser} document(s) avec date de révision dépassée`
    });
  }

  if (isoGroupe) {
    const insuffisantes = [
      { norme: 'ISO 45001', pct: isoGroupe.iso45001.pourcentage },
      { norme: 'ISO 14001', pct: isoGroupe.iso14001.pourcentage },
      { norme: 'ISO 9001', pct: isoGroupe.iso9001.pourcentage },
    ].filter(n => (n.pct || 0) < SEUIL_ATTENTION);
    if (insuffisantes.length > 0) {
      alertes.push({
        niveau: 'ATTENTION',
        texte: `Conformité insuffisante (< ${SEUIL_ATTENTION}%) : ${insuffisantes.map(n => `${n.norme} ${Math.round(n.pct || 0)}%`).join(' · ')}`
      });
    }
  }

  const priorityMap = { CRITIQUE: 1, URGENT: 2, ATTENTION: 3 };
  alertes.sort((a, b) => priorityMap[a.niveau] - priorityMap[b.niveau]);
  const displayedAlerts = alertes.slice(0, 5);
  const alertesMasquees = alertes.length - displayedAlerts.length;

  const isAllIsoReady = isoGroupe &&
    isoGroupe.iso45001.pourcentage >= SEUIL_AUDIT &&
    isoGroupe.iso14001.pourcentage >= SEUIL_AUDIT &&
    isoGroupe.iso9001.pourcentage >= SEUIL_AUDIT;

  if (loading) {
    return (
      <div className="space-y-6 pb-12 bg-white text-slate-900 p-6 rounded-3xl min-h-screen border border-slate-200">
        <div className="h-28 bg-slate-100 rounded-3xl border border-slate-200 animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
          {[1, 2, 3, 4, 5].map(i => (
            <div key={i} className="h-48 bg-slate-100 rounded-3xl border border-slate-200 animate-pulse" />
          ))}
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-64 bg-slate-100 rounded-3xl border border-slate-200 animate-pulse" />
          <div className="h-64 bg-slate-100 rounded-3xl border border-slate-200 animate-pulse" />
        </div>
        <div className="h-64 bg-slate-100 rounded-3xl border border-slate-200 animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-8 pb-12 bg-slate-50/50 text-slate-900 p-2 sm:p-4 rounded-3xl min-h-screen">
      {/* HEADER BANNER - IDENTIQUE AUX AUTRES MODULES DE LA PLATEFORME */}
      <div
        className="p-6 sm:p-8 rounded-[2.5rem] border border-[#D4AF37]/40 shadow-lg relative overflow-hidden text-slate-900 flex flex-col md:flex-row md:items-center justify-between gap-6"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="space-y-2 relative z-10">
          <div className="flex items-center gap-3">
            <img src={excellenceLogo} alt="HydroMines Logo" className="h-9 object-contain" />
            <span className="px-3 py-1 rounded-full bg-[#D4AF37]/20 text-[#B8960C] border border-[#D4AF37]/40 text-[10px] font-black uppercase tracking-widest backdrop-blur-md">
              HYDROMINES HSE
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-tight text-slate-900 flex items-center gap-3">
            <BarChart2 className="w-8 h-8 text-[#B8960C]" />
            TABLEAU DE BORD DIRECTION
          </h1>
          <p className="text-slate-700 text-sm font-semibold">
            Bonjour, <span className="text-slate-900 font-bold">{user?.name || 'Directeur'}</span> · Pilotage stratégique groupe
          </p>
        </div>

        <div className="text-right space-y-1 relative z-10 self-start md:self-auto bg-white/85 backdrop-blur-md px-4 py-2.5 rounded-2xl border border-slate-200/80 shadow-sm">
          <div className="text-xs text-slate-600 font-mono capitalize">
            {currentTime.toLocaleDateString('fr-FR', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
          </div>
          <div className="text-2xl font-black text-[#B8960C] font-mono">
            {currentTime.toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>

        <div className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500" />
      </div>

      {/* BLOC 1 — STATUT DES 5 CHANTIERS */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="text-sm font-black uppercase tracking-wider text-[#B8960C] flex items-center gap-2">
            <Activity className="w-4 h-4" />
            {periodeMode === 'MOIS'
              ? `ÉTAT DES SITES · MOIS EN COURS (${new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })})`
              : 'ÉTAT DES SITES · CUMUL DEPUIS LE DÉBUT'}
          </h2>
          <div className="inline-flex rounded-full border border-[#D4AF37]/40 bg-white/85 p-0.5 text-[10px] font-black uppercase tracking-wider self-start sm:self-auto">
            {([
              { id: 'MOIS', label: 'Mois en cours' },
              { id: 'CUMUL', label: 'Cumul' },
            ] as const).map(opt => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriodeMode(opt.id)}
                aria-pressed={periodeMode === opt.id}
                className={`px-3 py-1.5 rounded-full transition-all cursor-pointer ${
                  periodeMode === opt.id
                    ? 'bg-[#D4AF37] text-slate-950 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 overflow-x-auto pb-2">
          {sitesData.map((item) => {
            if (item.status === 'EN_ATTENTE') {
              return (
                <div
                  key={item.site}
                  className="p-5 rounded-3xl bg-white border border-slate-200 text-slate-600 flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-3 h-3 rounded-full bg-slate-300 shrink-0" />
                      <span className="text-xs font-black uppercase text-slate-700">{item.site}</span>
                    </div>
                    <span className="text-[10px] font-bold px-2 py-0.5 rounded bg-slate-100 text-slate-500 border border-slate-200">
                      EN ATTENTE
                    </span>
                  </div>
                  <div className="py-6 text-center">
                    <p className="text-xs text-slate-400 font-medium italic">
                      {periodeMode === 'MOIS' ? 'Aucune donnée terrain ce mois-ci' : 'En attente de données terrain'}
                    </p>
                  </div>
                  <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-400 text-center">
                    Site inactif
                  </div>
                </div>
              );
            }

            const badgeStyle = item.status === 'ROUGE'
              ? 'bg-red-50 text-red-800 border-red-200'
              : item.status === 'AMBER'
              ? 'bg-amber-50 text-amber-800 border-amber-200'
              : 'bg-emerald-50 text-emerald-800 border-emerald-200';

            const dotBg = item.status === 'ROUGE'
              ? 'bg-red-500'
              : item.status === 'AMBER'
              ? 'bg-amber-500'
              : 'bg-emerald-500';

            const borderClass = item.status === 'ROUGE'
              ? 'border-red-300 shadow-red-100'
              : item.status === 'AMBER'
              ? 'border-amber-300 shadow-amber-100'
              : 'border-slate-200 hover:border-emerald-300';

            const progressBarBg = item.score >= 75
              ? 'bg-emerald-500'
              : item.score >= 60
              ? 'bg-amber-500'
              : 'bg-red-500';

            return (
              <div
                key={item.site}
                className={`p-5 rounded-3xl bg-white border ${borderClass} flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md transition-all`}
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-3 h-3 rounded-full ${dotBg} shrink-0`} />
                      <span className="text-xs font-black uppercase text-slate-900 tracking-wider">{item.site}</span>
                    </div>
                    <span className={`text-[10px] font-black uppercase tracking-wider px-2 py-0.5 rounded-full border ${badgeStyle}`}>
                      {item.status}
                    </span>
                  </div>

                  {/* Score Sécurité */}
                  <div className="space-y-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="text-slate-500 text-[11px] font-medium">Score Sécurité</span>
                      <span className="font-black text-slate-900">{item.score}/100</span>
                    </div>
                    <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200/80">
                      <div className={`h-full ${progressBarBg} transition-all duration-500`} style={{ width: `${item.score}%` }} />
                    </div>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1.5 border-t border-slate-100">
                    <div>
                      <span className="text-slate-400 block text-[10px] font-semibold">TF1</span>
                      <strong className="text-slate-800 font-mono text-xs" title={item.hasHeures ? undefined : 'Heures travaillées non saisies'}>
                        {item.hasHeures ? item.tf1.toFixed(2) : '—'}
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block text-[10px] font-semibold">TG</span>
                      <strong className="text-slate-800 font-mono text-xs" title={item.hasHeures ? undefined : 'Heures travaillées non saisies'}>
                        {item.hasHeures ? item.tg.toFixed(3) : '—'}
                      </strong>
                    </div>
                  </div>

                  <div className="space-y-1 text-[11px] pt-1.5 border-t border-slate-100">
                    <div className="flex justify-between text-slate-700">
                      <span className="text-slate-500 font-medium">Sans accident :</span>
                      {item.jours === null ? (
                        <span className="font-bold font-mono text-slate-500" title="Aucun accident enregistré">—</span>
                      ) : (
                        <span className="font-bold font-mono text-emerald-700">{item.jours}j</span>
                      )}
                    </div>
                    <div className="flex justify-between text-slate-700">
                      <span className="text-slate-500 font-medium">Anomalies ouvertes :</span>
                      <span className={`font-bold font-mono ${item.anomaliesOuvertes > 2 ? 'text-amber-700' : 'text-slate-800'}`}>
                        {item.anomaliesOuvertes}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Dernier événement */}
                <div className="pt-2 border-t border-slate-100 text-[10px] text-slate-500 truncate">
                  <span className="text-slate-400 block font-semibold uppercase">Dernier événement :</span>
                  {item.dernierEvenement ? (
                    <span className="text-slate-700 font-semibold">
                      {item.dernierEvenement.type} ({item.dernierEvenement.date})
                    </span>
                  ) : (
                    <span className="text-slate-400 italic">Aucun</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* BLOC 2 — CONFORMITÉ ISO GROUPE */}
      <div className="space-y-4">
        <h2 className="text-sm font-black uppercase tracking-wider text-[#B8960C] flex items-center gap-2">
          <Award className="w-4 h-4" />
          CONFORMITÉ ISO · GROUPE CONSOLIDÉ
        </h2>

        <div className="p-6 sm:p-8 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
          {!isoGroupe ? (
            isoError ? (
              <div className="p-6 text-center space-y-3">
                <p className="text-sm font-semibold text-red-700">{isoError}</p>
                <button
                  type="button"
                  onClick={() => { setIsoError(null); loadIsoScores(); }}
                  className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#D4AF37]/15 text-[#B8960C] border border-[#D4AF37]/40 text-xs font-black uppercase tracking-wider cursor-pointer hover:bg-[#D4AF37]/25 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                  Réessayer
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-center">
                {[1, 2, 3].map(i => (
                  <div key={i} className="flex flex-col items-center justify-center p-6 space-y-3 animate-pulse">
                    <div className="w-24 h-24 rounded-full border-4 border-slate-200 bg-slate-100" />
                    <div className="h-4 w-20 bg-slate-200 rounded" />
                  </div>
                ))}
              </div>
            )
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {[
                { norme: 'ISO 45001', score: isoGroupe.iso45001 },
                { norme: 'ISO 14001', score: isoGroupe.iso14001 },
                { norme: 'ISO 9001', score: isoGroupe.iso9001 },
              ].map(({ norme, score }) => {
                const pct = Math.round(score.pourcentage || 0);
                // La couleur suit la valeur réelle (non arrondie), comme le bandeau d'audit
                const strokeColor = (score.pourcentage || 0) >= SEUIL_AUDIT ? '#D4AF37' : (score.pourcentage || 0) >= SEUIL_ATTENTION ? '#F59E0B' : '#EF4444';
                const circumference = 2 * Math.PI * 40;
                const dashoffset = circumference * (1 - pct / 100);

                return (
                  <div key={norme} className="flex flex-col items-center justify-center p-5 bg-slate-50/70 rounded-2xl border border-slate-200/80">
                    <div className="relative w-28 h-28 flex items-center justify-center">
                      <svg width={112} height={112} className="transform -rotate-90">
                        <circle cx={56} cy={56} r={40} stroke="#e2e8f0" strokeWidth={10} fill="transparent" />
                        <circle
                          cx={56}
                          cy={56}
                          r={40}
                          stroke={strokeColor}
                          strokeWidth={10}
                          fill="transparent"
                          strokeDasharray={circumference}
                          strokeDashoffset={dashoffset}
                          strokeLinecap="round"
                          className="transition-all duration-1000 ease-out"
                        />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-black text-slate-900">{pct}%</span>
                      </div>
                    </div>
                    <h3 className="mt-3 text-xs font-black uppercase text-[#B8960C] tracking-wider">{norme}</h3>
                    <p className="text-[11px] text-slate-500 font-medium mt-0.5">{score.scoreTotal} / {score.pointsMax} pts</p>
                  </div>
                );
              })}
            </div>
          )}

          {/* Banner Audit Status */}
          <div className="pt-4 border-t border-slate-100 text-center">
            {isAllIsoReady ? (
              <span className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-[#D4AF37]/15 text-[#B8960C] border border-[#D4AF37]/40 font-black text-xs uppercase tracking-wider shadow-sm animate-pulse">
                <CheckCircle className="w-4 h-4 text-[#B8960C]" />
                ✓ GROUPE : PREUVES COMPLÈTES
              </span>
            ) : (
              <span className="text-xs text-slate-600 font-semibold tracking-wide">
                Seuil pour audit : <strong className="text-[#B8960C]">{SEUIL_AUDIT}/100</strong> sur l'ensemble des 3 normes
              </span>
            )}
          </div>
        </div>
      </div>

      {/* BLOC 3 — POINTS D'ATTENTION */}
      <div className="space-y-4">
        <h2 className="text-sm font-black uppercase tracking-wider text-[#B8960C] flex items-center gap-2">
          <AlertTriangle className="w-4 h-4" />
          POINTS D'ATTENTION
        </h2>

        {displayedAlerts.length === 0 ? (
          <div className="p-6 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-900 font-bold text-sm flex items-center gap-3 shadow-sm">
            <CheckCircle className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>✓ Aucun point d'attention — Situation sous contrôle</span>
          </div>
        ) : (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-3">
            {displayedAlerts.map((alt, idx) => {
              const badgeClass = alt.niveau === 'CRITIQUE'
                ? 'bg-red-100 text-red-800 border-red-200'
                : alt.niveau === 'URGENT'
                ? 'bg-amber-100 text-amber-800 border-amber-200'
                : 'bg-slate-100 text-slate-800 border-slate-200';

              return (
                <div key={idx} className="flex items-center gap-4 p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80">
                  <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border shrink-0 ${badgeClass}`}>
                    {alt.niveau}
                  </span>
                  <span className="text-sm font-semibold text-slate-800 leading-snug">
                    {alt.texte}
                  </span>
                </div>
              );
            })}
            {alertesMasquees > 0 && (
              <p className="text-xs text-slate-500 font-semibold text-center pt-1">
                + {alertesMasquees} autre(s) point(s) d'attention non affiché(s)
              </p>
            )}
          </div>
        )}
      </div>

      {/* BLOC 4 — TENDANCE ISO 3 MOIS */}
      <div className="space-y-4">
        <h2 className="text-sm font-black uppercase tracking-wider text-[#B8960C] flex items-center gap-2">
          <TrendingUp className="w-4 h-4" />
          ÉVOLUTION DE LA CONFORMITÉ ISO · 3 DERNIERS MOIS
        </h2>

        {isoHistory.length < 2 ? (
          <div className="p-8 rounded-3xl bg-white border border-slate-200 text-center space-y-2 shadow-sm">
            <p className="text-sm font-semibold text-slate-700">
              Le graphique s'activera à partir du 2ème mois de données.
            </p>
            <p className="text-xs text-slate-500 font-mono">
              Mois actuel : {new Date().toLocaleDateString('fr-FR', { month: 'long', year: 'numeric' })}
            </p>
          </div>
        ) : (
          <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-2">
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={isoHistory} margin={{ top: 15, right: 20, left: 0, bottom: 5 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" opacity={0.8} />
                <XAxis
                  dataKey="mois"
                  stroke="#64748b"
                  fontSize={11}
                  tickFormatter={(m) => {
                    const parts = m.split('-');
                    if (parts.length === 2) {
                      const date = new Date(parseInt(parts[0]), parseInt(parts[1]) - 1, 1);
                      return date.toLocaleDateString('fr-FR', { month: 'short', year: '2-digit' });
                    }
                    return m;
                  }}
                />
                <YAxis domain={[0, 100]} stroke="#64748b" fontSize={11} />
                <Tooltip
                  formatter={(v: any) => (v === null || v === undefined ? '—' : `${v}%`)}
                  contentStyle={{
                    backgroundColor: '#ffffff',
                    borderColor: '#e2e8f0',
                    borderRadius: '1rem',
                    color: '#0f172a',
                    fontSize: '12px',
                    boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)',
                  }}
                />
                <ReferenceLine
                  y={SEUIL_AUDIT}
                  stroke="#B8960C"
                  strokeDasharray="4 2"
                  label={{ value: `Seuil audit (${SEUIL_AUDIT}%)`, fill: '#B8960C', fontSize: 10, position: 'top' }}
                />
                <Line type="monotone" dataKey="score45001" name="ISO 45001" stroke="#D4AF37" strokeWidth={3} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="score14001" name="ISO 14001" stroke="#10B981" strokeWidth={2} dot={{ r: 4 }} />
                <Line type="monotone" dataKey="score9001" name="ISO 9001" stroke="#3B82F6" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* REVUE DE DIRECTION (ISO CLAUSE 9.3) */}
      <RevueDirectionSection user={user} onUpdateScores={loadIsoScores} />

      {/* FOOTER */}
      <div className="pt-6 border-t border-slate-200 text-center text-xs text-slate-500 font-medium">
        {lastRefresh ? `Scores ISO actualisés à ${lastRefresh.toLocaleTimeString('fr-FR')}` : 'Scores ISO non actualisés'} · Excellence HSE · Confidentiel Direction
      </div>
    </div>
  );
}

