import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';
import { API_URL, ENTETE_UTILISATEUR } from '../config/api.config';
import { AuthService } from '../services/auth.service';
import { NotificationService } from '../services/notification.service';

/**
 * Ajoute l'en-tête temporaire X-Utilisateur-Id (identifiant réel de l'utilisateur connecté)
 * et gère globalement l'expiration de session (401). Les autres erreurs sont gérées par les pages.
 */
export const utilisateurInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const router = inject(Router);
  const notif = inject(NotificationService);

  const estApi = req.url.startsWith(API_URL);
  const estConnexion = req.url.endsWith('/utilisateurs/authentifier');
  const utilisateur = auth.utilisateur();

  if (estApi && !estConnexion && utilisateur) {
    req = req.clone({ setHeaders: { [ENTETE_UTILISATEUR]: String(utilisateur.idUtilisateur) } });
  }

  return next(req).pipe(
    catchError((err: unknown) => {
      if (err instanceof HttpErrorResponse && err.status === 401 && estApi && !estConnexion) {
        if (auth.estConnecte()) {
          notif.erreur('Session invalide ou compte inactif. Veuillez vous reconnecter.');
          auth.deconnexion();
        } else {
          router.navigate(['/connexion']);
        }
      }
      return throwError(() => err);
    }),
  );
};
