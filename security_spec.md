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
