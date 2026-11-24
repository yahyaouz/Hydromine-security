import type { UserProfile, Site } from "../types";

/**
 * Modèle de rôles Excellence HSE (source unique de vérité côté interface).
 *
 *  Rôle stocké (Firestore `accounts.role`)  →  Rôle métier
 *  ---------------------------------------------------------------
 *  SUPER_ADMIN                               Superadmin
 *  ADMIN                                     Direction  (lecture seule + validation)
 *  HSE_AGENT                                 Responsable HSE <SITE>
 *  CHEF_SITE                                 Responsable de site <SITE>
 *
 *  Responsable HSE et Responsable de site ont exactement les mêmes droits,
 *  limités à leur site. Seul le libellé les distingue.
 */

import { libelleFonction } from "../constants/fonctions";
export type RoleKey = "SUPER_ADMIN" | "DIRECTION" | "RESP_HSE" | "CHEF_SITE";

export const SUPER_ADMIN_EMAIL = "yahyaouzrirou@gmail.com";

export const SITE_LIST: Site[] = ["SMI", "OUMEJRANE", "KOUDIA", "OUANSIMI", "BOU-AZZER"];

type AnyUser = (Partial<UserProfile> & { actualRole?: string; email?: string }) | null | undefined;

export function getRoleKey(user: AnyUser): RoleKey | null {
  if (!user) return null;
  const actual = (user.actualRole || "") as string;
  const session = (user.role || "") as string;
  const email = (user.email || "").toLowerCase();
  if (actual === "SUPER_ADMIN" || session === "SUPER_ADMIN" || email === SUPER_ADMIN_EMAIL) return "SUPER_ADMIN";
  if (actual === "ADMIN" || (!actual && session === "ADMIN_HSE")) return "DIRECTION";
  if (actual === "CHEF_SITE" || (!actual && session === "CHEF_SITE")) return "CHEF_SITE";
  return "RESP_HSE";
}

export const isSuperUser = (u: AnyUser): boolean => getRoleKey(u) === "SUPER_ADMIN";
export const isDirectionUser = (u: AnyUser): boolean => getRoleKey(u) === "DIRECTION";

/** Superadmin et Direction voient tous les chantiers ; les autres uniquement le leur. */
export const seesAllSites = (u: AnyUser): boolean => {
  const k = getRoleKey(u);
  return k === "SUPER_ADMIN" || k === "DIRECTION";
};

/** La Direction est en lecture seule : tout le reste peut saisir/modifier (sur son périmètre). */
export const canWriteData = (u: AnyUser): boolean => {
  const k = getRoleKey(u);
  return k !== null && k !== "DIRECTION";
};

/** Revue de direction (ISO 45001 §9.3) : la direction la réalise, donc la Direction peut la saisir ; tout rôle actif avec un profil valide aussi. */
export const canWriteRevueDirection = (u: AnyUser): boolean => getRoleKey(u) !== null;

/** Superadmin et Direction valident (demandes de suppression, validation d'audit). */
export const canValidate = (u: AnyUser): boolean => seesAllSites(u);

/** Chantier imposé par le profil pour les rôles limités à un site ('' pour Superadmin/Direction). */
export const lockedSiteOf = (u: AnyUser): Site | "" => {
  if (seesAllSites(u)) return "";
  const s = (u?.site || "") as string;
  return (SITE_LIST as string[]).includes(s) ? (s as Site) : "";
};

/** Un Responsable HSE / de site doit avoir un chantier valide affecté. */
export const hasValidSiteAssignment = (u: AnyUser): boolean => seesAllSites(u) || lockedSiteOf(u) !== "";

export function roleLabelFromStored(role: string | undefined, site?: string): string {
  const s = site && site !== "TOUS" ? ` ${site}` : "";
  switch (role) {
    case "SUPER_ADMIN":
      return "Superadmin";
    case "ADMIN":
      return "Direction";
    case "CHEF_SITE":
      return `Responsable de site${s}`;
    default:
      return `Responsable HSE${s}`;
  }
}

export function roleLabel(user: AnyUser): string {
  const k = getRoleKey(user);
  if (k === "SUPER_ADMIN") return "Superadmin";
  if (k === "DIRECTION") return "Direction";
  const s = lockedSiteOf(user);
  return k === "CHEF_SITE"
    ? `Responsable de site${s ? " " + s : ""}`
    : `Responsable HSE${s ? " " + s : ""}`;
}

export const READ_ONLY_MESSAGE =
  "Lecture seule : le rôle Direction consulte et valide, il ne crée ni ne modifie de données.";

/** Rôle de session (UserProfile.role) dérivé du rôle stocké. */
export function sessionRoleOf(storedRole: string | undefined): "ADMIN_HSE" | "CHEF_SITE" | "INSPECTEUR" {
  if (storedRole === "SUPER_ADMIN" || storedRole === "ADMIN") return "ADMIN_HSE";
  if (storedRole === "CHEF_SITE") return "CHEF_SITE";
  return "INSPECTEUR";
}

/** Rôle stocké proposé à l'inscription d'après la fonction déclarée (le Superadmin confirme à l'approbation). */
export function storedRoleFromFonction(fonction: string | undefined): "CHEF_SITE" | "HSE_AGENT" {
  return libelleFonction(fonction) === "Responsable de site" ? "CHEF_SITE" : "HSE_AGENT";
}
