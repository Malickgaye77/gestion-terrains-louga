import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';

/**
 * Autorise la route seulement si l'utilisateur connecté a l'un des rôles indiqués.
 * Sinon : retour à l'accueil. À utiliser après authGuard, par exemple :
 *   canActivate: [roleGuard(ROLE_AGENT_COMMUNAL, ROLE_RESPONSABLE)]
 */
export const roleGuard =
  (...roles: string[]): CanActivateFn =>
  () => {
    const auth = inject(AuthService);
    const router = inject(Router);
    return auth.aRole(...roles) ? true : router.createUrlTree(['/tableau-de-bord']);
  };
