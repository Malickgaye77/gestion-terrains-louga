import { HttpErrorResponse, HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { API_URL } from '../config/api.config';
import { AuthService } from '../services/auth.service';

/**
 * Ajoute `Authorization: Bearer <jeton>` aux appels de l'API et ferme la session
 * si le backend répond 401 (jeton expiré ou invalide).
 */
export const jwtInterceptor: HttpInterceptorFn = (req, next) => {
  const auth = inject(AuthService);
  const jeton = auth.jeton();
  const requete =
    jeton && req.url.startsWith(API_URL)
      ? req.clone({ setHeaders: { Authorization: `Bearer ${jeton}` } })
      : req;

  return next(requete).pipe(
    catchError((erreur: unknown) => {
      const connexionEnCours = req.url.includes('/utilisateurs/authentifier');
      if (erreur instanceof HttpErrorResponse && erreur.status === 401 && !connexionEnCours && auth.estConnecte()) {
        auth.deconnexion();
      }
      return throwError(() => erreur);
    }),
  );
};
