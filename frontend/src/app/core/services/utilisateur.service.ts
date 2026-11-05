import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Utilisateur, UtilisateurRequest } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class UtilisateurService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_URL}/utilisateurs`;

  lister(): Observable<Utilisateur[]> {
    return this.http.get<Utilisateur[]>(this.base);
  }
  trouver(id: number): Observable<Utilisateur> {
    return this.http.get<Utilisateur>(`${this.base}/${id}`);
  }
  inscrire(r: UtilisateurRequest): Observable<Utilisateur> {
    return this.http.post<Utilisateur>(`${this.base}/inscrire`, r);
  }
  modifier(id: number, r: UtilisateurRequest): Observable<Utilisateur> {
    return this.http.put<Utilisateur>(`${this.base}/${id}`, r);
  }
  activer(id: number): Observable<Utilisateur> {
    return this.http.patch<Utilisateur>(`${this.base}/${id}/activer`, null);
  }
  desactiver(id: number): Observable<Utilisateur> {
    return this.http.patch<Utilisateur>(`${this.base}/${id}/desactiver`, null);
  }
  attribuerRole(idUtilisateur: number, idRole: number): Observable<Utilisateur> {
    return this.http.patch<Utilisateur>(`${this.base}/${idUtilisateur}/role/${idRole}`, null);
  }
  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
