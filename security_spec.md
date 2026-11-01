# Security Specification for HydroMines HSE

## Data Invariants
- Only authenticated users can read/write data.
- Users can only read data associated with their site (unless they are ADMIN_HSE).
- Incidents/Anomalies must have a valid Site ID.
- Users cannot change their own role to ADMIN_HSE.
- Statistics for a locked month cannot be modified.

## The "Dirty Dozen" Payloads (Deny cases)
1. **Identity Theft**: User A tries to create an anomaly with User B's UID as owner (if we had an owner field).
2. **Privilege Escalation**: User registers or updates their profile with `role: "ADMIN_HSE"`.
3. **Ghost Field Injection**: Adding `isSystemAdmin: true` to an anomaly record.
4. **Site Bypassing**: User assigned to 'SMI' site tries to read anomalies from 'BOU-AZZER'.
5. **State Skipping**: Update an anomaly directly from 'A FAIRE' to 'RESOLU' without going through 'EN COURS' (if we enforced this strictly).
6. **Immutable Field Change**: Changing the `id` of a document.
7. **Resource Poisoning**: Injecting 1MB of text into the `description` field.
8. **Invalid ID**: Using special characters or paths in document IDs.
9. **Orphaned Record**: Creating a `PlanAction` that references a non-existent `originId`.
10. **Locked Month Update**: Modifying `StatsHeures` for a month that is already in `LockedMonth`.
11. **PII Leak**: Unauthenticated user trying to read the `users` collection.
12. **Future Date**: Setting a `date` field to 50 years in the future (size/range check).

## Tests
I will implement security rules that cover these cases.

## Collection `iso_scores` (Historique & Preuves d'audit ISO)
- **Lecture (`read`)** : Tout utilisateur approuvé (`isApprovedUser()`) peut lire les scores ISO pour consultation des tableaux de bord et tendances historiques.
- **Écriture (`create`, `update`)** : Autorisée uniquement aux utilisateurs approuvés ayant accès au chantier concerné (`canAccessSite(incoming().site)`). Les utilisateurs avec accès global (`TOUS`, `ADMIN`, `SUPER_ADMIN`) peuvent écrire pour tous les chantiers ; les agents de site ne peuvent écrire que pour leur propre chantier.
- **Contrôles de cohérence et intégrité** :
  - **Identifiant strict** : `id == site + '_' + norme + '_' + moisAnnee` (correspondance exacte avec `saveIsoScores`).
  - **Norme valide** : `norme in ['ISO_45001', 'ISO_14001', 'ISO_9001']` (valeurs exactes de `IsoNorme`).
  - **Bornage du score** : `scoreTotal` doit être un nombre positif ou nul (`scoreTotal >= 0`), `pointsMax` un nombre, et le score obtenu ne peut dépasser le maximum (`scoreTotal <= pointsMax`).
- **Suppression (`delete`)** : Réservée exclusivement aux administrateurs (`isAdmin()`).
## Collection `contexte_environnemental` (ISO 14001:2026 §4.1, §4.3, §5.2)
- **Lecture (`get`, `list`)** : Même politique que `exigences_conformite`. Accessible aux utilisateurs approuvés pour leur chantier ou à tout utilisateur ayant accès global (`TOUS`).
- **Écriture (`create`, `update`)** : Requiert `canAccessSite(incoming().site)`, interdiction formelle du site `TOUS` (`incoming().site != 'TOUS'`), et identifiant strict égal à `ctx-<chantier>` (`id == 'ctx-' + incoming().site`).
- **Suppression (`delete`)** : Réservée exclusivement aux administrateurs (`isAdmin()`).
