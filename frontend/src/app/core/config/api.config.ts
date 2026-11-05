/**
 * Configuration API centralisée.
 *
 * Le backend Spring Boot tourne sur http://localhost:8080 (API : http://localhost:8080/api).
 * En développement, `ng serve` redirige `/api` vers ce backend grâce à `proxy.conf.json`
 * (aucun problème CORS, aucune modification du backend nécessaire).
 */
export const BACKEND_URL = 'http://localhost:8080';
export const API_URL = '/api';

/** En-tête temporaire attendu par le backend (ce n'est PAS un jeton JWT). */
export const ENTETE_UTILISATEUR = 'X-Utilisateur-Id';

/** Nom du rôle administrateur (app.securite.role-administrateur côté backend). */
export const ROLE_ADMINISTRATEUR = 'ADMINISTRATEUR';

