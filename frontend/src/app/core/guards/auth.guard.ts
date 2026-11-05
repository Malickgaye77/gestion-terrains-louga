import { inject } from '@angular/core';
import { CanActivateFn, Router } from '@angular/router';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

export const authGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.estConnecte() ? true : inject(Router).createUrlTree(['/connexion']);
};

/** Redirige un utilisateur déjà connecté hors de la page de connexion. */
export const inviteGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  return auth.estConnecte() ? inject(Router).createUrlTree(['/tableau-de-bord']) : true;
};

/** Pages réservées au rôle ADMINISTRATEUR (le backend applique de toute façon la même règle). */
export const adminGuard: CanActivateFn = () => {
  const auth = inject(AuthService);
  if (auth.estAdministrateur()) {
    return true;
  }
  inject(NotificationService).erreur('Cette section est réservée aux administrateurs.');
  return inject(Router).createUrlTree(['/tableau-de-bord']);
};
