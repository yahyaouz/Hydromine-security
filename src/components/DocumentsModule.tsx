import React, { useState, useEffect, useCallback } from "react";
import {
  FileText, Plus, CheckCircle, AlertTriangle, Clock, X, Edit, Trash2, FolderOpen,
  Paperclip, Award
} from "lucide-react";
import { Site, DocumentIso, DocCategorie, DocStatut } from "../types";
import { db } from "../lib/db";
import { storage } from "../lib/firebase";
import { ref, uploadBytesResumable, getDownloadURL } from "firebase/storage";
import { ISO_CLAUSES_MAP } from "../constants/isoMapping";
import {
  getDocumentsManquants, DocumentTemplate, calculerDateRevision,
  getDocumentExigenceLabel, isClauseExigee
} from "../constants/documentsObligatoires";
import { DemandeSuppressionModal } from "./DemandeSuppressionModal";
import bannerExcellence from "../assets/images/Banner excellence.jpg";
import { getTodayLocalDateString } from "../lib/dateUtils";
import { seesAllSites, canWriteData, lockedSiteOf } from "../lib/permissions";
import { getContenuRequis, titreModeleAmbigu } from "../constants/contenuDocuments";

interface DocumentFormModalProps {
  editingDoc: DocumentIso | null;
  template: DocumentTemplate | null;
  onClose: () => void;
  onSaved: () => void;
}

export function DocumentFormModal({ editingDoc, template, onClose, onSaved }: DocumentFormModalProps) {
  const isEditing = editingDoc !== null;
  const today = getTodayLocalDateString();

  const defaultCategory: DocCategorie = editingDoc?.categorie ?? template?.categorie ?? 'PROCEDURE';
  const defaultNormeLabel = editingDoc?.normeLabel ?? template?.normeLabel ?? '';
  const defaultClauseId = editingDoc?.clauseId ?? template?.clauseId ?? '';
  // « TOUS LES SITES » (un seul document commun aux 5 chantiers) : réservé au Superadmin et à la Direction.
  // Un rôle limité à un chantier ne peut créer que pour son propre site.
  const formUser = db.getCurrentUser();
  const peutDocCommun = seesAllSites(formUser);
  const siteImpose = lockedSiteOf(formUser);
  const siteInitial: Site | 'TOUS' | '' = editingDoc?.site ?? template?.site ?? 'TOUS';
  const defaultSite = (peutDocCommun || editingDoc ? siteInitial : (siteInitial === 'TOUS' || siteInitial !== siteImpose ? siteImpose : siteInitial)) as Site | 'TOUS';
  const defaultVersion = editingDoc?.version ?? template?.version ?? 'v1.0';
  const defaultStatut: DocStatut = editingDoc?.statut ?? 'EN_VIGUEUR';
  const defaultDateRev = editingDoc?.dateProchRevision ?? (template?.delaiRevisionMois ? calculerDateRevision(today, template.delaiRevisionMois) : '');
  const defaultResp = editingDoc?.responsable ?? template?.responsable ?? '';
  const defaultDesc = editingDoc?.description ?? template?.description ?? '';
  const defaultOblig = editingDoc?.obligatoire ?? template?.obligatoire ?? false;
  const defaultExige = editingDoc?.exigeParNorme ?? template?.exigeParNorme ?? isClauseExigee(defaultClauseId);

  const [formData, setFormData] = useState({
    titre: editingDoc?.titre ?? template?.titre ?? '',
    categorie: defaultCategory,
    normeLabel: defaultNormeLabel,
    clauseId: defaultClauseId,
    site: defaultSite,
    version: defaultVersion,
    statut: defaultStatut,
    dateProchRevision: defaultDateRev,
    responsable: defaultResp,
    approuvePar: editingDoc?.approuvePar ?? '',
    dateApprobation: editingDoc?.dateApprobation ?? '',
    contenuCoche: editingDoc?.contenuCoche ?? ([] as string[]),
    diffusion: editingDoc?.diffusion ?? '',
    conservation: editingDoc?.conservation ?? '',
    origineExterne: editingDoc?.origineExterne ?? false,
    sourceExterne: editingDoc?.sourceExterne ?? '',
    description: defaultDesc,
    obligatoire: defaultOblig,
    exigeParNorme: defaultExige,
  });

  // Liste de contrôle du contenu exigé par la norme pour ce modèle de document
  const contenuRequis = getContenuRequis(formData.clauseId, formData.titre);
  const nbContenuCoche = contenuRequis.filter(i => formData.contenuCoche.includes(i.id)).length;

  const [fichierFile, setFichierFile] = useState<File | null>(null);
  const [fichierUrl, setFichierUrl] = useState<string | null>(editingDoc?.fichierUrl ?? null);
  const [fichierNom, setFichierNom] = useState<string | null>(editingDoc?.fichierNom ?? null);
  const [formError, setFormError] = useState<string | null>(null);
  const [formLoading, setFormLoading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);

  // ISO Clause Options derived from ISO_CLAUSES_MAP
  const clauseOptions = ISO_CLAUSES_MAP.map(c => {
    const normeClean = c.norme === 'ISO_45001' ? 'ISO 45001' : c.norme === 'ISO_14001' ? 'ISO 14001:2026' : 'ISO 9001:2026';
    return {
      id: c.id,
      label: `Clause ${c.clause} : ${c.titre}`,
      normeLabel: `${normeClean} — Clause ${c.clause}`,
    };
  });

  const clauseOptionsByNorme = {
    ISO_45001: clauseOptions.filter(o => o.id.startsWith('45001-')),
    ISO_14001: clauseOptions.filter(o => o.id.startsWith('14001-')),
    ISO_9001: clauseOptions.filter(o => o.id.startsWith('9001-')),
  };

  const uploadFichier = (file: File, docId: string): Promise<{ url: string; nom: string }> => {
    const extension = file.name.split('.').pop();
    const storageRef = ref(storage, `documents_iso/${docId}/${Date.now()}.${extension}`);
    const uploadTask = uploadBytesResumable(storageRef, file);

    return new Promise((resolve, reject) => {
      uploadTask.on(
        'state_changed',
        (snapshot) => {
          const progress = (snapshot.bytesTransferred / snapshot.totalBytes) * 100;
          setUploadProgress(Math.round(progress));
        },
        (error) => reject(error),
        async () => {
          const url = await getDownloadURL(uploadTask.snapshot.ref);
          setUploadProgress(null);
          resolve({ url, nom: file.name });
        }
      );
    });
  };

  const handleSubmit = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setFormError(null);

    // Validation
    if (!formData.titre.trim()) {
      setFormError('Le titre du document est obligatoire.');
      return;
    }
    if (!formData.clauseId) {
      setFormError('Veuillez sélectionner une clause ISO.');
      return;
    }
    if (!formData.responsable.trim()) {
      setFormError('Le nom du responsable est obligatoire.');
      return;
    }
    if (!formData.dateProchRevision) {
      setFormError('La date de prochaine révision est obligatoire.');
      return;
    }
    if (formData.statut === 'EN_VIGUEUR') {
      if (formData.diffusion.trim().length < 5) {
        setFormError("Indiquez où et à qui le document est diffusé (5 caractères minimum, ISO §7.5.3).");
        return;
      }
      if (formData.conservation.trim().length < 5) {
        setFormError("Indiquez la durée de conservation et le mode d'élimination (5 caractères minimum, ISO §7.5.3).");
        return;
      }
    }
    if (formData.origineExterne && formData.sourceExterne.trim().length < 3) {
      setFormError("Pour un document d'origine externe, indiquez sa source (donneur d'ordre, administration…).");
      return;
    }
    const approbateur = formData.approuvePar.trim();
    if (approbateur || formData.dateApprobation) {
      if (!approbateur || !formData.dateApprobation) {
        setFormError("L'approbation exige le nom de l'approbateur ET la date d'approbation.");
        return;
      }
      if (formData.dateApprobation > today) {
        setFormError("La date d'approbation ne peut pas être dans le futur.");
        return;
      }
    }

    if (fichierFile) {
      if (fichierFile.size > 10 * 1024 * 1024) {
        setFormError('Le fichier ne doit pas dépasser 10MB.');
        return;
      }
      const ext = fichierFile.name.split('.').pop()?.toLowerCase();
      if (!ext || !['pdf', 'doc', 'docx'].includes(ext)) {
        setFormError('Seuls les fichiers PDF et Word (.pdf, .doc, .docx) sont autorisés.');
        return;
      }
    }

    setFormLoading(true);
    try {
      const id = editingDoc?.id ?? crypto.randomUUID();
      let uploadedUrl = fichierUrl;
      let uploadedNom = fichierNom;

      if (fichierFile) {
        const result = await uploadFichier(fichierFile, id);
        uploadedUrl = result.url;
        uploadedNom = result.nom;
      }

      const docPayload = {
        ...formData,
        approuvePar: formData.approuvePar.trim(),
        contenuCoche: formData.contenuCoche.filter(id => contenuRequis.some(i => i.id === id)),
        diffusion: formData.diffusion.trim(),
        conservation: formData.conservation.trim(),
        origineExterne: formData.origineExterne,
        sourceExterne: formData.origineExterne ? formData.sourceExterne.trim() : '',
        exigeParNorme: formData.exigeParNorme !== undefined ? formData.exigeParNorme : isClauseExigee(formData.clauseId),
        fichierUrl: uploadedUrl,
        fichierNom: uploadedNom,
        dateCreation: editingDoc?.dateCreation ?? today,
        dateDerniereRevision: today,
      };

      if (isEditing) {
        await db.updateDocumentIso(editingDoc.id, docPayload);
      } else {
        await db.addDocumentIso({ ...docPayload, id } as any);
      }

      onSaved();
      onClose();
    } catch (err) {
      console.error('Erreur sauvegarde document ISO:', err);
      setFormError('Erreur lors de la sauvegarde du document. Veuillez réessayer.');
    } finally {
      setFormLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[9999] bg-slate-950/60 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-[2rem] max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-slate-200 shadow-2xl relative text-slate-900 my-auto flex flex-col">
        {/* Top gradient accent line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-[#D4AF37] to-[#B8960C] shrink-0" />

        {/* Modal Header */}
        <div className="p-6 border-b border-slate-100 flex items-center justify-between gap-4 shrink-0">
          <div>
            <div className="flex items-center gap-2">
              <span className="px-2.5 py-0.5 rounded-full bg-[#D4AF37]/20 text-[#B8960C] border border-[#D4AF37]/40 text-[10px] font-black uppercase tracking-wider">
                {isEditing ? 'Édition ISO' : template ? 'Depuis Modèle ISO' : 'Création ISO'}
              </span>
            </div>
            <h3 className="text-xl font-black uppercase tracking-tight text-slate-900 mt-1 flex items-center gap-2">
              <FolderOpen className="w-5 h-5 text-[#D4AF37]" />
              {isEditing
                ? 'Modifier le Document ISO'
                : template
                ? 'Créer un Document depuis Modèle'
                : 'Nouveau Document ISO'}
            </h3>
          </div>
          <button
            onClick={onClose}
            disabled={formLoading}
            className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900 hover:bg-slate-200 transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body / Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-5 overflow-y-auto flex-1">
          {formError && (
            <div className="p-4 rounded-2xl bg-red-50 border border-red-200 text-red-700 text-xs font-semibold flex items-center gap-3">
              <AlertTriangle className="w-5 h-5 text-red-500 shrink-0" />
              <span>{formError}</span>
            </div>
          )}

          {/* 1. Titre */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Titre du document <span className="text-amber-500">*</span>
            </label>
            <input
              type="text"
              maxLength={150}
              value={formData.titre}
              onChange={(e) => setFormData({ ...formData, titre: e.target.value })}
              placeholder="ex: Procédure de purge et soutènement"
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all"
            />
          </div>

          {/* 2 & 3. Catégorie & Site */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {/* Catégorie */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Catégorie <span className="text-amber-500">*</span>
              </label>
              <select
                value={formData.categorie}
                onChange={(e) => setFormData({ ...formData, categorie: e.target.value as DocCategorie })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all cursor-pointer"
              >
                <option value="POLITIQUE">POLITIQUE</option>
                <option value="PROCEDURE">PROCÉDURE</option>
                <option value="PLAN_URGENCE">PLAN D'URGENCE</option>
                <option value="DIR">DIR (Identification Risques)</option>
                <option value="REGISTRE">REGISTRE</option>
                <option value="PLAN_PREVENTION">PLAN DE PRÉVENTION</option>
                <option value="FICHE_POSTE">FICHE DE POSTE</option>
                <option value="AUTRE">AUTRE</option>
              </select>
            </div>

            {/* Site */}
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Site concerné <span className="text-amber-500">*</span>
              </label>
              <select
                value={formData.site}
                onChange={(e) => setFormData({ ...formData, site: e.target.value as Site | 'TOUS' })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all cursor-pointer"
              >
                {(peutDocCommun || formData.site === 'TOUS') && <option value="TOUS">TOUS LES SITES</option>}
                {(['SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'] as Site[])
                  .filter((st) => peutDocCommun || st === siteImpose || st === formData.site)
                  .map((st) => <option key={st} value={st}>{st}</option>)}
              </select>
            </div>
          </div>

          {/* Clause ISO Select */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Clause ISO associée <span className="text-amber-500">*</span>
            </label>
            <select
              value={formData.clauseId}
              onChange={(e) => {
                const val = e.target.value;
                const opt = clauseOptions.find(o => o.id === val);
                setFormData({
                  ...formData,
                  clauseId: val,
                  normeLabel: opt ? opt.normeLabel : formData.normeLabel,
                  exigeParNorme: isClauseExigee(val)
                });
              }}
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all cursor-pointer"
            >
              <option value="">-- Sélectionner une clause ISO --</option>
              <optgroup label="ISO 45001 — Santé & Sécurité au Travail">
                {clauseOptionsByNorme.ISO_45001.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </optgroup>
              <optgroup label="ISO 14001 — Environnement">
                {clauseOptionsByNorme.ISO_14001.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </optgroup>
              <optgroup label="ISO 9001 — Management de la Qualité">
                {clauseOptionsByNorme.ISO_9001.map(opt => (
                  <option key={opt.id} value={opt.id}>{opt.label}</option>
                ))}
              </optgroup>
            </select>
          </div>

          {/* 4 & 5. Version & Responsable */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Version <span className="text-amber-500">*</span>
              </label>
              <input
                type="text"
                value={formData.version}
                onChange={(e) => setFormData({ ...formData, version: e.target.value })}
                placeholder="v1.0"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all"
              />
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Responsable du document <span className="text-amber-500">*</span>
              </label>
              <input
                type="text"
                value={formData.responsable}
                onChange={(e) => setFormData({ ...formData, responsable: e.target.value })}
                placeholder="ex: Responsable HSE"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Approbation (ISO §7.5.2 c) */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4" data-testid="doc-approbation-bloc">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Approuvé par (§7.5.2 c)
              </label>
              <input
                type="text"
                data-testid="doc-approuve-par"
                value={formData.approuvePar}
                onChange={(e) => setFormData({ ...formData, approuvePar: e.target.value })}
                placeholder="Nom de la personne qui a approuvé le document"
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all"
              />
            </div>
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Date d'approbation
              </label>
              <input
                type="date"
                data-testid="doc-date-approbation"
                value={formData.dateApprobation}
                onChange={(e) => setFormData({ ...formData, dateApprobation: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all"
              />
            </div>
          </div>

          {/* Maîtrise des informations documentées (ISO §7.5.3) */}
          <div className="space-y-3 p-4 rounded-2xl border border-slate-200 bg-slate-50/50" data-testid="doc-maitrise-bloc">
            <p className="text-xs font-bold text-slate-700 uppercase tracking-wider">Diffusion et conservation (§7.5.3)</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 block">Diffusé où et à qui {formData.statut === 'EN_VIGUEUR' ? '*' : ''}</label>
                <input
                  type="text"
                  data-testid="doc-diffusion"
                  value={formData.diffusion}
                  onChange={(e) => setFormData({ ...formData, diffusion: e.target.value })}
                  placeholder="Ex. : bureau du site, chefs de poste, plateforme"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[11px] font-bold text-slate-600 block">Conservation et élimination {formData.statut === 'EN_VIGUEUR' ? '*' : ''}</label>
                <input
                  type="text"
                  data-testid="doc-conservation"
                  value={formData.conservation}
                  onChange={(e) => setFormData({ ...formData, conservation: e.target.value })}
                  placeholder="Ex. : 3 ans après remplacement, puis archivage"
                  className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37]"
                />
              </div>
            </div>
            <label className="flex items-center gap-2 text-[11px] font-bold text-slate-600 cursor-pointer">
              <input
                type="checkbox"
                data-testid="doc-origine-externe"
                checked={formData.origineExterne}
                onChange={(e) => setFormData({ ...formData, origineExterne: e.target.checked })}
              />
              Document d'origine externe (donneur d'ordre, administration, fournisseur)
            </label>
            {formData.origineExterne && (
              <input
                type="text"
                data-testid="doc-source-externe"
                value={formData.sourceExterne}
                onChange={(e) => setFormData({ ...formData, sourceExterne: e.target.value })}
                placeholder="Source du document"
                className="w-full px-4 py-3 rounded-xl bg-white border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37]"
              />
            )}
          </div>

          {titreModeleAmbigu(formData.clauseId, formData.titre) && (
            <p data-testid="doc-titre-ambigu" className="text-[11px] font-bold text-amber-700 bg-amber-50 border border-amber-200 rounded-xl p-3">
              Cette clause a plusieurs documents obligatoires : reprenez le titre exact du modèle pour que la plateforme sache lequel ce document remplit.
            </p>
          )}

          {/* Liste de contrôle du contenu exigé par la norme */}
          {contenuRequis.length > 0 && (
            <div className="space-y-2 p-4 rounded-2xl border border-amber-200 bg-amber-50/40" data-testid="doc-contenu-bloc">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-amber-900 uppercase tracking-wider">Contenu exigé par la norme</p>
                <span data-testid="doc-contenu-compte" className="text-[10px] font-black text-amber-800 bg-amber-100 px-2 py-0.5 rounded-full">
                  {nbContenuCoche} / {contenuRequis.length} vérifié(s)
                </span>
              </div>
              <p className="text-[10px] text-amber-800">Cochez seulement ce que le document traite réellement. Le score de la clause compte la part des points cochés.</p>
              {contenuRequis.map(item => {
                const coche = formData.contenuCoche.includes(item.id);
                return (
                  <label key={item.id} className="flex items-start gap-2.5 p-2.5 rounded-xl bg-white border border-amber-100 cursor-pointer">
                    <input
                      type="checkbox"
                      data-testid={`doc-contenu-${item.id}`}
                      className="mt-0.5"
                      checked={coche}
                      onChange={() => setFormData({
                        ...formData,
                        contenuCoche: coche ? formData.contenuCoche.filter(x => x !== item.id) : [...formData.contenuCoche, item.id]
                      })}
                    />
                    <span className="text-[11px] text-slate-800 leading-snug">
                      <span className="font-semibold">{item.label}</span> <span className="text-slate-400 font-mono">{item.ref}</span>
                      {item.aide && <span className="block text-[10px] text-slate-500 mt-0.5">{item.aide}</span>}
                    </span>
                  </label>
                );
              })}
            </div>
          )}

          {/* 6 & 7. Statut & Date révision */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Statut du document <span className="text-amber-500">*</span>
              </label>
              <select
                value={formData.statut}
                onChange={(e) => setFormData({ ...formData, statut: e.target.value as DocStatut })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all cursor-pointer"
              >
                <option value="EN_VIGUEUR">EN VIGUEUR</option>
                <option value="EN_REVISION">EN RÉVISION</option>
                <option value="OBSOLETE">OBSOLÈTE</option>
                <option value="MANQUANT">MANQUANT</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
                Prochaine révision <span className="text-amber-500">*</span>
              </label>
              <input
                type="date"
                value={formData.dateProchRevision}
                onChange={(e) => setFormData({ ...formData, dateProchRevision: e.target.value })}
                className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all"
              />
              <button
                type="button"
                onClick={() => setFormData({ ...formData, dateProchRevision: calculerDateRevision(today, 12) })}
                className="text-[10px] font-bold text-slate-500 hover:text-slate-800 underline cursor-pointer"
              >
                Suggérer : revue annuelle (+12 mois, choix de l'organisme, ISO 45001 §7.5.3)
              </button>
            </div>
          </div>

          {/* Description */}
          <div className="space-y-1.5">
            <label className="text-xs font-bold text-slate-700 uppercase tracking-wider block">
              Description / Périmètre
            </label>
            <textarea
              rows={3}
              maxLength={500}
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Description synthétique des exigences du document..."
              className="w-full px-4 py-3 rounded-xl bg-slate-50 border border-slate-200 text-slate-900 placeholder-slate-400 text-sm focus:outline-none focus:border-[#D4AF37] focus:bg-white transition-all resize-none"
            />
          </div>

          {/* Document obligatoire checkbox */}
          <div className="flex items-center gap-3 p-3 rounded-xl bg-slate-50 border border-slate-200">
            <input
              type="checkbox"
              id="obligatoireCheck"
              checked={formData.obligatoire}
              onChange={(e) => setFormData({ ...formData, obligatoire: e.target.checked })}
              className="w-4 h-4 rounded text-[#D4AF37] focus:ring-[#D4AF37] bg-white border-slate-300 cursor-pointer"
            />
            <label htmlFor="obligatoireCheck" className="text-xs font-bold text-slate-700 cursor-pointer">
              {(formData.clauseId?.startsWith('45001') || formData.clauseId?.startsWith('14001'))
                ? `${getDocumentExigenceLabel(formData)} (comptabilisé dans la maîtrise documentaire ISO)`
                : "Ce document est obligatoire pour la certification ISO / conformité réglementaire"}
            </label>
          </div>

          {/* File Upload Section */}
          <div className="space-y-2 p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <label className="text-xs font-bold text-[#B8960C] uppercase tracking-wider flex items-center gap-2">
              <Paperclip className="w-4 h-4" />
              Fichier attaché (PDF ou Word - Max 10 MB)
            </label>

            {fichierUrl && !fichierFile && (
              <div className="flex items-center justify-between p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs text-blue-900">
                <div className="flex items-center gap-2 truncate">
                  <FileText className="w-4 h-4 text-blue-600 shrink-0" />
                  <span className="truncate font-semibold">{fichierNom || 'Document joint'}</span>
                </div>
                <button
                  type="button"
                  onClick={() => window.open(fichierUrl, '_blank')}
                  className="px-3 py-1 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold text-[11px] shrink-0"
                >
                  Consulter
                </button>
              </div>
            )}

            <div className="relative">
              <input
                type="file"
                accept=".pdf,.doc,.docx"
                onChange={(e) => {
                  const file = e.target.files?.[0] || null;
                  setFichierFile(file);
                }}
                className="w-full text-xs text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-[#D4AF37]/20 file:text-[#B8960C] hover:file:bg-[#D4AF37]/30 file:cursor-pointer cursor-pointer"
              />
            </div>

            {fichierFile && (
              <div className="text-xs text-emerald-600 font-semibold flex items-center gap-2">
                <CheckCircle className="w-4 h-4" />
                Fichier sélectionné : {fichierFile.name} ({(fichierFile.size / (1024 * 1024)).toFixed(2)} MB)
              </div>
            )}

            {uploadProgress !== null && (
              <div className="space-y-1">
                <div className="flex justify-between text-xs text-amber-700 font-bold">
                  <span>Envoi du fichier vers le cloud Storage...</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full bg-slate-200 h-2 rounded-full overflow-hidden border border-amber-500/30">
                  <div
                    className="bg-gradient-to-r from-[#B8960C] to-[#D4AF37] h-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={formLoading}
              className="px-5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition-all cursor-pointer"
            >
              Annuler
            </button>

            <button
              type="submit"
              disabled={formLoading}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all shadow-lg flex items-center gap-2 cursor-pointer disabled:opacity-50"
            >
              {formLoading ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin" />
                  <span>Enregistrement...</span>
                </>
              ) : (
                <>
                  <CheckCircle className="w-4 h-4" />
                  <span>{isEditing ? 'Enregistrer les modifications' : 'Créer le document'}</span>
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function DocumentsModule() {
  const [activeView, setActiveView] = useState<'dashboard' | 'manquants'>('dashboard');
  const [filterSite, setFilterSite] = useState<Site | 'TOUS'>('TOUS');
  const [filterNorme, setFilterNorme] = useState<'TOUS' | 'ISO_45001' | 'ISO_14001' | 'ISO_9001'>('TOUS');
  const [filterStatut, setFilterStatut] = useState<DocStatut | 'TOUS' | 'A_REVISER'>('TOUS');
  const [documents, setDocuments] = useState<DocumentIso[]>([]);
  const [stats, setStats] = useState<ReturnType<typeof db.getDocumentsIsoStats> | null>(null);
  const [loading, setLoading] = useState(true);

  // States for form modal
  const [showForm, setShowForm] = useState(false);
  const [editingDoc, setEditingDoc] = useState<DocumentIso | null>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<DocumentTemplate | null>(null);

  const currentUser = db.getCurrentUser();
  const isUserAdmin = seesAllSites(currentUser);

  const loadData = useCallback(() => {
    setLoading(true);
    const siteParam = filterSite === 'TOUS' ? undefined : filterSite;
    const docs = db.getDocumentsIso(siteParam);
    setDocuments(docs);
    setStats(db.getDocumentsIsoStats(siteParam));
    setLoading(false);
  }, [filterSite]);

  useEffect(() => {
    loadData();
    db.onChange(() => {
      loadData();
    });
  }, [loadData]);

  const [deleteTarget, setDeleteTarget] = useState<DocumentIso | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  const handleDeleteDoc = (docToDelete: DocumentIso) => {
    setDeleteTarget(docToDelete);
  };

  // Compute missing templates
  const docsExistantsMap = db.getDocumentsIso().map(d => ({
    clauseId: d.clauseId,
    site: d.site,
    statut: d.statut
  }));
  const manquantsTemplates = getDocumentsManquants(docsExistantsMap, filterSite === 'TOUS' ? 'TOUS' : filterSite);

  // Today ISO date string
  const today = getTodayLocalDateString();

  const getJoursRestants = (dateStr: string) => {
    if (!dateStr) return null;
    const t = new Date(today).getTime();
    const d = new Date(dateStr).getTime();
    if (isNaN(d)) return null;
    return Math.ceil((d - t) / (1000 * 3600 * 24));
  };

  // Filtered documents list
  const filteredDocuments = documents.filter(doc => {
    if (filterNorme !== 'TOUS') {
      if (filterNorme === 'ISO_45001' && !doc.normeLabel.includes('45001')) return false;
      if (filterNorme === 'ISO_14001' && !doc.normeLabel.includes('14001')) return false;
      if (filterNorme === 'ISO_9001' && !doc.normeLabel.includes('9001')) return false;
    }
    if (filterStatut !== 'TOUS') {
      if (filterStatut === 'A_REVISER') {
        const isOverdue = doc.statut === 'EN_VIGUEUR' && doc.dateProchRevision && doc.dateProchRevision < today;
        if (!isOverdue) return false;
      } else {
        if (doc.statut !== filterStatut) return false;
      }
    }
    return true;
  });

  // Sort filtered documents: MANQUANT first, then OBSOLETE, then EN_REVISION, then EN_VIGUEUR
  const statutRank: Record<string, number> = {
    'MANQUANT': 1,
    'OBSOLETE': 2,
    'EN_REVISION': 3,
    'EN_VIGUEUR': 4,
  };

  const sortedDocuments = [...filteredDocuments].sort((a, b) => {
    const rankA = statutRank[a.statut] || 99;
    const rankB = statutRank[b.statut] || 99;
    if (rankA !== rankB) return rankA - rankB;

    const dateA = a.dateProchRevision || '9999-12-31';
    const dateB = b.dateProchRevision || '9999-12-31';
    return dateA.localeCompare(dateB);
  });

  const renderStatutBadge = (doc: DocumentIso) => {
    const jours = getJoursRestants(doc.dateProchRevision);
    const isOverdue = doc.statut === 'EN_VIGUEUR' && jours !== null && jours < 0;

    if (isOverdue) {
      return (
        <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
          À RÉVISER
        </span>
      );
    }

    switch (doc.statut) {
      case 'EN_VIGUEUR':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800 border border-emerald-200">
            EN VIGUEUR
          </span>
        );
      case 'OBSOLETE':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-red-100 text-red-800 border border-red-200">
            OBSOLÈTE
          </span>
        );
      case 'EN_REVISION':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-200">
            EN RÉVISION
          </span>
        );
      case 'MANQUANT':
        return (
          <span className="px-2.5 py-1 rounded-full text-xs font-bold bg-slate-100 text-slate-600 border border-slate-300 border-dashed">
            MANQUANT
          </span>
        );
      default:
        return null;
    }
  };

  return (
    <div className="space-y-6 pb-12">
      {/* Top Header Banner */}
      <div
        className="p-8 rounded-[2.5rem] border border-amber-500/40 shadow-xl relative overflow-hidden text-slate-900"
        style={{
          backgroundImage: `url(${bannerExcellence})`,
          backgroundSize: "cover",
          backgroundPosition: "center",
        }}
      >
        <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full bg-slate-900/60 text-amber-200 border border-[#D4AF37]/50 text-[10px] font-black uppercase tracking-widest backdrop-blur-sm">
                Module ISO Standard
              </span>
              <span className="px-3 py-1 rounded-full bg-white/90 text-slate-900 border border-[#D4AF37]/40 text-[10px] font-black uppercase tracking-widest backdrop-blur-md shadow-sm">
                {filterSite === 'TOUS' ? 'Tous les sites' : filterSite}
              </span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-black uppercase tracking-wider text-white flex items-center gap-3.5 [text-shadow:_0_2px_8px_rgba(0,0,0,0.85)]">
              <div className="p-2.5 rounded-2xl bg-black/30 border border-[#D4AF37]/60 text-[#D4AF37] shadow-sm backdrop-blur-md inline-flex">
                <FolderOpen className="w-7 h-7" />
              </div>
              <span>GESTION DOCUMENTAIRE ISO</span>
            </h1>
            <p className="text-xs sm:text-sm font-bold text-amber-100/90 [text-shadow:_0_1px_4px_rgba(0,0,0,0.8)]">
              Gouvernance documentaire, fiches & procédures d'Excellence HSE
            </p>
          </div>

          {canWriteData(db.getCurrentUser()) && <button
            onClick={() => {
              setEditingDoc(null);
              setSelectedTemplate(null);
              setShowForm(true);
            }}
            className="px-6 py-3.5 rounded-2xl bg-gradient-to-r from-[#B8960C] via-[#D4AF37] to-amber-500 text-slate-950 font-black text-xs uppercase tracking-wider hover:brightness-110 transition-all shadow-lg flex items-center justify-center gap-2 cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            ＋ Nouveau document
          </button>}
        </div>
      </div>

      {/* Form Modal */}
      {showForm && (
        <DocumentFormModal
          editingDoc={editingDoc}
          template={selectedTemplate}
          onClose={() => {
            setShowForm(false);
            setEditingDoc(null);
            setSelectedTemplate(null);
          }}
          onSaved={() => {
            loadData();
          }}
        />
      )}

      {/* Internal navigation (Tableau de bord / Documents manquants) */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3 p-1.5 bg-white border border-slate-200 rounded-2xl shadow-sm">
          <button
            onClick={() => setActiveView('dashboard')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
              activeView === 'dashboard'
                ? 'bg-[#D4AF37] text-slate-950 shadow-md font-extrabold'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <FileText className="w-4 h-4" />
            Tableau de bord
          </button>

          <button
            onClick={() => setActiveView('manquants')}
            className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
              activeView === 'manquants'
                ? 'bg-[#D4AF37] text-slate-950 shadow-md font-extrabold'
                : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
            }`}
          >
            <AlertTriangle className="w-4 h-4" />
            Documents manquants ({manquantsTemplates.length})
          </button>
        </div>

        {/* Site Selector */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 max-w-full custom-scrollbar">
          {(['TOUS', 'SMI', 'OUMEJRANE', 'KOUDIA', 'OUANSIMI', 'BOU-AZZER'] as const).map(s => (
            <button
              key={s}
              onClick={() => setFilterSite(s)}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all whitespace-nowrap cursor-pointer ${
                filterSite === s
                  ? 'bg-[#D4AF37] text-slate-950 shadow-md'
                  : 'bg-white border border-slate-200 text-slate-700 hover:border-amber-500/40 shadow-sm'
              }`}
            >
              {s === 'TOUS' ? 'TOUS LES SITES' : s}
            </button>
          ))}
        </div>
      </div>

      {/* Content View 1 vs View 2 */}
      {activeView === 'dashboard' && (
        <div className="space-y-6">
          {/* SECTION A — 4 CARTE STATS */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {/* Card 1: EN VIGUEUR */}
            <div className="p-5 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-950 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-800">Conformes</span>
                <div className="p-2 rounded-xl bg-emerald-100 text-emerald-700 border border-emerald-300">
                  <CheckCircle className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-black text-emerald-950">{stats?.enVigueur ?? 0}</div>
                <p className="text-xs text-emerald-700/90 mt-1 font-medium">Documents conformes</p>
              </div>
            </div>

            {/* Card 2: À RÉVISER */}
            <div className={`p-5 rounded-3xl bg-amber-50 border border-amber-200 text-amber-950 flex flex-col justify-between shadow-sm ${(stats?.aReviser ?? 0) > 0 ? 'animate-pulse' : ''}`}>
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-amber-800">À Réviser</span>
                <div className="p-2 rounded-xl bg-amber-100 text-amber-700 border border-amber-300">
                  <Clock className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-black text-amber-950">{stats?.aReviser ?? 0}</div>
                <p className="text-xs text-amber-700/90 mt-1 font-medium">Révision dépassée</p>
              </div>
            </div>

            {/* Card 3: MANQUANTS */}
            <div className="p-5 rounded-3xl bg-red-50 border border-red-200 text-red-950 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-red-800">Manquants</span>
                <div className="p-2 rounded-xl bg-red-100 text-red-700 border border-red-300">
                  <AlertTriangle className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4">
                <div className="text-3xl font-black text-red-950">{stats?.manquants ?? 0}</div>
                <p className="text-xs text-red-700/90 mt-1 font-medium">Documents manquants</p>
              </div>
            </div>

            {/* Card 4: COMPLÉTUDE */}
            <div className="p-5 rounded-3xl bg-white border border-slate-200 text-slate-900 flex flex-col justify-between shadow-sm">
              <div className="flex items-center justify-between">
                <span className="text-[11px] font-bold uppercase tracking-wider text-[#B8960C]">Complétude ISO</span>
                <div className="p-2 rounded-xl bg-[#D4AF37]/20 text-[#B8960C] border border-[#D4AF37]/30">
                  <Award className="w-5 h-5" />
                </div>
              </div>
              <div className="mt-4 space-y-2">
                <div className="text-3xl font-black text-slate-900">{(stats?.tauxCompletude ?? 100)}%</div>
                <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden border border-slate-200">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${
                      (stats?.tauxCompletude ?? 100) < 60
                        ? 'bg-red-500'
                        : (stats?.tauxCompletude ?? 100) < 85
                        ? 'bg-amber-500'
                        : 'bg-emerald-500'
                    }`}
                    style={{ width: `${stats?.tauxCompletude ?? 100}%` }}
                  />
                </div>
                <p className="text-xs text-slate-500 font-medium">Taux de complétude ISO</p>
              </div>
            </div>
          </div>

          {/* SECTION B — FILTRES + LISTE */}
          <div className="space-y-4">
            {/* Filter bar */}
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-4 rounded-2xl bg-white border border-slate-200 shadow-sm">
              {/* Norme filter */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 custom-scrollbar">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider mr-1">Norme:</span>
                {[
                  { id: 'TOUS', label: 'Toutes' },
                  { id: 'ISO_45001', label: 'ISO 45001' },
                  { id: 'ISO_14001', label: 'ISO 14001' },
                  { id: 'ISO_9001', label: 'ISO 9001' },
                ].map(n => (
                  <button
                    key={n.id}
                    onClick={() => setFilterNorme(n.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      filterNorme === n.id
                        ? 'bg-[#D4AF37]/20 text-[#B8960C] border border-[#D4AF37]/50 font-bold'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    {n.label}
                  </button>
                ))}
              </div>

              {/* Statut filter */}
              <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 custom-scrollbar">
                <span className="text-xs text-slate-500 font-bold uppercase tracking-wider mr-1">Statut:</span>
                {[
                  { id: 'TOUS', label: 'Tous' },
                  { id: 'EN_VIGUEUR', label: 'En vigueur' },
                  { id: 'A_REVISER', label: 'À réviser' },
                  { id: 'EN_REVISION', label: 'En révision' },
                  { id: 'OBSOLETE', label: 'Obsolète' },
                  { id: 'MANQUANT', label: 'Manquant' },
                ].map(s => (
                  <button
                    key={s.id}
                    onClick={() => setFilterStatut(s.id as any)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all whitespace-nowrap cursor-pointer ${
                      filterStatut === s.id
                        ? 'bg-[#D4AF37]/20 text-[#B8960C] border border-[#D4AF37]/50 font-bold'
                        : 'bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                    }`}
                  >
                    {s.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Document Cards List */}
            {loading ? (
              <div className="p-12 text-center rounded-3xl bg-white border border-slate-200 text-slate-500 shadow-sm animate-pulse">
                Chargement des documents...
              </div>
            ) : sortedDocuments.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-white border border-slate-200 text-slate-500 space-y-2 shadow-sm">
                <FileText className="w-12 h-12 mx-auto text-slate-400 mb-2" />
                <p className="font-bold text-base text-slate-800">Aucun document trouvé avec ces critères</p>
                <p className="text-xs text-slate-500">Essayez de modifier les filtres de site, de norme ou de statut.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sortedDocuments.map(doc => {
                  const jours = getJoursRestants(doc.dateProchRevision);
                  return (
                    <div
                      key={doc.id}
                      data-focus-id={doc.id}
                      className="p-6 rounded-3xl bg-white border border-slate-200 hover:border-amber-500/50 transition-all flex flex-col justify-between space-y-4 shadow-sm hover:shadow-md group relative overflow-hidden"
                    >
                      <div className="space-y-3">
                        {/* Badges row */}
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="px-2.5 py-1 rounded-lg text-[10px] font-black tracking-wider uppercase bg-[#D4AF37]/15 text-[#B8960C] border border-[#D4AF37]/30">
                            {doc.normeLabel}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider uppercase bg-slate-100 text-slate-700 border border-slate-200">
                            {doc.categorie}
                          </span>
                          <span className="px-2.5 py-1 rounded-lg text-[10px] font-bold tracking-wider uppercase bg-blue-50 text-blue-700 border border-blue-200">
                            {doc.site === 'TOUS' ? 'TOUS LES SITES' : doc.site}
                          </span>
                          {(doc.clauseId?.startsWith('45001') || doc.clauseId?.startsWith('14001')) && (
                            <span className={`px-2.5 py-1 rounded-lg text-[10px] font-black tracking-wider uppercase border ${
                              (doc.exigeParNorme ?? isClauseExigee(doc.clauseId))
                                ? 'bg-amber-100/90 text-amber-950 border-amber-300'
                                : 'bg-slate-100 text-slate-700 border-slate-200'
                            }`}>
                              {getDocumentExigenceLabel(doc)}
                            </span>
                          )}
                        </div>

                        {/* Document Title */}
                        <h3 className="text-base font-black text-slate-900 group-hover:text-[#B8960C] transition-colors leading-snug">
                          {doc.titre}
                        </h3>

                        {/* Short description */}
                        <p className="text-xs text-slate-600 line-clamp-2 leading-relaxed">
                          {doc.description}
                        </p>
                      </div>

                      <div className="space-y-3 pt-3 border-t border-slate-100 text-xs">
                        {/* Version & Responsable */}
                        <div className="flex items-center justify-between text-slate-600">
                          <span>Version : <strong className="text-slate-900">{doc.version}</strong></span>
                          <span>Responsable : <strong className="text-slate-900">{doc.responsable}</strong></span>
                        </div>

                        {/* Statut & Date/Days remaining */}
                        <div className="flex items-center justify-between">
                          <div>{renderStatutBadge(doc)}</div>
                          <div className="text-right">
                            {doc.dateProchRevision && (
                              <div className="text-[11px]">
                                <span className="text-slate-500">Révision : </span>
                                <span className="text-slate-800 font-mono font-semibold">{doc.dateProchRevision}</span>
                              </div>
                            )}
                            {jours !== null && (
                              <div className="text-[11px] font-bold mt-0.5">
                                {jours < 0 ? (
                                  <span className="text-red-600">⚠ {Math.abs(jours)} jours de retard</span>
                                ) : jours <= 30 ? (
                                  <span className="text-amber-600">{jours} jours restants</span>
                                ) : (
                                  <span className="text-slate-500">{jours} jours restants</span>
                                )}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                          {doc.fichierUrl && (
                            <button
                              onClick={() => window.open(doc.fichierUrl!, '_blank')}
                              className="px-3 py-1.5 rounded-xl bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <Paperclip className="w-3.5 h-3.5" />
                              Voir le fichier
                            </button>
                          )}
                          {canWriteData(db.getCurrentUser()) && (doc.site !== 'TOUS' || isUserAdmin) && <button
                            onClick={() => {
                              setEditingDoc(doc);
                              setSelectedTemplate(null);
                              setShowForm(true);
                            }}
                            className="px-3 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 border border-slate-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Edit className="w-3.5 h-3.5" />
                            Modifier
                          </button>}
                          {isUserAdmin && (
                            (canWriteData(db.getCurrentUser()) && <button
                              onClick={() => handleDeleteDoc(doc)}
                              className="px-3 py-1.5 rounded-xl bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                              Supprimer
                            </button>)
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Content View 2: DOCUMENTS MANQUANTS */}
      {activeView === 'manquants' && (
        <div className="space-y-6">
          <div className="p-6 rounded-3xl bg-red-50 border border-red-200 text-slate-900 flex flex-col sm:flex-row sm:items-center justify-between gap-4 shadow-sm">
            <div>
              <h2 className="text-lg font-black uppercase text-red-700 tracking-tight flex items-center gap-2">
                <AlertTriangle className="w-5 h-5" />
                DOCUMENTS MANQUANTS · Action requise
              </h2>
              <p className="text-xs text-slate-600 mt-1">
                Documents obligatoires selon la matrice d'exigence des normes ISO et réglementaires pour le site {filterSite === 'TOUS' ? 'Tous les sites' : filterSite}.
              </p>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-red-100 text-red-800 border border-red-200 font-bold text-xs shrink-0">
              {manquantsTemplates.length} document(s) à créer
            </span>
          </div>

          {manquantsTemplates.length === 0 ? (
            <div className="p-8 rounded-3xl bg-emerald-50 border border-emerald-200 text-emerald-900 flex items-center gap-4 shadow-sm">
              <CheckCircle className="w-8 h-8 text-emerald-600 shrink-0" />
              <div>
                <h4 className="font-bold text-base text-emerald-950">✓ Tous les documents obligatoires sont présents</h4>
                <p className="text-xs text-emerald-800 mt-1">
                  Tous les documents réglementaires et clauses ISO sont dûment répertoriés pour le filtre site sélectionné ({filterSite === 'TOUS' ? 'Tous les sites' : filterSite}).
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {[
                { key: 'ISO 45001:2018', match: '45001' },
                { key: 'ISO 14001:2026', match: '14001' },
                { key: 'ISO 9001:2026', match: '9001' },
              ].map(normeItem => {
                const templates = manquantsTemplates.filter(t => t.normeLabel.includes(normeItem.match));
                if (templates.length === 0) return null;

                return (
                  <div key={normeItem.key} className="space-y-3">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <h3 className="text-sm font-black text-[#B8960C] uppercase tracking-wider flex items-center gap-2">
                        <Award className="w-4 h-4" />
                        {normeItem.key}
                      </h3>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-100 text-red-700 border border-red-200">
                        {templates.length} document(s) manquant(s)
                      </span>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {templates.map((tmpl, idx) => (
                        <div
                          key={idx}
                          className="p-6 rounded-3xl bg-white border border-red-200 flex flex-col justify-between space-y-4 shadow-sm"
                        >
                          <div className="space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-xs font-bold text-red-600 uppercase tracking-wider flex items-center gap-1.5">
                                <AlertTriangle className="w-4 h-4" />
                                Document manquant
                              </span>
                              <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                                Site : {tmpl.site}
                              </span>
                            </div>

                            <h4 className="text-base font-black text-slate-900">{tmpl.titre}</h4>

                            <p className="text-xs text-slate-600 leading-relaxed">{tmpl.description}</p>

                            <div className="flex flex-wrap gap-2 text-[11px] text-slate-700">
                              <span className="px-2 py-1 bg-slate-100 rounded border border-slate-200">
                                Clause : <strong>{tmpl.normeLabel}</strong>
                              </span>
                              {(tmpl.clauseId?.startsWith('45001') || tmpl.clauseId?.startsWith('14001')) && (
                                <span className={`px-2 py-1 rounded border font-semibold ${
                                  (tmpl.exigeParNorme ?? isClauseExigee(tmpl.clauseId))
                                    ? 'bg-amber-50 text-amber-950 border-amber-300'
                                    : 'bg-slate-50 text-slate-700 border-slate-200'
                                }`}>
                                  {getDocumentExigenceLabel(tmpl)}
                                </span>
                              )}
                              <span className="px-2 py-1 bg-slate-100 rounded border border-slate-200">
                                Délai révision : <strong>tous les {tmpl.delaiRevisionMois} mois</strong>
                              </span>
                            </div>
                          </div>

                          <div className="pt-3 border-t border-slate-100 flex justify-end">
                            {canWriteData(db.getCurrentUser()) && <button
                              onClick={() => {
                                setEditingDoc(null);
                                setSelectedTemplate(tmpl);
                                setShowForm(true);
                              }}
                              className="px-4 py-2 rounded-xl bg-[#D4AF37] hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 transition-all shadow-md cursor-pointer"
                            >
                              <Plus className="w-4 h-4" />
                              ＋ Créer ce document
                            </button>}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* MODAL DE SUPPRESSION SÉCURISÉE */}
      {deleteTarget && (
        <DemandeSuppressionModal
          isOpen={!!deleteTarget}
          onClose={() => setDeleteTarget(null)}
          collection="documents_iso"
          recordId={deleteTarget.id}
          libelle={deleteTarget.titre}
          site={deleteTarget.site}
          currentUser={currentUser}
          onDirectDelete={async () => {
            const ok = await db.deleteDocumentIso(deleteTarget.id);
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
