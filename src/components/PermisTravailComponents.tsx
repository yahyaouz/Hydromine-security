import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { 
  FileCheck, 
  Plus, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  XCircle, 
  Filter, 
  Search, 
  Calendar, 
  MapPin, 
  User, 
  ShieldAlert, 
  CheckSquare, 
  Square, 
  X, 
  Sparkles, 
  Flame, 
  Zap, 
  ArrowUpCircle, 
  Compass, 
  Bomb,
  Layers,
  ChevronDown
} from 'lucide-react';
import { PermisTravail, Site } from '../types';
import { db } from '../lib/db';

const SITES: Site[] = ['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'];


interface PermisTravailModuleProps {
  teslaMode?: boolean;
}

export function PermisTravailModule({ teslaMode = false }: PermisTravailModuleProps) {
  const [filterSite, setFilterSite] = useState<Site | 'TOUS'>('TOUS');
  const [filterType, setFilterType] = useState<string>('TOUS');
  const [filterStatut, setFilterStatut] = useState<string>('TOUS');
  const [searchQuery, setSearchQuery] = useState('');
  const [permisList, setPermisList] = useState<PermisTravail[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingPermis, setEditingPermis] = useState<PermisTravail | null>(null);

  // Form State
  const [formData, setFormData] = useState<{
    site: Site;
    typePermis: 'ESPACE_CONFINE' | 'TRAVAIL_CHAUD' | 'CONSIGNATION_ELECTRIQUE' | 'TRAVAIL_HAUTEUR' | 'EXCAVATION' | 'TIR_MINAGE';
    chantier: string;
    descriptionTravaux: string;
    demandeur: string;
    autorisePar: string;
    dateEmission: string;
    dateExpiration: string;
    conditionsVerifiees: {
      atmosphereTestee?: boolean;
      isolationEnergieVerifiee?: boolean;
      surveillanceIncendie?: boolean;
      protectionChute?: boolean;
    };
    planSauvetageLie: string;
    statut: 'EMIS' | 'EN_COURS' | 'CLOTURE' | 'ANNULE' | 'EXPIRE';
    responsable: string;
  }>({
    site: 'SMI',
    typePermis: 'ESPACE_CONFINE',
    chantier: '',
    descriptionTravaux: '',
    demandeur: '',
    autorisePar: '',
    dateEmission: new Date().toISOString().slice(0, 10),
    dateExpiration: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
    conditionsVerifiees: {
      atmosphereTestee: false,
      isolationEnergieVerifiee: false,
      surveillanceIncendie: false,
      protectionChute: false,
    },
    planSauvetageLie: '',
    statut: 'EMIS',
    responsable: '',
  });

  const loadData = useCallback(() => {
    const list = db.getPermisTravail(filterSite === 'TOUS' ? undefined : filterSite);
    setPermisList(list);
  }, [filterSite]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  // Check for expired permits that are still active (critical safety hazard)
  const todayStr = new Date().toISOString().slice(0, 10);
  const permisExpiresActifs = useMemo(() => {
    return permisList.filter(p => p.statut === 'EMIS' && p.dateExpiration < todayStr);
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
    setFormData({
      site: filterSite === 'TOUS' ? 'SMI' : filterSite,
      typePermis: 'ESPACE_CONFINE',
      chantier: '',
      descriptionTravaux: '',
      demandeur: '',
      autorisePar: '',
      dateEmission: new Date().toISOString().slice(0, 10),
      dateExpiration: new Date(Date.now() + 86400000).toISOString().slice(0, 10),
      conditionsVerifiees: {
        atmosphereTestee: false,
        isolationEnergieVerifiee: false,
        surveillanceIncendie: false,
        protectionChute: false,
      },
      planSauvetageLie: '',
      statut: 'EMIS',
      responsable: '',
    });
  };

  const handleOpenCreate = () => {
    resetForm();
    setIsModalOpen(true);
  };

  const handleEdit = (p: PermisTravail) => {
    setEditingPermis(p);
    setFormData({
      site: p.site,
      typePermis: p.typePermis,
      chantier: p.chantier || '',
      descriptionTravaux: p.descriptionTravaux || '',
      demandeur: p.demandeur || '',
      autorisePar: p.autorisePar || '',
      dateEmission: p.dateEmission || '',
      dateExpiration: p.dateExpiration || '',
      conditionsVerifiees: {
        atmosphereTestee: p.conditionsVerifiees?.atmosphereTestee || false,
        isolationEnergieVerifiee: p.conditionsVerifiees?.isolationEnergieVerifiee || false,
        surveillanceIncendie: p.conditionsVerifiees?.surveillanceIncendie || false,
        protectionChute: p.conditionsVerifiees?.protectionChute || false,
      },
      planSauvetageLie: p.planSauvetageLie || '',
      statut: p.statut,
      responsable: p.responsable || '',
    });
    setIsModalOpen(true);
  };

  const handleCloturer = async (id: string) => {
    await db.updatePermisTravail(id, { statut: 'CLOTURE' });
    loadData();
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editingPermis) {
      await db.updatePermisTravail(editingPermis.id, {
        site: formData.site,
        typePermis: formData.typePermis,
        chantier: formData.chantier,
        descriptionTravaux: formData.descriptionTravaux,
        demandeur: formData.demandeur,
        autorisePar: formData.autorisePar,
        dateEmission: formData.dateEmission,
        dateExpiration: formData.dateExpiration,
        conditionsVerifiees: formData.conditionsVerifiees,
        planSauvetageLie: formData.typePermis === 'ESPACE_CONFINE' ? formData.planSauvetageLie : undefined,
        statut: formData.statut,
        responsable: formData.responsable,
      });
    } else {
      await db.createPermisTravail({
        site: formData.site,
        typePermis: formData.typePermis,
        chantier: formData.chantier,
        descriptionTravaux: formData.descriptionTravaux,
        demandeur: formData.demandeur,
        autorisePar: formData.autorisePar,
        dateEmission: formData.dateEmission,
        dateExpiration: formData.dateExpiration,
        conditionsVerifiees: formData.conditionsVerifiees,
        planSauvetageLie: formData.typePermis === 'ESPACE_CONFINE' ? formData.planSauvetageLie : undefined,
        statut: formData.statut,
        responsable: formData.responsable,
      });
    }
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
    if (isExpired && statut === 'EMIS') {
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

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className={`p-8 rounded-[2.5rem] border shadow-sm ${
        teslaMode ? 'bg-slate-900/80 border-slate-800 text-white' : 'bg-white border-slate-100 text-slate-900'
      }`}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div className="p-3 bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30 rounded-2xl">
              <FileCheck className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-xl font-black uppercase tracking-tight">
                  Permis de Travail (PTW)
                </h1>
                <span className="text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full bg-[#D4AF37]/15 text-[#D4AF37] border border-[#D4AF37]/30">
                  ISO 45001:8.1
                </span>
              </div>
              <p className={`text-xs font-medium mt-0.5 ${teslaMode ? 'text-slate-400' : 'text-gray-500'}`}>
                Maîtrise opérationnelle des travaux à haut risque minier (Clause 8.1.1 & 8.1.2)
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handleOpenCreate}
              className="px-5 py-3 bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 rounded-2xl text-xs font-black uppercase tracking-wider shadow-md hover:shadow-lg transition-all flex items-center gap-2 cursor-pointer active:scale-95"
            >
              <Plus className="w-4 h-4" />
              Émettre un Permis
            </button>
          </div>
        </div>

        {/* ALERTE CRITIQUE : PERMIS EXPIRÉS ENCORE ACTIFS */}
        {permisExpiresActifs.length > 0 && (
          <div className="mt-6 p-4 rounded-2xl bg-rose-500/10 border-2 border-rose-500/40 flex items-start gap-3.5 animate-pulse">
            <div className="p-2 bg-rose-500 text-white rounded-xl shrink-0 mt-0.5">
              <ShieldAlert className="w-5 h-5" />
            </div>
            <div className="flex-1">
              <h4 className="text-xs font-black uppercase tracking-wider text-rose-500">
                Alerte Majeure : {permisExpiresActifs.length} Permis Expiré(s) Non Clôturé(s) !
              </h4>
              <p className={`text-xs font-medium mt-0.5 ${teslaMode ? 'text-rose-200' : 'text-rose-900'}`}>
                Des travaux à haut risque sont potentiellement en cours au-delà de la date d'autorisation validée. Clôturez ou réémettez immédiatement les permis concernés pour éviter une non-conformité critique en audit ISO 45001.
              </p>
            </div>
          </div>
        )}

        {/* Quick Stats Grid */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6 pt-6 border-t border-slate-100/10">
          <div className={`p-4 rounded-2xl border ${teslaMode ? 'bg-slate-800/40 border-slate-700/60' : 'bg-slate-50 border-slate-100'}`}>
            <span className="text-[10px] font-black uppercase text-gray-400">Total Émis</span>
            <p className="text-2xl font-black font-tech text-[#D4AF37] mt-1">{permisList.length}</p>
          </div>
          <div className={`p-4 rounded-2xl border ${teslaMode ? 'bg-slate-800/40 border-slate-700/60' : 'bg-slate-50 border-slate-100'}`}>
            <span className="text-[10px] font-black uppercase text-gray-400">Actifs / Émis</span>
            <p className="text-2xl font-black font-tech text-blue-500 mt-1">
              {permisList.filter(p => p.statut === 'EMIS' || p.statut === 'EN_COURS').length}
            </p>
          </div>
          <div className={`p-4 rounded-2xl border ${teslaMode ? 'bg-slate-800/40 border-slate-700/60' : 'bg-slate-50 border-slate-100'}`}>
            <span className="text-[10px] font-black uppercase text-gray-400">Clôturés avec Succès</span>
            <p className="text-2xl font-black font-tech text-emerald-500 mt-1">
              {permisList.filter(p => p.statut === 'CLOTURE').length}
            </p>
          </div>
          <div className={`p-4 rounded-2xl border ${permisExpiresActifs.length > 0 ? 'bg-rose-500/10 border-rose-500/40' : (teslaMode ? 'bg-slate-800/40 border-slate-700/60' : 'bg-slate-50 border-slate-100')}`}>
            <span className="text-[10px] font-black uppercase text-gray-400">Expirés Non Clôturés</span>
            <p className={`text-2xl font-black font-tech mt-1 ${permisExpiresActifs.length > 0 ? 'text-rose-500 font-bold' : 'text-gray-400'}`}>
              {permisExpiresActifs.length}
            </p>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className={`p-4 rounded-2xl border flex flex-wrap items-center justify-between gap-3 ${
        teslaMode ? 'bg-slate-900/60 border-slate-800 text-white' : 'bg-white border-slate-100'
      }`}>
        <div className="flex flex-wrap items-center gap-2.5 flex-1">
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border text-xs font-bold bg-slate-50 dark:bg-slate-800 border-slate-200 dark:border-slate-700">
            <Filter className="w-3.5 h-3.5 text-gray-400" />
            <select
              value={filterSite}
              onChange={(e) => setFilterSite(e.target.value as Site | 'TOUS')}
              className="bg-transparent border-none outline-none font-black text-xs uppercase"
            >
              <option value="TOUS">Tous les sites</option>
              {SITES.map(s => <option key={s} value={s}>{s}</option>)}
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
          {filteredPermis.map((p) => {
            const isExpired = p.statut === 'EMIS' && p.dateExpiration < todayStr;
            const typeInfo = getTypeBadge(p.typePermis);
            const TypeIcon = typeInfo.icon;
            const conditions = p.conditionsVerifiees || {};
            const conditionsCount = Object.values(conditions).filter(v => v === true).length;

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

                    <span className={`px-3 py-1 rounded-xl text-[10px] font-black uppercase border ${getStatutBadge(p.statut, isExpired)}`}>
                      {isExpired ? 'EXPIRÉ ACTIF (DANGER)' : p.statut}
                    </span>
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
                        {conditionsCount} condition(s) validée(s)
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {conditions.atmosphereTestee && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">
                          ✓ Atmosphère O2/CO/NO2 testée
                        </span>
                      )}
                      {conditions.isolationEnergieVerifiee && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">
                          ✓ Isolation / Condamnation énergie (LOTO)
                        </span>
                      )}
                      {conditions.surveillanceIncendie && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">
                          ✓ Surveillance Incendie post-travaux
                        </span>
                      )}
                      {conditions.protectionChute && (
                        <span className="px-2 py-0.5 rounded-lg bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-800 text-[10px] font-bold">
                          ✓ Ligne de vie / Harnais antichute
                        </span>
                      )}
                      {conditionsCount === 0 && (
                        <span className="text-[10px] font-bold text-amber-500 italic">
                          ⚠️ Aucune condition préalable documentée
                        </span>
                      )}
                    </div>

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

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <button
                      onClick={() => handleEdit(p)}
                      className="px-3 py-1.5 rounded-xl border text-[10px] font-black uppercase text-gray-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                    >
                      Modifier
                    </button>

                    {p.statut !== 'CLOTURE' && p.statut !== 'ANNULE' && (
                      <button
                        onClick={() => handleCloturer(p.id)}
                        className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-black uppercase tracking-wider flex items-center gap-1.5 shadow-sm transition-all cursor-pointer active:scale-95"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5" /> Clôturer le Permis
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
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
                    {editingPermis ? 'Modifier le Permis de Travail' : 'Émettre un Nouveau Permis de Travail'}
                  </h3>
                  <p className="text-[10px] text-gray-500 dark:text-slate-400 font-bold uppercase">
                    ISO 45001:2018 Clause 8.1 — Maîtrise Opérationnelle des Travaux Critiques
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
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Site Minier</label>
                  <select
                    value={formData.site}
                    onChange={(e) => setFormData({ ...formData, site: e.target.value as Site })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  >
                    {SITES.map(s => <option key={s} value={s}>{s}</option>)}
                  </select>
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Type de Travail à Haut Risque</label>
                  <select
                    value={formData.typePermis}
                    onChange={(e) => setFormData({ ...formData, typePermis: e.target.value as any })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-[#D4AF37]/50 rounded-xl p-2.5 font-bold text-slate-900 dark:text-white"
                  >
                    <option value="ESPACE_CONFINE">Espace Confiné (Galerie non aérée, Silo, Cuve)</option>
                    <option value="TRAVAIL_CHAUD">Travail à Chaud (Soudure, Meulage, Flamme)</option>
                    <option value="CONSIGNATION_ELECTRIQUE">Consignation Électrique (LOTO)</option>
                    <option value="TRAVAIL_HAUTEUR">Travail en Hauteur (&gt;1.80m, Échafaudage)</option>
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
                    <option value="CLOTURE">CLÔTURÉ</option>
                    <option value="ANNULE">ANNULÉ</option>
                    <option value="EXPIRE">EXPIRÉ</option>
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
                  <label className="text-[10px] font-black text-gray-500 uppercase">Date & Heure d'Émission</label>
                  <input
                    type="date"
                    required
                    value={formData.dateEmission}
                    onChange={(e) => setFormData({ ...formData, dateEmission: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-black text-gray-500 uppercase">Date & Heure d'Expiration</label>
                  <input
                    type="date"
                    required
                    value={formData.dateExpiration}
                    onChange={(e) => setFormData({ ...formData, dateExpiration: e.target.value })}
                    className="w-full bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-2.5 font-bold"
                  />
                </div>
              </div>

              {/* Dynamic Checklist based on permit type */}
              <div className="p-4 rounded-2xl bg-[#D4AF37]/5 border border-[#D4AF37]/20 space-y-2.5">
                <label className="text-[10px] font-black uppercase text-[#D4AF37] flex items-center gap-1.5">
                  <CheckSquare className="w-4 h-4" /> Conditions de Sécurité Préalables Vérifiées
                </label>

                {formData.typePermis === 'ESPACE_CONFINE' && (
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      id="checkAtmosphere"
                      checked={formData.conditionsVerifiees.atmosphereTestee || false}
                      onChange={(e) => setFormData({
                        ...formData,
                        conditionsVerifiees: { ...formData.conditionsVerifiees, atmosphereTestee: e.target.checked }
                      })}
                      className="w-4 h-4 text-[#D4AF37] rounded"
                    />
                    <label htmlFor="checkAtmosphere" className="text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                      Test d'atmosphère préalable certifié (O2 entre 19.5%-23.5%, CO &lt; 20ppm, Absence NO2/H2S)
                    </label>
                  </div>
                )}

                {formData.typePermis === 'CONSIGNATION_ELECTRIQUE' && (
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      id="checkLoto"
                      checked={formData.conditionsVerifiees.isolationEnergieVerifiee || false}
                      onChange={(e) => setFormData({
                        ...formData,
                        conditionsVerifiees: { ...formData.conditionsVerifiees, isolationEnergieVerifiee: e.target.checked }
                      })}
                      className="w-4 h-4 text-[#D4AF37] rounded"
                    />
                    <label htmlFor="checkLoto" className="text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                      Consignation & Cadenassage (LOTO) avec Vérification d'Absence de Tension (VAT)
                    </label>
                  </div>
                )}

                {formData.typePermis === 'TRAVAIL_CHAUD' && (
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      id="checkIncendie"
                      checked={formData.conditionsVerifiees.surveillanceIncendie || false}
                      onChange={(e) => setFormData({
                        ...formData,
                        conditionsVerifiees: { ...formData.conditionsVerifiees, surveillanceIncendie: e.target.checked }
                      })}
                      className="w-4 h-4 text-[#D4AF37] rounded"
                    />
                    <label htmlFor="checkIncendie" className="text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                      Bâche anti-étincelles en place, extincteur à proximité et surveillance incendie 2h post-travail
                    </label>
                  </div>
                )}

                {formData.typePermis === 'TRAVAIL_HAUTEUR' && (
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      id="checkChute"
                      checked={formData.conditionsVerifiees.protectionChute || false}
                      onChange={(e) => setFormData({
                        ...formData,
                        conditionsVerifiees: { ...formData.conditionsVerifiees, protectionChute: e.target.checked }
                      })}
                      className="w-4 h-4 text-[#D4AF37] rounded"
                    />
                    <label htmlFor="checkChute" className="text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                      Harnais de sécurité vérifié, longe avec absorbeur et point d'ancrage conforme
                    </label>
                  </div>
                )}

                {(formData.typePermis === 'EXCAVATION' || formData.typePermis === 'TIR_MINAGE') && (
                  <div className="flex items-center gap-2.5">
                    <input
                      type="checkbox"
                      id="checkGenerique"
                      checked={formData.conditionsVerifiees.isolationEnergieVerifiee || false}
                      onChange={(e) => setFormData({
                        ...formData,
                        conditionsVerifiees: { ...formData.conditionsVerifiees, isolationEnergieVerifiee: e.target.checked }
                      })}
                      className="w-4 h-4 text-[#D4AF37] rounded"
                    />
                    <label htmlFor="checkGenerique" className="text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                      Périmètre d'exclusion balisé, purge mécanique vérifiée et sirène d'alerte opérationnelle
                    </label>
                  </div>
                )}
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

              <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-slate-800 rounded-xl text-xs font-bold"
                >
                  Annuler
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 bg-[#D4AF37] hover:bg-[#c49f2e] text-slate-950 rounded-xl text-xs font-black uppercase tracking-wider shadow-md transition-all cursor-pointer"
                >
                  {editingPermis ? 'Enregistrer les Modifications' : 'Émettre le Permis'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
