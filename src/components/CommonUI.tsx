import React from "react";
import { pageDuFocus } from "../lib/focusPreuve";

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
  // Ouverte depuis la salle d'audit : on commence à la page qui contient la fiche demandée
  const [currentPage, setCurrentPage] = React.useState(() => pageDuFocus(items, itemsPerPage) ?? 1);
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

