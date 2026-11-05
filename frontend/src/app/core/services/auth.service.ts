import { HttpClient } from '@angular/common/http';
import { Injectable, computed, inject, signal } from '@angular/core';
import { Router } from '@angular/router';
import { Observable, tap } from 'rxjs';
import { API_URL, ROLE_ADMINISTRATEUR } from '../config/api.config';
import { Utilisateur } from '../../shared/models/models';

const CLE_STOCKAGE = 'louga_utilisateur';

/**
 * Authentification TEMPORAIRE : le backend n'utilise pas de JWT.
 * Après `POST /api/utilisateurs/authentifier`, on conserve la réponse (sans mot de passe,
 * le backend n'en renvoie pas) et on transmet son identifiant via l'en-tête `X-Utilisateur-Id`.
 */
@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly utilisateur = signal<Utilisateur | null>(this.charger());
  readonly estConnecte = computed(() => this.utilisateur() !== null);
  readonly estAdministrateur = computed(
    () => this.utilisateur()?.nomRole?.trim().toUpperCase() === ROLE_ADMINISTRATEUR,
  );

  connexion(email: string, motDePasse: string): Observable<Utilisateur> {
    return this.http
      .post<Utilisateur>(`${API_URL}/utilisateurs/authentifier`, { email, motDePasse })
      .pipe(
        tap((u) => {
          this.utilisateur.set(u);
          localStorage.setItem(CLE_STOCKAGE, JSON.stringify(u));
        }),
      );
  }

  deconnexion(): void {
    this.utilisateur.set(null);
    localStorage.removeItem(CLE_STOCKAGE);
    this.router.navigate(['/connexion']);
  }

  /** Met à jour l'utilisateur conservé (ex. après modification de son propre profil). */
  actualiser(u: Utilisateur): void {
    this.utilisateur.set(u);
    localStorage.setItem(CLE_STOCKAGE, JSON.stringify(u));
  }

  private charger(): Utilisateur | null {
    try {
      const brut = localStorage.getItem(CLE_STOCKAGE);
      return brut ? (JSON.parse(brut) as Utilisateur) : null;
    } catch {
      return null;
    }
  }
}
