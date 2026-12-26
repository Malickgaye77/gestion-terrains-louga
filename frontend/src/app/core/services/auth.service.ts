import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_URL, ROLE_ADMINISTRATEUR } from '../config/api.config';
import { Utilisateur } from '../../shared/models/models';

const CLE_UTILISATEUR = 'louga_utilisateur';
const CLE_JETON = 'louga_jeton';

/** Réponse de `POST /api/utilisateurs/authentifier` : l'utilisateur et son jeton JWT. */
type ReponseConnexion = Utilisateur & { token: string };

/**
 * Authentification par jeton JWT.
 * Après `POST /api/utilisateurs/authentifier`, on conserve l'utilisateur et le jeton ;
 * l'intercepteur (jwt.interceptor.ts) envoie ensuite `Authorization: Bearer <jeton>` à chaque requête.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly jeton = signal<string | null>(null);
  readonly utilisateur = signal<Utilisateur | null>(null);

  readonly estConnecte = computed(() => this.utilisateur() !== null && this.jeton() !== null);
  /** Rôle de l'utilisateur connecté, en majuscules (ex. « AGENT_COMMUNAL »), ou null. */
  readonly role = computed(() => this.utilisateur()?.nomRole?.trim().toUpperCase() ?? null);
  readonly estAdministrateur = computed(() => this.role() === ROLE_ADMINISTRATEUR);

  constructor() {
    this.restaurer();
  }

  connexion(email: string, motDePasse: string): Observable<Utilisateur> {
    return this.http
      .post<ReponseConnexion>(`${API_URL}/utilisateurs/authentifier`, { email, motDePasse })
      .pipe(
        tap((reponse) => {
          const { token, ...utilisateur } = reponse;
          this.jeton.set(token);
          this.utilisateur.set(utilisateur);
          localStorage.setItem(CLE_JETON, token);
          localStorage.setItem(CLE_UTILISATEUR, JSON.stringify(utilisateur));
        }),
      );
  }

  deconnexion(): void {
    this.effacer();
    this.router.navigate(['/connexion']);
  }

  /** Vrai si le rôle de l'utilisateur connecté fait partie de la liste. */
  aRole(...roles: string[]): boolean {
    const courant = this.role();
    return courant !== null && roles.some((r) => r.toUpperCase() === courant);
  }

  /** Met à jour l'utilisateur conservé (ex. après modification de son propre profil). */
  actualiser(u: Utilisateur): void {
    this.utilisateur.set(u);
    localStorage.setItem(CLE_UTILISATEUR, JSON.stringify(u));
  }

  /** Recharge la session depuis le navigateur ; un jeton absent ou expiré ferme la session. */
  private restaurer(): void {
    try {
      const jeton = localStorage.getItem(CLE_JETON);
      const brut = localStorage.getItem(CLE_UTILISATEUR);
      if (jeton && brut && !this.estExpire(jeton)) {
        this.jeton.set(jeton);
        this.utilisateur.set(JSON.parse(brut) as Utilisateur);
        return;
      }
    } catch {
      // stockage indisponible ou contenu illisible : session fermée
    }
    this.effacer();
  }

  private effacer(): void {
    this.jeton.set(null);
    this.utilisateur.set(null);
    try {
      localStorage.removeItem(CLE_JETON);
      localStorage.removeItem(CLE_UTILISATEUR);
    } catch {
      // stockage indisponible : rien à effacer
    }
  }

  /** Lit la date d'expiration (« exp », en secondes) dans le jeton, sans vérifier la signature. */
  private estExpire(jeton: string): boolean {
    try {
      const charge = jeton.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
      const exp = (JSON.parse(atob(charge)) as { exp?: number }).exp;
      return typeof exp === 'number' && exp * 1000 <= Date.now();
    } catch {
      return true;
    }
  }
}
