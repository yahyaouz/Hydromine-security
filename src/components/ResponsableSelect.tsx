import React, { useState } from "react";

interface WorkerLite {
  id: string;
  prenom: string;
  nom: string;
}

const AUTRE = "__AUTRE__";

/**
 * Responsable choisi dans l'effectif du chantier, avec « Autre » pour une personne hors effectif
 * (ex. représentant du donneur d'ordre). La valeur renvoyée est toujours le nom en clair.
 */
export function ResponsableSelect({
  workers,
  value,
  onChange,
  className = "",
  disabled = false,
  id,
}: {
  workers: WorkerLite[];
  value: string;
  onChange: (name: string) => void;
  className?: string;
  disabled?: boolean;
  id?: string;
}) {
  const names = workers.map((w) => `${w.prenom} ${w.nom}`.trim());
  const [autre, setAutre] = useState<boolean>(() => !!value && !names.includes(value));
  const isAutre = autre || (!!value && !names.includes(value));

  return (
    <div className="space-y-2">
      <select
        id={id}
        disabled={disabled}
        className={className}
        value={isAutre ? AUTRE : value}
        onChange={(e) => {
          if (e.target.value === AUTRE) {
            setAutre(true);
            onChange("");
          } else {
            setAutre(false);
            onChange(e.target.value);
          }
        }}
      >
        <option value="">-- Responsable --</option>
        {names.map((n, i) => (
          <option key={workers[i].id} value={n}>
            {n}
          </option>
        ))}
        <option value={AUTRE}>Autre (hors effectif)</option>
      </select>
      {isAutre && (
        <input
          type="text"
          maxLength={80}
          disabled={disabled}
          className={className}
          placeholder="Nom et fonction"
          value={value}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </div>
  );
}
