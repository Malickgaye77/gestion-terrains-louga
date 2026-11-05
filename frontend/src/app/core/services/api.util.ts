import { HttpErrorResponse } from '@angular/common/http';

/** Transforme une erreur HTTP en message français compréhensible, à partir de la réponse du backend. */
export function messageErreur(err: unknown): string {
  if (!(err instanceof HttpErrorResponse)) {
    return 'Une erreur inattendue est survenue.';
  }
  if (err.status === 0) {
    return "Impossible de joindre le serveur. Vérifiez que le backend est démarré sur http://localhost:8080.";
  }
  const corps = err.error as { message?: string; errors?: Record<string, string> } | null;
  if (corps && typeof corps === 'object') {
    if (corps.errors && Object.keys(corps.errors).length > 0) {
      return Object.values(corps.errors).join(' · ');
    }
    if (corps.message) {
      return corps.message;
    }
  }
  switch (err.status) {
    case 401:
      return 'Authentification requise. Veuillez vous reconnecter.';
    case 403:
      return "Accès refusé : vous n'avez pas les droits nécessaires pour cette opération.";
    case 404:
      return 'Ressource introuvable.';
    case 409:
      return 'Opération refusée : conflit avec des données existantes.';
    default:
      return `Erreur serveur (${err.status}).`;
  }
}
