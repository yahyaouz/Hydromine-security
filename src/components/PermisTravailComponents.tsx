import React, { useState, useEffect, useMemo, useCallback } from 'react';
import {
  FileCheck, Plus, AlertTriangle, CheckCircle2, Filter, Search, ShieldAlert, CheckSquare,
  X, Flame, Zap, ArrowUpCircle, Compass, Bomb, Layers
} from 'lucide-react';
import { PermisTravail, Site } from '../types';
import { DemandeSuppressionModal } from './DemandeSuppressionModal';
import { db } from '../lib/db';
import { 
  ReponseCondition, 
  CONDITIONS_PERMIS, 
  CONDITION_REQUISE_PAR_TYPE, 
  isPermisConforme 
} from '../constants/permisConditions';
import bannerExcellence from '../assets/images/Banner excellence.jpg';
import { seesAllSites, canWriteData, lockedSiteOf } from "../lib/permissions";
import { sanitizeInput } from "../lib/security";

const SITES: Site[] = ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'];

// Date locale AAAA-MM-JJ (jamais UTC)
const localDateStr = (d: Date = new Date()): string =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

const isAdminUser = (u: any): boolean =>
  seesAllSites(u);

function getDefaultConditions(): Record<string, ReponseCondition | undefined> {
  const res: Record<string, ReponseCondition | undefined> = {};
  for (const c of CONDITIONS_PERMIS) {
    res[c.cle] = undefined;
  }
  return res;
}

function parseExistingConditions(p: PermisTravail): Record<string, ReponseCondition | undefined> {
  const reqKey = CONDITION_REQUISE_PAR_TYPE[p.typePermis];
  const raw = (p.conditionsVerifiees || {}) as Record<string, any>;
  const res: Record<string, ReponseCondition | undefined> = {};

  for (const c of CONDITIONS_PERMIS) {
    let val = raw[c.cle];
    if (val === undefined && c.cle === 'perimetreBalise' && (p.typePermis === 'EXCAVATION' || p.typePermis === 'TIR_MINAGE')) {
      val = raw.isolationEnergieVerifiee;
    }

    if (val === 'OUI' || val === true) {
      res[c.cle] = 'OUI';
    } else if (val === 'NON') {
      res[c.cle] = 'NON';
    } else if (val === 'SANS_OBJET') {
      res[c.cle] = 'SANS_OBJET';
    } else if (val === false) {
      res[c.cle] = c.cle === reqKey ? 'NON' : 'SANS_OBJET';
    } else {
      res[c.cle] = undefined;
    }
  }
  return res;
}

interface PermisTravailModuleProps {
  teslaMode?: boolean;
}

export function PermisTravailModule({ teslaMode = false }: PermisTravailModuleProps) {
  const currentUser: any = db.getCurrentUser();
  const isAdmin = isAdminUser(currentUser);
  const lockedSite: Site | '' = lockedSiteOf(currentUser);
  // Compte limité à un chantier mais sans chantier valide affecté : aucune donnée
  const noScope = !isAdmin && !lockedSite;
  const [filterSite, setFilterSite] = useState<Site | 'TOUS'>(lockedSite || 'TOUS');
  const [filterType, setFilterType] = useState<string>('TOUS');
  const [filterStatut, setFilterStatut] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState('');
  // Affichage progressif : seules les 40 premières cartes sont dessinées, le reste à la demande
  const [visibleCount, setVisibleCount] = useState(40);
  const [permisList, setPermisList] = useState<PermisTravail[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPermis, setEditingPermis] = useState<PermisTravail | null>(null);
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const [actionModal, setActionModal] = useState<{ type: 'CLOTURE' | 'ANNULATION'; permis: PermisTravail } | null>(null);
  const [motifAction, setMotifAction] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<PermisTravail | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    site: Site | '';
    typePermis: '' | 'ESPACE_CONFINE' | 'TRAVAIL_CHAUD' | 'CONSIGNATION_ELECTRIQUE' | 'TRAVAIL_HAUTEUR' | 'EXCAVATION' | 'TIR_MINAGE';
    chantier: string;
    descriptionTravaux: string;
    demandeur: string;
    autorisePar: string;
    dateEmission: string;
    dateExpiration: string;
    conditionsVerifiees: Record<string, ReponseCondition | undefined>;
    planSauvetageLie: string;
    statut: 'EMIS' | 'EN_COURS' | 'CLOTURE' | 'ANNULE' | 'EXPIRE';
    responsable: string;
    motifAnnulation: string;
  }>({
    site: lockedSite || '',
    typePermis: '',
    chantier: '',
    descriptionTravaux: '',
    demandeur: '',
    autorisePar: '',
    dateEmission: localDateStr(),
    dateExpiration: '',
    conditionsVerifiees: getDefaultConditions(),
    planSauvetageLie: '',
    statut: 'EMIS',
    responsable: '',
    motifAnnulation: '',
  });

  const loadData = useCallback(() => {
    const list = db.getPermisTravail(lockedSite || (filterSite === 'TOUS' ? undefined : filterSite));
    setPermisList([...list].sort((a, b) =>
      (b.dateEmission || '').localeCompare(a.dateEmission || '') || (b.createdAt || '').localeCompare(a.createdAt || '')
    ));
  }, [filterSite, lockedSite]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Les modifications venues d'un autre appareil apparaissent sans action locale
  useEffect(() => {
    const off = db.onChange(() => loadData());
    return () => { if (typeof off === 'function') off(); };
  }, [loadData]);

  // Check for expired permits that are still active (critical safety hazard)
  const todayStr = localDateStr();
  const isEcheanceDepassee = (p: PermisTravail) =>
    (p.statut === 'EMIS' || p.statut === 'EN_COURS') && (p.dateExpiration || '').slice(0, 10) < todayStr;
  const permisExpiresActifs = useMemo(() => {
    return permisList.filter(p => isEcheanceDepassee(p));
  }, [permisList, todayStr]);

  const filteredPermis = useMemo(() => {
    return permisList.filter(p => {
      if (filterSite !== 'TOUS' && p.site !== filterSite) return false;
      if (filterType !== 'TOUS' && p.typePermis !== filterType) return false;
      if (filterStatut !== 'TOUS' && p.statut !== filterStatut) return false;
      if (searchQuery.trim() !== '') {
        const q = searchQuery.toLowerCase();
        const matchChantier = p.chantier?.toLowerCase().includes(q);
        const matchDesc = p.descriptionTravaux?.toLowerCase().includes(q);
        const matchDemandeur = p.demandeur?.toLowerCase().includes(q);
        const matchAutorise = p.autorisePar?.toLowerCase().includes(q);
        if (!matchChantier && !matchDesc && !matchDemandeur && !matchAutorise) return false;
      }
      return true;
    });
  }, [permisList, filterSite, filterType, filterStatut, searchQuery]);

  const resetForm = () => {
    setEditingPermis(null);
    setFormError(null);
    setFormData({
      site: lockedSite || (filterSite === 'TOUS' ? '' : filterSite),
      typePermis: '',
      chantier: '',
      descriptionTravaux: '',
      demandeur: '',
      autorisePar: '',
      dateEmission: localDateStr(),
      dateExpiration: '',
      conditionsVerifiees: getDefaultConditions(),
      planSauvetageLie: '',
      statut: 'EMIS',
      responsable: '',
      motifAnnulation: '',
    });
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleEdit = (p: PermisTravail) => {
    setEditingPermis(p);
    setFormError(null);
    setFormData({
      site: p.site,
      typePermis: p.typePermis,
      chantier: p.chantier || '',
      descriptionTravaux: p.descriptionTravaux || '',
      demandeur: p.demandeur || '',
      autorisePar: p.autorisePar || '',
      dateEmission: p.dateEmission || '',
      dateExpiration: p.dateExpiration || '',
      conditionsVerifiees: parseExistingConditions(p),
      planSauvetageLie: p.planSauvetageLie || '',
      statut: p.statut,
      responsable: p.responsable || '',
      motifAnnulation: p.motifAnnulation || '',
    });
    setIsModalOpen(true);
  };

  const readOnlyEdit = !!editingPermis && (editingPermis.statut === 'CLOTURE' || editingPermis.statut === 'ANNULE' || !canWriteData(db.getCurrentUser()));

  const openAction = (type: 'CLOTURE' | 'ANNULATION', permis: PermisTravail) => {
    setActionModal({ type, permis });
    setMotifAction('');
    setActionError(null);
  };

  const confirmAction = async () => {
    if (!actionModal || saving) return;
    if (actionModal.type === 'ANNULATION' && sanitizeInput(motifAction).trim().length === 0) {
      setActionError("Le motif d'annulation est obligatoire");
      return;
    }
    setSaving(true);
    const { type, permis } = actionModal;
    try {
      const ok = type === 'CLOTURE'
        ? await db.updatePermisTravail(permis.id, {
            statut: 'CLOTURE',
            cloturePar: db.getCurrentUser()?.name || '',
            clotureLe: localDateStr(),
          })
        : await db.updatePermisTravail(permis.id, { statut: 'ANNULE', motifAnnulation: sanitizeInput(motifAction).trim() });
      if (ok === false) {
        setActionError("Action impossible : permis introuvable ou déjà clôturé / annulé.");
        setSaving(false);
        loadData();
        return;
      }
      setNotice(type === 'CLOTURE' ? `Permis « ${permis.chantier} » clôturé.` : `Permis « ${permis.chantier} » annulé.`);
    } catch (err) {
      console.warn('[Permis] action impossible', err);
      setActionError("L'action a échoué (erreur réseau ou droits insuffisants). Réessayez.");
      setSaving(false);
      return;
    }
    setSaving(false);
    setActionModal(null);
    loadData();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving || readOnlyEdit) return;
    setFormError(null);

    const t = (v: string) => sanitizeInput(v).replace(/\s+/g, ' ').trim();
    const siteChoisi = (lockedSite || formData.site) as Site | '';
    if (!siteChoisi) { setFormError('Choisissez le site minier'); return; }
    if (!formData.typePermis) { setFormError('Choisissez le type de travail à haut risque'); return; }
    if (!t(formData.chantier) || !t(formData.descriptionTravaux) || !t(formData.demandeur) || !t(formData.autorisePar)) {
      setFormError('Chantier / zone, description des travaux, demandeur et signataire autorisant sont obligatoires');
      return;
    }
    if (formData.typePermis === 'ESPACE_CONFINE' && !t(formData.planSauvetageLie)) {
      setFormError('Le plan de sauvetage lié est obligatoire pour un espace confiné');
      return;
    }

    // Validation 1 : Répondre obligatoirement à chaque condition
    const manqueReponse = CONDITIONS_PERMIS.some(c => !formData.conditionsVerifiees[c.cle]);
    if (manqueReponse) {
      setFormError('Répondez à chaque condition (Oui, Non ou Sans objet)');
      return;
    }

    // Validation 2 : Refuser « Sans objet » sur la condition requise
    const reqKey = CONDITION_REQUISE_PAR_TYPE[formData.typePermis];
    if (formData.conditionsVerifiees[reqKey] === 'SANS_OBJET') {
      setFormError('La condition requise pour ce type de travail ne peut pas être « Sans objet » (choisissez Oui ou Non)');
      return;
    }

    // Validation 3 : dates cohérentes
    if (!formData.dateEmission || !formData.dateExpiration) {
      setFormError("Renseignez la date d'émission et la date d'expiration");
      return;
    }
    if (formData.dateExpiration < formData.dateEmission) {
      setFormError("La date d'expiration ne peut pas être antérieure à la date d'émission");
      return;
    }

    // Un permis encore actif ne peut pas avoir une date d'expiration déjà passée
    if ((formData.statut === 'EMIS' || formData.statut === 'EN_COURS') && formData.dateExpiration < localDateStr()) {
      setFormError("La date d'expiration est déjà passée : un permis « Émis » ou « En cours » doit avoir une expiration à partir d'aujourd'hui (sinon enregistrez-le comme « Expiré » ou « Clôturé »)");
      return;
    }

    // Validation 4 : un permis non conforme ne peut pas être émis ni en cours
    const conformeForm = isPermisConforme({ ...(formData as any), id: editingPermis?.id || '', createdAt: '' } as PermisTravail);
    if ((formData.statut === 'EMIS' || formData.statut === 'EN_COURS') && !conformeForm) {
      setFormError("Un permis ne peut pas être émis ni en cours tant que la condition requise n'est pas « Oui », qu'une condition est « Non » ou que le signataire manque. Corrigez les conditions, ou enregistrez le permis comme « Annulé » avec un motif.");
      return;
    }

    // Validation 5 : motif obligatoire pour une annulation
    if (formData.statut === 'ANNULE' && formData.motifAnnulation.trim().length === 0) {
      setFormError("Le motif d'annulation est obligatoire");
      return;
    }

    setSaving(true);
    const payload = {
      site: siteChoisi as Site,
      typePermis: formData.typePermis,
      chantier: t(formData.chantier),
      descriptionTravaux: t(formData.descriptionTravaux),
      demandeur: t(formData.demandeur),
      autorisePar: t(formData.autorisePar),
      dateEmission: formData.dateEmission,
      dateExpiration: formData.dateExpiration,
      conditionsVerifiees: formData.conditionsVerifiees as Record<string, ReponseCondition>,
      planSauvetageLie: formData.typePermis === 'ESPACE_CONFINE' ? t(formData.planSauvetageLie) : undefined,
      statut: formData.statut,
      responsable: t(formData.responsable),
      motifAnnulation: formData.statut === 'ANNULE' ? t(formData.motifAnnulation) : undefined,
    };
    try {
      if (editingPermis) {
        const ok = await db.updatePermisTravail(editingPermis.id, payload);
        if (ok === false) {
          setFormError("Modification impossible : permis introuvable ou déjà clôturé / annulé.");
          setSaving(false);
          return;
        }
      } else {
        await db.createPermisTravail(payload);
      }
    } catch (err) {
      console.warn('[Permis] enregistrement impossible', err);
      setFormError("L'enregistrement a échoué (erreur réseau ou droits insuffisants). Vos saisies sont conservées : réessayez.");
      setSaving(false);
      return;
    }
    setSaving(false);
    setIsModalOpen(false);
    loadData();
  };

  // Badges metadata for the 6 Permit Types
  const getTypeBadge = (type: string) => {
    switch (type) {
      case 'ESPACE_CONFINE':
        return {
          label: 'Espace Confiné',
          icon: Compass,
          bg: 'bg-indigo-50 text-indigo-700 border-indigo-200',
          darkBg: 'bg-indigo-950/60 text-indigo-300 border-indigo-800/60',
        };
      case 'TRAVAIL_CHAUD':
        return {
          label: 'Travail à Chaud (Feu)',
          icon: Flame,
          bg: 'bg-orange-50 text-orange-700 border-orange-200',
          darkBg: 'bg-orange-950/60 text-orange-300 border-orange-800/60',
        };
      case 'CONSIGNATION_ELECTRIQUE':
        return {
          label: 'Consignation Électrique',
          icon: Zap,
          bg: 'bg-amber-50 text-amber-700 border-amber-200',
          darkBg: 'bg-amber-950/60 text-amber-300 border-amber-800/60',
        };
      case 'TRAVAIL_HAUTEUR':
        return {
          label: 'Travail en Hauteur',
          icon: ArrowUpCircle,
          bg: 'bg-sky-50 text-sky-700 border-sky-200',
          darkBg: 'bg-sky-950/60 text-sky-300 border-sky-800/60',
        };
      case 'EXCAVATION':
        return {
          label: 'Excavation & Tranchée',
          icon: Layers,
          bg: 'bg-emerald-50 text-emerald-700 border-emerald-200',
          darkBg: 'bg-emerald-950/60 text-emerald-300 border-emerald-800/60',
        };
      case 'TIR_MINAGE':
        return {
          label: 'Tir & Minage Souterrain',
          icon: Bomb,
          bg: 'bg-rose-50 text-rose-700 border-rose-200',
          darkBg: 'bg-rose-950/60 text-rose-300 border-rose-800/60',
        };
      default:
        return {
          label: type,
          icon: FileCheck,
          bg: 'bg-slate-50 text-slate-700 border-slate-200',
          darkBg: 'bg-slate-800 text-slate-300 border-slate-700',
        };
    }
  };

  // Statut badge
  const getStatutBadge = (statut: string, isExpired: boolean) => {
    if (isExpired && (statut === 'EMIS' || statut === 'EN_COURS')) {
      return 'bg-rose-600 text-white border-rose-700 animate-pulse';
    }
    switch (statut) {
      case 'EMIS':
        return teslaMode ? 'bg-blue-950/60 text-blue-300 border-blue-800' : 'bg-blue-50 text-blue-700 border-blue-200';
      case 'EN_COURS':
        return teslaMode ? 'bg-amber-950/60 text-amber-300 border-amber-800' : 'bg-amber-50 text-amber-700 border-amber-200';
      case 'CLOTURE':
        return teslaMode ? 'bg-emerald-950/60 text-emerald-300 border-emerald-800' : 'bg-emerald-50 text-emerald-700 border-emerald-200';
      case 'ANNULE':
        return teslaMode ? 'bg-slate-800 text-slate-400 border-slate-700' : 'bg-slate-100 text-slate-500 border-slate-200';
      case 'EXPIRE':
        return teslaMode ? 'bg-rose-950/60 text-rose-300 border-rose-800' : 'bg-rose-50 text-rose-700 border-rose-200';
      default:
        return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  if (noScope) {
    return (
      <div className="max-w-xl mx-auto bg-amber-50 border border-amber-200 rounded-2xl p-6 text-center space-y-2" data-testid="ptw-no-scope">
        <p className="text-sm font-black text-amber-900 uppercase tracking-wider">Aucun chantier affecté</p>
        <p className="text-xs text-amber-800 font-semibold">Votre compte n'est rattaché à aucun chantier valide. Le Superadmin doit vous affecter un chantier dans Paramètres.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Top Header Card - Excellence Banner */}
      <div 
        className="rounded-[2.5rem] p-6 sm:p-8 border border-[#D4AF37]/40 shadow-md flex flex-col justify-between gap-6 relative overflow-hidden transition-all duration-300 text-white"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "left center",
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-[9px] font-black bg-slate-900/60 text-amber-200 px-3.5 py-1.5 rounded-full uppercase tracking-widest backdrop-blur-sm border border-[#D4AF37]/50">
                Standard Haute Sécurité d'Excellence
              </span>
              <span className="text-[9px] font-black bg-white/90 text-slate-900 px-3.5 py-1.5 rounded-full uppercase tracking-widest border border-[#D4AF37]/40 backdrop-blur-md shadow-sm">
                ISO 45001 §8.1.1 • Travaux à Haut Risque
              </span>
            </div>
            <div>
              <h1 className="text-2xl sm:text-3xl font-black text-white tracking-wider uppercase leading-none flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
                <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                  <FileCheck className="w-7 h-7" />
                </div>
                <span>Permis de Travail (PTW)</span>
              </h1>
              <p className="text-amber-100/90 font-bold max-w-3xl text-xs sm:text-sm mt-3 leading-relaxed [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
                Maîtrise opérationnelle des travaux à haut risque, dans le cadre de la planification et du contrôle des processus (ISO 45001 §8.1.1) : espaces confinés, travaux à chaud, consignation électrique, travail en hauteur, excavation, tir et minage.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {canWriteData(db.getCurrentUser()) && <button
              onClick={handleOpenCreate}
              className="px-6 py-3.5 bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 rounded-2xl text-xs font-black uppercase tracking-wider shadow-lg hover:shadow-xl transition-all flex items-center gap-2 cursor-pointer active:scale-95 shrink-0"
            >
              <Plus className="w-4 h-4" />
              Émettre un Permis
            </button>}
          </div>
        </div>

        {/* ALERTE CRITIQUE : PERMIS EXPIRÉS ENCORE ACTIFS */}
        {permisExpiresActifs.length > 0 && (
          <div className="relative z-10 mt-2 p-4 rounded-2xl bg-rose-500/20 border-2 border-rose-500/50 backdrop-blur-md flex items-start gap-3.5 animate-pulse text-white">
            <div className="p-2 bg-rose-600 text-white rounded-xl shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-black uppercase tracking-wider text-rose-300">
                Alerte : {permisExpiresActifs.length} permis à échéance dépassée, non clôturé(s)
              </h4>
              <p className="text-xs font-semibold mt-0.5 text-rose-100">
                Des travaux à haut risque peuvent encore être en cours au-delà de la date d'expiration du permis. Clôturez ou réémettez les permis concernés.
              </p>
            </div>
          </div>
        )}

        {/* Quick Stats Grid */}
        <div className="relative z-10 grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-6 border-t border-white/20">
          <div className="p-4 rounded-2xl bg-white/90 backdrop-blur-md border border-[#D4AF37]/40 shadow-sm">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Total</span>
            <p className="text-2xl font-black font-tech text-[#D4AF37] mt-1">{permisList.length}</p>
          </div>
          <div className="p-4 rounded-2xl bg-white/90 backdrop-blur-md border border-[#D4AF37]/40 shadow-sm">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Émis ou en cours</span>
            <p className="text-2xl font-black font-tech text-blue-600 mt-1">
              {permisList.filter(p => p.statut === 'EMIS' || p.statut === 'EN_COURS').length}
            </p>
          </div>
          <div className="p-4 rounded-2xl bg-white/90 backdrop-blur-md border border-[#D4AF37]/40 shadow-sm">
            <span className="text-[10px] font-black uppercase tracking-wider text-slate-500">Clôturés</span>
            <p className="text-2xl font-black font-tech text-emerald-600 mt-1">
              {permisList.filter(p => p.statut === 'CLOTURE').length}
            </p>
          </div>
          <div className={`p-4 rounded-2xl backdrop-blur-md border shadow-sm ${permisExpiresActifs.length > 0 ? 'bg-rose-500/20 border-rose-500/40 text-white' : 'bg-white/90 border-[#D4AF37]/40'}`}>
            <span className={`text-[10px] font-black uppercase tracking-wider ${permisExpiresActifs.length > 0 ? 'text-rose-200' : 'text-slate-500'}`}>Échéance dépassée, non clôturés</span>
            <p className={`text-2xl font-black font-tech mt-1 ${permisExpiresActifs.length > 0 ? 'text-rose-300 font-bold' : 'text-slate-400'}`}>
              {permisExpiresActifs.length}
            </p>
          </div>
        </div>
      </div>

      {notice && (
        <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center justify-between" data-testid="ptw-notice">
          <span>{notice}</span>
          <button type="button" onClick={() => setNotice(null)} className="p-1 text-emerald-700 cursor-pointer"><X className="w-4 h-4" /></button>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
        teslaMode ? 'bg-slate-900/60 border-slate-800 text-white' : 'bg-white border-slate-100'
      }`}>
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <Filter className="w-3.5 h-3.5 text-gray-400" />
            <select
              disabled={!!lockedSite}
              value={lockedSite || filterSite}
              onChange={(e) => setFilterSite(e.target.value as Site | 'TOUS')}
              className="bg-transparent border-none outline-none font-black text-xs uppercase"
            >
              {!lockedSite && <option value="TOUS">Tous les sites</option>}
              {(lockedSite ? [lockedSite] : SITES).map(s => <option key={s} value={s}>{s}</option>)}
            </select>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="bg-transparent border-none outline-none font-black text-xs uppercase"
            >
              <option value="TOUS">Tous les types de permis</option>
              <option value="ESPACE_CONFINE">Espace Confiné</option>
              <option value="TRAVAIL_CHAUD">Travail à Chaud (Feu)</option>
              <option value="CONSIGNATION_ELECTRIQUE">Consignation Électrique</option>
              <option value="TRAVAIL_HAUTEUR">Travail en Hauteur</option>
              <option value="EXCAVATION">Excavation & Tranchée</option>
              <option value="TIR_MINAGE">Tir & Minage</option>
            </select>
          </div>

          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <select
              value={filterStatut}
              onChange={(e) => setFilterStatut(e.target.value)}
              className="bg-transparent border-none outline-none font-black text-xs uppercase"
            >
              <option value="TOUS">Tous les statuts</option>
              <option value="EMIS">Émis</option>
              <option value="EN_COURS">En cours</option>
              <option value="CLOTURE">Clôturé</option>
              <option value="ANNULE">Annulé</option>
              <option value="EXPIRE">Expiré</option>
            </select>
          </div>
        </div>

        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Rechercher chantier, demandeur..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 rounded-xl text-xs font-medium border bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700 outline-none focus:border-[#D4AF37]"
          />
        </div>
      </div>

      {/* Permits List */}
      {filteredPermis.length === 0 ? (
        <div className={`p-12 text-center rounded-[2.5rem] border ${
          teslaMode ? 'bg-slate-900/40 border-slate-800 text-slate-400' : 'bg-white border-slate-100 text-gray-500'
        }`}>
          <FileCheck className="w-12 h-12 mx-auto text-gray-300 mb-3" />
          <p className="text-sm font-black uppercase tracking-wider">Aucun permis de travail trouvé</p>
          <p className="text-xs mt-1">Créez un nouveau permis pour consigner les travaux à haut risque.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredPermis.slice(0, visibleCount).map((p) => {
            const isExpired = isEcheanceDepassee(p);
            const typeInfo = getTypeBadge(p.typePermis);
            const TypeIcon = typeInfo.icon;
            const parsedConds = parseExistingConditions(p);
            const isConforme = isPermisConforme(p);
            const reqKey = CONDITION_REQUISE_PAR_TYPE[p.typePermis];
            const condsOui = CONDITIONS_PERMIS.filter(c => parsedConds[c.cle] === 'OUI');
            const condsNon = CONDITIONS_PERMIS.filter(c => parsedConds[c.cle] === 'NON');

            return (
              <div
                key={p.id}
                className={`p-6 rounded-[2rem] border transition-all flex flex-col justify-between space-y-4 ${
                  isExpired 
                    ? 'border-rose-500 bg-rose-500/5 shadow-md shadow-rose-500/10' 
                    : (teslaMode ? 'bg-slate-900/80 border-slate-800 text-white' : 'bg-white border-slate-100')
                }`}
              >
                <div>
                  {/* Top Badges */}
                  <div className="flex items-center justify-between gap-2 flex-wrap mb-3">
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase border flex items-center gap-1.5 ${
                        teslaMode ? typeInfo.darkBg : typeInfo.bg
                      }`}>
                        <TypeIcon className="w-3.5 h-3.5" />
                        {typeInfo.label}
                      </span>
                      <span className="px-2.5 py-1 rounded-xl text-[10px] font-black uppercase bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300">
                        {p.site}
                      </span>
                    </div>

                    <div className="flex items-center gap-1.5">
                      <span className={`px-2.5 py-1 rounded-xl text-[10px] font-black uppercase border ${
                        isConforme 
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-300 dark:border-emerald-800/60'
                          : 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-950/60 dark:text-amber-300 dark:border-amber-800/60'
                      }`}>
                        {isConforme ? '✓ Contrôles complets' : '⚠️ Incomplet ou condition refusée'}
                      </span>
                      <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase border ${getStatutBadge(p.statut, isExpired)}`}>
                        {isExpired ? 'ÉCHÉANCE DÉPASSÉE' : p.statut}
                      </span>
                    </div>
                  </div>

                  {/* Title / Chantier */}
                  <h3 className="text-base font-black tracking-tight text-slate-900 dark:text-white">
                    {p.chantier || 'Chantier non spécifié'}
                  </h3>
                  <p className="text-xs font-medium text-gray-500 dark:text-slate-400 mt-1 line-clamp-2">
                    {p.descriptionTravaux || 'Aucune description fournie'}
                  </p>

                  {/* Verification checklist pills */}
                  <div className="mt-3.5 p-3 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-100 dark:border-slate-800 space-y-2 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-black uppercase text-gray-400">Contrôles préalables :</span>
                      <span className="text-[10px] font-black text-[#D4AF37]">
                        {condsOui.length} condition(s) validée(s)
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {condsOui.map(c => (
                        <span 
                          key={c.cle}
                          className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold"
                        >
                          ✓ {c.cle === 'atmosphereTestee' ? 'Atmosphère testée' :
                              c.cle === 'isolationEnergieVerifiee' ? 'Consignation (LOTO)' :
                              c.cle === 'surveillanceIncendie' ? 'Surv. incendie' :
                              c.cle === 'protectionChute' ? 'Harnais antichute' : 'Périmètre balisé'}
                          {c.cle === reqKey && ' (Requis)'}
                        </span>
                      ))}
                      {condsNon.map(c => (
                        <span 
                          key={c.cle}
                          className="px-2 py-0.5 rounded-lg bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border border-rose-200 dark:border-rose-800 text-[10px] font-bold"
                        >
                          ✕ {c.cle === 'atmosphereTestee' ? 'Atmosphère non testée' :
                              c.cle === 'isolationEnergieVerifiee' ? 'Énergie non consignée' :
                              c.cle === 'surveillanceIncendie' ? 'Pas de surveillance feu' :
                              c.cle === 'protectionChute' ? 'Absence antichute' : 'Périmètre non balisé'}
                        </span>
                      ))}
                      {condsOui.length === 0 && condsNon.length === 0 && (
                        <span className="text-[10px] font-bold text-amber-500 italic">
                          ⚠️ Aucune condition préalable documentée
                        </span>
                      )}
                    </div>

                    {p.statut === 'ANNULE' && (
                      <div className="pt-1.5 border-t border-slate-200 dark:border-slate-700/60 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Motif d'annulation : {p.motifAnnulation || '—'}
                      </div>
                    )}
                    {p.statut === 'CLOTURE' && (p.cloturePar || p.clotureLe) && (
                      <div className="pt-1.5 border-t border-slate-200 dark:border-slate-700/60 text-[11px] font-bold text-slate-600 dark:text-slate-300">
                        Clôturé par {p.cloturePar || '—'}{p.clotureLe ? ` le ${p.clotureLe}` : ''}
                      </div>
                    )}

                    {/* Plan de sauvetage lié */}
                    {p.typePermis === 'ESPACE_CONFINE' && (
                      <div className="pt-1.5 border-t border-slate-200 dark:border-slate-700/60 text-[11px] font-bold text-indigo-600 dark:text-indigo-400">
                        🚨 Plan de sauvetage : {p.planSauvetageLie || 'Non référencé'}
                      </div>
                    )}
                  </div>
                </div>

                {/* Bottom Metadata & Quick Actions */}
                <div className="pt-3 border-t border-slate-100 dark:border-slate-800 space-y-2.5">
                  <div className="grid grid-cols-2 gap-2 text-[10px] font-bold text-gray-500 dark:text-slate-400">
                    <div>
                      <span className="block text-gray-400">Demandeur :</span>
                      <span className="text-slate-900 dark:text-white font-black">{p.demandeur || '—'}</span>
                    </div>
                    <div>
                      <span className="block text-gray-400">Autorisé par :</span>
                      <span className="text-slate-900 dark:text-white font-black">{p.autorisePar || '—'}</span>
                    </div>
                    <div>
                      <span className="block text-gray-400">Date Émission :</span>
                      <span className="text-slate-900 dark:text-white font-black">{p.dateEmission}</span>
                    </div>
                    <div>
                      <span className="block text-gray-400">Échéance :</span>
                      <span className={`font-black ${isExpired ? 'text-rose-500 font-bold' : 'text-slate-900 dark:text-white'}`}>
                        {p.dateExpiration} {isExpired && '(!)'}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1 flex-wrap">
                    <div className="flex items-center gap-1.5">
                      <button
                        onClick={() => handleEdit(p)}
                        data-testid={`ptw-edit-${p.id}`}
                        className="px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase text-gray-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                      >
                        {(p.statut === 'CLOTURE' || p.statut === 'ANNULE' || !canWriteData(db.getCurrentUser())) ? 'Consulter' : 'Modifier'}
                      </button>
                      {canWriteData(currentUser) && (
                        <button
                          onClick={() => setDeleteTarget(p)}
                          className="px-3 py-1.5 rounded-xl border border-rose-200 text-[10px] font-black uppercase text-rose-600 hover:bg-rose-50 transition-all cursor-pointer"
                        >
                          Supprimer
                        </button>
                      )}
                    </div>

                    {p.statut !== 'CLOTURE' && p.statut !== 'ANNULE' && (
                      <div className="flex items-center gap-1.5">
                        {canWriteData(db.getCurrentUser()) && <button
                          onClick={() => openAction('ANNULATION', p)}
                          data-testid={`ptw-annuler-${p.id}`}
                          className="px-3 py-1.5 rounded-xl border border-slate-300 text-[10px] font-black uppercase text-slate-600 hover:bg-slate-100 transition-all cursor-pointer"
                        >
                          Annuler le permis
                        </button>}
                        {canWriteData(db.getCurrentUser()) && <button
                          onClick={() => openAction('CLOTURE', p)}
                          data-testid={`ptw-cloturer-${p.id}`}
                          className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" /> Clôturer le Permis
                        </button>}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
      {filteredPermis.length > visibleCount && (
        <button
          type="button"
          onClick={() => setVisibleCount(c => c + 40)}
          className="w-full py-4 text-[10px] font-black uppercase tracking-widest text-slate-500 hover:text-slate-900 cursor-pointer"
        >
          Afficher plus ({filteredPermis.length - visibleCount} restants)
        </button>
      )}

      {/* Modal Saisie / Édition Permis */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-[2.5rem] p-6 max-w-2xl w-full space-y-5 border border-slate-200 dark:border-slate-800 shadow-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-gray-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <div className="p-2 bg-[#D4AF37]/15 text-[#D4AF37] rounded-xl">
                  <FileCheck className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="text-sm font-black text-slate-900 dark:text-white uppercase tracking-tight">
                    {readOnlyEdit ? 'Consulter le Permis de Travail' : editingPermis ? 'Modifier le Permis de Travail' : 'Émettre un Nouveau Permis de Travail'}
                  </h3>
                  <p className="text-[10px] text-gray-500 dark:text-slate-400 font-bold uppercase">
                    ISO 45001 §8.1 — Planification et maîtrise opérationnelles
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="p-2 hover:bg-gray-100 dark:hover:bg-slate-800 text-gray-400 rounded-xl"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 dark:bg-rose-950/60 border border-rose-200 dark:border-rose-800 text-rose-700 dark:text-rose-300 text-xs font-bold flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 text-rose-600 dark:text-rose-400" />
                  <span>{formError}</span>
                </div>
              )}

              <fieldset disabled={readOnlyEdit || saving} className="space-y-4 border-0 p-0 m-0 min-w-0" data-testid="ptw-form-fields">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Site Minier</label>
                  <select
                    disabled={!!lockedSite}
                    value={lockedSite || formData.site}
                    onChange={(e) => setFormData({ ...formData, site: e.target.value as Site })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  >
                    <option value="" disabled>— Choisir le site —</option>
                    {SITES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Type de Travail à Haut Risque</label>
                  <select
                    value={formData.typePermis}
                    onChange={(e) => {
                      const newType = e.target.value as PermisTravail['typePermis'];
                      const newReqKey = CONDITION_REQUISE_PAR_TYPE[newType];
                      setFormData(prev => {
                        const updated = { ...prev.conditionsVerifiees };
                        if (updated[newReqKey] === 'SANS_OBJET') {
                          updated[newReqKey] = undefined;
                        }
                        return {
                          ...prev,
                          typePermis: newType,
                          conditionsVerifiees: updated,
                        };
                      });
                    }}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-[#D4AF37]/50 rounded-xl p-2.5 font-bold text-slate-900 dark:text-white"
                  >
                    <option value="" disabled>— Choisir le type de travail —</option>
                    <option value="ESPACE_CONFINE">Espace Confiné (Galerie non aérée, Silo, Cuve)</option>
                    <option value="TRAVAIL_CHAUD">Travail à Chaud (Soudure, Meulage, Flamme)</option>
                    <option value="CONSIGNATION_ELECTRIQUE">Consignation Électrique (LOTO)</option>
                    <option value="TRAVAIL_HAUTEUR">Travail en Hauteur (Échafaudage, Nacelle)</option>
                    <option value="EXCAVATION">Excavation & Tranchée Souterraine</option>
                    <option value="TIR_MINAGE">Tir & Minage Souterrain</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Chantier / Localisation Précise</label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Galerie Nord Niveau -240, Silo PPO"
                    value={formData.chantier}
                    onChange={(e) => setFormData({ ...formData, chantier: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Statut du Permis</label>
                  <select
                    value={formData.statut}
                    onChange={(e) => setFormData({ ...formData, statut: e.target.value as any })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  >
                    <option value="EMIS">ÉMIS</option>
                    <option value="EN_COURS">EN COURS</option>
                    <option value="EXPIRE">EXPIRÉ</option>
                    <option value="ANNULE">ANNULÉ</option>
                  </select>
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-500 uppercase">Description des Travaux Prévus</label>
                <textarea
                  rows={2}
                  required
                  placeholder="Décrivez les opérations à exécuter, les outils utilisés et les intervenants..."
                  value={formData.descriptionTravaux}
                  onChange={(e) => setFormData({ ...formData, descriptionTravaux: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-medium"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Demandeur (Chef d'équipe / Chef de poste)</label>
                  <input
                    type="text"
                    required
                    placeholder="Nom du demandeur"
                    value={formData.demandeur}
                    onChange={(e) => setFormData({ ...formData, demandeur: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Autorisé Par (Responsable HSE / Exploitation)</label>
                  <input
                    type="text"
                    required
                    placeholder="Nom du signataire autorisant"
                    value={formData.autorisePar}
                    onChange={(e) => setFormData({ ...formData, autorisePar: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Date d'Émission</label>
                  <input
                    type="date"
                    required
                    value={formData.dateEmission}
                    onChange={(e) => setFormData({ ...formData, dateEmission: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Date d'Expiration</label>
                  <input
                    type="date"
                    required
                    value={formData.dateExpiration}
                    onChange={(e) => setFormData({ ...formData, dateExpiration: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-500 uppercase">Responsable des travaux (optionnel)</label>
                <input
                  type="text"
                  placeholder="Nom du responsable de l'exécution"
                  value={formData.responsable}
                  onChange={(e) => setFormData({ ...formData, responsable: e.target.value })}
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                />
              </div>

              {formData.statut === 'ANNULE' && (
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Motif d'annulation (obligatoire)</label>
                  <input
                    type="text"
                    value={formData.motifAnnulation}
                    onChange={(e) => setFormData({ ...formData, motifAnnulation: e.target.value })}
                    data-testid="ptw-motif-form"
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>
              )}

              {/* Conditions de sécurité préalables — Choix explicite par condition */}
              <div className="p-4 rounded-2xl bg-[#D4AF37]/5 border border-[#D4AF37]/20 space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-[10px] font-black uppercase text-[#D4AF37] flex items-center gap-1.5">
                    <CheckSquare className="w-4 h-4" /> Conditions de Sécurité Préalables (Oui / Non / Sans objet)
                  </label>
                  <span className="text-[10px] font-bold text-gray-500">
                    5 conditions contrôlées
                  </span>
                </div>

                <div className="space-y-2.5">
                  {CONDITIONS_PERMIS.map((cond) => {
                    const isRequired = CONDITION_REQUISE_PAR_TYPE[formData.typePermis] === cond.cle;
                    const currentValue = formData.conditionsVerifiees[cond.cle];

                    return (
                      <div
                        key={cond.cle}
                        className={`p-3 rounded-xl border transition-all ${
                          isRequired
                            ? 'bg-amber-500/5 border-amber-300 dark:border-amber-700/60'
                            : 'bg-white dark:bg-slate-800/60 border-slate-200 dark:border-slate-700'
                        }`}
                      >
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
                          <div className="flex-1 pr-2">
                            <div className="flex items-center gap-2 flex-wrap">
                              <span className="text-xs font-bold text-slate-800 dark:text-slate-200">
                                {cond.libelle}
                              </span>
                              {isRequired && (
                                <span className="px-2 py-0.5 rounded-md text-[9px] font-black uppercase bg-[#D4AF37]/20 text-[#D4AF37] border border-[#D4AF37]/30">
                                  Requis pour ce permis
                                </span>
                              )}
                            </div>
                          </div>

                          {/* Choix explicite : Oui / Non / Sans objet */}
                          <div className="flex items-center gap-1.5 self-end sm:self-center shrink-0">
                            <button
                              type="button"
                              onClick={() => setFormData({
                                ...formData,
                                conditionsVerifiees: { ...formData.conditionsVerifiees, [cond.cle]: 'OUI' }
                              })}
                              className={`px-3 py-1.5 rounded-xl text-[10px] font-black transition-all ${
                                currentValue === 'OUI'
                                  ? 'bg-emerald-600 text-white shadow-sm ring-2 ring-emerald-500/30'
                                  : 'bg-slate-100 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-emerald-50 dark:hover:bg-emerald-950/40'
                              }`}
                            >
                              ✓ Oui
                            </button>
                            <button
                              type="button"
                              onClick={() => setFormData({
                                ...formData,
                                conditionsVerifiees: { ...formData.conditionsVerifiees, [cond.cle]: 'NON' }
                              })}
                              className={`px-3 py-1.5 rounded-xl text-[10px] font-black transition-all ${
                                currentValue === 'NON'
                                  ? 'bg-rose-600 text-white shadow-sm ring-2 ring-rose-500/30'
                                  : 'bg-slate-100 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-rose-50 dark:hover:bg-rose-950/40'
                              }`}
                            >
                              ✕ Non
                            </button>
                            <button
                              type="button"
                              onClick={() => setFormData({
                                ...formData,
                                conditionsVerifiees: { ...formData.conditionsVerifiees, [cond.cle]: 'SANS_OBJET' }
                              })}
                              className={`px-3 py-1.5 rounded-xl text-[10px] font-black transition-all ${
                                currentValue === 'SANS_OBJET'
                                  ? 'bg-slate-600 text-white shadow-sm ring-2 ring-slate-500/30'
                                  : 'bg-slate-100 dark:bg-slate-700/80 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-600'
                              }`}
                            >
                              Sans objet
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Plan de sauvetage obligatoire si espace confiné */}
              {formData.typePermis === 'ESPACE_CONFINE' && (
                <div className="space-y-1 p-3 rounded-2xl bg-indigo-50 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800">
                  <label className="text-[10px] font-black text-indigo-700 dark:text-indigo-300 uppercase">
                    Plan de Sauvetage & Évacuation d'Urgence Lié (Obligatoire pour Espace Confiné)
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Ex: Plan PSU-CON-04, Trépied + Treuil installé en tête de cuve, Équipe de secours informée"
                    value={formData.planSauvetageLie}
                    onChange={(e) => setFormData({ ...formData, planSauvetageLie: e.target.value })}
                    className="w-full bg-white dark:bg-slate-900 border border-indigo-300 dark:border-indigo-700 rounded-xl p-2.5 font-bold"
                  />
                </div>
              )}

              </fieldset>

              {editingPermis && (() => {
                const logs = db.getPermisEditLogs(editingPermis.id);
                if (logs.length === 0) return null;
                return (
                  <div className="p-4 bg-slate-50 dark:bg-slate-800/60 rounded-2xl border border-slate-200 dark:border-slate-700 space-y-2" data-testid="ptw-journal">
                    <span className="font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider text-[11px]">Historique des modifications</span>
                    {logs.map((l) => (
                      <div key={l.id} className="text-[10px] text-slate-500 dark:text-slate-400 border-t border-slate-200 dark:border-slate-700 pt-2">
                        <p className="font-black uppercase tracking-wider text-slate-500">
                          {new Date(l.modifiedAt).toLocaleDateString('fr-FR')} {new Date(l.modifiedAt).toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })} — {l.modifiedBy || 'Auteur non renseigné'}
                        </p>
                        <ul className="mt-1 space-y-0.5">
                          {(l.changes || []).map((c, i) => (
                            <li key={i}><strong>{c.field}</strong> : {String(c.oldVal) || '—'} → {String(c.newVal) || '—'}</li>
                          ))}
                        </ul>
                      </div>
                    ))}
                  </div>
                );
              })()}

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl text-xs font-bold"
                >
                  {readOnlyEdit ? 'Fermer' : 'Annuler'}
                </button>
                {!readOnlyEdit && (
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all cursor-pointer"
                >
                  {editingPermis ? 'Enregistrer les Modifications' : 'Émettre le Permis'}
                </button>
                )}
              </div>
            </form>
          </div>
        </div>
      )}

      {actionModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-[60] flex items-center justify-center p-4" data-testid="ptw-action-modal">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full space-y-4 border border-slate-200 dark:border-slate-800 shadow-2xl">
            <h3 className="text-sm font-black uppercase tracking-tight text-slate-900 dark:text-white">
              {actionModal.type === 'CLOTURE' ? 'Clôturer le permis' : 'Annuler le permis'}
            </h3>
            <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
              {actionModal.type === 'CLOTURE'
                ? `Confirmer la clôture du permis « ${actionModal.permis.chantier} » ? La clôture sera enregistrée à votre nom, à la date du jour, et le permis passera en lecture seule.`
                : `Annuler le permis « ${actionModal.permis.chantier} » ? Le permis passera en lecture seule.`}
            </p>
            {actionModal.type === 'ANNULATION' && (
              <div className="space-y-1">
                <label className="text-[10px] font-black text-gray-500 uppercase">Motif d'annulation (obligatoire)</label>
                <textarea
                  rows={2}
                  value={motifAction}
                  onChange={(e) => setMotifAction(e.target.value)}
                  data-testid="ptw-motif"
                  className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 text-xs font-medium"
                />
              </div>
            )}
            {actionError && <p className="text-xs font-bold text-rose-600" data-testid="ptw-action-error">{actionError}</p>}
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setActionModal(null)}
                data-testid="ptw-action-cancel"
                className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                Retour
              </button>
              <button
                type="button"
                onClick={confirmAction}
                disabled={saving}
                data-testid="ptw-action-ok"
                className="px-4 py-2 rounded-xl text-xs font-black uppercase bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
              >
                {actionModal.type === 'CLOTURE' ? 'Confirmer la clôture' : "Confirmer l'annulation"}
              </button>
            </div>
          </div>
        </div>
      )}

      {deleteTarget && (
        <DemandeSuppressionModal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          collection="permis_travail"
          recordId={deleteTarget.id}
          libelle={`Permis ${deleteTarget.chantier} — ${deleteTarget.dateEmission}`}
          site={deleteTarget.site}
          currentUser={currentUser}
          onDirectDelete={async () => {
            const ok = await db.deletePermisTravail(deleteTarget.id);
            if (ok) loadData();
            return ok;
          }}
          onSuccess={(msg) => {
            setNotice(msg);
            setDeleteTarget(null);
            loadData();
          }}
        />
      )}
    </div>
  );
}
