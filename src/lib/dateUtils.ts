/**
 * Utilitaires pour la gestion fiable des dates locales et durées
 * Évite les décalages de fuseau horaire (UTC / GMT) dans les formulaires de saisie
 */

export function getTodayLocalDateString(): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function getCurrentLocalTimeString(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

export function getCurrentLocalDateTimeString(): string {
  return `${getTodayLocalDateString()}T${getCurrentLocalTimeString()}`;
}
