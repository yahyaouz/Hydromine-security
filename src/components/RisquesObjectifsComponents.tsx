import React, { useState, useEffect, useRef, useCallback } from "react";
import {
  AlertTriangle, CheckCircle, User, MapPin, Clock, Edit2, Plus, Filter, Search, Trash2,
  Award, Edit, ShieldAlert, AlertOctagon, Sliders, X, Target, Check, Layers, Truck, Star
} from "lucide-react";
import { motion } from "motion/react";
import {
  Site, PlanAction, RisqueRegistre, ObjectifCible, ChangementSME, Fournisseur,
  NiveauProbabilite, NiveauGravite, EtapeCycleDeVie
} from "../types";
import { db } from "../lib/db";
import { sanitizeInput } from "../lib/security";
import { ETAPES_CYCLE_DE_VIE, ETAPES_CYCLE_DE_VIE_LABELS, ETAPES_CYCLE_DE_VIE_COURT, ETAPES_ANCIENNES_LABELS, estEtapeAncienne, normaliserEtapeCycleDeVie } from "../constants/isoData";
import { getTodayLocalDateString } from "../lib/dateUtils";
import { ENGAGEMENTS_POLITIQUE } from "../constants/contexteEnvironnemental";
import { LAWS_DATA, CATEGORIES_LOIS_ENV } from "../constants/laws";
import { DemandeSuppressionModal } from "./DemandeSuppressionModal";
import bannerExcellence from "../assets/images/Banner excellence.jpg";
import { seesAllSites, canWriteData, isSuperUser } from "../lib/permissions";

const SITES: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];
const normalizeSearch = (s: string) =>
  (s || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().trim().replace(/\s+/g, ' ');

export function RegistreRisquesModule() {
  const [filterSite, setFilterSite] = useState<Site | 'TOUS'>(() => {
    const u: any = db.getCurrentUser();
    const adm = seesAllSites(u);
    return !adm && u?.site && u.site !== 'TOUS' ? (u.site as Site) : 'TOUS';
  });
  const [filterType, setFilterType] = useState<'TOUS' | 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE'>('TOUS');
  const [filterStatut, setFilterStatut] = useState<'TOUS' | 'ACTIF' | 'MAITRISE' | 'OBSOLETE'>('TOUS');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 15;
  const [risques, setRisques] = useState<RisqueRegistre[]>([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRisque, setEditingRisque] = useState<RisqueRegistre | null>(null);

  // Form states
  const [formSite, setFormSite] = useState<Site>(() => (filterSite === 'TOUS' ? 'SMI' : filterSite));
  const [formTypeRisque, setFormTypeRisque] = useState<'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE'>('SECURITE');
  // Un risque « Intégré / Multiple » porte à la fois les champs SST, environnement et qualité (compté dans les 3 normes)
  const typeSec = formTypeRisque === 'SECURITE' || formTypeRisque === 'MULTIPLE';
  const typeEnv = formTypeRisque === 'ENVIRONNEMENT' || formTypeRisque === 'MULTIPLE';
  const typeQual = formTypeRisque === 'QUALITE' || formTypeRisque === 'MULTIPLE';
  const [formCategorie, setFormCategorie] = useState<string>('');
  const [formActivite, setFormActivite] = useState<string>('');
  const [formDanger, setFormDanger] = useState<string>('');
  const [formConsequence, setFormConsequence] = useState<string>('');
  const [formProbaInit, setFormProbaInit] = useState<NiveauProbabilite | ''>('');
  const [formGravInit, setFormGravInit] = useState<NiveauGravite | ''>('');
  const [formMesuresText, setFormMesuresText] = useState<string>('');
  const [formPlanActionId, setFormPlanActionId] = useState<string>('');
  const [formProbaRes, setFormProbaRes] = useState<NiveauProbabilite | ''>('');
  const [formGravRes, setFormGravRes] = useState<NiveauGravite | ''>('');
  const [formResponsable, setFormResponsable] = useState<string>('');
  const [formDateEval, setFormDateEval] = useState<string>('');
  const [formDateRevision, setFormDateRevision] = useState<string>('');
  const [formStatut, setFormStatut] = useState<'ACTIF' | 'MAITRISE' | 'OBSOLETE'>('ACTIF');
  const [formDocumentDir, setFormDocumentDir] = useState<string>('');
  const [formNatureRisqueOpp, setFormNatureRisqueOpp] = useState<'RISQUE' | 'OPPORTUNITE'>('RISQUE');
  const [formClauseOrigine, setFormClauseOrigine] = useState<'4.1' | '4.2' | '6.1.2' | '6.1.3' | ''>('');
  const [formSourceReference, setFormSourceReference] = useState<string>('');
  const [formTravailleursConsultes, setFormTravailleursConsultes] = useState<string>('');
  const [formSituationTravail, setFormSituationTravail] = useState<'HABITUELLE' | 'INHABITUELLE' | 'URGENCE_POTENTIELLE' | ''>('');
  const [formPersonnesExposees, setFormPersonnesExposees] = useState<('TRAVAILLEURS' | 'INTERVENANTS_EXTERIEURS' | 'VISITEURS' | 'VOISINAGE')[]>([]);
  const [formOrigineContexte, setFormOrigineContexte] = useState<string>('');
  const [formImpactAttendu, setFormImpactAttendu] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);
  const [blockedDelete, setBlockedDelete] = useState<{ risque: RisqueRegistre; nbEvenements: number } | null>(null);

  // ISO 14001:2026 6.1.2 form states
  const [formEtapeCycleDeVie, setFormEtapeCycleDeVie] = useState<EtapeCycleDeVie | ''>('');
  // Ancienne étape à reclasser (elle couvrait plusieurs étapes du nouveau cycle)
  const [formEtapeAncienne, setFormEtapeAncienne] = useState<string>('');
  const [formConditionFonctionnement, setFormConditionFonctionnement] = useState<'NORMALE' | 'ANORMALE' | 'URGENCE' | ''>('');
  const [formMaitriseOuInfluence, setFormMaitriseOuInfluence] = useState<'MAITRISE' | 'INFLUENCE' | ''>('');
  const [formDateCommAspect, setFormDateCommAspect] = useState<string>('');
  const [formDestCommAspect, setFormDestCommAspect] = useState<string>('');
  const [formAspectSignificatif, setFormAspectSignificatif] = useState<'NON_EVALUE' | 'SIGNIFICATIF' | 'NON_SIGNIFICATIF'>('NON_EVALUE');
  const [formCritereSignificativite, setFormCritereSignificativite] = useState<string>('');
  const [formSignificativiteError, setFormSignificativiteError] = useState<string | null>(null);

  const currentUser = db.getCurrentUser();
  const isAdmin = seesAllSites(currentUser);
  const lockedSite: Site | '' = !isAdmin && currentUser?.site && currentUser.site !== 'TOUS' ? (currentUser.site as Site) : '';

  const loadData = useCallback(() => {
    setLoading(true);
    let data = db.getRegistreRisques(lockedSite || (filterSite === 'TOUS' ? undefined : filterSite));
    if (filterType !== 'TOUS') {
      data = data.filter(r => (r.typeRisque || 'SECURITE') === filterType || r.typeRisque === 'MULTIPLE'); // un risque intégré apparaît dans chaque norme
    }
    if (filterStatut !== 'TOUS') {
      data = data.filter(r => (r.statut || 'ACTIF') === filterStatut);
    }
    const nq = normalizeSearch(search);
    if (nq) {
      data = data.filter(r => normalizeSearch([r.categorie, r.activiteConcernee, r.dangerIdentifie, r.consequencePotentielle, r.responsable, r.site].join(' ')).includes(nq));
    }
    data.sort((a, b) => (b.criticiteResiduelle ?? (b.probabiliteResiduelle * b.graviteResiduelle)) - (a.criticiteResiduelle ?? (a.probabiliteResiduelle * a.graviteResiduelle)));
    setRisques(data);
    setLoading(false);
  }, [filterSite, filterType, filterStatut, search, lockedSite]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Les données synchronisées depuis un autre appareil apparaissent sans action locale
  useEffect(() => {
    const unsubscribe = db.onChange(() => loadData());
    return () => { if (typeof unsubscribe === 'function') unsubscribe(); };
  }, [loadData]);

  // Retour à la première page quand un filtre change
  useEffect(() => { setPage(1); }, [filterSite, filterType, filterStatut, search]);

  const allCapas = db.getPlanActions();

  const resetForm = () => {
    setEditingRisque(null);
    setFormSite(lockedSite || (filterSite === 'TOUS' ? 'SMI' : filterSite));
    setFormTypeRisque(filterType !== 'TOUS' ? filterType : 'SECURITE');
    setFormCategorie('');
    setFormActivite('');
    setFormDanger('');
    setFormConsequence('');
    setFormProbaInit('');
    setFormGravInit('');
    setFormMesuresText('');
    setFormPlanActionId('');
    setFormProbaRes('');
    setFormGravRes('');
    setFormResponsable('');
    setFormDateEval('');
    setFormDateRevision('');
    setFormOrigineContexte('');
    setFormImpactAttendu('');
    setFormError(null);
    setFormStatut('ACTIF');
    setFormDocumentDir('');
    setFormNatureRisqueOpp('RISQUE');
    setFormClauseOrigine('');
    setFormSourceReference('');
    setFormTravailleursConsultes('');
    setFormSituationTravail('');
    setFormPersonnesExposees([]);
    setFormEtapeCycleDeVie('');
    setFormEtapeAncienne('');
    setFormConditionFonctionnement('');
    setFormMaitriseOuInfluence('');
    setFormDateCommAspect('');
    setFormDestCommAspect('');
    setFormAspectSignificatif('NON_EVALUE');
    setFormCritereSignificativite('');
    setFormSignificativiteError(null);
  };

  const handleOpenNew = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (r: RisqueRegistre) => {
    setEditingRisque(r);
    setFormSite(r.site);
    setFormTypeRisque(r.typeRisque || 'SECURITE');
    setFormCategorie(r.categorie || '');
    setFormActivite(r.activiteConcernee || '');
    setFormDanger(r.dangerIdentifie || '');
    setFormConsequence(r.consequencePotentielle || '');
    setFormProbaInit(r.probabiliteInitiale || '');
    setFormGravInit(r.graviteInitiale || '');
    setFormMesuresText(Array.isArray(r.mesuresMaitrise) ? r.mesuresMaitrise.join('\n') : (r.mesuresMaitrise || ''));
    setFormPlanActionId(r.planActionId || '');
    setFormProbaRes(r.probabiliteResiduelle || '');
    setFormGravRes(r.graviteResiduelle || '');
    setFormResponsable(r.responsable || '');
    setFormDateEval(r.dateEvaluation || '');
    setFormDateRevision(r.dateProchaineRevision || '');
    setFormStatut(r.statut || 'ACTIF');
    setFormDocumentDir(r.documentDirLie || '');
    setFormNatureRisqueOpp(r.natureRisqueOpportunite || 'RISQUE');
    setFormClauseOrigine(r.sourceTracable?.clauseOrigine || '');
    setFormSourceReference(r.sourceTracable?.reference || '');
    setFormTravailleursConsultes(r.travailleursConsultes || '');
    setFormSituationTravail(r.situationTravail || '');
    setFormPersonnesExposees(r.personnesExposees || []);
    setFormEtapeCycleDeVie(normaliserEtapeCycleDeVie(r.etapeCycleDeVie) || '');
    setFormEtapeAncienne(estEtapeAncienne(r.etapeCycleDeVie) && !normaliserEtapeCycleDeVie(r.etapeCycleDeVie) ? ETAPES_ANCIENNES_LABELS[r.etapeCycleDeVie] : '');
    setFormConditionFonctionnement(r.conditionFonctionnement || '');
    setFormMaitriseOuInfluence(r.maitriseOuInfluence || '');
    setFormDateCommAspect(r.dateCommunicationAspect || '');
    setFormDestCommAspect(r.destinatairesCommunicationAspect || '');
    setFormAspectSignificatif(
      r.aspectSignificatif === true ? 'SIGNIFICATIF' : r.aspectSignificatif === false ? 'NON_SIGNIFICATIF' : 'NON_EVALUE'
    );
    setFormCritereSignificativite(r.critereSignificativite || '');
    setFormSignificativiteError(null);
    setFormOrigineContexte(r.origineContexte || '');
    setFormImpactAttendu(r.impactAttendu || '');
    setFormError(null);
    setIsModalOpen(true);
  };

  const [deleteTarget, setDeleteTarget] = useState<RisqueRegistre | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDelete = (r: RisqueRegistre) => {
    // Un risque cité par un événement ne peut pas être supprimé : le lien serait cassé
    const nb = db.countRisqueReferences(r.id);
    if (nb > 0) {
      setBlockedDelete({ risque: r, nbEvenements: nb });
      return;
    }
    setDeleteTarget(r);
  };

  const handleMarkObsolete = async (r: RisqueRegistre) => {
    try {
      await db.updateRisqueRegistre(r.id, { statut: 'OBSOLETE' });
    } catch (err) {
      console.warn('Passage en obsolète impossible', err);
      showToast("Échec : le risque n'a pas pu être passé en « Obsolète ».");
      return;
    }
    setBlockedDelete(null);
    showToast('Risque passé en « Obsolète ».');
    loadData();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    const mesuresArray = formMesuresText
      .split('\n')
      .map(s => s.trim())
      .filter(Boolean);

    const isEnv = typeEnv;

    if (!formCategorie.trim() || !formActivite.trim() || !formDanger.trim() || !formConsequence.trim()) {
      setFormError("Catégorie, activité, danger/aspect et conséquence doivent être renseignés (les espaces seuls ne comptent pas).");
      return;
    }

    // Évaluations : saisie explicite obligatoire (aucune valeur préremplie)
    if (formProbaInit === '' || formGravInit === '' || formProbaRes === '' || formGravRes === '') {
      setFormError("Les évaluations initiale et résiduelle (probabilité et gravité) doivent être renseignées.");
      return;
    }
    if (!formResponsable.trim()) {
      setFormError("Le responsable est obligatoire.");
      return;
    }
    if (!formDateEval || !formDateRevision) {
      setFormError("La date d'évaluation et la date de prochaine révision sont obligatoires.");
      return;
    }
    if (formDateRevision < formDateEval) {
      setFormError("La date de prochaine révision ne peut pas précéder la date d'évaluation.");
      return;
    }
    if (Number(formProbaRes) * Number(formGravRes) > Number(formProbaInit) * Number(formGravInit)) {
      setFormError("La criticité résiduelle ne peut pas dépasser la criticité initiale : les mesures de maîtrise ne peuvent pas aggraver le risque.");
      return;
    }
    if ((isEnv || typeQual) && formClauseOrigine && !formSourceReference.trim()) {
      setFormError("Une clause d'origine est choisie : renseignez aussi la référence source (ou retirez la clause).");
      return;
    }
    if ((isEnv || typeQual) && !formClauseOrigine && formSourceReference.trim()) {
      setFormError("Une référence source est saisie : choisissez aussi la clause d'origine (ou videz la référence).");
      return;
    }
    // Si l'aspect est évalué (significatif ou non), le critère est obligatoire (≥10 car.)
    if (isEnv && formAspectSignificatif !== 'NON_EVALUE') {
      if (!formCritereSignificativite || formCritereSignificativite.trim().length < 10) {
        setFormSignificativiteError("Le critère de significativité retenu est obligatoire et doit comporter au moins 10 caractères.");
        return;
      }
    }
    if (isEnv && formDateCommAspect) {
      if (formAspectSignificatif !== 'SIGNIFICATIF') {
        setFormError("La communication ne concerne que les aspects significatifs : videz la date ou classez l'aspect comme significatif.");
        return;
      }
      if (formDateCommAspect > getTodayLocalDateString()) {
        setFormError("La date de communication ne peut pas être dans le futur.");
        return;
      }
      if (formDestCommAspect.trim().length < 3) {
        setFormError("Indiquez les niveaux ou fonctions destinataires de la communication de l'aspect significatif.");
        return;
      }
    }
    setFormSignificativiteError(null);

    const hasSource = (isEnv || typeQual) && formClauseOrigine && formSourceReference.trim();

    const payload: any = {
      site: lockedSite || formSite,
      typeRisque: formTypeRisque,
      categorie: sanitizeInput(formCategorie).trim(),
      activiteConcernee: sanitizeInput(formActivite).trim(),
      dangerIdentifie: sanitizeInput(formDanger).trim(),
      consequencePotentielle: sanitizeInput(formConsequence).trim(),
      probabiliteInitiale: Number(formProbaInit) as NiveauProbabilite,
      graviteInitiale: Number(formGravInit) as NiveauGravite,
      mesuresMaitrise: mesuresArray.map(m => sanitizeInput(m)),
      planActionId: formPlanActionId || undefined,
      probabiliteResiduelle: Number(formProbaRes) as NiveauProbabilite,
      graviteResiduelle: Number(formGravRes) as NiveauGravite,
      responsable: sanitizeInput(formResponsable).trim(),
      dateEvaluation: formDateEval,
      dateProchaineRevision: formDateRevision,
      statut: formStatut,
      documentDirLie: formDocumentDir.trim() ? sanitizeInput(formDocumentDir).trim() : undefined,
      natureRisqueOpportunite: formNatureRisqueOpp,
      travailleursConsultes: formTravailleursConsultes.trim() ? sanitizeInput(formTravailleursConsultes).trim() : undefined,
      origineContexte: typeSec && formOrigineContexte.trim() ? sanitizeInput(formOrigineContexte).trim() : undefined,
      impactAttendu: typeQual && formImpactAttendu.trim() ? sanitizeInput(formImpactAttendu).trim() : undefined,
      situationTravail: typeSec ? (formSituationTravail || undefined) : undefined,
      personnesExposees: typeSec && formPersonnesExposees.length > 0 ? formPersonnesExposees : undefined,
      etapeCycleDeVie: isEnv && formEtapeCycleDeVie ? formEtapeCycleDeVie : undefined,
      conditionFonctionnement: isEnv && formConditionFonctionnement ? formConditionFonctionnement : undefined,
      maitriseOuInfluence: isEnv && formMaitriseOuInfluence ? formMaitriseOuInfluence : undefined,
      dateCommunicationAspect: isEnv && formAspectSignificatif === 'SIGNIFICATIF' && formDateCommAspect ? formDateCommAspect : undefined,
      destinatairesCommunicationAspect: isEnv && formAspectSignificatif === 'SIGNIFICATIF' && formDateCommAspect && formDestCommAspect.trim() ? sanitizeInput(formDestCommAspect).trim() : undefined,
      aspectSignificatif: isEnv && formAspectSignificatif !== 'NON_EVALUE' ? (formAspectSignificatif === 'SIGNIFICATIF') : undefined,
      critereSignificativite: isEnv && formAspectSignificatif !== 'NON_EVALUE' && formCritereSignificativite.trim() ? sanitizeInput(formCritereSignificativite).trim() : undefined,
      sourceTracable: hasSource ? {
        clauseOrigine: formClauseOrigine as '4.1' | '4.2' | '6.1.2' | '6.1.3',
        reference: sanitizeInput(formSourceReference).trim()
      } : undefined
    };

    try {
      if (editingRisque) {
        await db.updateRisqueRegistre(editingRisque.id, payload);
      } else {
        await db.createRisqueRegistre(payload);
      }
    } catch (err) {
      console.warn('Enregistrement du risque impossible', err);
      setFormError("L'enregistrement a échoué. Vos saisies sont conservées : réessayez.");
      return;
    }
    setIsModalOpen(false);
    showToast(editingRisque ? 'Risque mis à jour.' : 'Risque enregistré dans le registre.');
    loadData();
  };

  const liveCritInit = formProbaInit === '' || formGravInit === '' ? 0 : Number(formProbaInit) * Number(formGravInit);
  const liveCritRes = formProbaRes === '' || formGravRes === '' ? 0 : Number(formProbaRes) * Number(formGravRes);

  const labelsContextuels = {
    danger: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Aspect environnemental *'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Opportunité qualité identifiée *' : 'Risque qualité / Dysfonctionnement potentiel *')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Opportunité S&ST identifiée *' : 'Danger identifié *'),
    dangerPlaceholder: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Ex: Fuite d\'huile d\'engins, consommation d\'eau de foration, poussières...'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Automatisation de la saisie des rapports, fidélisation client...' : 'Ex: Retard d\'avancement vs planning, non-respect du plan de tir...')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Adapter le poste de travail aux travailleurs, éliminer un danger à la source, améliorer l\'ergonomie d\'un poste...' : 'Ex: Chutes de pierres / Gaz toxiques CO-NO2...'),
    consequence: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Impact environnemental potentiel *'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Bénéfice attendu (satisfaction / efficience) *' : 'Impact sur la satisfaction client / non-conformité *')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Bénéfice S&ST attendu *' : 'Conséquence potentielle *'),
    consequencePlaceholder: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Ex: Contamination locale des sols, empoussièrement des galeries, gaspillage d\'eau...'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Gain de 2h/jour par agent, zéro réclamation sur les rapports...' : 'Ex: Réclamation du donneur d\'ordre, pénalités contractuelles de retard, perte de confiance client...')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Réduction de la pénibilité physique, élimination de l\'exposition, diminution des risques d\'accidents...' : 'Ex: Écrasement, traumatisme, intoxication...'),
    titreEvaluation: formTypeRisque === 'ENVIRONNEMENT'
      ? '1. Évaluation Initiale de la Significativité (Sans Mesures)'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? '1. Évaluation du Potentiel de l\'Opportunité' : '1. Évaluation Initiale du Risque Qualité (Sans Mesures)')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? '1. Évaluation du Potentiel de l\'Opportunité S&ST' : '1. Évaluation Initiale du Risque (Sans Mesures)'),
    mesures: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Mesures de maîtrise opérationnelle environnementale (une par ligne)'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Actions pour exploiter l\'opportunité (une par ligne)' : 'Dispositions préventives et contrôles qualité (une par ligne)')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Actions pour exploiter l\'opportunité S&ST (une par ligne)' : 'Mesures de maîtrise appliquées (une par ligne)'),
    mesuresPlaceholder: formTypeRisque === 'ENVIRONNEMENT'
      ? 'Ex: Bacs de rétention étanches sous compresseurs\nPompage des venues d\'eau vers réseau donneur d\'ordre\nArrosage des pistes et foration sous eau'
      : formTypeRisque === 'QUALITE'
        ? (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Déploiement de la tablette de saisie terrain\nFormation des opérateurs de quart\nRevue mensuelle du tableau de bord' : 'Ex: Étalonnage mensuel des instruments topo\nDouble contrôle du plan de tir avant exécution\nCheck-list de fin de poste')
        : (formNatureRisqueOpp === 'OPPORTUNITE' ? 'Ex: Adapter le poste de travail aux travailleurs\nÉliminer un danger à la source\nAméliorer l\'ergonomie d\'un poste' : 'Ex: Port du casque avec jugulaire\nContrôle obligatoire à la barre à purger\nPose de boulons d\'ancrage')
  };

  const getCriticiteBadge = (crit: number) => {
    if (crit >= 9) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-rose-500/20 text-rose-400 border border-rose-500/40">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse" />
          CRITIQUE ({crit})
        </span>
      );
    }
    if (crit >= 5) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-amber-500/20 text-amber-400 border border-amber-500/40">
          <span className="w-2 h-2 rounded-full bg-amber-500" />
          MOYEN ({crit})
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-black bg-emerald-500/20 text-emerald-400 border border-emerald-500/40">
        <span className="w-2 h-2 rounded-full bg-emerald-500" />
        FAIBLE ({crit})
      </span>
    );
  };

  const getTypeRisqueBadge = (type?: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE') => {
    const t = type || 'SECURITE';
    if (t === 'ENVIRONNEMENT') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
          ENVIRONNEMENT (14001)
        </span>
      );
    }
    if (t === 'QUALITE') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
          QUALITÉ (9001)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40">
        SÉCURITÉ (45001)
      </span>
    );
  };

  const todayStr = getTodayLocalDateString();
  const totalPages = Math.max(1, Math.ceil(risques.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageRisques = risques.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  return (
    <div className="space-y-6 pb-12 text-slate-900">
      {/* HEADER BANNER EXCELLENCE */}
      <div 
        className="rounded-[2.5rem] p-6 sm:p-8 border border-[#D4AF37]/40 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden text-white transition-all duration-300"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="space-y-3 relative z-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[9px] font-black bg-slate-900/60 text-amber-200 px-3.5 py-1.5 rounded-full uppercase tracking-widest backdrop-blur-sm border border-[#D4AF37]/50">
              Standard Haute Sécurité d'Excellence
            </span>
            <span className="text-[9px] font-black bg-white/90 text-slate-900 px-3.5 py-1.5 rounded-full uppercase tracking-widest border border-[#D4AF37]/40 backdrop-blur-md shadow-sm">
              ISO 45001 (6.1.2) • ISO 14001 (6.1.2) • ISO 9001 (6.1)
            </span>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wider uppercase leading-none flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <ShieldAlert className="w-7 h-7" />
              </div>
              <span>Registre des Risques & Aspects QHSE</span>
            </h1>
            <p className="text-amber-100/90 font-bold max-w-3xl text-xs sm:text-sm mt-3 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Identification des dangers, évaluation des risques et aspects environnementaux/qualité, et suivi des mesures de maîtrise par site.
            </p>
          </div>
        </div>

        {canWriteData(db.getCurrentUser()) && <button
          onClick={handleOpenNew}
          className="relative z-10 flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:shadow-xl transition-all cursor-pointer self-start md:self-auto shrink-0 active:scale-95"
        >
          <Plus className="w-4 h-4" />
          Nouveau Risque Identifié
        </button>}
      </div>

      {/* FILTRES ET STATISTIQUES RAPIDES */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Filter className="w-4 h-4 text-[#D4AF37]" />
            <span className="text-xs font-bold uppercase text-slate-500">Site :</span>
            {lockedSite ? (
              <span className="px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200 text-xs font-black uppercase text-slate-800">{lockedSite}</span>
            ) : (
            <select
              value={filterSite}
              onChange={(e) => setFilterSite(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="TOUS">Tous les sites</option>
              <option value="SMI">SMI</option>
              <option value="OUMEJRANE">Oumejrane</option>
              <option value="KOUDIA">Koudia</option>
              <option value="OUANSIMI">Ouansimi</option>
              <option value="BOU-AZZER">Bou-Azzer</option>
            </select>
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase text-slate-500">Type :</span>
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="TOUS">Tous types (QHSE)</option>
              <option value="SECURITE">Sécurité (ISO 45001)</option>
              <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
              <option value="QUALITE">Qualité (ISO 9001)</option>
            </select>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold uppercase text-slate-500">Statut :</span>
            <select
              value={filterStatut}
              onChange={(e) => setFilterStatut(e.target.value as any)}
              className="bg-slate-50 border border-slate-200 rounded-xl px-3 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none focus:border-[#D4AF37]"
              data-testid="rr-filter-statut"
            >
              <option value="TOUS">Tous statuts</option>
              <option value="ACTIF">Actif</option>
              <option value="MAITRISE">Maîtrisé</option>
              <option value="OBSOLETE">Obsolète</option>
            </select>
          </div>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Rechercher un danger, une activité, un responsable..."
              className="bg-slate-50 border border-slate-200 rounded-xl pl-9 pr-3 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none focus:border-[#D4AF37] w-72"
              data-testid="rr-search"
            />
          </div>
        </div>

        <div className="flex items-center gap-4 text-xs font-semibold">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-100 border border-slate-200">
            <span className="text-slate-500">Total :</span>
            <strong className="text-slate-900 font-mono">{risques.length}</strong>
          </div>
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 border border-rose-200">
            <span className="text-rose-600">Critiques actifs (≥ 9) :</span>
            <strong className="text-rose-700 font-mono">
              {risques.filter(r => (r.statut || 'ACTIF') !== 'OBSOLETE' && (r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle)) >= 9).length}
            </strong>
          </div>
        </div>
      </div>

      <details className="bg-white rounded-2xl border border-slate-200 shadow-sm px-4 py-3 text-xs text-slate-600">
        <summary className="cursor-pointer font-black uppercase tracking-wider text-[10px] text-slate-500">
          Critères d'évaluation utilisés par la plateforme (matrice de la plateforme)
        </summary>
        <div className="mt-2 space-y-1 leading-relaxed">
          <p>Criticité = probabilité (1 à 4) × gravité (1 à 4). Niveaux : <strong>Faible</strong> de 1 à 4, <strong>Moyen</strong> de 5 à 8, <strong>Critique</strong> à partir de 9.</p>
          <p>La norme laisse à l'organisme le choix de ses critères d'évaluation : cette matrice est celle de la plateforme et doit être validée par la direction de Hydromines.</p>
        </div>
      </details>

      {/* TABLEAU DES RISQUES */}
      {loading ? (
        <div className="p-12 text-center text-slate-500 bg-white rounded-3xl border border-slate-200 shadow-sm animate-pulse">
          Chargement du registre des risques...
        </div>
      ) : risques.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-3xl border border-slate-200 shadow-sm space-y-3">
          <ShieldAlert className="w-12 h-12 text-slate-400 mx-auto" />
          <p className="text-slate-600 text-sm font-semibold">Aucun risque enregistré pour ce filtre.</p>
          {canWriteData(db.getCurrentUser()) && <button
            onClick={handleOpenNew}
            className="px-5 py-2.5 rounded-xl bg-[#D4AF37] text-slate-950 text-xs font-black uppercase tracking-wider hover:bg-[#c49f2e] transition-all cursor-pointer inline-flex items-center gap-1.5 shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" />
            Ajouter un premier risque
          </button>}
        </div>
      ) : (
        <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 text-slate-500 font-bold uppercase tracking-wider text-[10px] border-b border-slate-200">
                <tr>
                  <th className="p-4">Site, Type & Catégorie</th>
                  <th className="p-4">Danger & Activité</th>
                  <th className="p-4 text-center">Criticité Initiale</th>
                  <th className="p-4">Mesures de Maîtrise</th>
                  <th className="p-4 text-center">Criticité Résiduelle</th>
                  <th className="p-4">Responsable & Échéance</th>
                  <th className="p-4 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {pageRisques.map((r) => {
                  const critInit = r.criticiteInitiale ?? (r.probabiliteInitiale * r.graviteInitiale);
                  const critRes = r.criticiteResiduelle ?? (r.probabiliteResiduelle * r.graviteResiduelle);
                  const isRetard = r.statut !== 'OBSOLETE' && !!r.dateProchaineRevision && r.dateProchaineRevision < todayStr;
                  const capa = r.planActionId ? allCapas.find(p => p.id === r.planActionId) : null;

                  return (
                    <tr key={r.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="p-4 space-y-1 align-top">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-800 font-black uppercase text-[10px] border border-slate-200">
                            {r.site}
                          </span>
                          {getTypeRisqueBadge(r.typeRisque)}
                          <span className={`inline-block px-2 py-0.5 rounded border font-bold uppercase text-[10px] ${r.statut === 'OBSOLETE' ? 'bg-slate-100 text-slate-500 border-slate-300' : r.statut === 'MAITRISE' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' : 'bg-amber-50 text-amber-700 border-amber-200'}`}>
                            {r.statut === 'OBSOLETE' ? 'Obsolète' : r.statut === 'MAITRISE' ? 'Maîtrisé' : 'Actif'}
                          </span>
                          {r.natureRisqueOpportunite === 'OPPORTUNITE' && (
                            <span className="inline-block px-2 py-0.5 rounded bg-cyan-50 text-cyan-700 border border-cyan-200 font-bold uppercase text-[10px]">
                              OPPORTUNITÉ
                            </span>
                          )}
                          {r.typeRisque === 'ENVIRONNEMENT' && r.aspectSignificatif !== undefined && (
                            r.aspectSignificatif ? (
                              <span className="inline-block px-2 py-0.5 rounded bg-rose-50 text-rose-700 border border-rose-200 font-bold text-[10px]">
                                Significatif
                              </span>
                            ) : (
                              <span className="inline-block px-2 py-0.5 rounded bg-slate-100 text-slate-600 border border-slate-300 font-bold text-[10px]">
                                Non significatif
                              </span>
                            )
                          )}
                        </div>
                        <p className="font-bold text-slate-900 block">{r.categorie}</p>
                        {r.documentDirLie && (
                          <p className="text-[10px] text-slate-500 italic">DIR: {r.documentDirLie}</p>
                        )}
                      </td>

                      <td className="p-4 space-y-1 align-top max-w-xs">
                        <p className="font-bold text-rose-600 text-sm">{r.dangerIdentifie}</p>
                        <p className="text-slate-600 text-[11px]"><strong className="text-slate-800">Activité :</strong> {r.activiteConcernee}</p>
                        <p className="text-slate-500 text-[10px]"><strong className="text-slate-700">Conséquence :</strong> {r.consequencePotentielle}</p>
                        {r.origineContexte && (
                          <p className="text-[10px] text-slate-500"><strong className="text-slate-700">Origine :</strong> {r.origineContexte}</p>
                        )}
                        {r.impactAttendu && (
                          <p className="text-[10px] text-slate-500"><strong className="text-slate-700">Impact attendu :</strong> {r.impactAttendu}</p>
                        )}
                        {r.situationTravail && (
                          <p className="text-[10px] text-indigo-700 bg-indigo-50 rounded px-1.5 py-0.5 inline-block border border-indigo-200 mr-1">
                            ⚙️ Situation : {r.situationTravail === 'HABITUELLE' ? 'Habituelle' : r.situationTravail === 'INHABITUELLE' ? 'Inhabituelle' : 'Urgence potentielle'}
                          </p>
                        )}
                        {r.personnesExposees && r.personnesExposees.length > 0 && (
                          <p className="text-[10px] text-amber-800 bg-amber-50 rounded px-1.5 py-0.5 inline-block border border-amber-200">
                            🛡️ Exposés : {r.personnesExposees.map(p => p === 'TRAVAILLEURS' ? 'Travailleurs' : p === 'INTERVENANTS_EXTERIEURS' ? 'Intervenants ext.' : p === 'VISITEURS' ? 'Visiteurs' : 'Voisinage').join(', ')}
                          </p>
                        )}
                        {r.travailleursConsultes && (
                          <p className="text-[10px] text-emerald-700 bg-emerald-50 rounded px-1.5 py-0.5 inline-block border border-emerald-200">
                            👥 Ayant participé (§5.4 e 2) : {r.travailleursConsultes}
                          </p>
                        )}
                        {r.typeRisque === 'ENVIRONNEMENT' && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {r.etapeCycleDeVie && (() => {
                              const etapeActuelle = normaliserEtapeCycleDeVie(r.etapeCycleDeVie);
                              return etapeActuelle ? (
                                <span className="text-[10px] text-teal-700 bg-teal-50 rounded px-1.5 py-0.5 border border-teal-200" title={ETAPES_CYCLE_DE_VIE_LABELS[etapeActuelle]}>
                                  🔄 {ETAPES_CYCLE_DE_VIE_COURT[etapeActuelle]}
                                </span>
                              ) : (
                                <span data-testid="etape-a-reclasser" className="text-[10px] text-amber-800 bg-amber-50 rounded px-1.5 py-0.5 border border-amber-300">
                                  🔄 Étape à reclasser{estEtapeAncienne(r.etapeCycleDeVie) ? ` (ancienne : ${ETAPES_ANCIENNES_LABELS[r.etapeCycleDeVie]})` : ''}
                                </span>
                              );
                            })()}
                            {r.conditionFonctionnement && (
                              <span className="text-[10px] text-sky-700 bg-sky-50 rounded px-1.5 py-0.5 border border-sky-200">
                                ⚡ {r.conditionFonctionnement === 'NORMALE' ? 'Normale' : r.conditionFonctionnement === 'ANORMALE' ? 'Anormale' : 'Urgence'}
                              </span>
                            )}
                            {r.maitriseOuInfluence && (
                              <span className="text-[10px] text-emerald-700 bg-emerald-50 rounded px-1.5 py-0.5 border border-emerald-200">
                                🎯 {r.maitriseOuInfluence === 'MAITRISE' ? 'Maîtrisé' : 'Influencé'}
                              </span>
                            )}
                            {r.critereSignificativite && (
                              <span className="text-[10px] text-slate-600 bg-slate-50 rounded px-1.5 py-0.5 border border-slate-200 block w-full truncate" title={r.critereSignificativite}>
                                Critère : {r.critereSignificativite}
                              </span>
                            )}
                          </div>
                        )}
                      </td>

                      <td className="p-4 text-center align-top whitespace-nowrap">
                        <div className="space-y-1">
                          <span className="text-slate-500 font-mono text-[11px]">{r.probabiliteInitiale} × {r.graviteInitiale} =</span>
                          <div>{getCriticiteBadge(critInit)}</div>
                        </div>
                      </td>

                      <td className="p-4 align-top max-w-xs space-y-2">
                        {Array.isArray(r.mesuresMaitrise) && r.mesuresMaitrise.length > 0 ? (
                          <ul className="list-disc list-inside space-y-0.5 text-slate-700 text-[11px]">
                            {r.mesuresMaitrise.map((m, idx) => (
                              <li key={idx} className="truncate">{m}</li>
                            ))}
                          </ul>
                        ) : (
                          <span className="text-slate-400 italic">Aucune mesure spécifiée</span>
                        )}

                        {capa && (
                          <div className="p-2 rounded-xl bg-amber-50 border border-amber-200 text-[10px] space-y-0.5">
                            <span className="text-amber-800 font-bold block">CAPA Lié :</span>
                            <p className="text-slate-700 truncate">{capa.description}</p>
                          </div>
                        )}
                      </td>

                      <td className="p-4 text-center align-top whitespace-nowrap">
                        <div className="space-y-1">
                          <span className="text-slate-500 font-mono text-[11px]">{r.probabiliteResiduelle} × {r.graviteResiduelle} =</span>
                          <div>{getCriticiteBadge(critRes)}</div>
                        </div>
                      </td>

                      <td className="p-4 align-top space-y-1 whitespace-nowrap">
                        <p className="text-slate-900 font-semibold">{r.responsable}</p>
                        <p className="text-slate-500 text-[10px]">Évalué le: {r.dateEvaluation}</p>
                        <p className={`text-[10px] font-bold ${isRetard ? 'text-rose-600' : 'text-emerald-600'}`}>
                          Révision: {r.dateProchaineRevision} {isRetard && '(EN RETARD)'}
                        </p>
                      </td>

                      <td className="p-4 text-center align-top whitespace-nowrap">
                        <div className="flex items-center justify-center gap-1.5">
                          {canWriteData(db.getCurrentUser()) && <button
                            onClick={() => handleOpenEdit(r)}
                            className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 cursor-pointer"
                            title="Éditer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>}
                          {isAdmin && (
                            (canWriteData(db.getCurrentUser()) && <button
                              onClick={() => handleDelete(r)}
                              className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 cursor-pointer"
                              title="Supprimer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>)
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
          {totalPages > 1 && (
            <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 text-xs font-bold text-slate-500">
              <span>Page {safePage} / {totalPages} — {risques.length} risque(s)</span>
              <div className="flex gap-2">
                <button type="button" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} className="px-3 py-1.5 rounded-lg bg-slate-100 disabled:opacity-40 cursor-pointer" data-testid="rr-prev">Précédent</button>
                <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} className="px-3 py-1.5 rounded-lg bg-slate-100 disabled:opacity-40 cursor-pointer" data-testid="rr-next">Suivant</button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* MODAL FORMULAIRE NOUVEAU / ÉDITION RISQUE */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl w-full max-w-3xl max-h-[90vh] flex flex-col shadow-2xl text-white overflow-hidden my-auto">
            <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-950/60">
              <div className="flex items-center gap-3">
                <ShieldAlert className="w-6 h-6 text-rose-500" />
                <div>
                  <h3 className="text-base font-black uppercase tracking-wider text-rose-400">
                    {editingRisque ? 'Éditer le Risque / Aspect QHSE' : 'Identifier un Nouveau Risque / Aspect (ISO 45001 / 14001 / 9001)'}
                  </h3>
                  <p className="text-xs text-slate-400">Évaluation matricielle des risques et opportunités HydroMines</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-6 overflow-y-auto flex-1 text-xs">
              {/* Ligne 1: Site, Type de Risque & Catégorie */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Site *</label>
                  <select
                    value={lockedSite || formSite}
                    disabled={!!lockedSite}
                    onChange={(e) => { setFormSite(e.target.value as Site); setFormSourceReference(''); setFormPlanActionId(''); }}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="SMI">SMI</option>
                    <option value="OUMEJRANE">Oumejrane</option>
                    <option value="KOUDIA">Koudia</option>
                    <option value="OUANSIMI">Ouansimi</option>
                    <option value="BOU-AZZER">Bou-Azzer</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Type de risque *</label>
                  <select
                    value={formTypeRisque}
                    onChange={(e) => setFormTypeRisque(e.target.value as any)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  >
                    <option value="SECURITE">Sécurité (ISO 45001)</option>
                    <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
                    <option value="QUALITE">Qualité (ISO 9001)</option>
                    <option value="MULTIPLE">Intégré / Multiple (SST, ENV & Qualité)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Catégorie de risque *</label>
                  <input
                    type="text"
                    required
                    list="categories-risques-suggestions"
                    value={formCategorie}
                    onChange={(e) => setFormCategorie(e.target.value)}
                    placeholder="Ex: Soutènement / Purge, Eaux de galerie, Contrôle qualité..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                  <datalist id="categories-risques-suggestions">
                    <option value="Soutènement / Purge" />
                    <option value="Chutes de pierres / Éboulement" />
                    <option value="Tir & Explosifs" />
                    <option value="Gaz miniers & Aérage" />
                    <option value="Circulation & Engins" />
                    <option value="Travail en hauteur" />
                    <option value="Électricité & Énergie" />
                    <option value="Manutention manuelle & Ergonomie" />
                    <option value="Organisation du travail" />
                    <option value="Charge de travail et horaires" />
                    <option value="Relations de travail (harcèlement, intimidation)" />
                    <option value="Facteurs humains" />
                    <option value="Culture de sécurité" />
                    <option value="Eaux de galerie (pompage vers le point désigné)" />
                    <option value="Contrôle qualité" />
                  </datalist>
                </div>
              </div>

              {/* SECTION SÉCURITÉ ISO 45001:2018 (Clauses 6.1.2.1/2 Risques & 6.1.2.3 Opportunités S&ST) */}
              {typeSec && (
                <div className="p-4 bg-rose-950/20 border border-rose-500/30 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-rose-400 uppercase tracking-wider text-[11px] block">
                        Exigence ISO 45001:2018 — Clauses 6.1.2.1/2 (Risques S&ST) & 6.1.2.3 (Opportunités S&ST)
                      </span>
                      <p className="text-[11px] text-slate-400">
                        Distinction formelle entre risques pour la S&ST et opportunités pour la S&ST (ex: adapter le poste aux travailleurs, éliminer un danger à la source, ergonomie)
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Nature de l&apos;élément *</label>
                      <select
                        value={formNatureRisqueOpp}
                        onChange={(e) => setFormNatureRisqueOpp(e.target.value as 'RISQUE' | 'OPPORTUNITE')}
                        className="w-full bg-slate-900 border border-rose-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-400"
                      >
                        <option value="RISQUE">Risque S&ST (Clauses 6.1.2.1 & 6.1.2.2)</option>
                        <option value="OPPORTUNITE">Opportunité S&ST (Clause 6.1.2.3)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">
                        {formNatureRisqueOpp === 'OPPORTUNITE' ? "Axe d'opportunité S&ST" : "Origine / Contexte"}
                      </label>
                      <input
                        type="text"
                        value={formOrigineContexte}
                        onChange={(e) => setFormOrigineContexte(e.target.value)}
                        placeholder={formNatureRisqueOpp === 'OPPORTUNITE' ? "Ex: Adapter le poste de travail, éliminer le danger à la source..." : "Ex: Front de taille, méthode de tir..."}
                        className="w-full bg-slate-900 border border-rose-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-400 placeholder:text-slate-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION ENVIRONNEMENT ISO 14001:2026 */}
              {typeEnv && (
                <div className="space-y-4">
                  {/* Bloc Clause 6.1.4 (Risques & Opportunités + Traçabilité) */}
                  <div className="p-4 bg-emerald-950/20 border border-emerald-500/30 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-emerald-400 uppercase tracking-wider text-[11px] block">
                          Exigence ISO 14001:2026 — Clause 6.1.4 (Risques & Opportunités)
                        </span>
                        <p className="text-[11px] text-slate-400">
                          Identification de la nature et traçabilité documentée vers la source d&apos;origine
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">Nature de l&apos;élément *</label>
                        <select
                          value={formNatureRisqueOpp}
                          onChange={(e) => setFormNatureRisqueOpp(e.target.value as 'RISQUE' | 'OPPORTUNITE')}
                          className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-400 text-sm"
                        >
                          <option value="RISQUE">Risque environnemental</option>
                          <option value="OPPORTUNITE">Opportunité environnementale</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">Clause d&apos;origine</label>
                        <select
                          value={formClauseOrigine}
                          onChange={(e) => setFormClauseOrigine(e.target.value as any)}
                          className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-400 text-sm"
                        >
                          <option value="">-- Non spécifiée (Optionnel) --</option>
                          <option value="4.1">4.1 Contexte</option>
                          <option value="4.2">4.2 Parties intéressées</option>
                          <option value="6.1.2">6.1.2 Aspects environnementaux</option>
                          <option value="6.1.3">6.1.3 Obligations de conformité</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">
                          Référence source {formClauseOrigine === '4.1' && '(Condition 4.1)'}
                        </label>
                        {formClauseOrigine === '4.1' ? (
                          (() => {
                            const ctx = db.getContexteEnvironnemental(formSite);
                            const conditionsOui = (ctx?.conditions || []).filter((c) => c.pertinence === 'OUI');
                            if (conditionsOui.length === 0) {
                              return (
                                <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs">
                                  Déterminez d&apos;abord les conditions environnementales dans la page Cartographie des processus
                                </div>
                              );
                            }
                            return (
                              <select
                                value={formSourceReference}
                                onChange={(e) => setFormSourceReference(e.target.value)}
                                className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-400 text-sm"
                              >
                                <option value="">-- Sélectionner la condition environnementale déterminée --</option>
                                {conditionsOui.map((c) => (
                                  <option key={c.code} value={c.code}>
                                    {c.libelle ? `${c.libelle} (${c.code})` : c.code}
                                  </option>
                                ))}
                              </select>
                            );
                          })()
                        ) : (
                          <input
                            type="text"
                            value={formSourceReference}
                            onChange={(e) => setFormSourceReference(e.target.value)}
                            placeholder="Ex: Analyse de contexte 4.1, Registre des PI 4.2..."
                            className="w-full bg-slate-900 border border-emerald-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-emerald-400 placeholder:text-slate-500 text-sm"
                          />
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bloc Aspect environnemental (ISO 14001 6.1.2) */}
                  <div className="p-4 bg-teal-950/20 border border-teal-500/30 rounded-2xl space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <span className="font-bold text-teal-400 uppercase tracking-wider text-[11px] block">
                          Aspect environnemental (ISO 14001 6.1.2)
                        </span>
                        <p className="text-[11px] text-slate-400">
                          Perspective de cycle de vie, conditions de fonctionnement, maîtrise/influence et significativité
                        </p>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      {/* Étape du cycle de vie */}
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">Étape du cycle de vie</label>
                        <select
                          value={formEtapeCycleDeVie}
                          onChange={(e) => setFormEtapeCycleDeVie(e.target.value as any)}
                          className="w-full bg-slate-900 border border-teal-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-teal-400 text-sm"
                        >
                          <option value="">Non renseignée</option>
                          {ETAPES_CYCLE_DE_VIE.map((etape) => (
                            <option key={etape} value={etape}>
                              {ETAPES_CYCLE_DE_VIE_LABELS[etape]}
                            </option>
                          ))}
                        </select>
                        {formEtapeAncienne && !formEtapeCycleDeVie && (
                          <p data-testid="etape-ancienne-info" className="text-[11px] text-amber-400 mt-1">
                            Ancienne étape « {formEtapeAncienne} » : choisissez l'étape du nouveau cycle.
                          </p>
                        )}
                      </div>

                      {/* Condition de fonctionnement */}
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">Condition de fonctionnement</label>
                        <select
                          value={formConditionFonctionnement}
                          onChange={(e) => setFormConditionFonctionnement(e.target.value as any)}
                          className="w-full bg-slate-900 border border-teal-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-teal-400 text-sm"
                        >
                          <option value="">Non spécifiée</option>
                          <option value="NORMALE">Normale</option>
                          <option value="ANORMALE">Anormale</option>
                          <option value="URGENCE">Situation d&apos;urgence</option>
                        </select>
                      </div>

                      {/* Maîtrisé ou influencé */}
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">Maîtrisé ou influencé par Hydromines</label>
                        <select
                          value={formMaitriseOuInfluence}
                          onChange={(e) => setFormMaitriseOuInfluence(e.target.value as any)}
                          className="w-full bg-slate-900 border border-teal-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-teal-400 text-sm"
                        >
                          <option value="">Non spécifié</option>
                          <option value="MAITRISE">Maîtrisé</option>
                          <option value="INFLUENCE">Influencé</option>
                        </select>
                      </div>
                    </div>

                    {/* Évaluation de la significativité & critère */}
                    <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3">
                      <div>
                        <label className="block text-slate-300 font-semibold mb-1 text-sm">
                          Évaluation de la significativité (ISO 14001 §6.1.2)
                        </label>
                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              setFormAspectSignificatif('NON_EVALUE');
                              setFormSignificativiteError(null);
                            }}
                            className={`p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                              formAspectSignificatif === 'NON_EVALUE'
                                ? 'bg-slate-800 text-white border-slate-600 ring-2 ring-slate-500/50'
                                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
                            }`}
                          >
                            ⚪ Non encore évalué
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormAspectSignificatif('SIGNIFICATIF');
                              setFormSignificativiteError(null);
                            }}
                            className={`p-2.5 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                              formAspectSignificatif === 'SIGNIFICATIF'
                                ? 'bg-rose-950/60 text-rose-300 border-rose-500 ring-2 ring-rose-500/50'
                                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-rose-400'
                            }`}
                          >
                            🔴 Aspect significatif
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setFormAspectSignificatif('NON_SIGNIFICATIF');
                              setFormSignificativiteError(null);
                            }}
                            className={`p-2.5 rounded-xl border text-xs font-semibold transition-all cursor-pointer ${
                              formAspectSignificatif === 'NON_SIGNIFICATIF'
                                ? 'bg-slate-700 text-slate-200 border-slate-500 ring-2 ring-slate-500/50'
                                : 'bg-slate-900/60 text-slate-400 border-slate-800 hover:text-slate-200'
                            }`}
                          >
                            🔘 Évalué non significatif
                          </button>
                        </div>
                      </div>

                      {formAspectSignificatif !== 'NON_EVALUE' && (
                        <div className="space-y-1.5 pt-1">
                          <label className="block text-slate-300 font-semibold text-xs">
                            Critère de significativité retenu * <span className="text-slate-400 font-normal">(minimum 10 caractères)</span>
                          </label>
                          <input
                            type="text"
                            value={formCritereSignificativite}
                            onChange={(e) => {
                              setFormCritereSignificativite(e.target.value);
                              if (e.target.value.trim().length >= 10) {
                                setFormSignificativiteError(null);
                              }
                            }}
                            placeholder="Ex: Criticité brute ≥ 9, obligation légale de rejet, plainte riverains..."
                            className="w-full bg-slate-900 border border-teal-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-teal-400 placeholder:text-slate-500 text-sm"
                          />
                          {formSignificativiteError && (
                            <p className="text-xs text-rose-400 font-medium">
                              ⚠️ {formSignificativiteError}
                            </p>
                          )}
                          <p className="text-[11px] text-slate-400">
                            Précisez la règle décisionnelle ayant conduit à classer cet aspect comme {formAspectSignificatif === 'SIGNIFICATIF' ? 'significatif' : 'non significatif'}.
                          </p>
                        </div>
                      )}
                    </div>

                    {formAspectSignificatif === 'SIGNIFICATIF' && (
                      <div className="p-3 bg-slate-950/70 border border-slate-800 rounded-xl space-y-3" data-testid="aspect-comm-bloc">
                        <label className="block text-slate-300 font-semibold text-sm">
                          Communication de l'aspect significatif aux niveaux et fonctions (ISO 14001 §6.1.2)
                        </label>
                        <div className="grid grid-cols-2 gap-3">
                          <input
                            data-testid="aspect-comm-date"
                            type="date"
                            max={getTodayLocalDateString()}
                            value={formDateCommAspect}
                            onChange={(e) => setFormDateCommAspect(e.target.value)}
                            className="w-full bg-slate-900 border border-teal-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-teal-400 text-sm"
                          />
                          <input
                            data-testid="aspect-comm-dest"
                            type="text"
                            value={formDestCommAspect}
                            onChange={(e) => setFormDestCommAspect(e.target.value)}
                            placeholder="Destinataires (ex : chefs de poste, mineurs, mécaniciens)"
                            className="w-full bg-slate-900 border border-teal-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-teal-400 placeholder:text-slate-600 text-sm"
                          />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* SECTION QUALITÉ ISO 9001:2026 (Clauses 6.1.2 Risques & 6.1.3 Opportunités) */}
              {typeQual && (
                <div className="p-4 bg-indigo-950/20 border border-indigo-500/30 rounded-2xl space-y-4">
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="font-bold text-indigo-400 uppercase tracking-wider text-[11px] block">
                        Exigence ISO 9001:2026 — Clauses 6.1.2 (Risques) & 6.1.3 (Opportunités)
                      </span>
                      <p className="text-[11px] text-slate-400">
                        Distinction formelle entre risques (menaces sur la conformité/satisfaction) et opportunités
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Nature de l&apos;élément</label>
                      <select
                        value={formNatureRisqueOpp}
                        onChange={(e) => setFormNatureRisqueOpp(e.target.value as 'RISQUE' | 'OPPORTUNITE')}
                        className="w-full bg-slate-900 border border-indigo-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-400"
                      >
                        <option value="RISQUE">Risque qualité (Clause 6.1.2)</option>
                        <option value="OPPORTUNITE">Opportunité qualité (Clause 6.1.3)</option>
                      </select>
                    </div>

                    {!typeEnv && (
                      <div className="md:col-span-2 grid grid-cols-1 md:grid-cols-2 gap-4" data-testid="risque-origine-qualite">
                        <div>
                          <label className="block text-slate-300 font-semibold mb-1">Origine (ISO 9001 §6.1.1)</label>
                          <select
                            value={formClauseOrigine === '4.1' || formClauseOrigine === '4.2' ? formClauseOrigine : ''}
                            onChange={(e) => setFormClauseOrigine(e.target.value as any)}
                            className="w-full bg-slate-900 border border-indigo-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-400"
                          >
                            <option value="">-- Choisir l'origine --</option>
                            <option value="4.1">4.1 Un enjeu interne ou externe</option>
                            <option value="4.2">4.2 Une exigence d'une partie intéressée</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-slate-300 font-semibold mb-1">Référence de l'origine</label>
                          <input
                            type="text"
                            value={formSourceReference}
                            onChange={(e) => setFormSourceReference(e.target.value)}
                            placeholder="Ex : exigence du donneur d'ordre, section 3,5 × 3,5"
                            className="w-full bg-slate-900 border border-indigo-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-400 placeholder:text-slate-500"
                          />
                        </div>
                      </div>
                    )}
                    <div>
                      <label className="block text-slate-300 font-semibold mb-1">Impact attendu</label>
                      <input
                        type="text"
                        value={formImpactAttendu}
                        onChange={(e) => setFormImpactAttendu(e.target.value)}
                        placeholder="Ex: Gain d'efficacité processus, fidélisation client, économie..."
                        className="w-full bg-slate-900 border border-indigo-500/40 rounded-xl p-2.5 text-white focus:outline-none focus:border-indigo-400 placeholder:text-slate-500"
                      />
                    </div>
                  </div>
                </div>
              )}

              {/* Ligne 2: Activité, Danger, Conséquence */}
              <div className="space-y-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Activité ou poste concerné *</label>
                  <input
                    type="text"
                    required
                    value={formActivite}
                    onChange={(e) => setFormActivite(e.target.value)}
                    placeholder="Ex: Purge manuelle au front de taille / Forage des trous de mine..."
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">{labelsContextuels.danger}</label>
                    <input
                      type="text"
                      required
                      value={formDanger}
                      onChange={(e) => setFormDanger(e.target.value)}
                      placeholder={labelsContextuels.dangerPlaceholder}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">{labelsContextuels.consequence}</label>
                    <input
                      type="text"
                      required
                      value={formConsequence}
                      onChange={(e) => setFormConsequence(e.target.value)}
                      placeholder={labelsContextuels.consequencePlaceholder}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>

                {typeSec && (
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-rose-400 text-xs uppercase tracking-wider">
                        ISO 45001 §6.1.2.1 — Situation de travail & Personnes concernées
                      </span>
                      <span className="text-[10px] text-slate-500">Optionnel</span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <label className="block text-slate-400 font-semibold mb-1 text-sm">
                          Situation de travail (ISO 45001 §6.1.2.1 b, d)
                        </label>
                        <select
                          value={formSituationTravail}
                          onChange={(e) => setFormSituationTravail(e.target.value as any)}
                          className="w-full bg-slate-900 border border-slate-700 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500 text-sm"
                        >
                          <option value="">Sélectionner une situation...</option>
                          <option value="HABITUELLE">Habituelle</option>
                          <option value="INHABITUELLE">Inhabituelle</option>
                          <option value="URGENCE_POTENTIELLE">Situation d'urgence potentielle</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-400 font-semibold mb-1 text-sm">
                          Personnes exposées (ISO 45001 §6.1.2.1 e)
                        </label>
                        <div className="grid grid-cols-2 gap-2 text-xs pt-1">
                          {[
                            { id: 'TRAVAILLEURS', label: 'Travailleurs' },
                            { id: 'INTERVENANTS_EXTERIEURS', label: 'Intervenants extérieurs' },
                            { id: 'VISITEURS', label: 'Visiteurs' },
                            { id: 'VOISINAGE', label: 'Voisinage du lieu de travail' }
                          ].map(item => (
                            <label key={item.id} className="flex items-center space-x-1.5 cursor-pointer text-slate-300 hover:text-white">
                              <input
                                type="checkbox"
                                checked={formPersonnesExposees.includes(item.id as any)}
                                onChange={(e) => {
                                  if (e.target.checked) {
                                    setFormPersonnesExposees([...formPersonnesExposees, item.id as any]);
                                  } else {
                                    setFormPersonnesExposees(formPersonnesExposees.filter(x => x !== item.id));
                                  }
                                }}
                                className="rounded border-slate-700 bg-slate-900 text-rose-600 focus:ring-rose-500"
                              />
                              <span>{item.label}</span>
                            </label>
                          ))}
                        </div>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* SECTION: ÉVALUATION INITIALE */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-rose-400 uppercase tracking-wider">{labelsContextuels.titreEvaluation}</span>
                  <div>{liveCritInit > 0 && getCriticiteBadge(liveCritInit)}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Probabilité Initiale (1-4) *</label>
                    <select
                      value={formProbaInit}
                      onChange={(e) => setFormProbaInit((e.target.value === '' ? '' : Number(e.target.value)) as NiveauProbabilite | '')}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                      required
                      data-testid="rr-formProbaInit"
                    >
                      <option value="">-- Choisir --</option>
                      <option value={1}>1 - Rare / Improbable</option>
                      <option value={2}>2 - Possible (Occasionnel)</option>
                      <option value={3}>3 - Probable (Fréquent)</option>
                      <option value={4}>4 - Quasi certain (Permanent)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Gravité Initiale (1-4) *</label>
                    <select
                      value={formGravInit}
                      onChange={(e) => setFormGravInit((e.target.value === '' ? '' : Number(e.target.value)) as NiveauGravite | '')}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                      required
                      data-testid="rr-formGravInit"
                    >
                      <option value="">-- Choisir --</option>
                      <option value={1}>1 - Mineure (Soins bénins)</option>
                      <option value={2}>2 - Modérée (Arrêt de travail)</option>
                      <option value={3}>3 - Sérieuse (Incapacité permanente)</option>
                      <option value={4}>4 - Catastrophique (Décès/Accident majeur)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Ligne: Mesures de maîtrise & CAPA */}
              <div className="space-y-3">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">{labelsContextuels.mesures}</label>
                  <textarea
                    rows={3}
                    value={formMesuresText}
                    onChange={(e) => setFormMesuresText(e.target.value)}
                    placeholder={labelsContextuels.mesuresPlaceholder}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Plan d'action CAPA lié (Optionnel)</label>
                    <select
                      value={formPlanActionId}
                      onChange={(e) => setFormPlanActionId(e.target.value)}
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    >
                      <option value="">Aucun plan d'action lié</option>
                      {allCapas.filter(capa => capa.site === formSite).map((capa) => (
                        <option key={capa.id} value={capa.id}>
                          [{capa.site}] {capa.description.slice(0, 45)}...
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Document DIR lié (Optionnel)</label>
                    <input
                      type="text"
                      value={formDocumentDir}
                      onChange={(e) => setFormDocumentDir(e.target.value)}
                      placeholder="Ex: DIR-SMI-004 / Consignes de Sécurité Purge"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION: ÉVALUATION RÉSIDUELLE */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-emerald-400 uppercase tracking-wider">2. Évaluation Résiduelle (Après Mesures)</span>
                  <div>{liveCritRes > 0 && getCriticiteBadge(liveCritRes)}</div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Probabilité Résiduelle (1-4) *</label>
                    <select
                      value={formProbaRes}
                      onChange={(e) => setFormProbaRes((e.target.value === '' ? '' : Number(e.target.value)) as NiveauProbabilite | '')}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                      required
                      data-testid="rr-formProbaRes"
                    >
                      <option value="">-- Choisir --</option>
                      <option value={1}>1 - Rare / Improbable</option>
                      <option value={2}>2 - Possible (Occasionnel)</option>
                      <option value={3}>3 - Probable (Fréquent)</option>
                      <option value={4}>4 - Quasi certain (Permanent)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Gravité Résiduelle (1-4) *</label>
                    <select
                      value={formGravRes}
                      onChange={(e) => setFormGravRes((e.target.value === '' ? '' : Number(e.target.value)) as NiveauGravite | '')}
                      className="w-full bg-slate-900 border border-slate-800 rounded-xl p-2.5 text-white"
                      required
                      data-testid="rr-formGravRes"
                    >
                      <option value="">-- Choisir --</option>
                      <option value={1}>1 - Mineure (Soins bénins)</option>
                      <option value={2}>2 - Modérée (Arrêt de travail)</option>
                      <option value={3}>3 - Sérieuse (Incapacité permanente)</option>
                      <option value={4}>4 - Catastrophique (Décès/Accident majeur)</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Ligne finale: Responsable & Dates */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Responsable *</label>
                  <input
                    type="text"
                    required
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date Évaluation *</label>
                  <input
                    type="date"
                    required
                    value={formDateEval}
                    onChange={(e) => setFormDateEval(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Date Prochaine Révision *</label>
                  <input
                    type="date"
                    required
                    value={formDateRevision}
                    onChange={(e) => setFormDateRevision(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-400 font-semibold mb-1">Statut *</label>
                  <select
                    value={formStatut}
                    onChange={(e) => setFormStatut(e.target.value as 'ACTIF' | 'MAITRISE' | 'OBSOLETE')}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white focus:outline-none focus:border-rose-500"
                    data-testid="rr-statut"
                  >
                    <option value="ACTIF">Actif</option>
                    <option value="MAITRISE">Maîtrisé</option>
                    <option value="OBSOLETE">Obsolète (n'existe plus)</option>
                  </select>
                </div>
              </div>

              {/* Participation des travailleurs (ISO 45001 §5.4 e 2) */}
              <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2">
                <label className="block text-slate-400 font-semibold mb-1">
                  Travailleurs ayant participé à l'évaluation (ISO 45001 §5.4 e) 2))
                </label>
                <textarea
                  rows={2}
                  value={formTravailleursConsultes}
                  onChange={(e) => setFormTravailleursConsultes(e.target.value)}
                  placeholder="Noms, fonctions ou représentants non-encadrants ayant participé à l'identification et à l'évaluation..."
                  className="w-full bg-slate-900 border border-slate-800 rounded-xl p-3 text-white focus:outline-none focus:border-rose-500 text-xs"
                />
                <p className="text-[10px] text-slate-500 italic">
                  Traçabilité ISO 45001 §5.4 e) 2) : participation des travailleurs non encadrants à l'identification des dangers et à l'évaluation des risques et opportunités (min. 5 caractères pour validation du ratio).
                </p>
              </div>

              {formError && (
                <p className="text-xs font-bold text-rose-300 bg-rose-950/40 border border-rose-500/40 rounded-xl px-4 py-3" data-testid="rr-error">{formError}</p>
              )}

              {editingRisque && (() => {
                const logs = db.getRisqueEditLogs(editingRisque.id);
                if (logs.length === 0) return null;
                return (
                  <div className="p-4 bg-slate-950 rounded-2xl border border-slate-800 space-y-2" data-testid="rr-journal">
                    <span className="font-bold text-slate-300 uppercase tracking-wider text-[11px]">Historique des modifications</span>
                    {logs.map((l) => (
                      <div key={l.id} className="text-[10px] text-slate-400 border-t border-slate-800 pt-2">
                        <p className="font-black uppercase tracking-wider text-slate-500">
                          {new Date(l.modifiedAt).toLocaleDateString('fr-FR')} {new Date(l.modifiedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} — {l.modifiedBy || 'Auteur inconnu'}
                        </p>
                        <ul className="mt-1 space-y-0.5">
                          {(l.changes || []).map((c, i) => (
                            <li key={i}><strong className="text-slate-300">{c.field}</strong> : {String(c.oldVal) || '—'} → {String(c.newVal) || '—'}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* FOOTER ACTION BUTTONS */}
              <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer hover:bg-slate-700"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-black text-xs uppercase tracking-wider shadow-lg shadow-rose-950 cursor-pointer"
                >
                  {editingRisque ? 'Enregistrer les modifications' : 'Enregistrer dans le Registre'}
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
          collection="registre_risques"
          recordId={deleteTarget.id}
          libelle={[deleteTarget.activiteConcernee, deleteTarget.dangerIdentifie].filter(Boolean).join(' — ') || deleteTarget.categorie}
          site={deleteTarget.site}
          currentUser={currentUser}
          onDirectDelete={async () => {
            const ok = await db.deleteRisqueRegistre(deleteTarget.id);
            if (ok) {
              loadData();
            }
            return ok;
          }}
          onSuccess={(msg) => {
            showToast(msg);
            loadData();
          }}
        />
      )}

      {blockedDelete && (
        <div className="fixed inset-0 z-[250] bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl max-w-md w-full p-6 space-y-4 text-white">
            <h3 className="text-sm font-black uppercase tracking-wider text-amber-400">Suppression impossible</h3>
            <p className="text-xs text-slate-300 leading-relaxed" data-testid="rr-delete-blocked">
              Ce risque est cité par {blockedDelete.nbEvenements} événement(s) comme « risque réévalué ». Le supprimer casserait ce lien de traçabilité. Passez-le plutôt en « Obsolète » : il reste consultable mais n'est plus pris en compte comme risque actif.
            </p>
            <div className="flex gap-2">
              {blockedDelete.risque.statut !== 'OBSOLETE' && (
                <button type="button" onClick={() => handleMarkObsolete(blockedDelete.risque)} className="flex-1 py-2.5 rounded-xl bg-amber-500 text-slate-950 font-black text-xs uppercase cursor-pointer" data-testid="rr-mark-obsolete">Passer en obsolète</button>
              )}
              <button type="button" onClick={() => setBlockedDelete(null)} className="flex-1 py-2.5 rounded-xl bg-slate-800 text-slate-200 font-black text-xs uppercase cursor-pointer">Fermer</button>
            </div>
          </div>
        </div>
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

// ==========================================
// MODULE: OBJECTIFS & CIBLES (ISO 45001 / 14001 / 9001 - CLAUSE 6.2)
// ==========================================
const CLAUSES_PAR_NORME: Record<'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE', Array<{ value: string; label: string }>> = {
  // Objectif intégré : compté dans les trois normes (clauses de même numéro dans ISO 45001, 14001 et 9001)
  MULTIPLE: [
    { value: '6.2', label: '6.2 — Objectifs et planification (commun aux 3 normes)' },
    { value: '7.2', label: '7.2 — Compétences' },
    { value: '7.3', label: '7.3 — Sensibilisation' },
    { value: '9.1', label: '9.1 — Surveillance, mesure, analyse et évaluation' },
    { value: '10.2', label: '10.2 — Non-conformités et actions correctives' },
    { value: 'AUTRE', label: 'Autre clause' }
  ],
  SECURITE: [
    { value: '6.2', label: '6.2 — Objectifs SST et planification' },
    { value: '5.4', label: '5.4 — Consultation et participation des travailleurs' },
    { value: '6.1.2', label: '6.1.2 — Identification des dangers et évaluation des risques SST' },
    { value: '7.2', label: '7.2 — Compétences' },
    { value: '7.3', label: '7.3 — Sensibilisation' },
    { value: '8.1.2', label: '8.1.2 — Élimination des dangers et réduction des risques' },
    { value: '8.2', label: '8.2 — Préparation et réponse aux situations d\'urgence' },
    { value: '9.1.1', label: '9.1.1 — Surveillance, mesure, analyse et évaluation de la performance SST' },
    { value: '10.2', label: '10.2 — Événements indésirables, non-conformités et actions correctives' },
    { value: 'AUTRE', label: 'Autre clause ISO 45001' }
  ],
  ENVIRONNEMENT: [
    { value: '6.2', label: '6.2 — Objectifs environnementaux et planification' },
    { value: '6.1.2', label: '6.1.2 — Aspects environnementaux significatifs' },
    { value: '6.1.3', label: '6.1.3 — Obligations de conformité' },
    { value: '7.2', label: '7.2 — Compétences' },
    { value: '7.3', label: '7.3 — Sensibilisation environnementale' },
    { value: '8.1', label: '8.1 — Maîtrise opérationnelle environnementale' },
    { value: '8.2', label: '8.2 — Préparation et réponse aux urgences environnementales' },
    { value: '9.1.2', label: '9.1.2 — Évaluation de la conformité' },
    { value: '10.2', label: '10.2 — Non-conformité et actions correctives' },
    { value: 'AUTRE', label: 'Autre clause ISO 14001' }
  ],
  QUALITE: [
    { value: '6.2', label: '6.2 — Objectifs qualité et planification' },
    { value: '6.1.2', label: '6.1.2 — Actions face aux risques qualité' },
    { value: '6.1.3', label: '6.1.3 — Actions face aux opportunités qualité' },
    { value: '7.1.5', label: '7.1.5 — Ressources pour la surveillance et la mesure (étalonnage)' },
    { value: '7.2', label: '7.2 — Compétences' },
    { value: '7.3', label: '7.3 — Sensibilisation (culture qualité)' },
    { value: '8.2', label: '8.2 — Exigences relatives aux produits et services' },
    { value: '8.4', label: '8.4 — Maîtrise des prestataires externes / achats' },
    { value: '8.5.1', label: '8.5.1 — Maîtrise de la production et de la prestation' },
    { value: '8.6', label: '8.6 — Libération des produits et services' },
    { value: '8.7', label: '8.7 — Maîtrise des éléments de sortie non conformes' },
    { value: '9.1.2', label: '9.1.2 — Satisfaction du client' },
    { value: '10.2', label: '10.2 — Non-conformité et actions correctives' },
    { value: 'AUTRE', label: 'Autre clause ISO 9001' }
  ]
};

const localDateStr = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const objectifSens = (o: { sens?: 'AUGMENTER' | 'REDUIRE' }) => o.sens || 'AUGMENTER';
// Cible atteinte selon le sens : AUGMENTER → valeur ≥ cible ; REDUIRE → valeur ≤ cible
const objectifCibleAtteinte = (actuelle: number, cible: number, sens: 'AUGMENTER' | 'REDUIRE') =>
  sens === 'REDUIRE' ? actuelle <= cible : actuelle >= cible;
// Cohérence statut / valeur (null = cohérent, sinon message d'erreur)
const objectifStatutError = (statut: string, motif: string, actuelle: number, cible: number, sens?: 'AUGMENTER' | 'REDUIRE'): string | null => {
  // Ancien objectif sans sens défini : on ne contrôle pas la valeur, seulement le motif
  const atteinte = sens ? objectifCibleAtteinte(actuelle, cible, sens) : null;
  if (statut === 'ATTEINT' && atteinte === false) return "Statut « Atteint » impossible : la valeur actuelle n'a pas atteint la cible.";
  if ((statut === 'EN_COURS' || statut === 'NON_ATTEINT') && atteinte === true) {
    return statut === 'EN_COURS'
      ? "La cible est déjà atteinte : passez le statut à « Atteint »."
      : "Statut « Non atteint » impossible : la cible est atteinte.";
  }
  if ((statut === 'NON_ATTEINT' || statut === 'ABANDONNE') && motif.trim().length < 15) {
    return "Un motif d'au moins 15 caractères est obligatoire pour un objectif « Non atteint » ou « Abandonné ».";
  }
  return null;
};

export function ObjectifsCiblesModule() {
  const [filterSite, setFilterSite] = useState<string>(() => {
    const u: any = db.getCurrentUser();
    const adm = seesAllSites(u);
    return !adm && u?.site && u.site !== 'TOUS' ? u.site : 'TOUS';
  });
  const [filterType, setFilterType] = useState<'TOUS' | 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE'>('TOUS');
  const [search, setSearch] = useState('');
  const [page, setPage] = useState(1);
  const PAGE_SIZE = 10;
  const [objectifs, setObjectifs] = useState<ObjectifCible[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingObjectif, setEditingObjectif] = useState<ObjectifCible | null>(null);

  // Quick progress update modal
  const [quickTarget, setQuickTarget] = useState<ObjectifCible | null>(null);
  const [quickValeur, setQuickValeur] = useState<number | ''>('');
  const [quickMotif, setQuickMotif] = useState('');
  const [quickError, setQuickError] = useState<string | null>(null);
  const [quickStatut, setQuickStatut] = useState<'EN_COURS' | 'ATTEINT' | 'NON_ATTEINT' | 'ABANDONNE'>('EN_COURS');

  // Form states
  const [formSite, setFormSite] = useState<Site | 'TOUS'>('SMI');
  const [formSens, setFormSens] = useState<'AUGMENTER' | 'REDUIRE' | ''>('');
  const [formMotif, setFormMotif] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [formTypeRisque, setFormTypeRisque] = useState<'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE'>('SECURITE');
  const [formIntitule, setFormIntitule] = useState('');
  const [formClauseLiee, setFormClauseLiee] = useState('6.2');
  const [formIndicateur, setFormIndicateur] = useState('');
  const [formValeurCible, setFormValeurCible] = useState<number | ''>('');
  const [formUniteCible, setFormUniteCible] = useState('');
  const [formValeurActuelle, setFormValeurActuelle] = useState<number | ''>('');
  const [formDateDebut, setFormDateDebut] = useState('');
  const [formDateEcheance, setFormDateEcheance] = useState('');
  const [formPlanActionIds, setFormPlanActionIds] = useState<string[]>([]);
  const [formResponsable, setFormResponsable] = useState('');
  const [formStatut, setFormStatut] = useState<'EN_COURS' | 'ATTEINT' | 'NON_ATTEINT' | 'ABANDONNE'>('EN_COURS');
  const [formRessourcesNecessaires, setFormRessourcesNecessaires] = useState('');
  const [formDateCommunication, setFormDateCommunication] = useState('');
  // ISO 14001 §6.2.1 : cohérence avec la politique, aspects significatifs et obligations
  const [formEngagement, setFormEngagement] = useState<'' | 'PROTECTION_PREVENTION_POLLUTION' | 'CONFORMITE_OBLIGATIONS' | 'AMELIORATION_CONTINUE'>('');
  const [formLienQualite, setFormLienQualite] = useState<'' | 'CONFORMITE_SERVICE' | 'SATISFACTION_CLIENT'>('');
  const [formAspectLieId, setFormAspectLieId] = useState('');
  const [formObligationLieeId, setFormObligationLieeId] = useState('');
  const [formIntegration, setFormIntegration] = useState('');
  const isEnvObjectif = formTypeRisque === 'ENVIRONNEMENT' || formTypeRisque === 'MULTIPLE';
  const aspectsSignificatifs = isEnvObjectif
    ? db.getRegistreRisques(formSite).filter(r => r.aspectSignificatif === true && r.statut !== 'OBSOLETE' &&
        (r.typeRisque === 'ENVIRONNEMENT' || r.typeRisque === 'MULTIPLE'))
    : [];
  const loisEnv = LAWS_DATA.filter(l => CATEGORIES_LOIS_ENV.includes(l.category));

  const currentUser = db.getCurrentUser();
  const isAdmin = seesAllSites(currentUser);
  const lockedSite: Site | '' = !isAdmin && currentUser?.site && currentUser.site !== 'TOUS' ? (currentUser.site as Site) : '';

  const loadData = useCallback(() => {
    let data = db.getObjectifsCibles(lockedSite || (filterSite === 'TOUS' ? undefined : (filterSite as Site)));
    if (filterType !== 'TOUS') {
      data = data.filter(o => (o.typeRisque || 'SECURITE') === filterType || o.typeRisque === 'MULTIPLE'); // un objectif intégré apparaît dans chaque norme
    }
    const nq = normalizeSearch(search);
    if (nq) {
      data = data.filter(o => normalizeSearch([o.intitule, o.indicateur, o.responsable, o.site].join(' ')).includes(nq));
    }
    setObjectifs(data);
  }, [filterSite, filterType, search, lockedSite]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Les données synchronisées depuis un autre appareil apparaissent sans action locale
  useEffect(() => {
    const unsubscribe = db.onChange(() => loadData());
    return () => { if (typeof unsubscribe === 'function') unsubscribe(); };
  }, [loadData]);

  useEffect(() => { setPage(1); }, [filterSite, filterType, search]);

  const allCapas = db.getPlanActions();

  const handleOpenCreate = () => {
    setEditingObjectif(null);
    const initialSite: Site = lockedSite || (filterSite === 'TOUS' ? 'SMI' : (filterSite as Site));
    const initialType = filterType !== 'TOUS' ? filterType : 'SECURITE';
    setFormSite(initialSite);
    setFormTypeRisque(initialType);
    setFormIntitule('');
    setFormClauseLiee(CLAUSES_PAR_NORME[initialType][0].value);
    setFormIndicateur('');
    setFormSens('');
    setFormValeurCible('');
    setFormUniteCible('');
    setFormValeurActuelle('');
    setFormDateDebut('');
    setFormDateEcheance('');
    setFormPlanActionIds([]);
    setFormResponsable('');
    setFormStatut('EN_COURS');
    setFormMotif('');
    setFormRessourcesNecessaires('');
    setFormDateCommunication('');
    setFormEngagement(''); setFormAspectLieId(''); setFormObligationLieeId(''); setFormIntegration(''); setFormLienQualite('');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenEdit = (obj: ObjectifCible) => {
    setEditingObjectif(obj);
    setFormSite(obj.site); // un objectif « TOUS » reste « TOUS »
    setFormTypeRisque(obj.typeRisque || 'SECURITE'); // un objectif multiple reste multiple
    setFormIntitule(obj.intitule);
    setFormClauseLiee(obj.clauseLiee || '6.2');
    setFormIndicateur(obj.indicateur);
    setFormSens(obj.sens || ''); // ancien objectif : le sens doit être choisi explicitement
    setFormValeurCible(obj.valeurCible);
    setFormUniteCible(obj.uniteCible);
    setFormValeurActuelle(obj.valeurActuelle);
    setFormDateDebut(obj.dateDebut);
    setFormDateEcheance(obj.dateEcheance);
    setFormPlanActionIds(obj.planActionIds || []);
    setFormResponsable(obj.responsable);
    setFormStatut(obj.statut);
    setFormMotif(obj.motifCloture || '');
    setFormRessourcesNecessaires(obj.ressourcesNecessaires || '');
    setFormDateCommunication(obj.dateCommunication || '');
    setFormEngagement(obj.engagementPolitique || '');
    setFormLienQualite(obj.lienQualite || '');
    setFormAspectLieId(obj.aspectLieId || '');
    setFormObligationLieeId(obj.obligationLieeId || '');
    setFormIntegration(obj.integrationProcessus || '');
    setFormError(null);
    setIsModalOpen(true);
  };

  const handleOpenQuickUpdate = (obj: ObjectifCible) => {
    setQuickTarget(obj);
    setQuickValeur(obj.valeurActuelle);
    setQuickStatut(obj.statut);
    setQuickMotif(obj.motifCloture || '');
    setQuickError(null);
  };

  const handleQuickSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickTarget) return;
    if (quickValeur === '') { setQuickError('La valeur actuelle est obligatoire.'); return; }
    const err = objectifStatutError(quickStatut, quickMotif, Number(quickValeur), quickTarget.valeurCible, quickTarget.sens);
    if (err) { setQuickError(err); return; }
    setQuickError(null);
    const closed = quickStatut === 'NON_ATTEINT' || quickStatut === 'ABANDONNE';
    try {
      await db.updateObjectifCible(quickTarget.id, {
        valeurActuelle: Number(quickValeur),
        statut: quickStatut,
        motifCloture: closed ? sanitizeInput(quickMotif).trim() : undefined
      });
    } catch (err) {
      console.warn('Mise à jour de la progression impossible', err);
      setQuickError("L'enregistrement a échoué. Vos saisies sont conservées : réessayez.");
      return;
    }
    setQuickTarget(null);
    showToast('Progression mise à jour.');
    loadData();
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    if (!formIntitule.trim() || !formIndicateur.trim() || !formUniteCible.trim() || !formResponsable.trim()) {
      setFormError("Intitulé, indicateur, unité et responsable sont obligatoires.");
      return;
    }
    if (formSens === '') { setFormError("Le sens de l'objectif (augmenter ou réduire) est obligatoire."); return; }
    if (formValeurCible === '' || formValeurActuelle === '') { setFormError("La valeur cible et la valeur actuelle sont obligatoires."); return; }
    if (!formDateDebut || !formDateEcheance) { setFormError("La date de début et la date d'échéance sont obligatoires."); return; }
    if (formDateEcheance < formDateDebut) { setFormError("La date d'échéance ne peut pas précéder la date de début."); return; }
    const err = objectifStatutError(formStatut, formMotif, Number(formValeurActuelle), Number(formValeurCible), formSens);
    if (err) { setFormError(err); return; }
    const closed = formStatut === 'NON_ATTEINT' || formStatut === 'ABANDONNE';

    const payload = {
      site: (lockedSite || formSite) as Site | 'TOUS',
      typeRisque: formTypeRisque,
      intitule: sanitizeInput(formIntitule).trim(),
      clauseLiee: formClauseLiee.trim(),
      indicateur: sanitizeInput(formIndicateur).trim(),
      sens: formSens,
      valeurCible: Number(formValeurCible),
      uniteCible: sanitizeInput(formUniteCible).trim(),
      valeurActuelle: Number(formValeurActuelle),
      dateDebut: formDateDebut,
      dateEcheance: formDateEcheance,
      planActionIds: formPlanActionIds,
      responsable: sanitizeInput(formResponsable).trim(),
      statut: formStatut,
      motifCloture: closed ? sanitizeInput(formMotif).trim() : undefined,
      ressourcesNecessaires: sanitizeInput(formRessourcesNecessaires).trim(),
      dateCommunication: formDateCommunication.trim(),
      integrationProcessus: sanitizeInput(formIntegration).trim() || undefined,
      lienQualite: (formTypeRisque === 'QUALITE' || formTypeRisque === 'MULTIPLE') && formLienQualite ? formLienQualite : undefined,
      ...(isEnvObjectif
        ? { engagementPolitique: formEngagement || undefined, aspectLieId: formAspectLieId || undefined, obligationLieeId: formObligationLieeId || undefined }
        : { engagementPolitique: undefined, aspectLieId: undefined, obligationLieeId: undefined })
    };

    try {
      if (editingObjectif) {
        await db.updateObjectifCible(editingObjectif.id, payload);
      } else {
        await db.createObjectifCible(payload);
      }
    } catch (err) {
      console.warn("Enregistrement de l'objectif impossible", err);
      setFormError("L'enregistrement a échoué. Vos saisies sont conservées : réessayez.");
      return;
    }
    setIsModalOpen(false);
    showToast(editingObjectif ? 'Objectif mis à jour.' : 'Objectif enregistré.');
    loadData();
  };

  const [deleteTarget, setDeleteTarget] = useState<ObjectifCible | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDelete = (obj: ObjectifCible) => {
    setDeleteTarget(obj);
  };

  const getStatusBadge = (statut: ObjectifCible['statut']) => {
    switch (statut) {
      case 'EN_COURS':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-500/20 text-sky-400 border border-sky-500/30">EN COURS</span>;
      case 'ATTEINT':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">ATTEINT</span>;
      case 'NON_ATTEINT':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-500/20 text-rose-400 border border-rose-500/30">NON ATTEINT</span>;
      case 'ABANDONNE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-700/50 text-slate-400 border border-slate-600">ABANDONNÉ</span>;
    }
  };

  const getTypeRisqueBadge = (type?: 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE') => {
    const t = type || 'SECURITE';
    if (t === 'ENVIRONNEMENT') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
          ENVIRONNEMENT (14001)
        </span>
      );
    }
    if (t === 'QUALITE') {
      return (
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-indigo-500/20 text-indigo-300 border border-indigo-500/40">
          QUALITÉ (9001)
        </span>
      );
    }
    return (
      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-black bg-rose-500/20 text-rose-300 border border-rose-500/40">
        SÉCURITÉ (45001)
      </span>
    );
  };

  // AUGMENTER : valeur / cible ; REDUIRE : pas de pourcentage fiable sans valeur de départ → atteinte ou non
  const calculateProgress = (actuelle: number, cible: number, sens: 'AUGMENTER' | 'REDUIRE' = 'AUGMENTER') => {
    if (sens === 'REDUIRE') return objectifCibleAtteinte(actuelle, cible, sens) ? 100 : 0;
    if (cible <= 0) return actuelle >= cible ? 100 : 0;
    const p = Math.round((actuelle / cible) * 100);
    return Math.max(0, Math.min(100, p));
  };

  // KPIs
  const totalObj = objectifs.length;
  const enCoursObj = objectifs.filter(o => o.statut === 'EN_COURS').length;
  const atteintsObj = objectifs.filter(o => o.statut === 'ATTEINT').length;
  
  const todayStr = getTodayLocalDateString();
  const d90 = new Date();
  d90.setDate(d90.getDate() - 90);
  const threeMonthsAgoStr = localDateStr(d90); // 90 jours, comme le moteur ISO
  const totalPages = Math.max(1, Math.ceil(objectifs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageObjectifs = objectifs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);
  
  const enRetardMaj = objectifs.filter(o => {
    if (o.statut !== 'EN_COURS') return false;
    const dateRef = (o.dateDerniereMaj || o.createdAt || '').slice(0, 10);
    return !dateRef || dateRef < threeMonthsAgoStr;
  }).length;

  return (
    <div className="space-y-6 pb-12 text-slate-900">
      {/* 1. Header Section - Excellence Banner */}
      <div 
        className="rounded-[2.5rem] p-6 sm:p-8 border border-[#D4AF37]/40 shadow-md flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative overflow-hidden text-white transition-all duration-300"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="space-y-3 relative z-10">
          <div className="flex flex-wrap items-center gap-3">
            <span className="text-[9px] font-black bg-slate-900/60 text-amber-200 px-3.5 py-1.5 rounded-full uppercase tracking-widest backdrop-blur-sm border border-[#D4AF37]/50">
              Standard Haute Sécurité d'Excellence
            </span>
            <span className="text-[9px] font-black bg-white/90 text-slate-900 px-3.5 py-1.5 rounded-full uppercase tracking-widest border border-[#D4AF37]/40 backdrop-blur-md shadow-sm">
              ISO 45001 / ISO 14001 / ISO 9001 • Clause 6.2
            </span>
          </div>
          <div>
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wider uppercase leading-none flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <Target className="w-7 h-7" />
              </div>
              <span>Objectifs & Cibles QHSE</span>
            </h1>
            <p className="text-amber-100/90 font-bold max-w-3xl text-xs sm:text-sm mt-3 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Planification des actions pour atteindre les objectifs QHSE et suivi des indicateurs clés de performance par site.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3 relative z-10">
          <select
            value={lockedSite || filterSite}
            disabled={!!lockedSite}
            onChange={(e) => setFilterSite(e.target.value)}
            className="bg-white/95 border border-[#D4AF37]/40 rounded-xl px-4 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#D4AF37] cursor-pointer shadow-sm"
          >
            <option value="TOUS">Tous les sites</option>
            <option value="SMI">SMI</option>
            <option value="OUMEJRANE">Oumejrane</option>
            <option value="KOUDIA">Koudia</option>
            <option value="OUANSIMI">Ouansimi</option>
            <option value="BOU-AZZER">Bou-Azzer</option>
          </select>

          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value as any)}
            className="bg-white/95 border border-[#D4AF37]/40 rounded-xl px-4 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#D4AF37] cursor-pointer shadow-sm"
          >
            <option value="TOUS">Tous types (QHSE)</option>
            <option value="SECURITE">Sécurité (ISO 45001)</option>
            <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
            <option value="QUALITE">Qualité (ISO 9001)</option>
          </select>

          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Rechercher un objectif..."
            className="bg-white/95 border border-[#D4AF37]/40 rounded-xl px-4 py-2.5 text-xs text-slate-900 font-bold focus:outline-none focus:ring-2 focus:ring-[#D4AF37] shadow-sm w-52"
            data-testid="ob-search"
          />

          {canWriteData(db.getCurrentUser()) && <button
            onClick={handleOpenCreate}
            className="flex items-center space-x-2 bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 px-5 py-2.5 rounded-xl font-black text-xs uppercase tracking-wider shadow-lg hover:shadow-xl transition cursor-pointer active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Nouvel Objectif QHSE</span>
          </button>}
        </div>
      </div>

      {/* STATS OVERVIEW */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs text-slate-500 font-bold uppercase tracking-wider">Total Objectifs</div>
          <div className="text-2xl font-black text-slate-900 mt-1">{totalObj}</div>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs text-sky-600 font-bold uppercase tracking-wider">En Cours</div>
          <div className="text-2xl font-black text-sky-600 mt-1">{enCoursObj}</div>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs text-emerald-600 font-bold uppercase tracking-wider">Atteints</div>
          <div className="text-2xl font-black text-emerald-600 mt-1">{atteintsObj}</div>
        </div>
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-sm">
          <div className="text-xs text-amber-600 font-bold uppercase tracking-wider">Suivi Inactif (&gt;90 jours)</div>
          <div className="text-2xl font-black text-amber-600 mt-1">{enRetardMaj}</div>
        </div>
      </div>

      {/* MAIN LIST / CARDS */}
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-sm">
        <div className="p-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <h2 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Liste des Objectifs & Progression</h2>
          <span className="text-xs text-slate-500">{objectifs.length} objectif(s) affiché(s)</span>
        </div>

        {objectifs.length === 0 ? (
          <div className="p-12 text-center text-slate-500">
            <Target className="w-12 h-12 mx-auto mb-3 text-slate-400 opacity-60" />
            <p className="text-base font-semibold text-slate-700">Aucun objectif QHSE enregistré pour ce filtre.</p>
            <p className="text-xs text-slate-400 mt-1">Cliquez sur &quot;Nouvel Objectif QHSE&quot; pour définir une cible mesurable.</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {pageObjectifs.map((obj) => {
              const sens = objectifSens(obj);
              const progress = calculateProgress(obj.valeurActuelle, obj.valeurCible, sens);
              const isOverdue = obj.statut === 'EN_COURS' && obj.dateEcheance < todayStr;
              const dateRefMaj = (obj.dateDerniereMaj || obj.createdAt || '').slice(0, 10);
              const isLaggingMaj = obj.statut === 'EN_COURS' && (!dateRefMaj || dateRefMaj < threeMonthsAgoStr);
              // Objectif « Tous les chantiers » : modifiable uniquement par le Superadmin (un utilisateur de chantier le consulte)
              const canEditObj = canWriteData(currentUser) && (isSuperUser(currentUser) || obj.site !== 'TOUS');

              return (
                <div key={obj.id} className="p-5 hover:bg-slate-50/60 transition">
                  <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                    <div className="space-y-2 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="px-2.5 py-0.5 rounded-lg text-xs font-black bg-slate-100 text-slate-800 border border-slate-200">
                          {obj.site}
                        </span>
                        {getTypeRisqueBadge(obj.typeRisque)}
                        <span className="text-xs font-semibold text-sky-700 bg-sky-50 px-2 py-0.5 rounded border border-sky-200">
                          Clause {obj.clauseLiee || '6.2'}
                        </span>
                        {getStatusBadge(obj.statut)}
                        {isOverdue && (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-rose-50 text-rose-600 border border-rose-200">
                            Échéance dépassée
                          </span>
                        )}
                        {isLaggingMaj && (
                          <span className="px-2 py-0.5 rounded text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">
                            Non révisé &gt; 90 jours
                          </span>
                        )}
                      </div>

                      <h3 className="text-lg font-bold text-slate-900">{obj.intitule}</h3>
                      {obj.motifCloture && (
                        <p className="text-xs text-slate-500"><strong className="text-slate-700">Motif :</strong> {obj.motifCloture}</p>
                      )}

                      <div className="grid grid-cols-1 md:grid-cols-3 gap-2 text-xs text-slate-500">
                        <div>
                          <span className="text-slate-400">Indicateur:</span> <span className="text-slate-800 font-semibold">{obj.indicateur}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Responsable:</span> <span className="text-slate-800 font-semibold">{obj.responsable}</span>
                        </div>
                        <div>
                          <span className="text-slate-400">Échéance:</span> <span className="text-slate-800 font-semibold">{obj.dateEcheance}</span>
                        </div>
                      </div>

                      {/* CAPA liés */}
                      {obj.planActionIds && obj.planActionIds.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                          <span className="text-xs text-slate-500 font-semibold">Plans d&apos;actions liés:</span>
                          {obj.planActionIds.map(capaId => {
                            const found = allCapas.find(c => c.id === capaId);
                            return (
                              <span key={capaId} className="px-2 py-0.5 rounded text-xs bg-slate-100 text-slate-700 border border-slate-200">
                                {found ? `[${found.site}] ${found.description.slice(0, 30)}...` : capaId}
                              </span>
                            );
                          })}
                        </div>
                      )}

                      {/* Ressources et Communication (Clause 6.2) */}
                      {(obj.ressourcesNecessaires || obj.dateCommunication) && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-xs pt-1">
                          {obj.ressourcesNecessaires && (
                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                              <span className="text-slate-400 block text-[10px] font-semibold uppercase">Ressources allouées (6.2.2 b):</span>
                              <span className="text-slate-700 font-medium">{obj.ressourcesNecessaires}</span>
                            </div>
                          )}
                          {obj.dateCommunication && (
                            <div className="bg-slate-50 p-2 rounded-lg border border-slate-200">
                              <span className="text-slate-400 block text-[10px] font-semibold uppercase">Communication aux travailleurs (§6.2.1):</span>
                              <span className="text-emerald-700 font-semibold">Diffusé le {obj.dateCommunication}</span>
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    {/* PROGRESS BAR & ACTIONS */}
                    <div className="w-full lg:w-72 flex flex-col justify-between gap-3 bg-slate-50 p-4 rounded-2xl border border-slate-200">
                      <div>
                        <div className="flex items-center justify-between text-xs mb-1.5">
                          <span className="text-slate-500 font-semibold">Progression</span>
                          <span className="text-slate-900 font-black">{sens === 'REDUIRE' ? `${obj.valeurActuelle} ${obj.uniteCible} — cible ≤ ${obj.valeurCible} (${progress === 100 ? 'atteinte' : 'non atteinte'})` : `${obj.valeurActuelle} / ${obj.valeurCible} ${obj.uniteCible} (${progress}%)`}</span>
                        </div>
                        <div className="w-full bg-slate-200 rounded-full h-2.5 overflow-hidden">
                          <div
                            className={`h-full transition-all duration-500 ${
                              obj.statut === 'ATTEINT'
                                ? 'bg-emerald-500'
                                : obj.statut === 'NON_ATTEINT'
                                ? 'bg-rose-500'
                                : obj.statut === 'ABANDONNE'
                                ? 'bg-slate-400'
                                : 'bg-sky-500'
                            }`}
                            style={{ width: `${progress}%` }}
                          />
                        </div>
                        <div className="flex items-center justify-between text-[10px] text-slate-400 mt-1">
                          <span>Début: {obj.dateDebut}</span>
                          <span>Màj: {obj.dateDerniereMaj || obj.createdAt.slice(0, 10)}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-200">
                        {canEditObj && <button
                          onClick={() => handleOpenQuickUpdate(obj)}
                          className="px-2.5 py-1 text-xs font-bold rounded-lg bg-sky-50 text-sky-700 hover:bg-sky-100 border border-sky-200 transition cursor-pointer"
                          title="Mise à jour rapide de la valeur et statut"
                        >
                          Progression
                        </button>}
                        {canEditObj && <button
                          onClick={() => handleOpenEdit(obj)}
                          className="p-1 text-slate-500 hover:text-slate-800 transition cursor-pointer"
                          title="Modifier"
                        >
                          <Edit className="w-4 h-4" />
                        </button>}
                        {canEditObj && <button
                          onClick={() => handleDelete(obj)}
                          className="p-1 text-slate-400 hover:text-rose-600 transition cursor-pointer"
                          title="Supprimer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>}
                      </div>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
        {totalPages > 1 && (
          <div className="flex items-center justify-between px-4 py-3 border-t border-slate-100 text-xs font-bold text-slate-500">
            <span>Page {safePage} / {totalPages} — {objectifs.length} objectif(s)</span>
            <div className="flex gap-2">
              <button type="button" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} className="px-3 py-1.5 rounded-lg bg-slate-100 disabled:opacity-40 cursor-pointer" data-testid="ob-prev">Précédent</button>
              <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} className="px-3 py-1.5 rounded-lg bg-slate-100 disabled:opacity-40 cursor-pointer" data-testid="ob-next">Suivant</button>
            </div>
          </div>
        )}
      </div>

      {/* QUICK UPDATE PROGRESS MODAL */}
      {quickTarget && (
        <div className="fixed inset-0 z-[120] bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <h3 className="text-lg font-bold text-white">Mise à jour progression</h3>
                <p className="text-xs text-slate-400">{quickTarget.intitule}</p>
              </div>
              <button
                onClick={() => setQuickTarget(null)}
                className="p-1 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleQuickSave} noValidate className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">
                  Valeur Actuelle (Cible : {quickTarget.valeurCible} {quickTarget.uniteCible})
                </label>
                <input
                  type="number"
                  step="any"
                  required
                  value={quickValeur}
                  onChange={(e) => setQuickValeur(e.target.value === '' ? '' : Number(e.target.value))}
                  data-testid="ob-quick-valeur"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-bold text-lg focus:outline-none focus:border-sky-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Statut</label>
                <select
                  value={quickStatut}
                  onChange={(e) => setQuickStatut(e.target.value as any)}
                  data-testid="ob-quick-statut"
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-white font-semibold focus:outline-none focus:border-sky-500"
                >
                  <option value="EN_COURS">EN COURS</option>
                  <option value="ATTEINT">ATTEINT</option>
                  <option value="NON_ATTEINT">NON ATTEINT</option>
                  <option value="ABANDONNE">ABANDONNÉ</option>
                </select>
              </div>

              {(quickStatut === 'NON_ATTEINT' || quickStatut === 'ABANDONNE') && (
                <div>
                  <label className="block text-xs font-bold text-slate-400 uppercase mb-1">Motif (obligatoire, 15 caractères min.)</label>
                  <textarea
                    rows={2}
                    value={quickMotif}
                    onChange={(e) => setQuickMotif(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-white text-sm"
                    data-testid="ob-quick-motif"
                  />
                </div>
              )}
              {quickError && <p className="text-xs font-bold text-rose-300" data-testid="ob-quick-error">{quickError}</p>}
              <div className="pt-3 border-t border-slate-800 flex items-center justify-end space-x-3">
                <button
                  type="button"
                  onClick={() => setQuickTarget(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 font-semibold cursor-pointer hover:bg-slate-700 text-sm"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-bold text-sm shadow-lg shadow-sky-950 cursor-pointer"
                >
                  Enregistrer
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* FULL CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl max-w-2xl w-full p-6 sm:p-8 shadow-2xl my-8 text-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4 mb-5">
              <div className="flex items-center space-x-3">
                <div className="p-2 bg-sky-50 text-sky-600 rounded-xl border border-sky-100">
                  <Target className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-xl font-bold text-slate-900">
                    {editingObjectif ? 'Modifier l\'Objectif QHSE' : 'Créer un Objectif QHSE'}
                  </h3>
                  <p className="text-xs text-slate-500">Clause ISO 45001 / ISO 14001 / ISO 9001 - 6.2 Planification des objectifs mesurables</p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 text-slate-500 hover:text-slate-900 rounded-xl bg-slate-100 hover:bg-slate-200 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4 text-sm">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Site *</label>
                  <select
                    value={lockedSite || formSite}
                    disabled={!!lockedSite}
                    onChange={(e) => {
                      const newSite = e.target.value as Site;
                      setFormSite(newSite);
                      // Filtrer les CAPA sélectionnés si le site change
                      setFormPlanActionIds(prev => prev.filter(id => {
                        const capa = allCapas.find(c => c.id === id);
                        return capa && capa.site === newSite;
                      }));
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  >
                    <option value="SMI">SMI</option>
                    <option value="OUMEJRANE">Oumejrane</option>
                    <option value="KOUDIA">Koudia</option>
                    <option value="OUANSIMI">Ouansimi</option>
                    <option value="BOU-AZZER">Bou-Azzer</option>
                    {formSite === 'TOUS' && <option value="TOUS">Tous les sites</option>}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Type d&apos;objectif *</label>
                  <select
                    value={formTypeRisque}
                    onChange={(e) => {
                      const newType = e.target.value as 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE';
                      setFormTypeRisque(newType);
                      if (!editingObjectif) {
                        setFormClauseLiee(CLAUSES_PAR_NORME[newType][0].value);
                      }
                    }}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  >
                    <option value="SECURITE">Sécurité (ISO 45001)</option>
                    <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
                    <option value="QUALITE">Qualité (ISO 9001)</option>
                    <option value="MULTIPLE">Intégré / Multiple (SST, ENV & Qualité)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Clause ISO liée</label>
                  <select
                    value={formClauseLiee}
                    onChange={(e) => setFormClauseLiee(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  >
                    {(CLAUSES_PAR_NORME[formTypeRisque] || CLAUSES_PAR_NORME.SECURITE).map((opt) => (
                      <option key={opt.value} value={opt.value}>
                        {opt.label}
                      </option>
                    ))}
                    {formClauseLiee &&
                      !(CLAUSES_PAR_NORME[formTypeRisque] || CLAUSES_PAR_NORME.SECURITE).some(
                        (opt) => opt.value === formClauseLiee
                      ) && (
                        <option value={formClauseLiee}>
                          {formClauseLiee} (Personnalisée / Existant)
                        </option>
                      )}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Intitulé de l&apos;Objectif *</label>
                <input
                  type="text"
                  required
                  value={formIntitule}
                  onChange={(e) => setFormIntitule(e.target.value)}
                  placeholder="Ex: Réduire le taux de fréquence des accidents avec arrêt à zéro"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Indicateur de mesure *</label>
                <input
                  type="text"
                  required
                  value={formIndicateur}
                  onChange={(e) => setFormIndicateur(e.target.value)}
                  placeholder="Ex: Taux de Fréquence TF, Nombre de sensibilisations, Taux de conformité VGP"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Sens de l'objectif *</label>
                <select
                  value={formSens}
                  onChange={(e) => setFormSens(e.target.value as 'AUGMENTER' | 'REDUIRE' | '')}
                  className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 text-sm"
                  data-testid="ob-sens"
                >
                  <option value="">-- Choisir --</option>
                  <option value="AUGMENTER">Augmenter jusqu'à la cible (ex : taux de conformité VGP, nombre de sensibilisations)</option>
                  <option value="REDUIRE">Réduire jusqu'à la cible (ex : taux de fréquence, nombre d'accidents)</option>
                </select>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Valeur Cible *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formValeurCible}
                    onChange={(e) => setFormValeurCible(e.target.value === '' ? '' : Number(e.target.value))}
                    data-testid="ob-cible"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Unité Cible *</label>
                  <input
                    type="text"
                    required
                    value={formUniteCible}
                    onChange={(e) => setFormUniteCible(e.target.value)}
                    data-testid="ob-unite"
                    placeholder="%, h, ppm, accidents"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Valeur Actuelle *</label>
                  <input
                    type="number"
                    step="any"
                    required
                    value={formValeurActuelle}
                    onChange={(e) => setFormValeurActuelle(e.target.value === '' ? '' : Number(e.target.value))}
                    data-testid="ob-actuelle"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Date de début *</label>
                  <input
                    type="date"
                    required
                    value={formDateDebut}
                    onChange={(e) => setFormDateDebut(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Date d&apos;échéance cible *</label>
                  <input
                    type="date"
                    required
                    value={formDateEcheance}
                    onChange={(e) => setFormDateEcheance(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Responsable *</label>
                  <input
                    type="text"
                    required
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    placeholder="Nom et fonction du responsable"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Statut *</label>
                  <select
                    value={formStatut}
                    onChange={(e) => setFormStatut(e.target.value as any)}
                    data-testid="ob-statut"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                  >
                    <option value="EN_COURS">EN COURS</option>
                    <option value="ATTEINT">ATTEINT</option>
                    <option value="NON_ATTEINT">NON ATTEINT</option>
                    <option value="ABANDONNE">ABANDONNÉ</option>
                  </select>
                </div>
              </div>

              {(formStatut === 'NON_ATTEINT' || formStatut === 'ABANDONNE') && (
                <div>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Motif de clôture * (15 caractères min.)</label>
                  <textarea
                    rows={2}
                    value={formMotif}
                    onChange={(e) => setFormMotif(e.target.value)}
                    className="w-full bg-white border border-slate-300 rounded-xl p-2.5 text-slate-900 text-sm"
                    data-testid="ob-motif"
                  />
                </div>
              )}
              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Ressources nécessaires (6.2.2 b)</label>
                <textarea
                  rows={2}
                  value={formRessourcesNecessaires}
                  onChange={(e) => setFormRessourcesNecessaires(e.target.value)}
                  placeholder="Moyens matériels de fond, détecteurs de gaz, outillage, effectifs qualifiés, budget..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Intégration aux processus du site (§6.2.2 : comment les actions entrent dans le travail quotidien)</label>
                <textarea
                  data-testid="obj-integration"
                  rows={2}
                  value={formIntegration}
                  onChange={(e) => setFormIntegration(e.target.value)}
                  placeholder="Ex. : consigne ajoutée au plan de tir, contrôle au poste de ravitaillement du parking, point de la causerie mensuelle"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                />
              </div>

              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">Date de communication aux travailleurs (§6.2.1 — communication)</label>
                <input
                  type="date"
                  value={formDateCommunication}
                  onChange={(e) => setFormDateCommunication(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-800 text-xs focus:outline-none focus:border-sky-500 focus:bg-white font-medium"
                />
              </div>

              {(formTypeRisque === 'QUALITE' || formTypeRisque === 'MULTIPLE') && (
                <div data-testid="obj-lien-qualite" className="p-4 bg-indigo-50/60 border border-indigo-200 rounded-2xl space-y-2">
                  <p className="text-xs font-bold text-indigo-900">Pertinence de l'objectif qualité (ISO 9001 §6.2.1 a, c, h)</p>
                  <label className="block text-slate-700 font-semibold mb-1 text-xs">Ce que l'objectif améliore, dans le cadre de la politique qualité</label>
                  <select value={formLienQualite} onChange={(e) => setFormLienQualite(e.target.value as any)}
                    className="w-full bg-white border border-slate-200 rounded-xl p-3 text-slate-800 text-xs font-medium">
                    <option value="">— Choisir —</option>
                    <option value="CONFORMITE_SERVICE">La conformité du service (galerie conforme aux exigences du donneur d'ordre)</option>
                    <option value="SATISFACTION_CLIENT">La satisfaction du donneur d'ordre</option>
                  </select>
                </div>
              )}

              {isEnvObjectif && (
                <div data-testid="obj-coherence-bloc" className="p-4 bg-emerald-50/60 border border-emerald-200 rounded-2xl space-y-3">
                  <p className="text-xs font-bold text-emerald-900">Cohérence de l'objectif (ISO 14001 §6.2.1) : avec la politique, et avec un aspect significatif ou une obligation de conformité</p>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1 text-xs">Engagement de la politique environnementale concerné</label>
                    <select data-testid="obj-engagement" value={formEngagement} onChange={(e) => setFormEngagement(e.target.value as any)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3 text-slate-800 text-xs font-medium">
                      <option value="">— Choisir —</option>
                      {ENGAGEMENTS_POLITIQUE.map(eg => <option key={eg.code} value={eg.code}>{eg.libelle}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1 text-xs">Aspect environnemental significatif lié (registre)</label>
                    <select data-testid="obj-aspect" value={formAspectLieId} onChange={(e) => setFormAspectLieId(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3 text-slate-800 text-xs font-medium">
                      <option value="">{aspectsSignificatifs.length === 0 ? '— Aucun aspect significatif dans le registre de ce site —' : '— Aucun —'}</option>
                      {aspectsSignificatifs.map(r => <option key={r.id} value={r.id}>{r.site} · {[r.activiteConcernee, r.dangerIdentifie].filter(Boolean).join(' — ') || r.categorie}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-slate-700 font-semibold mb-1 text-xs">Ou obligation de conformité liée (texte environnemental)</label>
                    <select data-testid="obj-obligation" value={formObligationLieeId} onChange={(e) => setFormObligationLieeId(e.target.value)}
                      className="w-full bg-white border border-slate-200 rounded-xl p-3 text-slate-800 text-xs font-medium">
                      <option value="">— Aucune —</option>
                      {loisEnv.map(l => <option key={l.id} value={l.id}>{l.title}</option>)}
                    </select>
                  </div>
                </div>
              )}

              {/* SÉLECTION MULTIPLE DE PLANS D'ACTIONS CAPA (FILTRÉS STRICTEMENT PAR SITE) */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1 text-xs">
                  Plans d&apos;action CAPA associés (Filtrés sur le site {formSite})
                </label>
                <div className="bg-slate-50 border border-slate-200 rounded-xl p-3 max-h-36 overflow-y-auto space-y-2">
                  {allCapas.filter(c => c.site === formSite).length === 0 ? (
                    <div className="text-xs text-slate-500">Aucun plan d&apos;action CAPA disponible pour le site {formSite}.</div>
                  ) : (
                    allCapas.filter(c => c.site === formSite).map((capa) => {
                      const isChecked = formPlanActionIds.includes(capa.id);
                      return (
                        <label key={capa.id} className="flex items-center space-x-2 text-xs text-slate-700 hover:text-slate-900 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={(e) => {
                              if (e.target.checked) {
                                setFormPlanActionIds([...formPlanActionIds, capa.id]);
                              } else {
                                setFormPlanActionIds(formPlanActionIds.filter(id => id !== capa.id));
                              }
                            }}
                            className="rounded bg-white border-slate-300 text-sky-600 focus:ring-0 cursor-pointer"
                          />
                          <span>[{capa.site}] {capa.description.slice(0, 55)}...</span>
                        </label>
                      );
                    })
                  )}
                </div>
              </div>

              {formError && (
                <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3" data-testid="ob-error">{formError}</p>
              )}

              {editingObjectif && (() => {
                const logs = db.getObjectifEditLogs(editingObjectif.id);
                if (logs.length === 0) return null;
                return (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2" data-testid="ob-journal">
                    <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">Historique des modifications</span>
                    {logs.map((l) => (
                      <div key={l.id} className="text-[10px] text-slate-600 border-t border-slate-200 pt-2">
                        <p className="font-black uppercase tracking-wider text-slate-500">
                          {new Date(l.modifiedAt).toLocaleDateString('fr-FR')} {new Date(l.modifiedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} — {l.modifiedBy || 'Auteur inconnu'}
                        </p>
                        <ul className="mt-1 space-y-0.5">
                          {(l.changes || []).map((c, i) => (
                            <li key={i}><strong className="text-slate-800">{c.field}</strong> : {String(c.oldVal) || '—'} → {String(c.newVal) || '—'}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* FOOTER ACTIONS */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold cursor-pointer hover:bg-slate-200 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-6 py-2.5 rounded-xl bg-sky-600 hover:bg-sky-500 text-white font-black text-xs uppercase tracking-wider shadow-md cursor-pointer transition-all"
                >
                  {editingObjectif ? 'Enregistrer les modifications' : 'Créer l\'objectif'}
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
          collection="objectifs_cibles"
          recordId={deleteTarget.id}
          libelle={deleteTarget.indicateur ? `${deleteTarget.intitule} (${deleteTarget.indicateur})` : deleteTarget.intitule}
          site={deleteTarget.site}
          currentUser={currentUser}
          onDirectDelete={async () => {
            const ok = await db.deleteObjectifCible(deleteTarget.id);
            if (ok) {
              loadData();
            }
            return ok;
          }}
          onSuccess={(msg) => {
            showToast(msg);
            loadData();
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

export function ChangementsSmeModule() {
  const currentUser = db.getCurrentUser();
  const isAdmin = seesAllSites(currentUser);
  const lockedSite: Site | '' = !isAdmin && currentUser?.site && currentUser.site !== 'TOUS' ? (currentUser.site as Site) : '';
  const PAGE_SIZE = 10;
  const NATURE_LABELS: Record<string, string> = {
    PROCEDE: 'Procédé', EQUIPEMENT: 'Équipement', ORGANISATION: 'Organisation', REGLEMENTAIRE: 'Réglementaire', AUTRE: 'Autre',
  };

  const [filterSite, setFilterSite] = useState<Site | 'TOUS'>('TOUS');
  const [filterType, setFilterType] = useState<'TOUS' | 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE'>('TOUS');
  const [filterStatut, setFilterStatut] = useState<'TOUS' | 'PLANIFIE' | 'EN_COURS' | 'MIS_EN_OEUVRE' | 'ANNULE'>('TOUS');
  const [filterNature, setFilterNature] = useState<'TOUS' | 'PROCEDE' | 'EQUIPEMENT' | 'ORGANISATION' | 'REGLEMENTAIRE' | 'AUTRE'>('TOUS');
  const [searchTerm, setSearchTerm] = useState('');
  const [page, setPage] = useState(1);
  const [changements, setChangments] = useState<ChangementSME[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingChangement, setEditingChangement] = useState<ChangementSME | null>(null);

  // Form states (aucune valeur pré-remplie : l'utilisateur choisit)
  const [formSite, setFormSite] = useState<Site | 'TOUS' | ''>('');
  const [formType, setFormType] = useState<'' | 'SECURITE' | 'ENVIRONNEMENT' | 'QUALITE' | 'MULTIPLE'>('');
  const [formTypeChangement, setFormTypeChangement] = useState<'' | 'PLANIFIE' | 'NON_PLANIFIE'>('');
  const [formNature, setFormNature] = useState<'' | 'PROCEDE' | 'EQUIPEMENT' | 'ORGANISATION' | 'REGLEMENTAIRE' | 'AUTRE'>('');
  const [formIntitule, setFormIntitule] = useState('');
  const [formMotif, setFormMotif] = useState('');
  const [formConsequences, setFormConsequences] = useState('');
  const [formRessources, setFormRessources] = useState('');
  const [formResponsabilites, setFormResponsabilites] = useState('');
  const [formRisquesOpportunites, setFormRisquesOpportunites] = useState('');
  const [formCommunication, setFormCommunication] = useState('');
  const [formRevueResultats, setFormRevueResultats] = useState('');
  const [formDateEvaluation, setFormDateEvaluation] = useState('');
  const [formDateMiseEnOeuvre, setFormDateMiseEnOeuvre] = useState('');
  const [formStatut, setFormStatut] = useState<'PLANIFIE' | 'EN_COURS' | 'MIS_EN_OEUVRE' | 'ANNULE'>('PLANIFIE');
  const [formEfficaciteVerifiee, setFormEfficaciteVerifiee] = useState(false);
  const [formResponsable, setFormResponsable] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(() => {
    const list = db.getChangementsSme(lockedSite || (filterSite === 'TOUS' ? undefined : (filterSite as Site)));
    setChangments(list);
  }, [filterSite, lockedSite]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Les données synchronisées depuis un autre appareil apparaissent sans action locale
  useEffect(() => {
    const unsubscribe = db.onChange(() => loadData());
    return () => { if (typeof unsubscribe === 'function') unsubscribe(); };
  }, [loadData]);

  useEffect(() => { setPage(1); }, [filterSite, filterType, filterStatut, filterNature, searchTerm]);

  // Un non-admin ne modifie que les fiches de son chantier (les fiches « Groupe » restent en lecture)
  const canEdit = (ch: ChangementSME) => isAdmin || !lockedSite || ch.site === lockedSite;

  const handleOpenCreate = () => {
    setEditingChangement(null);
    setFormSite(lockedSite || '');
    setFormType('');
    setFormTypeChangement('');
    setFormNature('');
    setFormIntitule('');
    setFormMotif('');
    setFormConsequences('');
    setFormRessources('');
    setFormResponsabilites('');
    setFormRisquesOpportunites('');
    setFormCommunication('');
    setFormRevueResultats('');
    setFormDateEvaluation('');
    setFormDateMiseEnOeuvre('');
    setFormStatut('PLANIFIE');
    setFormEfficaciteVerifiee(false);
    setFormResponsable('');
    setFormError('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ch: ChangementSME) => {
    setEditingChangement(ch);
    setFormSite(ch.site);
    setFormType(ch.typeRisque || '');
    setFormTypeChangement(ch.typeChangement || '');
    setFormNature(ch.natureChangement || '');
    setFormIntitule(ch.intitule);
    setFormMotif(ch.motif);
    setFormConsequences(ch.consequencesPotentielles);
    setFormRessources(ch.ressourcesNecessaires || '');
    setFormResponsabilites(ch.responsabilitesRealloques || '');
    setFormRisquesOpportunites(ch.risquesOpportunitesLies || '');
    setFormCommunication(ch.communicationChangement || '');
    setFormRevueResultats(ch.revueResultats || '');
    setFormDateEvaluation(ch.dateEvaluation || '');
    setFormDateMiseEnOeuvre(ch.dateMiseEnOeuvre || '');
    setFormStatut(ch.statut);
    setFormEfficaciteVerifiee(!!ch.efficaciteVerifiee);
    setFormResponsable(ch.responsable);
    setFormError('');
    setIsModalOpen(true);
  };

  const [deleteTarget, setDeleteTarget] = useState<ChangementSME | null>(null);
  const [blockedDelete, setBlockedDelete] = useState<ChangementSME | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMsg(msg);
    toastTimer.current = setTimeout(() => setToastMsg(null), 3500);
  };
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  const handleDelete = (ch: ChangementSME) => {
    // Un changement mis en œuvre (ou rattaché à un plan d'actions) fait partie des preuves : pas de suppression
    if (ch.statut !== 'ANNULE' && (ch.statut === 'MIS_EN_OEUVRE' || ch.planActionId)) {
      setBlockedDelete(ch);
      return;
    }
    setDeleteTarget(ch);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    const site = (lockedSite || formSite) as Site | 'TOUS' | '';
    const intitule = sanitizeInput(formIntitule).trim();
    const motif = sanitizeInput(formMotif).trim();
    const consequences = sanitizeInput(formConsequences).trim();
    const responsable = sanitizeInput(formResponsable).trim();
    const revue = sanitizeInput(formRevueResultats).trim();

    let err = '';
    if (!site) err = "Choisissez le site / périmètre.";
    else if (!formType) err = "Choisissez le domaine d'impact.";
    else if (!formTypeChangement) err = "Choisissez le type de changement (planifié ou non planifié).";
    else if (!formNature) err = "Choisissez la nature du changement.";
    else if (!intitule) err = "L'intitulé du changement est obligatoire.";
    else if (!motif) err = "Le motif et l'objectif du changement sont obligatoires.";
    else if (!consequences) err = "L'évaluation préalable des conséquences potentielles est obligatoire.";
    else if (!formDateEvaluation) err = "La date d'évaluation est obligatoire.";
    else if (!formDateMiseEnOeuvre) err = "La date de déploiement est obligatoire.";
    else if (!responsable) err = "Le responsable est obligatoire.";
    else if (formDateMiseEnOeuvre < formDateEvaluation) err = "La date de déploiement ne peut pas être antérieure à la date d'évaluation.";
    else if (formStatut === 'MIS_EN_OEUVRE' && formDateMiseEnOeuvre > localDateStr(new Date())) err = "Un changement « Mis en œuvre » ne peut pas avoir une date de déploiement dans le futur.";
    else if (formEfficaciteVerifiee && formStatut !== 'MIS_EN_OEUVRE') err = "L'efficacité ne peut être vérifiée que pour un changement au statut « Mis en œuvre ».";
    else if (formEfficaciteVerifiee && !revue) err = "Renseignez la revue des résultats obtenus pour valider l'efficacité.";
    if (err) {
      setFormError(err);
      return;
    }
    setFormError('');

    const txt = (v: string) => sanitizeInput(v).trim();
    const payload = {
      site: site as Site | 'TOUS',
      typeRisque: formType as ChangementSME['typeRisque'],
      typeChangement: formTypeChangement as ChangementSME['typeChangement'],
      natureChangement: formNature as ChangementSME['natureChangement'],
      intitule,
      motif,
      consequencesPotentielles: consequences,
      ressourcesNecessaires: txt(formRessources),
      responsabilitesRealloques: txt(formResponsabilites),
      risquesOpportunitesLies: txt(formRisquesOpportunites) || undefined,
      communicationChangement: txt(formCommunication) || undefined,
      revueResultats: formStatut === 'MIS_EN_OEUVRE' ? (revue || undefined) : undefined,
      dateEvaluation: formDateEvaluation,
      dateMiseEnOeuvre: formDateMiseEnOeuvre,
      statut: formStatut,
      efficaciteVerifiee: formEfficaciteVerifiee,
      responsable,
    };

    setSaving(true);
    try {
      if (editingChangement) {
        await db.updateChangementSme(editingChangement.id, payload);
      } else {
        await db.createChangementSme(payload);
      }
    } catch (error) {
      console.warn('Enregistrement du changement impossible', error);
      setSaving(false);
      setFormError("L'enregistrement a échoué. Vos saisies sont conservées : réessayez.");
      return;
    }
    setSaving(false);

    setIsModalOpen(false);
    loadData();
  };

  // Filter logic
  const filtered = changements.filter(c => {
    if (filterType !== 'TOUS' && c.typeRisque !== filterType) return false;
    if (filterStatut !== 'TOUS' && c.statut !== filterStatut) return false;
    if (filterNature !== 'TOUS' && c.natureChangement !== filterNature) return false;
    const nq = normalizeSearch(searchTerm);
    if (nq) {
      const matchText = normalizeSearch([c.intitule, c.motif, c.responsable, c.ressourcesNecessaires || '', c.risquesOpportunitesLies || '', c.site].join(' '));
      if (!matchText.includes(nq)) return false;
    }
    return true;
  });
  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filtered.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // KPIs (périmètre du site sélectionné)
  const totalCount = changements.length;
  const misEnOeuvreList = changements.filter(c => c.statut === 'MIS_EN_OEUVRE');
  const misEnOeuvreCount = misEnOeuvreList.length;
  const enCoursCount = changements.filter(c => c.statut === 'EN_COURS' || c.statut === 'PLANIFIE').length;
  const efficaciteCount = misEnOeuvreList.filter(c => c.efficaciteVerifiee).length;
  const ratioEfficacite: number | null = misEnOeuvreCount > 0 ? Math.round((efficaciteCount / misEnOeuvreCount) * 100) : null;
  const scopeLabel = lockedSite || (filterSite === 'TOUS' ? 'tous les sites' : filterSite);

  // Suggestions pour le responsable : travailleurs du site (saisie libre toujours possible)
  const responsableSuggestions = (() => {
    const siteForSuggest = (lockedSite || formSite) as string;
    const names = db.getTravailleurs()
      .filter(t => t.actif !== false && (!siteForSuggest || siteForSuggest === 'TOUS' || t.site === siteForSuggest))
      .map(t => `${t.prenom} ${t.nom}`.trim())
      .filter(Boolean);
    if (currentUser?.name) names.push(currentUser.name);
    return Array.from(new Set(names)).sort((a, b) => a.localeCompare(b, 'fr'));
  })();

  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'SECURITE':
        return { bg: 'bg-rose-500/20 text-rose-400 border-rose-500/30', label: 'SÉCURITÉ (SST)' };
      case 'ENVIRONNEMENT':
        return { bg: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30', label: 'ENVIRONNEMENT (SME)' };
      case 'QUALITE':
        return { bg: 'bg-blue-500/20 text-blue-400 border-blue-500/30', label: 'QUALITÉ (SMQ)' };
      case 'MULTIPLE':
      default:
        return { bg: 'bg-purple-500/20 text-purple-400 border-purple-500/30', label: 'MULTIDISCIPLINAIRE' };
    }
  };

  const getStatutBadge = (statut: string) => {
    switch (statut) {
      case 'PLANIFIE':
        return { bg: 'bg-slate-500/20 text-slate-300 border-slate-500/30', label: 'PLANIFIÉ' };
      case 'EN_COURS':
        return { bg: 'bg-amber-500/20 text-amber-300 border-amber-500/30', label: 'EN COURS' };
      case 'MIS_EN_OEUVRE':
        return { bg: 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30', label: 'MIS EN ŒUVRE' };
      case 'ANNULE':
      default:
        return { bg: 'bg-rose-500/20 text-rose-300 border-rose-500/30', label: 'ANNULÉ' };
    }
  };

  return (
    <div className="space-y-8 animate-fade-in text-slate-900 pb-12">
      {/* HEADER BANNER EXCELLENCE */}
      <div 
        className="rounded-[2.5rem] p-6 sm:p-8 border border-[#D4AF37]/40 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden text-white transition-all duration-300"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 w-full">
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[9px] font-black bg-slate-900/60 text-amber-200 px-3.5 py-1.5 rounded-full uppercase tracking-widest backdrop-blur-sm border border-[#D4AF37]/50">
                Standard Haute Sécurité d'Excellence
              </span>
              <span className="text-[9px] font-black bg-white/90 text-slate-900 px-3.5 py-1.5 rounded-full uppercase tracking-widest border border-[#D4AF37]/40 backdrop-blur-md shadow-sm">
                ISO 14001:2026 §6.3 / ISO 9001:2026 §6.3 / ISO 45001:2018 §8.1.3
              </span>
            </div>
            
            <h2 className="text-2xl sm:text-3xl font-black text-white tracking-wider uppercase leading-none flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <Sliders className="w-7 h-7" />
              </div>
              <span>Planification des Changements (MOC)</span>
            </h2>
            <p className="text-amber-100/90 font-bold max-w-3xl text-xs sm:text-sm mt-3 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Maîtrise et traçabilité des modifications impactant les procédés miniers, équipements critiques, organisations et obligations légales. Chaque fiche alimente les exigences de planification et de maîtrise des changements des référentiels ISO 14001, ISO 9001 et ISO 45001.
            </p>
          </div>

          {canWriteData(db.getCurrentUser()) && <button
            onClick={handleOpenCreate}
            data-testid="chg-new"
            className="px-6 py-3.5 rounded-2xl bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:shadow-xl flex items-center gap-2 transition-all cursor-pointer active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Nouveau Changement
          </button>}
        </div>
      </div>

      {/* KPI STATS CARDS */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-black uppercase tracking-wider">
            <span>Total Changements</span>
            <Layers className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-2xl font-black text-slate-900">{totalCount}</p>
          <p className="text-[10px] text-slate-400">Périmètre : {scopeLabel}</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-black uppercase tracking-wider">
            <span>Mis en œuvre</span>
            <CheckCircle className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-600">{misEnOeuvreCount}</p>
          <p className="text-[10px] text-slate-400">Changements déployés sur site</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-black uppercase tracking-wider">
            <span>En cours / Planifiés</span>
            <Clock className="w-4 h-4 text-amber-600" />
          </div>
          <p className="text-2xl font-black text-amber-600">{enCoursCount}</p>
          <p className="text-[10px] text-slate-400">En phase d&apos;instruction ou déploiement</p>
        </div>

        <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-1 shadow-sm">
          <div className="flex items-center justify-between text-slate-500 text-[10px] font-black uppercase tracking-wider">
            <span>Efficacité Vérifiée</span>
            <Award className="w-4 h-4 text-teal-600" />
          </div>
          <p className="text-2xl font-black text-teal-600" data-testid="chg-kpi-eff">{ratioEfficacite === null ? '—' : `${ratioEfficacite}%`}</p>
          <p className="text-[10px] text-slate-400">{misEnOeuvreCount === 0 ? 'Aucun changement mis en œuvre' : `${efficaciteCount} / ${misEnOeuvreCount} mis en œuvre validé(s)`}</p>
        </div>
      </div>

      {/* FILTERS & SEARCH */}
      <div className="p-5 rounded-3xl bg-white border border-slate-200 space-y-4 shadow-sm">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
          <div className="flex-1 relative">
            <Search className="w-4 h-4 text-slate-400 absolute left-4 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              data-testid="chg-search"
              placeholder="Rechercher par intitulé, motif, responsable, ressources..."
              className="w-full pl-11 pr-4 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-[#D4AF37]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Site */}
            <select
              value={lockedSite || filterSite}
              disabled={!!lockedSite}
              data-testid="chg-filter-site"
              onChange={(e) => setFilterSite(e.target.value as any)}
              className="px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37] disabled:opacity-70"
            >
              {!lockedSite && <option value="TOUS">Tous les sites</option>}
              {SITES.filter(s => !lockedSite || s === lockedSite).map(s => <option key={s} value={s}>{s}</option>)}
            </select>

            {/* Type */}
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value as any)}
              className="px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="TOUS">Tous les domaines</option>
              <option value="SECURITE">Sécurité (SST)</option>
              <option value="ENVIRONNEMENT">Environnement (SME)</option>
              <option value="QUALITE">Qualité (SMQ)</option>
              <option value="MULTIPLE">Multidisciplinaire</option>
            </select>

            {/* Nature */}
            <select
              value={filterNature}
              onChange={(e) => setFilterNature(e.target.value as any)}
              className="px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="TOUS">Toutes natures</option>
              <option value="PROCEDE">Procédé</option>
              <option value="EQUIPEMENT">Équipement</option>
              <option value="ORGANISATION">Organisation</option>
              <option value="REGLEMENTAIRE">Réglementaire</option>
              <option value="AUTRE">Autre</option>
            </select>

            {/* Statut */}
            <select
              value={filterStatut}
              data-testid="chg-filter-statut"
              onChange={(e) => setFilterStatut(e.target.value as any)}
              className="px-3 py-2.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
            >
              <option value="TOUS">Tous statuts</option>
              <option value="PLANIFIE">Planifié</option>
              <option value="EN_COURS">En cours</option>
              <option value="MIS_EN_OEUVRE">Mis en œuvre</option>
              <option value="ANNULE">Annulé</option>
            </select>
          </div>
        </div>
      </div>

      {/* LIST OF CHANGEMENTS */}
      {filtered.length === 0 ? (
        <div className="p-12 text-center rounded-3xl bg-white border border-dashed border-slate-200 space-y-3 shadow-sm">
          <Sliders className="w-12 h-12 text-slate-400 mx-auto" />
          <h4 className="text-sm font-black uppercase text-slate-600">Aucun changement répertorié</h4>
          <p className="text-xs text-slate-400 max-w-md mx-auto">
            Aucun enregistrement de changement ne correspond aux critères de filtre sélectionnés. Cliquez sur &quot;Nouveau Changement&quot; pour en ajouter un.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-6" data-testid="chg-list">
          {pageItems.map((ch) => {
            const typeInfo = getTypeBadge(ch.typeRisque);
            const statutInfo = getStatutBadge(ch.statut);

            return (
              <div
                key={ch.id}
                className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-slate-300 shadow-sm space-y-5 transition-all flex flex-col justify-between"
              >
                <div className="space-y-4">
                  {/* TOP BADGES */}
                  <div className="flex items-center justify-between gap-2 flex-wrap">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider bg-slate-100 text-slate-800 border border-slate-200 flex items-center gap-1">
                        <MapPin className="w-3 h-3 text-[#D4AF37]" />
                        {ch.site === 'TOUS' ? 'GROUPE (TOUS)' : `SITE ${ch.site}`}
                      </span>

                      <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border ${typeInfo.bg}`}>
                        {typeInfo.label}
                      </span>

                      <span className="px-2.5 py-1 rounded-xl text-[10px] font-bold uppercase tracking-wider bg-slate-50 text-slate-600 border border-slate-200">
                        {NATURE_LABELS[ch.natureChangement] || ch.natureChangement}
                      </span>

                      {ch.typeChangement === 'NON_PLANIFIE' && (
                        <span className="px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider bg-amber-50 text-amber-700 border border-amber-200 flex items-center gap-1 shadow-sm">
                          <AlertTriangle className="w-3 h-3 text-amber-600" />
                          NON PLANIFIÉ (APRÈS COUP)
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase tracking-wider border ${statutInfo.bg}`}>
                        {statutInfo.label}
                      </span>
                    </div>
                  </div>

                  {/* INTITULÉ & MOTIF */}
                  <div className="space-y-1">
                    <h3 className="text-base font-black text-slate-900 leading-snug">
                      {ch.intitule}
                    </h3>
                    <p className="text-xs text-slate-600 leading-relaxed font-semibold">
                      <strong className="text-slate-800">Motif & Objectif :</strong> {ch.motif}
                    </p>
                  </div>

                  {/* CONSÉQUENCES & RESSOURCES */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                    <div className="p-3.5 rounded-2xl bg-amber-50/60 border border-amber-200/80 space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-amber-800 flex items-center gap-1">
                        <AlertTriangle className="w-3 h-3 text-amber-600" />
                        Conséquences Potentielles
                      </span>
                      <p className="text-slate-700 text-[11px] leading-relaxed">
                        {ch.consequencesPotentielles}
                      </p>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-sky-50/60 border border-sky-200/80 space-y-1">
                      <span className="text-[10px] font-black uppercase tracking-wider text-sky-800 flex items-center gap-1">
                        <Layers className="w-3 h-3 text-sky-600" />
                        Ressources & Responsabilités
                      </span>
                      <p className="text-slate-700 text-[11px] leading-relaxed">
                        {ch.ressourcesNecessaires
                          ? ch.ressourcesNecessaires
                          : <span className="italic text-slate-400">Ressources non renseignées</span>}
                      </p>
                      {ch.responsabilitesRealloques && (
                        <p className="text-slate-700 text-[11px] leading-relaxed">
                          <strong>Responsabilités :</strong> {ch.responsabilitesRealloques}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* RISQUES ET OPPORTUNITES LIES */}
                  {ch.risquesOpportunitesLies && (
                    <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600">
                      <strong className="text-teal-700 text-[10px] font-black uppercase tracking-wider block mb-0.5">
                        Risques & Opportunités Associés :
                      </strong>
                      <span className="text-[11px] text-slate-700 leading-relaxed">{ch.risquesOpportunitesLies}</span>
                    </div>
                  )}

                  {/* COMMUNICATION DU CHANGEMENT */}
                  {ch.communicationChangement && (
                    <div className="p-3 rounded-2xl bg-sky-50/50 border border-sky-200 text-xs text-slate-600">
                      <strong className="text-sky-800 text-[10px] font-black uppercase tracking-wider block mb-0.5">
                        Communication du changement :
                      </strong>
                      <span className="text-[11px] text-slate-700 leading-relaxed">{ch.communicationChangement}</span>
                    </div>
                  )}

                  {/* REVUE DES RESULTATS */}
                  {ch.revueResultats && (
                    <div className="p-3 rounded-2xl bg-teal-50/60 border border-teal-200 text-xs text-slate-600">
                      <strong className="text-teal-800 text-[10px] font-black uppercase tracking-wider block mb-0.5">
                        Revue des résultats :
                      </strong>
                      <span className="text-[11px] text-slate-700 leading-relaxed">{ch.revueResultats}</span>
                    </div>
                  )}

                  {/* METADATA FOOTER (DATES & RESPONSABLE) */}
                  <div className="flex items-center justify-between text-[11px] text-slate-500 pt-2 border-t border-slate-100 flex-wrap gap-2">
                    <div className="flex items-center gap-3">
                      <span>Évalué le : <strong className="text-slate-800">{ch.dateEvaluation}</strong></span>
                      <span>Déploiement : <strong className="text-slate-800">{ch.dateMiseEnOeuvre}</strong></span>
                    </div>
                    <div className="flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-[#D4AF37]" />
                      <span>Resp : <strong className="text-slate-800">{ch.responsable}</strong></span>
                    </div>
                  </div>
                </div>

                {/* BOTTOM ACTIONS BAR */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                  {ch.statut === 'MIS_EN_OEUVRE' && canEdit(ch) ? (
                    (canWriteData(db.getCurrentUser()) && <button
                      type="button"
                      onClick={() => handleOpenEdit(ch)}
                      data-testid="chg-eff-btn"
                      title="Ouvrir la fiche pour renseigner la revue des résultats et valider l'efficacité"
                      className={`px-3 py-1.5 rounded-xl text-[10px] font-black uppercase tracking-wider border transition-all cursor-pointer flex items-center gap-1.5 ${
                        ch.efficaciteVerifiee
                          ? 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100'
                          : 'bg-slate-100 text-slate-600 border-slate-200 hover:text-slate-900'
                      }`}
                    >
                      <Check className={`w-3.5 h-3.5 ${ch.efficaciteVerifiee ? 'text-teal-600' : 'text-slate-400'}`} />
                      {ch.efficaciteVerifiee ? 'Efficacité validée' : 'Vérifier l\'efficacité'}
                    </button>)
                  ) : (
                    <span className="text-[10px] font-bold text-slate-400" data-testid="chg-eff-na">
                      {ch.statut === 'MIS_EN_OEUVRE'
                        ? (ch.efficaciteVerifiee ? 'Efficacité validée' : 'Efficacité non vérifiée')
                        : 'Efficacité vérifiable une fois le changement mis en œuvre'}
                    </span>
                  )}

                  <div className="flex items-center gap-2">
                    {!canEdit(ch) && <span className="text-[10px] font-bold text-slate-400">Lecture seule (fiche Groupe)</span>}
                    {canEdit(ch) && (<>
                    {canWriteData(db.getCurrentUser()) && <button
                      type="button"
                      onClick={() => handleOpenEdit(ch)}
                      className="p-2 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition-all cursor-pointer border border-slate-200"
                      title="Modifier le changement"
                      data-testid="chg-edit"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>}
                    {canWriteData(db.getCurrentUser()) && <button
                      type="button"
                      onClick={() => handleDelete(ch)}
                      className="p-2 rounded-xl bg-rose-50 text-rose-600 hover:text-rose-700 hover:bg-rose-100 transition-all cursor-pointer border border-rose-200"
                      title="Supprimer"
                      data-testid="chg-delete"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>}
                    </>)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-500">
          <span>Page {safePage} / {totalPages} — {filtered.length} changement(s)</span>
          <div className="flex gap-2">
            <button type="button" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} className="px-3 py-1.5 rounded-lg bg-slate-100 disabled:opacity-40 cursor-pointer" data-testid="chg-prev">Précédent</button>
            <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} className="px-3 py-1.5 rounded-lg bg-slate-100 disabled:opacity-40 cursor-pointer" data-testid="chg-next">Suivant</button>
          </div>
        </div>
      )}

      {/* CREATE / EDIT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 md:p-8 max-w-3xl w-full max-h-[90vh] overflow-y-auto space-y-6 shadow-2xl text-slate-900 animate-scale-up my-auto">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div>
                <span className="text-[10px] font-black uppercase tracking-wider text-teal-600">
                  ISO 14001:2026 §6.3 / ISO 9001:2026 §6.3 / ISO 45001:2018 §8.1.3
                </span>
                <h3 className="text-xl font-black uppercase text-slate-900">
                  {editingChangement ? 'Modifier la fiche de changement' : 'Nouvelle Planification de Changement (MOC)'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4 text-xs" data-testid="chg-form">
              {/* Ligne 1: Site, Domaine, Type de Changement, Nature */}
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Site / Périmètre *</label>
                  <select
                    value={lockedSite || formSite}
                    disabled={!!lockedSite}
                    data-testid="chg-site"
                    onChange={(e) => setFormSite(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold disabled:opacity-70"
                  >
                    {!lockedSite && <option value="">— Choisir —</option>}
                    {!lockedSite && <option value="TOUS">GROUPE ENTIER (TOUS)</option>}
                    {SITES.filter(s => !lockedSite || s === lockedSite).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Domaine d&apos;impact *</label>
                  <select
                    value={formType}
                    data-testid="chg-type"
                    onChange={(e) => setFormType(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  >
                    <option value="">— Choisir —</option>
                    <option value="ENVIRONNEMENT">Environnement (SME - ISO 14001)</option>
                    <option value="SECURITE">Santé & Sécurité (SST - ISO 45001)</option>
                    <option value="QUALITE">Qualité (SMQ - ISO 9001)</option>
                    <option value="MULTIPLE">Multidisciplinaire (SSE/SMQ)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Type de changement *</label>
                  <select
                    value={formTypeChangement}
                    data-testid="chg-typechg"
                    onChange={(e) => setFormTypeChangement(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  >
                    <option value="">— Choisir —</option>
                    <option value="PLANIFIE">Planifié (en amont)</option>
                    <option value="NON_PLANIFIE">Non planifié (après coup / accidentel)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Nature du changement *</label>
                  <select
                    value={formNature}
                    data-testid="chg-nature"
                    onChange={(e) => setFormNature(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  >
                    <option value="">— Choisir —</option>
                    <option value="PROCEDE">Procédé minier / Méthode</option>
                    <option value="EQUIPEMENT">Équipement / Installation</option>
                    <option value="ORGANISATION">Organisationnel / RH</option>
                    <option value="REGLEMENTAIRE">Réglementaire / Normatif</option>
                    <option value="AUTRE">Autre modification</option>
                  </select>
                </div>
              </div>

              {/* Ligne 2: Intitulé du changement */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Intitulé du changement *</label>
                <input
                  type="text"
                  data-testid="chg-intitule"
                  value={formIntitule}
                  onChange={(e) => setFormIntitule(e.target.value)}
                  placeholder="Intitulé court et précis du changement"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-medium"
                />
              </div>

              {/* Ligne 3: Motif & Objectif */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Motif & Objectif du changement *</label>
                <textarea
                  rows={2}
                  data-testid="chg-motif"
                  value={formMotif}
                  onChange={(e) => setFormMotif(e.target.value)}
                  placeholder="Justification technique, opérationnelle ou réglementaire du changement..."
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-medium"
                />
              </div>

              {/* Ligne 4: Évaluation préalable des conséquences (ISO 6.3 requirement) */}
              <div>
                <label className="block text-amber-700 font-bold mb-1 flex items-center gap-1.5">
                  <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                  Évaluation préalable des conséquences potentielles *
                </label>
                <textarea
                  rows={3}
                  data-testid="chg-conseq"
                  value={formConsequences}
                  onChange={(e) => setFormConsequences(e.target.value)}
                  placeholder="Analyse d'impact : déversements, déchets, consommations, sécurité des mineurs, continuité de production, conformité..."
                  className="w-full bg-amber-50/50 border border-amber-300 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-amber-500 focus:bg-white font-medium"
                />
              </div>

              {/* Ligne 5: Ressources nécessaires & Responsabilités réallouées */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Ressources nécessaires (matérielles, financières, formation)</label>
                  <input
                    type="text"
                    value={formRessources}
                    data-testid="chg-ressources"
                    onChange={(e) => setFormRessources(e.target.value)}
                    placeholder="Matériel, budget, formation…"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-medium"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Attribution / Réallocation des responsabilités</label>
                  <input
                    type="text"
                    value={formResponsabilites}
                    data-testid="chg-respons"
                    onChange={(e) => setFormResponsabilites(e.target.value)}
                    placeholder="Qui est chargé de quoi après le changement"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-medium"
                  />
                </div>
              </div>

              {/* Communication du changement (Critère e, ISO 9001:2026) */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Communication du changement (parties concernées)</label>
                <input
                  type="text"
                  value={formCommunication}
                  data-testid="chg-comm"
                  onChange={(e) => setFormCommunication(e.target.value)}
                  placeholder="Comment, à qui et quand le changement a été communiqué"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-medium"
                />
              </div>

              {/* Ligne 6: Risques & Opportunités liés */}
              <div>
                <label className="block text-slate-700 font-semibold mb-1">Aspects, risques et opportunités revus pour ce changement (§6.1.2 b)</label>
                <input
                  type="text"
                  value={formRisquesOpportunites}
                  data-testid="chg-risques"
                  onChange={(e) => setFormRisquesOpportunites(e.target.value)}
                  placeholder="Risques et opportunités liés à ce changement"
                  className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-medium"
                />
              </div>

              {/* Ligne 7: Dates, Responsable, Statut */}
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Date évaluation *</label>
                  <input
                    type="date"
                    data-testid="chg-date-eval"
                    value={formDateEvaluation}
                    onChange={(e) => setFormDateEvaluation(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Date déploiement *</label>
                  <input
                    type="date"
                    data-testid="chg-date-dep"
                    value={formDateMiseEnOeuvre}
                    onChange={(e) => setFormDateMiseEnOeuvre(e.target.value)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Responsable *</label>
                  <input
                    type="text"
                    list="chg-responsables"
                    data-testid="chg-responsable"
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    placeholder="Nom du pilote (liste ou saisie libre)"
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  />
                  <datalist id="chg-responsables">
                    {responsableSuggestions.map(n => <option key={n} value={n} />)}
                  </datalist>
                </div>

                <div>
                  <label className="block text-slate-700 font-semibold mb-1">Statut *</label>
                  <select
                    value={formStatut}
                    data-testid="chg-statut"
                    onChange={(e) => setFormStatut(e.target.value as any)}
                    className="w-full bg-slate-50 border border-slate-200 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 focus:bg-white font-bold"
                  >
                    <option value="PLANIFIE">Planifié</option>
                    <option value="EN_COURS">En cours</option>
                    <option value="MIS_EN_OEUVRE">Mis en œuvre</option>
                    <option value="ANNULE">Annulé</option>
                  </select>
                </div>
              </div>

              {/* Ligne 8: Efficacité post-implémentation & Revue des résultats (Critères f/g, ISO 9001:2026) */}
              <div className="p-4 rounded-2xl bg-teal-50/60 border border-teal-200 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="space-y-0.5">
                    <span className="text-teal-800 font-bold block">Vérification de l&apos;efficacité post-implémentation</span>
                    <p className="text-[11px] text-teal-700/80">
                      Possible uniquement au statut « Mis en œuvre », avec la revue des résultats renseignée.
                    </p>
                  </div>
                  <input
                    type="checkbox"
                    checked={formEfficaciteVerifiee}
                    data-testid="chg-efficacite"
                    onChange={(e) => setFormEfficaciteVerifiee(e.target.checked)}
                    className="w-5 h-5 rounded bg-white border-slate-300 text-teal-600 focus:ring-0 cursor-pointer shrink-0"
                  />
                </div>

                {formStatut === 'MIS_EN_OEUVRE' && (
                  <div className="pt-3 border-t border-teal-200">
                    <label className="block text-teal-900 font-bold mb-1">
                      Revue des résultats obtenus
                    </label>
                    <textarea
                      rows={2}
                      value={formRevueResultats}
                      data-testid="chg-revue"
                      onChange={(e) => setFormRevueResultats(e.target.value)}
                      placeholder="Ex. : Constat après mise en œuvre, écarts observés, date de clôture de la revue..."
                      className="w-full bg-white border border-teal-300 rounded-xl p-3 text-slate-900 focus:outline-none focus:border-teal-500 text-xs font-medium"
                    />
                  </div>
                )}
              </div>

              {formError && (
                <p className="text-xs font-bold text-rose-600 bg-rose-50 border border-rose-200 rounded-xl px-4 py-3" data-testid="chg-error">{formError}</p>
              )}

              {editingChangement && (() => {
                const logs = db.getChangementEditLogs(editingChangement.id);
                if (logs.length === 0) return null;
                return (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2" data-testid="chg-journal">
                    <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">Historique des modifications</span>
                    {logs.map((l) => (
                      <div key={l.id} className="text-[10px] text-slate-600 border-t border-slate-200 pt-2">
                        <p className="font-black uppercase tracking-wider text-slate-500">
                          {new Date(l.modifiedAt).toLocaleDateString('fr-FR')} {new Date(l.modifiedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} — {l.modifiedBy || 'Auteur inconnu'}
                        </p>
                        <ul className="mt-1 space-y-0.5">
                          {(l.changes || []).map((c, i) => (
                            <li key={i}><strong className="text-slate-800">{c.field}</strong> : {String(c.oldVal) || '—'} → {String(c.newVal) || '—'}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* FOOTER ACTIONS */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold cursor-pointer hover:bg-slate-200 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  data-testid="chg-submit"
                  className="px-6 py-2.5 rounded-xl bg-teal-600 disabled:opacity-60 hover:bg-teal-500 text-white font-black text-xs uppercase tracking-wider shadow-md cursor-pointer transition-all"
                >
                  {editingChangement ? 'Enregistrer les modifications' : 'Créer la fiche de changement'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {blockedDelete && (
        <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" data-testid="chg-delete-blocked">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl text-slate-900">
            <h3 className="text-base font-black uppercase text-slate-900">Suppression impossible</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              {blockedDelete.planActionId
                ? "Ce changement est rattaché à un plan d'actions : il fait partie de la traçabilité et ne peut pas être supprimé."
                : "Ce changement est mis en œuvre : il constitue une preuve de maîtrise des changements et ne peut pas être supprimé."}
              {' '}Si la fiche a été saisie par erreur ou si le déploiement a finalement été abandonné, ouvrez-la et passez son statut à « Annulé » (la suppression devient alors possible).
            </p>
            <div className="flex items-center justify-between gap-3">
              <button type="button" onClick={() => setBlockedDelete(null)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-200">Fermer</button>
              <button type="button" data-testid="chg-open-edit" onClick={() => { const t = blockedDelete; setBlockedDelete(null); handleOpenEdit(t); }} className="px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 text-white text-xs font-black uppercase tracking-wider cursor-pointer">Modifier la fiche</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTarget && (
        <DemandeSuppressionModal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          collection="changements_sme"
          recordId={deleteTarget.id}
          libelle={deleteTarget.intitule}
          site={deleteTarget.site}
          currentUser={currentUser}
          onDirectDelete={async () => {
            const ok = await db.deleteChangementSme(deleteTarget.id);
            if (ok) {
              loadData();
            }
            return ok;
          }}
          onSuccess={(msg) => {
            showToast(msg);
            loadData();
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

// ==========================================
// MODULE 4: GESTION & ÉVALUATION DES FOURNISSEURS / PRESTATAIRES EXTERNES (ISO 9001:2026 Clause 8.4)
// ==========================================
export function FournisseursModule() {
  const currentUser = db.getCurrentUser();
  const isAdmin = seesAllSites(currentUser);
  const lockedSite: Site | '' = !isAdmin && currentUser?.site && currentUser.site !== 'TOUS' ? (currentUser.site as Site) : '';
  const PAGE_SIZE = 15;
  const TYPE_PRESTATION_LABELS: Record<string, string> = {
    FOURNITURE_MATERIEL: 'Fourniture & Équipements',
    SOUS_TRAITANCE_TRAVAUX: 'Sous-traitance Travaux Miniers',
    SERVICE_EXTERNE: 'Service Externe / Conseil',
    TRANSPORT: 'Transport & Logistique (Matériaux/Personnel)',
    AUTRE: 'Autre Prestation',
  };

  const [fournisseurs, setFournisseurs] = useState<Fournisseur[]>([]);
  const [plansActions, setPlansActions] = useState<PlanAction[]>([]);
  const [selectedSite, setSelectedSite] = useState<Site | 'TOUS'>('TOUS');
  const [selectedCriticite, setSelectedCriticite] = useState<string>('TOUTES');
  const [selectedStatut, setSelectedStatut] = useState<string>('TOUS');
  const [selectedTypeRisque, setSelectedTypeRisque] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState(1);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingFournisseur, setEditingFournisseur] = useState<Fournisseur | null>(null);
  const [newId, setNewId] = useState('');

  // Form states (aucune valeur pré-remplie : l'utilisateur choisit et évalue)
  const [formRaisonSociale, setFormRaisonSociale] = useState('');
  const [formTypeRisque, setFormTypeRisque] = useState<'' | Fournisseur['typeRisque']>('');
  const [formTypePrestation, setFormTypePrestation] = useState<'' | Fournisseur['typePrestation']>('');
  const [formSite, setFormSite] = useState<Site | 'TOUS' | ''>('');
  const [formCriticite, setFormCriticite] = useState<'' | Fournisseur['criticite']>('');
  const [formDateEvaluation, setFormDateEvaluation] = useState('');
  const [formDelai, setFormDelai] = useState<number | ''>('');
  const [formQualite, setFormQualite] = useState<number | ''>('');
  const [formSecurite, setFormSecurite] = useState<number | ''>('');
  const [formPrix, setFormPrix] = useState<number | ''>('');
  const [formStatut, setFormStatut] = useState<'' | Fournisseur['statut']>('');
  const [formDateProchaineReevaluation, setFormDateProchaineReevaluation] = useState('');
  const [formPlanActionId, setFormPlanActionId] = useState<string>('');
  const [formCapaPending, setFormCapaPending] = useState(false);
  const [formCapaDelai, setFormCapaDelai] = useState('');
  const [formResponsable, setFormResponsable] = useState('');
  const [formExigencesEnvCommuniquees, setFormExigencesEnvCommuniquees] = useState(false);
  const [formDateCommunicationExigencesEnv, setFormDateCommunicationExigencesEnv] = useState('');
  const [formExigencesQualiteCommuniquees, setFormExigencesQualiteCommuniquees] = useState(false);
  const [formDateCommunicationExigencesQualite, setFormDateCommunicationExigencesQualite] = useState('');
  const [formError, setFormError] = useState<string | null>(null);
  const [dupWarning, setDupWarning] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const loadData = useCallback(() => {
    setFournisseurs(db.getFournisseurs(lockedSite || undefined));
    setPlansActions(db.getPlanActions() as PlanAction[]);
  }, [lockedSite]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Les données synchronisées depuis un autre appareil apparaissent sans action locale
  useEffect(() => {
    const unsubscribe = db.onChange(() => loadData());
    return () => { if (typeof unsubscribe === 'function') unsubscribe(); };
  }, [loadData]);

  useEffect(() => { setPage(1); }, [selectedSite, selectedCriticite, selectedStatut, selectedTypeRisque, searchQuery]);

  const canEdit = (f: Fournisseur) => isAdmin || !lockedSite || f.site === lockedSite;

  // Score live dans le formulaire (affiché seulement quand les 4 critères sont choisis)
  const allCriteriaChosen = formDelai !== '' && formQualite !== '' && formSecurite !== '' && formPrix !== '';
  const currentLiveScore: number | null = allCriteriaChosen
    ? Math.round(((Number(formDelai) + Number(formQualite) + Number(formSecurite) + Number(formPrix)) / 20) * 100)
    : null;

  const resetForm = () => {
    setEditingFournisseur(null);
    setNewId(crypto.randomUUID());
    setFormRaisonSociale('');
    setFormTypeRisque('');
    setFormTypePrestation('');
    setFormSite(lockedSite || '');
    setFormCriticite('');
    setFormDateEvaluation('');
    setFormDelai('');
    setFormQualite('');
    setFormSecurite('');
    setFormPrix('');
    setFormStatut('');
    setFormDateProchaineReevaluation('');
    setFormPlanActionId('');
    setFormCapaPending(false);
    setFormCapaDelai('');
    setFormResponsable('');
    setFormExigencesEnvCommuniquees(false);
    setFormDateCommunicationExigencesEnv('');
    setFormExigencesQualiteCommuniquees(false);
    setFormDateCommunicationExigencesQualite('');
    setFormError(null);
    setDupWarning(null);
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleOpenEdit = (f: Fournisseur) => {
    resetForm();
    setEditingFournisseur(f);
    setFormRaisonSociale(f.raisonSociale);
    setFormTypeRisque(f.typeRisque || '');
    setFormTypePrestation(f.typePrestation || '');
    setFormSite(f.site);
    setFormCriticite(f.criticite || '');
    setFormDateEvaluation(f.dateEvaluation || '');
    const c = f.criteresEvaluation;
    setFormDelai(c?.delaiLivraison ? c.delaiLivraison : '');
    setFormQualite(c?.qualitePrestation ? c.qualitePrestation : '');
    setFormSecurite(c?.conformiteSecurite ? c.conformiteSecurite : '');
    setFormPrix(c?.prixCompetitivite ? c.prixCompetitivite : '');
    setFormStatut(f.statut || '');
    setFormDateProchaineReevaluation(f.dateProchaineReevaluation || '');
    setFormPlanActionId(f.planActionId || '');
    setFormResponsable(f.responsable || '');
    setFormExigencesEnvCommuniquees(f.exigencesEnvCommuniquees ?? false);
    setFormDateCommunicationExigencesEnv(f.dateCommunicationExigencesEnv || '');
    setFormExigencesQualiteCommuniquees(f.exigencesQualiteCommuniquees ?? false);
    setFormDateCommunicationExigencesQualite(f.dateCommunicationExigencesQualite || '');
    setIsModalOpen(true);
  };

  const [deleteTarget, setDeleteTarget] = useState<Fournisseur | null>(null);
  const [blockedDelete, setBlockedDelete] = useState<Fournisseur | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const showToast = (msg: string) => {
    if (toastTimer.current) clearTimeout(toastTimer.current);
    setToastMsg(msg);
    toastTimer.current = setTimeout(() => setToastMsg(null), 3500);
  };
  useEffect(() => () => { if (toastTimer.current) clearTimeout(toastTimer.current); }, []);

  const handleDelete = (f: Fournisseur) => {
    // Un prestataire lié à un plan d'action (CAPA) est conservé : traçabilité des actions issues de l'évaluation
    if (db.getFournisseurCapas(f.id).length > 0) {
      setBlockedDelete(f);
      return;
    }
    setDeleteTarget(f);
  };

  const todayStr = localDateStr(new Date());

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;
    setFormError(null);

    const raison = sanitizeInput(formRaisonSociale).replace(/\s+/g, ' ').trim();
    const responsable = sanitizeInput(formResponsable).replace(/\s+/g, ' ').trim();
    const site = (lockedSite || formSite) as Site | 'TOUS' | '';
    const isEnv = formTypeRisque === 'ENVIRONNEMENT' || formTypeRisque === 'MULTIPLE';
    const isQualF = formTypeRisque === 'QUALITE' || formTypeRisque === 'MULTIPLE';
    const rejected = formStatut === 'REJETE' || formStatut === 'A_REEVALUER';

    let err = '';
    if (!raison) err = "Veuillez saisir la raison sociale du prestataire.";
    else if (!formTypeRisque) err = "Choisissez le périmètre / type de risque évalué.";
    else if (!formTypePrestation) err = "Choisissez le type de prestation.";
    else if (!site) err = "Choisissez le site d'affectation.";
    else if (!formCriticite) err = "Choisissez la criticité du prestataire.";
    else if (!responsable) err = "Le responsable / évaluateur est obligatoire.";
    else if (!allCriteriaChosen) err = "Évaluez les 4 critères (1 à 5) : aucune note n'est attribuée par défaut.";
    else if (!formStatut) err = "Choisissez le statut de qualification.";
    else if (!formDateEvaluation) err = "La date d'évaluation est obligatoire.";
    else if (formDateEvaluation > todayStr) err = "La date d'évaluation ne peut pas être dans le futur.";
    else if (!formDateProchaineReevaluation) err = "La date de prochaine réévaluation est obligatoire.";
    else if (formDateProchaineReevaluation < formDateEvaluation) err = "La prochaine réévaluation ne peut pas précéder la date d'évaluation.";
    else if (isEnv && formExigencesEnvCommuniquees && !formDateCommunicationExigencesEnv) err = "Renseignez la date de communication des exigences environnementales.";
    else if (isEnv && formExigencesEnvCommuniquees && formDateCommunicationExigencesEnv > todayStr) err = "La date de communication ne peut pas être dans le futur.";
    else if (isQualF && formExigencesQualiteCommuniquees && !formDateCommunicationExigencesQualite) err = "Renseignez la date de communication des exigences qualité.";
    else if (isQualF && formExigencesQualiteCommuniquees && formDateCommunicationExigencesQualite > todayStr) err = "La date de communication des exigences qualité ne peut pas être dans le futur.";
    else if (rejected && formCapaPending && !formPlanActionId && site === 'TOUS') err = "Pour créer un plan d'action, choisissez un site précis (pas « Groupe »).";
    else if (rejected && formCapaPending && !formPlanActionId && !formCapaDelai) err = "Renseignez le délai du plan d'action à créer.";
    if (err) {
      setFormError(err);
      return;
    }

    // Doublon : même raison sociale (sans accents ni casse) sur le même site → confirmation en deux temps
    const normName = normalizeSearch(raison);
    const identityUnchanged = !!editingFournisseur && editingFournisseur.site === site && normalizeSearch(editingFournisseur.raisonSociale) === normName;
    const duplicate = identityUnchanged ? undefined : db.getFournisseurs().find(o =>
      o.id !== editingFournisseur?.id && o.site === site && normalizeSearch(o.raisonSociale) === normName
    );
    if (duplicate && dupWarning !== normName + '|' + site) {
      setDupWarning(normName + '|' + site);
      setFormError(`Un prestataire « ${duplicate.raisonSociale} » existe déjà sur ce site. Cliquez à nouveau sur « Créer quand même » pour confirmer.`);
      return;
    }
    setFormError(null);

    const fournisseurId = editingFournisseur?.id || newId;
    let planActionId: string | undefined = rejected ? (formPlanActionId || undefined) : undefined;

    setSaving(true);
    try {
      // CAPA créé seulement à l'enregistrement, avec le vrai identifiant du prestataire
      if (rejected && formCapaPending && !formPlanActionId) {
        const capaId = crypto.randomUUID();
        const newAction: PlanAction = {
          id: capaId,
          description: `[NC Fournisseur] Traitement et plan de redressement pour le prestataire : ${raison} (Statut: ${formStatut})`,
          responsable,
          delai: formCapaDelai,
          statut: 'A FAIRE',
          originId: fournisseurId,
          originType: 'FOURNISSEUR',
          site: site as Site,
        };
        await db.addPlanAction(newAction);
        planActionId = capaId;
      }

      const payload: Partial<Fournisseur> = {
        raisonSociale: raison,
        typeRisque: formTypeRisque as Fournisseur['typeRisque'],
        typePrestation: formTypePrestation as Fournisseur['typePrestation'],
        site: site as Site | 'TOUS',
        criticite: formCriticite as Fournisseur['criticite'],
        dateEvaluation: formDateEvaluation,
        criteresEvaluation: {
          delaiLivraison: Number(formDelai),
          qualitePrestation: Number(formQualite),
          conformiteSecurite: Number(formSecurite),
          prixCompetitivite: Number(formPrix)
        },
        statut: formStatut as Fournisseur['statut'],
        dateProchaineReevaluation: formDateProchaineReevaluation,
        planActionId,
        responsable,
        exigencesEnvCommuniquees: isEnv ? formExigencesEnvCommuniquees : undefined,
        dateCommunicationExigencesEnv: isEnv && formExigencesEnvCommuniquees ? formDateCommunicationExigencesEnv : undefined,
        exigencesQualiteCommuniquees: isQualF ? formExigencesQualiteCommuniquees : undefined,
        dateCommunicationExigencesQualite: isQualF && formExigencesQualiteCommuniquees ? formDateCommunicationExigencesQualite : undefined
      };

      if (editingFournisseur) {
        await db.updateFournisseur(editingFournisseur.id, payload);
      } else {
        await db.createFournisseur({ ...(payload as any), id: fournisseurId });
      }
    } catch (error) {
      console.warn('Enregistrement du prestataire impossible', error);
      setSaving(false);
      setFormError("L'enregistrement a échoué. Vos saisies sont conservées : réessayez.");
      return;
    }
    setSaving(false);

    loadData();
    setIsModalOpen(false);
    resetForm();
  };

  // Alertes critiques (> 30 jours de retard sur la réévaluation planifiée)
  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
  const thirtyDaysAgoStr = localDateStr(thirtyDaysAgo);

  const scoped = fournisseurs.filter(f => selectedSite === 'TOUS' || f.site === selectedSite || f.site === 'TOUS');

  const fournisseursCritiquesEnRetard30j = scoped.filter(f =>
    f.criticite === 'CRITIQUE' &&
    f.dateProchaineReevaluation &&
    f.dateProchaineReevaluation < thirtyDaysAgoStr &&
    (f.statut === 'APPROUVE' || f.statut === 'APPROUVE_SOUS_CONDITION')
  );

  // Filtrage et Tri par défaut : criticité décroissante (CRITIQUE > MOYENNE > FAIBLE), puis date de réévaluation la plus proche
  const criticiteWeight: Record<Fournisseur['criticite'], number> = {
    'CRITIQUE': 3,
    'MOYENNE': 2,
    'FAIBLE': 1
  };

  const filteredFournisseurs = scoped
    .filter(f => {
      const matchCrit = selectedCriticite === 'TOUTES' || f.criticite === selectedCriticite;
      const matchStat = selectedStatut === 'TOUS' || f.statut === selectedStatut;
      const matchTypeRisque = selectedTypeRisque === 'TOUS' || (f.typeRisque || 'QUALITE') === selectedTypeRisque;
      const nq = normalizeSearch(searchQuery);
      const matchSearch = nq === '' ||
        normalizeSearch([f.raisonSociale, f.responsable, f.site, TYPE_PRESTATION_LABELS[f.typePrestation] || ''].join(' ')).includes(nq);
      return matchCrit && matchStat && matchTypeRisque && matchSearch;
    })
    .sort((a, b) => {
      const weightDiff = (criticiteWeight[b.criticite] || 0) - (criticiteWeight[a.criticite] || 0);
      if (weightDiff !== 0) return weightDiff;
      return (a.dateProchaineReevaluation || '').localeCompare(b.dateProchaineReevaluation || '');
    });

  const totalPages = Math.max(1, Math.ceil(filteredFournisseurs.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const pageItems = filteredFournisseurs.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE);

  // KPI calculés (périmètre du site sélectionné)
  const totalF = scoped.length;
  const totalApprouves = scoped.filter(f => f.statut === 'APPROUVE').length;
  const totalSousCondition = scoped.filter(f => f.statut === 'APPROUVE_SOUS_CONDITION').length;
  const totalRejetes = scoped.filter(f => f.statut === 'REJETE' || f.statut === 'A_REEVALUER').length;
  const totalCritiques = scoped.filter(f => f.criticite === 'CRITIQUE').length;
  const scopeLabel = lockedSite || (selectedSite === 'TOUS' ? 'tous les sites' : selectedSite);

  // Suggestions pour le responsable : travailleurs du site (saisie libre toujours possible)
  const responsableSuggestions = (() => {
    const siteForSuggest = (lockedSite || formSite) as string;
    const names = db.getTravailleurs()
      .filter(t => t.actif !== false && (!siteForSuggest || siteForSuggest === 'TOUS' || t.site === siteForSuggest))
      .map(t => `${t.prenom} ${t.nom}`.trim())
      .filter(Boolean);
    if (currentUser?.name) names.push(currentUser.name);
    return Array.from(new Set(names)).sort((a, b) => a.localeCompare(b, 'fr'));
  })();

  const getCriticiteBadge = (c: Fournisseur['criticite']) => {
    switch (c) {
      case 'CRITIQUE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-black bg-rose-50 text-rose-700 border border-rose-200">CRITIQUE</span>;
      case 'MOYENNE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">MOYENNE</span>;
      case 'FAIBLE':
      default:
        return <span className="px-2.5 py-1 rounded-full text-xs font-medium bg-slate-100 text-slate-700 border border-slate-200">FAIBLE</span>;
    }
  };

  const getStatutBadge = (s: Fournisseur['statut']) => {
    switch (s) {
      case 'APPROUVE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">APPROUVÉ</span>;
      case 'APPROUVE_SOUS_CONDITION':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-50 text-amber-700 border border-amber-200">SOUS CONDITION</span>;
      case 'REJETE':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-rose-50 text-rose-700 border border-rose-200">REJETÉ</span>;
      case 'A_REEVALUER':
        return <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-sky-50 text-sky-700 border border-sky-200">À RÉÉVALUER</span>;
    }
  };

  const getTypePrestationLabel = (t: Fournisseur['typePrestation']) => {
    switch (t) {
      case 'FOURNITURE_MATERIEL': return 'Fourniture & Équipements';
      case 'SOUS_TRAITANCE_TRAVAUX': return 'Sous-traitance Travaux Miniers';
      case 'SERVICE_EXTERNE': return 'Service Externe / Conseil';
      case 'TRANSPORT': return 'Transport & Logistique (Matériaux/Personnel)';
      case 'AUTRE': default: return 'Autre Prestation';
    }
  };

  // Liste des plans d'action filtrée selon le site sélectionné
  const availablePlansActions = plansActions.filter(p => {
    const st = lockedSite || formSite;
    if (!st) return false;
    if (st === 'TOUS') return true;
    return p.site === st;
  });

  return (
    <div className="space-y-6 pb-16 text-slate-900">
      {/* HEADER BANNER EXCELLENCE */}
      <div 
        className="rounded-[2.5rem] p-6 sm:p-8 border border-[#D4AF37]/40 shadow-md flex flex-col md:flex-row md:items-center justify-between gap-6 relative overflow-hidden text-white transition-all duration-300"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6 w-full">
          <div className="space-y-3">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-[9px] font-black bg-slate-900/60 text-amber-200 px-3.5 py-1.5 rounded-full uppercase tracking-widest backdrop-blur-sm border border-[#D4AF37]/50">
                Standard Haute Sécurité d'Excellence
              </span>
              <span className="text-[9px] font-black bg-white/90 text-slate-900 px-3.5 py-1.5 rounded-full uppercase tracking-widest border border-[#D4AF37]/40 backdrop-blur-md shadow-sm">
                ISO 9001:2026 • Clause 8.4 (Prestataires Externes)
              </span>
            </div>
            
            <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wider uppercase leading-none flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <Truck className="w-7 h-7" />
              </div>
              <span>Maîtrise des Fournisseurs & Prestataires</span>
            </h1>
            <p className="text-amber-100/90 font-bold max-w-3xl text-xs sm:text-sm mt-3 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Sélection, évaluation continue et réévaluation périodique des fournisseurs et sous-traitants miniers selon leur impact critique sur la sécurité, la conformité opérationnelle et la qualité globale.
            </p>
          </div>

          {canWriteData(db.getCurrentUser()) && <button
            onClick={handleOpenCreate}
            data-testid="fou-new"
            className="px-6 py-3.5 rounded-2xl bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 font-black text-xs uppercase tracking-wider shadow-lg hover:shadow-xl flex items-center gap-2 transition-all cursor-pointer active:scale-95 shrink-0"
          >
            <Plus className="w-4 h-4" />
            Évaluer un Fournisseur
          </button>}
        </div>
      </div>

      {/* BANDEAU D'ALERTE CRITIQUE (> 30 JOURS DE RETARD DE RÉÉVALUATION) */}
      {fournisseursCritiquesEnRetard30j.length > 0 && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-5 rounded-3xl bg-rose-50 border border-rose-200 shadow-sm flex items-start gap-4"
        >
          <div className="p-2.5 rounded-2xl bg-rose-100 text-rose-600 border border-rose-200 shrink-0 mt-0.5">
            <AlertOctagon className="w-5 h-5" />
          </div>
          <div className="space-y-1 flex-1">
            <h4 className="text-sm font-black text-rose-800">
              ALERTE : {fournisseursCritiquesEnRetard30j.length} prestataire(s) à criticité CRITIQUE dont la réévaluation planifiée est dépassée de plus de 30 jours
            </h4>
            <p className="text-xs text-rose-700/90 leading-relaxed font-medium">
              ISO 9001 §8.4.1 demande d&apos;établir des critères d&apos;évaluation, de sélection, de suivi de la performance et de réévaluation des prestataires externes, et de conserver les informations documentées correspondantes. La norme ne fixe pas de fréquence : ces fiches ont simplement dépassé la date de réévaluation planifiée.</p>
            <div className="flex flex-wrap gap-2 pt-2">
              {fournisseursCritiquesEnRetard30j.map(fc => (
                <span key={fc.id} className="px-2.5 py-1 rounded-xl bg-white border border-rose-200 text-rose-700 text-xs font-bold shadow-sm">
                  {fc.raisonSociale} (Site: {fc.site}, Échéance: {fc.dateProchaineReevaluation})
                </span>
              ))}
            </div>
          </div>
        </motion.div>
      )}

      {/* KPIS DE COUVERTURE & PERFORMANCE */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">Total Prestataires</span>
          <div className="text-2xl font-black text-slate-900">{totalF}</div>
          <span className="text-[10px] text-slate-400">Périmètre : {scopeLabel}</span>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-rose-600 uppercase tracking-wider block">Criticité Critique</span>
          <div className="text-2xl font-black text-rose-600">{totalCritiques}</div>
          <span className="text-[10px] text-slate-400">Impact direct sécurité / opérations</span>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-emerald-600 uppercase tracking-wider block">Approuvés</span>
          <div className="text-2xl font-black text-emerald-600">{totalApprouves}</div>
          <span className="text-[10px] text-slate-400">Qualifiés après évaluation</span>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-amber-600 uppercase tracking-wider block">Sous Condition</span>
          <div className="text-2xl font-black text-amber-600">{totalSousCondition}</div>
          <span className="text-[10px] text-slate-400">Qualification assortie de conditions</span>
        </div>

        <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-1">
          <span className="text-[11px] font-bold text-sky-600 uppercase tracking-wider block">Rejetés / Rééval.</span>
          <div className="text-2xl font-black text-sky-600">{totalRejetes}</div>
          <span className="text-[10px] text-slate-400">Actions à tracer (CAPA)</span>
        </div>
      </div>

      {/* FILTRES & RECHERCHE */}
      <div className="p-4 rounded-3xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {/* Site */}
          <select
            value={lockedSite || selectedSite}
            disabled={!!lockedSite}
            data-testid="fou-filter-site"
            onChange={(e) => setSelectedSite(e.target.value as any)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37] disabled:opacity-70"
          >
            {!lockedSite && <option value="TOUS">Tous les sites</option>}
            {SITES.filter(s => !lockedSite || s === lockedSite).map(s => <option key={s} value={s}>{s}</option>)}
          </select>

          {/* Criticité */}
          <select
            value={selectedCriticite}
            onChange={(e) => setSelectedCriticite(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="TOUTES">Toutes les criticités</option>
            <option value="CRITIQUE">Critique</option>
            <option value="MOYENNE">Moyenne</option>
            <option value="FAIBLE">Faible</option>
          </select>

          {/* Statut */}
          <select
            value={selectedStatut}
            onChange={(e) => setSelectedStatut(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="TOUS">Tous les statuts</option>
            <option value="APPROUVE">Approuvé</option>
            <option value="APPROUVE_SOUS_CONDITION">Approuvé sous condition</option>
            <option value="REJETE">Rejeté</option>
            <option value="A_REEVALUER">À réévaluer</option>
          </select>

          {/* Type Risque */}
          <select
            value={selectedTypeRisque}
            onChange={(e) => setSelectedTypeRisque(e.target.value)}
            className="px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-700 focus:outline-none focus:border-[#D4AF37]"
          >
            <option value="TOUS">Tous les types de risque</option>
            <option value="SECURITE">Sécurité (ISO 45001)</option>
            <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
            <option value="QUALITE">Qualité (ISO 9001)</option>
            <option value="MULTIPLE">Intégré / Multiple</option>
          </select>
        </div>

        {/* Recherche */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Rechercher raison sociale, responsable, site..."
            value={searchQuery}
            data-testid="fou-search"
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] placeholder:text-slate-400 font-medium"
          />
        </div>
      </div>

      {/* TABLE / LISTE DES FOURNISSEURS */}
      <div className="overflow-x-auto rounded-3xl border border-slate-200 bg-white shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50 text-[10px] font-black uppercase text-slate-500 tracking-wider">
              <th className="p-4">Fournisseur / Raison Sociale</th>
              <th className="p-4">Type & Site</th>
              <th className="p-4">Criticité</th>
              <th className="p-4">Score Global</th>
              <th className="p-4">Statut</th>
              <th className="p-4">Dernière Éval.</th>
              <th className="p-4">Prochaine Échéance</th>
              <th className="p-4">CAPA Associé</th>
              <th className="p-4 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-xs">
            {filteredFournisseurs.length === 0 ? (
              <tr>
                <td colSpan={9} className="p-12 text-center text-slate-400">
                  <Truck className="w-12 h-12 text-slate-300 mx-auto mb-2" />
                  Aucun prestataire externe enregistré pour les filtres sélectionnés.
                </td>
              </tr>
            ) : (
              pageItems.map((f) => {
                const isOverdue = f.dateProchaineReevaluation && f.dateProchaineReevaluation < todayStr;
                const hasCapa = Boolean(f.planActionId && f.planActionId.trim());

                return (
                  <tr key={f.id} data-testid="fou-row" className="hover:bg-slate-50/70 transition-colors">
                    <td className="p-4 font-bold text-slate-900">
                      <div>{f.raisonSociale}</div>
                      <div className="text-[11px] font-normal text-slate-500">Resp: {f.responsable}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-slate-800 font-semibold">{getTypePrestationLabel(f.typePrestation)}</div>
                      <div className="flex items-center gap-1.5 mt-0.5">
                        <span className="text-[10px] text-amber-700 font-bold tracking-wider">{f.site}</span>
                        <span className={`px-1.5 py-0.5 rounded text-[9px] font-bold ${
                          (f.typeRisque || 'QUALITE') === 'SECURITE' ? 'bg-rose-50 text-rose-700 border border-rose-200' :
                          (f.typeRisque || 'QUALITE') === 'ENVIRONNEMENT' ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          (f.typeRisque || 'QUALITE') === 'MULTIPLE' ? 'bg-purple-50 text-purple-700 border border-purple-200' :
                          'bg-sky-50 text-sky-700 border border-sky-200'
                        }`}>
                          {f.typeRisque === 'SECURITE' ? 'SÉCURITÉ SST' :
                           f.typeRisque === 'ENVIRONNEMENT' ? 'ENVIRONNEMENT' :
                           f.typeRisque === 'MULTIPLE' ? 'MULTIPLE' : 'QUALITÉ'}
                        </span>
                      </div>
                      {(f.typeRisque === 'ENVIRONNEMENT' || f.typeRisque === 'MULTIPLE') && (
                        <div className="text-[9px] mt-1 font-bold">
                          {f.exigencesEnvCommuniquees ? (
                            <span className="text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
                              ✓ Exigences transmises ({f.dateCommunicationExigencesEnv || 'oui'})
                            </span>
                          ) : (
                            <span className="text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded border border-amber-200">
                              ⚠️ Exigences non transmises
                            </span>
                          )}
                        </div>
                      )}
                    </td>
                    <td className="p-4">{getCriticiteBadge(f.criticite)}</td>
                    <td className="p-4">
                      <div className="flex items-center gap-2">
                        <span className={`px-2.5 py-1 rounded-xl text-xs font-black ${
                          (f.scoreGlobal ?? 0) >= 75 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                          (f.scoreGlobal ?? 0) >= 50 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                          'bg-rose-50 text-rose-700 border border-rose-200'
                        }`}>
                          {f.scoreGlobal ?? 0}%
                        </span>
                        <span className="text-[10px] text-slate-400">
                          (D:{f.criteresEvaluation?.delaiLivraison || 0} Q:{f.criteresEvaluation?.qualitePrestation || 0} S:{f.criteresEvaluation?.conformiteSecurite || 0} P:{f.criteresEvaluation?.prixCompetitivite || 0})
                        </span>
                      </div>
                    </td>
                    <td className="p-4">{getStatutBadge(f.statut)}</td>
                    <td className="p-4 text-slate-600 font-medium">{f.dateEvaluation || '-'}</td>
                    <td className="p-4">
                      <span className={`inline-flex items-center gap-1 font-semibold ${
                        isOverdue ? 'text-rose-600 font-black' : 'text-slate-700'
                      }`}>
                        {isOverdue && <AlertOctagon className="w-3.5 h-3.5 text-rose-500" />}
                        {f.dateProchaineReevaluation || '-'}
                      </span>
                      {isOverdue && <span className="block text-[10px] text-rose-600 font-bold">En retard</span>}
                    </td>
                    <td className="p-4">
                      {hasCapa ? (
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-bold bg-sky-50 text-sky-700 border border-sky-200">
                          <CheckCircle className="w-3 h-3 text-sky-500" /> CAPA #{f.planActionId?.slice(-6)}
                        </span>
                      ) : (f.statut === 'REJETE' || f.statut === 'A_REEVALUER') ? (
                        <span className="text-[10px] font-bold text-rose-700 bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-lg">
                          Sans CAPA (Non-Conforme)
                        </span>
                      ) : (
                        <span className="text-[11px] text-slate-400 italic">-</span>
                      )}
                    </td>
                    <td className="p-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {!canEdit(f) && <span className="text-[10px] font-bold text-slate-400">Lecture seule (fiche Groupe)</span>}
                        {canEdit(f) && (<>
                        {canWriteData(db.getCurrentUser()) && <button
                          onClick={() => handleOpenEdit(f)}
                          data-testid="fou-edit"
                          className="p-2 rounded-xl bg-slate-100 hover:bg-[#D4AF37]/20 text-slate-600 hover:text-slate-900 transition-colors cursor-pointer"
                          title="Modifier"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>}
                        {canWriteData(db.getCurrentUser()) && <button
                          onClick={() => handleDelete(f)}
                          className="p-2 rounded-xl bg-slate-100 hover:bg-rose-100 text-slate-600 hover:text-rose-600 transition-colors cursor-pointer"
                          title="Supprimer"
                          data-testid="fou-delete"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>}
                        </>)}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {totalPages > 1 && (
        <div className="flex items-center justify-between px-4 py-3 rounded-2xl bg-white border border-slate-200 text-xs font-bold text-slate-500">
          <span>Page {safePage} / {totalPages} — {filteredFournisseurs.length} prestataire(s)</span>
          <div className="flex gap-2">
            <button type="button" disabled={safePage <= 1} onClick={() => setPage(safePage - 1)} className="px-3 py-1.5 rounded-lg bg-slate-100 disabled:opacity-40 cursor-pointer" data-testid="fou-prev">Précédent</button>
            <button type="button" disabled={safePage >= totalPages} onClick={() => setPage(safePage + 1)} className="px-3 py-1.5 rounded-lg bg-slate-100 disabled:opacity-40 cursor-pointer" data-testid="fou-next">Suivant</button>
          </div>
        </div>
      )}

      {/* MODAL FORMULAIRE CRÉATION / ÉDITION */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/60 backdrop-blur-sm overflow-y-auto">
          <div className="w-full max-w-3xl rounded-3xl bg-white border border-slate-200 shadow-2xl p-6 sm:p-8 space-y-6 text-slate-900 my-8">
            <div className="flex items-center justify-between border-b border-slate-100 pb-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-200">
                  <Truck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-lg font-black text-slate-900">
                    {editingFournisseur ? 'Modifier l\'évaluation du prestataire' : 'Nouvelle fiche d\'évaluation fournisseur (Clause 8.4)'}
                  </h3>
                  <span className="text-[11px] text-slate-500">Critères d&apos;évaluation, de sélection et de suivi (ISO 9001 §8.4.1)</span>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} noValidate className="space-y-4" data-testid="fou-form">
              {/* Ligne 1: Raison sociale & Périmètre/Type de Risque */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Raison Sociale / Nom du Prestataire *</label>
                  <input
                    type="text"
                    data-testid="fou-raison"
                    value={formRaisonSociale}
                    onChange={(e) => { setFormRaisonSociale(e.target.value); setDupWarning(null); }}
                    placeholder="Nom du prestataire"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Périmètre / Type de Risque Évalué *</label>
                  <select
                    value={formTypeRisque}
                    data-testid="fou-type-risque"
                    onChange={(e) => setFormTypeRisque(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  >
                    <option value="">— Choisir —</option>
                    <option value="SECURITE">Sécurité SST (ISO 45001 Clause 8.1.4)</option>
                    <option value="ENVIRONNEMENT">Environnement (ISO 14001)</option>
                    <option value="QUALITE">Qualité SMQ (ISO 9001 Clause 8.4)</option>
                    <option value="MULTIPLE">Intégré / Multiple (SST, ENV & Qualité)</option>
                  </select>
                </div>
              </div>

              {/* Ligne 2: Type de prestation */}
              <div className="space-y-1">
                <label className="text-xs font-bold text-slate-700">Type de Prestation *</label>
                <select
                  value={formTypePrestation}
                  data-testid="fou-type-prest"
                  onChange={(e) => setFormTypePrestation(e.target.value as any)}
                  className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                >
                  <option value="">— Choisir —</option>
                  <option value="FOURNITURE_MATERIEL">Fourniture de Matériel & Équipements</option>
                  <option value="SOUS_TRAITANCE_TRAVAUX">Sous-traitance Travaux Miniers (Fond/Jour)</option>
                  <option value="SERVICE_EXTERNE">Service Externe / Conseil / Ingénierie</option>
                  <option value="TRANSPORT">Transport & Logistique (Matériaux/Personnel)</option>
                  <option value="AUTRE">Autre Prestation</option>
                </select>
              </div>

              {/* Ligne 2: Site, Criticité & Responsable */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Site d&apos;affectation *</label>
                  <select
                    value={lockedSite || formSite}
                    disabled={!!lockedSite}
                    data-testid="fou-site"
                    onChange={(e) => { setFormSite(e.target.value as any); setDupWarning(null); }}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium disabled:opacity-70"
                  >
                    {!lockedSite && <option value="">— Choisir —</option>}
                    {!lockedSite && <option value="TOUS">Tous les sites (Groupe)</option>}
                    {SITES.filter(s => !lockedSite || s === lockedSite).map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Criticité du Prestataire *</label>
                  <select
                    value={formCriticite}
                    data-testid="fou-criticite"
                    onChange={(e) => setFormCriticite(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  >
                    <option value="">— Choisir —</option>
                    <option value="CRITIQUE">CRITIQUE (Impact direct sécurité / opérations)</option>
                    <option value="MOYENNE">MOYENNE (Impact indirect)</option>
                    <option value="FAIBLE">FAIBLE (Impact mineur)</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Responsable / Évaluateur *</label>
                  <input
                    type="text"
                    list="fou-responsables"
                    data-testid="fou-responsable"
                    value={formResponsable}
                    onChange={(e) => setFormResponsable(e.target.value)}
                    placeholder="Nom de l'évaluateur (liste ou saisie libre)"
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  />
                  <datalist id="fou-responsables">
                    {responsableSuggestions.map(n => <option key={n} value={n} />)}
                  </datalist>
                </div>
              </div>

              {/* Ligne 3: Grille d'évaluation des 4 critères (1 à 5) avec Score en Temps Réel */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Star className="w-4 h-4 text-[#D4AF37]" />
                    <span className="text-xs font-black uppercase tracking-wider text-slate-800">
                      Grille d&apos;Évaluation Multi-Critères (Échelle 1 à 5)
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-slate-500 font-semibold">Score Global Calculé :</span>
                    <span data-testid="fou-live-score" className={`px-2.5 py-0.5 rounded-lg text-xs font-black ${
                      currentLiveScore === null ? 'bg-slate-100 text-slate-500 border border-slate-200' :
                      currentLiveScore >= 75 ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' :
                      currentLiveScore >= 50 ? 'bg-amber-50 text-amber-700 border border-amber-200' :
                      'bg-rose-50 text-rose-700 border border-rose-200'
                    }`}>
                      {currentLiveScore === null ? '—' : `${currentLiveScore}%`}
                    </span>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="space-y-1 p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <label className="text-[11px] font-bold text-slate-700 block">1. Respect Délais (1-5)</label>
                    <select
                      value={formDelai}
                      data-testid="fou-delai"
                      onChange={(e) => setFormDelai(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:border-[#D4AF37]"
                    >
                      <option value="">— Choisir —</option>
                      <option value={1}>1 - Très mauvais / Retards majeurs</option>
                      <option value={2}>2 - Insuffisant</option>
                      <option value={3}>3 - Acceptable / Délais tenus</option>
                      <option value={4}>4 - Bon respect</option>
                      <option value={5}>5 - Excellent / Zéro retard</option>
                    </select>
                  </div>

                  <div className="space-y-1 p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <label className="text-[11px] font-bold text-slate-700 block">2. Qualité Prestation (1-5)</label>
                    <select
                      value={formQualite}
                      data-testid="fou-qualite"
                      onChange={(e) => setFormQualite(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:border-[#D4AF37]"
                    >
                      <option value="">— Choisir —</option>
                      <option value={1}>1 - Non-conforme / Rebuts</option>
                      <option value={2}>2 - Nombreuses réserves</option>
                      <option value={3}>3 - Conforme au CDC</option>
                      <option value={4}>4 - Qualité supérieure</option>
                      <option value={5}>5 - Excellence / Zéro défaut</option>
                    </select>
                  </div>

                  <div className="space-y-1 p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <label className="text-[11px] font-bold text-amber-700 block">3. Sécurité / HSE (1-5)</label>
                    <select
                      value={formSecurite}
                      data-testid="fou-securite"
                      onChange={(e) => setFormSecurite(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:border-[#D4AF37]"
                    >
                      <option value="">— Choisir —</option>
                      <option value={1}>1 - Manquements graves HSE</option>
                      <option value={2}>2 - EPI partiels / Risques</option>
                      <option value={3}>3 - Respect règles site</option>
                      <option value={4}>4 - Proactivité sécurité</option>
                      <option value={5}>5 - Culture Zéro Accident exemplaire</option>
                    </select>
                  </div>

                  <div className="space-y-1 p-3 rounded-xl bg-white border border-slate-200 shadow-sm">
                    <label className="text-[11px] font-bold text-slate-700 block">4. Compétitivité Prix (1-5)</label>
                    <select
                      value={formPrix}
                      data-testid="fou-prix"
                      onChange={(e) => setFormPrix(e.target.value === '' ? '' : Number(e.target.value))}
                      className="w-full px-2 py-1.5 rounded-lg bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:border-[#D4AF37]"
                    >
                      <option value="">— Choisir —</option>
                      <option value={1}>1 - Hors marché / Surcoûts</option>
                      <option value={2}>2 - Peu compétitif</option>
                      <option value={3}>3 - Aligné aux prix du marché</option>
                      <option value={4}>4 - Très compétitif</option>
                      <option value={5}>5 - Meilleur rapport qualité/prix</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Ligne 4: Statut & Dates d'évaluation / réévaluation */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Statut de qualification *</label>
                  <select
                    value={formStatut}
                    data-testid="fou-statut"
                    onChange={(e) => setFormStatut(e.target.value as any)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  >
                    <option value="">— Choisir —</option>
                    <option value="APPROUVE">APPROUVÉ</option>
                    <option value="APPROUVE_SOUS_CONDITION">APPROUVÉ SOUS CONDITION</option>
                    <option value="REJETE">REJETÉ</option>
                    <option value="A_REEVALUER">À RÉÉVALUER</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Date d&apos;évaluation *</label>
                  <input
                    type="date"
                    data-testid="fou-date-eval"
                    value={formDateEvaluation}
                    onChange={(e) => setFormDateEvaluation(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-bold text-slate-700">Prochaine réévaluation planifiée *</label>
                  <input
                    type="date"
                    data-testid="fou-date-next"
                    value={formDateProchaineReevaluation}
                    onChange={(e) => setFormDateProchaineReevaluation(e.target.value)}
                    className="w-full px-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 focus:outline-none focus:border-[#D4AF37] focus:bg-white font-medium"
                  />
                </div>
              </div>

              {/* Ligne 5: Liaison CAPA (Conditionnelle si REJETÉ ou À RÉÉVALUER) */}
              {(formStatut === 'REJETE' || formStatut === 'A_REEVALUER') && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="p-4 rounded-2xl bg-rose-50 border border-rose-200 space-y-3"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <span className="text-xs font-black uppercase text-rose-800 block">
                        Traçabilité des actions issues de l&apos;évaluation (ISO 9001 §8.4.1)
                      </span>
                      <p className="text-[11px] text-rose-700/90 font-medium">
                        La norme demande de conserver l&apos;information documentée des évaluations et des actions nécessaires qui en découlent : rattachez un plan d&apos;action correctif à ce prestataire.
                      </p>
                    </div>
                    <button
                      type="button"
                      data-testid="fou-capa-create"
                      onClick={() => { setFormCapaPending(v => !v); if (!formCapaPending) setFormPlanActionId(''); }}
                      className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-colors cursor-pointer shrink-0 shadow-sm ${formCapaPending ? 'bg-white text-rose-700 border border-rose-300' : 'bg-rose-600 hover:bg-rose-700 text-white'}`}
                    >
                      {formCapaPending ? 'Annuler la création du CAPA' : '+ Créer un CAPA Fournisseur'}
                    </button>
                  </div>

                  {formCapaPending && (
                    <div className="space-y-1 p-3 rounded-xl bg-white border border-rose-200">
                      <p className="text-[11px] text-rose-700 font-medium">
                        Un plan d&apos;action correctif sera créé à l&apos;enregistrement de la fiche (site et responsable de la fiche).
                      </p>
                      <label className="text-xs font-bold text-slate-700 block">Délai du plan d&apos;action *</label>
                      <input
                        type="date"
                        data-testid="fou-capa-delai"
                        value={formCapaDelai}
                        onChange={(e) => setFormCapaDelai(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-800 font-medium"
                      />
                    </div>
                  )}
                  <div className="space-y-1">
                    <label className="text-xs font-bold text-slate-700">Ou sélectionner un plan d&apos;action existant (Site: {lockedSite || formSite || '—'})</label>
                    <select
                      value={formPlanActionId}
                      disabled={formCapaPending}
                      data-testid="fou-capa-select"
                      onChange={(e) => setFormPlanActionId(e.target.value)}
                      className="w-full px-3 py-2.5 rounded-xl bg-white border border-slate-200 text-xs text-slate-800 focus:border-rose-500 font-medium"
                    >
                      <option value="">-- Aucun plan d&apos;action sélectionné --</option>
                      {availablePlansActions.map(pa => (
                        <option key={pa.id} value={pa.id}>
                          #{pa.id.slice(-6)} - {pa.description.slice(0, 60)} ({pa.statut} - {pa.responsable})
                        </option>
                      ))}
                    </select>
                  </div>
                </motion.div>
              )}

              {/* Section Exigences qualité transmises (ISO 9001 §8.4.3) */}
              {(formTypeRisque === 'QUALITE' || formTypeRisque === 'MULTIPLE') && (
                <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 space-y-3" data-testid="fou-qualite-bloc">
                  <span className="text-xs font-black uppercase tracking-wider text-indigo-900">Exigences qualité transmises (ISO 9001 §8.4.3)</span>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input type="checkbox" checked={formExigencesQualiteCommuniquees} data-testid="fou-qualite-check"
                      onChange={(e) => setFormExigencesQualiteCommuniquees(e.target.checked)}
                      className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 border-gray-300" />
                    <span className="text-xs font-bold text-slate-800">Exigences qualité communiquées au prestataire (ce qu'il fournit, approbation, compétences, contrôles)</span>
                  </label>
                  {formExigencesQualiteCommuniquees && (
                    <div className="space-y-1 pt-1">
                      <label className="text-[11px] font-bold text-indigo-900 block">Date de communication des exigences (obligatoire) <span className="text-rose-600">*</span></label>
                      <input type="date" data-testid="fou-qualite-date" value={formDateCommunicationExigencesQualite}
                        onChange={(e) => setFormDateCommunicationExigencesQualite(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2 rounded-xl bg-white border border-indigo-200 text-xs text-slate-800 font-medium focus:outline-none focus:border-indigo-500" />
                    </div>
                  )}
                </div>
              )}

              {/* Section Exigences environnementales transmises (ISO 14001 §8.1) */}
              {(formTypeRisque === 'ENVIRONNEMENT' || formTypeRisque === 'MULTIPLE') && (
                <div className="p-4 rounded-2xl bg-emerald-50/70 border border-emerald-200 space-y-3">
                  <div className="flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4 text-emerald-700" />
                    <span className="text-xs font-black uppercase tracking-wider text-emerald-900">
                      Exigences environnementales transmises (ISO 14001 §8.1)
                    </span>
                  </div>
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formExigencesEnvCommuniquees}
                      data-testid="fou-env-check"
                      onChange={(e) => setFormExigencesEnvCommuniquees(e.target.checked)}
                      className="w-4 h-4 rounded text-emerald-600 focus:ring-emerald-500 border-gray-300"
                    />
                    <span className="text-xs font-bold text-slate-800">
                      Exigences environnementales communiquées au prestataire
                    </span>
                  </label>
                  {formExigencesEnvCommuniquees && (
                    <div className="space-y-1 pt-1">
                      <label className="text-[11px] font-bold text-emerald-900 block">
                        Date de communication des exigences (obligatoire) <span className="text-rose-600">*</span>
                      </label>
                      <input
                        type="date"
                        data-testid="fou-env-date"
                        value={formDateCommunicationExigencesEnv}
                        onChange={(e) => setFormDateCommunicationExigencesEnv(e.target.value)}
                        className="w-full sm:w-64 px-3 py-2 rounded-xl bg-white border border-emerald-200 text-xs text-slate-800 font-medium focus:outline-none focus:border-emerald-500"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Message d'erreur formulaire */}
              {formError && (
                <div data-testid="fou-error" className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center gap-2">
                  <AlertOctagon className="w-4 h-4 text-rose-600 shrink-0" />
                  <span>{formError}</span>
                </div>
              )}

              {editingFournisseur && (() => {
                const logs = db.getFournisseurEditLogs(editingFournisseur.id);
                if (logs.length === 0) return null;
                return (
                  <div className="p-4 bg-slate-50 rounded-2xl border border-slate-200 space-y-2" data-testid="fou-journal">
                    <span className="font-bold text-slate-700 uppercase tracking-wider text-[11px]">Historique des modifications</span>
                    {logs.map((l) => (
                      <div key={l.id} className="text-[10px] text-slate-600 border-t border-slate-200 pt-2">
                        <p className="font-black uppercase tracking-wider text-slate-500">
                          {new Date(l.modifiedAt).toLocaleDateString('fr-FR')} {new Date(l.modifiedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} — {l.modifiedBy || 'Auteur inconnu'}
                        </p>
                        <ul className="mt-1 space-y-0.5">
                          {(l.changes || []).map((c, i) => (
                            <li key={i}><strong className="text-slate-800">{c.field}</strong> : {String(c.oldVal) || '—'} → {String(c.newVal) || '—'}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                );
              })()}

              {/* FOOTER ACTIONS */}
              <div className="pt-4 border-t border-slate-100 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 font-semibold cursor-pointer hover:bg-slate-200 transition-colors"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  data-testid="fou-submit"
                  className="px-6 py-2.5 rounded-xl bg-[#D4AF37] hover:bg-[#c49f2e] disabled:opacity-60 text-slate-950 font-black text-xs uppercase tracking-wider shadow-md cursor-pointer transition-all"
                >
                  {dupWarning ? 'Créer quand même' : editingFournisseur ? 'Enregistrer les modifications' : 'Créer la fiche fournisseur'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {blockedDelete && (
        <div className="fixed inset-0 z-[120] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4" data-testid="fou-delete-blocked">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 max-w-md w-full space-y-4 shadow-2xl text-slate-900">
            <h3 className="text-base font-black uppercase text-slate-900">Suppression impossible</h3>
            <p className="text-xs text-slate-600 leading-relaxed">
              « {blockedDelete.raisonSociale} » est lié à un plan d&apos;action (CAPA) : la fiche est conservée pour garder la traçabilité des actions issues de l&apos;évaluation.
            </p>
            <div className="flex justify-end">
              <button type="button" onClick={() => setBlockedDelete(null)} className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-xs font-semibold cursor-pointer hover:bg-slate-200">Fermer</button>
            </div>
          </div>
        </div>
      )}

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTarget && (
        <DemandeSuppressionModal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          collection="fournisseurs"
          recordId={deleteTarget.id}
          libelle={deleteTarget.raisonSociale}
          site={deleteTarget.site as Site}
          currentUser={currentUser}
          onDirectDelete={async () => {
            const ok = await db.deleteFournisseur(deleteTarget.id);
            if (ok) {
              loadData();
            }
            return ok;
          }}
          onSuccess={(msg) => {
            showToast(msg);
            loadData();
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




