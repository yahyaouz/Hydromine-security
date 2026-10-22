import React, { useState } from 'react';
import { Trash2, AlertTriangle, ShieldAlert, CheckCircle2, X, Clock } from 'lucide-react';
import { Site, UserProfile, isSuperAdminUser, DemandeSuppression } from '../types';
import { db } from '../lib/db';

export interface DemandeSuppressionModalProps {
  isOpen: boolean;
  onClose: () => void;
  collection: string;
  recordId: string;
  libelle: string;
  site?: Site | 'TOUS';
  currentUser?: UserProfile | null;
  onDirectDelete?: () => Promise<boolean | void>;
  onSuccess: (message: string) => void;
}

const COLLECTION_LABELS: Record<string, string> = {
  fournisseurs: 'Fournisseur / Prestataire',
  registre_risques: 'Risque (Registre ISO 45001)',
  objectifs_cibles: 'Objectif SSE / Cible',
  changements_sme: 'Changement SME / MOC',
  documents_iso: 'Document ISO',
  revues_direction: 'Revue de Direction',
  evenements: "Événement / Accident",
  sensibilisations: 'Sensibilisation / Causerie',
  exercices_urgence: "Exercice d'urgence",
  coordinations_site: 'Coordination Sous-traitant',
  communications_externes: 'Communication externe',
  travailleurs: 'Fiche travailleur',
  anomalies: 'Anomalie / Fiche de sécurité',
  permis_travail: 'Permis de travail (PTW)',
  seuils_env: 'Seuil environnemental',
  stats_heures: 'Statistiques heures',
  dialogues: 'Dialogue de sécurité'
};

export const DemandeSuppressionModal: React.FC<DemandeSuppressionModalProps> = ({
  isOpen,
  onClose,
  collection,
  recordId,
  libelle,
  site = 'SMI',
  currentUser,
  onDirectDelete,
  onSuccess
}) => {
  const [motif, setMotif] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen) return null;

  const isSuper = isSuperAdminUser(currentUser);
  const collectionLabel = COLLECTION_LABELS[collection] || collection;

  const handleDirectDelete = async () => {
    try {
      setLoading(true);
      setError(null);
      let success = true;
      if (onDirectDelete) {
        const res = await onDirectDelete();
        if (res === false) {
          success = false;
        }
      } else {
        // Fallback default deletion route in db
        const res = await (db as any).validerDemandeSuppressionDirecte?.(collection, recordId);
        if (res === false) success = false;
      }
      if (!success) {
        throw new Error("Suppression impossible : connexion requise ou droits insuffisants. Rien n'a été supprimé.");
      }
      onSuccess(`"${libelle}" a été supprimé définitivement.`);
      onClose();
    } catch (e: any) {
      setError(e?.message || 'Erreur lors de la suppression.');
    } finally {
      setLoading(false);
    }
  };

  const handleRequestDelete = async () => {
    const trimmedMotif = motif.trim();
    if (trimmedMotif.length < 10) {
      setError('Le motif doit comporter au moins 10 caractères.');
      return;
    }

    try {
      setLoading(true);
      setError(null);
      await db.createDemandeSuppression({
        collection,
        recordId,
        libelle,
        site: (site || 'SMI') as Site | 'TOUS',
        motif: trimmedMotif,
        demandeParNom: currentUser?.name || 'Collaborateur HSE',
        demandeParUid: currentUser?.id || 'uid',
        dateDemande: new Date().toISOString(),
        statut: 'EN_ATTENTE'
      });
      onSuccess(`Demande de suppression pour "${libelle}" transmise au Super Administrateur.`);
      onClose();
    } catch (e: any) {
      setError(e?.message || "Erreur lors de l'enregistrement de la demande.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[250] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-lg w-full shadow-2xl border border-slate-100 overflow-hidden flex flex-col max-h-[90vh]">
        {/* En-tête */}
        <div className={`p-6 border-b flex items-center justify-between ${isSuper ? 'bg-rose-50/60 border-rose-100' : 'bg-amber-50/60 border-amber-100'}`}>
          <div className="flex items-center gap-3">
            <div className={`w-10 h-10 rounded-2xl flex items-center justify-center ${isSuper ? 'bg-rose-600 text-white' : 'bg-amber-500 text-white'}`}>
              {isSuper ? <Trash2 className="w-5 h-5" /> : <AlertTriangle className="w-5 h-5" />}
            </div>
            <div>
              <h3 className="text-base font-black text-slate-900 uppercase tracking-tight">
                {isSuper ? 'Suppression Définitive' : 'Demande de Suppression'}
              </h3>
              <p className="text-xs text-slate-500 font-medium">
                {isSuper ? 'Action Super Administrateur' : 'Validation requise par le Super Administrateur'}
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Corps */}
        <div className="p-6 space-y-4 overflow-y-auto">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Fiche élément */}
          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-4 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-400 uppercase tracking-wider">
              <span>{collectionLabel}</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-700">{site}</span>
            </div>
            <div className="text-sm font-black text-slate-900 leading-tight">
              {libelle}
            </div>
          </div>

          {isSuper ? (
            <div className="space-y-3">
              <div className="p-4 bg-rose-50/40 border border-rose-200/60 rounded-2xl text-xs text-rose-900 flex items-start gap-3">
                <ShieldAlert className="w-5 h-5 text-rose-600 shrink-0 mt-0.5" />
                <div className="space-y-1">
                  <p className="font-bold">Attention : Cette suppression est immédiate et irréversible.</p>
                  <p className="text-rose-700 text-[11px] leading-relaxed">
                    L'enregistrement sera supprimé de la base de données locale et de Firestore. Toutes les actions ou données associées pourraient être affectées.
                  </p>
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-3">
              <div className="p-3 bg-amber-50 border border-amber-200/70 rounded-2xl text-xs text-amber-900 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-600 shrink-0 mt-0.5" />
                <p className="text-[11px] leading-relaxed">
                  Conformément à la politique d'intégrité HSE d'Hydromines, vous ne pouvez pas supprimer directement un enregistrement. Votre demande sera examinée par le Super Administrateur.
                </p>
              </div>

              <div>
                <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5">
                  Motif de la suppression <span className="text-rose-500">*</span>
                </label>
                <textarea
                  value={motif}
                  onChange={(e) => setMotif(e.target.value)}
                  placeholder="Expliquez la raison de la demande (minimum 10 caractères, ex: doublon d'enregistrement, information obsolète, fin de contrat)..."
                  rows={3}
                  className="w-full text-xs p-3 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition resize-none text-slate-800"
                />
                <div className="flex justify-between items-center mt-1 text-[10px]">
                  <span className={motif.trim().length < 10 ? 'text-amber-600 font-bold' : 'text-emerald-600 font-bold flex items-center gap-1'}>
                    {motif.trim().length < 10 ? `${motif.trim().length}/10 caractères requis` : <><CheckCircle2 className="w-3 h-3" /> Motif valide</>}
                  </span>
                  <span className="text-slate-400">Demandeur : {currentUser?.name || 'Vous'}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Pied de page */}
        <div className="p-6 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-3">
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="px-4 py-2.5 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
          >
            Annuler
          </button>

          {isSuper ? (
            <button
              type="button"
              onClick={handleDirectDelete}
              disabled={loading}
              className="px-5 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-black uppercase tracking-wider transition shadow-sm hover:shadow flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
              <span>Supprimer définitivement</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={handleRequestDelete}
              disabled={loading || motif.trim().length < 10}
              className="px-5 py-2.5 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black uppercase tracking-wider transition shadow-sm hover:shadow flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <AlertTriangle className="w-4 h-4" />
              )}
              <span>Envoyer la demande</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export interface RefusDemandeModalProps {
  isOpen: boolean;
  onClose: () => void;
  demande: DemandeSuppression | null;
  onConfirm: (motifRefus: string) => Promise<void>;
}

export const RefusDemandeModal: React.FC<RefusDemandeModalProps> = ({
  isOpen,
  onClose,
  demande,
  onConfirm
}) => {
  const [motifRefus, setMotifRefus] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !demande) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = motifRefus.trim();
    if (trimmed.length < 10) {
      setError('Le motif du refus doit comporter au moins 10 caractères.');
      return;
    }
    try {
      setLoading(true);
      setError(null);
      await onConfirm(trimmed);
      setMotifRefus('');
      onClose();
    } catch (err: any) {
      setError(err?.message || 'Erreur lors du refus de la demande.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[260] flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn">
      <div className="bg-white rounded-3xl max-w-md w-full shadow-2xl border border-slate-100 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="p-5 bg-amber-50/80 border-b border-amber-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500 text-white flex items-center justify-center shadow-sm">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">
                Refuser la suppression
              </h3>
              <p className="text-[11px] text-slate-500 font-medium">
                Conserver l'élément dans la base de données
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={loading}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-5 space-y-4">
          {error && (
            <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-rose-700 text-xs flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <div className="bg-slate-50 border border-slate-100 rounded-2xl p-3.5 space-y-1">
            <div className="flex items-center justify-between text-[10px] font-bold text-slate-400 uppercase tracking-wider">
              <span>{demande.collection}</span>
              <span className="px-2 py-0.5 rounded-md bg-slate-200 text-slate-700">{demande.site}</span>
            </div>
            <div className="text-xs font-black text-slate-900 truncate">
              {demande.libelle}
            </div>
            <div className="text-[10px] text-slate-500">
              <span className="font-semibold text-slate-700">Motif initial : </span>
              {demande.motif}
            </div>
          </div>

          <div>
            <label className="block text-xs font-black text-slate-700 uppercase tracking-wider mb-1.5">
              Motif du refus <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={motifRefus}
              onChange={(e) => setMotifRefus(e.target.value)}
              placeholder="Justifiez la décision de refus et de maintien de la fiche (minimum 10 caractères, ex: élément requis pour l'audit, données d'historique obligatoires)..."
              rows={3}
              required
              className="w-full text-xs p-3 rounded-2xl border border-slate-200 focus:border-amber-500 focus:ring-2 focus:ring-amber-200 outline-none transition resize-none text-slate-800"
            />
            <div className="flex justify-between items-center mt-1 text-[10px]">
              <span className={motifRefus.trim().length < 10 ? 'text-amber-600 font-bold' : 'text-emerald-600 font-bold flex items-center gap-1'}>
                {motifRefus.trim().length < 10 ? `${motifRefus.trim().length}/10 caractères requis` : <><CheckCircle2 className="w-3 h-3" /> Motif valide</>}
              </span>
              <span className="text-slate-400">Champ obligatoire</span>
            </div>
          </div>

          <div className="pt-2 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={loading}
              className="px-4 py-2 rounded-xl border border-slate-200 text-xs font-bold text-slate-600 hover:bg-slate-100 transition cursor-pointer"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={loading || motifRefus.trim().length < 10}
              className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-black uppercase tracking-wider transition shadow-sm hover:shadow flex items-center gap-2 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              {loading ? (
                <div className="w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : null}
              <span>Confirmer le refus</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export const DemandeRefuseeBanner: React.FC<{
  collection: string;
  recordId: string;
}> = ({ collection, recordId }) => {
  const demandes = db.getDemandesSuppression();
  const refused = demandes.find(d => d.collection === collection && d.recordId === recordId && d.statut === 'REFUSEE');
  if (!refused || !refused.motifRefus) return null;

  return (
    <div className="mt-1.5 p-2 bg-amber-50 border border-amber-200/90 rounded-xl text-[10px] text-amber-900 flex items-start gap-1.5 font-sans">
      <AlertTriangle className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
      <div>
        <span className="font-bold">Suppression refusée ({refused.decideParNom || 'Super Admin'}) : </span>
        <span>{refused.motifRefus}</span>
      </div>
    </div>
  );
};

export const DemandeEnAttenteBanner: React.FC<{
  collection: string;
  recordId: string;
}> = ({ collection, recordId }) => {
  const demandes = db.getDemandesSuppression();
  const pending = demandes.find(d => d.collection === collection && d.recordId === recordId && d.statut === 'EN_ATTENTE');
  if (!pending) return null;

  return (
    <div className="mt-1.5 p-2 bg-blue-50 border border-blue-200/80 rounded-xl text-[10px] text-blue-900 flex items-start gap-1.5 font-sans">
      <Clock className="w-3.5 h-3.5 text-blue-600 shrink-0 mt-0.5" />
      <div>
        <span className="font-bold">Demande de suppression en attente ({pending.demandeParNom}) : </span>
        <span>{pending.motif}</span>
      </div>
    </div>
  );
};
