import React from "react";
import { AlertTriangle, Trash2, X, ShieldAlert, Clock, CheckCircle } from "lucide-react";

export function Pagination({
  items,
  itemsPerPage,
  renderItem,
  noItemsMessage,
}: {
  items: any[];
  itemsPerPage: number;
  renderItem: (item: any, idx: number) => React.ReactNode;
  noItemsMessage?: string;
}) {
  const [currentPage, setCurrentPage] = React.useState(1);
  const totalPages = Math.ceil(items.length / itemsPerPage);

  // Si la liste rétrécit (filtre, suppression), on revient à une page existante
  React.useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) setCurrentPage(totalPages);
  }, [totalPages, currentPage]);

  if (items.length === 0)
    return (
      <div className="text-center py-20 text-[10px] font-black text-gray-300 uppercase tracking-widest">
        {noItemsMessage || "Aucun enregistrement"}
      </div>
    );

  const safePage = Math.min(currentPage, Math.max(totalPages, 1));
  const currentItems = items.slice(
    (safePage - 1) * itemsPerPage,
    safePage * itemsPerPage,
  );

  return (
    <div className="space-y-4">
      <div className="space-y-4">
        {currentItems.map((item, idx) =>
          renderItem(item, (safePage - 1) * itemsPerPage + idx),
        )}
      </div>
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            disabled={safePage === 1}
            onClick={() => setCurrentPage(safePage - 1)}
            className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 disabled:opacity-30 cursor-pointer"
          >
            ←
          </button>
          <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">
            Page {safePage} / {totalPages}
          </span>
          <button
            disabled={safePage === totalPages}
            onClick={() => setCurrentPage(safePage + 1)}
            className="w-10 h-10 rounded-xl bg-white border border-slate-100 flex items-center justify-center text-slate-400 disabled:opacity-30 cursor-pointer"
          >
            →
          </button>
        </div>
      )}
    </div>
  );
}

export interface ConfirmDeleteModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (motif: string) => Promise<void> | void;
  title?: string;
  itemTitle: string;
  collectionLabel?: string;
  isSuperAdmin?: boolean;
  actionType?: "DELETE" | "REJECT";
}

export function ConfirmDeleteModal({
  isOpen,
  onClose,
  onConfirm,
  title,
  itemTitle,
  collectionLabel,
  isSuperAdmin = false,
  actionType = "DELETE",
}: ConfirmDeleteModalProps) {
  const [motif, setMotif] = React.useState("");
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [error, setError] = React.useState("");

  React.useEffect(() => {
    if (isOpen) {
      setMotif("");
      setError("");
      setIsSubmitting(false);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const isReject = actionType === "REJECT";
  const requiresMotif = !isSuperAdmin || isReject;
  const isMotifValid = !requiresMotif || motif.trim().length >= 10;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (requiresMotif && motif.trim().length < 10) {
      setError("Le motif est obligatoire et doit comporter au moins 10 caractères.");
      return;
    }
    setError("");
    setIsSubmitting(true);
    try {
      await onConfirm(motif.trim());
      onClose();
    } catch (err: any) {
      setError(err?.message || "Une erreur est survenue lors de l'opération.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/70 backdrop-blur-sm animate-fade-in">
      <div className="relative w-full max-w-lg bg-white rounded-3xl shadow-2xl border border-slate-100 overflow-hidden">
        {/* Header */}
        <div className={`p-6 border-b flex items-center justify-between ${
          isReject
            ? "bg-amber-50 border-amber-100"
            : isSuperAdmin
            ? "bg-red-50 border-red-100"
            : "bg-amber-50 border-amber-100"
        }`}>
          <div className="flex items-center gap-3">
            <div className={`p-2.5 rounded-2xl ${
              isReject
                ? "bg-amber-100 text-amber-700"
                : isSuperAdmin
                ? "bg-red-100 text-red-600"
                : "bg-amber-100 text-amber-700"
            }`}>
              {isReject ? (
                <ShieldAlert className="w-5 h-5" />
              ) : isSuperAdmin ? (
                <Trash2 className="w-5 h-5" />
              ) : (
                <Clock className="w-5 h-5" />
              )}
            </div>
            <div>
              <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">
                {title || (
                  isReject
                    ? "Refuser la demande de suppression"
                    : isSuperAdmin
                    ? "Confirmation de suppression définitive"
                    : "Demande de suppression (Validation Super Admin)"
                )}
              </h3>
              {collectionLabel && (
                <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider">
                  Module : {collectionLabel}
                </p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            disabled={isSubmitting}
            className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-white rounded-xl transition-all cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-[10px] font-black text-slate-400 uppercase tracking-wider mb-1">
              Élément ciblé
            </p>
            <p className="text-xs font-black text-slate-900 break-words">
              {itemTitle}
            </p>
          </div>

          {/* Role explanations */}
          {isReject ? (
            <p className="text-xs text-amber-800 leading-relaxed font-medium bg-amber-50/70 p-3 rounded-xl border border-amber-100">
              Vous refusez cette demande de suppression. L'élément sera conservé intact dans l'application et le demandeur verra le motif du refus.
            </p>
          ) : isSuperAdmin ? (
            <p className="text-xs text-red-700 leading-relaxed font-medium bg-red-50/70 p-3 rounded-xl border border-red-100">
              En tant que <strong>Super Administrateur</strong>, cette suppression sera exécutée immédiatement et de manière irréversible dans la base de données.
            </p>
          ) : (
            <p className="text-xs text-slate-600 leading-relaxed font-medium bg-slate-50 p-3 rounded-xl border border-slate-100">
              Conformément à la politique de sécurité, seuls les Super Administrateurs peuvent supprimer des données. Votre demande sera transmise pour validation. L'élément restera visible avec le badge <strong>« Suppression en attente »</strong>.
            </p>
          )}

          {/* Motif input */}
          <div className="space-y-1.5">
            <div className="flex items-center justify-between">
              <label className="text-[10px] font-black text-slate-500 uppercase tracking-wider">
                {isReject ? "Motif du refus *" : requiresMotif ? "Motif de la suppression * (min. 10 car.)" : "Motif ou commentaire (optionnel)"}
              </label>
              {requiresMotif && (
                <span className={`text-[10px] font-bold ${
                  motif.trim().length >= 10 ? "text-emerald-600" : "text-slate-400"
                }`}>
                  {motif.trim().length}/10 car.
                </span>
              )}
            </div>
            <textarea
              rows={3}
              required={requiresMotif}
              value={motif}
              onChange={(e) => {
                setMotif(e.target.value);
                if (error) setError("");
              }}
              placeholder={
                isReject
                  ? "Ex: Données requises pour le prochain audit ISO..."
                  : "Ex: Enregistrement créé par erreur lors de la saisie..."
              }
              className="w-full bg-slate-50 border border-slate-200 focus:border-red-500 rounded-2xl p-3 text-xs text-slate-800 placeholder-slate-400 focus:outline-none transition-all resize-none"
            />
            {error && (
              <p className="text-[11px] font-bold text-red-600 flex items-center gap-1.5 pt-1">
                <AlertTriangle className="w-3.5 h-3.5 shrink-0" />
                {error}
              </p>
            )}
          </div>

          {/* Action buttons */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isSubmitting}
              className="px-4 py-2 text-xs font-bold text-slate-500 hover:text-slate-700 hover:bg-slate-100 rounded-xl transition-all cursor-pointer disabled:opacity-50"
            >
              Annuler
            </button>
            <button
              type="submit"
              disabled={isSubmitting || (requiresMotif && !isMotifValid)}
              className={`px-5 py-2.5 rounded-xl text-xs font-black uppercase tracking-wider text-white shadow-md transition-all cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed flex items-center gap-2 ${
                isReject
                  ? "bg-amber-600 hover:bg-amber-700"
                  : isSuperAdmin
                  ? "bg-red-600 hover:bg-red-700"
                  : "bg-slate-900 hover:bg-slate-800"
              }`}
            >
              {isSubmitting ? (
                <span>Traitement...</span>
              ) : isReject ? (
                <span>Confirmer le refus</span>
              ) : isSuperAdmin ? (
                <span>Supprimer définitivement</span>
              ) : (
                <span>Transmettre la demande</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

