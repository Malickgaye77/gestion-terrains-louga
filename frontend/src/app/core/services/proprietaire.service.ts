import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable } from 'rxjs';
import { API_URL } from '../config/api.config';
import { Proprietaire, ProprietaireRequest } from '../../shared/models/models';

@Injectable({ providedIn: 'root' })
export class ProprietaireService {
  private readonly http = inject(HttpClient);
  private readonly base = `${API_URL}/proprietaires`;

  lister(): Observable<Proprietaire[]> {
    return this.http.get<Proprietaire[]>(this.base);
  }
  trouver(id: number): Observable<Proprietaire> {
    return this.http.get<Proprietaire>(`${this.base}/${id}`);
  }
  creer(r: ProprietaireRequest): Observable<Proprietaire> {
    return this.http.post<Proprietaire>(this.base, r);
  }
  modifier(id: number, r: ProprietaireRequest): Observable<Proprietaire> {
    return this.http.put<Proprietaire>(`${this.base}/${id}`, r);
  }
  supprimer(id: number): Observable<void> {
    return this.http.delete<void>(`${this.base}/${id}`);
  }
}
