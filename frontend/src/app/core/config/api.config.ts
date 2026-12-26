/**
 * Configuration API centralisée.
 *
 * Le backend Spring Boot tourne sur http://localhost:8080 (API : http://localhost:8080/api).
 * En développement, `ng serve` redirige `/api` vers ce backend grâce à `proxy.conf.json`
 * (aucun problème CORS, aucune modification du backend nécessaire).
 */
export const BACKEND_URL = 'http://localhost:8080';
export const API_URL = '/api';

/** Valeurs exactes de Role.nomRole côté backend (table roles). */
export const ROLE_ADMINISTRATEUR = 'ADMINISTRATEUR';
export const ROLE_AGENT_COMMUNAL = 'AGENT_COMMUNAL';
export const ROLE_RESPONSABLE = 'RESPONSABLE';
