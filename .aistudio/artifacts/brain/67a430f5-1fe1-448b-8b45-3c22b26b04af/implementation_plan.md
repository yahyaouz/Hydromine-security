# Rapport d'Exécution & Clôture — Prompt 14M

Toutes les interventions du **Prompt 14M** ont été réalisées avec succès, avec une conformité arithmétique et logique validée par tests d'exécution.

---

## 1. Détail des Actions Réalisées

| Partie | Fichier(s) | Constat & Action Réalisée | Statut |
| :--- | :--- | :--- | :--- |
| **Partie 1** | `src/lib/db.ts` (`getEnvMonitoringEvaluation`) | - La fonction ne se fie plus au drapeau persistant `record.conforme`.<br>- Si aucun seuil applicable validé n'existe : `{ depassements: [], evaluable: false }`, indépendamment de `record.conforme`.<br>- Si au moins un dépassement : `{ conforme: false, depassements, evaluable: true }`.<br>- Sinon : `{ conforme: true, depassements: [], evaluable: true }`. | **Vérifié par tests** |
| **Partie 2** | `src/components/DashboardComponents.tsx`, `src/lib/pdf.ts` | - Retrait du champ `conforme` de `envFormData` (type et valeur initiale).<br>- Bandeau « Dernier relevé » : évaluation directe par `db.getEnvMonitoringEvaluation(latestRecord)` avec les trois états visuels (non évaluable ambre, conforme vert, écart rouge).<br>- Annexe PDF : colonne CONFORMITÉ évaluée en direct via `db.getEnvMonitoringEvaluation(m)` (`NON ÉVALUÉ`, `CONFORME ✓`, `ÉCART / CAPA`). | **Appliqué** |
| **Partie 3** | `src/lib/db.ts` (clause `14001-9.1.2`) | - Prise en compte dans le dénominateur des obligations non déterminées (`loisNonDeterminees` et `exigencesNonDeterminees`), comptabilisées à 0.<br>- La composante n'est sans objet que si toutes les lois ENV du périmètre sont déterminées « NON » sous 12 mois et aucune exigence n'est à traiter.<br>- Formulations de `detailsParts` et `preuves` enrichies avec le détail des obligations non déterminées. | **Vérifié par tests** (résultats 6.4, 15, 75%, 67% confirmés) |
| **Partie 4** | `src/lib/db.ts` (clause `14001-10.1`) | - Fenêtre glissante stricte de 12 mois via `inWindow101` appliquée sur les anomalies, événements (`INCIDENT_ENV` uniquement) et audits.<br>- Composante audits (poids 35%) désormais toujours applicable (moyenne plafonnée à 1 si présente, 0 sinon).<br>- Adaptation des libellés et des preuves mentionnant la fenêtre de 12 mois. | **Vérifié par tests** (résultats 0, 13.7, 7.5 confirmés) |
| **Partie 5** | `src/lib/db.ts`, `src/constants/seuilsEnv.ts` | - `calculateDocumentScore` : sécurisation de `(d.clauseId || '').startsWith(normePrefix)`.<br>- Clause 9.1.2 : protection null-safe `(d.titre || '')` et `(d.description || '')`.<br>- Constante `PERIODE_REFERENCE_NC_ENV_MOIS = 12` introduite dans `seuilsEnv.ts` et utilisée dans la clause `14001-10.2`. | **Appliqué** |
| **Partie 6** | `src/constants/isoMapping.ts` | - Mise à jour des `calcDescription` des clauses `14001-6.1.4`, `14001-9.1.2` et `14001-10.1`. | **Appliqué** |

---

## 2. Résultats des Tests de Validation (Mois d'évaluation : 2026-10)

- **Partie 1 (Relevés)** :
  - (1a) Relevé avec `conforme: true` sans aucun seuil validé -> `evaluable: false`, `conforme: undefined`.
  - (1b) Seuil poussières 3 validé, valeur 5, drapeau `true` -> `conforme: false`, `evaluable: true`.
  - (1c) Seuil 10 validé, valeur 5, drapeau `false` périmé -> `conforme: true`, `evaluable: true`.
  - (1d) Formulaire avec seuil 3 validé, valeur 2 -> `conforme: true`, `evaluable: true` ; sans aucun seuil -> `evaluable: false`.
- **Partie 3 (Clause 9.1.2)** :
  - (2a) KOUDIA aucune loi déterminée -> **6.4 / 15** (clause 6.1.3 = **0 / 15**).
  - (2b) 4 lois « NON » déterminées sous 12 mois -> **15 / 15** (obligations non applicables, poids reporté sur registre documentaire 100%).
  - (2c) 4 lois « NON » déterminées il y a 16 mois -> **6.4 / 15** (non déterminées).
  - (2d) 4 lois « À déterminer » -> **6.4 / 15**.
  - (2e) 1 loi CONFORME + 3 lois « NON » + 1 exigence NON_CONFORME sous plan d'action -> composante obligations = **75 %**.
  - (2f) 1 loi CONFORME + 3 lois « NON » + 1 exigence CONFORME + 1 exigence « À déterminer » -> composante obligations = **67 %**.
- **Partie 4 (Clause 10.1)** :
  - (3a) KOUDIA `2026-10` -> **0 / 15**.
  - (3b) SMI `2026-10` -> **13.7 / 15** (audit de juin 2026 dans la fenêtre, relevés non évaluables).
  - (3c) SMI `2024-01` -> **0 / 15** (audit pas encore réalisé).
  - (3d) SMI `2027-07` -> **0 / 15** (audit de juin 2026 hors fenêtre).
  - (3e) Anomalie future mars 2027 n'impacte pas juin 2026 (score reste à **13.7**).
  - (3f) KOUDIA 1 anomalie résolue en sept 2026, 0 audit, 0 relevé -> **7.5 / 15** (CAPA 100 % et audits 0 %, à poids égal 35%/35%).
- **Totaux globaux indicatifs (avec données d'amorçage)** :
  - ISO 14001 SMI (`2026-10`) : **64.8 / 340**.
  - ISO 14001 KOUDIA (`2026-10`) : **18.5 / 340**.
- **Totaux normatifs & Compilation** :
  - `npx tsc --noEmit` : **0 erreur**.
  - `compile_applet` : **Build réussi**.
  - ISO 14001 = **27 clauses / 340 points**.
  - ISO 45001 = **28 clauses / 365 points**.
  - ISO 9001 = **37 clauses / 490 points**.
  - Zéro dialogue bloquant `window.confirm`, `window.alert` ou `window.prompt`.
